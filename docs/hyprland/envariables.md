---
title: env-variables.lua
description: The HyprFlux module that sets the compositor session environment.
---

# `env-variables.lua`

Path: `~/.config/hypr/UserConfigs/env-variables.lua`

[View the source](https://github.com/ahmad9059/HyprFlux/blob/179d8321f3566a34a02bdf3a408d657a0e833d37/.config/hypr/UserConfigs/env-variables.lua).

This module configures the compositor session environment with `hl.env`. It must load before every other `hl.*` call in `hyprland.lua`.

## Syntax

```lua
hl.env("XDG_CURRENT_DESKTOP", "Hyprland")
hl.env("MOZ_ENABLE_WAYLAND", "1")
```

Lua strings do not expand `$HOME` or other shell variables. Build paths with `os.getenv`:

```lua
local Home = os.getenv("HOME")
hl.env("HYPRSHOT_DIR", Home .. "/Pictures/Screenshots")
```

## Active groups

| Group | Current configuration |
|---|---|
| Toolkit backends | GTK and Qt prefer Wayland with fallbacks. Clutter is forced to Wayland |
| Session identity | `XDG_CURRENT_DESKTOP`, `XDG_SESSION_DESKTOP`, and `XDG_SESSION_TYPE` identify Hyprland and Wayland |
| Qt | Automatic scaling, client decorations, Qt platform theme, and the Hyprland Qt/QML style |
| Scaling | GTK and Qt scale factors default to `1` |
| Cursor | Hyprcursor and XCursor use Bibata Modern Classic at size 24 |
| Browsers and Electron | Firefox uses Wayland if you install it. Electron chooses its platform automatically |

`QT_QPA_PLATFORMTHEME` is set once, to `qt5ct`. The `qt6ct` plugin also answers to that name, so each Qt version loads its own compatible plugin. Do not add a second assignment for `qt6ct`, because it breaks the Qt 5 theme integration.

## Scaling

Coordinate application scaling with the scale in the generated `monitors.lua`. Change one variable at a time and test both native Wayland and XWayland applications. Some toolkit scale variables accept different value types, so do not copy a fractional monitor scale into every environment variable.

## GPU marker block

The installer writes detected GPU settings only between these markers:

```lua
-- >>> GPU_CONFIG_START >>>
-- generated settings
-- >>> GPU_CONFIG_END <<<
```

Do not edit inside the block. Module 16 can replace it during installation or hardware detection. Put deliberate user overrides outside the markers and validate them against current upstream guidance.

The NVIDIA, VM, and diagnostic settings elsewhere in the file are commented examples, not active defaults. Enable them only for a diagnosed need.

## Validation

```bash
luac -p ~/.config/hypr/UserConfigs/env-variables.lua
Hyprland --config ~/.config/hypr/hyprland.lua --verify-config
```

Environment changes may need a new compositor session to reach processes that had already started.
