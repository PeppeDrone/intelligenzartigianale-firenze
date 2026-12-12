/** Scroll-driven business-process transformation (Canvas2D in process frame). */

const COPY = [
  {
    title: "Dal caos della giornata",
    desc: "Documenti, pacchi, immagini dalla linea e ordini entrano disordinati — il lavoro quotidiano, così com’è.",
  },
  {
    title: "Visione AI",
    desc: "Le immagini vengono analizzate in tempo reale: difetti segnalati, pezzi contati, qualità sotto controllo.",
  },
  {
    title: "Documenti in riga",
    desc: "I fogli si aprono in campi strutturati e alimentano il gestionale senza ricopiatura manuale.",
  },
  {
    title: "Workflow e agenti",
    desc: "Messaggi e pratiche trovano la coda giusta: il flusso si organizza da solo, con regole chiare.",
  },
  {
    title: "Revisione umana",
    desc: "Le eccezioni restano in evidenza: una persona approva, corregge e mantiene il controllo.",
  },
  {
    title: "Eccolo risolto.",
    desc: "Dati strutturati, indicatori operativi in tempo reale e decisioni dove servono.",
  },
];

export function initProcess(scroll) {
  const canvas = document.getElementById("process-canvas");
  const labels = [...document.querySelectorAll("#process-labels span")];
  const title = document.getElementById("process-title");
  const desc = document.getElementById("process-desc");
  const section = document.getElementById("processo");
  if (!canvas || !section) return;

  const ctx = canvas.getContext("2d");
  const particles = Array.from({ length: 48 }, (_, i) => ({
    id: i,
    kind: i % 4,
    offset: i / 48,
    yJitter: (Math.random() - 0.5) * 0.35,
  }));

  const resize = () => {
    const narrow = window.innerWidth < 812;
    const dpr = Math.min(narrow ? 1.25 : 1.5, devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.max(2, Math.floor(r.width * dpr));
    canvas.height = Math.max(2, Math.floor(r.height * dpr));
  };
  resize();
  window.addEventListener("resize", resize);

  let step = 0;
  let smooth = 0;
  let time = 0;

  const pathX = (p, w) => {
    // left scatter → funnel → gates → output
    return w * (0.06 + p * 0.88);
  };

  const draw = (dt) => {
    time += dt;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // background
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#050E0B");
    g.addColorStop(0.5, "#071A14");
    g.addColorStop(1, "#0F3529");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // dither-ish noise for banding avoidance
    ctx.fillStyle = "rgba(143,211,176,0.03)";
    for (let i = 0; i < 80; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
    }

    const s = Math.max(0.55, Math.min(1, w / 900));
    const gates = [
      { x: 0.3, label: w < 520 ? "VISIONE" : "VISIONE AI" },
      { x: 0.48, label: "DOCUMENTI" },
      { x: 0.66, label: "WORKFLOW" },
      { x: 0.8, label: w < 520 ? "REVIEW" : "REVISIONE" },
    ];

    gates.forEach((gate, i) => {
      const active = smooth > i * 0.18 + 0.12;
      const gx = gate.x * w;
      const gateW = 20 * s;
      ctx.strokeStyle = active ? "#34D399" : "rgba(143,211,176,0.25)";
      ctx.lineWidth = (active ? 3 : 1) * s;
      ctx.strokeRect(gx - gateW / 2, h * 0.18, gateW, h * 0.64);
      if (active) {
        ctx.fillStyle = "rgba(52,211,153,0.08)";
        ctx.fillRect(gx - gateW / 2, h * 0.18, gateW, h * 0.64);
      }
      ctx.fillStyle = active ? "#8FD3B0" : "rgba(244,248,246,0.35)";
      ctx.font = `${Math.max(9, h * 0.022 * s)}px "IBM Plex Mono", monospace`;
      ctx.save();
      ctx.translate(gx, h * 0.14);
      ctx.textAlign = "center";
      ctx.fillText(gate.label, 0, 0);
      ctx.restore();
    });

    // human review ring
    if (smooth > 0.72) {
      ctx.strokeStyle = "#34D399";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0.8 * w, h * 0.5, h * 0.16, 0, Math.PI * 2);
      ctx.stroke();
    }

    // output grid
    const outAlpha = Math.max(0, (smooth - 0.82) / 0.18);
    if (outAlpha > 0) {
      ctx.globalAlpha = outAlpha;
      ctx.strokeStyle = "#8FD3B0";
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 4; c++) {
          const x = w * 0.86 + c * (w * 0.028);
          const y = h * 0.3 + r * (h * 0.08);
          ctx.strokeRect(x, y, w * 0.022, h * 0.055);
          const n = Math.floor((time * 12 + r * 7 + c * 3) % 100);
          ctx.fillStyle = "#F4F8F6";
          ctx.font = `${Math.max(9, h * 0.018)}px "IBM Plex Mono", monospace`;
          ctx.fillText(String(n).padStart(2, "0"), x + 2, y + h * 0.04);
        }
      }
      ctx.globalAlpha = 1;
    }

    // particles along path
    particles.forEach((p) => {
      let local = (p.offset + smooth * 0.85) % 1;
      // hold a bit at start when smooth low
      if (smooth < 0.05) local = p.offset * 0.25;

      const x = pathX(local, w);
      const y = h * (0.5 + p.yJitter * (1 - Math.min(1, local * 1.4)));

      // stage coloring
      let color = "#F4F8F6";
      if (local > 0.28) color = "#8FD3B0";
      if (local > 0.48) color = "#34D399";
      if (local > 0.66) color = "#3E8A6C";
      if (local > 0.8 && p.id % 5 === 0) color = "#F4F8F6"; // exception highlight

      ctx.fillStyle = color;
      ctx.globalAlpha = 0.85;
      if (p.kind === 0) {
        // document
        ctx.fillRect(x - 12 * s, y - 16 * s, 24 * s, 30 * s);
        ctx.fillStyle = "#071A14";
        ctx.fillRect(x - 8 * s, y - 10 * s, 16 * s, 3 * s);
        ctx.fillRect(x - 8 * s, y - 4 * s, 12 * s, 3 * s);
      } else if (p.kind === 1) {
        // parcel
        ctx.fillRect(x - 14 * s, y - 12 * s, 28 * s, 24 * s);
        ctx.strokeStyle = "#050E0B";
        ctx.strokeRect(x - 14 * s, y - 12 * s, 28 * s, 24 * s);
      } else if (p.kind === 2) {
        // camera frame
        ctx.strokeStyle = color;
        ctx.lineWidth = 2 * s;
        ctx.strokeRect(x - 16 * s, y - 12 * s, 32 * s, 24 * s);
        if (local > 0.28 && local < 0.48) {
          ctx.strokeStyle = "#34D399";
          ctx.strokeRect(x - 8 * s, y - 6 * s, 16 * s, 12 * s);
        }
      } else {
        // gear / node
        ctx.beginPath();
        ctx.arc(x, y, 9 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // scan line in vision gate
    if (smooth > 0.15 && smooth < 0.45) {
      const gy = h * 0.2 + ((time * 120) % (h * 0.6));
      ctx.fillStyle = "rgba(52,211,153,0.2)";
      ctx.fillRect(w * 0.3 - 40, gy, 80, 2);
    }
  };

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // progress from sticky section scroll
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - window.innerHeight;
    const scrolled = Math.min(Math.max(-r.top, 0), Math.max(total, 1));
    const target = scrolled / Math.max(total, 1);
    smooth += (target - smooth) * (1 - Math.exp(-8 * dt));

    const newStep = Math.min(5, Math.floor(smooth * 5.99));
    if (newStep !== step) {
      step = newStep;
      labels.forEach((el, i) => el.classList.toggle("is-active", i === step));
      if (title) title.textContent = COPY[step].title;
      if (desc) desc.textContent = COPY[step].desc;
    }

    draw(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  void scroll;
}
