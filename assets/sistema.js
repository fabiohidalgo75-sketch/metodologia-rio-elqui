/* Vista principal: el tramo del río como núcleo y las seis etapas en órbita. */
import { THREE, createSpace, makeBody, orbitLine, makeVector, label, mix, marcarCifras, reduced } from "./cosmos.js";

const M = window.MINIATURAS, S = window.SISTEMA, PAPEL = "#f2eee4";
const E = Object.fromEntries(M.etapas.map((s) => [s.num, s]));
const items = M.items.map((it, i) => ({ ...it, i, file: M.archivo(it, i) }));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const lz = (c) => mix(c, PAPEL, 0.45);
const ORDER = ["00", "01", "02", "03", "04", "05", "06"];
const color = (n) => (n === "00" ? S.nucleo.color : E[n].color);
const ink = (n) => (n === "00" ? "#1b1406" : E[n].tinta);
const setVars = (el, n) => { el.style.setProperty("--c", color(n)); el.style.setProperty("--lz", lz(color(n))); el.style.setProperty("--ink", ink(n)); };

const host = document.getElementById("space");
let sp;
try {
  sp = createSpace(host, { cam: [0, 96, 118], maxDist: 380, nebulas: ["#e0533a", "#46aecf", "#ebb867", "#47a87c", "#9d8ee0", "#d96b8c"], onEmpty: () => {} });
} catch (err) {
  document.getElementById("fallback").style.display = "grid"; throw err;
}
const { scene, pickables, updaters } = sp;

/* núcleo */
const sun = makeBody({ color: S.nucleo.color, radius: 4.2, seed: 7, kind: "sol", glowSize: 30, glowOpacity: 0.85 });
scene.add(sun.group);
const corona = makeBody({ color: "#ffb14a", radius: 0.01, glowSize: 58, glowOpacity: 0.28 }); scene.add(corona.halo);
const light = new THREE.PointLight(0xfff0d0, 2.4, 0, 0); scene.add(light);
const sunLbl = label(`<b>00</b>${esc(S.nucleo.nombre)}`, "lbl sol"); setVars(sunLbl.el, "00");
sunLbl.obj.position.set(0, 4.2, 0); sun.group.add(sunLbl.obj);
sun.mesh.userData = { onClick: () => select("00"), onOver: () => hoverBody("00", true), onOut: () => hoverBody("00", false) };
sunLbl.el.addEventListener("click", () => select("00"));
pickables.push(sun.mesh);

/* planetas */
const P = {};
M.etapas.filter((s) => s.num !== "00").forEach((s, k) => {
  const n = items.filter((x) => x.e === s.num).length;
  const R = 19 + k * 7, tilt = (k % 2 ? 1 : -1) * (0.025 + k * 0.012);
  const body = makeBody({ color: s.color, radius: 1.35 + (n - 6) * 0.15 + k * 0.06, seed: k * 3 + 2, kind: "bandas", glowOpacity: 0.6, emissive: 0.3 });
  scene.add(body.group);
  const orb = orbitLine(R, s.color, 0.28, tilt); scene.add(orb);
  const lb = label(`<b>${s.num}</b>${esc(s.nombre)}`); setVars(lb.el, s.num); lb.obj.position.set(0, body.mesh.geometry.parameters.radius, 0); body.group.add(lb.obj);
  lb.el.addEventListener("click", () => select(s.num));
  lb.el.addEventListener("mouseenter", () => hoverBody(s.num, true)); lb.el.addEventListener("mouseleave", () => hoverBody(s.num, false));
  body.mesh.userData = { onClick: () => select(s.num), onOver: () => hoverBody(s.num, true), onOut: () => hoverBody(s.num, false) };
  pickables.push(body.mesh);
  P[s.num] = { s, body, orb, lb, R, tilt, a: [-2.2, 0.75, 2.45, -1.45, 3.3, 0.05][k], w: 0.55 / Math.pow(R, 1.1), n };
});
let spinning = !reduced;
function place(p) {
  const x = p.R * Math.cos(p.a), z = p.R * Math.sin(p.a);
  p.body.group.position.set(x * Math.cos(p.tilt), x * Math.sin(p.tilt), z);
}
Object.values(P).forEach(place);

/* órbitas libres: espacio reservado para ampliar la metodología (sin contenido inventado) */
[64, 73].forEach((R, i) => {
  const o = orbitLine(R, "#7f989e", 0.16 - i * 0.04, 0); scene.add(o);
  const slot = new THREE.Object3D(); const a = 0.62 + i * 2.6; slot.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); scene.add(slot);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.25, 48), new THREE.MeshBasicMaterial({ color: 0x7f989e, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; slot.add(ring);
  const lb = label(i ? "Órbita libre" : "Órbita libre · ampliación futura", "vlbl libre"); lb.obj.position.set(0, 1.5, 0); slot.add(lb.obj);
});
let lejos = false;
updaters.push((dt, t) => {
  const far = sp.camera.position.distanceTo(sp.controls.target) > 230;
  if (far !== lejos) { lejos = far; document.body.classList.toggle("lejos", far); }
  sun.mesh.rotation.y += dt * 0.05;
  corona.halo.material.opacity = 0.24 + Math.sin(t * 0.8) * 0.04;
  Object.values(P).forEach((p) => { if (spinning) p.a += p.w * dt; place(p); p.body.mesh.rotation.y += dt * 0.25; });
});

/* vectores al núcleo */
const sunVec = {};
Object.values(P).forEach((p) => {
  const v = makeVector(scene, p.body.group, sun.group, { color: p.s.color, opacity: 0.42, particles: 4, speed: 0.12, dashed: true, radiusTo: 4.2, lift: 0 });
  const lb = label(esc(S.etapas[p.s.num].aporte), "vlbl"); setVars(lb.el, p.s.num); scene.add(lb.obj);
  lb.el.addEventListener("click", () => selectSunLink(p.s.num));
  sunVec[p.s.num] = { v, lb };
  updaters.push((dt) => { v.update(dt); lb.obj.position.copy(v.curve.getPoint(0.3)); });
});

/* vectores entre etapas */
const links = S.vinculos.map((L, i) => {
  const A = P[L.de], B = P[L.a];
  const v = makeVector(scene, A.body.group, B.body.group, { color: A.s.color, opacity: L.aviso ? 0.5 : 0.75, particles: 6, speed: 0.22, lift: 3.5 + (i % 3) * 1.6, dashed: !!L.aviso, radiusTo: 1.7 });
  const lb = label(esc(L.nombre), "vlbl" + (L.aviso ? " aviso" : "")); setVars(lb.el, L.de); scene.add(lb.obj);
  lb.el.addEventListener("click", () => selectLink(i));
  updaters.push((dt) => { v.update(dt); lb.obj.position.copy(v.mid); });
  return { L, v, lb, i };
});

/* ---------- estado visual ---------- */
let showSun = true, showLinks = true, current = null;
function emphasis(sel) {
  // sel: null | {stage} | {link} | {sun}
  Object.entries(P).forEach(([n, p]) => {
    const on = !sel || sel.stage === n || (sel.link != null && (S.vinculos[sel.link].de === n || S.vinculos[sel.link].a === n)) || sel.sunLink === n || sel.sun ||
      (sel.stage && S.vinculos.some((L) => (L.de === sel.stage && L.a === n) || (L.a === sel.stage && L.de === n)));
    p.lb.el.classList.toggle("dim", !on); p.lb.el.classList.toggle("on", sel && sel.stage === n);
    p.body.ring.material.opacity = sel && (sel.stage === n) ? 0.9 : 0;
    p.orb.material.opacity = on ? 0.32 : 0.1;
  });
  Object.entries(sunVec).forEach(([n, o]) => {
    const on = !sel || sel.sun || sel.stage === n || sel.sunLink === n;
    o.v.setEmphasis(on ? (sel ? 1.6 : 1) : 0.25); o.lb.el.classList.toggle("dim", !on); o.lb.el.classList.toggle("quiet", !sel || !on); o.lb.el.classList.toggle("on", sel && sel.sunLink === n);
  });
  links.forEach((o) => {
    const on = !sel || (sel.link === o.i) || (sel.stage && (o.L.de === sel.stage || o.L.a === sel.stage));
    o.v.setEmphasis(on ? (sel ? 1.5 : 1) : 0.18); o.lb.el.classList.toggle("dim", !on); o.lb.el.classList.toggle("on", sel && sel.link === o.i);
  });
}
function hoverBody(n, on) {
  if (current) return;
  emphasis(on ? (n === "00" ? { sun: true } : { stage: n }) : null);
}

/* ---------- panel ---------- */
const panel = document.getElementById("panel"), pin = document.getElementById("pin");
function openPanel(n, html) { setVars(panel, n); pin.innerHTML = html; panel.classList.remove("closed"); panel.scrollTop = 0; bindPanel(); }
function closePanel() { panel.classList.add("closed"); }
const urlOf = (page) => new URL(page, location.href).href;

function chapterList(n) {
  const page = n === "00" ? S.nucleo.pagina : S.etapas[n].pagina;
  return `<div class="list">${items.filter((x) => x.e === n).map((it) => `
    <a class="li" href="${page}#c${it.c}"><img src="miniaturas/${it.file}.jpg" alt="" loading="lazy">
      <span><span class="n">CAP ${it.c}</span> ${esc(it.t)}<small>${esc(it.tags.slice(0, 2).join(" · "))}</small></span></a>`).join("")}</div>`;
}
function relBtn(i, dir) {
  const L = S.vinculos[i], other = dir === "in" ? L.de : L.a;
  return `<button class="li" type="button" data-link="${i}" style="--sc:${E[other].color}"><span class="sw"></span>
    <span>${dir === "in" ? "Desde" : "Hacia"} <b>${other} · ${esc(E[other].nombre)}</b><small>${L.aviso ? "▲ " : ""}${esc(L.nombre)}</small></span></button>`;
}
function stageHTML(n) {
  const s = E[n], d = S.etapas[n];
  const ins = S.vinculos.map((L, i) => (L.a === n ? relBtn(i, "in") : "")).join("");
  const outs = S.vinculos.map((L, i) => (L.de === n ? relBtn(i, "out") : "")).join("");
  return `<div class="p-row"><span class="etq">ETAPA ${n} · ${esc(s.tag.toUpperCase())}</span><span class="capn">${items.filter((x) => x.e === n).length} capítulos</span></div>
    <h2>${esc(s.nombre)}</h2>
    <p class="res">${marcarCifras(d.resumen)}</p>
    <h3>Datos clave</h3>
    <div class="kpis">${d.kpis.map(([v, l]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    <h3>Insumos y software</h3><div class="chips">${d.insumos.map((x) => `<span class="chip neutral">${esc(x)}</span>`).join("")}</div>
    <h3>Aporte al núcleo</h3><div class="list"><button class="li" type="button" data-sun="${n}"><span class="sw" style="--sc:${S.nucleo.color}"></span><span>${esc(d.aporte)}<small>vector ${n} → núcleo</small></span></button></div>
    ${ins ? `<h3>Recibe de</h3><div class="list">${ins}</div>` : ""}
    ${outs ? `<h3>Entrega a</h3><div class="list">${outs}</div>` : ""}
    <h3>Capítulos</h3>${chapterList(n)}
    <div class="cta"><a href="${d.pagina}">Abrir la etapa ${n}</a><a class="sec" href="#" data-copy="${d.pagina}">Copiar link</a></div>`;
}
function sunHTML() {
  const N = S.nucleo;
  return `<div class="p-row"><span class="etq">NÚCLEO · 00</span><span class="capn">${items.filter((x) => x.e === "00").length} escenas de recorrido</span></div>
    <h2>${esc(N.nombre)}</h2><p class="res" style="margin-bottom:4px">${esc(N.sub)}</p>
    <p class="res">${marcarCifras(N.resumen)}</p>
    <h3>Datos clave</h3><div class="kpis">${N.kpis.map(([v, l]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    <h3>Las seis etapas, en orden</h3>
    <div class="list">${ORDER.slice(1).map((n) => `<button class="li" type="button" data-stage="${n}" style="--sc:${E[n].color}"><span class="sw"></span><span><span class="n">${n}</span> ${esc(E[n].nombre)}<small>${esc(S.etapas[n].aporte)}</small></span></button>`).join("")}</div>
    <h3>Escenas del recorrido</h3>${chapterList("00")}
    <div class="cta"><a href="${N.pagina}">Abrir el núcleo</a><a class="sec" href="#" data-copy="${N.pagina}">Copiar link</a></div>`;
}
function linkHTML(i) {
  const L = S.vinculos[i], A = E[L.de], B = E[L.a];
  return `<div class="p-row"><span class="etq">VECTOR ${L.de} → ${L.a}</span>${L.aviso ? '<span class="kind limite">▲ con advertencia</span>' : ""}</div>
    <h2>${esc(L.nombre)}</h2>
    <p class="res">${marcarCifras(L.texto)}</p>
    ${L.aviso ? `<div class="aviso-box">Relación de apoyo, no de dependencia: la tesis advierte que su efecto no se cuantificó.</div>` : ""}
    <h3>Conecta</h3>
    <div class="list">
      <button class="li" type="button" data-stage="${L.de}" style="--sc:${A.color}"><span class="sw"></span><span>Origen · <b>${L.de} ${esc(A.nombre)}</b><small>${esc(S.etapas[L.de].aporte)}</small></span></button>
      <button class="li" type="button" data-stage="${L.a}" style="--sc:${B.color}"><span class="sw"></span><span>Destino · <b>${L.a} ${esc(B.nombre)}</b><small>${esc(S.etapas[L.a].aporte)}</small></span></button>
    </div>`;
}
function sunLinkHTML(n) {
  const s = E[n], d = S.etapas[n];
  return `<div class="p-row"><span class="etq">VECTOR ${n} → NÚCLEO</span></div>
    <h2>${esc(d.aporte)}</h2>
    <p class="res">${marcarCifras(d.resumen)}</p>
    <h3>Cifras que aporta</h3><div class="kpis">${d.kpis.map(([v, l]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
    <div class="list" style="margin-top:14px"><button class="li" type="button" data-stage="${n}" style="--sc:${s.color}"><span class="sw"></span><span>Ver la etapa <b>${n} · ${esc(s.nombre)}</b></span></button></div>`;
}
function bindPanel() {
  pin.querySelectorAll("[data-stage]").forEach((b) => b.addEventListener("click", () => select(b.dataset.stage)));
  pin.querySelectorAll("[data-link]").forEach((b) => b.addEventListener("click", () => selectLink(Number(b.dataset.link))));
  pin.querySelectorAll("[data-sun]").forEach((b) => b.addEventListener("click", () => selectSunLink(b.dataset.sun)));
  pin.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async (ev) => {
    ev.preventDefault(); const u = urlOf(b.dataset.copy);
    try { await navigator.clipboard.writeText(u); b.textContent = "Link copiado"; } catch { b.textContent = u; }
    setTimeout(() => { b.textContent = "Copiar link"; }, 2200);
  }));
}

/* ---------- selección ---------- */
const tl = document.getElementById("timeline");
tl.innerHTML = ORDER.map((n, i) => `${i ? '<span class="sep"></span>' : ""}<button type="button" data-n="${n}" style="--c:${color(n)};--ink:${ink(n)}"><i></i>${n} ${n === "00" ? "Núcleo" : esc(E[n].tag)}</button>`).join("");
tl.addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b) select(b.dataset.n); });
function markTimeline(n) { tl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-current", String(b.dataset.n === n))); }
function setHash(h) { history.replaceState(null, "", h ? "#" + h : location.pathname + location.search); }

function select(n) {
  current = { stage: n };
  if (n === "00") { emphasis({ sun: true }); sp.release(); sp.focusOn(sun.group, 70, new THREE.Vector3(0.15, 0.62, 1)); openPanel("00", sunHTML()); }
  else { emphasis({ stage: n }); sp.focusOn(P[n].body.group, 17, new THREE.Vector3(0.35, 0.5, 1)); openPanel(n, stageHTML(n)); }
  markTimeline(n); setHash(n);
}
function selectLink(i) {
  const L = S.vinculos[i]; current = { link: i };
  emphasis({ link: i }); sp.release();
  const mid = new THREE.Object3D(); mid.position.copy(links[i].v.mid); scene.add(mid);
  sp.focusOn(mid, 34, new THREE.Vector3(0.2, 0.7, 1)); sp.release();
  openPanel(L.de, linkHTML(i)); markTimeline(null); setHash("v" + L.de + "-" + L.a);
}
function selectSunLink(n) {
  current = { sunLink: n }; emphasis({ sunLink: n });
  sp.focusOn(P[n].body.group, 30, new THREE.Vector3(0.1, 0.8, 1));
  openPanel(n, sunLinkHTML(n)); markTimeline(n); setHash("n" + n);
}
function overview() {
  current = null; emphasis(null); closePanel(); sp.release(); stopTour();
  sp.focusOn(null, 152, new THREE.Vector3(0, 0.63, 0.78)); markTimeline(null); setHash("");
}
document.getElementById("p-close").addEventListener("click", overview);

/* ---------- herramientas ---------- */
const bSpin = document.getElementById("t-spin"), bSun = document.getElementById("t-sun"), bLinks = document.getElementById("t-links"), bTour = document.getElementById("t-tour");
const press = (b, v) => b.setAttribute("aria-pressed", String(v));
press(bSpin, spinning);
bSpin.onclick = () => { spinning = !spinning; press(bSpin, spinning); };
bSun.onclick = () => { showSun = !showSun; press(bSun, showSun); Object.values(sunVec).forEach((o) => { o.v.setVisible(showSun); o.lb.obj.visible = showSun; }); };
bLinks.onclick = () => { showLinks = !showLinks; press(bLinks, showLinks); links.forEach((o) => { o.v.setVisible(showLinks); o.lb.obj.visible = showLinks; }); };
document.getElementById("t-home").onclick = overview;
document.getElementById("t-deep").onclick = () => {
  current = null; emphasis(null); closePanel(); stopTour(); sp.release();
  sp.focusOn(null, 330, new THREE.Vector3(0.55, 0.22, 0.8)); markTimeline(null); setHash("espacio");
};
let tour = null;
function stopTour() { if (tour) { clearInterval(tour); tour = null; press(bTour, false); bTour.innerHTML = "▶ Recorrido"; } }
bTour.onclick = () => {
  if (tour) return stopTour();
  let k = 0; select(ORDER[0]); press(bTour, true); bTour.innerHTML = "⏸ Recorrido";
  tour = setInterval(() => { k++; if (k >= ORDER.length) return stopTour(); select(ORDER[k]); }, 7000);
};
function step(d) {
  const cur = current && current.stage ? ORDER.indexOf(current.stage) : -1;
  const k = Math.max(0, Math.min(ORDER.length - 1, cur + d)); select(ORDER[k]);
}
window.addEventListener("keydown", (ev) => {
  if (ev.target.closest && ev.target.closest("input,textarea")) return;
  if (ev.key === "ArrowRight") { stopTour(); step(1); }
  else if (ev.key === "ArrowLeft") { stopTour(); step(-1); }
  else if (ev.key === "Escape") overview();
});
host.addEventListener("pointerdown", stopTour);

/* ---------- enlace directo ---------- */
function fromHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (/^0[0-6]$/.test(h)) return select(h);
  const m = h.match(/^v(0[1-6])-(0[1-6])$/); if (m) { const i = S.vinculos.findIndex((L) => L.de === m[1] && L.a === m[2]); if (i >= 0) return setTimeout(() => selectLink(i), 60); }
  const n = h.match(/^n(0[1-6])$/); if (n) return selectSunLink(n[1]);
  if (h === "espacio") return document.getElementById("t-deep").click();
}
emphasis(null);
if (location.hash) setTimeout(fromHash, 250);
window.addEventListener("hashchange", fromHash);
