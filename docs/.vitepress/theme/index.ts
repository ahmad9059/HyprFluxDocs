// https://vitepress.dev/guide/custom-theme
import { defineComponent, h } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import "@catppuccin/vitepress/theme/mocha/blue.css";
import "virtual:group-icons.css";
import "./style.css";
import "./custom.css";
import "./sidebar-icons.css";
import "./code-icons.css";
import "./motion.css";
import { setupRouteMotion, useHeroPointer, useThemeReveal } from "./motion";
import { websiteSchema, softwareSchema, orgSchema } from "./structured-data";

const Layout = defineComponent({
  setup() {
    useThemeReveal();
    useHeroPointer();
    return () => h(DefaultTheme.Layout);
  },
});

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ router }) {
    if (typeof window !== "undefined") {
      if (import.meta.env.PROD && "serviceWorker" in navigator) {
        window.addEventListener("load", () => {
          navigator.serviceWorker.register("/sw.js").catch(() => {});
        });
      }

      setupRouteMotion(router);
    }
  },
  setup() {
    if (typeof window !== "undefined") {
      const injectSchema = (schema: object) => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      };
      
      injectSchema(websiteSchema);
      injectSchema(softwareSchema);
      injectSchema(orgSchema);
    }
  },
} satisfies Theme;
