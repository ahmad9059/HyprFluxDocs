---
title: user-defaults.lua
description: The HyprFlux module that centralizes default application choices.
---

# `user-defaults.lua`

Path: `~/.config/hypr/UserConfigs/user-defaults.lua`

[View the source](https://github.com/ahmad9059/HyprFlux/blob/560fb083ef0d679083c32989fcdb701e197ec6d7/.config/hypr/UserConfigs/user-defaults.lua).

This module centralizes application choices and returns them as a Lua table. It replaces the old global variables from `01-UserDefaults.conf`.

## Current fields

```lua
local defaults = {
    edit = os.getenv("EDITOR") or "nvim",
    term = "kitty",
    files = "thunar",
    search_engine = "https://www.google.com/search?q={}",
}

return defaults
```

| Field | Purpose |
|---|---|
| `edit` | Declared editor default, using `$EDITOR` when set |
| `term` | Terminal command used by user bindings |
| `files` | File-manager command used by user bindings |
| `search_engine` | Search URL template reserved by the configuration |

`edit` and `search_engine` have no active consumer in the shipped `.config` tree. Quick Settings opens files with `$EDITOR` from the session environment, or with `nvim` when it is unset. To change that editor, set `EDITOR` instead of the `edit` field.

## Import the module

Other Lua modules access the returned table explicitly:

```lua
local defaults = require("UserConfigs.user-defaults")

hl.bind("SUPER + RETURN", hl.dsp.exec_cmd(defaults.term))
hl.bind("SUPER + F", hl.dsp.exec_cmd(defaults.files))
```

The values are module-scoped. Shell commands such as `echo $term` cannot read them, and Lua strings do not perform shell variable expansion.

## Safe customization

Use command names that can be run directly:

```lua
local defaults = {
    edit = "nvim",
    term = "foot",
    files = "foot -e yazi",
    search_engine = "https://duckduckgo.com/?q={}",
}
```

Quick Settings and the Waybar launchers read `term` and `files` as text and do not run the Lua file. Keep the simple `name = "value"` layout with a literal string, and do not use shell pipelines.

The dropdown terminal supports Kitty, Foot, Ghostty, and Alacritty. The Waybar buttons for `btop`, `nvtop`, and `nmtui` support the same terminals and `footclient`. Another value of `term` works for `SUPER+RETURN` but not for those tools.

Validate after editing:

```bash
luac -p ~/.config/hypr/UserConfigs/user-defaults.lua
Hyprland --config ~/.config/hypr/hyprland.lua --verify-config
```
