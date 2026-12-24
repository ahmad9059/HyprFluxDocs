---
title: hypridle.conf
description: The native Hypridle configuration, its listeners, and the correct Lua dispatcher syntax for DPMS commands.
---

# `hypridle.conf`

Path: `~/.config/hypr/hypridle.conf`

[View the source](https://github.com/ahmad9059/HyprFlux/blob/88d7f95e7e1d707e72699260f4207b9d61ccf7f9/.config/hypr/hypridle.conf).

Hypridle is a separate daemon and keeps its native `.conf` format. `UserConfigs/startup-apps.lua` starts it as the `hypridle.service` systemd user unit.

## General behavior

```ini
general {
    lock_cmd = pidof hyprlock || hyprlock
    before_sleep_cmd = loginctl lock-session
    after_sleep_cmd = hyprctl dispatch 'hl.dsp.dpms({ action = "on" })'
    inhibit_sleep = 3
    ignore_dbus_inhibit = false
}
```

- A logind lock request starts Hyprlock only if it is not already running.
- The session locks before suspend. `inhibit_sleep = 3` delays the suspend until the session reports that it is locked.
- The screens turn on after the system wakes.
- D-Bus idle inhibitors from applications are honored.

## Active listeners

The current file registers two listeners:

| Timeout | Action |
|---|---|
| 540 seconds | Show an idle warning. Show a return notification on activity |
| 600 seconds | Run `loginctl lock-session`, which triggers `lock_cmd` |

The screen-off and suspend listeners are present only as disabled examples.

## DPMS commands in Lua mode

When you enable a DPMS listener, pass the complete Lua dispatcher expression as one quoted shell argument:

```ini
listener {
    timeout = 630
    on-timeout = hyprctl dispatch 'hl.dsp.dpms({ action = "off" })'
    on-resume = hyprctl dispatch 'hl.dsp.dpms({ action = "on" })'
}
```

Test the command on its own before you rely on it for wake behavior. The disabled examples in the shipped file use the same quoted form. Do not copy the unquoted `on` and `off` examples from the v1.5.0 file.

## Manual lock flow

The base `CTRL+ALT+L` binding runs `LockScreen.sh`, which requests `loginctl lock-session`. Hypridle receives the request and runs its guarded `lock_cmd`. Waybar's lock button runs the same script.

```text
loginctl lock-session -> running Hypridle -> guarded Hyprlock process
```

Stopping Hypridle disables the warning and lock timers, and it removes HyprFlux's configured consumer for the normal session-lock request. The usual shortcut, Wlogout Lock, SwayNC Lock, and Waybar's lock button can then request a lock without starting the visual locker. Run `hyprlock` directly in that state.

`Hypridle.sh toggle` stops or starts `hypridle.service`. If Hypridle runs outside the service, the first toggle stops that process. `Hypridle.sh status` prints the state as JSON for the optional `custom/hypridle` Waybar module, which the default layout does not include. Right-click on that module runs `hyprlock` directly.

After you edit the configuration, restart the service:

```bash
systemctl --user restart hypridle.service
```

## Validation

Hypridle has no parser-only mode. From a non-graphical shell:

```bash
WAYLAND_DISPLAY=__invalid__ hypridle \
  --config ~/.config/hypr/hypridle.conf --verbose
```

Confirm that the intended listeners register before the expected Wayland connection failure. Validate every embedded shell command separately.
