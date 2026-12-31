/* Bruce Containers · atendimento 24h */
(function () {
  const C = window.BC_CONFIG, D = window.BC_DADOS;
  const $ = s => document.querySelector(s);
  const norm = t => (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s'.,-]/g, " ").replace(/\s+/g, " ").trim();
  const fmt = n => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  const brl = n => "R$ " + Math.round(n).toLocaleString("pt-BR");
  const K = () => window.BC_CAMBIO;
  const preencher = s => s.replace(/\{wa\}/g, C.whatsappExibicao).replace(/\{email\}/g, C.email)
    .replace(/\{cu:(\w+)\}/g, (_, id) => "<b>" + K().faixa(K().container(id, false)) + "</b>")
    .replace(/\{cn:(\w+)\}/g, (_, id) => "<b>" + K().faixa(K().container(id, true)) + "</b>")
    .replace(/\{m2:(\w+)\}/g, (_, p) => { const r = C.precos.execucaoM2[p]; return r ? "<b>" + brl(r[0]) + " a " + brl(r[1]) + " por m²</b>" : ""; })
    .replace(/\{dolar\}/g, () => "<b>" + K().dolar() + "</b>");

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 9;
    const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; }
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }

  let kbc = null, kbn = 0;
  const KB = () => { if (!kbc || kbn !== D.kb.length) { kbc = D.kb.map(e => ({ ...e, kn: e.k.map(norm) })); kbn = D.kb.length; } return kbc; };
  function buscar(texto) {
    const t = " " + norm(texto) + " ", toks = t.trim().split(" ");
    const res = [];
    for (const e of KB()) {
      let sc = 0;
      for (const k of e.kn) {
        const w = k.split(" ").length;
        if (t.includes(" " + k + " ") || (w > 1 && t.includes(k))) sc += w * 2 + 1;
        else if (w === 1 && k.length >= 5 && toks.some(x => x.length >= 5 && lev(x, k) <= 1)) sc += 1.5;
      }
      if (sc > 0) res.push({ e, sc });
    }
    res.sort((a, b) => b.sc - a.sc);
    return res;
  }

  /* ---------- cálculos rápidos dentro da conversa ---------- */
  function calcular(texto) {
    const t = norm(texto);
    let m = t.match(/(\d+)\s*(?:x\s*)?(?:containers?|conteiners?|modulos?)?\s*(?:de\s*)?(10|20|40)\s*(?:pes|')?\s*(hc|high cube|dc|dry)?/);
    if (m && /(m2|metro|area|quanto|custa|cabe|tamanho|preco|valor)/.test(t) && /(container|conteiner|modulo|pes|hc|dry)/.test(t)) {
      const n = +m[1], p = m[2], hc = m[3] ? /h/.test(m[3]) : (p !== "10" && /hc|high|alto/.test(t));
      const f = D.fichas.find(x => x.id === p + (hc ? "HC" : "DC")) || D.fichas.find(x => x.id === p + "DC");
      const ext = n * f.areaExt, util = n * f.util.area;
      const pr = C.precos.execucaoM2;
      return `Cálculo para <b>${n} × ${f.nome}</b>:<br>• Área construída (externa): <b>${fmt(ext)} m²</b><br>• Área interna bruta: ${fmt(n * f.areaInt)} m²<br>• Área útil acabada (padrão Bruce Containers): <b>≈ ${fmt(util)} m²</b>, pé-direito livre ≈ ${f.util.pd.toFixed(2).replace(".", ",")} m<br>• Pré-avaliação indicativa de execução completa: <b>${brl(ext * pr.essencial[0])} a ${brl(ext * pr.premium[1])}</b> (do essencial ao premium, sem terreno, fundação e taxas).<br>Unindo módulos lado a lado, a área cresce sem perder largura útil: o vão central integrado fica com até ~4,8 m. O valor definitivo é apresentado no Orçamento Analítico do Eng. Bruce Flôres, após a análise técnica do seu croqui.`;
    }
    m = t.match(/calha.*?(\d+[.,]?\d*)\s*m2|(\d+[.,]?\d*)\s*m2.*calha/);
    if (m) {
      const A = parseFloat((m[1] || m[2]).replace(",", ".")), I = 150, Q = I * A / 60;
      return `Pré-dimensionamento pela <b>NBR 10844</b>, com intensidade de projeto I = ${I} mm/h (referência para o interior paulista, período de retorno de 5 anos — no projeto uso a intensidade oficial da sua cidade):<br>Q = I·A/60 = ${I} × ${fmt(A)} / 60 = <b>${fmt(Q)} L/min</b>.<br>Depois verifico a seção da calha por Manning (n = 0,011 para metal, declividade ≥ 0,5%) e os condutores verticais pelo ábaco da norma. Esse cálculo completo entra no projeto executivo.`;
    }
    return null;
  }


  /* ---------- referência do dia para um container específico ---------- */
  function precoContainer(texto) {
    const t = norm(texto);
    if (!/(quanto custa|quanto sai|quanto fica|quanto e|quanto esta|preco|valor|custa|cotacao)/.test(t)) return null;
    if (/(casa|obra|construir|construcao|m2|metro|execu|projeto|reforma|frete|entrega|aluguel|alugar|locacao)/.test(t)) return null;
    const m = t.match(/\b(10|20|40)\s*(?:pes|')?/); if (!m || !/(container|conteiner|pes|hc|high|dry|reefer|open|'|dc|ot|rf)/.test(t)) return null;
    const tipo = /reefer|refriger|rf\b/.test(t) ? "RF" : /open|ot\b/.test(t) ? "OT" : /hc|high|alto/.test(t) ? "HC" : "DC";
    let id = m[1] + tipo; if (id === "40RF" || id === "10HC") id = id === "10HC" ? "10DC" : "40RF";
    const f = D.fichas.find(x => x.id === id) || D.fichas.find(x => x.id === m[1] + "DC"); if (!f) return null;
    const q = (t.match(/^(?:quero\s+|preciso\s+de\s+|sao\s+)?(\d{1,2})\s*(?:x\s*)?(?:containers?|conteiners?|unidades?|modulos?|de\b)/) || [])[1] | 0;
    const K = window.BC_CAMBIO, u = K.container(f.id, false), nv = K.container(f.id, true);
    const tot = q > 1 ? `<br>Para <b>${q} unidades</b>: usados ${u ? "<b>" + K.faixa([u[0] * q, u[1] * q]) + "</b>" : "sob consulta"}${nv ? "; novos <b>" + K.faixa([nv[0] * q, nv[1] * q]) + "</b>" : ""}.` : "";
    return `Com imenso prazer. Esta é a referência de hoje para o <b>${f.nome}</b>:<br>• Usado, com vistoria técnica (classes A/B): {cu:${f.id}}<br>• Novo (one trip): {cn:${f.id}}${tot}<br>Valores de saída do pátio, sem frete e sem descarga, para unidade ISO 668 com placa CSC e vistoria estrutural (longarinas, travessas, cantoneiras, piso e vedação). O container é um ativo cotado em dólar pelos armadores e depósitos; por isso a referência em reais é indexada à <b>PTAX do Banco Central</b> (hoje, {dolar}) por um fator cambial variável, travado na banda técnica de <b>±15%</b>: o preço acompanha o câmbio com precisão, sem saltos que distorçam a sua decisão.<br><i>Pré-avaliação indicativa e não vinculante. A cotação definitiva, com classe, disponibilidade, nota fiscal, frete e descarga, é emitida pessoalmente pelo Eng. Bruce Flôres.</i>`;
  }

  /* ---------- viabilidade de aprovação por município ---------- */
  const NAO_CIDADE = /^(prefeitura|minha cidade|meu terreno|terreno|condominio|container|conteiner|casa|lote|zona rural|area rural|sitio|chacara|projeto|obra|sp|sao paulo estado|brasil|cidade)$/;
  function municipio(txt) {
    const t = norm(txt);
    if (!/(aprova|prefeitura|alvara|legaliz|regulariz|habite|permitid|constru|instal|colocar|aceita|liberad|licenc)/.test(t)) return null;
    const re = /(?:^|\s)(?:em|no|na|de|da|do|para|pra)\s+([A-Za-zÀ-ú][A-Za-zÀ-ú'. ]{2,40})/gi; let cid = null, uf = "", mm;
    const VERBOS = /\s+(aprova|aceita|permite|libera|autoriza|deixa|pode|e|é|tambem|também|sim|mesmo|ai|aí)(\s.*)?$/i;
    while ((mm = re.exec(txt))) {
      re.lastIndex = mm.index + mm[0].length - mm[1].length;
      let c = mm[1].split(/[?.!,;]/)[0].replace(VERBOS, "").trim().replace(/^(cidade de|municipio de|município de|prefeitura de|prefeitura da|prefeitura do)\s+/i, "");
      const resto = txt.slice(mm.index + mm[0].length).match(/^\s*[-\/]\s*([A-Za-z]{2})\b/);
      if (c && !NAO_CIDADE.test(norm(c)) && !/(aprov|constr|instal|container|casa|terreno|prefeitura|projeto|alvar)/.test(norm(c)) && c.split(" ").length <= 4) { cid = c; uf = resto ? "-" + resto[1].toUpperCase() : ""; break; }
    }
    if (!cid) return null;
    cid = cid.split(" ").map(w => /^(de|da|do|das|dos|e)$/i.test(w) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    const n = norm(cid);
    let esp = "";
    if (n === "campinas") esp = "<br><br><b>Em Campinas</b>, conheço bem o caminho: o uso e a ocupação do lote seguem a <b>LC 208/2018</b> e a obra, o <b>Código de Projetos e Execuções de Obras (LC 09/2003)</b>. O protocolo é 100% digital no <b>Aprova Fácil</b>, e para habitação unifamiliar existe a rota <b>\"Construa Já\"</b>, em que o alvará sai após a validação automática dos parâmetros, com a declaração de responsabilidade do engenheiro. A base de tudo é a <b>Ficha do Cadastro Físico do Imóvel</b>, que traz a zona e os índices do seu lote.";
    else if (/hortolandia|sumare|valinhos|vinhedo|paulinia|indaiatuba|americana|nova odessa|jaguariuna|monte mor|santa barbara|limeira|piracicaba|jundiai|itatiba|sorocaba|sao paulo|ribeirao preto|sao jose dos campos/.test(n)) esp = `<br><br>Já atuo na região de <b>${cid}</b>: o Eng. Bruce elabora o projeto legal no padrão de pranchas e documentos dessa prefeitura, para aprovar sem comunique-se.`;
    return `Ótima pergunta, e a resposta curta é: <b>sim, em regra é possível aprovar uma casa container no município de ${cid}${uf}</b>. Para a prefeitura, a casa container fixa no terreno é uma <b>edificação</b> como qualquer outra: o que decide a aprovação não é o material, e sim se o projeto atende às regras do <b>seu lote</b>.<br><br>O que a prefeitura de ${cid} vai analisar:<br>• <b>Zoneamento</b> (Plano Diretor e lei de uso e ocupação do solo): se o uso residencial ou comercial é permitido na zona;<br>• <b>Taxa de ocupação, coeficiente de aproveitamento, recuos, permeabilidade e gabarito</b>;<br>• <b>Código de obras</b>: pé-direito mínimo dos cômodos (por isso uso o High Cube), iluminação e ventilação, sanitários;<br>• Em condomínio, também o <b>regulamento interno</b>.<br><br>O caminho: consulta de uso do solo / ficha do lote → projeto legal com memorial e quadro de áreas → <b>ART</b> → <b>alvará</b> → obra → <b>Habite-se</b> → averbação na matrícula.${esp}<br><br>Para confirmar a viabilidade do <b>seu</b> lote com precisão, me passe o endereço ou a inscrição do IPTU junto com o croqui: o Eng. Bruce consulta os parâmetros oficiais antes de projetar.`;
  }

  /* ---------- interface ---------- */
  let aberto = false, falhas = 0, hist = [];
  const box = $("#chat"), corpo = $("#chat-corpo"), entrada = $("#chat-entrada");
  // perfil do atendimento: dúvidas respondidas, insistências, entrevista do projeto
  let P = { resp: 0, insist: 0, ent: null, qual: false, seg: 0 };
  try { P = Object.assign(P, JSON.parse(sessionStorage.getItem("bc_perfil") || "{}")); } catch (e) { }
  const guardar = () => { try { sessionStorage.setItem("bc_perfil", JSON.stringify(P)); } catch (e) { } };
  function salvar() { try { sessionStorage.setItem("bc_chat", JSON.stringify(hist.slice(-40))); } catch (e) { } }

  /* respostas da base ajustadas ao atendimento sem pressa */
  const FECHAR_CHIP = "Quero iniciar meu projeto";
  const AJUSTE = {
    oi: { r: "Olá! Sou a <b>Avrill</b>, assistente global da <b>Bruce Containers</b> e assistente global pessoal do Engenheiro Bruce Flôres, filho do patriarca, o Engenheiro Elbio Flores, o grande herói que iniciou essa trajetória maravilhosa no vasto campo das engenharias. Trabalhamos fidedignamente com engenharia disruptiva de ponta e complacente à proveniência de todas as atualizações necessárias, afinco. Fique à vontade e sem pressa nenhuma: pode me perguntar sobre como iniciar meu projeto e como posso ter uma ideia de começar o meu projeto. Eu irei te ajudar em todas as etapas detalhadamente, com muita atenção e respeito exímio. Você também pode me perguntar sobre preço, prazo, prefeitura, normas, estrutura, fundação, conforto térmico, transporte ou financiamento. Eu respondo uma pergunta de cada vez, com calma. Por onde você gostaria de começar? Tenha um lindo dia na presença de Jesus, o Deus Todo-Poderoso, Criador dos Céus e da Terra. Ahhh! E não se esqueça: sem Jesus, nada feito! Definitivamente.", s: ["Como iniciar meu projeto?", "Como ter uma ideia para começar meu projeto?", "Quanto custa uma casa container por m²?", "O que está incluso no preço?", "Container compensa mais que alvenaria?", "Quero comprar um container: quais vocês vendem?", "Container novo (one trip) ou usado: qual escolher?", "Como funciona o frete e o içamento até o terreno?", "20 ou 40 pés, Dry ou High Cube: qual usar?", "Precisa aprovar na prefeitura?", "Container esquenta? Como fica o conforto térmico?", "Qual fundação o container precisa?", "Container enferruja com o tempo?", "Quanto tempo leva a obra?", "Dá para financiar ou parcelar?", "O que vem no Projeto Gold?"] },
    contato: { r: "Com todo o prazer. Para qualquer dúvida, estou aqui 24 horas, com a engenharia do Eng. Bruce Flôres. Se preferir e-mail, escreva para <b>{email}</b>, de preferência já com o seu croqui: o Eng. Bruce responde pessoalmente. O contato direto com ele acontece na etapa do contrato, depois que todas as suas dúvidas estiverem esclarecidas.", s: ["Como funciona o projeto pelo croqui?", "Quanto custa uma casa container?"] },
    fechar: { r: "Que alegria imensa saber do seu interesse! Antes do fechamento, eu esclareço com toda a calma as suas dúvidas e preparo com você as informações do seu projeto. Quando tudo estiver claro, seguiremos com elegância para a etapa do contrato.", s: ["Quero iniciar meu projeto", "O que vem no projeto?"] },
    robo: { r: "Com muito prazer, eu me apresento: sou a <b>Avrill</b>, assistente global da Bruce Containers e do Eng. Bruce Flôres, à sua disposição 24 horas. O meu trabalho é esclarecer com calma todas as suas dúvidas técnicas, de preço, prazo e documentação, e acompanhar você em cada etapa, até o seu projeto estar pronto para o contrato.", s: ["Quanto custa uma casa container?", "Como funciona o projeto pelo croqui?"] }
  };
  KB().forEach(e => {
    if (AJUSTE[e.id]) Object.assign(e, AJUSTE[e.id]);
    delete e.t;
    if (e.s) e.s = e.s.filter(x => !/iniciar atendimento|fechar/i.test(x));
  });

  function bolha(html, quem, chips, acao) {
    const d = document.createElement("div"); d.className = "msg " + quem; d.innerHTML = html; corpo.appendChild(d);
    if (acao) {
      const mapa = { simulador: ["Abrir o simulador", "#orcamento"], croqui: ["Enviar meu croqui", "#croqui"], comprar: ["Pedido de container", "#comprar"], previa: ["Gerar minha prévia A1", "#previa"] };
      if (mapa[acao]) { const a = document.createElement("a"); a.className = "chat-acao"; a.href = mapa[acao][1]; a.textContent = mapa[acao][0]; a.onclick = () => { if (innerWidth < 760) fechar(); }; d.appendChild(a); }
    }
    if (chips && chips.length) {
      const c = document.createElement("div"); c.className = "chips";
      chips.forEach(x => { const b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = () => { c.remove(); enviar(x); }; c.appendChild(b); });
      corpo.appendChild(c);
    }
    corpo.scrollTop = corpo.scrollHeight;
    hist.push({ q: quem, h: html }); salvar();
    return d;
  }
  // fila: uma mensagem de cada vez, com tempo de leitura e de "digitação" calmo
  let fila = Promise.resolve();
  function digitando(ms) {
    return new Promise(ok => {
      const d = document.createElement("div"); d.className = "msg bot digitando"; d.innerHTML = "<i></i><i></i><i></i>"; corpo.appendChild(d); corpo.scrollTop = corpo.scrollHeight;
      setTimeout(() => { d.remove(); ok(); }, ms);
    });
  }
  function responder(html, chips, acao, id) {
    const vid = id || VOZ.prox; VOZ.prox = null;
    const n = html.replace(/<[^>]+>/g, "").length;
    fila = fila.then(() => digitando(Math.min(6000, 1400 + n * 16))).then(() => { const h = preencher(html); const el = bolha(h, "bot", chips, acao); falar(h, el, vid); return esperaFala(); });
    return fila;
  }
  // espera a Avrill terminar de falar a resposta inteira antes da próxima mensagem
  function esperaFala() {
    return new Promise(ok => {
      setTimeout(async () => {
        if (!VOZ.ligada) return setTimeout(ok, 600);
        await falaAtual;
        setTimeout(ok, 700);
      }, 150);
    });
  }
  const SEGUE = [
    ["segue1", "Ficou claro? Se desejar, terei o prazer de detalhar qualquer ponto, com toda a calma."],
    ["segue2", "Fique à vontade para perguntar o que quiser. Estou aqui inteiramente à sua disposição, sem pressa alguma."],
    ["segue3", "Deseja que eu explique mais algum detalhe sobre isso? Será um prazer."]
  ];
  const MENU_CHIP = "Ver todas as perguntas";
  function acompanhar() { if (P.resp % 2 === 1) { const s = SEGUE[P.seg++ % SEGUE.length]; guardar(); responder(s[1], [MENU_CHIP], null, s[0]); } }

  /* ---------- voz da Avrill (respostas em áudio) e microfone ---------- */
  const VOZ = { ligada: true, voz: null, prox: null };
  try { if (localStorage.getItem("bc_voz") === "0") VOZ.ligada = false; } catch (e) { }
  /* GUARDIÃO DA VOZ: a Avrill fala SOMENTE com as gravações oficiais (voz Clara).
     Nunca usa a voz do aparelho. Se um servidor falhar, tenta os espelhos; se todos falharem, fica em silêncio (o texto continua na tela). */
  const AUD = new Audio(); AUD.preload = "auto";
  function pararVoz() { vez++; const f = fimAtual; fimAtual = null; try { AUD.pause(); } catch (e) { } if (f) f(); try { AUD.removeAttribute("src"); AUD.load(); } catch (e) { } try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) { } document.querySelectorAll(".msg.falando").forEach(x => x.classList.remove("falando")); }
  const REPO = "Brucecps/brucecontainers";
  // fala regravada = arquivo com NOME NOVO (nunca sobrescrever um áudio publicado: navegadores e servidores guardam o antigo)
  const ARQ_VOZ = { oi: "oi2", preco: "preco2", venda: "venda2", servicos: "servicos5", croqui: "croqui2", entregaveis: "entregaveis5", prazo_projeto: "prazo_projeto3", calculo_estrutural: "calculo_estrutural3", fundacao: "fundacao3", prefeitura: "prefeitura2" };
  function fontes(id) {
    const f = (ARQ_VOZ[id] || id) + ".mp3", l = [];
    if (window.BC_AUDIO && window.BC_AUDIO[id]) l.push(window.BC_AUDIO[id]);
    l.push((C.vozBase || "https://cdn.jsdelivr.net/gh/" + REPO + "@main/voz4/") + f,
      "https://fastly.jsdelivr.net/gh/" + REPO + "@main/voz4/" + f,
      "https://fastly.jsdelivr.net/gh/" + REPO + "@main/voz4/" + f + "?r=" + Date.now(),
      "https://cdn.jsdelivr.net/gh/" + REPO + "@main/voz4/" + f + "?r=" + Date.now());
    return [...new Set(l)];
  }
  let falaAtual = Promise.resolve(), vez = 0, fimAtual = null;
  // toca a gravação e só libera a próxima mensagem quando o áudio termina de verdade
  function tocar(id, el) {
    const minha = ++vez, lista = fontes(id);
    falaAtual = new Promise(ok => {
      let feito = false, lim, i = 0, comecou = false;
      const fim = () => { if (feito) return; feito = true; clearTimeout(lim); if (el) el.classList.remove("falando"); if (vez === minha) { AUD.onerror = AUD.onended = AUD.onpause = AUD.onloadedmetadata = AUD.onplaying = null; } ok(); };
      let tent = 0;
      const proxima = () => {
        if (feito || vez !== minha) return fim();
        if (i >= lista.length) return fim();               // todas as fontes falharam: silêncio, nunca voz robótica
        const url = lista[i++], t = ++tent; comecou = false; clearTimeout(lim);
        const atual = () => vez === minha && !feito && t === tent;
        const falhou = () => { if (atual()) proxima(); };   // cada tentativa só pode falhar uma vez
        lim = setTimeout(() => { if (atual() && !comecou) proxima(); }, 12000); // servidor lento: troca de espelho
        AUD.onerror = falhou;
        AUD.onended = () => { if (atual()) fim(); };
        AUD.onpause = () => { if (atual() && !AUD.ended && AUD.currentTime > 0 && comecou) fim(); };
        AUD.onplaying = () => { if (atual()) comecou = true; };
        AUD.onloadedmetadata = () => { if (!atual()) return; clearTimeout(lim); lim = setTimeout(() => { if (atual()) fim(); }, ((isFinite(AUD.duration) ? AUD.duration : 120) + 8) * 1000); };
        AUD.src = url; if (el) el.classList.add("falando");
        const pr = AUD.play(); if (pr && pr.catch) pr.catch(err => { if (!atual()) return; if (err && err.name === "NotAllowedError") fim(); else falhou(); });
      };
      fimAtual = fim; proxima();
    });
    return falaAtual;
  }
  function falar(html, el, id) {
    if (!VOZ.ligada) return; pararVoz();
    return tocar(id || "generico", el);
  }
  const btVoz = document.getElementById("chat-voz");
  if (btVoz) {
    btVoz.classList.toggle("ligado", VOZ.ligada); btVoz.textContent = VOZ.ligada ? "🔊" : "🔈";
    btVoz.onclick = () => { VOZ.ligada = !VOZ.ligada; btVoz.classList.toggle("ligado", VOZ.ligada); btVoz.textContent = VOZ.ligada ? "🔊" : "🔈"; if (!VOZ.ligada) pararVoz(); try { localStorage.setItem("bc_voz", VOZ.ligada ? "1" : "0"); } catch (e) { } };
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, btMic = document.getElementById("chat-mic");
  if (btMic) {
    if (!SR) btMic.hidden = true;
    else {
      let rec = null;
      btMic.onclick = () => {
        if (rec) { rec.stop(); return; }
        pararVoz();
        rec = new SR(); rec.lang = "pt-BR"; rec.interimResults = true; rec.maxAlternatives = 1;
        let final = "";
        rec.onresult = e => { let it = ""; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) final += e.results[i][0].transcript; else it += e.results[i][0].transcript; } entrada.value = (final + it).trim(); };
        rec.onend = () => { btMic.classList.remove("ouvindo"); rec = null; const v = entrada.value.trim(); if (v) { entrada.value = ""; enviar(v); } };
        rec.onerror = () => { btMic.classList.remove("ouvindo"); };
        btMic.classList.add("ouvindo"); rec.start();
      };
    }
  }

  async function cerebro(pergunta) {
    if (!C.cerebroURL) return null;
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 30000);
      const msgs = hist.slice(-12).map(m => ({ role: m.q === "eu" ? "user" : "assistant", content: m.h.replace(/<[^>]+>/g, " ").slice(0, 1500) }));
      msgs.push({ role: "user", content: pergunta });
      const r = await fetch(C.cerebroURL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mensagens: msgs }), signal: ctl.signal });
      if (!r.ok) return null; const j = await r.json(); return j.resposta || null;
    } catch (e) { return null; }
  }

  /* ---------- entrevista do projeto (filtro para o contato pessoal) ---------- */
  const MIN_DUVIDAS = 3;
  const E = [
    { k: "solucao", id: "e1", q: "Com toda a calma, vamos começar. <b>Etapa 1 de 12</b>: qual destas soluções você deseja contratar?", o: ["Projeto exclusivo customizado", "Projeto + execução da obra", "Ainda estou avaliando"], ok: t => /projeto|execu|obra/.test(t) && !/avaliand/.test(t), nao: "avaliando" },
    { k: "uso", id: "e2", q: "<b>Etapa 2 de 12</b>: qual será o uso principal do seu projeto?", o: ["Moradia", "Casa de campo ou lazer", "Kitnets para renda", "Comércio ou escritório", "Outro uso"] },
    { k: "cidade", id: "e3", q: "<b>Etapa 3 de 12</b>: em qual <b>cidade e estado</b> será a obra? Pode digitar com toda a calma." },
    { k: "terreno", id: "e4", q: "<b>Etapa 4 de 12</b>: sobre o terreno, ele já é seu e está com a documentação, escritura ou matrícula, em ordem?", o: ["Sim, terreno próprio e documentado", "Estou comprando, em negociação", "Ainda não tenho terreno"], ok: t => /\bsim\b|proprio|documentad|escritura|matricula|ja tenho|ja e meu/.test(t) && !/\bnao\b|negocia|compran|financiand/.test(t), nao: "terreno" },
    { k: "lote", id: "e5", q: "<b>Etapa 5 de 12</b>: por gentileza, informe as medidas aproximadas do terreno, frente por fundo, e se é lote de rua, de condomínio ou área rural." },
    { k: "croqui", id: "e6", q: "<b>Etapa 6 de 12</b>: você já tem um croqui, um desenho à mão ou referências do que deseja?", o: ["Sim, já tenho o croqui", "Tenho fotos e referências", "Ainda não tenho nada"], ok: t => !/ainda nao|nada/.test(t), nao: "croqui" },
    { k: "prazo", id: "e7", q: "<b>Etapa 7 de 12</b>: para quando você pretende iniciar o projeto?", o: ["Imediatamente", "Em até 30 dias", "Em até 90 dias", "Mais de 90 dias"], ok: t => !/mais de|ano que vem|nao sei|sem pressa/.test(t), nao: "prazo" },
    { k: "investimento", id: "e8", q: "<b>Etapa 8 de 12</b>: o investimento para o projeto e para a obra já está definido e reservado?", o: ["Sim, o investimento está reservado", "Preciso saber o valor antes", "Depende de financiamento ainda não aprovado"], ok: t => /\bsim\b|reservad|definid|tenho o valor|a vista/.test(t) && !/\bnao\b|preciso saber|depende|financiamento/.test(t), nao: "investimento" },
    { k: "decisor", id: "e9", q: "<b>Etapa 9 de 12</b>: a decisão de contratar é sua, ou já está alinhada com quem decide junto com você?", o: ["Sim, a decisão é minha", "Decido com outra pessoa, já alinhada", "Ainda preciso conversar com alguém"], ok: t => !/ainda preciso|conversar/.test(t), nao: "decisor" },
    { k: "contrato", id: "e10", q: "<b>Etapa 10 de 12</b>: o projeto exclusivo é contratado formalmente, com contrato de prestação de serviços, sinal de entrada para iniciar e ART do engenheiro responsável. Deseja assinar o contrato e iniciar agora?", o: ["Sim, estou pronto para assinar", "Ainda não"], ok: t => /\bsim\b|pront/.test(t) && !/\bnao\b|ainda/.test(t), nao: "contrato" },
    { k: "duvidas", id: "e11", q: "<b>Etapa 11 de 12</b>: antes do último passo, com toda a tranquilidade, ficou alguma dúvida sobre prazos, prefeitura, estrutura, conforto térmico ou sobre o que vem no projeto?", o: ["Não, está tudo claro", "Sim, tenho uma dúvida"], pausa: t => /^sim|duvida/.test(t) && !/^nao/.test(t) },
    { k: "nome", id: "e12", q: "<b>Etapa 12 de 12</b>: para que eu prepare com carinho a sua apresentação ao Eng. Bruce, qual é o seu <b>nome completo</b>?" }
  ];
  const SAIDA = {
    avaliando: ["s_avaliando", "Perfeito, avaliar com calma é sempre o melhor caminho. Continuo aqui à sua disposição para esclarecer tudo o que desejar, quantas vezes precisar. E, se quiser, monte agora a prévia A1 do seu projeto para visualizar a ideia.", "previa"],
    terreno: ["s_terreno", "Compreendo perfeitamente, e faz todo o sentido. O projeto exclusivo é desenvolvido sobre os dados reais do terreno: medidas, recuos e zoneamento da prefeitura. Assim que o terreno estiver documentado, retomaremos daqui com todo o prazer. Enquanto isso, posso orientar você sobre o que observar na escolha do lote e sobre a aprovação na prefeitura.", null],
    croqui: ["s_croqui", "Sem problema algum. Um belo começo é montar a prévia A1 aqui no site e, depois, fazer um desenho simples à mão com os ambientes que você deseja. Quando tiver o croqui, me avise, e seguiremos com toda a calma.", "previa"],
    prazo: ["s_prazo", "Que bom planejar com antecedência. Como o início ainda está mais distante, o melhor caminho agora é enviar o seu croqui pelo formulário: o Eng. Bruce analisa pessoalmente e responde por e-mail. E eu sigo aqui, à sua disposição, para qualquer dúvida técnica.", "croqui"],
    investimento: ["s_invest", "Faz todo o sentido. O valor do projeto exclusivo é definido depois da análise do croqui, porque depende da área, do número de módulos e do nível de entrega. O caminho ideal é enviar o croqui pelo formulário: você recebe a proposta por e-mail, para avaliar com toda a calma. Enquanto isso, o simulador oferece uma pré-avaliação indicativa da obra.", "croqui"],
    decisor: ["s_decisor", "Combinado. Converse com toda a calma com quem decide junto com você. Se ajudar, gere a prévia A1 aqui no site para apresentar a ideia. Quando estiverem alinhados, basta me dizer, e retomaremos daqui.", "previa"],
    contrato: ["s_contrato", "Tudo bem, sem pressa alguma. Quando chegar o momento do contrato, retomaremos daqui com todo o prazer. Enquanto isso, sigo inteiramente à sua disposição para todas as suas dúvidas.", null]
  };
  function perguntaEntrevista(retomar) {
    const p = E[P.ent.passo];
    responder((retomar ? "Retomando, com calma. " : "") + p.q, p.o || null, null, p.id);
  }
  function iniciarEntrevista() {
    if (P.qual) return finalizar(true);
    if (P.resp < MIN_DUVIDAS) {
      return responder("Que alegria saber do seu interesse! Antes de preparar o seu fechamento, faço questão de que todas as suas dúvidas estejam esclarecidas, porque é assim que o Eng. Bruce trabalha. Conte-me, com toda a calma: o que você ainda gostaria de saber sobre preço, prazo, prefeitura, estrutura ou conforto térmico?", ["Quanto custa uma casa container?", "Qual o prazo da obra?", "Precisa aprovar na prefeitura?", "O que vem no projeto?"], null, "pre_fechar");
    }
    P.ent = { passo: 0, dados: {} }; guardar();
    responder("Será um prazer preparar o seu projeto. Farei algumas perguntas, uma de cada vez e sem pressa alguma. São elas que garantem que o Eng. Bruce receba o seu projeto já pronto para o contrato.", null, null, "ent_ini");
    perguntaEntrevista();
  }
  function passoEntrevista(txt) {
    const t = norm(txt), p = E[P.ent.passo];
    // pergunta no meio da entrevista: responde e retoma
    if (!p.o || !p.o.some(o => norm(o) === t)) {
      if (/\?$/.test(txt.trim()) || (p.o && buscar(txt).length && buscar(txt)[0].sc >= 3)) { responderDuvida(txt); return perguntaEntrevista(true); }
    }
    if (p.pausa && p.pausa(t)) { responder("Claro, com todo o prazer. Pode me perguntar, uma dúvida de cada vez. Quando terminar, basta tocar em “Continuar a entrevista”.", ["Continuar a entrevista"], null, "e_pausa"); P.ent.pausado = true; guardar(); return; }
    if (p.ok && !p.ok(t)) { const s = SAIDA[p.nao]; P.ent = null; P.nq = p.nao; guardar(); return responder(s[1], null, s[2], s[0]); }
    P.ent.dados[p.k] = txt.slice(0, 160); P.ent.passo++; guardar();
    if (P.ent.passo < E.length) return perguntaEntrevista();
    return finalizar();
  }
  function finalizar(ja) {
    const d = (P.ent && P.ent.dados) || P.dados || {};
    if (!ja) {
      P.dados = d; P.ent = { passo: E.length, dados: d, conf: true }; guardar();
      const nome = (d.nome || "").replace(/^(meu nome e|me chamo|sou o|sou a)\s*/i, "").split(" ")[0];
      return responder(`Muito prazer, <b>${nome.replace(/</g, "")}</b>! Revisando com toda a calma o seu projeto:<br>• Solução: ${d.solucao}<br>• Uso: ${d.uso}<br>• Cidade: ${d.cidade}<br>• Terreno: ${d.lote}<br>• Início: ${d.prazo}<br><br>Para concluir, por gentileza, confirme:`, ["Confirmo: quero fechar o contrato do projeto", "Ainda não"], null, "e_conf");
    }
    P.qual = true; P.ent = null; guardar();
    try { sessionStorage.setItem("bc_qual", "1"); } catch (e) { }
    const resumo = `Olá, Eng. Bruce! Sou ${d.nome}. Estou pronto(a) para fechar o contrato: ${d.solucao}.\nUso: ${d.uso} · Cidade: ${d.cidade}\nTerreno: ${d.lote} (próprio e documentado)\nCroqui: ${d.croqui} · Início: ${d.prazo}\nInvestimento reservado · decisão alinhada\n(atendimento completo pela Avrill · site Bruce Containers)`;
    window.BC_contato && window.BC_contato(d.nome, d.cidade, "Quer fechar contrato"); window.BC_avisar && window.BC_avisar("Cliente pronto para fechar o contrato", resumo);
    const url = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(resumo);
    fila = fila.then(() => digitando(1800)).then(() => {
      const el = bolha(`Perfeito! Está tudo pronto para o seu contrato. Agora sim, você fala diretamente com o <b>Eng. Bruce Flôres</b> para fechar o seu projeto exclusivo. Toque no botão abaixo: a conversa já abre com o resumo do seu atendimento. Se tiver o croqui, envie por lá mesmo. Foi uma honra atender você.`, "bot");
      const a = document.createElement("a"); a.className = "chat-wa"; a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Falar com o Eng. Bruce para fechar o contrato"; el.appendChild(a); corpo.scrollTop = corpo.scrollHeight;
      falar("", el, "e_ok"); return esperaFala();
    });
  }

  /* ---------- pedidos de contato direto: condução com calma ---------- */
  function pedidoContato() {
    P.insist++; guardar();
    if (P.qual) return finalizar(true);
    if (P.insist === 1) return responder("Compreendo perfeitamente o desejo de falar diretamente com o engenheiro. Para que o Eng. Bruce dedique atenção integral a cada projeto, eu cuido de toda a fase de esclarecimento com a engenharia dele, e o contato pessoal acontece na etapa do contrato. Conte-me, com toda a calma: qual é a sua principal dúvida agora?", ["Quanto custa uma casa container?", "Precisa aprovar na prefeitura?", "Como funciona o projeto pelo croqui?"], null, "c1");
    if (P.insist === 2) return responder("Fico muito feliz com o seu interesse. O contato direto com o Eng. Bruce é reservado à assinatura do contrato, e é justamente por isso que ele consegue cuidar de cada projeto com tanto esmero. Tenho toda a engenharia dele aqui para responder a você agora. Se preferir, também pode enviar o seu croqui pelo formulário e receber a resposta por e-mail, em {email}.", ["Como funciona o projeto pelo croqui?", "O que vem no projeto?"], "croqui", "c2");
    return responder("Se a sua decisão de contratar o projeto já está tomada, conduzirei agora a entrevista do projeto, com toda a calma. Ao final, estando tudo pronto para o contrato, eu mesma terei a honra de encaminhar você ao Eng. Bruce.", [FECHAR_CHIP], null, "c3");
  }

  /* ---------- resposta a uma dúvida ---------- */
  function responderDuvida(txt) {
    const pc = precoContainer(txt);
    if (pc) { P.resp++; guardar(); return responder(pc, ["Container novo (one trip) ou usado: qual escolher?", "Como funciona o frete e o içamento até o terreno?", "Por que o preço varia com o dólar?"], "comprar", "valor_container"); }
    const calc = calcular(txt);
    if (calc) { P.resp++; guardar(); return responder(calc, ["Ver ficha técnica dos containers"], null, "calc"); }
    const mun = municipio(txt);
    if (mun) { P.resp++; guardar(); return responder(mun, ["O que preciso para aprovar?", "Pode em condomínio?"], null, "mun"); }
    const r = buscar(txt);
    if (r.length && r[0].sc >= 1.5) {
      // duas respostas próximas e diferentes: pergunta antes de responder
      if (r[1] && r[1].e.id !== r[0].e.id && r[1].sc >= r[0].sc * 0.85 && r[0].sc < 6) {
        const tit = e => (e.k.find(k => k.split(" ").length > 1) || e.k[0]);
        return responder("Quero responder exatamente o que você precisa. Você deseja saber sobre:", [r[0].e.k[0] === "oi" ? tit(r[1].e) : tit(r[0].e), tit(r[1].e)].map(x => x[0].toUpperCase() + x.slice(1) + "?"), null, "qual_tema");
      }
      const e = r[0].e; P.resp++; guardar();
      return responder(e.r, e.s, e.acao, e.id);
    }
    return null;
  }

  async function enviar(txt) {
    txt = (txt || "").trim(); if (!txt) return;
    bolha(txt.replace(/</g, "&lt;"), "eu");
    const t = norm(txt);
    if (t === norm(MENU_CHIP)) { const o = KB().find(x => x.id === "oi"); return responder(SEGUE[1][1] + " Escolha a sua pergunta:", o.s, null, SEGUE[1][0]); }
    if (t === norm("Continuar a entrevista") && P.ent) { P.ent.pausado = false; P.ent.passo = E.findIndex(x => x.k === "duvidas") + 1; guardar(); return perguntaEntrevista(); }
    if (P.ent && P.ent.conf) {
      if (/^confirmo|quero fechar|^sim/.test(t)) return finalizar(true);
      P.ent = null; guardar(); return responder("Tudo bem, sem pressa alguma. Quando chegar o momento do contrato, retomaremos daqui com todo o prazer. Enquanto isso, sigo inteiramente à sua disposição para todas as suas dúvidas.", null, null, "s_contrato");
    }
    if (P.ent && !P.ent.pausado) return passoEntrevista(txt);
    if (/(falar|conversar|contato|ligar|chamar).{0,25}(engenheiro|bruce|humano|pessoa|alguem|atendente|dono|responsavel)|whats|zap|telefone|me liga|ligacao/.test(t)) return pedidoContato();
    if (/quero iniciar meu projeto|quero fechar|fechar (o )?contrato|quero contratar|vamos fechar|quero o projeto|iniciar atendimento|como contrato/.test(t)) return iniciarEntrevista();
    const atalhos = { "simular meu orcamento": "#orcamento", "enviar meu croqui agora": "#croqui", "ver ficha tecnica dos containers": "#containers", "ver projetos": "#projetos" };
    if (atalhos[t]) { location.hash = atalhos[t]; if (innerWidth < 760) fechar(); return; }
    const feito = responderDuvida(txt);
    if (feito) {
      falhas = 0;
      if (P.ent && P.ent.pausado) responder("Ficou mais alguma dúvida? Quando desejar, seguiremos com a entrevista.", ["Continuar a entrevista"], null, "e_volta");
      else { acompanhar(); if (P.resp >= MIN_DUVIDAS + 2 && !P.conv) { P.conv = 1; guardar(); responder("Quando você se sentir em total segurança com todas as respostas, terei a honra de preparar com calma o seu projeto exclusivo.", [FECHAR_CHIP], null, "conv"); } }
      return;
    }
    const resp = await cerebro(txt);
    if (resp) { falhas = 0; P.resp++; guardar(); const seguro = String(resp).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>"); return responder(seguro, null, null, "generico"); }
    falhas++;
    if (falhas < 2) return responder("Quero responder a você com toda a precisão. Conte-me um pouco mais, com as suas palavras: a sua dúvida é sobre <b>preço</b>, <b>prazo</b>, <b>prefeitura e documentação</b>, <b>estrutura e fundação</b>, <b>conforto térmico</b>, <b>instalações</b> ou <b>compra de container</b>?", ["Quanto custa uma casa container?", "Precisa aprovar na prefeitura?", "Container esquenta muito?", "Como é feita a fundação?"], null, "falha1");
    falhas = 0;
    responder("Essa é uma questão muito específica do seu caso, e merece a análise pessoal do engenheiro. Por gentileza, envie a sua pergunta com o croqui, ou com fotos do terreno, pelo formulário: o Eng. Bruce responde por e-mail com a orientação técnica completa. E eu continuo aqui, à sua disposição, para as demais dúvidas.", ["Quanto custa uma casa container?", "O que vem no projeto?"], "croqui", "falha2");
  }

  function abrir() {
    box.classList.add("aberto"); aberto = true; $("#chat-botao").classList.add("oculto");
    if (!corpo.children.length) {
      let h = []; try { h = JSON.parse(sessionStorage.getItem("bc_chat") || "[]"); } catch (e) { }
      if (h.length) { h.forEach(m => { const d = document.createElement("div"); d.className = "msg " + m.q; d.innerHTML = m.h; corpo.appendChild(d); }); hist = h; corpo.scrollTop = corpo.scrollHeight; }
      else { const bv = document.createElement("div"); bv.className = "boas-vindas"; bv.innerHTML = '<img src="img/avrill-retrato.jpg" alt="Avrill"><div><b>Avrill</b><span>Assistente global da Bruce Containers e do Engenheiro Bruce Flôres. Atendo 24 horas.</span></div>'; corpo.appendChild(bv); const o = KB().find(x => x.id === "oi"); responder(o.r, o.s, null, "oi"); }
    }
    setTimeout(() => entrada.focus(), 200);
  }
  function fechar() { pararVoz(); box.classList.remove("aberto"); aberto = false; $("#chat-botao").classList.remove("oculto"); }
  window.BC_chat = { abrir, fechar, perguntar: q => { abrir(); setTimeout(() => enviar(q), 350); } };
  $("#chat-botao").onclick = abrir; $("#chat-fechar").onclick = fechar;
  $("#chat-form").onsubmit = ev => { ev.preventDefault(); const v = entrada.value; entrada.value = ""; enviar(v); };
  document.querySelectorAll("[data-chat]").forEach(b => b.addEventListener("click", ev => { ev.preventDefault(); const q = b.getAttribute("data-chat"); q ? window.BC_chat.perguntar(q) : abrir(); }));
  setTimeout(() => { if (!aberto && !sessionStorage.getItem("bc_conv")) { $("#chat-convite").classList.add("ver"); try { sessionStorage.setItem("bc_conv", "1"); } catch (e) { } setTimeout(() => $("#chat-convite").classList.remove("ver"), 9000); } }, 7000);
})();
