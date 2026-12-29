import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

function isCopyQ(window) {
    // Named CopyQ sessions use copyq-<session> as their X11 class.
    return /^copyq(?:-|$)/i.test(window?.get_wm_class());
}

export default class CopyQPaste extends Extension {
    enable() {
        const seat = global.stage.context.get_backend().get_default_seat();
        this._keyboard = seat.create_virtual_device(Clutter.InputDeviceType.KEYBOARD_DEVICE);

        let previous = global.display.focus_window;
        let target = null;
        let returnedAt = 0;
        this._focusId = global.display.connect('notify::focus-window', () => {
            const current = global.display.focus_window;
            // XWayland can briefly clear focus as the popup opens.
            if (!current)
                return;
            if (isCopyQ(current))
                target = previous;
            else if (isCopyQ(previous) && current === target)
                returnedAt = GLib.get_monotonic_time();
            else
                target = null;
            previous = current;
        });

        // A menu also closes on Escape. Only CopyQ's paste() requests a keystroke.
        this._signalId = Gio.DBus.session.signal_subscribe(
            null, 'io.github.pszemraj.CopyQ', 'Paste', '/io/github/pszemraj/CopyQ',
            null, Gio.DBusSignalFlags.NONE, () => {
                const now = GLib.get_monotonic_time();
                // Large PNGs can take several seconds to reach the paste hook.
                if (!target || target !== global.display.focus_window ||
                    now - returnedAt > 5 * GLib.TIME_SPAN_SECOND)
                    return;
                target = null;
                this._keyboard.notify_keyval(now, Clutter.KEY_Control_L, Clutter.KeyState.PRESSED);
                this._keyboard.notify_keyval(now, Clutter.KEY_v, Clutter.KeyState.PRESSED);
                this._keyboard.notify_keyval(now, Clutter.KEY_v, Clutter.KeyState.RELEASED);
                this._keyboard.notify_keyval(now, Clutter.KEY_Control_L, Clutter.KeyState.RELEASED);
            });
    }

    disable() {
        Gio.DBus.session.signal_unsubscribe(this._signalId);
        global.display.disconnect(this._focusId);
        this._keyboard.run_dispose();
        this._keyboard = null;
    }
}
