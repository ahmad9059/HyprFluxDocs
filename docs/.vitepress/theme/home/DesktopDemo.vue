<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

type Rect = { x: number; y: number; w: number; h: number };
type AppId = "neovim" | "fetch" | "files" | "cava";

const apps: Record<AppId, { name: string; title: string }> = {
  neovim: { name: "Neovim", title: "nvim Movie.jsx" },
  fetch: { name: "Kitty", title: "kitty" },
  files: { name: "Thunar", title: "Thunar" },
  cava: { name: "Cava", title: "cava" },
};
const ids = Object.keys(apps) as AppId[];
const layouts = ["Dwindle", "Master", "Scrolling"] as const;

const layout = ref<(typeof layouts)[number]>("Dwindle");
const open = ref<AppId[]>(["neovim", "fetch", "files"]);
const focused = ref<AppId | undefined>("neovim");
const clock = ref("");

// Each new window takes half of the last one, split along its longer side.
function dwindle(count: number, aspect: number): Rect[] {
  const rects: Rect[] = [];
  let rest: Rect = { x: 0, y: 0, w: 100, h: 100 };
  for (let i = 0; i < count; i++) {
    if (i === count - 1) {
      rects.push(rest);
    } else if (rest.w * aspect >= rest.h) {
      const w = rest.w * (i === 0 ? 0.56 : 0.5);
      rects.push({ ...rest, w });
      rest = { ...rest, x: rest.x + w, w: rest.w - w };
    } else {
      const h = rest.h / 2;
      rects.push({ ...rest, h });
      rest = { ...rest, y: rest.y + h, h };
    }
  }
  return rects;
}

function master(count: number): Rect[] {
  if (count < 2) return dwindle(count, 1);
  const h = 100 / (count - 1);
  return Array.from({ length: count }, (_, i) =>
    i === 0 ? { x: 0, y: 0, w: 55, h: 100 } : { x: 55, y: (i - 1) * h, w: 45, h },
  );
}

function scrolling(count: number, active: number, width: number): Rect[] {
  if (count < 2) return dwindle(count, 1);
  const offset = Math.min(Math.max(active * width - (100 - width) / 2, 0), count * width - 100);
  return Array.from({ length: count }, (_, i) => ({ x: i * width - offset, y: 0, w: width, h: 100 }));
}

function arrange(aspect: number): Rect[] {
  const count = open.value.length;
  if (layout.value === "Master") return master(count);
  if (layout.value === "Scrolling") {
    return scrolling(count, open.value.indexOf(focused.value!), aspect > 1 ? 56 : 80);
  }
  return dwindle(count, aspect);
}

// Wide and tall screens are both rendered, so CSS can choose without a script.
const wide = computed(() => arrange(1.8));
const tall = computed(() => arrange(0.8));

function place(id: AppId) {
  const index = open.value.indexOf(id);
  const style: Record<string, string> = {};
  for (const [prefix, rects] of [["w", wide.value], ["t", tall.value]] as const) {
    for (const [key, value] of Object.entries(rects[index])) style[`--${prefix}${key}`] = `${value}%`;
  }
  return style;
}

function openWindow() {
  const next = ids.find((id) => !open.value.includes(id));
  if (!next) return;
  open.value.push(next);
  focused.value = next;
}

function closeWindow() {
  open.value = open.value.filter((id) => id !== focused.value);
  focused.value = open.value.at(-1);
}

let timer: number | undefined;
onMounted(() => {
  const tick = () => {
    clock.value = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  };
  tick();
  timer = window.setInterval(tick, 10_000);
});
onBeforeUnmount(() => window.clearInterval(timer));

const bars = [22, 38, 60, 82, 64, 46, 70, 94, 76, 52, 34, 48, 66, 40, 26, 44, 72, 88, 58, 36, 50, 78, 62, 30];
</script>

<template>
  <section class="demo" aria-label="Interactive HyprFlux desktop">
    <div class="screen">
      <picture>
        <source
          type="image/avif"
          srcset="/home/wall-800.avif 800w, /home/wall-1600.avif 1600w"
          sizes="(min-width: 1216px) 1152px, 94vw"
        />
        <img class="wallpaper" src="/home/wall-800.avif" alt="" width="1600" height="900" fetchpriority="high" />
      </picture>

      <div class="bar" aria-hidden="true">
        <span class="pill title">{{ focused ? apps[focused].title : "Desktop" }}</span>
        <span class="pill"><b>1</b><i>2</i><i>3</i><i>4</i><i>5</i><span class="clock">{{ clock }}</span></span>
        <span class="pill">{{ layout }}</span>
      </div>

      <TransitionGroup tag="div" name="window" class="workspace">
        <div v-for="id in open" :key="id" class="slot" :style="place(id)">
          <button
            type="button"
            class="window"
            :class="[id, { focused: focused === id }]"
            :aria-pressed="focused === id"
            :aria-label="`Focus ${apps[id].name}`"
            @click="focused = id"
          >
            <picture v-if="id === 'neovim'">
              <source
                type="image/avif"
                srcset="/home/nvim-700.avif 700w, /home/nvim-1240.avif 1240w"
                sizes="(min-width: 1216px) 720px, 94vw"
              />
              <img src="/home/nvim-700.avif" alt="" width="1240" height="1010" fetchpriority="high" />
            </picture>
            <picture v-else-if="id === 'files'">
              <source
                type="image/avif"
                srcset="/home/files-640.avif 640w, /home/files-1100.avif 1100w"
                sizes="(min-width: 1216px) 520px, 46vw"
              />
              <img src="/home/files-640.avif" alt="" width="1100" height="616" />
            </picture>
            <span v-else-if="id === 'fetch'" class="terminal" aria-hidden="true">
              <img src="/home/logo-200.webp" alt="" width="200" height="200" />
              <span class="facts">
                <span><b>os</b>HyprFlux</span>
                <span><b>base</b>Arch Linux</span>
                <span><b>wm</b>Hyprland</span>
                <span><b>shell</b>zsh</span>
                <span><b>term</b>kitty</span>
                <span><b>editor</b>nvim</span>
              </span>
            </span>
            <span v-else class="spectrum">
              <span v-for="(bar, i) in bars" :key="i" :style="{ height: `${bar}%` }" />
            </span>
          </button>
        </div>
      </TransitionGroup>
    </div>

    <div class="controls">
      <div class="group" role="group" aria-label="Window layout">
        <button
          v-for="name in layouts"
          :key="name"
          type="button"
          :aria-pressed="layout === name"
          @click="layout = name"
        >
          {{ name }}
        </button>
      </div>
      <div class="group" role="group" aria-label="Windows">
        <button type="button" :disabled="open.length === ids.length" @click="openWindow">Open window</button>
        <button type="button" :disabled="open.length === 0" @click="closeWindow">Close window</button>
      </div>
      <p>Try it. On HyprFlux, <kbd>Super</kbd> <kbd>Shift</kbd> <kbd>L</kbd> switches the layout.</p>
    </div>
  </section>
</template>

<style scoped>
.screen {
  position: relative;
  contain: strict;
  aspect-ratio: 16 / 9;
  border: 1px solid var(--lp-line);
  border-radius: 14px;
  background: #1b1838;
  /* Light from the screen. */
  box-shadow: 0 0 180px -20px rgb(124 92 220 / 0.45);
  font-family: var(--vp-font-family-mono);
}

.wallpaper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.bar {
  position: absolute;
  inset: 8px 10px auto;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  height: 26px;
  font-size: 12px;
}

.pill {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 14px;
  border-radius: 13px;
  background: #0b0b12;
  color: #cdd6f4;
  white-space: nowrap;
}

.pill:first-child { justify-self: start; }
.pill:last-child { justify-self: end; }
.pill b { color: #94e2d5; }
.pill i { color: #6c7086; font-style: normal; }
.clock { min-width: 8ch; text-align: right; }

.workspace {
  position: absolute;
  inset: 40px 6px 6px;
}

/* HyprFlux's own window curve, from user-animations.lua. */
.slot {
  position: absolute;
  left: var(--wx);
  top: var(--wy);
  width: var(--ww);
  height: var(--wh);
  padding: 4px;
  transition:
    left 0.5s cubic-bezier(0.05, 0.9, 0.1, 1.05),
    top 0.5s cubic-bezier(0.05, 0.9, 0.1, 1.05),
    width 0.5s cubic-bezier(0.05, 0.9, 0.1, 1.05),
    height 0.5s cubic-bezier(0.05, 0.9, 0.1, 1.05),
    transform 0.5s cubic-bezier(0.05, 0.9, 0.1, 1.05),
    opacity 0.2s;
}

.window-enter-from,
.window-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

.window {
  display: block;
  width: 100%;
  height: 100%;
  padding: 2px;
  overflow: hidden;
  border-radius: 10px;
  background: #2d1d5f;
  cursor: pointer;
}

.window.focused { background: var(--lp-focus); }

.window:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 1px;
}

.window > *,
.window picture > img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 8px;
}

.window picture > img {
  object-fit: cover;
  object-position: left top;
}

.window:not(.focused) > * { opacity: 0.88; }

.terminal {
  display: flex !important;
  align-items: center;
  justify-content: center;
  gap: 7%;
  background: #11111b;
  color: #cdd6f4;
  container-type: size;
  font-size: 13px;
  line-height: 1.7;
  text-align: left;
}

.terminal img {
  width: min(34cqw, 70cqh);
  height: auto;
}

.facts span { display: block; white-space: nowrap; }
.facts b { display: inline-block; width: 8ch; color: #89b4fa; font-weight: 400; }

@container (max-width: 270px) {
  .terminal img { display: none; }
}

@container (max-height: 140px) {
  .facts span:nth-child(n + 4) { display: none; }
}

.spectrum {
  display: flex !important;
  align-items: flex-end;
  gap: 3px;
  padding: 14px 14px 0;
  background: #11111b;
}

.spectrum span {
  flex: 1;
  background: linear-gradient(to top, #41d1ff, #bd34fe);
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  margin-top: 16px;
}

.group { display: flex; gap: 6px; }

.group button {
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--lp-line);
  border-radius: 8px;
  color: var(--vp-c-text-1);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.15s;
}

.group button:hover:not(:disabled) { border-color: var(--lp-accent); }
.group button:disabled { opacity: 0.45; cursor: not-allowed; }

.group button[aria-pressed="true"] {
  border-color: transparent;
  background:
    linear-gradient(var(--vp-c-bg), var(--vp-c-bg)) padding-box,
    var(--lp-focus) border-box;
}

.controls p {
  margin-left: auto;
  color: var(--vp-c-text-2);
  font-size: 14px;
}

/* First load: the second and third window open next to the first. */
@media (prefers-reduced-motion: no-preference) {
  .fetch,
  .files { animation: window-in 0.5s cubic-bezier(0.05, 0.9, 0.1, 1.05) 0.25s backwards; }
  .files { animation-delay: 0.45s; }
}

@keyframes window-in {
  from { opacity: 0; transform: scale(0.8); }
}

@media (max-width: 767px) {
  .screen { aspect-ratio: 4 / 5; }
  .slot { left: var(--tx); top: var(--ty); width: var(--tw); height: var(--th); padding: 3px; }
  .bar { grid-template-columns: auto auto; justify-content: space-between; }
  .title { display: none; }
  .pill:nth-child(2) { justify-self: start; }
  .terminal { font-size: 12px; }
  .group { width: 100%; }
  .group button { flex: 1; padding: 0 6px; }
  .controls p { margin-left: 0; }
}
</style>
