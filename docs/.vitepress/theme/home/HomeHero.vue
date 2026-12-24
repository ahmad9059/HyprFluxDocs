<script setup lang="ts">
defineProps<{ iso: string }>();
</script>

<template>
  <header class="hero">
    <picture>
      <source media="(max-width: 959px)" type="image/avif" srcset="/home/hero-tall.avif" />
      <img src="/home/hero-wide.avif" alt="" width="1920" height="1080" fetchpriority="high" />
    </picture>
    <div class="text">
      <h1>The Hyprland desktop, already set up</h1>
      <p>A complete Arch Linux system that installs offline.</p>
      <div class="actions">
        <a class="primary" :href="iso" target="_self">Download ISO</a>
        <a href="/general/quickstart">Quick start</a>
      </div>
    </div>
  </header>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: center;
  height: 100vh;
  height: 100svh;
  min-height: 560px;
  max-height: 1600px;
  /* The site menu lies on top of the wallpaper. */
  margin-top: calc(-1 * var(--vp-nav-height));
  padding-top: var(--vp-nav-height);
  overflow: hidden;
  background: #1c1a3c;
}

img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 70% 100%;
}

/* Keeps the menu and the text readable. */
.hero::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(rgb(10 9 28 / 0.55), transparent 20%),
    linear-gradient(90deg, rgb(10 9 28 / 0.88) 12%, rgb(10 9 28 / 0.6) 42%, transparent 68%);
}

.text {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

h1 {
  max-width: 7em;
  color: #fff;
  font-family: "Chakra Petch", var(--vp-font-family-base);
  font-size: clamp(2.6rem, 6vw, 5.4rem);
  font-weight: 600;
  line-height: 1.02;
  letter-spacing: -0.03em;
}

p {
  margin-top: 22px;
  color: #e3e6f7;
  font-size: clamp(1.1rem, 1.5vw, 1.35rem);
  line-height: 1.5;
}

.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 34px; }

a {
  display: inline-flex;
  align-items: center;
  min-height: 52px;
  padding: 0 26px;
  border-radius: 9px;
  background: rgb(255 255 255 / 0.16);
  color: #fff;
  font-size: 17px;
  font-weight: 600;
  transition: background-color 0.15s;
}

a:hover { background: rgb(255 255 255 / 0.28); }
.primary { background: #41d1ff; color: #06121a; }
.primary:hover { background: #8be4ff; }
a:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }

@media (max-width: 959px) {
  .hero { align-items: flex-start; min-height: 600px; }
  img { object-position: 50% 100%; }
  .text { padding: clamp(36px, 7vw, 72px) clamp(20px, 5vw, 48px) 0; }
  .actions { flex-wrap: nowrap; gap: 10px; }
  a { padding: 0 clamp(16px, 5vw, 26px); white-space: nowrap; }
  .hero::after { background: linear-gradient(rgb(10 9 28 / 0.88) 35%, rgb(10 9 28 / 0.55) 55%, transparent 75%); }
}
</style>
