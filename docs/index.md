---
layout: home
markdownStyles: false
titleTemplate: false

head:
  - - meta
    - name: description
      content: HyprFlux is an Arch Linux distribution with a complete, themed Hyprland desktop. Install it offline from the ISO or add it to an existing Arch Linux system.
  - - link
    - rel: preload
      href: /fonts/chakra-petch-600.woff2
      as: font
      type: font/woff2
      crossorigin: ""
---

<script setup>
import HomePage from "./.vitepress/theme/home/HomePage.vue";
</script>

<HomePage iso="https://www.hyprflux.dev/download/latest" />
