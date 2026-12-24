---
title: Rofi
description: The HyprFlux application launcher and the Rofi-based menus that back several desktop tools.
---

# Rofi

Rofi provides the HyprFlux application launcher and the presentation layer for several script-backed menus. It does not own wallpaper-derived theming or a Waybar layout selector.

## Configuration chain

The normal launcher follows this chain:

```text
config.rasi
`- master-config.rasi
   `- hyprflux-colors.rasi
```

`config.rasi` imports the shared master and overrides its fonts. The master defines the one-column, eight-row launcher and imports the generated palette. The launcher script `~/.config/hypr/scripts/Launcher.sh` adds window mode:

```bash
rofi -show drun -modi drun,filebrowser,run,window
```

The default binding is `SUPER+D`. Only one HyprFlux menu opens at a time. A second shortcut leaves the open menu in place, so press `Esc` to close it first.

The repository's `.config/rofi/` directory is canonical. `hyprflux-colors.rasi` is generated from the central HyprFlux palette and is not regenerated at runtime. Contributors regenerate all tracked color outputs with:

```bash
./utilities/sync-colors.sh
```

CI checks that the generated files are current and that the canonical `.config` tree matches its parity mirror.

## Shipped presentations

| File | Purpose |
|---|---|
| `config.rasi` | Main launcher font override |
| `config-compact.rasi` | Two-column, five-row compact base |
| `config-calc.rasi` | Calculator input and result |
| `config-clipboard.rasi` | Clipboard history |
| `config-emoji.rasi` | Emoji picker |
| `config-wallpaper.rasi` | Wallpaper thumbnails |
| `config-wallpaper-effect.rasi` | Image effect picker |
| `config-edit.rasi` | HyprFlux Quick Settings |
| `config-Monitors.rasi` | Monitor profiles |
| `config-Animations.rasi` | Hyprland animation presets |
| `config-keybinds.rasi` | Live keybinding search |
| `config-rofi-Beats.rasi` | Media list |
| `config-rofi-Beats-menu.rasi` | Media source chooser |

These files are presentations. The data collection and the side effects belong to the Python package `~/.config/hypr/scripts/hyprflux/`. The shell scripts in the next table are its entry points.

## Live menus

| Menu | How it works |
|---|---|
| Clipboard | `ClipManager.sh` reads `cliphist`. The selection is decoded and copied. `CTRL+Delete` removes an entry, and `ALT+Delete` clears the history after a confirmation |
| Calculator | `RofiCalc.sh` evaluates repeated input with `qalc` and copies the result |
| Emoji | `RofiEmoji.sh` lists `~/.config/hypr/scripts/data/emoji.txt` and copies the selected symbol |
| Wallpapers | `WallpaperSelect.sh` shows image previews, labels videos, and applies the selection to the focused monitor |
| Wallpaper effects | `WallpaperEffects.sh` offers ImageMagick transformations |
| Animations | `Animations.sh` installs a selected Lua preset and reloads Hyprland. It restores the previous file if the reload fails |
| Monitor profiles | `MonitorProfiles.sh` copies a Lua profile to `monitors.lua` and reloads Hyprland. It restores the previous file if the reload fails |
| Keybindings | `KeyBinds.sh` shows live `hyprctl binds -j` output. Selecting a row does nothing |
| Rofi Beats | `RofiBeats.sh` selects online stations, local music, shuffle, or stop. Edit the stations in `~/.config/hypr/scripts/data/radio-stations.json` |
| Quick Settings | `HyprFlux_Quick_Settings.sh` opens configuration files, tools, and scripts |

Useful bindings from the shipped Lua modules:

| Binding | Menu |
|---|---|
| `SUPER+D` | Application launcher |
| `SUPER+V` | Clipboard |
| `SUPER+ALT+E` | Emoji |
| `SUPER+CTRL+C` | Calculator |
| `SUPER+SHIFT+E` | HyprFlux Quick Settings |
| `SUPER+SHIFT+A` | Animation presets |
| `SUPER+SHIFT+K` | Keybinding search |
| `SUPER+SHIFT+M` | Rofi Beats |
| `SUPER+SHIFT+W` | Wallpapers |
| `SUPER+CTRL+W` | Wallpaper effects |

Quick Settings shows these entries only when the required tool is installed:

- **Choose Kitty Terminal Theme** opens Kitty's own theme browser.
- **Choose Rofi Theme** opens `rofi-theme-selector`, which comes with Rofi.
- **Toggle preferred light/dark appearance** changes the GNOME `color-scheme` preference. It does not change the GTK theme.

HyprFlux ships no Waybar layout selector.

## Troubleshooting

Run the main launcher directly:

```bash
rofi -show drun -modi drun,filebrowser,run,window
```

A menu script that fails shows a desktop notification with the error. Run the script from a terminal to see the same message:

```bash
bash ~/.config/hypr/scripts/ClipManager.sh
```

## Related pages

- [Waybar](./waybar.md)
- [Wallpapers](./wallpapers.md)
- [Hyprland keybinding authoring](../hyprland/userkeybindings.md)
