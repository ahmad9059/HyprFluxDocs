---
title: GTK, Qt, Kvantum, Icons, and Cursors
description: How HyprFlux configures GTK, Qt5, Qt6, Kvantum, icons, and cursors, and how to check which settings are active.
---

# GTK, Qt, Kvantum, Icons, and Cursors

HyprFlux ships toolkit configuration for GTK, Qt5, Qt6, and Kvantum. The settings are static. There is no single wallpaper-derived or unified theme state, so each toolkit keeps its own configuration.

## Configuration ownership

| Area | Owner |
|---|---|
| Qt packages | `qt5ct`, `qt6ct`, `qt6-svg`, `kvantum`, and `kvantum-qt5` in the main package batch |
| Qt configuration | `~/.config/qt5ct/` and `~/.config/qt6ct/`, deployed by `modules/02-dotfiles.sh` |
| Kvantum | `~/.config/Kvantum/`, deployed by module 02 |
| GTK themes | Bundled `.themes`, installed by `modules/04-themes.sh`. Settings written by `modules/07-gtk.sh` |
| Icons | `papirus-icon-theme` with cyan folders from module 04, and the Papirus-Dark selection from module 07 |
| Xcursor | Future Black during theme setup, with Bibata values in the Hyprland environment |
| Hyprcursor | Bibata Modern Classic, set at every session start by `startup-apps.lua` |
| Hyprtoolkit colors | `~/.config/hypr/hyprtoolkit.conf`, deployed by module 02 |

See `dotsSetup.sh` for the module order.

## Qt5ct and Qt6ct

Both shipped controller files select:

| Setting | Value |
|---|---|
| Color scheme | Bundled Catppuccin Mocha color file |
| Palette | Custom |
| Icon theme | `Papirus-Dark` |
| Widget style | `kvantum` |
| Fixed font | Adwaita Sans 10 |
| General font | Adwaita Sans 12 |

During deployment, module 02 replaces the repository home placeholder in the Qt color-file paths with the installing user's home directory. Quick Settings also exposes the controllers.

## Kvantum

HyprFlux bundles exactly two Kvantum themes:

- `catppuccin-mocha-blue`
- `catppuccin-latte-blue`

The shipped Kvantum configuration selects Mocha Blue. To select it again after a change, run:

```bash
kvantummanager --set catppuccin-mocha-blue
```

Qt5ct and Qt6ct both select `kvantum`, so Kvantum is the active style for Qt Widgets applications. The `kvantum` package provides the Qt6 engine and `kvantum-qt5` provides the Qt5 engine. Kvantum does not style Qt Quick/QML applications.

## Platform theme variable

`env-variables.lua` sets `QT_QPA_PLATFORMTHEME` once, to `qt5ct`. This value works for both Qt versions, because the Qt6ct plugin also answers to the `qt5ct` name. Do not add a second assignment for `qt6ct`. The later value wins, and it breaks Qt5 theme integration.

## Hyprtoolkit applications

Native Hyprtoolkit applications, such as the `hyprpolkitagent` password dialog, use neither Qt5ct nor Kvantum. They read their colors from `~/.config/hypr/hyprtoolkit.conf`, which ships a matching Catppuccin Mocha palette with blue accents.

## Installed defaults

| Setting | Value | Notes |
|---|---|---|
| GTK theme | `HyprFlux-Compact` | Written to the GTK settings files and gsettings. `Material-DeepOcean-BL` is also installed but not selected |
| Icons | `Papirus-Dark` | A pacman hook restores the cyan folders after Papirus upgrades |
| GTK cursor | `Future-black Cursors` | Written to the GTK settings files and gsettings |
| Hyprcursor | `Bibata-Modern-Classic`, size 24 | `hyprctl setcursor` reapplies it at every session start |
| Xcursor | `Bibata-Modern-Classic`, size 24 | Set in the environment only. No legacy Bibata `cursors/` payload is installed, so legacy clients may fall back |
| GTK font | Adwaita Sans 11 | Written to the GTK settings files and gsettings |
| Kvantum theme | `catppuccin-mocha-blue` | Used by Qt5 and Qt6 widget applications |

The first Hyprland session does not override these values. `initial-boot.sh` only writes a marker file. If theming looks inconsistent, inspect the current settings rather than rerunning the whole installer. See [Diagnose the active theme](#diagnose-the-active-theme).

## Static colors

Qt, Kvantum, GTK, icons, and cursors use bundled static theme data. They are not generated from the current wallpaper. The central HyprFlux color generator updates Rofi, Waybar, Kitty, Foot, SwayNC, and Wlogout, but not these toolkit themes.

## Diagnose the active theme

If an application does not match the installed defaults, check what is actually active.

Open the controllers directly:

```bash
qt5ct
qt6ct
```

Check which `QT_QPA_PLATFORMTHEME` value a running Qt application received. Replace `<process-name>` with its executable name:

```bash
tr '\0' '\n' < /proc/$(pgrep -n '<process-name>')/environ | grep '^QT_'
```

The expected value is `QT_QPA_PLATFORMTHEME=qt5ct`. A running application keeps its original environment, so reopen it after you change the variable.

Check the GTK and Qt settings that the installer wrote:

```bash
gsettings get org.gnome.desktop.interface gtk-theme
gsettings get org.gnome.desktop.interface icon-theme
gsettings get org.gnome.desktop.interface cursor-theme
grep -E '^(style|icon_theme|color_scheme_path)=' ~/.config/qt5ct/qt5ct.conf ~/.config/qt6ct/qt6ct.conf
```

## Related pages

- [Application style integration](../hyprland/application-style.md)
- [Kitty](./kitty.md)
- [Rofi](./rofi.md)
