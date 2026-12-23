---
title: Install HyprFlux from the ISO (Complete Procedure)
description: The complete procedure for installing HyprFlux from the bootable ISO, covering both automatic and manual disk partitioning.
---

# Install HyprFlux from the ISO (Complete Procedure)

**Goal:** install a complete HyprFlux desktop on a computer that does not have Arch Linux yet, using the bootable ISO. This page covers automatic and manual partitioning, plus what to do when a step does not go as expected.

::: tip New to HyprFlux?
If this is your first install and you do not need manual partitioning, follow the [guided tutorial](/general/quickstart) instead. It walks the same installer using automatic partitioning.
:::

The HyprFlux ISO contains a complete Arch Linux system with the HyprFlux desktop. The installer copies it to your disk and sets up what differs between computers. It works offline from start to finish.

## Prerequisites

- An x86_64 computer.
- At least 4 GB of RAM, though 8 GB or more is recommended.
- A disk with at least 25 GiB, plus the size of your swap partition.
- A USB drive of 8 GB or more.

The installer refuses a disk that is too small. Leave room for applications and personal files. You do not need an internet connection.

## Download and verify

Download the ISO from the [download page](/general/download). It explains how to join the parts from GitHub, and how to verify the checksum. Continue only when the check reports `OK`.

## Create the bootable USB

::: warning The selected USB device is erased
`dd` writes to the entire destination device. Confirm the device with `lsblk` and replace `/dev/sdX` with the USB device, not one of its partitions. Choosing the wrong device destroys its data.
:::

```bash
lsblk
sudo dd bs=4M if=hyprflux-*.iso of=/dev/sdX status=progress oflag=sync
```

You can also use [balenaEtcher](https://etcher.balena.io/) or another tool that writes the raw ISO image.

## Boot the ISO

1. Insert the USB drive and open your firmware boot menu.
2. Select the USB device.
3. Choose the normal HyprFlux installer. A copy-to-RAM option is also available.

The image supports UEFI through GRUB and legacy BIOS through Syslinux.

![HyprFlux UEFI boot menu](./assets/img-1.webp)

![HyprFlux boot splash](./assets/img.webp)

The live environment signs in as root on `tty1` and starts the text installer automatically. If you exit the installer, you are left at a root shell.

## Installation flow

The installer shows one question per screen. Use the arrow keys to move, Enter to select, and Esc to go back. Nothing is written to a disk until you confirm the review.

### 1. Start

Select **Start**.

![Installer start screen](./assets/v2-welcome.webp)

### 2. Timezone

With an internet connection, the installer finds your timezone and skips this screen. Without one, type a city or region to search, select your timezone, and confirm the time shown.

![Timezone search](./assets/v2-timezone.webp)

The hostname is always `hyprflux`, the keyboard layout is US, and the language is `en_US.UTF-8`. You can change all three after the installation.

### 3. Username

Enter a lowercase username.

![Username screen](./assets/v2-username.webp)

### 4. Password

Enter a password twice. It is used for your account and for the root account.

### 5. Choose a disk method

Select a disk to use all of it, or select **Partition manually**.

![Disk selection](./assets/v2-disk.webp)

**Automatic partitioning** creates a GPT and ext4 layout and erases the entire selected disk. UEFI systems get an EFI System Partition, and BIOS systems get a BIOS Boot partition. The next screen lets you choose a swap size or no swap.

::: warning Automatic partitioning destroys the selected disk
Back up all required data and verify the device and size. The installer cannot undo the wipe.
:::

**Manual partitioning** opens a root shell after the review, so you can partition, format, and mount storage yourself. Mount root at `/mnt/archinstall`. On UEFI, mount the EFI System Partition at `/mnt/archinstall/boot`. Type `exit` when you finish.

Wait a second between `mkfs` and `mount`. A `mount` that runs immediately after formatting can fail to recognize the new filesystem.

Manual partitioning is an expert workflow. The installer does not check dual-boot safety or encryption.

### 6. Review

The review lists every answer. Select a line to change it. With automatic partitioning, the installer asks once more before it erases the disk, and the answer starts on **No**.

![Review screen](./assets/v2-review.webp)

The installer selects the graphics drivers for your hardware:

- NVIDIA GTX 16 and RTX 20 series or newer cards use the open NVIDIA kernel modules. The review shows this choice, and you can switch to Nouveau.
- Older NVIDIA cards use Nouveau.
- AMD and Intel graphics use the Mesa drivers.

All of these drivers are on the ISO.

### 7. Installation

The installer copies the system, creates your account, installs the graphics drivers, builds the initramfs, and installs GRUB. It then checks the ISO image, the initramfs, `fstab`, and the boot menu. A failed check prevents the reboot.

In virtual machines on an SSD, this takes about one minute. A slow USB drive takes longer.

### 8. Final reboot

When the installer finishes, it shows the installation time. Remove the USB drive and press Enter to reboot.

## First desktop login

Boot the installed system and sign in through SDDM with the account you created during installation. At the first desktop login, a small fixup:

- applies GTK, icon, cursor, font, and dark-mode settings
- applies `nwg-look` settings
- sets the wallpaper
- enables the PipeWire and WirePlumber user services.

The installer does not configure automatic login.

## Verify your installation

The installation is successful once you can sign in through SDDM and reach a working Hyprland desktop. If SDDM does not offer a session, or the desktop does not start, do not rerun the installer yet. Check the logs below first, because a rerun replaces some of your managed state.

## If something goes wrong

After installation, inspect the installer logs with:

```bash
sudo ls -R /var/log/hyprflux-installer
```

If the installation fails, the screen shows the reason. The logs of the live system are in `/var/log/hyprflux-installer` until you restart the computer.

If the installer exits before it modifies storage, correct the reported problem and restart it with `bash ~/hyprflux-install.sh`. Once partitioning has started, do not rerun or reformat blindly. Record the error and inspect the current mounts and devices before you take further action.

For help, open a [HyprFlux issue](https://github.com/ahmad9059/HyprFlux/issues) and include the ISO release, firmware mode, installation stage, device layout, and any retained logs. The [troubleshooting guide](/general/troubleshooting) covers the installed desktop and its services.
