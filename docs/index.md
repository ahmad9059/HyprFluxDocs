---
# https://vitepress.dev/reference/default-theme-home-page
layout: home
titleTemplate: false

head:
  - - meta
    - name: description
      content: HyprFlux is a complete Arch Linux desktop platform. Install it from the bootable ISO or provision it on an existing Arch Linux system.
  - - meta
    - name: keywords
      content: HyprFlux, Hyprland, Arch Linux, Linux Desktop, Wayland, Tiling Window Manager

hero:
  name: "HyprFlux"
  image:
    src: /fav.webp
    alt: HyprFlux Desktop Environment Logo
  text: "Elegance That Moves at Light Speed ⚡"
  tagline: Minimal · Productive · Elegant · Fast
  actions:
    - theme: brand
      text: Download ISO
      link: https://www.hyprflux.dev/download/latest
      target: _self
    - theme: alt
      text: Quick Start
      link: /general/quickstart.md
    - theme: alt
      text: Install on Arch
      link: /general/installation.md
    - theme: alt
      text: Showcase
      link: /general/showcase.md

features:
  - icon: 🛠️
    title: Minimalist
    details: A cohesive desktop stack with one maintained configuration set.
  - icon: ⏱️
    title: Productive
    details: Every component is crafted with productivity and workflow in mind.
  - icon: 🌈
    title: Elegant
    details: Beautiful and eye-catching theme that feels modern and appealing.
  - icon: 🚀
    title: Fast
    details: A responsive Hyprland desktop configured for everyday work.
---

## About HyprFlux

HyprFlux is a Linux distribution based on Arch Linux, with a complete desktop built around the [Hyprland](https://hyprland.org/) compositor. The ISO installs offline, in about a minute in virtual machines on an SSD.

**Who it is for:** people who want a tiling Wayland desktop that is ready to use, and developers who work in the terminal. You do not need Arch or Hyprland experience to install it.

**Why it exists:** a Hyprland desktop normally takes many separate packages and configuration files. HyprFlux installs and themes them as one system, from the boot screen to the terminal. You can still change every configuration file.

HyprFlux is free and open source. Read the [release notes](/blog/), browse the [source code](https://github.com/ahmad9059/HyprFlux), or [get help](/general/support).
