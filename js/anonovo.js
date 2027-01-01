/* Bruce Containers · mensagem de Ano Novo */
(() => {
  "use strict";
  const v = document.getElementById("ano-video"), fundo = document.getElementById("audio"), som = document.getElementById("som");
  if (!v) return;
  v.poster = matchMedia("(max-width:700px)").matches ? "filme/ano-novo-2027-celular.jpg" : "filme/ano-novo-2027.jpg";
  let parei = false;
  /* a música do site para enquanto a mensagem toca e volta depois */
  v.addEventListener("play", () => { if (fundo && !fundo.paused) { parei = true; fundo.pause(); } });
  v.addEventListener("pause", () => { if (!parei) return; parei = false; if (som && !som.classList.contains("tocando")) som.click(); else fundo.play().catch(() => {}); });
})();
