/* Bruce Containers · atendimento direto qualificado (WhatsApp) e página In Memoriam */
(() => {
  "use strict";
  const WA = "5519982811576";
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* ---------- Atendimento direto com o Eng. Bruce Flôres ---------- */
  document.querySelectorAll("[data-solucao]").forEach(b => b.addEventListener("click", () => { const s = document.querySelector("select[name=Solucao]"); if (s) { s.value = b.dataset.solucao; s.dispatchEvent(new Event("change", { bubbles: true })); } }));
  const SERV = [
    ["gold", "Projeto Exclusivo Customizado Gold"],
    ["premium", "Projeto Exclusivo Gold Premium · com aprovação na prefeitura"],
    ["silver", "Projeto Exclusivo Silver · instalações aparentes"],
    ["primeirolar", "Estudo Exclusivo Primeiro Lar · 8 pranchas A3, manual ilustrativo, filme de 90 s e ART · R$ 890,00"],
    ["obra", "Projeto + Execução da Obra"],
    ["hosp", "Pousada ou hotel em containers · projeto exclusivo e execução"],
    ["container", "Compra de container (Dry, High Cube, Reefer, Open Top)"],
    ["art", "Confecção de ART · precificação a combinar diretamente com o Eng. Bruce Flôres"],
    ["outro", "Outro serviço de engenharia (laudo, regularização, consultoria)"]
  ];
  let modal = null;
  /* Triagem rígida: o WhatsApp do Eng. Bruce só é liberado a quem tem interesse PLENO e TOTAL em fechar contrato.
     Cada pergunta tem respostas que qualificam (ok) e que não qualificam (não): uma única resposta que não qualifica bloqueia o contato. */
  const PERG = [
    { n: "dprazo", t: "Quando você pretende fechar o contrato?", o: [["ja", "Imediatamente, nos próximos 30 dias", 1], ["90", "Em até 90 dias", 1], ["pesq", "Ainda estou pesquisando, sem prazo definido", 0]] },
    { n: "dinv", t: "O investimento para o serviço já está definido?", o: [["res", "Sim, tenho o recurso reservado ou o financiamento aprovado", 1], ["neg", "Estou em fase final de aprovação do crédito", 1], ["nao", "Ainda não tenho o investimento definido", 0]] },
    { n: "ddec", t: "Quem decide a contratação?", o: [["eu", "Eu decido (ou decidimos juntos e já estamos de acordo)", 1], ["out", "Ainda preciso consultar outras pessoas", 0]] },
    { n: "dter", t: "Situação do terreno ou do local da obra", so: ["gold", "premium", "silver", "obra", "hosp"], o: [["doc", "Próprio e documentado (matrícula ou contrato)", 1], ["comp", "Em compra, com contrato assinado", 1], ["sem", "Ainda não tenho o terreno", 0]] },
    { n: "dprop", t: "Você está pronto para receber a proposta formal e assinar o contrato, com sinal e ART?", o: [["sim", "Sim, estou pronto para fechar", 1], ["talvez", "Quero apenas conhecer valores, por enquanto", 0]] }
  ];
  function abrir(pre) {
    if (!modal) montar();
    const r = modal.querySelector(`input[value="${pre}"]`); if (r) r.checked = true;
    modal.hidden = false; document.body.classList.add("sem-rolar");
    validar(); modal.querySelector("input[name=dnome]").focus();
  }
  function fechar() { modal.hidden = true; document.body.classList.remove("sem-rolar"); }
  function validar() {
    const q = s => modal.querySelector(s), sv = q("input[name=dserv]:checked");
    let completo = !!sv, barra = false;
    PERG.forEach(p => {
      const g = q(`[data-perg="${p.n}"]`), vale = !p.so || (sv && p.so.includes(sv.value));
      g.hidden = !vale; if (!vale) return;
      const m = q(`input[name=${p.n}]:checked`);
      if (!m) completo = false; else if (m.dataset.ok !== "1") barra = true;
    });
    const fone = (q("input[name=dfone]").value.match(/\d/g) || []).length;
    completo = completo && q("input[name=dnome]").value.trim().length > 2 && q("input[name=dcid]").value.trim().length > 2 && fone >= 10 && q("#dconf").checked;
    q(".dir-aviso").hidden = !barra;
    const ok = completo && !barra;
    q("#dir").disabled = !ok; return ok;
  }
  function montar() {
    modal = el("div", "dir-fundo"); modal.hidden = true;
    modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-labelledby", "dir-tit");
    const c = el("div", "dir-caixa");
    c.appendChild(el("button", "dir-x", "×")).setAttribute("aria-label", "Fechar");
    c.appendChild(el("p", "dir-sobre", "ATENDIMENTO DIRETO · EXCLUSIVO PARA FECHAMENTO DE CONTRATO"));
    c.appendChild(el("h3", null, "Fale diretamente com o <span>Eng. Bruce Flôres</span>")).id = "dir-tit";
    c.appendChild(el("p", "dir-txt", "Este canal é reservado exclusivamente a quem tem <b>interesse pleno e total em fechar contrato</b> de projeto, execução, compra de container, ART ou outro serviço de engenharia. Responda à ficha com sinceridade: o contato direto é liberado somente quando todas as respostas confirmam a decisão de contratar. Dúvidas, estimativas e informações técnicas são atendidas 24 horas pela Avrill, aqui no site."));
    const f = el("form", "dir-form"); f.noValidate = true;
    f.appendChild(el("p", "dir-rot", "Serviço que deseja contratar"));
    SERV.forEach(([v, t]) => { const l = el("label", "dir-op"); l.innerHTML = `<input type="radio" name="dserv" value="${v}"><span>${t}</span>`; f.appendChild(l); });
    PERG.forEach(p => {
      const g = el("fieldset", "dir-grupo"); g.dataset.perg = p.n;
      g.appendChild(el("legend", "dir-rot", p.t));
      p.o.forEach(([v, t, ok]) => { const l = el("label", "dir-op"); l.innerHTML = `<input type="radio" name="${p.n}" value="${v}" data-ok="${ok}"><span>${t}</span>`; g.appendChild(l); });
      f.appendChild(g);
    });
    f.appendChild(el("label", "dir-campo", '<span>Seu nome completo</span><input name="dnome" maxlength="80" autocomplete="name">'));
    f.appendChild(el("label", "dir-campo", '<span>Seu WhatsApp com DDD</span><input name="dfone" maxlength="20" inputmode="tel" autocomplete="tel">'));
    f.appendChild(el("label", "dir-campo", '<span>Cidade e UF da obra ou do serviço</span><input name="dcid" maxlength="80">'));
    f.appendChild(el("label", "dir-conf", '<input type="checkbox" id="dconf"><span>Declaro, para todos os fins, que tenho <b>interesse pleno e total em fechar contrato</b> do serviço selecionado, que as informações acima são verdadeiras e que estou ciente de que a <b>precificação definitiva é apresentada somente após a avaliação técnica exímia do Eng. Bruce Flôres</b>, em orçamento prévio, discriminado e por escrito (CDC, art. 40).</span>'));
    const av = el("div", "dir-aviso", "<b>Agradecemos imensamente o seu interesse.</b> Pelas respostas, este ainda não é o momento do atendimento direto com o Eng. Bruce Flôres, que é reservado a quem já está pronto para fechar contrato. Com todo o prazer, a Avrill tira as suas dúvidas agora, 24 horas, e você pode enviar o seu croqui para avaliação. Quando a decisão estiver tomada, este canal estará à sua espera.<span class=\"dir-acoes\"><button type=\"button\" class=\"btn\" data-av=\"chat\">Tirar dúvidas com a Avrill</button><a class=\"btn\" href=\"#croqui\" data-av=\"croqui\">Enviar meu croqui</a></span>");
    av.hidden = true; f.appendChild(av);
    const b = el("button", "btn chat-wa", "Abrir conversa no WhatsApp"); b.type = "submit"; b.id = "dir"; f.appendChild(b);
    f.appendChild(el("p", "dir-nota", "Liberado somente com a ficha completa e todas as respostas de fechamento. Você será direcionado ao WhatsApp comercial (19) 9 8281-1576 com a sua solicitação já redigida."));
    c.appendChild(f); modal.appendChild(c); document.body.appendChild(modal);
    f.addEventListener("input", validar); f.addEventListener("change", validar);
    av.addEventListener("click", e => {
      const x = e.target.closest("[data-av]"); if (!x) return;
      fechar(); if (x.dataset.av === "chat") { e.preventDefault(); try { window.BC_chat && window.BC_chat.abrir(); } catch (_) {} }
    });
    f.addEventListener("submit", e => {
      e.preventDefault(); if (!validar()) return;
      const sv = SERV.find(s => s[0] === f.querySelector("input[name=dserv]:checked").value)[1];
      const resp = PERG.filter(p => !f.querySelector(`[data-perg="${p.n}"]`).hidden).map(p => { const m = f.querySelector(`input[name=${p.n}]:checked`); return "• " + p.t + " " + m.nextElementSibling.textContent; }).join("\n");
      const txt = `Olá, Eng. Bruce Flôres! Sou ${f.dnome.value.trim()}, de ${f.dcid.value.trim()} (WhatsApp ${f.dfone.value.trim()}). Tenho interesse pleno e total em fechar contrato de: ${sv}.\n${resp}\nVim pelo site da Bruce Containers e gostaria de receber a proposta formal.`;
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
