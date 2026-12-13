import { ScrollManager } from "./modules/scroll.js";
import { runPreloader } from "./modules/preloader.js";
import { initMenu } from "./modules/menu.js";
import { initForm } from "./modules/form.js";
import { initVignettes } from "./modules/vignettes.js";
import { initWebGL } from "./modules/webgl.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function prefersNativeScroll() {
  if (reducedMotion) return true;
  // Real phones: custom fixed-viewport drag feels broken vs OS momentum scroll.
  try {
    if (window.matchMedia("(pointer: coarse)").matches) return true;
    if (window.matchMedia("(max-width: 812px)").matches) return true;
  } catch {
    /* ignore */
  }
  return window.innerWidth <= 812;
}

async function boot() {
  const ui = document.getElementById("ui");
  const indicator = document.getElementById("scroll-indicator");
  const nativeScroll = prefersNativeScroll();

  if (nativeScroll) {
    document.documentElement.classList.add("native-scroll");
  }

  const scroll = new ScrollManager({
    ui,
    indicator,
    reducedMotion,
    enabled: !nativeScroll,
  });
  scroll.bind();

  initMenu(scroll);
  initForm();
  initVignettes();
  document.getElementById("back-top")?.addEventListener("click", () => {
    scroll.scrollTo(0);
  });

  // Preloader responds to scroll immediately — WebGL loads in parallel.
  const preloaderDone = runPreloader({
    scrollManager: scroll,
  });

  try {
    initWebGL({ canvas: document.getElementById("webgl-canvas"), reducedMotion, scroll });
  } catch (error) {
    console.warn("Rendering static hardware view", error);
  }

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    scroll.update(dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  await preloaderDone;

  scroll.scrollTo(0, true);
  scroll.measure();
  window.__IA_SCROLL = scroll;

  // Remeasure after fonts / layout
  setTimeout(() => scroll.measure(), 400);
  setTimeout(() => scroll.measure(), 1200);
  window.addEventListener("load", () => scroll.measure());
}

boot();
