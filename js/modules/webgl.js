/** Fixed full-screen Three.js stage: hero physics pile + mouse interaction. */

import * as THREE from "../../vendor/three/three.module.js";

const PALETTE = [
  0x0f3529, 0x1b4d3e, 0x2d6b55, 0x3e8a6c, 0xf4f8f6, 0x050e0b, 0x8fd3b0,
];

function createDocMesh(mat) {
  const g = new THREE.BoxGeometry(0.22, 0.28, 0.02);
  return new THREE.Mesh(g, mat);
}
function createBoxMesh(mat) {
  const g = new THREE.BoxGeometry(0.2, 0.16, 0.16);
  return new THREE.Mesh(g, mat);
}
function createLensMesh(mat) {
  const g = new THREE.CylinderGeometry(0.08, 0.1, 0.06, 16);
  const m = new THREE.Mesh(g, mat);
  m.rotation.x = Math.PI / 2;
  return m;
}
function createGearMesh(mat) {
  const g = new THREE.TorusGeometry(0.09, 0.03, 8, 12);
  return new THREE.Mesh(g, mat);
}
function createJackMesh(mat) {
  const group = new THREE.Group();
  const arm = new THREE.BoxGeometry(0.28, 0.06, 0.06);
  const a = new THREE.Mesh(arm, mat);
  const b = new THREE.Mesh(arm, mat);
  b.rotation.z = Math.PI / 2;
  const c = new THREE.Mesh(arm, mat);
  c.rotation.y = Math.PI / 2;
  group.add(a, b, c);
  return group;
}

export async function initWebGL({ canvas, reducedMotion = false } = {}) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    document.documentElement.classList.add("no-webgl");
    return null;
  }

  if (!renderer.capabilities.isWebGL2 && !renderer.getContext()) {
    document.documentElement.classList.add("no-webgl");
    return null;
  }

  const isMobile =
    window.innerWidth < 812 ||
    (() => {
      try {
        return window.matchMedia("(pointer: coarse)").matches;
      } catch {
        return false;
      }
    })();
  const dprCap = isMobile ? 1.25 : 1.5;
  const dpr = Math.min(dprCap, window.devicePixelRatio || 1);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    40,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 4.2);

  // Lights
  const amb = new THREE.AmbientLight(0xa8e6c8, 0.55);
  scene.add(amb);
  const key = new THREE.DirectionalLight(0xffffff, 1.35);
  key.position.set(2.5, 3.5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x34d399, 0.85);
  rim.position.set(-3, 1, -2);
  scene.add(rim);
  const fill = new THREE.PointLight(0x8fd3b0, 1.2, 8);
  fill.position.set(0, 0.4, 2);
  scene.add(fill);

  // Hero group — clipped conceptually to hero stage via camera framing
  const heroGroup = new THREE.Group();
  scene.add(heroGroup);

  const bodies = [];
  const count = window.innerWidth < 812 ? 22 : 42;
  const makers = [createDocMesh, createBoxMesh, createLensMesh, createGearMesh, createJackMesh];

  for (let i = 0; i < count; i++) {
    const color = PALETTE[i % PALETTE.length];
    const mat = new THREE.MeshStandardMaterial({
      color,
      metalness: color === 0xf4f8f6 ? 0.05 : 0.45,
      roughness: color === 0xf4f8f6 ? 0.55 : 0.28,
    });
    const mesh = makers[i % makers.length](mat);
    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * 2.2,
      (Math.random() - 0.5) * 1.4,
      (Math.random() - 0.5) * 1.2
    );
    mesh.position.copy(pos);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    heroGroup.add(mesh);
    bodies.push({
      mesh,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.2
      ),
      spin: new THREE.Vector3(
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8
      ),
    });
  }

  // Soft floor shadow plane
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 48),
    new THREE.MeshBasicMaterial({
      color: 0x050e0b,
      transparent: true,
      opacity: 0.55,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.05;
  heroGroup.add(floor);

  const mouse = new THREE.Vector2(0, 0);
  const mouseWorld = new THREE.Vector3(0, 0, 0);
  let pointerActive = false;

  const onMove = (e) => {
    const x = e.clientX ?? e.touches?.[0]?.clientX;
    const y = e.clientY ?? e.touches?.[0]?.clientY;
    if (x == null) return;
    mouse.x = (x / window.innerWidth) * 2 - 1;
    mouse.y = -(y / window.innerHeight) * 2 + 1;
    pointerActive = true;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const ambient = document.getElementById("ambient-dot");

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const mobile =
      w < 812 ||
      (() => {
        try {
          return window.matchMedia("(pointer: coarse)").matches;
        } catch {
          return false;
        }
      })();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(mobile ? 1.25 : 1.5, devicePixelRatio || 1));
    renderer.setSize(w, h, false);
  };
  window.addEventListener("resize", resize);

  // Map hero stage DOM rect → scale hero group visibility / camera framing
  let heroVisible = 1;
  let scrollProgress = 0;

  let heroRect = { x: 0, y: 0, w: 0, h: 0, valid: false };

  const updateHeroLayout = () => {
    const stage = document.getElementById("hero-stage");
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const dpr = renderer.getPixelRatio();

    heroRect = {
      x: Math.floor(r.left * dpr),
      y: Math.floor((vh - r.bottom) * dpr),
      w: Math.floor(r.width * dpr),
      h: Math.floor(r.height * dpr),
      valid: r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < vh,
    };

    // Fade/scale as we scroll past hero
    const centerY = r.top + r.height * 0.5;
    heroVisible = THREE.MathUtils.clamp(
      1 - Math.abs(centerY - vh * 0.55) / (vh * 0.9),
      0,
      1
    );
    heroGroup.visible = heroVisible > 0.05 && heroRect.valid;
    heroGroup.scale.setScalar(0.95 + heroVisible * 0.15);

    // Keep pile framed inside the stage window
    const expand = THREE.MathUtils.clamp(-r.top / (vh * 0.8), 0, 1);
    camera.position.z = 3.6 - expand * 0.45;
    camera.position.x = ((r.left + r.width / 2) / vw - 0.5) * -0.15;
    camera.position.y = ((r.top + r.height / 2) / vh - 0.5) * 0.35;
    heroGroup.position.set(0, 0, 0);
  };

  const bounce = 0.8;
  const attract = 0.35;
  const mouseForce = 0.12;
  const mouseRadius = 0.55;

  const stepPhysics = (dt) => {
    if (reducedMotion) return;
    mouseWorld.set(mouse.x * 1.8, mouse.y * 1.1, 0);

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      // pull to center
      b.vel.x += -b.mesh.position.x * attract * dt;
      b.vel.y += -b.mesh.position.y * attract * dt;
      b.vel.z += -b.mesh.position.z * attract * dt * 0.6;

      if (pointerActive && heroVisible > 0.4) {
        const d = b.mesh.position.distanceTo(mouseWorld);
        if (d < mouseRadius && d > 0.001) {
          const f = ((mouseRadius - d) / mouseRadius) * mouseForce;
          b.vel.add(
            b.mesh.position.clone().sub(mouseWorld).normalize().multiplyScalar(f)
          );
          if (ambient) ambient.classList.add("is-active");
        }
      }

      b.vel.multiplyScalar(Math.exp(-1.6 * dt));
      b.mesh.position.addScaledVector(b.vel, dt * 60 * 0.016);

      // soft bounds
      ["x", "y", "z"].forEach((axis) => {
        const lim = axis === "z" ? 1.1 : axis === "x" ? 1.6 : 1.0;
        if (b.mesh.position[axis] > lim) {
          b.mesh.position[axis] = lim;
          b.vel[axis] *= -bounce;
        } else if (b.mesh.position[axis] < -lim) {
          b.mesh.position[axis] = -lim;
          b.vel[axis] *= -bounce;
        }
      });

      b.mesh.rotation.x += b.spin.x * dt;
      b.mesh.rotation.y += b.spin.y * dt;
    }

    // naive collisions
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i];
        const b = bodies[j];
        const delta = a.mesh.position.clone().sub(b.mesh.position);
        const dist = delta.length();
        const min = 0.28;
        if (dist < min && dist > 0.0001) {
          const n = delta.multiplyScalar(1 / dist);
          const overlap = (min - dist) * 0.5;
          a.mesh.position.addScaledVector(n, overlap);
          b.mesh.position.addScaledVector(n, -overlap);
          const rv = a.vel.clone().sub(b.vel);
          const vn = rv.dot(n);
          if (vn < 0) {
            a.vel.addScaledVector(n, -vn * bounce * 0.5);
            b.vel.addScaledVector(n, vn * bounce * 0.5);
          }
        }
      }
    }

    if (ambient && (!pointerActive || Math.random() > 0.98)) {
      ambient.classList.remove("is-active");
    }
  };

  // Tunnel particles on dark finale (simple, in same scene when scrolled far)
  const tunnelGroup = new THREE.Group();
  tunnelGroup.visible = false;
  scene.add(tunnelGroup);
  const tunnelMats = new THREE.PointsMaterial({
    color: 0x34d399,
    size: 0.035,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  const tunnelCount = 400;
  const tunnelPos = new Float32Array(tunnelCount * 3);
  for (let i = 0; i < tunnelCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.4 + Math.random() * 1.6;
    tunnelPos[i * 3] = Math.cos(a) * r;
    tunnelPos[i * 3 + 1] = Math.sin(a) * r;
    tunnelPos[i * 3 + 2] = -Math.random() * 12;
  }
  const tunnelGeo = new THREE.BufferGeometry();
  tunnelGeo.setAttribute("position", new THREE.BufferAttribute(tunnelPos, 3));
  const tunnelPts = new THREE.Points(tunnelGeo, tunnelMats);
  tunnelGroup.add(tunnelPts);

  let last = performance.now();

  const render = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateHeroLayout();
    stepPhysics(dt);

    // tunnel
    const tunnelSec = document.getElementById("tunnel");
    if (tunnelSec) {
      const r = tunnelSec.getBoundingClientRect();
      const inTunnel = r.top < window.innerHeight * 0.7 && r.bottom > window.innerHeight * 0.3;
      tunnelGroup.visible = inTunnel;
      heroGroup.visible = heroGroup.visible && !inTunnel;
      if (inTunnel) {
        const prog = THREE.MathUtils.clamp(
          1 - r.top / window.innerHeight,
          0,
          1
        );
        const arr = tunnelGeo.attributes.position.array;
        for (let i = 0; i < tunnelCount; i++) {
          arr[i * 3 + 2] += (0.8 + prog * 2.5) * dt;
          if (arr[i * 3 + 2] > 2) arr[i * 3 + 2] = -12;
        }
        tunnelGeo.attributes.position.needsUpdate = true;
        camera.position.z = 4.2 - prog * 1.5;
      }
    }

    // Clip hero pile to the rounded stage rect (tunnel uses full canvas)
    const tunnelOn = tunnelGroup.visible;
    if (!tunnelOn && heroRect.valid && heroGroup.visible) {
      renderer.setScissorTest(true);
      renderer.setScissor(heroRect.x, heroRect.y, heroRect.w, heroRect.h);
      renderer.setViewport(heroRect.x, heroRect.y, heroRect.w, heroRect.h);
      // Match aspect to scissor so objects aren't stretched
      camera.aspect = heroRect.w / Math.max(1, heroRect.h);
      camera.updateProjectionMatrix();
    } else {
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, window.innerWidth * renderer.getPixelRatio(), window.innerHeight * renderer.getPixelRatio());
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    }

    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);

  return {
    setScrollProgress(p) {
      scrollProgress = p;
    },
    renderer,
    scene,
  };
}
