# CopyQ GNOME Paste

Select an image or text in CopyQ and GNOME sends **Ctrl+V** to the window you came from. The [CopyQ script](copyq.ini) replaces the X11 paste keystroke that can bring up the Remote Desktop prompt on Wayland.

## Install

Use GNOME Shell 51 on Wayland, a running CopyQ 16 instance under XWayland (`QT_QPA_PLATFORM=xcb`), and `gdbus`. Keep your existing menu shortcut. Make sure no other CopyQ script overrides `paste()`.

Download the `.shell-extension.zip` from the [latest release](https://github.com/pszemraj/copyq-gnome-paste/releases/latest). Run this in the download directory.

```sh
gnome-extensions install copyq-gnome-paste@pszemraj.github.io.shell-extension.zip
```

If installing from a source checkout, use this command instead.

```sh
uuid=copyq-gnome-paste@pszemraj.github.io
install -Dm644 -t "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/$uuid" metadata.json extension.js copyq.ini
```

Save your work and log out and back in, or reboot, so GNOME discovers the extension. Then run these commands once to enable it and import the CopyQ script.

```sh
gnome-extensions enable copyq-gnome-paste@pszemraj.github.io
gnome-extensions info copyq-gnome-paste@pszemraj.github.io
copyq config tray_item_paste true
copyq eval 'setCommands(commands().concat(importCommands(str(input()))))' \
  < "${XDG_DATA_HOME:-$HOME/.local/share}/gnome-shell/extensions/copyq-gnome-paste@pszemraj.github.io/copyq.ini"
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
