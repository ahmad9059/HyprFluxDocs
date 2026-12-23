---
title: Download the HyprFlux ISO
description: Download the HyprFlux v2.0.0 ISO directly, from GitHub Releases, or from SourceForge, and verify it.
pageClass: download-page
sidebar: false
aside: false
---

<div class="download-hero">
  <h1>Download HyprFlux</h1>
  <p class="download-subtitle">Download the bootable ISO for a new installation, or use the installer guide for an existing Arch system.</p>
</div>

<div class="slider-container">
  <div class="slider-wrapper" id="slider-wrapper">
    <div class="slider-track">
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/1.avif" type="image/avif">
          <img src="/showcase/1.webp" alt="HyprFlux desktop screenshot" loading="eager" fetchpriority="high" onload="document.getElementById('slider-wrapper').classList.add('loaded')" />
        </picture>
      </div>
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/2.avif" type="image/avif">
          <img src="/showcase/2.webp" alt="HyprFlux desktop screenshot" loading="lazy" />
        </picture>
      </div>
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/3.avif" type="image/avif">
          <img src="/showcase/3.webp" alt="HyprFlux desktop screenshot" loading="lazy" />
        </picture>
      </div>
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/4.avif" type="image/avif">
          <img src="/showcase/4.webp" alt="HyprFlux desktop screenshot" loading="lazy" />
        </picture>
      </div>
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/5.avif" type="image/avif">
          <img src="/showcase/5.webp" alt="HyprFlux desktop screenshot" loading="lazy" />
        </picture>
      </div>
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/6.avif" type="image/avif">
          <img src="/showcase/6.webp" alt="HyprFlux desktop screenshot" loading="lazy" />
        </picture>
      </div>
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/8.avif" type="image/avif">
          <img src="/showcase/8.webp" alt="HyprFlux desktop screenshot" loading="lazy" />
        </picture>
      </div>
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/9.avif" type="image/avif">
          <img src="/showcase/9.webp" alt="HyprFlux desktop screenshot" loading="lazy" />
        </picture>
      </div>
      <div class="slider-slide">
        <picture>
          <source srcset="/showcase/10.avif" type="image/avif">
          <img src="/showcase/10.webp" alt="HyprFlux desktop screenshot" loading="lazy" />
        </picture>
      </div>
    </div>
  </div>
</div>

## Download

<div class="download-cards">
  <div class="download-card">
    <span class="download-card-label">v2.0.0</span>
    <h3>Direct download</h3>
    <p>The ISO in three parts, straight from GitHub</p>
    <a href="https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.part1" class="download-btn">Part 1</a>
    <a href="https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.part2" class="download-btn">Part 2</a>
    <a href="https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.part3" class="download-btn">Part 3</a>
  </div>

  <div class="download-card">
    <span class="download-card-label">Official</span>
    <h3>GitHub</h3>
    <p>Release notes, checksum, and older versions</p>
    <a href="https://github.com/ahmad9059/HyprFlux-ISO/releases/latest" target="_blank" rel="noreferrer" class="download-btn">
      Latest release
    </a>
  </div>

  <div class="download-card">
    <span class="download-card-label">Mirror</span>
    <h3>SourceForge</h3>
    <p>The complete ISO as a single file</p>
    <a href="https://sourceforge.net/projects/hyprflux/files/latest/download" target="_blank" rel="noreferrer" class="download-btn">
      Download ISO
    </a>
  </div>
</div>

::: tip Offline installer
The ISO is about 4.7 GB and contains the complete system. You do not need an internet connection to install HyprFlux.
:::

## Join the parts

GitHub limits release files to 2 GiB, so the ISO is split there. Skip this section if you downloaded the single file from SourceForge.

On Linux, these commands download, join, and verify the ISO:

```bash
curl -fL "https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.part[1-3]" -o "@ISO@.part#1"
curl -fLO https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.sha256
cat @ISO@.part? > @ISO@
sha256sum -c @ISO@.sha256
```

On Windows, download the three parts, then join them in Command Prompt:

```bat
copy /b @ISO@.part1+@ISO@.part2+@ISO@.part3 @ISO@
```

You need all three parts. A single part does not boot.

## Verify the checksum

Put the ISO and its [`.sha256` file](https://github.com/ahmad9059/HyprFlux-ISO/releases/download/v2.0.0/@ISO@.sha256) in the same directory, and run:

```bash
sha256sum -c @ISO@.sha256
```

Continue only when the command reports `OK`. On Windows, run `certutil -hashfile @ISO@ SHA256` and compare the result with this value:

```text
@SHA@
```

## Installing on existing Arch instead?

You do not need the ISO. Follow the [existing Arch installation guide](/general/installation) to run the full HyprFlux provisioner on an installed Arch Linux system.

## Next step

- New to HyprFlux? Follow the [guided tutorial](/general/quickstart) for a full first-time walkthrough.
- Done this before? Go straight to the [complete ISO installation guide](/general/iso-installation).
- Need help? Visit [GitHub Issues](https://github.com/ahmad9059/HyprFlux/issues).
