---
title: SwayNC
description: The HyprFlux notification popups and notification center.
---

# SwayNC

SwayNC provides the notification popups and the HyprFlux notification center. Its JSON configuration is separate from the Rofi-based HyprFlux Quick Settings menu.

## Files

| Concern | File |
|---|---|
| Behavior | `~/.config/swaync/config.json` |
| Styling | `~/.config/swaync/style.css` |
| Button commands | `~/.config/swaync/actions.sh` |
| Startup | `~/.config/hypr/UserConfigs/startup-apps.lua` |
| Panel binding | `SUPER+N` in `~/.config/hypr/configs/keybinds.lua` |

The repository's `.config/swaync/` directory is canonical, and `base-dots/config/swaync/` is a parity mirror.

## Shipped layout

| Setting | Value |
|---|---|
| Notification position | Right, top |
| Notification width | 400 px |
| Control-center width | 378 px |
| Control-center height | 1100 px, fixed rather than viewport-relative |
| Control-center margins | 10 px top, 12 px on the other sides |
| Normal timeout | 8 seconds |
| Low timeout | 4 seconds |
| Critical timeout | None. The notification stays until you dismiss it |

The active widget order is:

1. Notifications title and **Clear all** control
2. Do-not-disturb
3. Button grid
4. Volume slider, with an expandable list of per-application volumes
5. MPRIS media player, hidden when no player is active
6. Notification list

## Button grid

The grid has two rows of three buttons:

| Button | Command |
|---|---|
| Lock | Calls `LockScreen.sh` |
| Power | Opens `Wlogout.sh` |
| Settings | Opens HyprFlux Quick Settings |
| Network | Opens `nmtui` in the configured terminal |
| Mute | Mutes or unmutes the default output with `pamixer` |
| Mic off | Mutes or unmutes the default microphone with `pamixer` |

**Mute** and **Mic off** show the current audio state when you open the panel. The grid has no exit button. Use **Power** to log out, or press `CTRL+ALT+Delete` to exit Hyprland.

## Styling

The CSS styles notification rows, actions, inline replies, the volume slider, MPRIS, DND, the title, and the button grid. Its scrollbar is transparent and zero-width while wheel scrolling stays available.

The leading color block is generated from the central static palette by `utilities/sync-colors.sh`. It is injected inline because GTK color definitions do not reliably propagate through imports. Wallpaper changes do not recolor SwayNC.

## Integration

SwayNC starts directly from Hyprland, not from a shipped systemd user service. Toggle the panel with:

```bash
swaync-client -t -sw
```

Or press `SUPER+N`. The Waybar notification control owns these mouse actions:

- Left click toggles the panel.
- Right click toggles do-not-disturb.

`SUPER+SHIFT+E` opens the separate Rofi-based HyprFlux Quick Settings menu, which the **Settings** button also opens. That is not a SwayNC widget.

## Refresh and troubleshoot

Reload the CSS and configuration:

```bash
swaync-client --reload-css
swaync-client --reload-config
```

Inspect state or toggle DND:

```bash
swaync-client --get-dnd
swaync-client --toggle-dnd
```

If SwayNC does not start, stop the current process and launch `swaync` in a terminal. Do not use `journalctl -u swaync` unless you created your own user service.

## Related pages

- [Waybar](./waybar.md)
- [Wlogout](./wlogout.md)
- [Hyprlock workflow](./hyprlock.md)
