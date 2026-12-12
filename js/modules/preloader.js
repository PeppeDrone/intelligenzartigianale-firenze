/** Odometer 000→100 preloader with geometric IA mark. */

export function runPreloader({ duration = 1600 } = {}) {
  const root = document.getElementById("preloader");
  const digits = [...document.querySelectorAll(".preloader-percent-digit")];
  if (!root) return Promise.resolve();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    root.classList.add("is-done");
    document.documentElement.classList.add("is-ready");
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const start = performance.now();

    const setDigits = (n) => {
      const s = String(Math.min(100, Math.max(0, Math.floor(n)))).padStart(3, "0");
      digits.forEach((el, i) => {
        const d = Number(s[i]);
        const roller = el.querySelector(".preloader-percent-digit-num");
        if (roller) roller.style.transform = `translateY(${-d * 0.9}em)`;
      });
    };

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDigits(eased * 100);
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        setDigits(100);
        setTimeout(() => {
          root.classList.add("is-done");
          document.documentElement.classList.add("is-ready");
          // Fully remove from accessibility / paint after fade to avoid ghost digits.
          setTimeout(() => {
            if (root.classList.contains("is-done")) root.style.display = "none";
          }, 700);
          resolve();
        }, 220);
      }
    };
    requestAnimationFrame(tick);
  });
}
