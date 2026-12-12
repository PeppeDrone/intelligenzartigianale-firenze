/** Menu overlay + header behaviours. */

export function initMenu(scroll) {
  const overlay = document.getElementById("menu-overlay");
  const btn = document.getElementById("menu-btn");
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const headerCenter = document.getElementById("header-center");
  if (!overlay) return { close: () => {}, open: () => {} };

  let open = false;

  const setOpen = (v) => {
    open = v;
    overlay.hidden = false;
    requestAnimationFrame(() => {
      overlay.classList.toggle("is-open", open);
      if (!open) {
        setTimeout(() => {
          if (!open) overlay.hidden = true;
        }, 450);
      }
    });
    btn?.classList.toggle("is-open", open);
    btn?.setAttribute("aria-expanded", String(open));
    mobileBtn?.classList.toggle("is-open", open);
    mobileBtn?.setAttribute("aria-expanded", String(open));
    // Prevent background rubber-band scroll while the menu is open on phones.
    if (document.documentElement.classList.contains("native-scroll")) {
      document.documentElement.style.overflow = open ? "hidden" : "";
      document.body.style.overflow = open ? "hidden" : "";
    }
  };

  const toggle = () => setOpen(!open);

  btn?.addEventListener("click", toggle);
  mobileBtn?.addEventListener("click", toggle);
  overlay.querySelectorAll("[data-close-menu]").forEach((el) => {
    el.addEventListener("click", () => setOpen(false));
  });

  overlay.querySelectorAll("a[href^='#']").forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const el = id && document.querySelector(id);
      if (el && scroll) {
        e.preventDefault();
        setOpen(false);
        scroll.scrollToElement(el, -20);
      } else {
        setOpen(false);
      }
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    if (a.closest(".menu-overlay")) return;
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (el && scroll) {
        e.preventDefault();
        scroll.scrollToElement(el, -20);
      }
    });
  });

  // Hide header center statement after leaving hero
  if (headerCenter && scroll) {
    scroll.on((px) => {
      headerCenter.classList.toggle("is-hidden", px > window.innerHeight * 0.55);
    });
  }

  // Background class flipping for light sections
  const sections = [...document.querySelectorAll("[data-bg]")];
  if (scroll) {
    scroll.on(() => {
      const mid = window.innerHeight * 0.35;
      let light = false;
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          light = s.dataset.bg === "light";
          break;
        }
      }
      document.documentElement.classList.toggle("is-light-bg", light);
    });
  }

  return {
    open: () => setOpen(true),
    close: () => setOpen(false),
  };
}
