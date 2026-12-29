# CopyQ GNOME Paste

Paste an image or text from CopyQ history on GNOME Wayland without the Remote Desktop prompt. When focus returns to the original window, GNOME sends **Ctrl+V** once. The app must accept that shortcut and the selected format.

## Install

You need GNOME Shell 51 on Wayland, CopyQ 16 under XWayland, `gnome-extensions`, `gdbus`, and access to this private repository. For screenshots, enable CopyQ's image plugin (`copyq-plugins` on Ubuntu).

Choose the ZIP or source checkout. For an existing installation, see [Update](#update).

### Release ZIP

Download the `.shell-extension.zip` asset from the [latest release](https://github.com/pszemraj/copyq-gnome-paste/releases/latest). Run this in the download directory.

```sh
gnome-extensions install copyq-gnome-paste@pszemraj.github.io.shell-extension.zip
```

### Source checkout

With Git authenticated to GitHub, run the following. If you already have a checkout, start in its root and skip the first two lines.

```sh
git clone https://github.com/pszemraj/copyq-gnome-paste.git
cd copyq-gnome-paste
uuid=copyq-gnome-paste@pszemraj.github.io
install -Dm644 -t "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$uuid" metadata.json extension.js copyq.ini
```

## Enable and verify

After either install, save your work and log out and back in, or reboot. GNOME discovers the extension at login.

```sh
gnome-extensions enable copyq-gnome-paste@pszemraj.github.io
gnome-extensions info copyq-gnome-paste@pszemraj.github.io
```

Wait for `State: ACTIVE` before importing the [CopyQ script](copyq.ini). If the extension is missing, check that you started a new GNOME session after installation.

If CopyQ already runs under XWayland, skip this command. Otherwise quit CopyQ and start it as follows. Use the same environment setting for CopyQ autostart.

```sh
env QT_QPA_PLATFORM=xcb copyq &
```

Check that no other CopyQ script overrides `paste()`. Note the current tray setting for removal.

```sh
copyq config tray_item_paste
```

The import replaces any command named **Paste with GNOME Shell** and keeps the others. Expect `true` for automatic paste and `1` for one enabled script.

```sh
copyq config tray_item_paste true
copyq eval '
  var hook = importCommands(str(input()))
  var others = commands().filter(function(c) { return c.name !== hook[0].name })
  setCommands(others.concat(hook))
' < "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/copyq-gnome-paste@pszemraj.github.io/copyq.ini"
copyq eval 'print(commands().filter(function(c) { return c.name === "Paste with GNOME Shell" && c.isScript && c.enable }).length)'
```

## Try it

Keep your existing CopyQ menu shortcut, or add a custom keyboard shortcut in GNOME Settings such as **Super+Shift+C**. Use this command for a searchable ten-item popup on the default history tab.

```sh
env QT_QPA_PLATFORM=xcb /usr/bin/copyq --start-server menu '&clipboard' 10
```

1. Copy the word `sample`, then copy a screenshot.
2. Focus a draft that accepts images. Open the menu and click the screenshot. It should attach once without a prompt.
3. Open the menu again, type `sam`, and press Enter to paste the text. Escape dismisses the menu without pasting.

If the item reaches the clipboard but does not paste, check the extension state, tray setting, and script count in [Enable and verify](#enable-and-verify).

## How it works

CopyQ sets the clipboard and emits an empty signal on the local session bus. The extension never reads the clipboard or opens a remote desktop session. It accepts one matching signal from any process on that bus for up to five seconds after focus returns from CopyQ to the original window.

Large images may take a moment to prepare. If you switch windows, use a standalone `paste()` script, or paste into an app with a different shortcut, you may need to paste manually.

## Update

For a ZIP upgrade, download the new asset and run this in the download directory. It overwrites the installed extension files.

```sh
gnome-extensions install --force copyq-gnome-paste@pszemraj.github.io.shell-extension.zip
```

For a source upgrade, repeat the [source installation](#source-checkout) from your updated checkout.

After either upgrade, repeat [Enable and verify](#enable-and-verify). CopyQ stores its own copy of the script, so replacing the files alone leaves the old script in place.

## Remove

```sh
copyq eval 'setCommands(commands().filter(function(c) { return c.name !== "Paste with GNOME Shell"; }))'
gnome-extensions uninstall copyq-gnome-paste@pszemraj.github.io
```

This restores CopyQ's built-in paste method and leaves the tray setting unchanged. If it was previously off, or you prefer clipboard selection only, run `copyq config tray_item_paste false`.
