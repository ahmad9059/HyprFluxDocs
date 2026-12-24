---
title: Wallpapers
description: How HyprFlux handles image and video wallpapers with AWWW and mpvpaper, plus effects, rotation, and known limits.
---

# Wallpapers

HyprFlux uses AWWW for image wallpapers and mpvpaper for video wallpapers. Wallpaper state also backs the image effects and the alternate Hyprlock background. It does not generate the desktop application palette.

## Ownership chain

1. `modules/12-wallpapers.sh` replaces `~/Pictures/wallpapers` with a shallow clone of [WallpaperBank](https://github.com/ahmad9059/WallpaperBank).
2. The same module installs bundled prebuilt `awww` and `awww-daemon` binaries under `/usr/local/bin`, with `awww-git` through `yay` as a fallback.
3. `startup-apps.lua` runs `StartupWallpapers.sh`, which starts `awww-daemon` and restores the saved wallpaper of each monitor.
4. Scripts under `~/.config/hypr/UserScripts/` select, transform, randomize, or rotate images. They are wrappers around `~/.config/hypr/scripts/hyprflux/wallpaper.py`.
5. `mpvpaper`, installed through the repository or AUR helper, handles user-added video files.

The ISO sets a wallpaper on the first login. The one-line installer does not, so select one after you install.

The wallpaper repository and Neovim repository are external and not pinned by the installer. At the time of the last audit, the wallpaper bank contained static images and GIFs but no supported video files.

## Runtime state files

| File | Purpose |
|---|---|
| `~/.local/state/hyprflux/wallpapers.json` | Saved image or video for each monitor, restored at session start |
| `~/.config/rofi/.current_wallpaper` | Symlink to the last applied image |
| `~/.config/hypr/wallpaper_effects/.wallpaper_current` | Copy of the last applied image, used as the alternate Hyprlock background |
| `~/.cache/hyprflux/effects/` | Generated effect output, one file for each monitor |

These are runtime artifacts. They do not feed color generation for Waybar, Kitty, SwayNC, Wlogout, or Rofi.

## AWWW versus SWWW

AWWW is the active image engine. The `swww` package remains in the install inventory as source residue, but no active `swww-daemon` or `swww img` workflow ships. Do not start both wallpaper daemons.

## Select an image

The supported selector is:

```bash
~/.config/hypr/UserScripts/WallpaperSelect.sh
```

Press `SUPER+SHIFT+W` to open it. It searches the wallpaper bank recursively and lists supported image and video files, with thumbnails for images. The first entry, **Random wallpaper**, picks any listed file. For an image selection it:

1. Starts AWWW if needed.
2. Applies the image to the focused monitor, without a transition.
3. Stops the HyprFlux video wallpaper on that monitor, if one is running.
4. Saves the selection for that monitor and updates the runtime state files.

To use a different directory, pass it as the first argument or set `HYPRFLUX_WALLPAPER_DIR`.

The active Waybar application drawer also exposes this selector through a middle-click on the menu or wallpaper icon.

## Apply image effects

`SUPER+CTRL+W` runs:

```bash
~/.config/hypr/UserScripts/WallpaperEffects.sh
```

The Rofi menu applies ImageMagick transforms such as grayscale, blur, edge detection, emboss, negate, oil paint, posterize, sepia, sharpen, vignette, and zoom. The effect applies to the focused monitor through AWWW, without changing the source image. It needs an image wallpaper, not a video. Select **No Effects** to return to the original image. Effects are not saved, so the next session restores the original image.

## Pick a random image

`CTRL+ALT+W` runs:

```bash
~/.config/hypr/UserScripts/WallpaperRandom.sh
```

It chooses an image, applies it to the focused monitor, and updates the runtime state files. It does not select videos.

## Automatic rotation

Automatic rotation is off by default. The example in `startup-apps.lua` would call:

```bash
~/.config/hypr/UserScripts/WallpaperAutoChange.sh ~/Pictures/wallpapers
```

The script picks a random image, applies it to the monitor that is focused at that moment, and waits 1,800 seconds before the next change. Set `HYPRFLUX_WALLPAPER_INTERVAL` to change the interval in seconds. It ignores videos and other files. If a change fails, the script shows a notification and stops.

## Video wallpaper

Add an `.mp4`, `.mkv`, `.mov`, or `.webm` file to the wallpaper directory and select it through `WallpaperSelect.sh`. The selector starts mpvpaper on the focused monitor:

```bash
mpvpaper <monitor> -o 'load-scripts=no no-audio --loop' /path/to/video
```

The selection is saved for that monitor, so the video returns in the next session. To stop the video, select an image on the same monitor.

## Troubleshooting

Check the daemon and the current AWWW cache:

```bash
pgrep -a awww-daemon
awww query
```

If a selection has no effect, run `WallpaperSelect.sh` in a terminal and read the error it prints. The selector needs Python, Rofi, and AWWW. Videos also need mpvpaper, and effects need ImageMagick. If a video does not start, read the `video-*.log` file in the `hyprflux-*` directory under `$XDG_RUNTIME_DIR`.

## Related pages

- [Rofi](./rofi.md)
- [Waybar](./waybar.md)
- [Startup applications](../hyprland/startup_apps.md)
