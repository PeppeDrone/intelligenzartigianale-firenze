/** Scroll/swipe-driven odometer preloader (000→100). No auto-advance. */

const SCROLL_DISTANCE = 1050;
const HOLD_AT_100_MS = 260;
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
  const digits = [...document.querySelectorAll(".preloader-percent-digit")];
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

  // Span 0 is the seed (always on). Spans 1–3 assemble across the scroll range.
  const SPAN_START = [0, 8, 28, 52];
  const SPAN_SPAN = [0, 26, 28, 30];

  const setDigits = (n) => {
    const value = clamp(n, 0, 100);
    const p = value / 100;
    const s = String(Math.floor(value)).padStart(3, "0");
    digits.forEach((el, i) => {
      const d = Number(s[i]);
      const roller = el.querySelector(".preloader-percent-digit-num");
      if (roller) roller.style.transform = `translateY(${-d * 0.9}em)`;
    });
    root.dataset.progress = String(Math.floor(value));
    root.style.setProperty("--preloader-p", String(p));

    // Whole mark grows + glows as progress advances.
    if (mark) {
      mark.style.setProperty("--mark-scale", String(0.78 + p * 0.42));
      mark.style.setProperty("--mark-glow", String(p));
    }

    markSpans.forEach((span, i) => {
      let local;
      if (i === 0) {
        // Beginning of the symbol — clearly visible from 000, slight settle.
        local = 1;
      } else {
        local = clamp((value - SPAN_START[i]) / SPAN_SPAN[i], 0, 1);
        // Ease-out so assembly feels smooth.
        local = 1 - Math.pow(1 - local, 2.2);
      }
      span.style.opacity = String(local);
      span.style.transform = `scale(${0.55 + local * 0.45})`;
      span.classList.toggle("is-on", local > 0.92);
    });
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
