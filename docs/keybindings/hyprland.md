---
title: Hyprland Keybindings
description: Reference for the HyprFlux window, workspace, application, media, screenshot, and laptop shortcuts.
---

# Hyprland Keybindings

This is the lookup table for the bindings shipped with HyprFlux 2.0.0. Hyprland loads three binding layers in order:

1. Base bindings: `~/.config/hypr/configs/keybinds.lua`.
2. User bindings: `~/.config/hypr/UserConfigs/user-keybinds.lua`.
3. Laptop bindings: `~/.config/hypr/UserConfigs/laptops.lua`.

Because bindings are added, not replaced, use the live compositor as the final authority after your own changes:

```bash
hyprctl binds
```

`SUPER+SHIFT+K` opens a searchable live list. `SUPER+SHIFT+H` opens a shorter, curated cheat sheet.

## Known collisions

The shipped configuration registers each combination once, so it has no collisions. Earlier versions had three. Kdenlive moved to `SUPER+ALT+K`, Obsidian moved to `SUPER+ALT+O`, and wallpaper effects moved to `SUPER+CTRL+W`.

A later binding does not replace an earlier one automatically. If you bind a combination that is already in use, both actions run on every press.

## Session and menus

| Keys | Action |
|---|---|
| `CTRL+ALT+Delete` | Exit Hyprland |
| `SUPER+Q` | Ask the active window to close |
| `SUPER+SHIFT+Q` | Send `kill` to the active window's process |
| `CTRL+ALT+L` | Lock the session through `loginctl` |
| `CTRL+ALT+P` | Open Wlogout |
| `SUPER+N` | Toggle the SwayNC notification panel |
| `SUPER+SHIFT+R` | Reload Waybar and SwayNC, or start them if they are not running |
| `SUPER+SHIFT+E` | Open HyprFlux Quick Settings |

## Layout and window state

| Keys | Action | Condition |
|---|---|---|
| `SUPER+CTRL+D` | Remove a window from Master | Master layout only |
| `SUPER+I` | Add a window to Master | Master layout only |
| `SUPER+K` | Cycle backward | Master layout only |
| `SUPER+CTRL+Return` | Swap with Master | Master layout only |
| `SUPER+O` | Toggle the split direction | Dwindle only |
| `SUPER+SHIFT+I` | Rotate the split | Dwindle only |
| `SUPER+P` | Toggle pseudotiling | Dwindle |
| `SUPER+J` | Cycle to the next window | Any layout |
| `SUPER+SHIFT+L` | Cycle Dwindle, Master, and Scrolling layouts | Current workspace only |
| `SUPER+SHIFT+O` | Toggle between the shipped low and normal blur values | Requires `jq` |
| `SUPER+SHIFT+G` | Toggle Game Mode and restore the captured visual state | State lasts for the current session |
| `SUPER+SHIFT+F` | Toggle fullscreen | Active window |
| `SUPER+CTRL+F` | Toggle maximized (fake fullscreen) | Active window |
| `SUPER+Space` | Toggle floating | Active window |
| `SUPER+ALT+Space` | Enable or disable floating for all windows on the workspace | Lua callback |
| `SUPER+CTRL+O` | Toggle active-window opacity | Active window |
| `SUPER+SHIFT+Return` | Toggle the dropdown terminal | Uses the configured default terminal. Supports Kitty, Foot, Ghostty, and Alacritty |

## Focus, move, resize, and mouse

| Keys | Action | Behavior |
|---|---|---|
| `SUPER+Arrow` | Move focus in that direction | One action per press |
| `SUPER+CTRL+Arrow` | Move the active window in that direction | One action per press |
| `SUPER+ALT+Arrow` | Swap with the window in that direction | One action per press |
| `SUPER+SHIFT+Arrow` | Resize by 50 pixels in that direction | Repeats while held |
| `SUPER+Left drag` | Move a window | Interactive mouse bind |
| `SUPER+Right drag` | Resize a window | Interactive mouse bind |

## Workspaces

The number-row shortcuts use keycodes, so they keep their physical positions on different keyboard layouts.

| Keys | Action |
|---|---|
| `SUPER+Tab` / `SUPER+SHIFT+Tab` | Next / previous workspace on the current monitor |
| `SUPER+U` | Toggle the `nyx` special workspace |
| `SUPER+SHIFT+U` | Move the active window to `special:nyx` |
| `SUPER+1` ... `SUPER+0` | Focus workspace 1 ... 10 |
| `SUPER+SHIFT+1` ... `SUPER+SHIFT+0` | Move the active window to workspace 1 ... 10 and follow it |
| `SUPER+CTRL+1` ... `SUPER+CTRL+0` | Move the active window silently to workspace 1 ... 10 |
| `SUPER+SHIFT+[` / `SUPER+SHIFT+]` | Move the active window to the previous / next workspace |
| `SUPER+CTRL+[` / `SUPER+CTRL+]` | Move the active window silently to the previous / next workspace |
| `SUPER+wheel up` / `SUPER+wheel down` | Focus the next / previous existing workspace |
| `SUPER+.` / `SUPER+,` | Focus the next / previous existing workspace |

## Applications and utilities

| Keys | Action | Dependency or scope |
|---|---|---|
| `SUPER+D` | Rofi application launcher | Rofi |
| `SUPER+Return` | Default terminal | `user-defaults.lua` |
| `SUPER+F` | Default file manager | `user-defaults.lua` |
| `SUPER+ALT+K` | Kdenlive | Kdenlive |
| `SUPER+B` | Firefox | Firefox |
| `SUPER+R` | Foliate | Foliate |
| `SUPER+V` | Clipboard history | Rofi, `cliphist`, and `wl-copy` |
| `SUPER+C` | Visual Studio Code using X11/Ozone | `code` |
| `SUPER+ALT+O` | Obsidian using X11/Ozone | Obsidian |
| `SUPER+S` | Spotify web app in Google Chrome | `google-chrome-stable` |
| `SUPER+X` | Vesktop | Vesktop |
| `SUPER+T` | Telegram | `64gram-desktop`, or `telegram-desktop` when 64Gram is not installed |
| `SUPER+M` | Free Download Manager | `fdm` |
| `SUPER+E` | Tmuxifier project menu | Kitty and Tmuxifier. Lists the folders in `~/Documents/Projects` |
| `SUPER+G` | GitHub repository clone menu | GitHub CLI login. Clones into `~/Documents/Projects` |
| `SUPER+ALT+E` | Open the emoji menu and copy the selection | Rofi and `wl-copy` |
| `SUPER+CTRL+C` | Calculator menu. Copies each result | Rofi and Qalculate |
| `SUPER+SHIFT+K` | Search live bindings | Rofi, Python, and a running Hyprland session |
| `SUPER+SHIFT+H` | Open the curated cheat sheet | Yad |
| `SUPER+SHIFT+A` | Select an animation preset | Rofi. Restores the previous preset if the new one fails to load |
| `SUPER+CTRL+ALT+B` | Toggle Waybar visibility with `SIGUSR1` | Running Waybar process |
| `SUPER+ALT+wheel down` / `SUPER+ALT+wheel up` | Zoom out / in | Changes `cursor.zoom_factor` in memory |
| `SUPER+SHIFT+P` | Pick a color and copy it | `hyprpicker` |

To use another project folder for `SUPER+E` and `SUPER+G`, set `HYPRFLUX_PROJECTS_DIR` in the Hyprland environment.

## Wallpaper, music, and power profile

| Keys | Action |
|---|---|
| `SUPER+SHIFT+W` | Select a wallpaper from `~/Pictures/wallpapers` |
| `SUPER+CTRL+W` | Apply an ImageMagick effect to the current image wallpaper |
| `CTRL+ALT+W` | Choose a random image wallpaper |
| `SUPER+SHIFT+M` | Open the Rofi music menu for online stations and `~/Music` |
| `SUPER+SHIFT+T` | Start `tuned` if needed, then switch between the `balanced` and `virtual-host` profiles |

## Media and system keys

Bindings marked **locked** also work while an input inhibitor or the lock screen is active. Bindings marked **repeat** repeat while held.

| Key | Action | Flags |
|---|---|---|
| `XF86AudioRaiseVolume` / `XF86AudioLowerVolume` | Unmute, then increase / decrease output volume by 5%, up to 150% | Locked, repeat |
| `XF86AudioMicMute` | Toggle default-source mute | Locked |
| `XF86AudioMute` | Toggle output mute | Locked |
| `XF86Sleep` | Suspend, or hibernate when suspend is unavailable. Shows a notification when neither is available | Locked |
| `XF86Rfkill` | Block or unblock Wi-Fi with `rfkill`. Bluetooth is not changed | Locked |
| `XF86AudioPause` or `XF86AudioPlay` | Toggle play/pause with `playerctl` | Locked |
| `XF86AudioNext` / `XF86AudioPrev` | Next / previous media item | Locked |
| `XF86AudioStop` | Stop playback | Locked |

## Screenshots

| Standard keys | Laptop alternative | Action |
|---|---|---|
| `SUPER+Print` | `SUPER+F6` | Capture all outputs now |
| `SUPER+SHIFT+Print` | `SUPER+SHIFT+F6` | Select an area |
| `SUPER+CTRL+Print` | `SUPER+CTRL+F6` | Capture all outputs after five seconds |
| `SUPER+CTRL+SHIFT+Print` | `SUPER+ALT+F6` | Capture all outputs after ten seconds |
| `ALT+Print` | `ALT+F6` | Capture the active window |
| `SUPER+SHIFT+S` | None | Select an area, save it, and copy it to the clipboard |

Screenshots are saved under `$(xdg-user-dir PICTURES)/Screenshots` and copied to the Wayland clipboard. The script uses `grim`, `slurp`, and `wl-copy`. From the notification, you can open a capture in Swappy or delete it.

## Laptop and ASUS keys

The laptop module loads on every machine, so the generic keys stay registered. The ASUS launch keys register only when their command is installed.

| Key | Action | Condition |
|---|---|---|
| `XF86KbdBrightnessDown` / `XF86KbdBrightnessUp` | Decrease / increase keyboard backlight by 30% | A matching `*::kbd_backlight` device. Repeats while held |
| `XF86MonBrightnessDown` / `XF86MonBrightnessUp` | Decrease / increase display backlight by 10%, clamped to 5% to 95% | `brightnessctl`. Repeats while held |
| `XF86TouchpadToggle` | Toggle every detected touchpad | A device with `touchpad` in its name, or the device set in `HYPRFLUX_TOUCHPAD` |
| `XF86Launch1` | Open ROG Control Center | Registered only if `rog-control-center` exists |
| `XF86Launch3` | Select the next ASUS keyboard RGB mode | Registered only if `asusctl` exists |
| `XF86Launch4` | Select the next ASUS performance profile | Registered only if `asusctl` exists |

The lid-switch declarations in `laptops.lua` are disabled examples. See [Hardware and Generated State](/general/hardware) before you enable them.

## Customize safely

Add personal bindings in [`user-keybinds.lua`](/hyprland/userkeybindings), not in the managed base file. Then validate:

```bash
luac -p ~/.config/hypr/UserConfigs/user-keybinds.lua
Hyprland --config ~/.config/hypr/hyprland.lua --verify-config
hyprctl reload
hyprctl configerrors
```
