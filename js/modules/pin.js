/**
 * Sticky simulation for pinned process / tunnel panels.
 * Uses absolute + translateY so pinning works even when an ancestor
 * has overflow-x clipping (which breaks CSS position:sticky).
 */

export function initPins(scroll) {
  const pins = [
    {
      section: document.getElementById("processo"),
      sticky: document.querySelector("#processo .process-sticky"),
    },
    {
      section: document.getElementById("tunnel"),
      sticky: document.querySelector("#tunnel .tunnel-sticky"),
    },
  ].filter((p) => p.section && p.sticky);

  for (const { section, sticky } of pins) {
    section.style.position = "relative";
    sticky.style.position = "absolute";
    sticky.style.top = "0";
    sticky.style.left = "0";
    sticky.style.right = "0";
    sticky.style.width = "100%";
    sticky.style.willChange = "transform";
  }

  const update = () => {
    const vh = window.innerHeight;
    for (const { section, sticky } of pins) {
      const max = Math.max(0, section.offsetHeight - vh);
      const top = section.getBoundingClientRect().top;
      const offset = Math.min(Math.max(-top, 0), max);
      sticky.style.transform = `translate3d(0, ${offset}px, 0)`;
    }
  };

  if (scroll) scroll.on(update);
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  setTimeout(update, 50);
  setTimeout(update, 400);
  return { update };
}
