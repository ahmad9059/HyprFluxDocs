---
title: HyprFlux ISO v2.0.0 Release
description: HyprFlux ISO v2.0.0 installs a complete desktop offline in about a minute, with NVIDIA, AMD, and Intel graphics drivers included.
---

# HyprFlux ISO v2.0.0

_Published: @DATE@_

HyprFlux ISO v2.0.0 installs completely offline, in about a minute. The ISO holds the finished system, and the installer copies it to your disk instead of downloading and installing every package.

[View the official v2.0.0 release and assets](https://github.com/ahmad9059/HyprFlux-ISO/releases/tag/v2.0.0).

## Highlights

- Installation takes about one minute in virtual machines on an SSD. A slow USB drive takes longer.
- No internet connection is needed for the installation or the first start, including the Neovim and tmux plugins.
- NVIDIA, AMD, and Intel graphics drivers are on the ISO. The installer selects them for your hardware.
- The new installer shows one short question per screen and a review before it writes anything.

## Installer

- Sets the timezone automatically when online, and asks only when the lookup fails.
- Uses the hostname `hyprflux`, the US keyboard layout, and `en_US.UTF-8` without asking.
- Supports automatic and manual partitioning, on UEFI and legacy BIOS.
- Checks the installation image for damage before it offers to reboot.
- Shows a progress bar while it works, and the total installation time at the end.

## Graphics

- NVIDIA GTX 16 and RTX 20 series or newer cards use the open NVIDIA kernel modules. The review screen can switch to Nouveau.
- Older NVIDIA cards use Nouveau.
- AMD and Intel graphics use the Mesa Vulkan drivers. Intel also gets its video acceleration driver.

This release was tested in virtual machines. The NVIDIA and AMD drivers install correctly there, but were not tested on physical cards before the release. Report problems in [GitHub Issues](https://github.com/ahmad9059/HyprFlux/issues).

## Desktop

- Redesigned the Wlogout power menu and added sleep actions that follow the system policy.
- Improved Waybar, SwayNC, and the Rofi menus.
- Themed Qt applications with Kvantum and Catppuccin Mocha.
- Changed the web apps from Chromium to Google Chrome.
- The first login applies the wallpaper.
- The home folder no longer contains files left over from the installation.

## Download and verify

GitHub limits release files to 2 GiB, so the ISO has three parts there. These commands download, join, and verify it on Linux:

```bash
curl -fL "https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.part[1-3]" -o "@ISO@.part#1"
curl -fLO https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.sha256
cat @ISO@.part? > @ISO@
sha256sum -c @ISO@.sha256
```

The SHA-256 digest of the joined ISO is:

```text
@SHA@
```

The [download page](/general/download) has a single-file mirror and the steps for Windows. Continue with the [ISO installation guide](/general/iso-installation).

## Important upgrade notes

- The ISO performs a new installation. It does not upgrade an existing v1.5.0 system.
- Automatic partitioning erases the entire selected disk.
- The ISO is about 4.7 GB because it contains every package. Use a USB drive of 8 GB or more.
