/* Bruce Containers · atendimento direto qualificado (WhatsApp) e página In Memoriam */
(() => {
  "use strict";
  const WA = "5519982811576";
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ---------- Atendimento direto com o Eng. Bruce Flôres ---------- */
  const SERV = [
    ["gold", "Projeto Exclusivo Customizado Gold"],
    ["obra", "Projeto + Execução da Obra"],
    ["hosp", "Pousada ou hotel em containers · projeto exclusivo e execução"],
    ["container", "Compra de container (Dry, High Cube, Reefer, Open Top)"],
    ["art", "Confecção de ART · precificação a combinar diretamente com o Eng. Bruce Flôres"],
    ["outro", "Outro serviço de engenharia (laudo, regularização, consultoria)"]
  ];
  let modal = null;
  function abrir(pre) {
    if (!modal) montar();
    const r = modal.querySelector(`input[value="${pre}"]`); if (r) r.checked = true;
    modal.hidden = false; document.body.classList.add("sem-rolar");
    validar(); modal.querySelector("input[name=dnome]").focus();
  }
  function fechar() { modal.hidden = true; document.body.classList.remove("sem-rolar"); }
  function validar() {
    const ok = modal.querySelector("input[name=dserv]:checked") && modal.querySelector("input[name=dnome]").value.trim().length > 2 &&
      modal.querySelector("input[name=dcid]").value.trim().length > 2 && modal.querySelector("#dconf").checked;
    modal.querySelector("#dir").disabled = !ok; return ok;
  }
  function montar() {
    modal = el("div", "dir-fundo"); modal.hidden = true;
    modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-labelledby", "dir-tit");
    const c = el("div", "dir-caixa");
    c.appendChild(el("button", "dir-x", "×")).setAttribute("aria-label", "Fechar");
    c.appendChild(el("p", "dir-sobre", "ATENDIMENTO DIRETO · EXCLUSIVO PARA CONTRATAÇÃO"));
    c.appendChild(el("h3", null, "Fale diretamente com o <span>Eng. Bruce Flôres</span>")).id = "dir-tit";
    c.appendChild(el("p", "dir-txt", "Este canal é reservado a quem tem <b>interesse real e imediato em contratar</b> um dos nossos serviços. Dúvidas gerais, estimativas e informações técnicas são atendidas 24 horas pela Avrill, nossa assistente, aqui no site."));
    const f = el("form", "dir-form"); f.noValidate = true;
    f.appendChild(el("p", "dir-rot", "Serviço que deseja contratar"));
    SERV.forEach(([v, t]) => { const l = el("label", "dir-op"); l.innerHTML = `<input type="radio" name="dserv" value="${v}"><span>${t}</span>`; f.appendChild(l); });
    f.appendChild(el("label", "dir-campo", '<span>Seu nome</span><input name="dnome" maxlength="80" autocomplete="name">'));
    f.appendChild(el("label", "dir-campo", '<span>Cidade e UF da obra ou do serviço</span><input name="dcid" maxlength="80">'));
    f.appendChild(el("label", "dir-conf", '<input type="checkbox" id="dconf"><span>Declaro que tenho interesse real em contratar o serviço selecionado e estou ciente de que a <b>precificação definitiva é apresentada somente após a avaliação técnica exímia do Eng. Bruce Flôres</b>, em orçamento prévio, discriminado e por escrito (CDC, art. 40).</span>'));
    const b = el("button", "btn chat-wa", "Abrir conversa no WhatsApp"); b.type = "submit"; b.id = "dir"; f.appendChild(b);
    f.appendChild(el("p", "dir-nota", "Você será direcionado ao WhatsApp comercial (19) 9 8281-1576 com a sua solicitação já redigida."));
    c.appendChild(f); modal.appendChild(c); document.body.appendChild(modal);
    f.addEventListener("input", validar); f.addEventListener("change", validar);
    f.addEventListener("submit", e => {
      e.preventDefault(); if (!validar()) return;
      const sv = SERV.find(s => s[0] === f.querySelector("input[name=dserv]:checked").value)[1];
      const txt = `Olá, Eng. Bruce Flôres! Sou ${f.dnome.value.trim()}, de ${f.dcid.value.trim()}. Tenho interesse real em contratar: ${sv}. Vim pelo site da Bruce Containers e gostaria de dar andamento.`;
      try { sessionStorage.setItem("bc_qual", "1"); } catch (_) {}
      window.open(`https://wa.me/${WA}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
      fechar();
    });
    c.querySelector(".dir-x").addEventListener("click", fechar);
    modal.addEventListener("click", e => { if (e.target === modal) fechar(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) fechar(); });
  }
  const flut = el("a", "wa-direto", '<span class="wa-ic" aria-hidden="true">✆</span><span>Contratar com o Eng. Bruce</span>');
  flut.href = "#"; flut.dataset.direto = "gold"; document.body.appendChild(flut);
  document.addEventListener("click", e => { const a = e.target.closest("[data-direto]"); if (a) { e.preventDefault(); abrir(a.dataset.direto); } });

  /* ---------- In Memoriam ---------- */
  const lista = document.getElementById("mem-lista");
  if (lista) {
    const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    fetch("memoria/memoria.json?" + Date.now(), { cache: "no-store" }).then(r => r.json()).then(j => {
      const p = (j.pessoas || []).filter(x => x && x.nome);
      if (!p.length) { lista.appendChild(el("p", "mem-vazio", "Em breve, as histórias das pessoas que construíram o nosso caminho.")); return; }
      p.forEach(x => {
        const a = el("article", "mem-card");
        const foto = /^[\w.-]+\.(jpe?g|png|webp)$/i.test(x.foto || "") ? `memoria/${x.foto}` : "";
        let t = String(x.texto || ""); if (t.replace(/\*\*|__/g, "").length > 1000) t = t.slice(0, 1000);
        const rico = esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/__(.+?)__/g, '<span class="mem-dest">$1</span>');
        if (!foto) a.classList.add("sem-img");
        a.innerHTML = (foto ? `<figure><img src="${foto}" alt="${esc(x.nome)}" loading="lazy"></figure>` : "") +
          `<div class="mem-txt">${foto ? "" : '<p class="mem-cruz" aria-hidden="true">✝</p>'}${x.titulo ? `<p class="mem-tit">${esc(x.titulo)}</p>` : ""}<h3>${esc(x.nome)}</h3>${x.periodo ? `<p class="mem-per">${esc(x.periodo)}</p>` : ""}${x.relacao ? `<p class="mem-rel">${esc(x.relacao)}</p>` : ""}<p class="mem-hist">${rico}</p>${x.assinatura ? `<p class="mem-ass">${esc(x.assinatura)}</p>` : ""}</div>`;
        lista.appendChild(a);
      });
    }).catch(() => lista.appendChild(el("p", "mem-vazio", "Não foi possível carregar as homenagens agora. Tente novamente em instantes.")));
  }
})();
