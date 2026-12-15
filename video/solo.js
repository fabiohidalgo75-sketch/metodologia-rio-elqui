/* Modo reproductor: la página muestra solo su video animado (canvas) y conversa con la vista 3D que la incrusta.
 * Parámetros: ?c=N (capítulo, desde 1) · &modo=panel (sin subtítulos, repite el capítulo) · &modo=cine (completo, avanza solo). */
(function () {
  "use strict";
  const A = window.ElquiAtlas, base = A.Player, q = new URLSearchParams(location.search);
  const modo = q.get("modo") || "cine";
  let main = null, root = null, hold = null, last = -1;
  const send = (m) => { if (window.parent !== window) window.parent.postMessage(Object.assign({ elquiVideo: true }, m), location.origin); };
  A.Player = function (opt) {
    const prev = opt.onScene;
    opt.onScene = function (i, s) { if (prev) prev(i, s); if (opt === mainOpt) { last = i; send({ type: "scene", i }); } };
    const p = base(opt);
    if (!main) { main = p; mainOpt = opt; root = typeof opt.root === "string" ? document.querySelector(opt.root) : opt.root; }
    return p;
  };
  let mainOpt = null;
  function span(i) { let a = 0; for (let k = 0; k < i; k++) a += main.scenes[k].d; return [a, a + main.scenes[i].d]; }
  function seek(i) { if (!main || i < 0 || i >= main.scenes.length) return; main.seekScene(i); if (modo === "panel") hold = i; }
  function playing(v) { if (main && main.playing !== v) main.toggle(); }
  window.addEventListener("message", (ev) => {
    if (ev.origin !== location.origin || !ev.data || !ev.data.elquiVideo) return;
    const d = ev.data;
    if (d.type === "seek") seek(d.i);
    else if (d.type === "play") playing(true);
    else if (d.type === "pause") playing(false);
  });
  document.addEventListener("DOMContentLoaded", () => {
    if (!root) return;
    document.body.prepend(root);
    root.classList.add("solo-frame");
    document.body.classList.add("modo-" + modo);
    if (modo === "panel") { const cc = root.querySelector('[data-p="cc"]'); if (cc) cc.click(); }
    const c = Math.max(1, parseInt(q.get("c") || "1", 10));
    seek(c - 1);
    (function loop() {
      if (hold !== null && main.playing) { const [a, b] = span(hold); if (main.t >= b - 0.02 || main.t < a) main.t = a + 0.001; }
      requestAnimationFrame(loop);
    })();
    // en modo panel, saltar de capítulo con la barra del video cambia el capítulo que se repite
    root.querySelectorAll(".player-chapters button, .player-labels span").forEach((b, k, all) => {
      const n = main.scenes.length; b.addEventListener("click", () => { if (modo === "panel") hold = k % n; });
    });
    send({ type: "ready", n: main.scenes.length });
  });
})();
