<script setup lang="ts">
import { ref } from "vue";

const steps = [
  { image: "welcome", title: "Start", text: "Boot the USB drive and choose Start. You do not need an internet connection." },
  { image: "timezone", title: "Timezone", text: "Found for you when you are online. Otherwise, type the name of a city." },
  { image: "username", title: "Account", text: "Choose a username, then a password." },
  { image: "disk", title: "Disk", text: "Use a whole disk, or partition it yourself." },
  { image: "review", title: "Review", text: "Check every answer. Nothing is written to a disk until you confirm." },
];
const current = ref(0);
</script>

<template>
  <div class="tour">
    <ol>
      <li v-for="(step, i) in steps" :key="step.image">
        <button type="button" :aria-pressed="current === i" @click="current = i">
          <strong>{{ step.title }}</strong>
          <span>{{ step.text }}</span>
        </button>
      </li>
    </ol>
    <div class="shot">
      <img
        v-for="(step, i) in steps"
        :key="step.image"
        :src="`/home/installer-${step.image}.webp`"
        :alt="current === i ? `HyprFlux installer: ${step.title}` : ''"
        :class="{ current: current === i }"
        width="800"
        height="500"
        loading="lazy"
        decoding="async"
      />
    </div>
  </div>
</template>

<style scoped>
.tour {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 40px;
  align-items: center;
}

button {
  position: relative;
  display: block;
  width: 100%;
  padding: 13px 0 13px 22px;
  text-align: left;
  cursor: pointer;
}

button::before {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: 2px;
  background: var(--lp-line);
}

button[aria-pressed="true"]::before { background: var(--lp-focus-down); }

strong {
  display: block;
  color: var(--vp-c-text-2);
  font-size: 17px;
  font-weight: 600;
}

button:hover strong,
button[aria-pressed="true"] strong { color: var(--vp-c-text-1); }

button span {
  display: block;
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.55;
}

.shot {
  display: grid;
  overflow: hidden;
  border: 1px solid var(--lp-line);
  border-radius: 14px;
  background: #11111b;
}

.shot img {
  grid-area: 1 / 1;
  width: 100%;
  height: auto;
  visibility: hidden;
}

.shot img.current { visibility: visible; }

@media (max-width: 767px) {
  .tour { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .shot { order: -1; }
}
</style>
