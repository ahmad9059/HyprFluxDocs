import { nextTick } from "vue";
import type { Router } from "vitepress";

type ViewTransition = {
  ready: Promise<void>;
  finished: Promise<void>;
};
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => Promise<void>) => ViewTransition;
};

const canAnimate = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  document.visibilityState === "visible";

const cleanPath = (href: string) =>
  new URL(href, window.location.href).pathname
    .replace(/(index)?\.html$/, "")
    .replace(/(.)\/$/, "$1");

export function setupRouteMotion(router: Router) {
  const root = document.documentElement;
  let currentPath = cleanPath(window.location.href);
  let initialLoad = true;
  let latest = 0;
  let finishUpdate: (() => void) | undefined;

  const { onBeforePageLoad, onAfterPageLoad, onAfterRouteChange } = router;

  router.onBeforePageLoad = async (href) => {
    if (!initialLoad) root.classList.add("hf-loading");
    return onBeforePageLoad?.(href);
  };

  // The next page is loaded but not rendered yet, so a slow network never
  // freezes the current page.
  router.onAfterPageLoad = async (href) => {
    await onAfterPageLoad?.(href);
    root.classList.remove("hf-loading");
    if (initialLoad || cleanPath(href) === currentPath || !canAnimate()) return;

    const id = ++latest;
    finishUpdate?.();
    root.classList.add("hf-route");
    const cleanup = () => {
      if (id === latest) root.classList.remove("hf-route", "hf-route-fallback");
    };

    // An open mobile menu closes with its own animation, so it must not be
    // part of the page fade.
    const menuOpen = document.querySelector(".VPBackdrop, .VPNavScreen");

    await new Promise<void>((render) => {
      const transition =
        !menuOpen &&
        (document as ViewTransitionDocument).startViewTransition?.(() => {
          const updated = new Promise<void>((done) => {
            finishUpdate = done;
            window.setTimeout(done, 1000);
          });
          render();
          return updated;
        });
      if (transition) {
        transition.ready.catch(() => {});
        transition.finished.then(cleanup, cleanup);
      } else {
        root.classList.add("hf-route-fallback");
        window.setTimeout(cleanup, 300);
        render();
      }
    });
  };

  router.onAfterRouteChange = async (href) => {
    await onAfterRouteChange?.(href);
    initialLoad = false;
    root.classList.remove("hf-loading");
    currentPath = cleanPath(href);
    await nextTick();
    finishUpdate?.();
    finishUpdate = undefined;
  };

  // Links inside a page scroll there instead of jumping.
  const go = router.go.bind(router);
  router.go = async (href, options) => {
    const { hash } = new URL(href, window.location.href);
    if (hash && cleanPath(href) === currentPath && !options?.initialLoad && canAnimate()) {
      root.classList.add("hf-smooth-scroll");
      const stop = () => {
        window.clearTimeout(timer);
        window.removeEventListener("scrollend", stop);
        root.classList.remove("hf-smooth-scroll");
      };
      const timer = window.setTimeout(stop, 1500);
      window.addEventListener("scrollend", stop);
    }
    return go(href, options);
  };
}
