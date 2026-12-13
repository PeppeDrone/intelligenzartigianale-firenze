/** Small looping Canvas2D vignettes for solution/client cards. */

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

// All four drawings share a 600 × 300 coordinate system.
const copper = "#E69462", mint = "#8FD3B0", paper = "#F5F2EA";
function path(ctx, points, color = mint, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
}
function circle(ctx, x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
const drawers = {
  vision(ctx, t) {
    ctx.fillStyle = "#32594d";
    ctx.fillRect(85, 208, 430, 32);
    for (let i = 0; i < 13; i++) circle(ctx, 102+i*33, 224, 10, "#0b2018");
    ctx.fillStyle = paper;
    ctx.fillRect(264, 40, 72, 39);
    ctx.fillStyle = "#4b7867";
    ctx.fillRect(275, 79, 50, 25);
    ctx.fillStyle = copper;
    ctx.fillRect(275, 92, 50, 4);
    circle(ctx, 323, 52, 4, "#19805b");
    ctx.fillStyle = "#34d39923";
    ctx.beginPath();
    ctx.moveTo(278,104); ctx.lineTo(322,104); ctx.lineTo(365,208); ctx.lineTo(235,208);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const x = 70 + (i*125 + t*70) % 500;
      ctx.globalAlpha = Math.min(1, (x-70)/60,(570-x)/60);
      ctx.fillStyle = mint;
      ctx.fillRect(x-31,153,62,54);
      ctx.fillStyle = "#285047";
      ctx.fillRect(x-29,155,58,50);
      if (i===1) path(ctx,[[x-12,154],[x,166],[x-8,174],[x+5,186]],copper,4);
      if (Math.abs(x-300)<49) {
        ctx.strokeStyle = i===1 ? copper : "#34D399";
        ctx.lineWidth = 3;
        ctx.strokeRect(x-40,142,80,74);
      }
    }
    ctx.globalAlpha = 1;
    path(ctx,[[300,104],[300,207]],"#34d399",2);
  },
  data(ctx, t) {
    for (let i=0; i<5; i++) path(ctx, [[64,57+i*46],[536,57+i*46]],"#275043",1);
    const history = [[64,215],[106,168],[148,195],[190,140],[232,159],[274,123]];
    path(ctx, history, paper, 4);
    for (const [direction, color] of [[1,mint],[-1,copper]]) {
      const forecast = [[274,123],[320,149],[365,127-direction*17],[415,131-direction*36],[465,142-direction*46],[530,131-direction*(73+10*Math.sin(t))]];
      ctx.setLineDash([6,5]);
      path(ctx,forecast,color,3);
      ctx.setLineDash([]);
      circle(ctx,...forecast.at(-1),7,color);
    }
    circle(ctx,274,123,7,paper);
  },
  docs(ctx, t) {
    for(const x of [126,319]) {
      ctx.fillStyle=paper;
      ctx.fillRect(x,43,155,214);
      ctx.fillStyle="#295346";
      ctx.fillRect(x+17,62,60,10);
      for(let j=0;j<7;j++){
        const y=100+19*j;
        ctx.fillStyle=j===4 ? "#b86234":"#97b6a8";
        ctx.fillRect(x+17,y,58,6);
        ctx.fillRect(x+99,y,j===4 && x===126?19:36,6);
      }
    }
    const y=166 - Math.max(0, Math.cos(t*2))*76;
    ctx.strokeStyle=y>165?copper:"#34D399";
    ctx.lineWidth=3;
    ctx.strokeRect(111,y,378,25);
  },
  fleet(ctx, t) {
    const route=[[72,210],[148,210],[148,113],[262,113],[262,203],[419,203],[419,83],[525,83]];
    path(ctx,[[70,70],[350,70],[350,240]],"#32574a");
    path(ctx,[[85,155],[487,155],[487,255]],"#32574a");
    path(ctx,route,mint,4);
    circle(ctx,72,210,10,paper);
    circle(ctx,525,83,10,copper);
    const segment=(t*.9)%7, i=Math.floor(segment), f=segment-i;
    const [x,y]=route[i], [u,v]=route[i+1];
    ctx.translate(x+(u-x)*f,y+(v-y)*f);
    ctx.rotate(Math.atan2(v-y,u-x));
    ctx.fillStyle=paper;
    ctx.fillRect(-21,-11,28,22);
    ctx.fillStyle=copper;
    ctx.fillRect(10,-10,12,20);
  },
  dairy(ctx, w, h, t) {
    ctx.fillStyle = "#0a1f18";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = paper;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.55, w * 0.22, h * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = mint;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5 + Math.sin(t) * 4, w * 0.12, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#34D399";
    ctx.strokeRect(w * 0.18, h * 0.2, w * 0.64, h * 0.58);
  },

  pasta(ctx, w, h, t) {
    ctx.fillStyle = "#0F3529";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) {
      const x = ((i * 0.1 + t * 0.05) % 1) * w;
      ctx.strokeStyle = i % 2 ? mint : "#3E8A6C";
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
      const bounds = item.canvas.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight) continue;
      if (item.card.closest("#soluzioni")) {
        ctx.save();
        ctx.scale(w / 600, h / 300);
        ctx.fillStyle = "#0b251d";
        ctx.fillRect(0, 0, 600, 300);
        item.draw(ctx, t);
        ctx.restore();
      } else {
        item.draw(ctx, w, h, t);
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
