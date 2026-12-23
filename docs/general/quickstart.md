---
title: Install HyprFlux for the First Time
description: A step-by-step tutorial that installs HyprFlux from the bootable ISO, from a blank USB drive to a working Hyprland desktop.
---

# Install HyprFlux for the First Time

This tutorial installs HyprFlux on a computer that does not have Arch Linux yet. You boot from a USB drive, and the installer copies Arch Linux and the HyprFlux desktop to your disk. Then you sign in for the first time. No prior Arch or Hyprland experience is needed.

::: info Already have Arch Linux?
This tutorial installs Arch Linux for you. If Arch is already on your system, follow the [existing-Arch installation guide](/general/installation) instead.
:::

## Before you start

You need:

- An x86_64 computer with at least 4 GB of RAM (8 GB or more is better) and a disk of at least 30 GB.
- A USB drive of 8 GB or more.

The installation works offline. You need the internet only to download the ISO.

::: warning This erases a disk
The installer erases the whole disk you select. Use a spare machine or a virtual machine if you are unsure, and back up anything important first.
:::

For the full requirements, see the [complete ISO installation guide](/general/iso-installation#prerequisites).

## Step 1: Download and verify the ISO

The ISO is split into three parts on GitHub. These commands download, join, and verify it:

```bash
curl -fL "https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.part[1-3]" -o "@ISO@.part#1"
curl -fLO https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.sha256
cat @ISO@.part? > @ISO@
sha256sum -c @ISO@.sha256
```

Wait for the last command to print `OK` before you continue. If it does not, download the ISO again. The [download page](/general/download) has a single-file mirror and the steps for Windows.

## Step 2: Write the ISO to a USB drive

Find your USB drive with `lsblk`, then write the ISO to it:

```bash
lsblk
sudo dd bs=4M if=hyprflux-*.iso of=/dev/sdX status=progress oflag=sync
```

::: warning This erases the USB drive
`dd` writes to the whole device, not a partition. Check `/dev/sdX` before you run this. The wrong device name destroys its data.
:::

[balenaEtcher](https://etcher.balena.io/) works too if you prefer a graphical tool.

## Step 3: Boot the ISO

Insert the USB drive, restart the computer, and open the firmware boot menu. Select the USB device.

![HyprFlux UEFI boot menu](./assets/img-1.webp)

Choose the normal HyprFlux installer option. The boot splash appears, then the installer starts:

![HyprFlux boot splash](./assets/img.webp)

## Step 4: Follow the installer

The installer shows one question per screen. Use the arrow keys to move, Enter to select, and Esc to go back.

1. **Start.** Select **Start**. Nothing is erased yet.
2. **Timezone.** With an internet connection, the installer sets it for you. Otherwise, type your city and select the match.
3. **Username and password.** Choose a lowercase username, then enter a password twice. The password is used for your account and the root account.
4. **Disk.** Select the disk that you want to erase.

   ![Disk selection](./assets/v2-disk.webp)

5. **Swap.** Keep the recommended size.
6. **Review.** Check every line, then select **Install**. Confirm that the disk can be erased.

   ::: warning This erases the selected disk
   Check the device and size before you confirm. This cannot be undone.
   :::

To partition the disk yourself, see the [complete ISO installation guide](/general/iso-installation#_5-choose-a-disk-method).

The installer now copies the system, installs the drivers for your graphics card, and sets up the bootloader. On an SSD this takes a minute or two. A slow USB drive takes longer.

## Step 5: Reboot

When the installer finishes, remove the USB drive and press Enter. The computer reboots.

## Step 6: Sign in

After the reboot, sign in through SDDM with the username and password you created. On this first login, HyprFlux finishes a few setup steps in the background. It applies your GTK, icon, cursor, and font settings, sets the wallpaper, and starts the audio services. Give it a moment before everything feels settled.

## You are done

You now have a working HyprFlux desktop. Hyprland is the window manager, and Waybar, Rofi, SwayNC, and the rest of the default stack are configured and running.

## Next steps

- [Hyprland keybindings](/keybindings/hyprland). Learn the shortcuts before you start navigating.
- [Features](/features/hyprland). See what each part of the desktop does.
- [Configuration](/hyprland/hyprland). Customize your setup.
- [Troubleshooting](/general/troubleshooting). Use this if something does not work as described here.
- [Existing-Arch installation](/general/installation). The guide to use next time, if you install HyprFlux on a system that already runs Arch Linux.

If you hit a problem this tutorial does not cover, open a [GitHub issue](https://github.com/ahmad9059/HyprFlux/issues). Include the step you were on and the relevant files from `/var/log/hyprflux-installer/`.
