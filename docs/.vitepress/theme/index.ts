// https://vitepress.dev/guide/custom-theme
import { h, nextTick } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import "@catppuccin/vitepress/theme/mocha/blue.css";
import "virtual:group-icons.css";
import "./style.css";
import "./custom.css";
import "./sidebar-icons.css";
import "./code-icons.css";
import { websiteSchema, softwareSchema, orgSchema } from "./structured-data";

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => {
    finished: Promise<void>;
  };
};

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {});
  },
  enhanceApp({ app, router, siteData }) {
    if (typeof window !== "undefined") {
      if (import.meta.env.PROD && "serviceWorker" in navigator) {
        window.addEventListener("load", () => {
          navigator.serviceWorker.register("/sw.js").catch(() => {});
        });
      }

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const root = document.documentElement;
      let lastPathname = window.location.pathname;
      let transitionTimer = 0;
      let viewTransitionPending = false;

      const playRouteEnter = () => {
        if (reduceMotion.matches) return;
        root.classList.remove("hf-route-transition");
        void root.offsetWidth;
        root.classList.add("hf-route-transition");
        window.clearTimeout(transitionTimer);
        transitionTimer = window.setTimeout(() => {
          root.classList.remove("hf-route-transition");
        }, 500);
      };

      const previousAfterRouteChange = router.onAfterRouteChange;
      router.onAfterRouteChange = async (href) => {
        await previousAfterRouteChange?.(href);
        const nextPath = new URL(href, window.location.href).pathname;
        if (nextPath !== lastPathname) {
          lastPathname = nextPath;
          if (viewTransitionPending) viewTransitionPending = false;
          else playRouteEnter();
        }
      };

      const startViewTransition = (
        document as ViewTransitionDocument
      ).startViewTransition?.bind(document);
      if (startViewTransition) {
        const originalGo = router.go.bind(router);
        router.go = (href, options) => {
          const target = new URL(href, window.location.href);
          if (
            options?.initialLoad ||
            reduceMotion.matches ||
            target.pathname === window.location.pathname ||
            document.visibilityState !== "visible"
          ) {
            return originalGo(href, options);
          }

          let navigationPromise: Promise<void> | undefined;
          viewTransitionPending = true;
          const transition = startViewTransition(async () => {
            navigationPromise = originalGo(href, options);
            await navigationPromise;
            await nextTick();
          });
          return transition.finished
            .catch(() => {})
            .then(() => {
              viewTransitionPending = false;
              return navigationPromise ?? Promise.resolve();
            });
        };
      }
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
