<script setup lang="ts">
import { ref } from "vue";
import DesktopHero from "./DesktopHero.vue";
import InstallerTour from "./InstallerTour.vue";
import KeyboardMap from "./KeyboardMap.vue";
import ScreenGallery from "./ScreenGallery.vue";

defineProps<{ iso: string }>();

const parts = [
  ["Panel", "Waybar", "/features/waybar"],
  ["Launcher and menus", "Rofi", "/features/rofi"],
  ["Notifications", "SwayNC", "/features/swaync"],
  ["Lock screen", "Hyprlock", "/features/hyprlock"],
  ["Power menu", "Wlogout", "/features/wlogout"],
  ["Terminal", "Kitty, Zsh, tmux", "/features/kitty"],
  ["Editor", "Neovim", "/features/nvim"],
  ["Files", "Thunar and Yazi", "/features/yazi"],
];

const command = "sh <(curl -fsSL https://www.hyprflux.dev/install)";
const copyLabel = ref("Copy command");
async function copy() {
  try {
    await navigator.clipboard.writeText(command);
    copyLabel.value = "Copied";
  } catch {
    copyLabel.value = "Select the command to copy it";
  }
  window.setTimeout(() => (copyLabel.value = "Copy command"), 2000);
}
</script>

<template>
  <main class="landing">
    <DesktopHero :iso="iso" />

    <div class="inner">
    <section id="about-hyprflux" class="split">
      <div>
        <h2>A whole desktop, not just a window manager</h2>
        <p>
          Hyprland only manages windows. The panel, launcher, notifications, lock screen, and theme are separate
          projects that you normally find, configure, and match yourself.
        </p>
        <p>
          HyprFlux ships them working together, for people who want a tiling desktop now and for developers who live
          in the terminal. You do not need Arch or Hyprland experience, and every configuration file stays yours to
          change.
        </p>
      </div>
      <ul class="parts">
        <li v-for="[role, name, link] in parts" :key="role">
          <a :href="link"><span>{{ role }}</span><strong>{{ name }}</strong></a>
        </li>
      </ul>
    </section>

    <section>
      <div class="intro">
        <h2>A few questions, then it installs</h2>
        <p>
          Installation takes about a minute in virtual machines on an SSD, and longer from a slow USB drive. The ISO
          has NVIDIA, AMD, and Intel graphics drivers and picks the right ones.
        </p>
      </div>
      <InstallerTour />
    </section>

    </div>

    <ScreenGallery />

    <div class="inner">
    <section class="split keys">
      <div>
        <h2>Hold Super and press a key</h2>
        <p>
          The shortcuts you use all day are one key away from <kbd>Super</kbd>.
          Forgot one? <kbd>Super</kbd> <kbd>Shift</kbd> <kbd>K</kbd> searches all of them.
        </p>
        <p class="more"><a href="/keybindings/hyprland">See every shortcut</a></p>
      </div>
      <KeyboardMap />
    </section>

    <section class="install">
      <h2>Install HyprFlux</h2>
      <div class="paths">
        <div class="path iso">
          <h3>On a new computer</h3>
          <p>Write the ISO to a USB drive of 8 GB or more and boot from it. This installs Arch Linux and the desktop.</p>
          <p>You need a 64-bit PC with 4 GB of RAM and a 25 GB disk. UEFI and legacy BIOS both work.</p>
          <div class="actions">
            <a class="button primary" :href="iso" target="_self">Download ISO</a>
            <a class="button" href="/general/download">Checksum and mirrors</a>
          </div>
        </div>
        <div class="path">
          <h3>On your existing Arch system</h3>
          <p>Run one command. It replaces managed configuration files, so read the guide and make a backup first.</p>
          <code>{{ command }}</code>
          <div class="actions">
            <button type="button" class="button" aria-live="polite" @click="copy">{{ copyLabel }}</button>
            <a class="button" href="/general/installation">Read the guide</a>
          </div>
        </div>
      </div>
      <p class="project">
        HyprFlux is free and open source. <a href="https://github.com/ahmad9059/HyprFlux">Browse the source code</a>,
        <a href="/blog/">read the release notes</a>, or <a href="/general/support">get help</a>.
      </p>
    </section>
    </div>
  </main>
</template>

<style>
@font-face {
  font-family: "Chakra Petch";
  font-weight: 600;
  font-display: swap;
  src: url("/fonts/chakra-petch-600.woff2") format("woff2");
}

.landing {
  --lp-focus: linear-gradient(120deg, #41d1ff, #bd34fe);
  --lp-focus-down: linear-gradient(#41d1ff, #bd34fe);
  --lp-line: var(--vp-c-divider);
  --lp-raised: var(--vp-c-bg-soft);
  --lp-accent: #04719b;

}

.landing .inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.dark .landing {
  --lp-line: #2a2b3d;
  --lp-raised: #1c1d2b;
  --lp-accent: #41d1ff;
}

/* The site menu is the desktop panel while the hero is behind it. */
.VPNavBar.home .container { max-width: none; }

@media (min-width: 60rem) {
  .VPNavBar.home.top {
    --vp-nav-home-bg-color: rgb(11 11 18 / 0.9);
    --vp-c-text-1: #fff;
    --vp-c-text-2: #cdd6f4;
    --vp-c-text-3: #a6adc8;
    --vp-c-bg: #11111b;
    --vp-c-bg-elv: #181825;
    --vp-c-bg-alt: #1c1d2b;
    --vp-c-bg-soft: #1c1d2b;
    --vp-c-divider: #33354a;
    --vp-c-brand-1: #41d1ff;
    color: #cdd6f4;
  }
}

@media (max-width: 59.99rem) {
  .VPNavBar.home:not(.screen-open) {
    --vp-nav-home-bg-color: rgb(11 11 18 / 0.9);
    --vp-c-text-1: #fff;
    --vp-c-text-2: #cdd6f4;
    --vp-c-text-3: #a6adc8;
    --vp-c-bg: #11111b;
    --vp-c-bg-elv: #181825;
    --vp-c-bg-alt: #1c1d2b;
    --vp-c-bg-soft: #1c1d2b;
    --vp-c-divider: #33354a;
    --vp-c-brand-1: #41d1ff;
    color: #cdd6f4;
  }

  .VPNavBar.home:not(.screen-open)::before { background-color: rgb(11 11 18 / 0.9); }
}

.VPNavBar.home.top:not(.screen-open)::before {
  inset: 8px 10px 6px;
  border-radius: 14px;
}

/* The landing page ends right above the footer. */
.VPHome:has(> .landing),
.VPHome:has(.landing) { margin-bottom: 0 !important; }

.landing kbd {
  display: inline-block;
  padding: 1px 7px;
  border: 1px solid var(--lp-line);
  border-bottom-width: 2px;
  border-radius: 5px;
  background: var(--lp-raised);
  color: var(--vp-c-text-1);
  font-family: inherit;
  font-size: 0.86em;
  line-height: 1.5;
}
</style>

<style scoped>
h2 {
  color: var(--vp-c-text-1);
  font-family: "Chakra Petch", var(--vp-font-family-base);
  font-weight: 600;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

h2 { font-size: clamp(1.8rem, 3.4vw, 2.6rem); line-height: 1.1; }
h3 { color: var(--vp-c-text-1); font-size: 20px; font-weight: 600; }

p {
  max-width: 62ch;
  color: var(--vp-c-text-2);
  font-size: 17px;
  line-height: 1.65;
}

.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }

.button {
  display: inline-flex;
  align-items: center;
  min-height: 46px;
  padding: 0 20px;
  border: 1px solid var(--lp-line);
  border-radius: 8px;
  color: var(--vp-c-text-1);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s;
}

.button:hover { border-color: var(--lp-accent); }
.button.primary { border-color: transparent; background: #1fb6ea; color: #06121a; }
.button.primary:hover { background: #55cdf6; }

section { margin-top: clamp(88px, 11vw, 144px); scroll-margin-top: 24px; }

.split {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: 32px 72px;
  align-items: center;
}

.split p { margin-top: 18px; }

.parts li + li { border-top: 1px solid var(--lp-line); }

.parts a {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 2px;
  color: var(--vp-c-text-2);
  font-size: 16px;
}

.parts strong { color: var(--vp-c-text-1); font-weight: 600; text-align: right; }
.parts a:hover strong { color: var(--lp-accent); }

.intro { margin-bottom: 36px; }
.intro p { margin-top: 14px; }

.more a,
.project a {
  color: var(--lp-accent);
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.paths {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 32px;
  border: 1px solid var(--lp-line);
  border-radius: 14px;
}

.path { display: flex; flex-direction: column; padding: 32px; }
.path + .path { border-left: 1px solid var(--lp-line); }
.path p { margin-top: 8px; font-size: 16px; }
.path .actions { margin-top: auto; padding-top: 22px; }

.path code {
  margin-top: 16px;
  padding: 12px 14px;
  overflow-wrap: anywhere;
  border-radius: 8px;
  background: var(--lp-raised);
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 14px;
}

.project { margin: 28px 0 88px; }

a:focus-visible,
button:focus-visible { outline: 2px solid var(--lp-accent); outline-offset: 3px; }

@media (max-width: 959px) {
  .split { grid-template-columns: minmax(0, 1fr); }
}

@media (max-width: 767px) {
  .landing .inner { padding: 0 16px; }
  p { font-size: 16px; }
  .paths { grid-template-columns: minmax(0, 1fr); }
  .path { padding: 24px 20px; }
  .path + .path { border-top: 1px solid var(--lp-line); border-left: 0; }
}
</style>
