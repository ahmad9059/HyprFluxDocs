<script setup lang="ts">
import { computed, ref } from "vue";

const actions: Record<string, string> = {
  Q: "Close the window",
  E: "Open a tmux project",
  S: "Open Spotify",
  D: "Open the app launcher",
  F: "Open the file manager",
  G: "Clone a GitHub repository",
  J: "Go to the next window",
  V: "Open the clipboard history",
  B: "Open the browser",
  N: "Open the notifications",
  Enter: "Open a terminal",
  Space: "Float the window",
};
const rows = [[..."QWERTYUIOP"], [..."ASDFGHJKL", "Enter"], ["Super", ..."ZXCVBNM"], ["Space"]];

const selected = ref("D");
const action = computed(() => actions[selected.value]);
</script>

<template>
  <div class="map">
    <p class="readout" aria-live="polite">
      <span><kbd>Super</kbd> <kbd>{{ selected }}</kbd></span>
      {{ action }}
    </p>
    <div class="keyboard">
      <div v-for="(row, i) in rows" :key="i" class="row">
        <template v-for="key in row" :key="key">
          <button
            v-if="actions[key]"
            type="button"
            :class="['key', key.toLowerCase()]"
            :aria-pressed="selected === key"
            :aria-label="`Super and ${key}: ${actions[key]}`"
            @click="selected = key"
            @mouseenter="selected = key"
            @focus="selected = key"
          >
            {{ key }}
          </button>
          <span v-else :class="['key', key.toLowerCase()]" aria-hidden="true">{{ key }}</span>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.readout {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  min-height: 40px;
  margin-bottom: 20px;
  color: var(--vp-c-text-1);
  font-size: 20px;
  font-weight: 500;
}

.keyboard { display: grid; gap: 6px; }
.row { display: flex; gap: 6px; }
.row:nth-child(2) { padding-left: 3%; }

.key {
  display: grid;
  flex: 1 1 0;
  place-items: center;
  height: 52px;
  border: 1px solid transparent;
  border-radius: 8px;
  color: var(--vp-c-text-3);
  font-size: 15px;
}

span.key { border-color: var(--lp-line); opacity: 0.55; }

button.key {
  background: var(--lp-raised);
  color: var(--vp-c-text-1);
  font-weight: 600;
  cursor: pointer;
}

button.key[aria-pressed="true"],
span.key.super {
  border-color: transparent;
  background:
    linear-gradient(var(--vp-c-bg), var(--vp-c-bg)) padding-box,
    var(--lp-focus) border-box;
  color: var(--vp-c-text-1);
  font-weight: 600;
  opacity: 1;
}

.key.enter,
.key.super { flex-grow: 1.7; }
.key.space { flex: 0 0 52%; margin-inline: auto; }

@media (max-width: 767px) {
  .keyboard,
  .row { gap: 4px; }
  .key { height: 44px; border-radius: 6px; font-size: 13px; }
  .readout { font-size: 17px; }
}
</style>
