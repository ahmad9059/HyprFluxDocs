---
title: Troubleshooting
description: Symptom-led diagnostics for HyprFlux installation, sessions, Lua configuration, displays, desktop components, wallpapers, and hardware.
---

# Troubleshooting

Find the section that matches what you are seeing, then work through it in order. Start with **Diagnose**, then apply **Fix**. The commands inspect state, so they do not delete configuration, change permissions recursively, or rerun disk provisioning. Collect the output and the relevant logs before you ask for help.

The log location depends on how you installed HyprFlux:

| Installation route | Installer logs |
|---|---|
| HyprFlux ISO | `/var/log/hyprflux-installer/` (read with `sudo`) |
| Existing Arch | `~/HyprFlux/logs/` |

An ISO installation has no `~/HyprFlux` folder.

## Installer stops or a package fails

### HyprFlux ISO

**Diagnose:** The installer shows the reason on the screen. Its logs stay in the live system until you restart the computer:

```bash
ls -lt /var/log/hyprflux-installer
```

**Fix:** The ISO installs offline, so network and mirror problems do not apply. If the installer reports a damaged image, verify the [checksum](/general/download#verify-the-checksum) and write the USB drive again. For other failures, see [If something goes wrong](/general/iso-installation#if-something-goes-wrong) before you restart the installer.

### Existing Arch

**Diagnose:**

```bash
ls -lt ~/HyprFlux/logs
ls -lt ~/HyprFlux/logs/installer
less ~/HyprFlux/logs/install.log
less ~/HyprFlux/logs/dotsSetup.log
```

Look for the first failed command, not the final summary. Package-specific logs are under `logs/installer/`, and copied-file diagnostics are under `logs/copy/`.

**Fix:** Resolve the reported package or network error, then rerun the installer. A rerun replaces `~/dotfiles_backup` and your managed configuration, so copy your changes first. Do not delete all dotfiles as a blanket fix.

When you ask for help, include the HyprFlux revision, the installation route, your GPU, the failing command, and the relevant log excerpt.

## SDDM or the Hyprland session does not start

**Diagnose:**

```bash
systemctl status sddm.service
journalctl -b -u sddm.service
ls /usr/share/wayland-sessions
Hyprland --config ~/.config/hypr/hyprland.lua --verify-config
lspci -k | less
```

A healthy check shows an active SDDM service, a Hyprland session entry, and no config verification errors.

**Fix:** Correct the specific service or config error, then restart SDDM. Reboot after driver or initramfs changes.

When you ask for help, include the current boot journal and the installer logs for your route.

## Lua configuration errors

**Diagnose:**

```bash
luac -p ~/.config/hypr/hyprland.lua
Hyprland --config ~/.config/hypr/hyprland.lua --verify-config
hyprctl configerrors
```

Run `luac -p` on the named module when the verifier identifies one. A successful syntax check prints nothing, and a successful Hyprland verification reports no errors.

**Fix:** Revert only your most recent edit, or restore that one file from your backup. Then run `hyprctl reload`. Do not replace the whole configuration to fix one module.

## Black screen, wrong output, or wrong workspace

**Diagnose:**

```bash
hyprctl monitors all
hyprctl workspaces
sed -n '1,220p' ~/.config/hypr/monitors.lua
sed -n '1,220p' ~/.config/hypr/workspaces.lua
Hyprland --config ~/.config/hypr/hyprland.lua --verify-config
```

The output names from `hyprctl` should match the explicit monitor and workspace rules.

**Fix:** Use `nwg-displays` to regenerate normal monitor state. You can also select a saved profile in Quick Settings with **Choose Monitor Profiles**. It reloads Hyprland and restores the previous file if the profile causes an error.

For a black screen, also collect `lspci -k`, the `/dev/dri` listing, and the generated GPU marker block.

## Waybar, Rofi, or SwayNC does not start

**Diagnose:**

```bash
pgrep -a waybar
pgrep -a rofi
pgrep -a swaync
waybar -l debug
swaync-client --reload-config
```

Run the failing component from a terminal to expose parser and missing-command errors.

**Fix:** `SUPER+SHIFT+R` runs `Refresh.sh`, which reloads Waybar and SwayNC, or starts them if they are not running. It does not validate or reload Hyprland. HyprFlux opens only one of its Rofi menus at a time. If a shortcut opens no menu, close the menu that is already open. When a menu action fails, a critical notification shows the reason.

When you ask for help, include the terminal output, the component config path, and the result of `command -v` for the missing helper.

## Wallpaper selection or AWWW fails

**Diagnose:**

```bash
pgrep -a awww-daemon
awww query
ls -l ~/.config/rofi/.current_wallpaper
ls ~/Pictures/wallpapers
cat ~/.local/state/hyprflux/wallpapers.json
```

**Fix:** Open the selector with `SUPER+SHIFT+W` and choose an image. The selector starts `awww-daemon` when it is not running. The JSON file stores the last selection for each monitor. On existing Arch, it does not exist until you select a wallpaper. If the daemon does not start, read `wallpaper-daemon.log` in `$XDG_RUNTIME_DIR/hyprflux-*/`. See [Wallpapers](/features/wallpapers) for video and automatic rotation.

## GPU environment looks wrong

**Diagnose:**

```bash
lspci -k | less
ls -l /dev/dri
sed -n '/GPU_CONFIG_START/,/GPU_CONFIG_END/p' ~/.config/hypr/UserConfigs/env-variables.lua
Hyprland --config ~/.config/hypr/hyprland.lua --verify-config
```

The block should contain only generated `hl.env(...)` calls or comments. Do not edit inside its markers.

**Fix:** Correct the driver or install issue first. Put deliberate manual overrides outside the markers.

For NVIDIA, include your card model and the installer logs for your route when you ask for help. On existing Arch, the driver log name ends in `_nvidia.log`. Also include your bootloader type.

## Brightness or touchpad keys do nothing

**Diagnose:**

```bash
brightnessctl -l
hyprctl devices
hyprctl binds
wev
```

`wev` should report the key your keyboard sends.

**Fix:** The touchpad key finds devices with `touchpad` in their name. If yours has another name, set `HYPRFLUX_TOUCHPAD` as described in [Laptop behavior](/general/hardware#laptop-behavior). For keyboard backlight failures, verify that `*::kbd_backlight` matches an entry from `brightnessctl -l`.

## Battery status is empty

**Diagnose:**

```bash
ls /sys/class/power_supply
~/.config/hypr/scripts/Battery.sh
```

**Fix:** The helper checks only `BAT0` through `BAT3`. If your battery uses another name, adapt the helper or the Waybar module locally.

For hardware-specific help, include the power-supply directory names and the `upower -e` output.

## Audio controls fail

**Diagnose:**

```bash
systemctl --user status pipewire.socket pipewire-pulse.socket wireplumber.service
wpctl status
pamixer --get-volume
playerctl status
```

**Fix:** Read the service status, then restart only the failed user service. Media keys need an MPRIS player that `playerctl` can see, and volume keys need a default PipeWire Pulse sink.

## Bluetooth is unavailable

**Diagnose:**

```bash
systemctl status bluetooth.service
rfkill list bluetooth
bluetoothctl show
```

**Fix:** If the Bluetooth radio is soft-blocked, unblock only that radio. If `bluetooth.service` is inactive, start or enable it. The HyprFlux airplane-mode key changes Wi-Fi only.

When you ask for help, include the service status, the `rfkill` output, and the installer logs for your route.

## What to include in a report

Whatever the symptom, gather this information before you open an issue:

- The HyprFlux revision. After an ISO installation, run `cat /etc/hyprflux-install-release`. On existing Arch, run `git -C ~/HyprFlux rev-parse HEAD`.
- The installation route and the first failing command.
- The relevant installer logs for your route.
- `Hyprland --version` and the config verification output.
- Your GPU from `lspci -k`, the output names from `hyprctl monitors all`, and the relevant service status.
- Any local edits to the owning configuration or script.
