/** Scroll/swipe-driven circuit preloader (000→100). No auto-advance. */

const SCROLL_DISTANCE = 1050;
const HOLD_AT_100_MS = 520;
const FADE_MS = 650;
const EASE = 14;
const WHEEL_CLAMP = 160;
const KEY_STEP = {
  ArrowDown: 56,
  ArrowUp: -56,
  PageDown: 220,
  PageUp: -220,
  " ": 180,
};

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function runPreloader({
  scrollDistance = SCROLL_DISTANCE,
  holdAt100 = HOLD_AT_100_MS,
  scrollManager = null,
} = {}) {
  const root = document.getElementById("preloader");
  const dial = root?.querySelector("#charge");
  const track = root?.querySelector(".gate-track");
  const title = root?.querySelector("#gate-title");
  const mark = root?.querySelector(".preloader-mark");
  const markSpans = [...document.querySelectorAll(".preloader-mark span")];
  if (!root) return Promise.resolve();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    root.classList.add("is-done");
    root.style.display = "none";
    document.documentElement.classList.add("is-ready");
    document.documentElement.classList.remove("is-preloading");
    scrollManager?.setInputLocked?.(false);
    return Promise.resolve();
  }

  const html = document.documentElement;
  html.classList.add("is-preloading");
  scrollManager?.setInputLocked?.(true);

  let raw = 0;
  let display = 0;
  let finished = false;
  let completing = false;
  let raf = 0;
  let lastTs = performance.now();
  let touchY = null;
  let touchActive = false;

  const thresholds = [33, 66, 100];
  const states = ["Accendi l’officina.", "Energia attiva.", "Segnale ricevuto.", "Accesso sbloccato."];
  let previous = -1;
  const setDigits = (n) => {
    const charge = Math.floor(clamp(n, 0, 100));
    if (charge === previous) return;
    previous = charge;
    dial.textContent = String(charge).padStart(3, "0");
    track.setAttribute("aria-valuenow", charge);
    root.dataset.progress = charge;
    root.style.setProperty("--charge", charge + "%");
    mark.style.setProperty("--mark-scale", 0.88 + charge * 0.0012);
    const level = thresholds.filter(step => charge >= step).length;
    markSpans.forEach((piece, i) => {
      piece.classList.toggle("is-on", i <= level);
    });
    [...track.children].forEach((step, i) => {
      step.classList.toggle("is-lit", i < level);
    });
    if (states[level] !== title.textContent) title.textContent = states[level];
  };

  setDigits(0);

  const addDelta = (dy) => {
    if (finished || completing) return;
    raw = clamp(raw + dy, 0, scrollDistance);
  };

  const onWheel = (e) => {
    if (finished) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16;
    if (e.deltaMode === 2) dy *= window.innerHeight;
    dy = clamp(dy, -WHEEL_CLAMP, WHEEL_CLAMP);
    addDelta(dy);
  };

  const onKeyDown = (e) => {
    if (finished) return;
    if (e.key === " " && e.shiftKey) {
      e.preventDefault();
      e.stopImmediatePropagation();
      addDelta(-(KEY_STEP[" "] || 180));
      return;
    }
    const step = KEY_STEP[e.key];
    if (step == null) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    addDelta(step);
  };

  const onTouchStart = (e) => {
    if (finished || !e.touches?.[0]) return;
    touchActive = true;
    touchY = e.touches[0].clientY;
  };

  const onTouchMove = (e) => {
    if (finished || !touchActive || touchY == null || !e.touches?.[0]) return;
    if (e.cancelable) e.preventDefault();
    e.stopImmediatePropagation();
    const y = e.touches[0].clientY;
    const dy = touchY - y;
    touchY = y;
    addDelta(dy);
  };

  const onTouchEnd = () => {
    touchActive = false;
    touchY = null;
  };

  const optsCapture = { capture: true, passive: false };
  const optsCapturePassive = { capture: true, passive: true };

  window.addEventListener("wheel", onWheel, optsCapture);
  window.addEventListener("keydown", onKeyDown, optsCapture);
  window.addEventListener("touchstart", onTouchStart, optsCapturePassive);
  window.addEventListener("touchmove", onTouchMove, optsCapture);
  window.addEventListener("touchend", onTouchEnd, optsCapturePassive);
  window.addEventListener("touchcancel", onTouchEnd, optsCapturePassive);

  const cleanup = () => {
    window.removeEventListener("wheel", onWheel, optsCapture);
    window.removeEventListener("keydown", onKeyDown, optsCapture);
    window.removeEventListener("touchstart", onTouchStart, optsCapturePassive);
    window.removeEventListener("touchmove", onTouchMove, optsCapture);
    window.removeEventListener("touchend", onTouchEnd, optsCapturePassive);
    window.removeEventListener("touchcancel", onTouchEnd, optsCapturePassive);
    if (raf) cancelAnimationFrame(raf);
  };

  const unlock = () => {
    html.classList.remove("is-preloading");
    html.classList.add("is-ready");
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    scrollManager?.setInputLocked?.(false);
    scrollManager?.scrollTo?.(0, true);
  };

  return new Promise((resolve) => {
    const complete = () => {
      if (completing || finished) return;
      completing = true;
      raw = scrollDistance;
      display = 100;
      setDigits(100);

      window.setTimeout(() => {
        root.classList.add("is-done");
        unlock();
        cleanup();
        finished = true;
        window.setTimeout(() => {
          if (root.classList.contains("is-done")) root.style.display = "none";
          resolve();
        }, FADE_MS);
      }, holdAt100);
    };

    const tick = (now) => {
      if (finished) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const target = (raw / scrollDistance) * 100;
      const k = 1 - Math.exp(-EASE * dt);
      display += (target - display) * k;
      if (Math.abs(target - display) < 0.05) display = target;

      setDigits(display);

      if (!completing && raw >= scrollDistance && display >= 99.6) {
        complete();
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    // Test / debug hook — never advances on its own.
    window.__IA_PRELOADER = {
      get progress() {
        return display;
      },
      get raw() {
        return raw;
      },
      get locked() {
        return !finished && html.classList.contains("is-preloading");
      },
      addDelta,
    };
  });
}
