/** Exploded view of a machine-vision module. The optical axis is local Y. */
import * as T from "../../vendor/three/three.module.js";

function circuitTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 768;
  const g = c.getContext("2d");
  g.fillStyle = "#7A3B26";
  g.fillRect(0, 0, c.width, c.height);
  g.translate(512, 384);
  for (let side = 0; side < 4; side++) {
    g.rotate(Math.PI / 2);
    for (let i = -10; i <= 10; i++) {
      const x = i * 14;
      const end = (side % 2 ? 427 : 318) - (i % 3) * 13;
      g.strokeStyle = i % 4 ? "#E2B04A" : "#7A3B26";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, 90);
      g.lineTo(x, 156);
      g.lineTo(x * 1.65, 156 + Math.abs(x * .65));
      g.lineTo(x * 1.65, end);
      g.stroke();
      g.fillStyle = "#E2B04A";
      g.fillRect(x * 1.65 - 4, end - 4, 8, 8);
      g.fillRect(x - 4, 115, 8, 24);
    }
  }
  g.fillStyle = "#EDEDED";
  g.font = "bold 28px monospace";
  g.fillText("IA  /  01", -359, 346);
  g.strokeStyle = "#E2B04A";
  g.strokeRect(-488, -360, 976, 720);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function buildModule(scene) {
  const material = (color, shine = 35, specular = 0x777777) =>
    new T.MeshPhongMaterial({ color, shininess: shine, specular });
  const graphite = material(0x2a2a2a), black = material(0x111111);
  const alloy = material(0x9a948c, 65), ivory = material(0xededed, 55);
  const copper = material(0x7a3b26, 36, 0xe2b04a), gold = material(0xe2b04a);
  const board = material(0x7a3b26), rubber = material(0x111111, 4, 0x090909);
  const light = new T.MeshBasicMaterial({ color: 0xe2b04a });
  const base = new T.Group(), pcb = new T.Group(), lid = new T.Group(), lens = new T.Group();
  scene.add(base, pcb, lid, lens);
  function put(parent, geo, mat, x, y, z) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const cube = new T.BoxGeometry();
  function box(group, mat, w, h, d, x, y, z) {
    const mesh = put(group, cube, mat, x, y, z);
    mesh.scale.set(w, h, d);
    return mesh;
  }
  const round = new T.CylinderGeometry(1, 1, 1, 64);
  function disk(group, mat, r, h, y, x = 0, z = 0) {
    const mesh = put(group, round, mat, x, y, z);
    mesh.scale.set(r, h, r);
    return mesh;
  }
  function plate(group, mat, width, height, depth, y) {
    const w = width / 2, d = depth / 2, r = .14;
    const profile = new T.Shape();
    profile.moveTo(-w + r, -d);
    profile.lineTo(w - r, -d);
    profile.quadraticCurveTo(w, -d, w, -d + r);
    profile.lineTo(w, d - r);
    profile.quadraticCurveTo(w, d, w - r, d);
    profile.lineTo(-w + r, d);
    profile.quadraticCurveTo(-w, d, -w, d - r);
    profile.lineTo(-w, -d + r);
    profile.quadraticCurveTo(-w, -d, -w + r, -d);
    const geo = new T.ExtrudeGeometry(profile, {
      depth: height, bevelThickness: .018, bevelSize: .018, bevelSegments: 3,
    });
    geo.rotateX(-Math.PI / 2);
    put(group, geo, mat, 0, y, 0);
  }

  // Machined base, cooling fins, front-panel ports and status lights.
  plate(base, graphite, 3.2, .4, 2.44, 0);
  plate(base, alloy, 3.22, .06, 2.46, .42);
  plate(base, black, 2.96, .05, 2.17, .49);
  for (let i = -8; i <= 8; i++) {
    box(base, alloy, .078, .22, 1.98, i * .145, -.12, 0);
    box(base, black, .032, .23, .065, 1.61, .2, i * .12);
  }
  for (const x of [-.98, -.28]) {
    box(base, alloy, .55, .28, .12, x, .2, 1.22);
    box(base, rubber, .49, .22, .02, x, .2, 1.29);
    for (let j = -3; j <= 3; j++) box(base, gold, .025, .04, .02, x + .055*j, .13, 1.305);
  }
  for (let i = 0; i < 4; i++) box(base, i === 3 ? copper : light, .075, .05, .02, .72+i*.14, .2, 1.25);

  // The lens, image sensor and board share a common registration axis.
  plate(pcb, board, 3.06, .07, 2.32, 0);
  const traces = new T.MeshBasicMaterial({ map: circuitTexture() });
  put(pcb, new T.PlaneGeometry(2.94, 2.2), traces, 0, .09, 0).rotation.x = -Math.PI / 2;
  box(pcb, black, .98, .09, .88, 0, .145, 0);
  box(pcb, gold, .77, .05, .68, 0, .2, 0);
  box(pcb, material(0x233666, 90), .69, .03, .6, 0, .24, 0);
  for (const x of [-1.03, 1.03]) {
    for (const z of [-.5, 0, .5]) {
      box(pcb, graphite, .49, .09, .33, x, .15, z);
      for (let i = -3; i <= 3; i++) {
        box(pcb, gold, .028, .04, .405, x + i * .061, .12, z);
      }
    }
  }
  for (let i = -5; i <= 5; i++) {
    box(pcb, ivory, .08, .05, .13, i * .11, .13, -.83);
    box(pcb, graphite, .08, .05, .13, i * .11, .13, .83);
  }
  plate(lid, graphite, 3.17, .29, 2.43, 0);
  plate(lid, copper, 3.19, .035, 2.45, .29);
  plate(lid, ivory, 3.21, .14, 2.47, .35);
  for (const x of [-1.32, 1.32]) {
    for (const z of [-.93, .93]) {
      disk(base, copper, .095, .23, .59, x, z);
      disk(pcb, gold, .117, .02, .102, x, z);
      disk(pcb, rubber, .059, .023, .11, x, z);
      disk(lid, graphite, .099, .03, .515, x, z);
      disk(lid, alloy, .07, .023, .534, x, z);
      box(lid, black, .1, .01, .02, x, .548, z).rotation.y = .6;
    }
  }
  for (let i = -4; i <= 4; i++) {
    box(lid, graphite, .24, .012, .038, 1.24, .51, i * .12);
  }
  // Inlaid maker's mark.
  for (const [x,z,w,d,mat] of [[0,0,.18,.18,board],[.21,0,.18,.08,copper],[0,.21,.08,.18,graphite],[.21,.21,.18,.18,graphite]]) {
    box(lid, mat, w, .012, d, -1.32+x, .51, -.11+z);
  }
  disk(lid, black, .94, .08, .55);
  disk(lid, alloy, .84, .07, .625);
  disk(lid, rubber, .74, .075, .63);
  disk(lid, light, .42, .015, .67);
  disk(lid, black, .39, .02, .68);

  // Knurled focus barrel, copper retaining ring and coated front glass.
  disk(lens, graphite, .74, .18, .09);
  disk(lens, copper, .79, .09, .21);
  disk(lens, black, .77, .44, .47);
  for (let j = 0; j < 72; j++) {
    const a = j * Math.PI / 36;
    box(lens, graphite, .034, .34, .05, .775*Math.sin(a), .47, .775*Math.cos(a)).rotation.y = a;
  }
  disk(lens, alloy, .785, .024, .698);
  disk(lens, graphite, .8, .14, .78);
  disk(lens, copper, .73, .024, .855);
  disk(lens, rubber, .704, .04, .875);
  disk(lens, graphite, .615, .024, .902);
  disk(lens, black, .57, .025, .916);
  const glass = put(lens, new T.SphereGeometry(.505, 48, 24),
    material(0x1a1512, 15, 0xe2b04a), 0, .921, 0);
  glass.scale.y = .22;
  const rim = new T.TorusGeometry(.512, .009, 8, 64);
  put(lens, rim, light, 0, .93, 0).rotation.x = Math.PI / 2;
  const glint = new T.TorusGeometry(.392, .021, 8, 32, 1.4);
  put(lens, glint, ivory, 0, 1, 0).rotation.x = -Math.PI / 2;

  return (open) => {
    // Rest offsets seat the stack. The open terms are the explosion,
    // and they are sized so open = 1 matches the original spread.
    base.position.y = -1.32 - open * 1.13;
    pcb.position.y = base.position.y + .36 + open * 1.16;
    lid.position.y = pcb.position.y + .08 + open * 1.23;
    lens.position.y = lid.position.y + .34 + open * .95;
  };
}

const REST_YAW = 0.63;
const REST_PITCH = 0.52;

export function initWebGL({ canvas, reducedMotion, scroll }) {
  const stage = canvas.parentElement;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, .1, 40);
  scene.add(new T.HemisphereLight(0xfff9ea, 0x3a1e14, 1.6));
  function light(color, power, x, y, z) {
    const source = new T.DirectionalLight(color, power);
    source.position.set(x, y, z);
    scene.add(source);
  }
  light(0xfff6e5, 2.1, -3, 5, 3);
  light(0xe2b04a, 2.2, 2, 2, -3);
  light(0x7a3b26, 1.05, 3, 1, 2);
  const pose = buildModule(scene);
  let open = 1, yaw = REST_YAW, pitch = REST_PITCH;
  let targetYaw = yaw, targetPitch = pitch;
  let scrollClose = 0, pointerPull = 0;
  let frame = 0, last = 0;
  const clamp = T.MathUtils.clamp;
  function goalOpen() {
    // Scroll through the hero seats the stack. The pointer pulls the
    // remaining gap shut, and both reverse as soon as the input does.
    return (1 - scrollClose) * (1 - pointerPull);
  }
  function draw(now) {
    frame = 0;
    const k = reducedMotion ? 1 : 1 - Math.exp(-Math.min((now - last) / 1000, .06) * 8);
    last = now;
    const goal = goalOpen();
    open += (goal - open) * k;
    yaw += (targetYaw - yaw) * k;
    pitch += (targetPitch - pitch) * k;
    camera.position.set(10 * Math.sin(yaw), 10 * Math.tan(pitch), 10 * Math.cos(yaw));
    camera.position.y -= .3 * open;
    camera.lookAt(0, -.3 * open, 0);
    camera.zoom = 1 + .26 * (1 - open);
    camera.updateProjectionMatrix();
    pose(open);
    renderer.render(scene, camera);
    stage.classList.add("live");
    if (Math.abs(goal - open) + Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) > .001) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    const units = Math.max(4.85 / w, 6.35 / h) / 2;
    camera.right = w * units;
    camera.left = -camera.right;
    camera.top = h * units;
    camera.bottom = -camera.top;
    request();
  }
  new ResizeObserver(size).observe(stage);
  if (!reducedMotion) {
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const rect = stage.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2 || rect.bottom < 0 || rect.top > innerHeight) {
        pointerPull = 0;
        targetYaw = REST_YAW;
        targetPitch = REST_PITCH;
        request();
        return;
      }
      const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.5);
      const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.5);
      const dist = Math.hypot(nx, ny);
      pointerPull = clamp(1 - dist / 1.85, 0, 1);
      if (dist > 2.4) {
        targetYaw = REST_YAW;
        targetPitch = REST_PITCH;
      } else {
        targetYaw = REST_YAW + clamp(nx, -1.15, 1.15) * 0.48;
        targetPitch = REST_PITCH - clamp(ny, -1.15, 1.15) * 0.26;
      }
      request();
    }, { passive: true });
    window.addEventListener("pointerleave", () => {
      pointerPull = 0;
      targetYaw = REST_YAW;
      targetPitch = REST_PITCH;
      request();
    });
    scroll?.on((px) => {
      const rect = stage.getBoundingClientRect();
      const docTop = rect.top + px;
      // Close across a short stretch of the hero so the stack is still
      // on screen when it seats, including the taller mobile hero.
      const start = Math.max(0, docTop - innerHeight * 0.72);
      const room = Math.max(140, docTop - 72);
      const travel = Math.max(140, Math.min(innerHeight * 0.34, room));
      const next = clamp((px - start) / travel, 0, 1);
      if (next !== scrollClose) {
        scrollClose = next;
        request();
      }
    });
  }
}
