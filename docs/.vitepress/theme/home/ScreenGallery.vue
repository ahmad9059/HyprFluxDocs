<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const screens = [
  { id: "desktop", name: "Desktop", glow: "#2f55b8", text: "Neovim, a terminal and the notification panel on one desktop.", alt: "HyprFlux desktop with Neovim, system information in a terminal, an audio visualiser and the notification panel over a pixel art wallpaper" },
  { id: "wallpaper", name: "Wallpapers", glow: "#8a3fb0", text: "Super Shift W opens a picker with previews.", alt: "Wallpaper picker with a grid of previews" },
  { id: "launcher", name: "Launcher", glow: "#9a5a2a", text: "Super D finds and starts your applications.", alt: "Application launcher with a search field over a colourful wallpaper" },
  { id: "neovim", name: "Neovim", glow: "#2b4f9e", text: "Neovim inside tmux, ready to write code.", alt: "Neovim with a file tree and code" },
  { id: "files", name: "Files", glow: "#14707a", text: "Thunar with matching icons.", alt: "Thunar file manager showing a home folder" },
  { id: "login", name: "Login", glow: "#5a4a9c", text: "The login screen, themed like the rest.", alt: "Login screen with a pixel art background" },
  { id: "lock", name: "Lock screen", glow: "#3f4a78", text: "A clock and a blurred wallpaper while you are away.", alt: "Lock screen with a large clock" },
];

const track = ref<HTMLElement>();
const current = ref(0);

function show(index: number) {
  const slide = track.value?.children[index] as HTMLElement | undefined;
  if (!track.value || !slide) return;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.value.scrollTo({
    left: slide.offsetLeft - (track.value.clientWidth - slide.clientWidth) / 2,
    behavior: smooth ? "smooth" : "instant",
  });
}

let observer: IntersectionObserver | undefined;
onMounted(() => {
  // The slide that crosses the middle of the track is the current one.
  observer = new IntersectionObserver(
    (entries) => {
      const hit = entries.find((entry) => entry.isIntersecting);
      if (hit) current.value = [...track.value!.children].indexOf(hit.target);
    },
    { root: track.value, rootMargin: "0px -49% 0px -49%" },
  );
  for (const slide of track.value!.children) observer.observe(slide);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <section class="gallery" aria-labelledby="gallery-title" :style="{ '--glow': screens[current].glow }">
    <div class="head">
      <h2 id="gallery-title">Take a look around</h2>
      <div class="workspaces" role="group" aria-label="Screens">
        <button
          v-for="(screen, i) in screens"
          :key="screen.id"
          type="button"
          :aria-pressed="current === i"
          @click="show(i)"
        >
          {{ screen.name }}
        </button>
      </div>
    </div>

    <div ref="track" class="track" tabindex="0" role="group" aria-label="Screenshots">
      <figure
        v-for="(screen, i) in screens"
        :key="screen.id"
        :class="{ current: current === i }"
        @click="show(i)"
      >
        <img
          :src="`/home/view-${screen.id}-1160.avif`"
          :srcset="[800, 1160, 1440, 2320, 2880].map((w) => `/home/view-${screen.id}-${w}.avif ${w}w`).join(', ')"
          sizes="(min-width: 1860px) and (min-height: 1180px) 1440px, (min-width: 1480px) and (min-height: 860px) 1160px, (min-width: 768px) min(78vw, 1160px, 118vh), 88vw"
          :alt="screen.alt"
          width="2880"
          height="1620"
          loading="lazy"
          decoding="async"
        />
      </figure>
    </div>

    <div class="foot">
      <p aria-live="polite">{{ screens[current].text }}</p>
      <a href="/general/showcase">Watch the video</a>
    </div>
  </section>
</template>

<style scoped>
@property --glow {
  syntax: "<color>";
  inherits: true;
  initial-value: #2f55b8;
}

/* Dark in both themes, so that the screenshots stand out. */
.gallery {
  --slide: min(78vw, 1164px, 118vh);

  padding: clamp(64px, 8vw, 112px) 0;
  overflow: hidden;
  background: radial-gradient(70% 62% at 50% 54%, color-mix(in srgb, var(--glow) 62%, transparent), transparent) #0a0a12;
  color: #cdd6f4;
  transition: --glow 0.7s;
}

.head,
.foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px 32px;
  width: var(--slide);
  margin-inline: auto;
}

h2 {
  color: #fff;
  font-family: "Chakra Petch", var(--vp-font-family-base);
  font-size: clamp(2rem, 4.4vw, 3.4rem);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.025em;
}

.workspaces {
  display: flex;
  gap: 2px;
  padding: 5px;
  border-radius: 13px;
  background: rgb(6 6 12 / 0.75);
}

.workspaces button {
  min-height: 34px;
  padding: 0 13px;
  border-radius: 9px;
  color: #cdd6f4;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s;
}

.workspaces button:hover { background: rgb(255 255 255 / 0.1); }
.workspaces button[aria-pressed="true"] { background: #41d1ff; color: #06121a; }

.track {
  position: relative;
  display: flex;
  gap: 0;
  /* Room for the shadow of the current slide. */
  margin-bottom: -76px;
  padding: 34px calc((100% - var(--slide)) / 2) 110px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.track::-webkit-scrollbar { display: none; }

figure {
  flex: 0 0 var(--slide);
  padding: 2px;
  border-radius: 16px;
  opacity: 0.4;
  transform: scale(0.88);
  scroll-snap-align: center;
  cursor: pointer;
  transition: transform 0.6s cubic-bezier(0.05, 0.9, 0.1, 1.05), opacity 0.4s;
}

figure.current {
  background: linear-gradient(120deg, #41d1ff, #bd34fe);
  box-shadow: 0 40px 90px -20px rgb(0 0 0 / 0.7);
  opacity: 1;
  transform: none;
  cursor: default;
}

img { display: block; width: 100%; height: auto; border-radius: 14px; }

.foot { position: relative; }
.foot p { font-size: 18px; line-height: 1.5; }

.foot a {
  color: #41d1ff;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 4px;
}

button:focus-visible,
a:focus-visible,
.track:focus-visible { outline: 2px solid #41d1ff; outline-offset: 2px; }

/* The exact image width plus the 2px frame: scaling in the browser blurs small text.
   Keep in step with `sizes` above. */
@media (min-width: 1480px) and (min-height: 860px) {
  .gallery { --slide: 1164px; }
}

@media (min-width: 1860px) and (min-height: 1180px) {
  .gallery { --slide: 1444px; }
}

@media (max-width: 1099px) {
  .workspaces { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
}

@media (max-width: 767px) {
  .gallery { --slide: 88vw; }
  .track { padding-top: 22px; margin-bottom: -88px; }
  figure { transform: scale(0.94); border-radius: 11px; }
  img { border-radius: 9px; }
  .foot p { min-height: 3em; font-size: 16px; }
}
</style>
