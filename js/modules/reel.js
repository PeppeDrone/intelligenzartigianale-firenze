/** Looping Canvas2D "process film" for the reel card. */

export function initReel() {
  const canvas = document.getElementById("reel-canvas");
  const card = document.getElementById("reel-card");
  if (!canvas) return { update() {} };

  const ctx = canvas.getContext("2d");
  let t0 = performance.now();

  const resize = () => {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(2, Math.floor(r.width * dpr));
    canvas.height = Math.max(2, Math.floor(r.height * dpr));
  };
  resize();
  window.addEventListener("resize", resize);

  const draw = (now) => {
    const t = (now - t0) / 1000;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#020806";
    ctx.fillRect(0, 0, w, h);

    // flowing particles left → right through gates
    const gates = [0.28, 0.5, 0.72];
    gates.forEach((gx, i) => {
      const on = Math.sin(t * 2 + i) > -0.2;
      ctx.strokeStyle = on ? "#34D399" : "#1B4D3E";
      ctx.lineWidth = 3;
      ctx.strokeRect(gx * w - 8, h * 0.22, 16, h * 0.56);
      ctx.fillStyle = on ? "rgba(52,211,153,0.12)" : "transparent";
      ctx.fillRect(gx * w - 8, h * 0.22, 16, h * 0.56);
    });

    for (let i = 0; i < 36; i++) {
      const p = ((t * 0.08 + i / 36) % 1);
      const x = p * w;
      const y = h * (0.3 + (i % 7) * 0.07 + Math.sin(t + i) * 0.02);
      const stage = p < 0.28 ? 0 : p < 0.5 ? 1 : p < 0.72 ? 2 : 3;
      const colors = ["#F4F8F6", "#8FD3B0", "#34D399", "#3E8A6C"];
      ctx.fillStyle = colors[stage];
      if (i % 3 === 0) {
        ctx.fillRect(x - 10, y - 6, 20, 12);
      } else if (i % 3 === 1) {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x - 7, y - 7, 14, 14);
      }
    }

    // output grid
    ctx.strokeStyle = "rgba(143,211,176,0.35)";
    ctx.lineWidth = 1;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.strokeRect(w * 0.8 + c * 22, h * 0.35 + r * 28, 18, 20);
      }
    }

    ctx.fillStyle = "rgba(244,248,246,0.7)";
    ctx.font = `${Math.floor(h * 0.035)}px "IBM Plex Mono", monospace`;
    ctx.fillText("VISIONE  →  DOCUMENTI  →  WORKFLOW  →  OUTPUT", w * 0.08, h * 0.12);

    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);

  return {
    update(scrollPixel) {
      if (!card) return;
      const r = card.getBoundingClientRect();
      const mid = window.innerHeight * 0.55;
      const grown = r.top < mid && r.bottom > mid * 0.4;
      card.classList.toggle("is-grown", grown);
      void scrollPixel;
    },
  };
}
