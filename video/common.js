/**
 * Atlas de campo · Río Elqui, Vicuña — utilidades compartidas
 *  - Datos de la red geodésica (tesis §3.3.1, MAGNET Tools 7.3.0)
 *  - Riel de etapas 00–06, barra de coordenadas EPSG:32719, barra de progreso
 *  - Atajos de teclado, modo presentación, ayuda
 *  - Reproductor de "videos" en canvas por capítulos (Player)
 *  - Vista de mapa con geometría real del tramo (MapView) y gráficos SVG (Charts)
 *  - Pestañas, contadores, apariciones, navegación entre etapas
 */
(function () {
  "use strict";

  const STAGES = [
    { num: "00", tag: "Hub", title: "Portada del atlas", href: "index.html", color: "#ebb867" },
    { num: "01", tag: "GNSS", title: "Control geodésico", href: "01-control-geodesico.html", color: "#e0533a" },
    { num: "02", tag: "UAV", title: "Adquisición UAV-PPK", href: "02-adquisicion-uav.html", color: "#46aecf" },
    { num: "03", tag: "SfM", title: "Fotogrametría", href: "03-fotogrametria.html", color: "#ebb867" },
    { num: "04", tag: "SIG", title: "MDT, perfiles y cauce", href: "04-analisis-arcgis.html", color: "#47a87c" },
    { num: "05", tag: "SAT", title: "Teledetección", href: "05-teledeteccion.html", color: "#9d8ee0" },
    { num: "06", tag: "GRD", title: "Integración GRD", href: "06-integracion-grd.html", color: "#d96b8c" }
  ];

  // Red de apoyo ajustada (tesis §3.3.1, tablas de vectores y coordenadas · WGS 84 / UTM 19S · EGM2008)
  const GCP_POINTS = [
    { id: "PC1", este: 3956.656, norte: 5557.477, hElip: 629.603, nGeo: 33.131, hOrt: 596.472, sHz: 0.002, sU: 0.003, dist: 887.1, dur: "00:10:29", ep: 629, gps: 9, glo: 8, pdop: 1.384, rms: 0.003 },
    { id: "PC2", este: 4182.097, norte: 5494.066, hElip: 633.450, nGeo: 33.169, hOrt: 600.281, sHz: 0.002, sU: 0.002, dist: 655.6, dur: "00:10:04", ep: 604, gps: 10, glo: 7, pdop: 1.574, rms: 0.002 },
    { id: "PC3", este: 4351.003, norte: 5428.571, hElip: 635.000, nGeo: 33.198, hOrt: 601.802, sHz: 0.002, sU: 0.002, dist: 483.6, dur: "00:10:13", ep: 613, gps: 10, glo: 6, pdop: 1.718, rms: 0.001 },
    { id: "PC4", este: 4664.934, norte: 5380.982, hElip: 637.457, nGeo: 33.249, hOrt: 604.207, sHz: 0.001, sU: 0.002, dist: 176.9, dur: "00:13:58", ep: 838, gps: 9, glo: 5, pdop: 1.556, rms: 0.001 },
    { id: "PC5", este: 4911.207, norte: 5390.380, hElip: 640.731, nGeo: 33.287, hOrt: 607.444, sHz: 0.002, sU: 0.002, dist: 86.8, dur: "00:13:17", ep: 797, gps: 9, glo: 6, pdop: 1.447, rms: 0.001 },
    { id: "PC6", este: 5124.854, norte: 5524.953, hElip: 645.656, nGeo: 33.312, hOrt: 612.344, sHz: 0.002, sU: 0.002, dist: 305.1, dur: "00:10:15", ep: 615, gps: 10, glo: 5, pdop: 1.725, rms: 0.001 },
    { id: "PC7", este: 5670.772, norte: 5733.948, hElip: 652.280, nGeo: 33.386, hOrt: 618.894, sHz: 0.002, sU: 0.002, dist: 889.4, dur: "00:10:33", ep: 633, gps: 10, glo: 6, pdop: 1.642, rms: 0.002 }
  ];
  const BASE_PPK = { id: "Base PPK", este: 4834.602, norte: 5431.115, hElip: 640.450, nGeo: 33.273, hOrt: 607.178 };
  const LE12 = { id: "LE-12", este: 6395.999, norte: 7338.940, hOrt: 681.153, nota: "Monolito DOH · sector Calingasta" };
  const VEC_LE12 = { dur: "00:43:40", ep: 2620, sat: 16, pdop: 1.538 };

  // Extensión de la huella del MDT (geometría real, assets/geo.js)
  let CORRIDOR_BOUNDS = { eMin: 3399, eMax: 6633, nMin: 5343, nMax: 6428, zMin: 590.03, zMax: 629.53 };

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function formatNumber(n, decimals) {
    return Number(n).toLocaleString("es-CL", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }
  const fmt = formatNumber;

  // UTM 19S -> geográficas (fórmulas inversas de Krüger simplificadas; suficiente para la barra informativa)
  function utmToGeo(E, N) {
    const a = 6378137, f = 1 / 298.257223563, k0 = 0.9996, e2 = f * (2 - f);
    const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
    const x = E - 500000, y = N - 10000000;
    const M = y / k0;
    const mu = M / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64));
    const phi1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu);
    const ep2 = e2 / (1 - e2);
    const C1 = ep2 * Math.cos(phi1) ** 2, T1 = Math.tan(phi1) ** 2;
    const N1 = a / Math.sqrt(1 - e2 * Math.sin(phi1) ** 2);
    const R1 = a * (1 - e2) / Math.pow(1 - e2 * Math.sin(phi1) ** 2, 1.5);
    const D = x / (N1 * k0);
    const lat = phi1 - (N1 * Math.tan(phi1) / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ep2) * D ** 4 / 24);
    const lon = (D - (1 + 2 * T1 + C1) * D ** 3 / 6) / Math.cos(phi1);
    return { lat: lat * 180 / Math.PI, lon: -69 + lon * 180 / Math.PI };
  }
  function dms(v, pos, neg) {
    const s = v < 0 ? neg : pos; v = Math.abs(v);
    const d = Math.floor(v), m = Math.floor((v - d) * 60), sec = ((v - d) * 60 - m) * 60;
    return `${d}°${String(m).padStart(2, "0")}'${sec.toFixed(1).padStart(4, "0")}"${s}`;
  }

  function stageByNum(n) { return STAGES.find((s) => s.num === n) || STAGES[0]; }

  /* ------------------------------------------------------------------
     Riel, barra de coordenadas, progreso, navegación
     ------------------------------------------------------------------ */
  function applyAccent() {
    const st = stageByNum(document.body.dataset.stage || "00");
    document.documentElement.style.setProperty("--acc", st.color);
    document.documentElement.style.setProperty("--acc-soft", hexA(st.color, 0.14));
  }
  function hexA(hex, a) {
    const h = hex.replace("#", "");
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
  }

  function renderRail() {
    const railHost = document.getElementById("app-rail");
    if (!railHost) return;
    const activeNum = document.body.dataset.stage || "00";
    const linksHtml = STAGES.map((st) => {
      const cls = st.num === activeNum ? "is-active" : (st.num < activeNum ? "is-done" : "");
      return `<a href="${st.href}" class="rail-item ${cls}" style="--st:${st.color}" ${st.num === activeNum ? 'aria-current="page"' : ""} aria-label="${st.num} · ${st.title}">
          <span class="rail-dot" aria-hidden="true"></span>
          <span class="rail-num">${st.num}</span>
          <span class="rail-tag">${st.tag}</span>
          <span class="rail-tip" aria-hidden="true">${st.num} · ${st.title}</span>
        </a>`;
    }).join("");
    railHost.setAttribute("aria-label", "Etapas de la metodología");
    railHost.innerHTML = `
      <a href="index.html" class="rail-brand" aria-label="Portada del atlas · Río Elqui, Vicuña">
        <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M3 22 C9 14, 13 24, 18 16 S 26 10, 29 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="18" cy="16" r="2.8" fill="#e0533a"/>
        </svg>
      </a>
      <nav class="rail-nav" aria-label="Etapas metodológicas">${linksHtml}</nav>
      <div class="rail-footer">
        <button type="button" class="rail-tool" data-act="present" aria-pressed="false" title="Modo presentación (P)">▶ P</button>
        <button type="button" class="rail-tool" data-act="help" title="Atajos de teclado (?)">?</button>
        <span>UTM 19S</span>
      </div>`;
    railHost.querySelector('[data-act="present"]').addEventListener("click", togglePresent);
    railHost.querySelector('[data-act="help"]').addEventListener("click", openHelp);
  }

  function renderCoordBar() {
    const barHost = document.getElementById("app-coord-bar");
    if (!barHost) return;
    const stageLabel = document.body.dataset.stageLabel || "Corredor fluvial Vicuña";
    barHost.innerHTML = `
      <div class="coord-bar-group">
        <span class="coord-pill"><span class="coord-dot" aria-hidden="true"></span><span>EPSG:32719 · UTM 19S</span></span>
        <span>E <span id="bar-este" class="coord-val">${"—"}</span></span>
        <span>N <span id="bar-norte" class="coord-val">${"—"}</span></span>
        <span class="coord-hide-sm">Geo <span id="bar-geo" class="coord-val">—</span></span>
        <span class="coord-hide-sm">H <span id="bar-elev" class="coord-val">${fmt(BASE_PPK.hOrt, 2)}</span> m</span>
      </div>
      <div class="coord-bar-group">
        <span id="bar-status" class="coord-hide-sm" aria-live="polite">${stageLabel}</span>
        <span class="coord-keys coord-hide-sm"><kbd>←</kbd><kbd>→</kbd> etapas · <kbd>P</kbd> presentar · <kbd>?</kbd></span>
      </div>`;
    updateCoordBar(BASE_PPK.este, BASE_PPK.norte, BASE_PPK.hOrt);
  }

  function updateCoordBar(este, norte, elev, statusText) {
    const elE = document.getElementById("bar-este");
    const elN = document.getElementById("bar-norte");
    const elG = document.getElementById("bar-geo");
    const elZ = document.getElementById("bar-elev");
    const elS = document.getElementById("bar-status");
    if (elE) elE.textContent = fmt(este, 2);
    if (elN) elN.textContent = fmt(norte, 2);
    if (elZ) elZ.textContent = typeof elev === "number" ? fmt(elev, 2) : "—";
    if (elG) { const g = utmToGeo(este, norte); elG.textContent = `${dms(g.lat, "N", "S")} ${dms(g.lon, "E", "O")}`; }
    if (elS && statusText) elS.textContent = statusText;
  }

  // Compatibilidad: coordenadas aproximadas según el ancho del canvas (sin cota)
  function bindCanvasCoords(canvas, customStatus) {
    if (!canvas) return;
    canvas.addEventListener("mousemove", function (ev) {
      const r = canvas.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
      const b = CORRIDOR_BOUNDS;
      updateCoordBar(b.eMin + nx * (b.eMax - b.eMin), b.nMax - ny * (b.nMax - b.nMin), null, customStatus || null);
    });
  }

  function renderProgress() {
    const bar = document.createElement("div");
    bar.className = "atlas-progress"; bar.setAttribute("aria-hidden", "true");
    bar.innerHTML = "<span></span>";
    document.body.appendChild(bar);
    const fill = bar.firstElementChild;
    const upd = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      fill.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    };
    window.addEventListener("scroll", upd, { passive: true });
    upd();
  }

  function renderStageNav() {
    const host = document.getElementById("stage-nav");
    if (!host) return;
    const i = STAGES.findIndex((s) => s.num === (document.body.dataset.stage || "00"));
    const prev = STAGES[i - 1], next = STAGES[i + 1] || STAGES[0];
    host.className = "stage-nav";
    host.innerHTML = `
      ${prev ? `<a class="stage-nav-btn" href="${prev.href}" style="--st:${prev.color}"><span class="n">←</span><span class="text-right"><span class="k">Etapa anterior · ${prev.num}</span><span class="t block">${prev.title}</span></span></a>` : "<span></span>"}
      <a class="stage-nav-btn" href="${next.href}" style="--st:${next.color}"><span><span class="k">${next.num === "00" ? "Fin del recorrido · volver" : "Etapa siguiente · " + next.num}</span><span class="t block">${next.title}</span></span><span class="n">→</span></a>`;
  }

  /* ------------------------------------------------------------------
     Teclado, modo presentación y ayuda
     ------------------------------------------------------------------ */
  function goStage(delta) {
    const i = STAGES.findIndex((s) => s.num === (document.body.dataset.stage || "00"));
    const t = STAGES[i + delta];
    if (t) window.location.href = t.href;
  }

  let slides = [];
  function collectSlides() { slides = Array.from(document.querySelectorAll("[data-slide]")); }
  function currentSlideIndex() {
    const y = window.innerHeight * 0.35;
    let idx = 0;
    slides.forEach((s, i) => { if (s.getBoundingClientRect().top <= y) idx = i; });
    return idx;
  }
  function gotoSlide(i) {
    if (!slides.length) return;
    const k = Math.max(0, Math.min(slides.length - 1, i));
    slides[k].scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }
  function markCurrentSlide() {
    if (!document.body.classList.contains("is-present")) return;
    const k = currentSlideIndex();
    slides.forEach((s, i) => s.classList.toggle("is-current", i === k));
    const hud = document.getElementById("present-count");
    if (hud) hud.textContent = `${k + 1} / ${slides.length}`;
  }

  function setPresent(on) {
    document.body.classList.toggle("is-present", on);
    document.documentElement.classList.toggle("snap", on);
    try { sessionStorage.setItem("elqui-present", on ? "1" : "0"); } catch (e) { /* sin almacenamiento */ }
    document.querySelectorAll('[data-act="present"]').forEach((b) => b.setAttribute("aria-pressed", String(on)));
    markCurrentSlide();
    window.dispatchEvent(new Event("resize"));
  }
  function togglePresent() { setPresent(!document.body.classList.contains("is-present")); }

  function renderPresentHud() {
    const hud = document.createElement("div");
    hud.className = "present-hud";
    hud.innerHTML = `<span>Presentación · <span id="present-count">1 / 1</span></span>
      <button type="button" data-k="prev" aria-label="Diapositiva anterior">↑</button>
      <button type="button" data-k="next" aria-label="Diapositiva siguiente">↓</button>
      <button type="button" data-k="exit">Salir (Esc)</button>`;
    document.body.appendChild(hud);
    hud.addEventListener("click", (e) => {
      const k = e.target.dataset.k;
      if (k === "prev") gotoSlide(currentSlideIndex() - 1);
      if (k === "next") gotoSlide(currentSlideIndex() + 1);
      if (k === "exit") setPresent(false);
    });
  }

  let helpDlg = null;
  function openHelp() {
    if (!helpDlg) {
      helpDlg = document.createElement("dialog");
      helpDlg.className = "help-dialog";
      helpDlg.setAttribute("aria-label", "Atajos de teclado");
      helpDlg.innerHTML = `<h2>Atajos de teclado</h2>
        <dl>
          <dt><kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd></dt><dd>Etapa anterior / siguiente</dd>
          <dt><kbd class="kbd">P</kbd></dt><dd>Modo presentación (una sección por pantalla)</dd>
          <dt><kbd class="kbd">↓</kbd> <kbd class="kbd">↑</kbd> <kbd class="kbd">Re Pág</kbd></dt><dd>En presentación: sección siguiente / anterior</dd>
          <dt><kbd class="kbd">Espacio</kbd></dt><dd>Reproducir / pausar el video de la etapa</dd>
          <dt><kbd class="kbd">1</kbd>…<kbd class="kbd">9</kbd></dt><dd>Saltar a un capítulo del video</dd>
          <dt><kbd class="kbd">F</kbd></dt><dd>Pantalla completa</dd>
          <dt><kbd class="kbd">Esc</kbd></dt><dd>Salir de presentación / cerrar</dd>
        </dl>
        <button type="button" class="sim-btn close">Cerrar</button>`;
      document.body.appendChild(helpDlg);
      helpDlg.querySelector(".close").addEventListener("click", () => helpDlg.close());
    }
    if (typeof helpDlg.showModal === "function") helpDlg.showModal();
  }

  function onKey(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|SELECT|TEXTAREA/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (helpDlg && helpDlg.open) return;
    const present = document.body.classList.contains("is-present");
    const inTabs = e.target && e.target.closest && e.target.closest('[role="tablist"]');
    switch (e.key) {
      case "ArrowRight": if (!inTabs) { e.preventDefault(); goStage(1); } break;
      case "ArrowLeft": if (!inTabs) { e.preventDefault(); goStage(-1); } break;
      case "p": case "P": e.preventDefault(); togglePresent(); break;
      case "?": e.preventDefault(); openHelp(); break;
      case "f": case "F":
        e.preventDefault();
        if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
        break;
      case "Escape": if (present) setPresent(false); break;
      case "ArrowDown": case "PageDown": if (present) { e.preventDefault(); gotoSlide(currentSlideIndex() + 1); } break;
      case "ArrowUp": case "PageUp": if (present) { e.preventDefault(); gotoSlide(currentSlideIndex() - 1); } break;
      case " ": {
        const p = activePlayer();
        if (p && !(e.target && /BUTTON|A/.test(tag))) { e.preventDefault(); p.toggle(); }
        break;
      }
      default:
        if (/^[1-9]$/.test(e.key)) { const p = activePlayer(); if (p) p.seekScene(Number(e.key) - 1); }
    }
  }

  /* ------------------------------------------------------------------
     Canvas HiDPI y utilidades
     ------------------------------------------------------------------ */
  function setupHiDPICanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(140, Math.floor(rect.height));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }
  function clampDt(now, lastNow) { return Math.max(0, Math.min(0.05, (now - lastNow) * 0.001)); }
  function safeRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === "function") { ctx.roundRect(x, y, w, h, r); return; }
    const rad = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad); ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y);
  }
  const ease = {
    out: (t) => 1 - Math.pow(1 - t, 3),
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    clamp: (t) => Math.max(0, Math.min(1, t)),
    seg: (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
  };

  // Etiqueta con fondo para canvas
  function tag(ctx, text, x, y, opt) {
    const o = Object.assign({ color: "#f2eee4", bg: "rgba(8,16,18,0.86)", border: null, size: 10.5, weight: 600, align: "left", pad: 5 }, opt || {});
    ctx.font = `${o.weight} ${o.size}px 'JetBrains Mono', monospace`;
    const tw = ctx.measureText(text).width;
    let bx = x - o.pad;
    if (o.align === "center") bx = x - tw / 2 - o.pad;
    if (o.align === "right") bx = x - tw - o.pad;
    const bh = o.size + o.pad * 1.6;
    ctx.fillStyle = o.bg;
    ctx.beginPath(); safeRoundRect(ctx, bx, y - bh + o.pad * 0.6, tw + o.pad * 2, bh, 5); ctx.fill();
    if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.fillStyle = o.color;
    ctx.textAlign = "left";
    ctx.fillText(text, bx + o.pad, y);
    return tw + o.pad * 2;
  }

  /* ------------------------------------------------------------------
     MapView: proyección de UTM a pantalla con la geometría real
     ------------------------------------------------------------------ */
  function boundsOf(rings, extra) {
    let eMin = Infinity, eMax = -Infinity, nMin = Infinity, nMax = -Infinity;
    const add = (x, y) => { if (x < eMin) eMin = x; if (x > eMax) eMax = x; if (y < nMin) nMin = y; if (y > nMax) nMax = y; };
    (rings || []).forEach((r) => r.forEach((p) => add(p[0], p[1])));
    (extra || []).forEach((p) => add(p.este !== undefined ? p.este : p[0], p.norte !== undefined ? p.norte : p[1]));
    return { eMin, eMax, nMin, nMax };
  }

  function mapView(w, h, b, pad) {
    const P = pad === undefined ? 24 : pad;
    const pads = typeof P === "number" ? { l: P, r: P, t: P, b: P } : P;
    const sx = (w - pads.l - pads.r) / (b.eMax - b.eMin);
    const sy = (h - pads.t - pads.b) / (b.nMax - b.nMin);
    const s = Math.min(sx, sy);
    const ox = pads.l + ((w - pads.l - pads.r) - (b.eMax - b.eMin) * s) / 2;
    const oy = pads.t + ((h - pads.t - pads.b) - (b.nMax - b.nMin) * s) / 2;
    const mv = {
      s, b,
      x: (e) => ox + (e - b.eMin) * s,
      y: (n) => oy + (b.nMax - n) * s,
      e: (px) => b.eMin + (px - ox) / s,
      n: (py) => b.nMax - (py - oy) / s,
      pt: (p) => [mv.x(p.este !== undefined ? p.este : p[0]), mv.y(p.norte !== undefined ? p.norte : p[1])],
      path(ctx, rings, close) {
        rings.forEach((r) => {
          r.forEach((p, i) => { const X = mv.x(p[0]), Y = mv.y(p[1]); if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); });
          if (close) ctx.closePath();
        });
      },
      // Escala gráfica real
      scaleBar(ctx, x, y, color) {
        const targets = [50, 100, 200, 250, 500, 1000, 2000, 5000, 10000];
        let m = targets[0];
        targets.forEach((t) => { if (t * s < w * 0.2) m = t; });
        const L = m * s;
        ctx.strokeStyle = color || "#f2eee4"; ctx.fillStyle = color || "#f2eee4"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.moveTo(x + L, y - 4); ctx.lineTo(x + L, y + 4); ctx.moveTo(x + L / 2, y - 3); ctx.lineTo(x + L / 2, y + 3); ctx.stroke();
        ctx.font = "500 10px 'JetBrains Mono', monospace"; ctx.textAlign = "left";
        ctx.fillText(m >= 1000 ? `${m / 1000} km` : `${m} m`, x + L + 6, y + 4);
      },
      north(ctx, x, y, color) {
        ctx.save(); ctx.translate(x, y); ctx.fillStyle = color || "#f2eee4"; ctx.strokeStyle = color || "#f2eee4";
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(5, 4); ctx.lineTo(0, 1); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill();
        ctx.font = "600 10px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.fillText("N", 0, -16); ctx.restore(); ctx.textAlign = "left";
      }
    };
    return mv;
  }

  // Geometría del eje para animaciones: longitudes acumuladas
  let _axis = null;
  function axis() {
    if (_axis) return _axis;
    const G = window.ElquiGeo; if (!G) return null;
    const pts = G.eje; const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    _axis = { pts, cum, L: cum[cum.length - 1] };
    return _axis;
  }
  // t: 0 = extremo oriental (aguas arriba, Ruta 41) · 1 = extremo occidental (Puente Fiscal)
  function axisAt(t) {
    const A = axis(); if (!A) return [0, 0];
    const d = Math.max(0, Math.min(1, t)) * A.L;
    let i = 1; while (i < A.cum.length - 1 && A.cum[i] < d) i++;
    const f = (d - A.cum[i - 1]) / ((A.cum[i] - A.cum[i - 1]) || 1);
    const p0 = A.pts[i - 1], p1 = A.pts[i];
    return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, Math.atan2(p1[1] - p0[1], p1[0] - p0[0])];
  }

  const PALETTES = {
    satelite: { bg: "#071012", grid: "rgba(70,174,207,0.06)", huella: "rgba(33,54,60,0.55)", huellaLine: "rgba(127,152,158,0.55)", agua: "#1f7fae", aguaGlow: "rgba(70,174,207,0.25)", barraInt: "#9c8a63", barraExt: "#6f7d5d", brazo: "rgba(137,224,250,0.55)", eje: "#89e0fa", text: "#f2eee4", sub: "#a9bcc0" },
    topo: { bg: "#0e1a1d", grid: "rgba(201,138,46,0.08)", huella: "rgba(201,138,46,0.10)", huellaLine: "rgba(235,184,103,0.55)", agua: "#2f95c2", aguaGlow: "rgba(70,174,207,0.2)", barraInt: "#b7955a", barraExt: "#8a7a52", brazo: "rgba(184,241,255,0.5)", eje: "#b8f1ff", text: "#f2eee4", sub: "#a9bcc0" },
    papel: { bg: "#efe9db", grid: "rgba(43,42,38,0.07)", huella: "rgba(201,138,46,0.12)", huellaLine: "rgba(120,96,60,0.6)", agua: "#2d7da6", aguaGlow: "rgba(45,125,166,0.18)", barraInt: "#c9b78e", barraExt: "#a9b58a", brazo: "rgba(45,125,166,0.55)", eje: "#1b5d80", text: "#1e2422", sub: "#5d5a51" }
  };

  // Dibuja las capas reales del cauce
  function drawRiver(ctx, mv, opt) {
    const G = window.ElquiGeo; if (!G) return;
    const o = Object.assign({ style: "satelite", huella: true, agua: true, barras: true, brazos: true, eje: true, alpha: 1 }, opt || {});
    const P = PALETTES[o.style] || PALETTES.satelite;
    ctx.save(); ctx.globalAlpha = o.alpha;
    if (o.huella) {
      ctx.beginPath(); mv.path(ctx, G.huella, true);
      ctx.fillStyle = P.huella; ctx.fill();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = P.huellaLine; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    }
    if (o.agua) {
      ctx.beginPath(); mv.path(ctx, G.agua, true);
      ctx.fillStyle = P.agua; ctx.fill("evenodd");
      ctx.strokeStyle = P.aguaGlow; ctx.lineWidth = 3; ctx.stroke();
    }
    if (o.barras) {
      ctx.beginPath(); mv.path(ctx, G.barrasExt, true); ctx.fillStyle = P.barraExt; ctx.fill();
      ctx.beginPath(); mv.path(ctx, G.barrasInt, true); ctx.fillStyle = P.barraInt; ctx.fill();
    }
    if (o.brazos) {
      ctx.beginPath(); mv.path(ctx, G.brazos, false); ctx.strokeStyle = P.brazo; ctx.lineWidth = 1; ctx.stroke();
    }
    if (o.eje) {
      ctx.beginPath(); mv.path(ctx, [G.eje], false); ctx.strokeStyle = P.eje; ctx.lineWidth = 1.4; ctx.setLineDash([8, 5]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawGrid(ctx, mv, w, h, color, step) {
    const st = step || 500;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1;
    // protección: con escala nula o negativa (lienzo sin tamaño) el ciclo no terminaba y congelaba la página
    if (!(mv.s > 0) || !isFinite(mv.s) || (w / (st * mv.s)) > 400 || (h / (st * mv.s)) > 400) { ctx.restore(); return; }
    const e0 = Math.ceil(mv.e(0) / st) * st, n0 = Math.ceil(mv.n(h) / st) * st;
    for (let e = e0; mv.x(e) < w; e += st) { const X = Math.round(mv.x(e)) + 0.5; ctx.beginPath(); ctx.moveTo(X, 0); ctx.lineTo(X, h); ctx.stroke(); }
    for (let n = n0; mv.y(n) > 0; n += st) { const Y = Math.round(mv.y(n)) + 0.5; ctx.beginPath(); ctx.moveTo(0, Y); ctx.lineTo(w, Y); ctx.stroke(); }
    ctx.restore();
  }

  /* ------------------------------------------------------------------
     Player: "video" en canvas con capítulos, subtítulos y línea de tiempo
     ------------------------------------------------------------------ */
  const players = [];
  let lastInteracted = null;
  function activePlayer() {
    if (lastInteracted && lastInteracted.visible) return lastInteracted;
    return players.find((p) => p.visible) || null;
  }

  function Player(opt) {
    const root = typeof opt.root === "string" ? document.querySelector(opt.root) : opt.root;
    const canvas = root.querySelector("canvas");
    const scenes = opt.scenes;
    const total = scenes.reduce((a, s) => a + s.d, 0);
    const self = { scenes, total, t: 0, playing: !reducedMotion, visible: false, mouse: { x: -1, y: -1, in: false }, data: {} };
    const wrap = root.querySelector(".sim-canvas-wrap");

    // subtítulo
    const cap = document.createElement("div");
    cap.className = "player-caption"; cap.setAttribute("aria-live", "polite");
    wrap.appendChild(cap);

    // controles
    const ctr = document.createElement("div");
    ctr.className = "player-controls";
    ctr.innerHTML = `
      <button type="button" class="player-btn" data-p="play" aria-label="Pausar">${iconPause()}</button>
      <div class="player-track">
        <div class="player-chapters" role="group" aria-label="Capítulos del video">
          ${scenes.map((s, i) => `<button type="button" style="--d:${s.d}" aria-label="Capítulo ${i + 1}: ${s.title}"><i></i></button>`).join("")}
        </div>
        <div class="player-labels" aria-hidden="true">${scenes.map((s, i) => `<span style="--d:${s.d}">${i + 1} · ${s.short || s.title}</span>`).join("")}</div>
      </div>
      <div class="player-side">
        <span class="tabular" data-p="time">0:00</span>
        <button type="button" class="sim-btn is-active" data-p="cc" aria-pressed="true" title="Subtítulos">CC</button>
      </div>`;
    root.appendChild(ctr);
    const btnPlay = ctr.querySelector('[data-p="play"]');
    const chBtns = Array.from(ctr.querySelectorAll(".player-chapters button"));
    const chLbls = Array.from(ctr.querySelectorAll(".player-labels span"));
    const timeEl = ctr.querySelector('[data-p="time"]');
    const ccBtn = ctr.querySelector('[data-p="cc"]');

    function sceneAt(t) {
      let acc = 0;
      for (let i = 0; i < scenes.length; i++) { if (t < acc + scenes[i].d) return { i, p: (t - acc) / scenes[i].d, start: acc }; acc += scenes[i].d; }
      return { i: scenes.length - 1, p: 1, start: total - scenes[scenes.length - 1].d };
    }
    let lastScene = -1;
    function updateUI(sc) {
      // solo se escribe en el DOM lo que cambió (antes se reescribía en cada cuadro)
      chBtns.forEach((b, i) => {
        const fill = Math.round((i < sc.i ? 100 : i === sc.i ? sc.p * 100 : 0) * 2) / 2;
        if (b._fill !== fill) { b._fill = fill; b.firstElementChild.style.width = fill + "%"; }
      });
      if (sc.i !== self._uiScene) {
        self._uiScene = sc.i;
        chBtns.forEach((b, i) => { if (i === sc.i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
        chLbls.forEach((l, i) => l.classList.toggle("is-on", i === sc.i));
      }
      const s = Math.floor(self.t);
      const ts = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} / ${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, "0")}`;
      if (timeEl.textContent !== ts) timeEl.textContent = ts;
      if (sc.i !== lastScene) {
        lastScene = sc.i;
        const S = scenes[sc.i];
        cap.innerHTML = `<div class="cap-step">Capítulo ${sc.i + 1} de ${scenes.length}</div><div class="cap-title">${S.title}</div><div class="cap-text">${S.text || ""}</div>`;
        if (opt.onScene) opt.onScene(sc.i, S);
      }
    }
    function setPlaying(v) {
      self.playing = v;
      btnPlay.innerHTML = v ? iconPause() : iconPlay();
      btnPlay.setAttribute("aria-label", v ? "Pausar" : "Reproducir");
    }
    self.toggle = () => { lastInteracted = self; if (self.t >= total - 0.01) self.t = 0; setPlaying(!self.playing); };
    self.seekScene = (i) => {
      lastInteracted = self;
      if (i < 0 || i >= scenes.length) return;
      let acc = 0; for (let k = 0; k < i; k++) acc += scenes[k].d;
      // con movimiento reducido se muestra el estado final del capítulo
      self.t = (reducedMotion || !self.playing) ? acc + scenes[i].d * 0.985 : acc + 0.001;
    };
    btnPlay.addEventListener("click", self.toggle);
    chBtns.forEach((b, i) => b.addEventListener("click", () => self.seekScene(i)));
    chLbls.forEach((l, i) => l.addEventListener("click", () => self.seekScene(i)));
    ccBtn.addEventListener("click", () => {
      const on = ccBtn.getAttribute("aria-pressed") !== "true";
      ccBtn.setAttribute("aria-pressed", String(on)); ccBtn.classList.toggle("is-active", on);
      root.classList.toggle("captions-off", !on);
    });
    root.addEventListener("pointerdown", () => { lastInteracted = self; });

    canvas.addEventListener("pointermove", (ev) => {
      const r = canvas.getBoundingClientRect();
      self.mouse.x = ev.clientX - r.left; self.mouse.y = ev.clientY - r.top; self.mouse.in = true;
    });
    canvas.addEventListener("pointerleave", () => { self.mouse.in = false; self.mouse.x = -1; self.mouse.y = -1; if (opt.onLeave) opt.onLeave(); });
    canvas.addEventListener("click", (ev) => { if (opt.onClick) { const r = canvas.getBoundingClientRect(); opt.onClick(ev.clientX - r.left, ev.clientY - r.top, self); } });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((ents) => ents.forEach((en) => { self.visible = en.isIntersecting; }), { threshold: 0.15 }).observe(root);
    } else self.visible = true;

    if (reducedMotion) { self.t = scenes[0].d * 0.999; setPlaying(false); }

    let last = performance.now();
    function frame(now) {
      const dt = clampDt(now, last); last = now;
      if (self.visible || self.t === 0) {
        if (self.playing) {
          self.t += dt;
          if (self.t >= total) { if (opt.loop === false) { self.t = total - 0.001; setPlaying(false); } else self.t = 0; }
        }
        const sc = sceneAt(self.t);
        // en pausa y sin cambios no se redibuja
        const key = self.playing ? null : `${self.t}|${self.mouse.x}|${self.mouse.y}|${canvas.clientWidth}|${canvas.clientHeight}|${root.className}`;
        if (key !== null && key === self._key) { requestAnimationFrame(frame); return; }
        // lienzo oculto o sin tamaño (p. ej. al cerrar la vista en grande): no se dibuja
        if (canvas.clientWidth < 40 || canvas.clientHeight < 40) { requestAnimationFrame(frame); return; }
        self._key = key;
        const { ctx, w, h } = setupHiDPICanvas(canvas);
        opt.draw(ctx, w, h, { scene: sc.i, p: sc.p, t: self.t, clock: now / 1000, mouse: self.mouse, playing: self.playing, data: self.data, reduced: reducedMotion });
        updateUI(sc);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    players.push(self);
    return self;
  }
  function iconPlay() { return '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>'; }
  function iconPause() { return '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2.5" y="1.5" width="3.2" height="11" rx="1" fill="currentColor"/><rect x="8.3" y="1.5" width="3.2" height="11" rx="1" fill="currentColor"/></svg>'; }

  // Lienzo interactivo simple (sin capítulos): redibuja continuamente mientras es visible
  function liveCanvas(canvas, draw) {
    const state = { visible: false, mouse: { x: -1, y: -1, in: false } };
    canvas.addEventListener("pointermove", (ev) => { const r = canvas.getBoundingClientRect(); state.mouse.x = ev.clientX - r.left; state.mouse.y = ev.clientY - r.top; state.mouse.in = true; });
    canvas.addEventListener("pointerleave", () => { state.mouse.in = false; state.mouse.x = -1; state.mouse.y = -1; });
    if ("IntersectionObserver" in window) new IntersectionObserver((e) => e.forEach((x) => { state.visible = x.isIntersecting; })).observe(canvas);
    else state.visible = true;
    let first = true;
    function frame(now) {
      if (state.visible || first) { first = false; const { ctx, w, h } = setupHiDPICanvas(canvas); draw(ctx, w, h, now / 1000, state.mouse); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return state;
  }

  /* ------------------------------------------------------------------
     Gráficos SVG (barras, agrupadas, apiladas, líneas)
     ------------------------------------------------------------------ */
  let tipEl = null;
  function tip(html, x, y) {
    if (!tipEl) { tipEl = document.createElement("div"); tipEl.className = "chart-tip"; tipEl.setAttribute("role", "status"); document.body.appendChild(tipEl); }
    if (html === null) { tipEl.classList.remove("is-on"); return; }
    tipEl.innerHTML = html; tipEl.style.left = x + "px"; tipEl.style.top = y + "px"; tipEl.classList.add("is-on");
  }
  function bindTips(svg) {
    svg.querySelectorAll("[data-tip]").forEach((m) => {
      const show = (ev) => {
        const r = m.getBoundingClientRect();
        const x = ev && ev.clientX ? ev.clientX : r.left + r.width / 2;
        const y = ev && ev.clientY ? ev.clientY : r.top;
        tip(m.getAttribute("data-tip"), x, y);
      };
      m.addEventListener("pointermove", show); m.addEventListener("focus", () => show(null));
      m.addEventListener("pointerleave", () => tip(null)); m.addEventListener("blur", () => tip(null));
    });
  }
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v || 1))); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }

  function animateIn(el) {
    if (reducedMotion || !("IntersectionObserver" in window)) { el.classList.add("is-drawn"); return; }
    const marks = el.querySelectorAll("[data-grow]");
    marks.forEach((m) => { m.style.transformBox = "fill-box"; m.style.transformOrigin = m.dataset.grow === "y" ? "50% 100%" : "0 50%"; m.style.transform = m.dataset.grow === "y" ? "scaleY(0)" : "scaleX(0)"; m.style.transition = "transform 0.9s cubic-bezier(.22,1,.36,1)"; });
    new IntersectionObserver((ents, obs) => ents.forEach((en) => {
      if (en.isIntersecting) { marks.forEach((m, i) => { m.style.transitionDelay = (i * 0.03) + "s"; m.style.transform = "none"; }); obs.disconnect(); }
    }), { threshold: 0.25 }).observe(el);
  }

  // Barras horizontales: items [{label, value, color, display, tip}]
  function hbars(el, o) {
    const items = o.items; const W = 640, rowH = o.rowH || 30, labW = o.labelW || 170, valW = o.valW || 92;
    const max = o.max || niceMax(Math.max(...items.map((d) => d.value)));
    const H = items.length * rowH + (o.ref ? 22 : 6);
    const bw = W - labW - valW;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || "Gráfico de barras")}"><title>${esc(o.title || "")}</title>`;
    items.forEach((d, i) => {
      const y = i * rowH + (o.ref ? 18 : 2);
      const len = Math.max(1, (d.value / max) * bw);
      s += `<text class="lbl" x="${labW - 10}" y="${y + rowH / 2 + 4}" text-anchor="end">${esc(d.label)}</text>`;
      s += `<rect x="${labW}" y="${y + 5}" width="${bw}" height="${rowH - 12}" rx="4" fill="rgba(33,54,60,0.45)"/>`;
      s += `<rect class="mark" data-grow="x" tabindex="0" data-tip="${esc(d.tip || `<b>${d.label}</b> · ${d.display || d.value}`)}" x="${labW}" y="${y + 5}" width="${len}" height="${rowH - 12}" rx="4" fill="${d.color || "var(--acc)"}"/>`;
      s += `<text class="val" x="${labW + bw + 8}" y="${y + rowH / 2 + 4}">${esc(d.display !== undefined ? d.display : fmt(d.value, o.dec || 0))}</text>`;
    });
    if (o.ref) {
      const x = labW + (o.ref.value / max) * bw;
      s += `<g class="ref"><line x1="${x}" x2="${x}" y1="12" y2="${H}"/><text x="${x}" y="9" text-anchor="middle">${esc(o.ref.label)}</text></g>`;
    }
    s += "</svg>";
    el.classList.add("chart"); el.innerHTML = s; bindTips(el); animateIn(el);
  }

  // Columnas agrupadas: {groups:[...], series:[{name,color,values,display?}], unit, max, ref}
  function columns(el, o) {
    const W = 640, H = o.height || 280, L = 46, R = 10, T = 16, B = 40;
    const max = o.max || niceMax(Math.max(...o.series.flatMap((s) => s.values)));
    const gw = (W - L - R) / o.groups.length;
    const n = o.series.length; const bw = Math.min(34, (gw * 0.76) / n);
    const y = (v) => T + (H - T - B) * (1 - v / max);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || "Gráfico de columnas")}"><title>${esc(o.title || "")}</title><g class="grid">`;
    const ticks = o.ticks || 4;
    for (let k = 0; k <= ticks; k++) {
      const v = (max / ticks) * k;
      s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 3}" text-anchor="end">${fmt(v, o.tickDec || 0)}${o.unit || ""}</text>`;
    }
    s += "</g>";
    o.groups.forEach((g, gi) => {
      const gx = L + gi * gw + (gw - n * bw - (n - 1) * 3) / 2;
      o.series.forEach((se, si) => {
        if (se.hidden) return;
        const v = se.values[gi]; const x = gx + si * (bw + 3);
        const disp = se.display ? se.display[gi] : fmt(v, o.dec || 0) + (o.unit || "");
        s += `<rect class="mark" data-grow="y" tabindex="0" data-tip="${esc(`<b>${se.name}</b> · ${g}: ${disp}`)}" x="${x}" y="${y(v)}" width="${bw}" height="${Math.max(0.5, y(0) - y(v))}" rx="3" fill="${se.color}"/>`;
        if (o.labels) s += `<text class="val" x="${x + bw / 2}" y="${y(v) - 5}" text-anchor="middle" font-size="9.5">${esc(disp)}</text>`;
      });
      s += `<text class="lbl" x="${L + gi * gw + gw / 2}" y="${H - B + 18}" text-anchor="middle">${esc(g)}</text>`;
    });
    if (o.ref) s += `<g class="ref"><line x1="${L}" x2="${W - R}" y1="${y(o.ref.value)}" y2="${y(o.ref.value)}"/><text x="${W - R}" y="${y(o.ref.value) - 5}" text-anchor="end">${esc(o.ref.label)}</text></g>`;
    s += `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="var(--tinta-600)"/></svg>`;
    el.classList.add("chart"); el.innerHTML = s; bindTips(el); animateIn(el);
  }

  // Filas apiladas 100 %: rows [{label, parts:[{name,value,color}]}]
  function stacked(el, o) {
    const W = 640, rowH = o.rowH || 34, labW = o.labelW || 150, R = 8;
    const H = o.rows.length * rowH + 4; const bw = W - labW - R;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || "Gráfico de barras apiladas")}"><title>${esc(o.title || "")}</title>`;
    o.rows.forEach((r, i) => {
      const y = i * rowH + 2; const tot = o.total || r.parts.reduce((a, p) => a + p.value, 0);
      let x = labW;
      s += `<text class="lbl" x="${labW - 10}" y="${y + rowH / 2 + 4}" text-anchor="end">${esc(r.label)}</text>`;
      s += `<rect x="${labW}" y="${y + 5}" width="${bw}" height="${rowH - 12}" rx="4" fill="rgba(33,54,60,0.4)"/>`;
      r.parts.forEach((p) => {
        const len = (p.value / tot) * bw;
        if (len > 0) {
          s += `<rect class="mark" tabindex="0" data-tip="${esc(`<b>${p.name}</b> · ${r.label}: ${p.display || fmt(p.value, o.dec || 2) + (o.unit || "")}`)}" x="${x}" y="${y + 5}" width="${len}" height="${rowH - 12}" fill="${p.color}"/>`;
          if (len > 40) s += `<text x="${x + len / 2}" y="${y + rowH / 2 + 3.5}" text-anchor="middle" fill="${p.ink || "#081012"}" font-weight="600" font-size="10">${esc(p.short || fmt(p.value, o.dec === undefined ? 1 : o.dec) + (o.unit || ""))}</text>`;
        }
        x += len;
      });
    });
    s += "</svg>";
    el.classList.add("chart"); el.innerHTML = s; bindTips(el);
  }


  // Barras HTML compactas (legibles en columnas angostas): rows [{label, value, display, color}], max, ref {value,label}
  function mini(el, o) {
    const rows = o.rows; const mx = o.max || Math.max(1e-9, ...rows.map((r) => r.value));
    const ref = o.ref ? `<span aria-hidden="true" style="position:absolute;top:-3px;bottom:-3px;left:${(o.ref.value / mx) * 100}%;border-left:1.5px dashed rgba(235,184,103,0.85)"></span>` : "";
    el.innerHTML = (o.ref ? `<div class="flex justify-end font-mono-tech text-[10.5px] text-[#ebb867] mb-1">┆ ${esc(o.ref.label)}</div>` : "") + rows.map((r) => `<div class="mb-2"><div class="flex justify-between gap-3 text-[12px]"><span class="text-[#e2dccd]">${esc(r.label)}</span><span class="font-mono-tech text-[#a9bcc0] text-right">${esc(r.display !== undefined ? r.display : fmt(r.value, o.dec || 0))}</span></div><div class="relative h-2 rounded-full bg-[#16272b] mt-1"><div class="h-full rounded-full" style="width:${Math.min(100, (r.value / mx) * 100)}%;background:${r.color || "var(--acc)"};transition:width .5s"></div>${ref}</div></div>`).join("");
  }

  // Líneas: {x:[labels], series:[{name,color,values, dash, area}], yMin,yMax, unit, ann:[{i,label}]}
  function lines(el, o) {
    const W = 640, H = o.height || 260, L = 52, R = 14, T = 18, B = 34;
    const all = o.series.flatMap((s) => s.values.filter((v) => v !== null));
    const yMin = o.yMin !== undefined ? o.yMin : Math.min(...all), yMax = o.yMax !== undefined ? o.yMax : niceMax(Math.max(...all));
    const n = o.x.length; const X = (i) => L + (W - L - R) * (n === 1 ? 0.5 : i / (n - 1)); const Y = (v) => T + (H - T - B) * (1 - (v - yMin) / (yMax - yMin));
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.title || "Gráfico de líneas")}"><title>${esc(o.title || "")}</title><g class="grid">`;
    const ticks = o.ticks || 4;
    for (let k = 0; k <= ticks; k++) { const v = yMin + ((yMax - yMin) / ticks) * k; s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 3}" text-anchor="end">${fmt(v, o.tickDec || 0)}</text>`; }
    s += "</g>";
    o.x.forEach((lb, i) => { if (!o.xEvery || i % o.xEvery === 0) s += `<text x="${X(i)}" y="${H - B + 16}" text-anchor="middle">${esc(lb)}</text>`; });
    o.series.forEach((se) => {
      const pts = se.values.map((v, i) => (v === null ? null : [X(i), Y(v)])).filter(Boolean);
      const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      if (se.area) s += `<path d="${d} L ${pts[pts.length - 1][0]} ${Y(yMin)} L ${pts[0][0]} ${Y(yMin)} Z" fill="${se.color}" opacity="0.14"/>`;
      s += `<path class="ln" d="${d}" fill="none" stroke="${se.color}" stroke-width="2.2" ${se.dash ? 'stroke-dasharray="5 4"' : ""} stroke-linejoin="round"/>`;
      se.values.forEach((v, i) => { if (v !== null) s += `<circle class="mark" tabindex="0" data-tip="${esc(`<b>${se.name}</b> · ${o.x[i]}: ${fmt(v, o.dec || 2)}${o.unit || ""}`)}" cx="${X(i)}" cy="${Y(v)}" r="4" fill="${se.color}" stroke="#081012" stroke-width="1.5"/>`; });
    });
    (o.ann || []).forEach((a) => { s += `<g class="ref"><line x1="${X(a.i)}" x2="${X(a.i)}" y1="${T}" y2="${H - B}"/><text x="${X(a.i) + 4}" y="${T + 8}">${esc(a.label)}</text></g>`; });
    if (o.unitLabel) s += `<text x="${L}" y="10" class="muted">${esc(o.unitLabel)}</text>`;
    s += "</svg>";
    el.classList.add("chart"); el.innerHTML = s; bindTips(el);
    if (!reducedMotion) el.querySelectorAll("path.ln").forEach((p) => { const len = p.getTotalLength(); p.style.strokeDasharray = p.getAttribute("stroke-dasharray") ? "" : `${len}`; if (!p.getAttribute("stroke-dasharray")) { p.style.strokeDashoffset = len; p.style.transition = "stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1)"; new IntersectionObserver((e, ob) => e.forEach((x) => { if (x.isIntersecting) { p.style.strokeDashoffset = 0; ob.disconnect(); } }), { threshold: 0.3 }).observe(el); } });
  }

  /* ------------------------------------------------------------------
     Pestañas, contadores y apariciones
     ------------------------------------------------------------------ */
  function initTabs(scope) {
    (scope || document).querySelectorAll("[data-tabs]").forEach((box) => {
      const list = box.querySelector(".tabs-list");
      const tabs = Array.from(list.querySelectorAll("button"));
      list.setAttribute("role", "tablist");
      tabs.forEach((t, i) => {
        const id = t.dataset.tab; const panel = box.querySelector(`[data-panel="${id}"]`);
        t.setAttribute("role", "tab"); t.id = t.id || `tab-${id}`;
        if (panel) { panel.setAttribute("role", "tabpanel"); panel.id = panel.id || `panel-${id}`; panel.setAttribute("aria-labelledby", t.id); t.setAttribute("aria-controls", panel.id); }
        const sel = i === 0; t.setAttribute("aria-selected", String(sel)); t.tabIndex = sel ? 0 : -1; if (panel) panel.hidden = !sel;
        t.addEventListener("click", () => select(i));
        t.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const k = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length; select(k); tabs[k].focus(); }
        });
      });
      function select(k) {
        tabs.forEach((t, i) => {
          const on = i === k; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
          const p = box.querySelector(`[data-panel="${t.dataset.tab}"]`); if (p) p.hidden = !on;
        });
        box.dispatchEvent(new CustomEvent("tabchange", { detail: tabs[k].dataset.tab }));
        window.dispatchEvent(new Event("resize"));
      }
    });
  }

  function initCounters() {
    const els = document.querySelectorAll("[data-count]");
    const run = (el) => {
      const target = parseFloat(el.dataset.count); const dec = parseInt(el.dataset.dec || "0", 10);
      if (reducedMotion) { el.textContent = fmt(target, dec); return; }
      const t0 = performance.now(), D = 1100;
      const step = (now) => { const k = Math.min(1, (now - t0) / D); el.textContent = fmt(target * ease.out(k), dec); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }), { threshold: 0.4 });
    els.forEach((el) => io.observe(el));
  }

  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (reducedMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    els.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------
     API pública
     ------------------------------------------------------------------ */
  window.ElquiAtlas = {
    STAGES, GCP_POINTS, BASE_PPK, LE12, VEC_LE12,
    get CORRIDOR_BOUNDS() { return CORRIDOR_BOUNDS; },
    reducedMotion, PALETTES,
    formatNumber, fmt, utmToGeo, updateCoordBar, bindCanvasCoords, setupHiDPICanvas, clampDt, safeRoundRect, ease, tag, hexA,
    boundsOf, mapView, drawRiver, drawGrid, axis, axisAt,
    Player, liveCanvas,
    charts: { hbars, columns, stacked, lines, mini, tip },
    initTabs
  };

  document.addEventListener("DOMContentLoaded", function () {
    if (window.ElquiGeo) {
      const b = boundsOf(window.ElquiGeo.huella);
      CORRIDOR_BOUNDS = Object.assign({}, CORRIDOR_BOUNDS, b);
    }
    applyAccent();
    renderRail();
    renderCoordBar();
    renderProgress();
    renderPresentHud();
    renderStageNav();
    initTabs();
    initCounters();
    initReveal();
    collectSlides();
    window.addEventListener("scroll", markCurrentSlide, { passive: true });
    document.addEventListener("keydown", onKey);
    let wasPresent = false;
    try { wasPresent = sessionStorage.getItem("elqui-present") === "1"; } catch (e) { /* nada */ }
    if (wasPresent) setPresent(true);
  });
})();
