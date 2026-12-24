import { defineConfig } from "vitepress";
import { writeFeed } from "./feed";
import {
  groupIconMdPlugin,
  groupIconVitePlugin,
  localIconLoader,
} from "vitepress-plugin-group-icons";
import tailwindcss from "@tailwindcss/vite";

const canonicalOrigin = "https://www.hyprflux.dev";

const sidebarIcon = (icon: string) =>
  `<span class="hf-sidebar-icon" data-icon="${icon}" aria-hidden="true"></span>`;
const sidebarLabel = (icon: string, text: string) =>
  `${sidebarIcon(icon)}<span class="hf-sidebar-label">${text}</span>`;

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "HyprFlux",
  titleTemplate: ":title | HyprFlux",
  description: "HyprFlux is an Arch Linux desktop platform built around Hyprland. Install it from the bootable ISO or provision it on an existing Arch system.",
  head: [
    ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
    ["link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" }],
    ["meta", { name: "theme-color", content: "#0395cc" }],
    ["meta", { name: "mobile-web-app-capable", content: "yes" }],
    ["meta", { name: "apple-mobile-web-app-capable", content: "yes" }],
    ["meta", { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" }],
    ["meta", { name: "author", content: "Ahmad Hassan" }],
    ["meta", { name: "keywords", content: "HyprFlux, Hyprland, Arch Linux, Linux Desktop, Wayland, Tiling Window Manager, ISO" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: "HyprFlux" }],
    ["meta", { property: "og:title", content: "HyprFlux - Beautiful Arch Linux Desktop" }],
    ["meta", { property: "og:description", content: "An Arch Linux desktop platform built around Hyprland, available as a bootable ISO or an existing-system provisioner." }],
    ["meta", { property: "og:image", content: `${canonicalOrigin}/logo.webp` }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:title", content: "HyprFlux - Beautiful Arch Linux Desktop" }],
    ["meta", { name: "twitter:description", content: "An Arch Linux desktop platform built around Hyprland, available as an ISO or an existing-system provisioner." }],
    ["meta", { name: "twitter:image", content: `${canonicalOrigin}/logo.webp` }],
    ["link", { rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
    ["link", { rel: "apple-touch-icon", href: "/favicon.ico" }],
    ["link", { rel: "alternate", type: "application/rss+xml", title: "HyprFlux Notes", href: "/feed.xml" }],
  ],
  transformPageData(pageData) {
    const route = pageData.relativePath
      .replace(/(^|\/)index\.md$/, "$1")
      .replace(/\.md$/, "");
    const canonicalUrl = `${canonicalOrigin}/${route}`;

    pageData.frontmatter.head ??= [];
    pageData.frontmatter.head.push(
      ["link", { rel: "canonical", href: canonicalUrl }],
      ["meta", { property: "og:url", content: canonicalUrl }],
    );
  },
  markdown: {
    theme: {
      light: "catppuccin-latte",
      dark: "catppuccin-mocha",
    },
    config(md) {
      md.use(groupIconMdPlugin, {
        titleBar: { includeSnippet: true },
      });

      const defaultImageRule = md.renderer.rules.image;
      md.renderer.rules.image = (tokens, idx, options, env, self) => {
        tokens[idx].attrSet("loading", "lazy");
        tokens[idx].attrSet("decoding", "async");
        return defaultImageRule
          ? defaultImageRule(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options);
      };
    },
  },
  vite: {
    plugins: [
      tailwindcss(),
      groupIconVitePlugin({
        customIcon: {
          sh: localIconLoader(import.meta.url, "../assets/bash.svg"),
          bash: "logos:bash-icon",
          shell: "logos:bash-icon",
          lua: "logos:lua",
          text: "vscode-icons:file-type-text",
          ini: "vscode-icons:file-type-ini",
          vim: "logos:vim",
          conf: "vscode-icons:file-type-config",
          config: "vscode-icons:file-type-config",
          yaml: "vscode-icons:file-type-yaml",
          json: "vscode-icons:file-type-json",
        },
      }),
    ],
    build: {
      minify: "terser",
      cssMinify: true,
      chunkSizeWarningLimit: 1000,
    },
  },
  sitemap: {
    hostname: canonicalOrigin,
  },
  buildEnd: ({ outDir }) => writeFeed(outDir, canonicalOrigin),
  cleanUrls: true,
  // Internal planning records are kept in the repo but are not published.
  srcExclude: ["plans/**"],
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: "/favicon.ico",
    search: {
      provider: "local",
    },
    nav: [
      { text: "Home", link: "/" },
      { text: "Docs", link: "/general/quickstart" },
      { text: "Notes", link: "/blog/" },
      {
        text: "Support",
        link: "/general/support",
        activeMatch: "^/general/support",
      },
      {
        text: "Download",
        link: "/general/download",
        activeMatch: "^/general/download",
      },
    ],

    sidebar: [
      {
        text: sidebarLabel("rocket", "Getting Started"),
        collapsed: false,
        items: [
          { text: sidebarLabel("sparkles", "Quick Start"), link: "/general/quickstart.md" },
          { text: sidebarLabel("download", "Download ISO"), link: "/general/download.md" },
          { text: sidebarLabel("images", "Showcase"), link: "/general/showcase.md" },
        ],
      },
      {
        text: sidebarLabel("disc-3", "ISO Installation"),
        collapsed: false,
        items: [
          {
            text: sidebarLabel("disc-3", "ISO installation"),
            link: "/general/iso-installation.md",
          },
        ],
      },
      {
        text: sidebarLabel("archlinux", "Existing Arch Installation"),
        collapsed: false,
        items: [
          {
            text: sidebarLabel("terminal", "Install on existing Arch"),
            link: "/general/installation.md",
          },
          {
            text: sidebarLabel("archlinux", "Prepare Arch Linux"),
            link: "/complete/arch.md",
          },
        ],
      },
      {
        text: sidebarLabel("wrench", "Operations"),
        collapsed: false,
        items: [
          { text: sidebarLabel("cpu", "Hardware and Generated State"), link: "/general/hardware.md" },
          { text: sidebarLabel("life-buoy", "Troubleshooting"), link: "/general/troubleshooting.md" },
          { text: sidebarLabel("messages-square", "Support"), link: "/general/support.md" },
        ],
      },
      {
        text: sidebarLabel("keyboard", "Keybindings"),
        collapsed: false,
        items: [
          {
            text: sidebarLabel("keyboard", "Hyprland"),
            link: "/keybindings/hyprland.md",
          },
          { text: sidebarLabel("neovim", "Neovim"), link: "/keybindings/neovim.md" },
          { text: sidebarLabel("tmux", "Tmux"), link: "/keybindings/tmux.md" },
        ],
      },
      {
        text: sidebarLabel("layout-grid", "Components"),
        collapsed: false,
        items: [
          {
            text: sidebarLabel("hyprland", "Hyprland overview"),
            link: "/features/hyprland.md",
          },
          { text: sidebarLabel("lock", "Hyprlock"), link: "/features/hyprlock.md" },
          { text: sidebarLabel("panels-top-left", "Waybar"), link: "/features/waybar.md" },
          { text: sidebarLabel("search", "Rofi"), link: "/features/rofi.md" },
          { text: sidebarLabel("bell", "SwayNC"), link: "/features/swaync.md" },
          { text: sidebarLabel("power", "Wlogout"), link: "/features/wlogout.md" },
          { text: sidebarLabel("image", "Wallpapers"), link: "/features/wallpapers.md" },
          { text: sidebarLabel("square-terminal", "Kitty"), link: "/features/kitty.md" },
          { text: sidebarLabel("palette", "GTK and Qt Theming"), link: "/features/qt-theming.md" },
          { text: sidebarLabel("folder-open", "Yazi"), link: "/features/yazi.md" },
          { text: sidebarLabel("neovim", "Neovim"), link: "/features/nvim.md" },
          { text: sidebarLabel("audio-lines", "Cava"), link: "/features/cava.md" },
        ],
      },
      {
        text: sidebarLabel("file-code-2", "Hyprland config reference"),
        collapsed: false,
        items: [
          {
            text: sidebarLabel("folder-tree", "Configuration architecture"),
            link: "/hyprland/index.md",
          },
          {
            text: sidebarLabel("file-code-2", "hyprland.lua"),
            link: "/hyprland/hyprland.md",
          },
          {
            text: sidebarLabel("sliders-horizontal", "user-defaults.lua"),
            link: "/hyprland/01-userdefaults.md",
          },
          {
            text: sidebarLabel("variable", "env-variables.lua"),
            link: "/hyprland/envariables.md",
          },
          {
            text: sidebarLabel("sliders-horizontal", "user-settings.lua"),
            link: "/hyprland/usersettings.md",
          },
          {
            text: sidebarLabel("sparkles", "user-decorations.lua"),
            link: "/hyprland/userdecorations.md",
          },
          {
            text: sidebarLabel("zap", "user-animations.lua"),
            link: "/hyprland/animation.md",
          },
          { text: sidebarLabel("keyboard", "keybinds.lua"), link: "/hyprland/keybinding.md" },
          {
            text: sidebarLabel("keyboard", "user-keybinds.lua"),
            link: "/hyprland/userkeybindings.md",
          },
          {
            text: sidebarLabel("app-window", "window-rules.lua"),
            link: "/hyprland/windowrules.md",
          },
          {
            text: sidebarLabel("layout-grid", "workspaces.lua + workspace-rules.lua"),
            link: "/hyprland/workspaces.md",
          },
          {
            text: sidebarLabel("rocket", "startup-apps.lua"),
            link: "/hyprland/startup_apps.md",
          },
          { text: sidebarLabel("monitor", "monitors.lua"), link: "/hyprland/monitors.md" },
          { text: sidebarLabel("lock", "hyprlock.conf"), link: "/hyprland/hyprlock.md" },
          { text: sidebarLabel("timer", "hypridle.conf"), link: "/hyprland/hypridle.md" },
          {
            text: sidebarLabel("palette", "application-style.conf"),
            link: "/hyprland/application-style.md",
          },
          { text: sidebarLabel("square-terminal", "hypr/scripts/"), link: "/hyprland/scripts.md" },
        ],
      },
      {
        text: sidebarLabel("newspaper", "Blog"),
        collapsed: false,
        items: [
          { text: sidebarLabel("newspaper", "Overview"), link: "/blog/" },
          {
            text: sidebarLabel("tag", "HyprFlux v2.0.0 Release"),
            link: "/blog/release-v2.0.0.md",
          },
          {
            text: sidebarLabel("tag", "HyprFlux v1.5.0 Release"),
            link: "/blog/release-v1.5.0.md",
          },
          {
            text: sidebarLabel("archive", "Release of HyprFlux"),
            link: "/blog/release-of-hyprflux.md",
          },
          {
            text: sidebarLabel("monitor", "Inside the HyprFlux Desktop"),
            link: "/blog/inside-the-hyprflux-desktop.md",
          },
          {
            text: sidebarLabel("compass", "What Is Coming Next"),
            link: "/blog/what-is-coming-next.md",
          },
        ],
      },
    ],

    socialLinks: [
      { icon: "github", link: "https://github.com/ahmad9059/HyprFlux.git" },
    ],
    footer: {
      message: "Released under the MIT License.",
      copyright:
        'Made with 🤍 by <a target="_blank" href="https://ahmadx.dev/">Ahmad Hassan</a>',
    },
  },
});
