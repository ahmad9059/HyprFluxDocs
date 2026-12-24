---
title: Wlogout
description: The HyprFlux power menu, its actions, and the adaptive launcher.
---

# Wlogout

Wlogout is the HyprFlux power menu. Its layout file owns the six actions. The HyprFlux launcher script handles toggling, monitor-aware geometry, and hiding unavailable sleep actions.

## Files

| Concern | File |
|---|---|
| Actions and keyboard letters | `~/.config/wlogout/layout` |
| Appearance | `~/.config/wlogout/style.css` and the bundled PNG assets |
| Adaptive launcher | `~/.config/hypr/scripts/Wlogout.sh` |
| Sleep checks and actions | `~/.config/hypr/scripts/SleepAction.sh` |

The repository's `.config/wlogout/` directory is canonical, and `base-dots/config/wlogout/` is a parity mirror.

## Shipped actions

The buttons appear in this order, and each one shows its key:

| Button | Key | Command |
|---|---|---|
| Lock | `l` | `~/.config/hypr/scripts/LockScreen.sh` |
| Logout | `e` | `loginctl kill-session $XDG_SESSION_ID` |
| Suspend | `u` | `~/.config/hypr/scripts/SleepAction.sh suspend` |
| Hibernate | `h` | `~/.config/hypr/scripts/Hibernate.sh` |
| Reboot | `r` | `systemctl reboot` |
| Shutdown | `s` | `systemctl poweroff` |

The `layout` file is authoritative for the actions. `Wlogout.sh` does not issue the power commands itself.

### Hidden sleep buttons

The launcher hides a sleep button when the action cannot work:

- **Suspend** is hidden when logind reports that suspend is not available.
- **Hibernate** is hidden when logind does not allow it, or when the kernel command line has no `resume=` parameter. The `noresume` parameter also hides it.

Without a resume device, the computer starts fresh after hibernation and the open session is lost. `SleepAction.sh` repeats these checks before it calls `systemctl suspend` or `systemctl hibernate`.

## Lock action chain

The Lock button deliberately does not run `hyprlock` directly:

```text
Wlogout layout
-> LockScreen.sh
-> loginctl lock-session
-> running Hypridle receives the session-lock event
-> Hypridle starts Hyprlock if it is not already running
```

If you stopped Hypridle, this mediated path no longer starts the visual locker. See [Hyprlock](./hyprlock.md) for the direct fallback and the idle behavior.

## Appearance

The shipped CSS uses Adwaita Sans at 16 px, rounded translucent cards, and image assets for each action. Suspend, reboot, and shutdown use the `sleep`, `restart`, and `power` asset names. Logout, Reboot, and Shutdown turn red when you hover over them. A Hyprland layer rule blurs the desktop behind the menu.

The `@logout-*` color declarations are generated from the central static HyprFlux palette. Wallpaper changes do not recolor Wlogout.

## Launch paths

Open the menu with `CTRL+ALT+P`. The Waybar power control and the SwayNC power button call the same launcher:

```bash
~/.config/hypr/scripts/Wlogout.sh
```

The script closes Wlogout if it is already open. Otherwise it reads the focused monitor's size, scale, and rotation, and opens the menu on that monitor. All visible buttons are square cards in one centered row. Each card is about a fifth of the logical screen height, from 160 to 300 px. The cards shrink when the row would be wider than 90% of the screen.

Launching `wlogout` directly still reads the layout and actions, but bypasses the adaptive margins and the sleep checks.

## Troubleshooting

Run the adaptive launcher in a terminal to see monitor-query or arithmetic errors:

```bash
bash ~/.config/hypr/scripts/Wlogout.sh
```

The script needs `jq`. If it cannot read the monitor from `hyprctl`, it opens the menu without the adaptive margins. Use the direct command only to isolate the launcher geometry from Wlogout itself:

```bash
wlogout --protocol layer-shell
```

## Related pages

- [Hyprlock workflow](./hyprlock.md)
- [Hyprlock configuration](../hyprland/hyprlock.md)
- [SwayNC](./swaync.md)
