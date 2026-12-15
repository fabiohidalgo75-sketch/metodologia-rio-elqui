/* Página de una etapa (o del núcleo): el cuerpo al centro y sus capítulos como lunas. */
import { THREE, createSpace, makeBody, orbitLine, makeVector, label, mix, marcarCifras, reduced } from "./cosmos.js";

const M = window.MINIATURAS, S = window.SISTEMA, PAPEL = "#f2eee4";
const NUM = document.body.dataset.etapa;
const E = Object.fromEntries(M.etapas.map((s) => [s.num, s]));
const esNucleo = NUM === "00";
const COLOR = esNucleo ? S.nucleo.color : E[NUM].color, INK = esNucleo ? "#1b1406" : E[NUM].tinta;
const items = M.items.map((it, i) => ({ ...it, i, file: M.archivo(it, i) })).filter((x) => x.e === NUM);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const lz = (c) => mix(c, PAPEL, 0.45);
const setVars = (el, c, ink) => { el.style.setProperty("--c", c); el.style.setProperty("--lz", lz(c)); el.style.setProperty("--ink", ink); };
setVars(document.documentElement, COLOR, INK);
const params = new URLSearchParams(location.search);
if (params.has("embed")) document.body.classList.add("embed");
const TIPO = { dato: "Dato de la tesis", esquema: "Esquema ilustrativo", limite: "Límite o advertencia" };

const host = document.getElementById("space");
let sp;
try { sp = createSpace(host, { cam: [4, 17, 38], minDist: 5, maxDist: 120, nebulas: [COLOR, mix(COLOR, "#46aecf", 0.5), mix(COLOR, "#9d8ee0", 0.5)] }); }
catch (err) { document.getElementById("fallback").style.display = "grid"; throw err; }
const { scene, pickables, updaters } = sp;

/* cuerpo central */
const R0 = esNucleo ? 3.4 : 2.6;
const core = makeBody({ color: COLOR, radius: R0, seed: Number(NUM) * 3 + 2, kind: esNucleo ? "sol" : "bandas", glowSize: esNucleo ? 26 : 13, glowOpacity: esNucleo ? 0.85 : 0.55, emissive: 0.12 });
scene.add(core.group);
const coreLbl = label(`<b>${NUM}</b>${esc(esNucleo ? S.nucleo.nombre : E[NUM].nombre)}`, "lbl sol"); setVars(coreLbl.el, COLOR, INK);
coreLbl.obj.position.set(0, R0 * 0.85, 0); core.group.add(coreLbl.obj);
core.mesh.userData = { onClick: () => resumen() }; coreLbl.el.addEventListener("click", () => resumen());
pickables.push(core.mesh);

/* luz: viene del núcleo (lejano) o del propio núcleo */
const sunPos = new THREE.Vector3(-36, 1, -16);
if (esNucleo) { scene.add(new THREE.PointLight(0xfff0d0, 2.2, 0, 0)); }
else {
  const dl = new THREE.DirectionalLight(0xfff0d0, 2.4); dl.position.copy(sunPos); scene.add(dl);
  const fill = new THREE.DirectionalLight(new THREE.Color(COLOR), 0.35); fill.position.set(40, -10, 40); scene.add(fill);
}

/* núcleo lejano y etapas vecinas (para navegar entre páginas) */
const far = [];
if (!esNucleo) {
  const sun = makeBody({ color: S.nucleo.color, radius: 2.2, seed: 7, kind: "sol", glowSize: 18, glowOpacity: 0.8 });
  sun.group.position.copy(sunPos); scene.add(sun.group);
  const lb = label(`<b>00</b>Núcleo · ${esc(S.nucleo.nombre)}`); setVars(lb.el, S.nucleo.color, "#1b1406"); lb.obj.position.set(0, 2.2, 0); sun.group.add(lb.obj);
  const go = () => (location.href = "index.html#n" + NUM);
  sun.mesh.userData = { onClick: go }; lb.el.addEventListener("click", go); pickables.push(sun.mesh);
  const v = makeVector(scene, core.group, sun.group, { color: COLOR, opacity: 0.45, particles: 6, speed: 0.1, dashed: true, radiusTo: 2.2, lift: 6 });
  const vl = label(esc(S.etapas[NUM].aporte) + " → núcleo", "vlbl"); setVars(vl.el, COLOR, INK); scene.add(vl.obj);
  vl.el.addEventListener("click", go);
  updaters.push((dt) => { v.update(dt); vl.obj.position.copy(v.curve.getPoint(0.55)); });

  const vec = S.vinculos.filter((L) => L.de === NUM || L.a === NUM);
  vec.forEach((L, k) => {
    const other = L.de === NUM ? L.a : L.de, oc = E[other].color;
    const ang = -Math.PI / 2 + 0.35 + (k - (vec.length - 1) / 2) * 0.72, rr = 26;
    const b = makeBody({ color: oc, radius: 1.3, seed: Number(other) * 3 + 2, glowOpacity: 0.5 });
    b.group.position.set(Math.cos(ang) * rr, 2 + (k % 2) * 4, Math.sin(ang) * rr); scene.add(b.group);
    const bl = label(`<b>${other}</b>${esc(E[other].nombre)}`); setVars(bl.el, oc, E[other].tinta); bl.obj.position.set(0, 1.3, 0); b.group.add(bl.obj);
    const page = S.etapas[other].pagina, goTo = () => (location.href = page);
    b.mesh.userData = { onClick: goTo }; bl.el.addEventListener("click", goTo); pickables.push(b.mesh);
    const from = L.de === NUM ? core.group : b.group, to = L.de === NUM ? b.group : core.group;
    const fc = L.de === NUM ? COLOR : oc;
    const vv = makeVector(scene, from, to, { color: fc, opacity: L.aviso ? 0.45 : 0.6, particles: 5, speed: 0.16, dashed: !!L.aviso, radiusTo: L.de === NUM ? 1.3 : R0, lift: 4 });
    const vlb = label(`${L.de}→${L.a} · ${esc(L.nombre)}`, "vlbl" + (L.aviso ? " aviso" : "")); setVars(vlb.el, fc, INK); scene.add(vlb.obj);
    vlb.el.addEventListener("click", () => vinculo(L));
    updaters.push((dt) => { vv.update(dt); vlb.obj.position.copy(vv.mid); });
    far.push({ L, b, vv, vlb });
  });
}

/* lunas = capítulos */
const moons = [];
const n = items.length, RM = esNucleo ? 9.5 : 7.5;
const orbitGroup = new THREE.Group(); orbitGroup.rotation.x = 0.32; orbitGroup.rotation.z = -0.12; scene.add(orbitGroup);
const ring = orbitLine(RM, COLOR, 0.4); orbitGroup.add(ring);
items.forEach((it, k) => {
  const tone = it.tipo === "esquema" ? mix(COLOR, "#a9bcc0", 0.55) : it.tipo === "limite" ? mix(COLOR, PAPEL, 0.55) : mix(COLOR, PAPEL, 0.15);
  const b = makeBody({ color: tone, radius: 0.62, seed: k * 7 + Number(NUM), kind: "luna", glowSize: 3.2, glowOpacity: 0.45, emissive: 0.1 });
  orbitGroup.add(b.group);
  const mark = it.tipo === "limite" ? "▲ " : it.tipo === "esquema" ? "◇ " : "";
  const lb = label(`<i>${it.c}</i>${mark}${esc(it.t)}`, "mlbl"); setVars(lb.el, COLOR, INK); lb.obj.position.set(0, 0.62, 0); b.group.add(lb.obj);
  lb.el.addEventListener("click", () => abrir(k));
  b.mesh.userData = { onClick: () => abrir(k), onOver: () => lb.el.classList.add("on"), onOut: () => { if (cur !== k) lb.el.classList.remove("on"); } };
  pickables.push(b.mesh);
  // vector luna → cuerpo central
  const v = makeVector(scene, b.group, core.group, { color: COLOR, opacity: 0.22, particles: 2, speed: 0.12, arrow: false, radiusTo: R0 });
  moons.push({ it, b, lb, v, a0: (k / n) * Math.PI * 2 });
});
// secuencia cronológica entre lunas consecutivas
const seq = [];
for (let k = 0; k < n - 1; k++) seq.push(makeVector(scene, moons[k].b.group, moons[k + 1].b.group, { color: lz(COLOR), opacity: 0.35, particles: 2, speed: 0.25, arrow: true, arrowSize: 0.5, radiusTo: 0.62, lift: 0.6 }));

let spin = !reduced, phase = 0;
updaters.push((dt) => {
  core.mesh.rotation.y += dt * 0.12;
  if (spin) phase += dt * 0.045;
  moons.forEach((m, k) => {
    const a = m.a0 + phase; m.b.group.position.set(Math.cos(a) * RM, Math.sin(a * 2 + k) * 0.35, Math.sin(a) * RM);
    m.b.mesh.rotation.y += dt * 0.3; m.v.update(dt);
  });
  seq.forEach((s) => s.update(dt));
});

/* ---------- panel ---------- */
const panel = document.getElementById("panel"), pin = document.getElementById("pin");
let cur = -1;
function mostrar(html) { pin.innerHTML = html; panel.classList.remove("closed"); panel.scrollTop = 0; bind(); }
function kpisHTML(list) { return `<div class="kpis">${list.map(([v, l]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>`; }
function capList() {
  return `<div class="list">${moons.map((m, k) => `<button class="li" type="button" data-cap="${k}"><img src="miniaturas/${m.it.file}.jpg" alt="" loading="lazy">
    <span><span class="n">CAP ${m.it.c}</span> ${esc(m.it.t)}<small>${esc(TIPO[m.it.tipo])}</small></span></button>`).join("")}</div>`;
}
function resumen() {
  cur = -1; marcar(); history.replaceState(null, "", location.pathname + location.search);
  const head = esNucleo
    ? `<div class="p-row"><span class="etq">NÚCLEO · 00</span><span class="capn">${n} escenas</span></div><h2>${esc(S.nucleo.nombre)}</h2><p class="res" style="margin-bottom:6px">${esc(S.nucleo.sub)}</p><p class="res">${marcarCifras(S.nucleo.resumen)}</p><h3>Datos clave</h3>${kpisHTML(S.nucleo.kpis)}`
    : `<div class="p-row"><span class="etq">ETAPA ${NUM} · ${esc(E[NUM].tag.toUpperCase())}</span><span class="capn">${n} capítulos</span></div><h2>${esc(E[NUM].nombre)}</h2><p class="res">${marcarCifras(S.etapas[NUM].resumen)}</p><h3>Datos clave</h3>${kpisHTML(S.etapas[NUM].kpis)}<h3>Insumos y software</h3><div class="chips">${S.etapas[NUM].insumos.map((x) => `<span class="chip neutral">${esc(x)}</span>`).join("")}</div>`;
  const rel = far.length ? `<h3>Vectores con otras etapas</h3><div class="list">${far.map((f, k) => {
    const o = f.L.de === NUM ? f.L.a : f.L.de;
    return `<button class="li" type="button" data-rel="${k}" style="--sc:${E[o].color}"><span class="sw"></span><span>${f.L.de === NUM ? "Entrega a" : "Recibe de"} <b>${o} · ${esc(E[o].nombre)}</b><small>${f.L.aviso ? "▲ " : ""}${esc(f.L.nombre)}</small></span></button>`;
  }).join("")}</div>` : "";
  mostrar(`${head}${rel}<h3>Capítulos, en orden</h3>${capList()}
    <div class="cta"><a href="#c1" data-cap="0">Empezar por el capítulo 1</a><a class="sec" href="index.html${esNucleo ? "#00" : "#" + NUM}">Ver en el sistema</a></div>`);
  sp.release(); sp.focusOn(core.group, esNucleo ? 40 : 38, new THREE.Vector3(0.1, 0.45, 1));
}
/* video animado del capítulo (copia de los "videos" del sitio de metodología, en video/NN.html) */
const VID = `video/${NUM}.html`, VW = 760, VH = 475;
let vidScene = -1;
function vidFrame() { return pin.querySelector("#vhost iframe"); }
let vidEspera = null; // capítulo pedido al video pequeño: sus avisos atrasados se ignoran hasta que llegue a él
function post(fr, m) { if (m.type === "seek" && fr === vidFrame()) vidEspera = { i: m.i, t: performance.now() }; if (fr && fr.contentWindow) fr.contentWindow.postMessage(Object.assign({ elquiVideo: true }, m), location.origin); }
function ajustarVid() {
  const h = pin.querySelector("#vhost"), fr = vidFrame(); if (!h || !fr) return;
  const k = h.clientWidth / VW; fr.style.transform = `scale(${k})`; h.style.height = VH * k + "px";
}
new ResizeObserver(ajustarVid).observe(panel);
function cuerpoCap(k) {
  const m = moons[k], it = m.it, txt = M.textos[`${it.e}-${String(it.c).padStart(2, "0")}`] || "";
  const ph = `<div class="p-row"><span class="etq">${esNucleo ? "NÚCLEO" : "ETAPA " + NUM} · CAP ${it.c} / ${n}</span><span class="kind ${it.tipo}">${it.tipo === "limite" ? "▲ " : it.tipo === "esquema" ? "◇ " : ""}${esc(TIPO[it.tipo])}</span></div>
    <h2>${esc(it.t)}</h2>`;
  const pb = `${it.ley ? `<div class="ley">${it.ley.map(([c, l]) => `<span><b style="background:${c}"></b>${esc(l)}</span>`).join("")}</div>` : ""}
    ${txt ? `<h3>Lo que muestra</h3><p class="txt">${marcarCifras(txt)}</p>` : ""}
    ${it.tipo === "esquema" ? `<div class="aviso-box">Esquema ilustrativo: la forma es didáctica, no una medición.</div>` : ""}
    ${it.tipo === "limite" ? `<div class="aviso-box">Límite declarado en la tesis: léelo como advertencia sobre el alcance del resultado.</div>` : ""}
    <h3>Etiquetas</h3><div class="chips">${it.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
    <div class="nav2"><button class="tbtn" type="button" data-cap="${k - 1}">← Cap ${moons[(k - 1 + n) % n].it.c}</button><button class="tbtn" type="button" data-resumen>Resumen</button><button class="tbtn" type="button" data-cap="${k + 1}">Cap ${moons[(k + 1) % n].it.c} →</button></div>
    <div class="cta"><a href="#" data-cine>▶ Ver la explicación en grande</a><a class="sec" href="#" data-copy="#c${it.c}">Copiar link de este capítulo</a></div>`;
  return { ph, pb };
}
function abrir(k, desdeVideo) {
  k = (k + n) % n; cur = k; marcar();
  const m = moons[k], it = m.it, { ph, pb } = cuerpoCap(k);
  history.replaceState(null, "", "#c" + it.c);
  if (vidFrame() && !panel.classList.contains("closed")) {
    pin.querySelector("#ph").innerHTML = ph; pin.querySelector("#pb").innerHTML = pb; bind();
    if (!desdeVideo && vidScene !== k) post(vidFrame(), { type: "seek", i: k });
  } else {
    mostrar(`<div id="ph">${ph}</div>
      <div class="vid" id="vhost"><iframe src="${VID}?c=${k + 1}&modo=panel" title="Video animado del capítulo" allow="fullscreen"></iframe>
        <button class="vbig" type="button" data-cine aria-label="Ver el video en grande">⛶ En grande</button></div>
      <div id="pb">${pb}</div>`);
    ajustarVid();
  }
  vidScene = k;
  sp.focusOn(m.b.group, 9, new THREE.Vector3(0.3, 0.42, 1));
}
/* sala de cine: el video completo en grande, avanzando capítulo a capítulo; la vista 3D lo sigue */
const cine = document.createElement("dialog");
cine.className = "cine"; cine.id = "cine";
cine.innerHTML = `<div class="cine-bar"><span class="cine-t"></span><span class="cine-r"><span class="cine-h">El sistema 3D sigue al video · <kbd>Esc</kbd> cierra</span><button class="tbtn" type="button" data-full>Pantalla completa</button><button class="tbtn" type="button" data-close>✕ Cerrar</button></span></div><iframe title="Video animado en grande" allow="fullscreen"></iframe>`;
document.body.appendChild(cine);
const cineFr = cine.querySelector("iframe");
let cineScene = -1;
function abrirCine() {
  const k = cur < 0 ? 0 : cur;
  cine.querySelector(".cine-t").innerHTML = `<b>${esNucleo ? "00" : NUM}</b> ${esc(esNucleo ? S.nucleo.nombre : E[NUM].nombre)} · explicación animada`;
  cineScene = k;
  cineFr.src = `${VID}?c=${k + 1}&modo=cine`;
  post(vidFrame(), { type: "pause" });
  sp.paused = true; // el 3D no se dibuja detrás del cine
  cine.showModal();
}
cine.querySelector("[data-close]").onclick = () => cine.close();
cine.querySelector("[data-full]").onclick = () => { (cineFr.requestFullscreen || cineFr.webkitRequestFullscreen || (() => {})).call(cineFr); };
cine.addEventListener("close", () => {
  cineFr.src = "about:blank";
  const k = cineScene; cineScene = -1;
  if (k >= 0 && k !== cur) abrir(k, true); // un solo cambio, ya con la vista en grande cerrada
  const fr = vidFrame(); if (fr && cur >= 0) { post(fr, { type: "seek", i: cur }); post(fr, { type: "play" }); vidScene = cur; }
  requestAnimationFrame(() => { sp.paused = false; });
});
window.addEventListener("message", (ev) => {
  if (ev.origin !== location.origin || !ev.data || !ev.data.elquiVideo || ev.data.type !== "scene") return;
  const i = ev.data.i;
  // con la vista en grande abierta no se toca nada detrás (evita parpadeos a los costados): se recuerda el capítulo y se aplica al cerrar
  if (ev.source === cineFr.contentWindow) { if (cine.open) cineScene = i; }
  else if (vidFrame() && ev.source === vidFrame().contentWindow) {
    if (vidEspera && performance.now() - vidEspera.t < 1500) { if (i === vidEspera.i) { vidEspera = null; vidScene = i; } return; }
    vidEspera = null;
    if (cine.open) return;
    const was = vidScene; vidScene = i; if (i !== cur && was !== -1) abrir(i, true); }
});
function capName(it) { return `${it.e}-${String(it.c).padStart(2, "0")}`; }
function vinculo(L) {
  cur = -1; marcar();
  const o = L.de === NUM ? L.a : L.de;
  mostrar(`<div class="p-row"><span class="etq">VECTOR ${L.de} → ${L.a}</span>${L.aviso ? '<span class="kind limite">▲ con advertencia</span>' : ""}</div>
    <h2>${esc(L.nombre)}</h2><p class="res">${marcarCifras(L.texto)}</p>
    ${L.aviso ? `<div class="aviso-box">Relación de apoyo, no de dependencia: la tesis advierte que su efecto no se cuantificó.</div>` : ""}
    <div class="cta"><a href="${S.etapas[o].pagina}">Ir a la etapa ${o} · ${esc(E[o].nombre)}</a></div>
    <div class="nav2"><button class="tbtn" type="button" data-resumen>← Volver al resumen</button></div>`);
}
function marcar() { moons.forEach((m, k) => { m.lb.el.classList.toggle("on", k === cur); m.b.ring.material.opacity = k === cur ? 0.95 : 0; m.v.setEmphasis(k === cur ? 3 : 1); }); }
function bind() {
  pin.querySelectorAll("[data-cap]").forEach((b) => b.addEventListener("click", (ev) => { ev.preventDefault(); abrir(Number(b.dataset.cap)); }));
  pin.querySelectorAll("[data-resumen]").forEach((b) => b.addEventListener("click", resumen));
  pin.querySelectorAll("[data-rel]").forEach((b) => b.addEventListener("click", () => vinculo(far[Number(b.dataset.rel)].L)));
  pin.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async (ev) => {
    ev.preventDefault(); const u = location.href.split("#")[0] + b.dataset.copy;
    try { await navigator.clipboard.writeText(u); b.textContent = "Link copiado"; } catch { b.textContent = u; }
    setTimeout(() => { b.textContent = "Copiar link de este capítulo"; }, 2200);
  }));
  pin.querySelectorAll("[data-cine]").forEach((b) => { if (b.dataset.bound) return; b.dataset.bound = "1"; b.addEventListener("click", (ev) => { ev.preventDefault(); abrirCine(); }); });
}
document.getElementById("zoom").addEventListener("click", (ev) => ev.currentTarget.close());
document.getElementById("p-close").addEventListener("click", () => { post(vidFrame(), { type: "pause" }); panel.classList.add("closed"); cur = -1; marcar(); sp.release(); sp.focusOn(core.group, esNucleo ? 32 : 26); });

/* barra inferior: etapas */
const ORDER = ["00", "01", "02", "03", "04", "05", "06"];
const tl = document.getElementById("timeline");
tl.innerHTML = ORDER.map((x, i) => {
  const c = x === "00" ? S.nucleo.color : E[x].color, ink = x === "00" ? "#1b1406" : E[x].tinta, page = x === "00" ? S.nucleo.pagina : S.etapas[x].pagina;
  return `${i ? '<span class="sep"></span>' : ""}<button type="button" data-href="${page}" aria-current="${x === NUM}" style="--c:${c};--ink:${ink}"><i></i>${x} ${x === "00" ? "Núcleo" : esc(E[x].tag)}</button>`;
}).join("");
tl.addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (b && b.getAttribute("aria-current") !== "true") location.href = b.dataset.href; });

/* herramientas */
const bSpin = document.getElementById("t-spin");
bSpin.setAttribute("aria-pressed", String(spin));
bSpin.onclick = () => { spin = !spin; bSpin.setAttribute("aria-pressed", String(spin)); };
document.getElementById("t-home").onclick = resumen;
window.addEventListener("keydown", (ev) => {
  if (cine.open || document.getElementById("zoom").open) return;
  if (ev.key === "ArrowRight") abrir(cur + 1);
  else if (ev.key === "ArrowLeft") abrir(cur < 0 ? n - 1 : cur - 1);
  else if (ev.key === "Escape" && !document.getElementById("zoom").open) resumen();
});

function fromHash() {
  const m = location.hash.match(/^#c(\d+)$/);
  if (m) { const k = moons.findIndex((x) => x.it.c === Number(m[1])); if (k >= 0) return abrir(k); }
  resumen();
}
window.addEventListener("hashchange", fromHash);
setTimeout(fromHash, 200);
