// https://vitepress.dev/guide/custom-theme
import type { Theme } from "vitepress";
// The site uses system fonts, so the bundled Inter files are left out.
import DefaultTheme from "vitepress/theme-without-fonts";
import "@catppuccin/vitepress/theme/mocha/blue.css";
import "virtual:group-icons.css";
import "./style.css";
import "./custom.css";
import "./sidebar-icons.css";
import "./code-icons.css";
import "./motion.css";
import { setupRouteMotion } from "./motion";
import { websiteSchema, softwareSchema, orgSchema } from "./structured-data";

export default {
  extends: DefaultTheme,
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
