/** Small looping Canvas2D vignettes for solution/client cards. */

const COLORS = {
  deep: "#050E0B",
  bg1: "#071A14",
  bg2: "#0F3529",
  g1: "#1B4D3E",
  g2: "#2D6B55",
  g3: "#3E8A6C",
  mint: "#8FD3B0",
  emerald: "#34D399",
  paper: "#F4F8F6",
};

function prep(canvas) {
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(2, Math.floor(rect.width * dpr));
  const h = Math.max(2, Math.floor(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  return { ctx, w, h, dpr };
}

const drawers = {
  data(ctx, w, h, t) {
    ctx.fillStyle = COLORS.bg1;
    ctx.fillRect(0, 0, w, h);
    const cols = 6;
    const rows = 4;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = ((i + 0.5) / cols) * w;
        const y = ((j + 0.55) / rows) * h;
        const hh = h * 0.12 * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + i * 0.7 + j)));
        ctx.fillStyle = j % 2 ? COLORS.mint : COLORS.emerald;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(x - w * 0.04, y - hh, w * 0.08, hh);
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = COLORS.mint;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    for (let i = 0; i < 40; i++) {
      const x = (i / 39) * w;
      const y = h * 0.35 + Math.sin(t * 2 + i * 0.25) * h * 0.08;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  },

  vision(ctx, w, h, t) {
    ctx.fillStyle = COLORS.deep;
    ctx.fillRect(0, 0, w, h);
    // fake camera frames
    for (let i = 0; i < 5; i++) {
      const x = w * (0.12 + i * 0.16);
      const y = h * (0.25 + Math.sin(t + i) * 0.05);
      ctx.strokeStyle = COLORS.g3;
      ctx.strokeRect(x, y, w * 0.12, h * 0.22);
      if (Math.sin(t * 3 + i) > 0.2) {
        ctx.strokeStyle = COLORS.emerald;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 8, w * 0.08, h * 0.1);
        ctx.lineWidth = 1;
      }
    }
    const scan = ((t * 80) % h);
    ctx.fillStyle = "rgba(52,211,153,0.15)";
    ctx.fillRect(0, scan, w, 3);
  },

  docs(ctx, w, h, t) {
    ctx.fillStyle = COLORS.bg2;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const y = h * 0.15 + i * h * 0.09;
      const open = Math.max(0, Math.sin(t * 1.5 - i * 0.35));
      ctx.fillStyle = COLORS.paper;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(w * 0.12, y, w * (0.35 + open * 0.35), h * 0.045);
      ctx.fillStyle = COLORS.mint;
      ctx.globalAlpha = 0.5 + open * 0.5;
      ctx.fillRect(w * 0.55, y, w * 0.28 * open, h * 0.045);
    }
    ctx.globalAlpha = 1;
  },

  agent(ctx, w, h, t) {
    ctx.fillStyle = COLORS.bg1;
    ctx.fillRect(0, 0, w, h);
    const nodes = [
      [0.2, 0.3], [0.5, 0.2], [0.75, 0.35], [0.35, 0.65], [0.65, 0.7],
    ];
    ctx.strokeStyle = COLORS.mint;
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < nodes.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(nodes[i][0] * w, nodes[i][1] * h);
      ctx.lineTo(nodes[i + 1][0] * w, nodes[i + 1][1] * h);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    nodes.forEach(([nx, ny], i) => {
      const pulse = 0.6 + 0.4 * Math.sin(t * 3 + i);
      ctx.fillStyle = i === Math.floor(t * 2) % nodes.length ? COLORS.emerald : COLORS.g2;
      ctx.beginPath();
      ctx.arc(nx * w, ny * h, 8 * pulse, 0, Math.PI * 2);
      ctx.fill();
    });
  },

  fleet(ctx, w, h, t) {
    ctx.fillStyle = COLORS.deep;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(143,211,176,0.2)";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (i / 5) * h);
      ctx.lineTo(w, (i / 5) * h);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const x = ((t * 0.15 + i * 0.22) % 1.2) * w - w * 0.1;
      const y = h * (0.25 + (i % 3) * 0.2);
      ctx.fillStyle = COLORS.g3;
      ctx.fillRect(x, y, w * 0.12, h * 0.06);
      ctx.fillStyle = COLORS.emerald;
      ctx.fillRect(x + w * 0.09, y + 2, w * 0.02, h * 0.02);
    }
  },

  factory(ctx, w, h, t) {
    ctx.fillStyle = COLORS.bg1;
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.55;
    ctx.strokeStyle = COLORS.mint;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = h * (0.12 + i * 0.1);
      ctx.beginPath();
      ctx.arc(cx, cy, r, t + i, t + i + Math.PI * 1.2);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    ctx.fillStyle = COLORS.emerald;
    ctx.globalAlpha = 0.7;
    for (let i = 0; i < 12; i++) {
      const a = t * 2 + (i / 12) * Math.PI * 2;
      ctx.fillRect(cx + Math.cos(a) * h * 0.28 - 2, cy + Math.sin(a) * h * 0.18 - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
  },

  dairy(ctx, w, h, t) {
    ctx.fillStyle = "#0a1f18";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = COLORS.paper;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.55, w * 0.22, h * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = COLORS.mint;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5 + Math.sin(t) * 4, w * 0.12, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = COLORS.emerald;
    ctx.strokeRect(w * 0.18, h * 0.2, w * 0.64, h * 0.58);
  },

  pasta(ctx, w, h, t) {
    ctx.fillStyle = COLORS.bg2;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) {
      const x = ((i * 0.1 + t * 0.05) % 1) * w;
      ctx.strokeStyle = i % 2 ? COLORS.mint : COLORS.g3;
      ctx.beginPath();
      ctx.moveTo(x, h * 0.2);
      ctx.bezierCurveTo(x + 20, h * 0.4, x - 20, h * 0.6, x, h * 0.8);
      ctx.stroke();
    }
  },
};

export function initVignettes() {
  const cards = [...document.querySelectorAll(".work-card[data-vignette]")];
  const items = cards.map((card) => {
    const canvas = card.querySelector("canvas.vignette");
    const kind = card.dataset.vignette;
    return { card, canvas, kind, draw: drawers[kind] || drawers.data };
  }).filter((x) => x.canvas);

  // tilt / parallax
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHover) {
    items.forEach(({ card }) => {
      const media = card.querySelector(".work-media");
      if (!media) return;
      card.addEventListener("pointermove", (e) => {
        const r = media.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        media.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg) scale(1.02)`;
      });
      card.addEventListener("pointerleave", () => {
        media.style.transform = "";
      });
    });
  }

  let t0 = performance.now();
  const tick = (now) => {
    const t = (now - t0) / 1000;
    for (const item of items) {
      const { ctx, w, h } = prep(item.canvas);
      item.draw(ctx, w, h, t);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
