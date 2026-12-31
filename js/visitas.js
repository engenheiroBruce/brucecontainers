/* contagem de visitas */
(() => {
  const URLC = "https://visitas.brucecontainers.workers.dev/", SAL = "brucecontainers-visitas-2026", G = "visitas_k", TIT = "Bruce Containers";
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };
  const env = o => fetch(URLC, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o), keepalive: true });
  const chave = ls.get(G), pedir = /[?&]visitas\b/.test(location.search);
  if (!chave && !pedir) {
    let id = ""; const novo = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, "0")).join("");
    try { id = sessionStorage.getItem("vis") || novo(); sessionStorage.setItem("vis", id); } catch (e) { id = novo(); }
    const pg = location.pathname.replace(/index\.html$|\.html$/g, "").replace(/^\/+|\/+$/g, "") || "inicio", camp = (new URLSearchParams(location.search).get("utm_source") || "").slice(0, 40);
    let ref = ""; try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h; } catch (e) { }
    env({ a: "v", i: id, p: pg, r: camp || ref }).catch(() => { });
    let ini = document.hidden ? 0 : Date.now();
    document.addEventListener("visibilitychange", () => { if (document.hidden && ini) { const s = Math.round((Date.now() - ini) / 1000); ini = 0; if (s > 0) env({ a: "t", i: id, s }).catch(() => { }); } else if (!document.hidden) ini = Date.now(); });
    window.BC_contato = (nome, cid, acao) => { if (nome) env({ a: "c", n: nome, c: cid || "", o: acao }).catch(() => { }); };
    return;
  }
  const nf = new Intl.NumberFormat("pt-BR"), box = document.createElement("div"), raiz = box.attachShadow({ mode: "closed" }), css = new CSSStyleSheet();
  css.replaceSync(`:host{all:initial;position:fixed;z-index:2147483000;top:78px;right:12px}*{box-sizing:border-box;font-family:Barlow,"Segoe UI",Arial,sans-serif}
  .c{width:224px;background:#0D192A;color:#F5F6F8;border:1.5px solid #F28A1E;border-radius:14px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
  .t{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;letter-spacing:.06em}.t div{display:flex;gap:2px}
  button{cursor:pointer;border:0;border-radius:8px;background:transparent;color:inherit;font-size:16px;line-height:1;min-width:28px;min-height:28px}button:focus-visible{outline:2px solid #F28A1E}
  .g{font-size:44px;font-weight:800;line-height:1.05;color:#F28A1E;font-variant-numeric:tabular-nums}.s{font-size:12.5px;opacity:.85;margin-bottom:8px}
  .l{display:flex;justify-content:space-between;font-size:14px;padding:4px 0;border-top:1px solid rgba(255,255,255,.16)}.l b{font-variant-numeric:tabular-nums}
  .mini{background:#0D192A;color:#F5F6F8;border:1.5px solid #F28A1E;border-radius:99px;padding:8px 14px;font-size:14px;font-weight:700}
  input{width:100%;margin:8px 0;padding:9px;border-radius:8px;border:1px solid #F28A1E;font-size:15px;color:#111;background:#fff}.ok{width:100%;margin-top:8px;background:#F28A1E;color:#0D192A;font-weight:700;font-size:14px;padding:9px}
  p{font-size:13px;line-height:1.4;margin:6px 0 0}
  .tela{position:fixed;inset:0;background:#0D192A;color:#F5F6F8;overflow:auto;padding:18px max(14px,calc(50vw - 640px)) 40px;font-size:14px}
  .cab{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px}h1{font-size:22px;margin:0}h2{font-size:15px;margin:0 0 8px;color:#F28A1E}
  .per{display:flex;flex-wrap:wrap;gap:6px}.per button{border:1px solid rgba(255,255,255,.16);padding:8px 12px;font-size:14px}.per button.on{background:#F28A1E;color:#0D192A;font-weight:700}
  .nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px}.q{border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:12px}.q b{display:block;font-size:26px;color:#F28A1E;font-variant-numeric:tabular-nums}.q span{font-size:12.5px;opacity:.85}
  .grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:12px;margin-bottom:12px}.larga{margin-bottom:12px}
  .r{margin:7px 0}.q .r b{display:inline;font-size:14px;color:inherit}.q .r span{font-size:13.5px;opacity:1}.r div:first-child{display:flex;justify-content:space-between;gap:10px}.bar{height:6px;border-radius:4px;background:rgba(255,255,255,.16);margin-top:3px;overflow:hidden}.bar i{display:block;height:100%;background:#F28A1E}
  .col{display:flex;align-items:flex-end;gap:3px;height:120px}.col div{flex:1;min-width:4px;max-width:64px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:10px}.col i{display:block;width:100%;background:#F28A1E;border-radius:3px 3px 0 0;min-height:1px}.col span{opacity:.8;height:14px;white-space:nowrap}
  .rol{overflow:auto;max-height:520px}table{border-collapse:collapse;width:100%;min-width:900px;font-size:13px}th,td{text-align:left;padding:7px 8px;border-bottom:1px solid rgba(255,255,255,.16);vertical-align:top}th{position:sticky;top:0;background:#0D192A;color:#F28A1E}td.n{white-space:nowrap;font-variant-numeric:tabular-nums}`);
  raiz.adoptedStyleSheets = [css]; document.documentElement.append(box);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const NOMES = {"inicio": "Início", "esboco": "Meu esboço", "projetos-exclusivos": "Projetos exclusivos", "memoria": "In Memoriam", "privacidade": "Privacidade", "obrigado": "Obrigado", "404": "Página não encontrada"}, nomePg = p => p.split(" > ").map(x => NOMES[x] || x).join(" › ");
  let paisN; try { paisN = new Intl.DisplayNames(["pt-BR"], { type: "region" }); } catch (e) { } const pais = c => { try { return c && c !== "??" ? paisN.of(c) : "Não informado"; } catch (e) { return c; } };
  const hora = t => new Date(t).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const tempo = s => s < 1 ? "menos de 1 s" : s < 60 ? Math.round(s) + " s" : Math.floor(s / 60) + " min " + Math.round(s % 60) + " s";
  let mini = ls.get("visitas_mini") === "1", dados = null, cheia = 0, sair = false;
  const topo = (c, bts) => { const t = el("div", "t"); t.append(el("span", "", "VISITAS")); const d = el("div"); bts.forEach(([x, tit, f]) => { const b = el("button", "", x); b.type = "button"; b.title = tit; b.setAttribute("aria-label", tit); b.onclick = f; d.append(b); }); t.append(d); c.append(t); };
  const abrir = n => { cheia = n; ler(); };
  const mostrar = () => {
    if (cheia) return completo();
    raiz.replaceChildren();
    if (mini) { const b = el("button", "mini", "Hoje: " + (dados ? nf.format(dados.hoje.s) : "…")); b.title = "Abrir o contador"; b.onclick = () => { mini = false; ls.set("visitas_mini", "0"); mostrar(); }; raiz.append(b); return; }
    const c = el("div", "c"), aviso = el("p", "", "");
    topo(c, [["↻", "Atualizar", ler], ["–", "Minimizar", () => { mini = true; ls.set("visitas_mini", "1"); mostrar(); }], ["×", "Sair deste navegador", () => { if (sair) { ls.del(G); box.remove(); } else { sair = true; aviso.textContent = "Toque de novo no × para sair. Depois será preciso digitar a senha."; setTimeout(() => { sair = false; aviso.textContent = ""; }, 6000); } }]]);
    if (!dados) c.append(el("p", "", "Carregando…")); else {
      c.append(el("div", "g", nf.format(dados.hoje.s)), el("div", "s", "visitas hoje · " + nf.format(dados.agora) + " no site agora"));
      [["Ontem", dados.ontem], ["7 dias", dados.sete], ["30 dias", dados.trinta], ["Total", dados.total]].forEach(([n, v]) => { const l = el("div", "l"); l.append(el("span", "", n), el("b", "", nf.format(v.s))); c.append(l); });
      const b = el("button", "ok", "Ver painel completo"); b.onclick = () => abrir(1); c.append(b);
    }
    c.append(aviso); raiz.append(c);
  };
  const completo = () => {
    const D = dados, velho = raiz.querySelector(".tela"), rolagem = velho ? velho.scrollTop : 0; if (!D || !D.visitas) return;
    raiz.replaceChildren(); const t = el("div", "tela"), cab = el("div", "cab"), per = el("div", "per"); cab.append(el("h1", "", "Visitas · " + TIT));
    [[1, "Hoje"], [7, "7 dias"], [30, "30 dias"], [90, "90 dias"]].forEach(([n, x]) => { const b = el("button", cheia === n ? "on" : "", x); b.onclick = () => abrir(n); per.append(b); });
    const f = el("button", "", "× Fechar"); f.onclick = () => { cheia = 0; mostrar(); }; per.append(f); cab.append(per); t.append(cab);
    const ns = el("div", "nums"); [[D.agora, "no site agora"], [D.res.v, "visitas no período"], [D.res.n, "páginas vistas"], [tempo(D.res.seg), "tempo médio"], [D.contatos.length, "pessoas que se identificaram"], [D.total.s, "visitas desde " + (D.desde || "").split("-").reverse().join("/")]].forEach(([v, x]) => { const q = el("div", "q"); q.append(el("b", "", typeof v === "number" ? nf.format(v) : v), el("span", "", x)); ns.append(q); }); t.append(ns);
    const colunas = (tit, l) => { const q = el("div", "q"), c = el("div", "col"), m = Math.max(1, ...l.map(x => x.n)); l.forEach((x, i) => { const d = el("div"), b = el("i"); b.style.height = x.n / m * 88 + "px"; d.title = x.k + ": " + x.n; d.append(el("span", "", x.n || ""), b, el("span", "", l.length > 14 && i % 3 ? "" : x.k)); c.append(d); }); q.append(el("h2", "", tit), c); return q; };
    const g1 = el("div", "grade"), hs = Array.from({ length: 24 }, (_, i) => ({ k: i + "h", n: (D.horas.find(x => +x.k === i) || { n: 0 }).n })); g1.append(colunas("Visitas por dia", D.dias.map(x => ({ k: x.k.slice(8) + "/" + x.k.slice(5, 7), n: x.n }))), colunas("Horário de entrada", hs)); t.append(g1);
    const g2 = el("div", "grade"); [["Cidades", D.cidades], ["Estados", D.estados], ["Países", D.paises.map(x => ({ k: pais(x.k), n: x.n }))], ["De onde vieram", D.origens], ["Aparelhos", D.aparelhos], ["Navegadores", D.navegadores]].forEach(([tit, l]) => { const q = el("div", "q"); q.append(el("h2", "", tit)); if (!l.length) q.append(el("p", "", "Ainda sem visitas.")); const m = Math.max(1, ...l.map(x => x.n)); l.forEach(x => { const r = el("div", "r"), a = el("div"), b = el("div", "bar"), i = el("i"); a.append(el("span", "", x.k), el("b", "", nf.format(x.n))); i.style.width = x.n / m * 100 + "%"; b.append(i); r.append(a, b); q.append(r); }); g2.append(q); }); t.append(g2);
    const tabela = (tit, cs, ls2, vazio) => { const q = el("div", "q larga"); q.append(el("h2", "", tit)); if (!ls2.length) { q.append(el("p", "", vazio)); return q; } const w = el("div", "rol"), tb = el("table"), h = el("tr"); cs.forEach(x => h.append(el("th", "", x))); tb.append(h); ls2.forEach(l => { const tr = el("tr"); l.forEach((x, i) => tr.append(el("td", i ? "" : "n", x))); tb.append(tr); }); w.append(tb); q.append(w); return q; };
    if (true) t.append(tabela("Quem se identificou no site", ["Data e hora", "Nome", "Cidade informada", "O que fez"], D.contatos.map(x => [hora(x.t), x.nome, x.cid || "-", x.acao]), "Ninguém preencheu esboço, croqui, prévia ou pedido neste período."));
    t.append(tabela("Cada visita, da mais nova para a mais antiga", ["Entrada", "Cidade", "Estado", "País", "Veio de", "Aparelho", "Navegador", "Tempo", "Páginas vistas"], D.visitas.map(x => [hora(x.t), x.cid, x.uf, pais(x.pais), x.ori, x.ap, x.nav, tempo(x.seg), nomePg(x.pgs)]), "Ainda sem visitas neste período."));
    t.append(el("p", "", "A localização é aproximada, dada pela internet da pessoa; pode mostrar a cidade vizinha ou a da operadora. As suas próprias visitas neste navegador não entram na conta. Cada visita fica guardada por 90 dias; os totais continuam."));
    raiz.append(t); t.scrollTop = rolagem;
  };
  const erro = t => { cheia = 0; raiz.replaceChildren(); const c = el("div", "c"); topo(c, [["↻", "Tentar de novo", ler], ["×", "Fechar", () => box.remove()]]); c.append(el("p", "", t)); raiz.append(c); };
  const ler = async () => { try { const r = await env({ a: "n", k: ls.get(G), x: cheia }); if (r.status === 401 || r.status === 409) { ls.del(G); cheia = 0; return senha("A senha mudou. Digite de novo."); } if (r.status === 429) return erro("Muitas tentativas de senha. Aguarde 15 minutos."); if (!r.ok) throw 0; dados = await r.json(); mostrar(); } catch (e) { if (!dados) erro("Sem conexão com o contador."); } };
  const deriva = async s => { const b = new TextEncoder(), k = await crypto.subtle.importKey("raw", b.encode(s), "PBKDF2", false, ["deriveBits"]); return [...new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: b.encode(SAL), iterations: 310000 }, k, 256))].map(x => x.toString(16).padStart(2, "0")).join(""); };
  const vigiar = () => setInterval(() => { if (!document.hidden && ls.get(G)) ler(); }, 60000);
  const senha = (msg, criar) => {
    raiz.replaceChildren(); const c = el("form", "c"); topo(c, [["×", "Fechar", () => box.remove()]]);
    const m = el("p", "", msg || "Digite a sua senha."), i = el("input"), i2 = el("input"), b = el("button", "ok", criar ? "Criar senha" : "Entrar");
    i.type = i2.type = "password"; i.placeholder = "Senha"; i.setAttribute("aria-label", "Senha"); i2.placeholder = "Repita a senha"; i2.setAttribute("aria-label", "Repita a senha"); i.autocomplete = i2.autocomplete = criar ? "new-password" : "current-password";
    c.append(m, i); if (criar) c.append(i2); c.append(b);
    c.onsubmit = async ev => {
      ev.preventDefault(); if (i.value.length < 8) return m.textContent = "Use pelo menos 8 caracteres."; if (criar && i.value !== i2.value) return m.textContent = "As duas senhas estão diferentes.";
      b.disabled = true; m.textContent = "Conferindo…";
      try { const k = await deriva(i.value), r = await env({ a: "n", k, c: criar ? 1 : 0 }); if (r.status === 409) return senha("Primeiro acesso: crie a sua senha.", true); if (r.ok) { ls.set(G, k); dados = await r.json(); vigiar(); return mostrar(); } m.textContent = r.status === 429 ? "Muitas tentativas. Aguarde 15 minutos." : "Senha incorreta."; } catch (e) { m.textContent = "Sem conexão com o contador."; }
      b.disabled = false;
    };
    raiz.append(c); i.focus();
  };
  (async () => { if (ls.get(G)) { mostrar(); await ler(); vigiar(); } else { try { const r = await (await env({ a: "e" })).json(); r.nova ? senha("Primeiro acesso: crie a sua senha (8 caracteres ou mais).", true) : senha(); } catch (e) { erro("Sem conexão com o contador."); } } })();
})();
