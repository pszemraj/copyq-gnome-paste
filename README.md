# CopyQ GNOME Paste

Select an image or text in CopyQ and GNOME sends **Ctrl+V** to the window you came from. The [CopyQ script](copyq.ini) replaces the X11 paste keystroke that can bring up the Remote Desktop prompt on Wayland.

## Install

Use GNOME Shell 51 on Wayland, a running CopyQ 16 instance under XWayland (`QT_QPA_PLATFORM=xcb`), and `gdbus`. Keep your existing menu shortcut. Run the following once from this repository with no other CopyQ script overriding `paste()`.

```sh
uuid=copyq-gnome-paste@pszemraj.github.io
install -Dm644 -t "$HOME/.local/share/gnome-shell/extensions/$uuid" metadata.json extension.js
```

Save your work and log out and back in, or reboot, so GNOME discovers the extension. Then run these commands from the repository.

```sh
gnome-extensions enable copyq-gnome-paste@pszemraj.github.io
gnome-extensions info copyq-gnome-paste@pszemraj.github.io
copyq config tray_item_paste true
copyq eval 'setCommands(commands().concat(importCommands(str(input()))))' < copyq.ini
```

## Try it

Check that the extension is active. Copy a screenshot, focus a message draft that accepts images, and open your CopyQ menu. Click the image to attach it. Try searching for a text item and pressing Enter. Escape should dismiss the menu without pasting.

To bind a shortcut in GNOME Settings, use this command for the ten-item popup with the default history tab.

```sh
env QT_QPA_PLATFORM=xcb /usr/bin/copyq --start-server menu '&clipboard' 10
```

## How it works

CopyQ sets the clipboard and emits an empty signal on the local session bus. The extension accepts one paste request for up to five seconds after focus returns from CopyQ to the original window. Large images may take a moment to prepare. The extension never reads the clipboard or opens a remote desktop session.

The override applies to CopyQ's `paste()` hook. It requires a focus change through CopyQ and a destination that accepts Ctrl+V. Standalone paste scripts and apps with other paste shortcuts may need manual paste.

## Remove

```sh
copyq eval 'setCommands(commands().filter(function(c) { return c.name !== "Paste with GNOME Shell"; }))'
gnome-extensions uninstall copyq-gnome-paste@pszemraj.github.io
```

This restores CopyQ's built-in paste method. For clipboard selection only, run `copyq config tray_item_paste false`.
