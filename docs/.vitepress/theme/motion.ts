import { nextTick, onMounted, onUnmounted, provide } from "vue";
import { useData, type Router } from "vitepress";

type ViewTransition = {
  ready: Promise<void>;
  finished: Promise<void>;
};
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => ViewTransition;
};

const canAnimate = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  document.visibilityState === "visible";

const startViewTransition = (update: () => void | Promise<void>) =>
  (document as ViewTransitionDocument).startViewTransition?.(update);

const cleanPath = (href: string) =>
  new URL(href, window.location.href).pathname
    .replace(/(index)?\.html$/, "")
    .replace(/(.)\/$/, "$1");

/** Sidebar order decides the direction, like workspace numbers do. */
function isBackward(from: string, to: string) {
  if (to === "/") return true;
  const links = document.querySelectorAll<HTMLAnchorElement>(".VPSidebar a.link");
  const order = Array.from(links, (link) => cleanPath(link.href));
  const next = order.indexOf(to);
  return next !== -1 && next < order.indexOf(from);
}

function markHeading(hash: string) {
  if (hash.length < 2 || !canAnimate()) return;
  const heading = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!heading?.matches("h1, h2, h3, h4, h5, h6")) return;
  heading.classList.add("hf-arrived");
  window.setTimeout(() => heading.classList.remove("hf-arrived"), 1400);
}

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
    const nextPath = cleanPath(href);
    if (initialLoad || nextPath === currentPath || !canAnimate()) return;

    const id = ++latest;
    finishUpdate?.();
    root.dataset.hfDirection = isBackward(currentPath, nextPath) ? "back" : "forward";
    root.classList.add("hf-route");
    const cleanup = () => {
      if (id === latest) root.classList.remove("hf-route");
    };

    // An open mobile menu closes with its own animation, so it must not be
    // part of the slide.
    const menuOpen = document.querySelector(".VPBackdrop, .VPNavScreen");

    await new Promise<void>((render) => {
      const transition = !menuOpen && startViewTransition(() => {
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
        window.setTimeout(() => {
          root.classList.remove("hf-route-fallback");
          cleanup();
        }, 500);
        render();
      }
    });
  };

  router.onAfterRouteChange = async (href) => {
    await onAfterRouteChange?.(href);
    initialLoad = false;
    root.classList.remove("hf-loading");
    const changed = cleanPath(href) !== currentPath;
    currentPath = cleanPath(href);
    await nextTick();
    finishUpdate?.();
    finishUpdate = undefined;
    if (changed) markHeading(new URL(href, window.location.href).hash);
  };

  // Links inside a page scroll there instead of jumping.
  const go = router.go.bind(router);
  router.go = async (href, options) => {
    const target = new URL(href, window.location.href);
    if (!target.hash || cleanPath(href) !== currentPath || options?.initialLoad || !canAnimate()) {
      return go(href, options);
    }
    root.classList.add("hf-smooth-scroll");
    const stop = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scrollend", stop);
      root.classList.remove("hf-smooth-scroll");
    };
    const timer = window.setTimeout(stop, 1500);
    window.addEventListener("scrollend", stop);
    await go(href, options);
    markHeading(target.hash);
  };
}

/** The new theme spreads from the switch that was pressed. */
export function useThemeReveal() {
  const { isDark } = useData();

  provide("toggle-appearance", (event?: MouseEvent) => {
    const toggle = () => {
      isDark.value = !isDark.value;
    };
    if (!canAnimate()) return toggle();

    const root = document.documentElement;
    const box = (event?.currentTarget as Element | null)?.getBoundingClientRect?.();
    const x = box ? box.left + box.width / 2 : window.innerWidth;
    const y = box ? box.top + box.height / 2 : 0;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    root.classList.add("hf-theme");
    const transition = startViewTransition(async () => {
      toggle();
      await nextTick();
    });
    const cleanup = () => root.classList.remove("hf-theme");
    if (!transition) {
      cleanup();
      return toggle();
    }
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          {
            duration: 450,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        ),
      )
      .catch(() => {});
    transition.finished.then(cleanup, cleanup);
  });
}

/** The landing page logo leans toward the pointer. */
export function useHeroPointer() {
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const image = document.querySelector<HTMLElement>(".VPHero .image-container");
    if (!image) return;
    image.style.setProperty("--hf-x", (event.clientX / window.innerWidth - 0.5).toFixed(3));
    image.style.setProperty("--hf-y", (event.clientY / window.innerHeight - 0.5).toFixed(3));
  };
  onMounted(() => window.addEventListener("pointermove", onMove, { passive: true }));
  onUnmounted(() => window.removeEventListener("pointermove", onMove));
}
