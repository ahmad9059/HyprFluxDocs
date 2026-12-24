---
title: Download the HyprFlux ISO
description: Download the HyprFlux v2.0.0 ISO directly, from GitHub Releases, or from SourceForge, and verify it.
pageClass: download-page
sidebar: false
aside: false
---

<script setup>
import { onMounted, ref } from "vue";

const latest = ref();

onMounted(async () => {
  try {
    const response = await fetch("/download/latest.json");
    if (response.ok) latest.value = await response.json();
  } catch {
    // The checksum file below works without this.
  }
});
</script>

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
    <span class="download-card-label">{{ latest?.version ?? "v2.0.0" }}</span>
    <h3>Direct download</h3>
    <p>The complete ISO<span v-if="latest">, {{ (latest.size / 1e9).toFixed(1) }} GB</span></p>
    <a href="https://www.hyprflux.dev/download/latest" target="_self" class="download-btn">
      Download ISO
    </a>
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
    <p>All versions and checksums</p>
    <a href="https://sourceforge.net/projects/hyprflux/files/" target="_blank" rel="noreferrer" class="download-btn">
      Open mirror
    </a>
  </div>
</div>

::: tip Offline installer
The ISO contains the complete system. You do not need an internet connection to install HyprFlux. It is rebuilt after changes to HyprFlux and about every 10 days with current Arch Linux packages, so the date in the file name changes while the version stays the same.
:::

## Verify the checksum

Put the ISO and its <a href="https://www.hyprflux.dev/download/latest.sha256" target="_self"><code>.sha256</code> file</a> in the same directory, and run:

```bash
sha256sum -c hyprflux-*.iso.sha256
```

Continue only when the command reports `OK`. On Windows, run `certutil -hashfile <file name>.iso SHA256` and compare the result with the value in the `.sha256` file.

<div v-if="latest">
  <p>Current ISO: <code>{{ latest.file }}</code></p>
  <p>SHA-256: <code style="overflow-wrap: anywhere">{{ latest.sha256 }}</code></p>
</div>

## Installing on existing Arch instead?

You do not need the ISO. Follow the [existing Arch installation guide](/general/installation) to run the full HyprFlux provisioner on an installed Arch Linux system.

## Next step

- New to HyprFlux? Follow the [guided tutorial](/general/quickstart) for a full first-time walkthrough.
- Done this before? Go straight to the [complete ISO installation guide](/general/iso-installation).
- Need help? Visit [GitHub Issues](https://github.com/ahmad9059/HyprFlux/issues).
