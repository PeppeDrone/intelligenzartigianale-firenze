import { ScrollManager } from "./modules/scroll.js";
import { runPreloader } from "./modules/preloader.js";
import { initMenu } from "./modules/menu.js";
import { initForm } from "./modules/form.js";
import { initVignettes } from "./modules/vignettes.js";
import { initReel } from "./modules/reel.js";
import { initProcess } from "./modules/process.js";
import { initWebGL } from "./modules/webgl.js";
import { initPins } from "./modules/pin.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initFallbackCanvas() {
  const canvas = document.getElementById("fallback-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener("resize", resize);
  let t = 0;
  const draw = () => {
    t += 0.01;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#050E0B";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(
      w * 0.5 + Math.sin(t) * 40,
      h * 0.4,
      20,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.55
    );
    g.addColorStop(0, "rgba(52,211,153,0.22)");
    g.addColorStop(0.45, "rgba(27,77,62,0.35)");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

async function boot() {
  const ui = document.getElementById("ui");
  const indicator = document.getElementById("scroll-indicator");

  if (reducedMotion) {
    document.documentElement.classList.add("native-scroll");
  }

  const scroll = new ScrollManager({
    ui,
    indicator,
    reducedMotion,
  });
  scroll.bind();

  initMenu(scroll);
  initForm();
  initVignettes();
  const reel = initReel();
  initProcess(scroll);
  initPins(scroll);

  document.getElementById("back-top")?.addEventListener("click", () => {
    scroll.scrollTo(0);
  });

  // WebGL (graceful fallback)
  let webgl = null;
  try {
    webgl = await initWebGL({
      canvas: document.getElementById("webgl-canvas"),
      reducedMotion,
    });
  } catch (err) {
    console.warn("WebGL init failed, using fallback", err);
    document.documentElement.classList.add("no-webgl");
  }
  if (!webgl) {
    document.documentElement.classList.add("no-webgl");
    initFallbackCanvas();
  }

  scroll.on((px, p) => {
    reel.update?.(px);
    webgl?.setScrollProgress?.(p);
  });

  await runPreloader({ duration: reducedMotion ? 0 : 1700 });
  scroll.measure();
  window.__IA_SCROLL = scroll;

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    scroll.update(dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // Remeasure after fonts / layout
  setTimeout(() => scroll.measure(), 400);
  setTimeout(() => scroll.measure(), 1200);
  window.addEventListener("load", () => scroll.measure());
}

boot();
