---
title: Scripts and Utilities
description: The maintained HyprFlux desktop scripts, their entry points, flags, dependencies, and known limits.
---

# Scripts and Utilities

HyprFlux 2.0.0 ships two script directories:

- `~/.config/hypr/scripts/` holds the scripts that HyprFlux maintains.
- `~/.config/hypr/UserScripts/` is the customization layer.

Many of these files are short wrappers. They call `DesktopActions.py` or `WaybarStatus.py`, which use the Python package in `scripts/hyprflux/`. Keep calling the wrapper names on this page.

::: warning A setup rerun replaces both directories
`dotsSetup.sh` replaces the complete `~/.config/hypr` directory, including `UserScripts/`. It makes a backup first, but each run deletes the previous backup. Keep your own copy of personal scripts.
:::

For personal changes, copy a managed script into `UserScripts`, edit that copy, and point its binding or Waybar command at the new path. A `UserScripts` copy does not override the managed script automatically. If the script is a wrapper, its copy must call `../scripts/DesktopActions.py`, because the Python files stay in `scripts/`.

## Supported entry points

Most of these scripts are called by keybindings, the startup configuration, Quick Settings, Wlogout, or Waybar.

Only one HyprFlux Rofi menu opens at a time. A second request leaves the open menu alone.

### Menus and launchers

| Entry point | What it does | Requirements |
|---|---|---|
| `Launcher.sh` | Opens the application launcher. | Rofi. |
| `HyprFlux_Quick_Settings.sh` | Opens configuration files and desktop tools. It also toggles GameMode and the light or dark application preference. | Rofi, the terminal from `user-defaults.lua`, and `$EDITOR` or `nvim`. Theme choosers for Kitty and Rofi appear only when their tools are installed. |
| `ClipManager.sh` | Selects, deletes, or clears `cliphist` entries and copies a selection. | Rofi, `cliphist`, `wl-copy`. `CTRL+Delete` deletes one entry. `ALT+Delete` clears all entries after a confirmation. |
| `RofiEmoji.sh` | Searches `scripts/data/emoji.txt` and copies the chosen emoji. | Rofi and `wl-copy`. |
| `KeyBinds.sh` | Shows the live `hyprctl binds -j` result. | Running Hyprland, Python 3, Rofi. Selecting a row does nothing. |
| `KeyHints.sh` | Opens a curated shortcut sheet. | Yad. It is shorter than the live binding list. |
| `WaybarScripts.sh` | Launches `btop`, `nvtop`, `nmtui`, the configured terminal, the file manager, or the default browser for Waybar. | `--btop`, `--nvtop`, `--nmtui`, `--term`, `--files`, `--browser`. |
| `Dropterminal.sh` | Creates or toggles a floating terminal through the `hyprflux-dropdown` special workspace. | A terminal command argument. It supports Kitty, Foot, Ghostty, and Alacritty. |

### Session and window controls

| Entry point | What it does | Boundary |
|---|---|---|
| `LockScreen.sh` | Calls `loginctl lock-session`. Hypridle responds with Hyprlock. | It does not launch Hyprlock directly. |
| `Wlogout.sh` | Opens the Wlogout power menu on the focused monitor, or closes it if it is open. | Requires `hyprctl`, `jq`, and Wlogout. Hides Suspend or Hibernate when the system cannot do it. |
| `SleepAction.sh` | Runs `suspend`, `hibernate`, or `sleep`. `sleep` suspends if possible and otherwise hibernates. | Add `--check` to test an action without running it. Hibernate needs a `resume=` kernel parameter. The `XF86Sleep` key runs `sleep`. |
| `Hibernate.sh` | Runs `SleepAction.sh hibernate`. | Used by the Wlogout Hibernate button. |
| `KillActiveProcess.sh` | Reads the active-window PID and sends `kill`. | Forceful, compared with `SUPER+Q`. Unsaved work may be lost. |
| `ChangeLayout.sh` | Cycles Dwindle, Master, and Scrolling on the active workspace. | Other workspaces keep their layout. The choice is not written to `user-settings.lua`. |
| `ChangeBlur.sh` | Toggles between the shipped low and normal blur values in memory. | Requires `jq`. A config reload restores the file-backed values. |
| `GameMode.sh` | Disables animations, shadow, blur, rounding, gaps, borders, and transparency. A second run restores the previous values. | State lasts for the session. If you changed one of these settings or reloaded the configuration, the second run only clears the saved state. The wallpaper is not affected. |
| `Refresh.sh` | Reloads Waybar and SwayNC, or starts them if they are not running. | It does not reload the Hyprland configuration or close Rofi. |
| `Hypridle.sh` | Emits Waybar JSON or toggles `hypridle.service`. | Only `status` and `toggle` are accepted. |

### Media, input, and capture

| Entry point | Accepted input | Behavior |
|---|---|---|
| `Volume.sh` | `--get`, `--inc`, `--dec`, `--toggle`, `--toggle-mic`, `--get-icon`, `--get-mic-icon`, `--mic-inc`, `--mic-dec` | Uses `pamixer`. Output and microphone change by 5%. Output can boost to 150%. Changing a level also unmutes the device. |
| `MediaCtrl.sh` | `--nxt`, `--prv`, `--pause`, `--stop` | Uses `playerctl` and sends playback notifications. |
| `Brightness.sh` | `--get`, `--inc`, `--dec` | Uses `brightnessctl`. Changes by 10% and clamps to 5% to 95%. An unknown or missing argument prints the current value. |
| `BrightnessKbd.sh` | `--get`, `--inc`, `--dec` | Targets `*::kbd_backlight`. Changes by 30%. |
| `TouchPad.sh` | No arguments | Toggles every device with `touchpad` in its name. To select another device, set `HYPRFLUX_TOUCHPAD` to its exact name from `hyprctl devices`. A config reload clears the toggle. |
| `SwitchKeyboardLayout.sh` | No arguments | Cycles the layouts from `user-settings.lua` for non-ignored keyboards. Its keybinding is commented out, and Waybar uses `hyprctl switchxkblayout` instead. |
| `ScreenShot.sh` | `--now`, `--in5`, `--in10`, `--win`, `--area`, `--active`, `--save-area` | Saves under the XDG Pictures `Screenshots` directory and copies the image with `wl-copy`. The notification offers **Open** (in Swappy) and **Delete**. See [Hyprland Keybindings](/keybindings/hyprland#screenshots). |
| `Sounds.sh` | `--screenshot`, `--volume`, `--error` | Internal notification-sound helper. Uses `pw-play`, then `paplay`. Set `HYPRFLUX_MUTE_SOUNDS=true` to disable it. |
| `AirplaneMode.sh` | No arguments | Blocks or unblocks Wi-Fi with `rfkill`. It does not change Bluetooth. |
| `Battery.sh` | No arguments | Prints the charge percentage and status of each battery from `BAT0` to `BAT3`. It has no flags or warnings. |

### Waybar helpers

`WaybarCava.sh` is the output adapter for the selected Cava module. It writes a temporary Cava configuration and converts raw values to bar glyphs.

`WaybarStatus.py` supplies JSON to Waybar modules. `updates` counts pending packages from the official repositories, `media` reports the current track, and `keyboard` reports the active layout. `refresh-updates` clears the cached update result, which is otherwise reused for five minutes.

Waybar also calls `Launcher.sh`, `WaybarScripts.sh`, `LockScreen.sh`, and the brightness, volume, Wlogout, update, and wallpaper scripts. See [Waybar](/features/waybar) for the selected module composition.

## Wallpapers and visual presets

Wallpaper selection, effects, randomization, video handling, and automatic rotation are documented together on [Wallpapers](/features/wallpapers). Their main entry points are in `UserScripts`. `StartupWallpapers.sh` restores the saved wallpapers at session start. `WallpaperAwww.sh` is an internal helper that updates the current-wallpaper files from `awww query`.

`Animations.sh` checks a selected preset, copies it to `user-animations.lua`, and reloads Hyprland. It restores the previous file if the reload reports an error. See [user-animations.lua](/hyprland/animation#presets).

`MonitorProfiles.sh` does the same with a `.lua` profile and `monitors.lua`. See [monitors.lua](/hyprland/monitors#apply-a-new-monitor-layout).

## Update and recovery tools

| Script | Scope | Guidance |
|---|---|---|
| `HyprFluxUpdate.sh` | Waybar and Quick Settings update check | Compares the local version marker with the one on GitHub and shows a notification. It changes no files. |
| `Distro_update.sh` | Waybar package update launcher | Opens Kitty and runs a full upgrade with `paru`, `yay`, or `pacman`, in that order. HyprFlux supports only Arch Linux, although the script also has DNF, APT, and Zypper branches. |
| `PortalHyprland.sh` | Manual portal recovery | Restarts the Hyprland and main portal user services. It needs the `--restart` argument, because a restart interrupts active screen sharing. |
| `Polkit.sh` | Startup helper | Starts the first installed authentication agent from a path list. Called by `startup-apps.lua`. |

## Managed script inventory

Review these categories when you look for a script:

| Category | Scripts |
|---|---|
| Entry points | `AirplaneMode.sh`, `Animations.sh`, `Brightness.sh`, `BrightnessKbd.sh`, `ChangeBlur.sh`, `ChangeLayout.sh`, `ClipManager.sh`, `Distro_update.sh`, `Dropterminal.sh`, `GameMode.sh`, `Hibernate.sh`, `HyprFlux_Quick_Settings.sh`, `HyprFluxUpdate.sh`, `Hypridle.sh`, `KeyBinds.sh`, `KeyHints.sh`, `KillActiveProcess.sh`, `Launcher.sh`, `LockScreen.sh`, `MediaCtrl.sh`, `MonitorProfiles.sh`, `Refresh.sh`, `RofiEmoji.sh`, `ScreenShot.sh`, `SleepAction.sh`, `SwitchKeyboardLayout.sh`, `TouchPad.sh`, `Volume.sh`, `WaybarScripts.sh`, `Wlogout.sh` |
| Output and internal helpers | `Battery.sh`, `DesktopActions.py`, `Polkit.sh`, `Sounds.sh`, `StartupWallpapers.sh`, `WallpaperAwww.sh`, `WaybarCava.sh`, `WaybarStatus.py` |
| Shared code and data | `hyprflux/`, `data/emoji.txt`, `data/radio-stations.json` |
| Manual recovery only | `PortalHyprland.sh` |
| Present but not called | `RefreshNoWaybar.sh`, `Tak0-Per-Window-Switch.sh` |

`RefreshNoWaybar.sh` updates the current-wallpaper files and reloads SwayNC. No shipped binding or script calls it.

`Tak0-Per-Window-Switch.sh` has only a commented binding. It also starts its listener without the `--listener` argument that its duplicate-process check expects, so it is not a supported workflow.

## UserScripts scope

The shipped `UserScripts` entries are examples or owner-specific workflows, not a stable public automation API:

| Scope | Entries |
|---|---|
| Wallpaper workflow | `WallpaperSelect.sh`, `WallpaperEffects.sh`, `WallpaperRandom.sh`, `WallpaperAutoChange.sh` |
| General customizable examples | `RofiCalc.sh`, `RofiBeats.sh`, `GitRepoClone.sh`, `TmuxifierProjects.sh`, `Toggle-tuned.sh`, `Weather.py`, `Weather.sh` |
| Policy file | `00-Readme` |

Some of these scripts read optional environment variables:

| Variable | Used by | Default |
|---|---|---|
| `HYPRFLUX_PROJECTS_DIR` | `GitRepoClone.sh`, `TmuxifierProjects.sh` | `~/Documents/Projects` |
| `HYPRFLUX_GITHUB_USER` | `GitRepoClone.sh` | The account from `gh` |
| `HYPRFLUX_TMUXIFIER_BIN` | `TmuxifierProjects.sh` | `~/.tmuxifier/bin/tmuxifier` |
| `HYPRFLUX_MUSIC_DIR` | `RofiBeats.sh` | `~/Music` |
| `HYPRFLUX_WALLPAPER_DIR` | Wallpaper scripts | `~/Pictures/wallpapers` |
| `HYPRFLUX_WALLPAPER_INTERVAL` | `WallpaperAutoChange.sh` | `1800` seconds |

The online stations for `RofiBeats.sh` are in `scripts/data/radio-stations.json`. `Weather.py` is the selected Waybar implementation, and `Weather.sh` remains an alternate example.

## Removed names

The current tree has no `DarkLight.sh`, `Kitty_themes.sh`, `notes-ai`, `ObsidianGenerate.sh`, `RofiSearch.sh`, `SyncBlog.sh`, `SyncDotfiles.sh`, `Tak0-Autodispatch.sh`, `WallustSwww.sh`, `WallpaperSwww.sh`, `WaybarLayout.sh`, or `WaybarStyles.sh`. Old links or tutorials that name those files describe earlier releases. HyprFlux now uses AWWW for active wallpaper startup, one selected Waybar composition, generated palette files, and Lua for compositor configuration.

## Inspect a script safely

Read the script before you run it, especially the update, kill, recovery, and `UserScripts` workflows:

```bash
less ~/.config/hypr/scripts/Volume.sh
bash -n ~/.config/hypr/scripts/Volume.sh
command -v pamixer notify-send
```

Do not assume every script accepts `--help`, `--version`, `--verbose`, or `--dry-run`. Only the arguments listed on this page are implemented by the current source.
