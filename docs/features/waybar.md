---
title: Waybar
description: The HyprFlux Waybar panel, its layout, module groups, colors, and common interactions.
---

# Waybar

Waybar is the main HyprFlux panel. HyprFlux ships one active horizontal layout, reusable module banks, grouped drawers, and a static generated color palette. It installs `waybar-git` because the workspace module uses Hyprland's Lua dispatcher support.

## Files

```text
~/.config/waybar/
|- config                # entrypoint that selects a layout preset
|- configs/HyprFlux-Default-Laptop  # active layout and module placement
|- style.css             # imports the default stylesheet
|- Modules               # standard Waybar modules
|- ModulesCustom         # HyprFlux commands and launchers
|- ModulesGroups         # expandable drawers
|- ModulesWorkspaces     # workspace display variants
|- ModulesVertical       # optional vertical variants, not in the layout
|- UserModules           # personal module overrides, empty by default
|- hyprflux-colors.css   # generated static palette
`- style/HyprFlux-Default.css
```

The `config` file only includes the `HyprFlux-Default-Laptop` preset, which is the single shipped layout. The preset loads `UserModules` first, then the shared module banks.

The first definition of a setting wins. To change a module, add your values to `UserModules`:

```json
{
  "clock": { "format": "{:%H:%M}" }
}
```

To change module placement, set `modules-left`, `modules-center`, or `modules-right` in `config`. Each list replaces the whole list from the preset.

The repository's `.config/waybar/` directory is canonical. `base-dots/config/waybar/` is a parity mirror, not a second deployment source.

## Active layout

| Region | Modules |
|---|---|
| Left | separators, Cava visualizer, player controls, active-window title |
| Center | window-rewrite workspaces, clock, weather, idle inhibitor |
| Right | application, notification, tray, terminal, updater, laptop, hardware, audio, and status groups |

The groups are defined in `ModulesGroups`. All of them except Laptop expand when you hover over them:

| Group | Contents |
|---|---|
| Applications | Rofi, wallpaper selector, Thunar, Kitty, browser, quick settings |
| Notifications | SwayNC state and the HyprFlux updater |
| Laptop | Backlight and battery |
| Hardware | Temperature, CPU, power profile, memory, disk |
| Audio | Output volume and microphone |
| Status | Wlogout, lock, keyboard layout |

`ModulesWorkspaces` contains several display variants, but the active layout uses `hyprland/workspaces#rw`. It uses Waybar's native click handling and disables scrolling. Most other variants change the workspace when you scroll.

## Colors and styling

Waybar colors do not change with the wallpaper. The default stylesheet imports `hyprflux-colors.css`, which is generated from the central HyprFlux palette by `utilities/sync-colors.sh`.

For source development, edit the central palette and regenerate the outputs:

```bash
./utilities/sync-colors.sh
```

Do not hand-edit `hyprflux-colors.css` in a source contribution. CI verifies the generated output and the `.config`/`base-dots` parity.

## Common interactions

| Control | Action |
|---|---|
| Rofi button | Left click opens `drun`, run, file-browser, and window modes. Middle-click opens the wallpaper selector |
| Wallpaper button | Middle-click opens the selector. Images use AWWW and videos use mpvpaper |
| Terminal button | Resolves the terminal from `user-defaults.lua` and opens Kitty by default |
| SwayNC button | Left click toggles the panel. Right click toggles do-not-disturb |
| System updater | Shows the number of official repository updates, without AUR updates. Left click starts the system update. Right click refreshes the count |
| HyprFlux updater | Checks for a newer HyprFlux version and shows a notification. It changes no files |
| Player | Left click selects the previous track, middle-click plays or pauses, and right click selects the next track. The wheel adjusts volume |
| Hardware controls | Right click on temperature opens `nvtop`. Right click on CPU or memory opens `btop` |
| Audio controls | Left click mutes, right click opens `pavucontrol`, and the wheel adjusts volume |
| Power control | Left click opens the adaptive Wlogout launcher. Right click changes the blur |
| Lock control | Calls the HyprFlux lock bridge |

The exact commands live in `Modules` and `ModulesCustom`.

## Reload and troubleshoot

Reload a running bar after you edit it:

```bash
pkill -SIGUSR2 waybar
```

Restart it if a reload is not enough:

```bash
pkill waybar
waybar
```

Run Waybar in a terminal to see module errors:

```bash
waybar -l debug
```

## Related pages

- [Rofi](./rofi.md)
- [Wallpapers](./wallpapers.md)
- [SwayNC](./swaync.md)
- [Wlogout](./wlogout.md)
