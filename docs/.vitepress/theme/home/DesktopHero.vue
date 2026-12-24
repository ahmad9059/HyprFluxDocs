<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

defineProps<{ iso: string }>();

type Rect = { x: number; y: number; w: number; h: number };
type AppId = "hello" | "neovim" | "fetch" | "spectrum" | "files";

const names: Record<AppId, string> = {
  hello: "HyprFlux",
  neovim: "Neovim",
  fetch: "Kitty",
  spectrum: "Cava",
  files: "Thunar",
};
const ids = Object.keys(names) as AppId[];
const layouts = ["Dwindle", "Master", "Scrolling"] as const;

const layout = ref<(typeof layouts)[number]>("Dwindle");
const open = ref<AppId[]>(["hello", "neovim", "fetch", "spectrum"]);
const focused = ref<AppId>("hello");

// Each new window takes part of the last one, split along its longer side.
function dwindle(count: number, aspect: number): Rect[] {
  const rects: Rect[] = [];
  let rest: Rect = { x: 0, y: 0, w: 100, h: 100 };
  for (let i = 0; i < count - 1; i++) {
    const share = i === 0 ? 0.57 : 0.5;
    if (rest.w * aspect >= rest.h) {
      const w = rest.w * share;
      rects.push({ ...rest, w });
      rest = { ...rest, x: rest.x + w, w: rest.w - w };
    } else {
      const h = rest.h * (i === 0 ? 0.6 : 0.54);
      rects.push({ ...rest, h });
      rest = { ...rest, y: rest.y + h, h: rest.h - h };
    }
  }
  return [...rects, rest];
}

function master(count: number, aspect: number): Rect[] {
  if (count < 2) return dwindle(count, aspect);
  const share = 100 / (count - 1);
  return Array.from({ length: count }, (_, i) => {
    if (aspect > 1) return i === 0 ? { x: 0, y: 0, w: 57, h: 100 } : { x: 57, y: (i - 1) * share, w: 43, h: share };
    const h = 0.4 * share;
    return i === 0 ? { x: 0, y: 0, w: 100, h: 60 } : { x: 0, y: 60 + (i - 1) * h, w: 100, h };
  });
}

function scrolling(count: number, aspect: number): Rect[] {
  if (count < 2) return dwindle(count, aspect);
  const width = aspect > 1 ? 57 : 90;
  const center = open.value.indexOf(focused.value) * width - (100 - width) / 2;
  const offset = Math.min(Math.max(center, 0), count * width - 100);
  return Array.from({ length: count }, (_, i) => ({ x: i * width - offset, y: 0, w: width, h: 100 }));
}

function arrange(aspect: number): Rect[] {
  const count = open.value.length;
  if (layout.value === "Master") return master(count, aspect);
  if (layout.value === "Scrolling") return scrolling(count, aspect);
  return dwindle(count, aspect);
}

// Wide and tall screens are both rendered, so CSS can choose without a script.
const wide = computed(() => arrange(1.8));
const tall = computed(() => arrange(0.55));

function place(id: AppId) {
  const index = open.value.indexOf(id);
  const style: Record<string, string> = {};
  for (const [prefix, rects] of [["w", wide.value], ["t", tall.value]] as const) {
    for (const [key, value] of Object.entries(rects[index])) style[`--${prefix}${key}`] = `${value}%`;
  }
  if (drag.value?.id === id) style.transform = `translate(${drag.value.x}px, ${drag.value.y}px) scale(0.97)`;
  return style;
}

function openWindow() {
  const next = ids.find((id) => !open.value.includes(id));
  if (!next) return;
  open.value.push(next);
  focused.value = next;
}

// The headline is a window too, but it always stays open.
function closeWindow() {
  const target = focused.value === "hello" ? open.value.at(-1) : focused.value;
  open.value = open.value.filter((id) => id === "hello" || id !== target);
  focused.value = open.value.at(-1)!;
}

// Focus follows the mouse, as it does in HyprFlux.
function hover(id: AppId, event: PointerEvent) {
  if (event.pointerType === "mouse" && !drag.value && layout.value !== "Scrolling") focused.value = id;
}

const drag = ref<{ id: AppId; startX: number; startY: number; x: number; y: number }>();
function startDrag(id: AppId, event: PointerEvent) {
  if (id === "hello" || event.pointerType !== "mouse" || event.button !== 0) return;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  drag.value = { id, startX: event.clientX, startY: event.clientY, x: 0, y: 0 };
}
function moveDrag(event: PointerEvent) {
  if (!drag.value) return;
  drag.value.x = event.clientX - drag.value.startX;
  drag.value.y = event.clientY - drag.value.startY;
}
function endDrag(event: PointerEvent) {
  const from = drag.value?.id;
  drag.value = undefined;
  if (!from) return;
  const to = document
    .elementsFromPoint(event.clientX, event.clientY)
    .map((el) => el.closest<HTMLElement>(".slot")?.dataset.id as AppId | undefined)
    .find((id) => id && id !== from);
  if (!to || to === "hello") return;
  open.value = open.value.map((id) => (id === from ? to : id === to ? from : id));
}

const wallpapers = [
  { id: "tree", name: "Tree" },
  { id: "retro", name: "Retro computers" },
  { id: "street", name: "Street" },
  { id: "portal", name: "Portal" },
];
const wallpaper = ref("tree");
const layers = ref<{ key: number; src: string; x: string; y: string }[]>([]);
let layerKey = 0;
async function setWallpaper(id: string, event: MouseEvent) {
  if (id === wallpaper.value) return;
  wallpaper.value = id;
  const button = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const shape = window.matchMedia("(max-width: 767px)").matches ? "tall" : "wide";
  const image = new Image();
  image.src = `/home/bg-${id}-${shape}.avif`;
  await image.decode().catch(() => {});
  if (wallpaper.value !== id) return;
  const layer = {
    key: ++layerKey,
    src: image.src,
    x: `${button.left + button.width / 2}px`,
    y: `${button.top + button.height / 2 + window.scrollY}px`,
  };
  layers.value = [...layers.value.slice(-1), layer];
}

const clock = ref("");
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
  <header class="desktop">
    <picture>
      <source media="(max-width: 767px)" type="image/avif" srcset="/home/bg-tree-tall.avif" />
      <img class="wallpaper" src="/home/bg-tree-wide.avif" alt="" width="1920" height="1080" fetchpriority="high" />
    </picture>
    <img
      v-for="layer in layers"
      :key="layer.key"
      class="wallpaper reveal"
      :src="layer.src"
      :style="{ '--cx': layer.x, '--cy': layer.y }"
      alt=""
      width="1920"
      height="1080"
    />

    <TransitionGroup tag="div" name="window" class="workspace">
      <div
        v-for="id in open"
        :key="id"
        class="slot"
        :class="{ dragging: drag?.id === id }"
        :data-id="id"
        :style="place(id)"
        @pointerenter="hover(id, $event)"
        @pointerdown="startDrag(id, $event)"
        @pointermove="moveDrag"
        @pointerup="endDrag"
        @pointercancel="drag = undefined"
      >
        <div v-if="id === 'hello'" class="window hello" :class="{ focused: focused === id }" @click="focused = id">
          <div class="pane">
            <h1>The Hyprland <br />desktop, <br />already set up<span class="cursor" aria-hidden="true" /></h1>
            <div class="pitch">
              <p>
                HyprFlux is an Arch Linux distribution with a complete, themed Hyprland desktop. It installs quickly
                and without an internet connection.
              </p>
              <div class="actions">
                <a class="primary" :href="iso" target="_self">Download ISO</a>
                <a href="/general/quickstart">Quick start</a>
              </div>
            </div>
          </div>
        </div>
        <button
          v-else
          type="button"
          class="window"
          :class="[id, { focused: focused === id }]"
          :aria-pressed="focused === id"
          :aria-label="`Focus ${names[id]}`"
          @click="focused = id"
        >
          <picture v-if="id === 'neovim'">
            <source
              type="image/avif"
              srcset="/home/nvim-700.avif 700w, /home/nvim-1240.avif 1240w"
              sizes="(min-width: 768px) 44vw, 50vw"
            />
            <img src="/home/nvim-700.avif" alt="" width="1240" height="1010" draggable="false" />
          </picture>
          <picture v-else-if="id === 'files'">
            <source
              type="image/avif"
              srcset="/home/files-640.avif 640w, /home/files-1100.avif 1100w"
              sizes="(min-width: 768px) 30vw, 50vw"
            />
            <img src="/home/files-640.avif" alt="" width="1100" height="616" draggable="false" />
          </picture>
          <span v-else-if="id === 'fetch'" class="pane terminal" aria-hidden="true">
            <img src="/home/logo-200.webp" alt="" width="200" height="200" draggable="false" />
            <span class="facts">
              <span><b>os</b>HyprFlux</span>
              <span><b>base</b>Arch Linux</span>
              <span><b>wm</b>Hyprland</span>
              <span><b>shell</b>zsh</span>
              <span><b>term</b>kitty</span>
              <span><b>time</b>{{ clock }}</span>
            </span>
          </span>
          <span v-else class="pane bars">
            <span
              v-for="(bar, i) in bars"
              :key="i"
              :style="{ height: `${bar}%`, animationDelay: `${-((i * 37) % 23) / 10}s`, animationDuration: `${0.9 + ((i * 7) % 5) / 6}s` }"
            />
          </span>
        </button>
      </div>
    </TransitionGroup>

    <div class="dock">
      <div class="group" role="group" aria-label="Window layout">
        <button v-for="name in layouts" :key="name" type="button" :aria-pressed="layout === name" @click="layout = name">
          {{ name }}
        </button>
      </div>
      <div class="group windows" role="group" aria-label="Windows">
        <button type="button" :disabled="open.length === ids.length" @click="openWindow">Open window</button>
        <button type="button" :disabled="open.length === 1" @click="closeWindow">Close window</button>
      </div>
      <div class="group" role="group" aria-label="Wallpaper">
        <button
          v-for="item in wallpapers"
          :key="item.id"
          type="button"
          class="thumb"
          :aria-label="`${item.name} wallpaper`"
          :aria-pressed="wallpaper === item.id"
          @click="setWallpaper(item.id, $event)"
        >
          <img :src="`/home/bg-${item.id}-thumb.webp`" alt="" width="112" height="63" />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.desktop {
  --wind: cubic-bezier(0.05, 0.9, 0.1, 1.05);

  position: relative;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  height: 100vh;
  height: 100svh;
  min-height: 620px;
  max-height: 1300px;
  /* The site menu lies on top of the wallpaper, like the HyprFlux panel. */
  margin-top: calc(-1 * var(--vp-nav-height));
  padding: calc(var(--vp-nav-height) + 2px) 6px 10px;
  overflow: hidden;
  background: #3a2f78;
  color: #cdd6f4;
}

.wallpaper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

picture { display: contents; }

.workspace { position: relative; grid-row: 1; }

.slot {
  position: absolute;
  left: var(--wx);
  top: var(--wy);
  width: var(--ww);
  height: var(--wh);
  padding: 4px;
  transition:
    left 0.5s var(--wind),
    top 0.5s var(--wind),
    width 0.5s var(--wind),
    height 0.5s var(--wind),
    transform 0.5s var(--wind),
    opacity 0.2s;
}

.slot.dragging { z-index: 2; transition: none; }
.slot.dragging .window { cursor: grabbing; }

.window-enter-from,
.window-leave-to { opacity: 0; transform: scale(0.8); }

@property --angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 120deg;
}

/* The ring is masked, so the glass panes show the wallpaper and not the border. */
.window {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  padding: 2px;
  border-radius: 12px;
  text-align: left;
}

button.window { cursor: grab; }

.window::before {
  content: "";
  position: absolute;
  inset: 0;
  padding: 2px;
  border-radius: 12px;
  background: rgb(45 29 95 / 0.85);
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  pointer-events: none;
}

.window.focused::before { background: linear-gradient(var(--angle), #41d1ff, #bd34fe); }

.window:focus-visible { outline: 2px solid #fff; outline-offset: 1px; }

.window > picture { display: block; }

.window > picture,
.window > picture > img,
.pane {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 10px;
}

.window > picture > img { object-fit: cover; object-position: left top; }

.pane {
  overflow: hidden;
  background: rgb(11 11 20 / 0.8);
  container-type: size;
}

.hello .pane {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  padding: clamp(20px, 3.2vw, 52px);
  /* Dark behind the text, clear in between to show the wallpaper. */
  background: linear-gradient(rgb(11 11 24 / 0.8) 30%, rgb(11 11 24 / 0.22) 62%, rgb(11 11 24 / 0.86) 84%);
}

h1 {
  color: #fff;
  font-family: "Chakra Petch", var(--vp-font-family-base);
  font-size: min(14.4cqw, 17cqh);
  font-weight: 600;
  line-height: 0.98;
  letter-spacing: -0.035em;
  white-space: nowrap;
}

.cursor {
  display: inline-block;
  width: 0.45em;
  height: 0.74em;
  margin-left: 0.14em;
  background: linear-gradient(#41d1ff, #bd34fe);
}

.pitch {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 20px 32px;
}

.pitch p {
  flex: 1 1 300px;
  max-width: 46ch;
  color: #d5daf0;
  font-size: clamp(16px, 1.25vw, 19px);
  line-height: 1.55;
}

.actions { display: flex; gap: 10px; }

.actions a {
  display: inline-flex;
  align-items: center;
  min-height: 50px;
  padding: 0 22px;
  border-radius: 9px;
  background: rgb(255 255 255 / 0.12);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 0.15s;
}

.actions a:hover { background: rgb(255 255 255 / 0.22); }
.actions .primary { background: #41d1ff; color: #06121a; }
.actions .primary:hover { background: #8be4ff; }

.terminal {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8%;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.75;
}

.terminal img { width: min(34cqw, 60cqh); height: auto; }
.facts span { display: block; white-space: nowrap; }
.facts b { display: inline-block; width: 7ch; color: #89b4fa; font-weight: 400; }

@container (max-width: 270px) {
  .terminal img { display: none; }
}

@container (max-height: 150px) {
  .facts span:nth-child(n + 4) { display: none; }
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  padding: 16px 16px 0;
}

.bars span {
  flex: 1;
  background: linear-gradient(to top, #41d1ff, #bd34fe);
  transform-origin: bottom;
}

.dock {
  grid-row: 2;
  position: relative;
  display: flex;
  align-items: center;
  justify-self: center;
  gap: 18px;
  margin-top: 6px;
  padding: 6px;
  border-radius: 14px;
  background: rgb(11 11 18 / 0.9);
}

.group { display: flex; gap: 4px; }

.group button {
  min-height: 36px;
  padding: 0 13px;
  border: 1px solid transparent;
  border-radius: 9px;
  color: #cdd6f4;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s;
}

.group button:hover:not(:disabled) { background: rgb(255 255 255 / 0.1); }
.group button:disabled { opacity: 0.45; cursor: not-allowed; }
.group button[aria-pressed="true"] { background: rgb(255 255 255 / 0.16); color: #fff; }

.group .thumb { min-height: 0; padding: 2px; }
.thumb img { display: block; width: 58px; height: 32px; border-radius: 6px; object-fit: cover; }
.group .thumb[aria-pressed="true"] { background: linear-gradient(120deg, #41d1ff, #bd34fe); }

a:focus-visible,
.group button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }

@media (prefers-reduced-motion: no-preference) {
  /* The wallpaper grows out of the button that was pressed. */
  .reveal { animation: reveal 1.1s cubic-bezier(0.4, 0, 0.2, 1); }

  .focused::before { animation: turn 6s linear infinite; }
  .cursor { animation: blink 1.1s steps(1) infinite; }
  .bars span { animation: beat 1s ease-in-out infinite alternate; }

  .hello { animation: arrive 0.7s var(--wind); }
  .neovim, .fetch, .spectrum { animation: window-in 0.55s var(--wind) 0.15s backwards; }
  .fetch { animation-delay: 0.3s; }
  .spectrum { animation-delay: 0.42s; }
}

@keyframes reveal { from { clip-path: circle(0 at var(--cx) var(--cy)); } to { clip-path: circle(150vmax at var(--cx) var(--cy)); } }
@keyframes turn { to { --angle: 480deg; } }
@keyframes blink { 50% { opacity: 0; } }
@keyframes beat { from { transform: scaleY(0.35); } }
@keyframes arrive { from { transform: translateY(28px) scale(0.97); } }
@keyframes window-in { from { opacity: 0; transform: translateX(60px) scale(0.9); } }

@media (max-width: 1023px) {
  .windows { display: none; }
}

@media (max-width: 767px) {
  .desktop { min-height: 740px; padding-inline: 4px; }
  h1 { font-size: min(13.2cqw, 17cqh); }
  .slot { left: var(--tx); top: var(--ty); width: var(--tw); height: var(--th); padding: 3px; }
  .hello .pane { padding: 22px 20px 20px; background: rgb(11 11 24 / 0.78); }
  .actions { width: 100%; }
  .actions a { flex: 1; justify-content: center; padding: 0 12px; }
  .terminal { font-size: 12px; line-height: 1.6; }
  .dock { justify-content: space-between; gap: 6px; width: calc(100% - 6px); }
  .group { gap: 2px; }
  .group button { padding: 0 8px; font-size: 13px; }
  .thumb img { width: 32px; height: 32px; }
}
</style>
