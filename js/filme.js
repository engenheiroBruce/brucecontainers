/* Bruce Containers · filme em destaque */
(() => {
  "use strict";
  const v = document.getElementById("filme-video"), tela = document.getElementById("filme-tela"), bt = document.getElementById("filme-play");
  if (!v || !tela || !bt) return;
  const P = "filme/filme-refugio-";
  const con = navigator.connection || {};
  const economia = con.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cheio = false;

  /* prévia silenciosa, só quando a seção aparece na tela */
  if (!economia && "IntersectionObserver" in window) {
    new IntersectionObserver(es => es.forEach(e => {
      if (cheio) return;
      if (e.isIntersecting) { if (!v.getAttribute("src")) v.src = P + "previa.mp4"; v.play().catch(() => {}); } else v.pause();
    }), { threshold: .25 }).observe(tela);
  }

  function assistir() {
    if (cheio) { v.play().catch(() => {}); return; }
    cheio = true;
    const leve = economia || /(^|-)[23]g$/.test(con.effectiveType || "") || Math.min(innerWidth, innerHeight) < 700;
    tela.classList.add("tocando");
    v.pause(); v.loop = false; v.muted = false; v.controls = true;
    v.setAttribute("aria-label", "Filme Bruce Containers");
    v.src = P + (leve ? "musica-720.mp4" : "musica-1080.mp4");
    v.play().catch(() => {});
  }
  bt.addEventListener("click", () => { assistir(); v.focus({ preventScroll: true }); });
  document.querySelectorAll("[data-filme]").forEach(a => a.addEventListener("click", assistir));

  /* enquanto o filme toca, a música de fundo do site para; depois volta */
  const fundo = document.getElementById("audio"), som = document.getElementById("som");
  let parei = false;
  v.addEventListener("play", () => { if (cheio && fundo && !fundo.paused) { parei = true; fundo.pause(); } });
  const voltar = () => { if (!parei) return; parei = false; if (som && !som.classList.contains("tocando")) som.click(); else fundo.play().catch(() => {}); };
  v.addEventListener("pause", () => { if (cheio) voltar(); });

  /* no fim, volta para a capa com o botão */
  v.addEventListener("ended", () => {
    if (!cheio) return;
    voltar();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    cheio = false; tela.classList.remove("tocando");
    v.controls = false; v.muted = true; v.loop = true;
    if (economia) { v.removeAttribute("src"); v.load(); } else { v.src = P + "previa.mp4"; v.play().catch(() => {}); }
  });
})();
