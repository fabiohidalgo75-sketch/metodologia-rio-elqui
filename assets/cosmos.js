/* Motor 3D compartido: escena espacial, cuerpos, órbitas, vectores, etiquetas y selección.
   Three.js se carga desde jsDelivr mediante el import map de cada página. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

export { THREE, CSS2DObject };
export const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- utilidades de color y texturas ---------- */
export function mix(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
}
function hash(x, y, s) { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s) { let t = 0, a = 0.5, f = 1; for (let i = 0; i < 5; i++) { t += a * vnoise(x * f, y * f, s); f *= 2; a *= 0.5; } return t; }

export function planetTexture(color, seed = 1, kind = "bandas") {
  const W = 512, H = 256, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d"), im = ctx.createImageData(W, H);
  const base = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = x / W * 8, ny = y / H * 4;
    let t;
    if (kind === "sol") t = 0.55 + 0.45 * fbm(nx * 1.6, ny * 1.6, seed);
    else if (kind === "luna") t = 0.62 + 0.38 * fbm(nx * 2.2, ny * 2.2, seed);
    else { const band = Math.sin(ny * 3.2 + fbm(nx, ny * 0.6, seed) * 3.4); t = 0.56 + 0.22 * band + 0.22 * fbm(nx * 2, ny * 2, seed + 3); }
    const k = (y * W + x) * 4;
    for (let c = 0; c < 3; c++) {
      const hi = kind === "sol" ? 255 : 242;
      im.data[k + c] = Math.max(0, Math.min(255, t < 0.6 ? base[c] * (0.35 + t) : base[c] + (hi - base[c]) * (t - 0.6) * 1.1));
    }
    im.data[k + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  return tx;
}
let _glow = null;
export function glowTexture() {
  if (_glow) return _glow;
  const cv = document.createElement("canvas"); cv.width = cv.height = 256;
  const ctx = cv.getContext("2d"), g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, "rgba(255,255,255,0.55)");
  g.addColorStop(0.45, "rgba(255,255,255,0.12)"); g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  _glow = new THREE.CanvasTexture(cv); return _glow;
}
export function glow(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size); return s;
}


/* ---------- espacio profundo: vía láctea, galaxias lejanas y constelaciones ---------- */
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function galaxyTexture(hue, arms, seed) {
  const S = 256, cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d"), R = rng(seed);
  const core = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.16);
  core.addColorStop(0, "rgba(255,246,228,0.95)"); core.addColorStop(1, "rgba(255,246,228,0)");
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 2600; i++) {
    const arm = i % arms, t = Math.pow(R(), 0.7), ang = t * 5.2 + (arm / arms) * Math.PI * 2 + (R() - 0.5) * 0.55;
    const rad = t * S * 0.46, x = S / 2 + Math.cos(ang) * rad, y = S / 2 + Math.sin(ang) * rad;
    const a = 0.05 + (1 - t) * 0.16, sz = 0.6 + R() * 1.5;
    ctx.fillStyle = `hsla(${hue + (R() - 0.5) * 40},70%,${72 + R() * 20}%,${a})`; ctx.beginPath(); ctx.arc(x, y, sz, 0, 7); ctx.fill();
  }
  ctx.fillStyle = core; ctx.fillRect(0, 0, S, S);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function deepSpace(scene) {
  const R = rng(20261214), group = new THREE.Group(); scene.add(group);
  const sph = (r, th, ph) => new THREE.Vector3(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
  // banda galáctica inclinada
  const tilt = new THREE.Euler(0.55, 0, 0.35), q = new THREE.Quaternion().setFromEuler(tilt);
  const NB = 9000, bp = new Float32Array(NB * 3), bc = new Float32Array(NB * 3);
  for (let i = 0; i < NB; i++) {
    const th = R() * Math.PI * 2, spread = (R() + R() + R() - 1.5) * 0.16, r = 900 + R() * 500;
    const v = new THREE.Vector3(Math.cos(th) * r, Math.sin(spread) * r, Math.sin(th) * r).applyQuaternion(q);
    bp.set([v.x, v.y, v.z], i * 3);
    const w = 0.35 + R() * 0.5, warm = R();
    bc.set(warm < 0.4 ? [w, w * 0.88, w * 0.72] : warm < 0.7 ? [w * 0.78, w * 0.86, w] : [w, w * 0.8, w * 0.9], i * 3);
  }
  const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(bp, 3)); bg.setAttribute("color", new THREE.BufferAttribute(bc, 3));
  group.add(new THREE.Points(bg, new THREE.PointsMaterial({ size: 1.1, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false })));
  // polvo luminoso de la banda
  const dust = ["#3a4f7a", "#5b3f6e", "#2f5d63", "#6b5638"];
  for (let i = 0; i < 26; i++) {
    const th = (i / 26) * Math.PI * 2 + R() * 0.2, r = 1150;
    const v = new THREE.Vector3(Math.cos(th) * r, (R() - 0.5) * 120, Math.sin(th) * r).applyQuaternion(q);
    const g = glow(dust[i % 4], 420 + R() * 380, 0.12 + R() * 0.08); g.position.copy(v); group.add(g);
  }
  // galaxias lejanas
  [[205, 3, 4.35, -0.42], [30, 2, 5.15, -0.68], [280, 4, 3.75, -0.25], [180, 2, 0.9, 0.2], [330, 3, 2.3, 0.45], [45, 3, 4.95, -0.18], [250, 2, 4.0, -0.85]].forEach(([hue, arms, th, el], k) => {
    const m = new THREE.SpriteMaterial({ map: galaxyTexture(hue, arms, 77 + k), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, rotation: R() * 6 });
    const s = new THREE.Sprite(m); s.position.copy(sph(1250, th, Math.PI / 2 - el)); s.scale.set(150 + R() * 90, 90 + R() * 50, 1); group.add(s);
  });
  // estrellas brillantes que titilan
  const NT = 260, tp = new Float32Array(NT * 3), tc = new Float32Array(NT * 3), base = [];
  for (let i = 0; i < NT; i++) {
    const v = sph(700 + R() * 500, R() * Math.PI * 2, Math.acos(2 * R() - 1)); tp.set([v.x, v.y, v.z], i * 3);
    const c = R() < 0.3 ? [1, 0.86, 0.7] : R() < 0.5 ? [0.76, 0.86, 1] : [1, 1, 1]; base.push(c, R() * 6); tc.set(c, i * 3);
  }
  const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.BufferAttribute(tp, 3)); tg.setAttribute("color", new THREE.BufferAttribute(tc, 3));
  const tw = new THREE.Points(tg, new THREE.PointsMaterial({ size: 3.2, sizeAttenuation: false, map: glowTexture(), vertexColors: true, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
  group.add(tw);
  // constelaciones abstractas
  const cl = [];
  for (let k = 0; k < 9; k++) {
    const th0 = (k / 9) * Math.PI * 2 + R() * 0.4, ph0 = k % 2 ? 1.75 + R() * 0.7 : 0.7 + R() * 0.9, n = 5 + Math.floor(R() * 4);
    const pts = []; let th = th0, ph = ph0;
    for (let j = 0; j < n; j++) { th += (R() - 0.3) * 0.14; ph += (R() - 0.5) * 0.14; pts.push(sph(820, th, ph)); }
    const lp = [];
    for (let j = 0; j < n - 1; j++) lp.push(pts[j], pts[j + 1]);
    if (n > 6) lp.push(pts[2], pts[n - 1]);
    const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp), new THREE.LineBasicMaterial({ color: 0x9fb6d8, transparent: true, opacity: 0.16, depthWrite: false }));
    group.add(lines);
    const sp = new THREE.BufferGeometry().setFromPoints(pts);
    group.add(new THREE.Points(sp, new THREE.PointsMaterial({ size: 4.2, sizeAttenuation: false, map: glowTexture(), color: 0xe8f0ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })));
    cl.push(lines.material);
  }
  return (dt, t) => {
    group.rotation.y += dt * 0.0035;
    const a = tg.attributes.color.array;
    for (let i = 0; i < NT; i++) { const [c, ph] = [base[i * 2], base[i * 2 + 1]], k = 0.55 + 0.45 * Math.sin(t * (0.6 + (i % 7) * 0.13) + ph); a[i * 3] = c[0] * k; a[i * 3 + 1] = c[1] * k; a[i * 3 + 2] = c[2] * k; }
    tg.attributes.color.needsUpdate = true;
    cl.forEach((m, i) => (m.opacity = 0.11 + 0.07 * (0.5 + 0.5 * Math.sin(t * 0.35 + i))));
  };
}

/* ---------- escena ---------- */
export function createSpace(host, opt = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opt.preserve });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const labels = new CSS2DRenderer(); labels.domElement.className = "labels"; host.appendChild(labels.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 6000);
  camera.position.set(...(opt.cam || [0, 38, 78]));
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.07;
  controls.minDistance = opt.minDist || 6; controls.maxDistance = opt.maxDist || 260;
  controls.autoRotate = false; controls.autoRotateSpeed = 0.35;

  scene.add(new THREE.AmbientLight(0x8aa4ab, 0.55));

  // campo de estrellas
  const N = 2600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 600 + Math.random() * 900, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
    const w = 0.6 + Math.random() * 0.4, tint = Math.random();
    col.set(tint < 0.15 ? [w, w * 0.86, w * 0.7] : tint < 0.3 ? [w * 0.75, w * 0.88, w] : [w, w, w], i * 3);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); sg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false }));
  scene.add(stars);
  // nebulosas tenues en los colores de las etapas
  (opt.nebulas || []).forEach((c, i) => {
    const s = glow(c, 520 + i * 40, 0.05); const a = i / (opt.nebulas.length) * Math.PI * 2;
    s.position.set(Math.cos(a) * 700, (i % 2 ? 1 : -1) * 160, Math.sin(a) * 700); scene.add(s);
  });
  const deep = opt.deep === false ? null : deepSpace(scene);

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h); labels.setSize(w, h); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 64 : 42; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();

  /* selección */
  const pickables = [], ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let hovered = null, down = null;
  function pick(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(pickables, false)[0];
    return hit ? hit.object : null;
  }
  renderer.domElement.addEventListener("pointermove", (ev) => {
    const o = pick(ev);
    if (o !== hovered) { if (hovered && hovered.userData.onOut) hovered.userData.onOut(); hovered = o; if (o && o.userData.onOver) o.userData.onOver(); }
    renderer.domElement.style.cursor = o ? "pointer" : "grab";
  });
  renderer.domElement.addEventListener("pointerdown", (ev) => { down = [ev.clientX, ev.clientY]; controls.autoRotate = false; });
  renderer.domElement.addEventListener("pointerup", (ev) => {
    if (!down || Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 5) return;
    const o = pick(ev); if (o && o.userData.onClick) o.userData.onClick(); else if (opt.onEmpty) opt.onEmpty();
  });

  /* enfoque de cámara con seguimiento */
  let focus = null, tween = null;
  const lastPos = new THREE.Vector3(), tmp = new THREE.Vector3();
  function focusOn(obj, dist = 14, dir) {
    const target = obj ? obj.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
    const d = dir ? dir.clone().normalize() : camera.position.clone().sub(controls.target).normalize();
    const endCam = target.clone().add(d.multiplyScalar(dist));
    tween = { t: 0, dur: reduced ? 0.01 : 1.1, c0: camera.position.clone(), t0: controls.target.clone(), c1: endCam, t1: target.clone() };
    focus = obj; if (obj) obj.getWorldPosition(lastPos);
  }
  function release() { focus = null; }

  const updaters = [];
  if (deep) updaters.push(deep);
  const clock = new THREE.Clock();
  let paused = false, lost = false;
  renderer.domElement.addEventListener("webglcontextlost", (ev) => { ev.preventDefault(); lost = true; });
  renderer.domElement.addEventListener("webglcontextrestored", () => { lost = false; });
  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (paused || lost || document.hidden) return;
    updaters.forEach((f) => f(dt, t));
    if (tween) {
      tween.t += dt / tween.dur; const k = tween.t >= 1 ? 1 : 1 - Math.pow(1 - tween.t, 3);
      if (focus) { focus.getWorldPosition(tmp); const dlt = tmp.clone().sub(lastPos); tween.c1.add(dlt); tween.t1.add(dlt); lastPos.copy(tmp); }
      camera.position.lerpVectors(tween.c0, tween.c1, k); controls.target.lerpVectors(tween.t0, tween.t1, k);
      if (tween.t >= 1) tween = null;
    } else if (focus) {
      focus.getWorldPosition(tmp); const dlt = tmp.clone().sub(lastPos);
      camera.position.add(dlt); controls.target.add(dlt); lastPos.copy(tmp);
    }
    controls.update();
    renderer.render(scene, camera); labels.render(scene, camera);
  }
  requestAnimationFrame(loop);

  return { THREE, scene, camera, controls, renderer, pickables, updaters, focusOn, release, get focus() { return focus; }, set paused(v) { paused = !!v; }, get paused() { return paused; } };
}

/* ---------- cuerpos ---------- */
export function makeBody({ color, radius, seed = 1, kind = "bandas", glowSize, glowOpacity = 0.55, emissive = 0.08 }) {
  const g = new THREE.Group();
  const mat = kind === "sol"
    ? new THREE.MeshBasicMaterial({ map: planetTexture(color, seed, "sol") })
    : new THREE.MeshStandardMaterial({ map: planetTexture(color, seed, kind), roughness: 0.85, metalness: 0.05, emissive: new THREE.Color(color), emissiveIntensity: emissive });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), mat);
  g.add(mesh);
  const halo = glow(color, glowSize || radius * 4.2, glowOpacity); g.add(halo);
  // anillo de selección
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 1.45, radius * 1.55, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; g.add(ring);
  return { group: g, mesh, halo, ring, mat };
}

export function orbitLine(radius, color, opacity = 0.35, tilt = 0) {
  const pts = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius)); }
  const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.9, gapSize: 0.7, depthWrite: false }));
  line.computeLineDistances(); line.rotation.z = tilt; return line;
}

/* Vector animado entre dos objetos: curva, partículas que fluyen y punta de flecha. */
export function makeVector(scene, from, to, { color, lift = 0, opacity = 0.7, particles = 5, speed = 0.18, arrow = true, dashed = false, width = 1, radiusTo = 0, arrowSize = 1 }) {
  const SEG = 48;
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 3), 3));
  const mat = dashed ? new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize: 0.6, gapSize: 0.45, depthWrite: false })
    : new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, linewidth: width });
  const line = new THREE.Line(geo, mat); scene.add(line);
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(particles * 3), 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: mix(color, "#ffffff", 0.35), size: 0.55, map: glowTexture(), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(pts);
  let cone = null;
  if (arrow) { cone = new THREE.Mesh(new THREE.ConeGeometry(0.26 * arrowSize, 0.75 * arrowSize, 16), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: Math.min(1, opacity + 0.2) })); scene.add(cone); }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), m = new THREE.Vector3(), curve = new THREE.QuadraticBezierCurve3(a, m, b);
  const up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), tg = new THREE.Vector3();
  const self = { line, pts, cone, curve, mid: new THREE.Vector3(), visible: true, phase: Math.random() };
  self.update = (dt) => {
    from.getWorldPosition(a); to.getWorldPosition(b);
    m.addVectors(a, b).multiplyScalar(0.5).addScaledVector(up, lift);
    const arr = geo.attributes.position.array;
    for (let i = 0; i <= SEG; i++) { curve.getPoint(i / SEG, p); arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z; }
    geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere(); if (dashed) line.computeLineDistances();
    curve.getPoint(0.5, self.mid);
    self.phase = (self.phase + dt * speed) % 1;
    const pa = pg.attributes.position.array;
    for (let i = 0; i < particles; i++) { curve.getPoint(((self.phase + i / particles) % 1) * 0.94, p); pa[i * 3] = p.x; pa[i * 3 + 1] = p.y; pa[i * 3 + 2] = p.z; }
    pg.attributes.position.needsUpdate = true;
    if (cone) {
      const len = a.distanceTo(b), tEnd = Math.max(0.5, 1 - (radiusTo + 0.6 * arrowSize) / Math.max(len, 1));
      curve.getPoint(tEnd, p); curve.getTangent(tEnd, tg);
      cone.position.copy(p); cone.quaternion.setFromUnitVectors(up, tg.normalize());
    }
  };
  self.setVisible = (v) => { self.visible = v; line.visible = pts.visible = v; if (cone) cone.visible = v; };
  self.setEmphasis = (k) => { mat.opacity = opacity * k; pts.material.opacity = Math.min(1, 0.95 * k); if (cone) cone.material.opacity = Math.min(1, (opacity + 0.2) * k); };
  return self;
}

export function label(html, cls = "lbl") {
  const el = document.createElement("div"); el.className = cls; el.innerHTML = html;
  const o = new CSS2DObject(el); return { obj: o, el };
}

/* Resalta cifras en un texto (para «tocar datos importantes»). */
export function marcarCifras(t) {
  const esc = String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return esc.replace(/(?<![A-Za-zÀ-ÿ\d.,-])((?:[≈<>≤≥−]\s?)?\d[\d.,]*(?:\s?(?:%|mm|cm\/px|cm|m³\/s|m²|km²|km|ha|px|dB|m|µm|s|pp)(?![A-Za-zÀ-ÿ²³]))?(?:\s?[–→]\s?\d[\d.,]*(?:\s?(?:%|mm|cm|m|ha|km)(?![A-Za-zÀ-ÿ²³]))?)?)/g, '<mark class="cifra">$1</mark>');
}
