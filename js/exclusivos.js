/* Bruce Containers · apresentação dos projetos exclusivos: slides com tempo por folha e por rolagem, trilha até o filme */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var ap = $('ap'), tela = $('tela'), quadro = $('quadro'), lado = $('lado');
  var D, FILME, caps, cenas = [], total = 0, t = 0, ult = 0, tocando = false, mudo = false, atual = -1, capAt = -1, iniciou = false;
  var trilha = new Audio(), voz = new Audio(), video = null, hls = null, vAlvo = 0, V = .55;
  trilha.loop = true; trilha.preload = 'auto';
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function mmss(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function suave(x) { x = lim(x); return x * x * (3 - 2 * x); }
  function json(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }

  /* ---------- cenas ---------- */
  function imagem(src, cls) { var i = el('img', cls); i.alt = ''; i.decoding = 'async'; i.src = src; return i; }
  function monta(c) {
    if (c.el) return c.el;
    var s = c.s, e = el('div', 'ex-cena ' + (s.k === 'a4' ? 'papel' : s.k));
    if (s.k === 'img') { c.im = imagem(s.src, 'cob'); e.appendChild(c.im); }
    if (s.k === 'comp') { e.appendChild(imagem(s.a, 'cob')); c.b = imagem(s.b, 'cob'); e.appendChild(c.b); c.fio = el('div', 'fio'); e.appendChild(c.fio); }
    if (s.k === 'prancha' || s.k === 'a4') { c.im = imagem(s.src, 'im'); e.appendChild(c.im); }
    if (s.k === 'etapas') { var x = el('div', 'ex-etapas'); c.it = s.itens.map(function (q) { var d = el('div'); d.appendChild(el('b', '', q[0])); d.appendChild(el('span', '', q[1])); x.appendChild(d); return d; }); e.appendChild(x); }
    if (s.k === 'soft') { var y = el('div', 'ex-soft'); c.it = []; s.itens.forEach(function (g) { var d = el('div'); d.appendChild(el('p', '', g[0])); g[1].forEach(function (n) { var w = el('span', '', n); d.appendChild(w); c.it.push(w); }); y.appendChild(d); }); e.appendChild(y); }
    if (s.k === 'filme') { preparaFilme(); e.appendChild(video); }
    quadro.appendChild(e); c.el = e; return e;
  }
  function pinta(c, q) {
    var s = c.s, p = lim(q / s.t), W = quadro.clientWidth, H = quadro.clientHeight, k;
    if (s.k === 'img') { k = 1 + .09 * p; c.im.style.transform = 'scale(' + k.toFixed(4) + ')'; }
    if (s.k === 'comp') { k = 100 * (1 - suave((p - .2) / .55)); c.b.style.clipPath = 'inset(0 0 0 ' + k.toFixed(2) + '%)'; c.fio.style.left = k.toFixed(2) + '%'; c.fio.style.opacity = k > .3 && k < 99.7 ? 1 : 0; }
    if (s.k === 'prancha') {
      var n = s.v.length, u = p * n, i = Math.min(n - 1, Math.floor(u)), f = suave((u - i - .62) / .38), a = s.v[i], b = s.v[Math.min(n - 1, i + 1)], r = a.map(function (z, j) { return z + (b[j] - z) * f; });
      k = Math.min(W / r[2], H / r[3]) * .97; pose(c.im, 841, k, W / 2 - (r[0] + r[2] / 2) * k, H / 2 - (r[1] + r[3] / 2) * k);
    }
    if (s.k === 'a4') {
      k = Math.min(W / 208, H / 118); var h = H / k, y1 = Math.max(0, Math.min(297 - h, s.fim * 297 + 8 - h)), y2 = Math.max(0, 297 - h), y = y1 * lim((p - .16) / .5) + (y2 - y1) * suave((p - .74) / .14);
      pose(c.im, 210, k, (W - 210 * k) / 2, h > 297 ? (H - 297 * k) / 2 : -y * k);
    }
    if (c.it) { var m = Math.floor(lim(p / .82) * (c.it.length + 1)); c.it.forEach(function (d, i) { d.classList.toggle('on', i < m); }); }
  }
  function pose(im, mm, k, x, y) { var w = im.naturalWidth || 1; im.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (mm * k / w).toFixed(5) + ')'; }

  /* ---------- filme ---------- */
  function preparaFilme() {
    if (video) return;
    video = el('video'); video.playsInline = true; video.preload = 'auto'; video.poster = FILME.capa; video.setAttribute('aria-label', 'Filme ' + FILME.titulo);
    if (FILME.mp4) video.src = FILME.mp4;
    else if (window.Hls && window.Hls.isSupported()) { hls = new window.Hls({ enableWorker: false, capLevelToPlayerSize: true }); hls.loadSource(FILME.hls); hls.attachMedia(video); }
    else video.src = FILME.hls;
    video.addEventListener('ended', function () { pausa(); t = total; barra(); });
  }

  /* ---------- som ---------- */
  function toca(m) { var p = m.play(); if (p && p.catch) p.catch(function () { if (tocando && !mudo) $('ligasom').hidden = false; }); }
  function sons() {
    var f = capAt >= 0 && caps[capAt].tela === 'filme';
    vAlvo = tocando && !mudo && !f ? (voz.src && !voz.paused && !voz.ended ? V * .35 : V) : 0;
    trilha.muted = voz.muted = mudo; if (video) video.muted = mudo;
    if (tocando && !f && trilha.paused) toca(trilha);
    if (video) { if (tocando && f) { if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () { video.muted = true; video.play().catch(function () {}); $('ligasom').hidden = false; }); } } else if (!video.paused) video.pause(); }
    if ((!tocando || f) && !voz.paused) voz.pause();
    ap.classList.toggle('mudo', mudo); $('som').setAttribute('aria-pressed', String(!mudo));
  }

  /* ---------- tempo ---------- */
  function acha(x) { for (var i = cenas.length - 1; i > 0; i--) if (x >= cenas[i].i) return i; return 0; }
  function mostra(i) {
    if (i === atual) return;
    var c = cenas[i], ant = cenas[atual]; atual = i; monta(c);
    if (cenas[i + 1]) monta(cenas[i + 1]);
    cenas.forEach(function (o) { if (o.el) { o.el.classList.toggle('viva', o === c); o.el.style.zIndex = o === c ? 2 : o === ant ? 1 : 0; } });
    cenas.forEach(function (o, j) { if (o.el && o !== ant && (j < i - 1 || j > i + 1) && o.s.k !== 'filme') { o.el.remove(); o.el = null; o.it = null; } });
    $('rot').textContent = c.s.rot || '';
    if (c.c !== capAt) capitulo(c.c);
  }
  function capitulo(n) {
    capAt = n; var c = caps[n]; lado.classList.add('troca');
    var poe = function () {
      tela.classList.toggle('cheia', c.tela === 'cheia'); tela.classList.toggle('filme', c.tela === 'filme'); tela.classList.toggle('frase', !!c.frase);
      $('sigla').textContent = c.sigla; $('titulo').textContent = c.titulo; $('texto').textContent = c.texto; $('cap').textContent = c.tela === 'filme' ? 'O filme: ' + FILME.titulo : c.titulo; lado.classList.remove('troca'); if (atual >= 0) pinta(cenas[atual], t - cenas[atual].i);
    };
    clearTimeout(capitulo.h); if (iniciou) capitulo.h = setTimeout(poe, c.tela === 'filme' || c.tela === 'cheia' ? 0 : 320); else poe();
    voz.pause(); voz.removeAttribute('src'); if (c.voz && t - c.i < 3) { voz.src = c.voz; if (tocando) toca(voz); }
    if (caps[n + 1] && caps[n + 1].tela === 'filme') monta(cenas[caps[n + 1].p]);
    if (c.tela === 'filme' && video) { try { video.currentTime = Math.max(0, t - c.i); } catch (e) {} }
    sons();
  }
  function barra() {
    $('tempo').textContent = mmss(t) + ' / ' + mmss(total);
    caps.forEach(function (c) { c.u.style.transform = 'scaleX(' + lim((t - c.i) / c.d).toFixed(4) + ')'; });
  }
  function vai(x) { iniciou = true; tela.classList.remove('espera'); t = Math.max(0, Math.min(total - .05, x)); var f = cenas[acha(t)]; mostra(acha(t)); if (f.s.k === 'filme' && video) video.currentTime = t - f.i; pinta(f, t - f.i); barra(); sons(); }
  function quadroA(agora) {
    var dt = Math.min(.25, (agora - ult) / 1000); ult = agora;
    if (tocando) {
      var c = cenas[atual];
      if (c && c.s.k === 'filme' && video) { t = Math.min(total, c.i + video.currentTime); }
      else if (!(c && c.im && !c.im.complete)) t += dt;
      if (t < total) { mostra(acha(t)); pinta(cenas[atual], t - cenas[atual].i); }
      barra();
    }
    var v = trilha.volume + Math.max(-dt * .45, Math.min(dt * .45, vAlvo - trilha.volume)); trilha.volume = lim(v); if (vAlvo === 0 && v <= .005 && !trilha.paused) trilha.pause();
    requestAnimationFrame(quadroA);
  }
  function inicia() { if (t >= total - .1) t = 0; iniciou = true; tela.classList.remove('espera'); tocando = true; ap.classList.add('toca'); $('play').setAttribute('aria-label', 'Pausar'); if (atual < 0 || acha(t) !== atual) mostra(acha(t)); if (voz.src && !voz.ended) toca(voz); sons(); }
  function pausa() { tocando = false; ap.classList.remove('toca'); $('play').setAttribute('aria-label', 'Reproduzir'); sons(); }
  function passo(d) { var i = atual; if (d < 0 && t - cenas[i].i > 2.5) return vai(cenas[i].i); vai(cenas[Math.max(0, Math.min(cenas.length - 1, i + d))].i); }
  function irFilme() { vai(caps[caps.length - 1].i); if (!tocando) inicia(); }

  Promise.all([json('exclusivos/apresentacao.json'), json('exclusivos/filme.json')]).then(function (r) {
    D = r[0]; FILME = r[1]; caps = D.capitulos;
    caps.forEach(function (c, n) {
      c.i = total; c.p = cenas.length; var d = 0; c.cenas.forEach(function (s) { d += s.t; });
      if (c.vozSeg && c.vozSeg + 1.2 > d) c.cenas[c.cenas.length - 1].t += c.vozSeg + 1.2 - d;
      c.cenas.forEach(function (s) { if (s.k === 'filme') s.t = FILME.segundos; cenas.push({ s: s, i: total, c: n }); total += s.t; });
      c.d = total - c.i; var b = el('button'), i = el('i'); c.u = el('u'); i.appendChild(c.u); b.appendChild(i); b.style.flexGrow = Math.sqrt(c.d); b.setAttribute('aria-label', c.titulo); b.title = mmss(c.i) + '  ' + c.titulo; b.addEventListener('click', function () { vai(c.i); }); $('linha').appendChild(b);
    });
    trilha.src = D.trilha; trilha.volume = 0; tela.classList.add('espera'); mostra(0); pinta(cenas[0], 0); barra();
    [4, 0, 1, 5, 3].forEach(function (n) { var im = imagem("exclusivos/img/mansao-" + n + ".jpg"); im.loading = "lazy"; $("gal").appendChild(im); });
    $('comecar').addEventListener('click', inicia); $('direto').addEventListener('click', irFilme); $('irfilme').addEventListener('click', irFilme);
    $('play').addEventListener('click', function () { tocando ? pausa() : inicia(); }); $('ant').addEventListener('click', function () { passo(-1); }); $('prox').addEventListener('click', function () { passo(1); });
    $('som').addEventListener('click', function () { mudo = !mudo; $('ligasom').hidden = true; sons(); });
    $('ligasom').addEventListener('click', function () { mudo = false; this.hidden = true; if (video) video.muted = false; sons(); });
    $('cheia').addEventListener('click', function () { if (document.fullscreenElement) document.exitFullscreen(); else if (ap.requestFullscreen) ap.requestFullscreen().catch(function () {}); else if (video && video.webkitEnterFullscreen) video.webkitEnterFullscreen(); });
    quadro.addEventListener('click', function () { if (iniciou) tocando ? pausa() : inicia(); });
    addEventListener('keydown', function (e) { if (/BUTTON|A|INPUT/.test(e.target.tagName) && e.key === ' ') return; if (e.key === 'ArrowRight') passo(1); else if (e.key === 'ArrowLeft') passo(-1); else if (e.key === ' ') { e.preventDefault(); tocando ? pausa() : inicia(); } else if (e.key === 'f') $('cheia').click(); });
    addEventListener('resize', function () { if (atual >= 0) pinta(cenas[atual], t - cenas[atual].i); });
    document.addEventListener('visibilitychange', function () { if (document.hidden && tocando) pausa(); });
    ['ended', 'playing', 'pause', 'error'].forEach(function (n) { voz.addEventListener(n, sons); });
    requestAnimationFrame(function (a) { ult = a; quadroA(a); });
    /* vindo de um clique no site, começa sozinha com som */
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches && navigator.userActivation && navigator.userActivation.hasBeenActive) inicia();
    window.EX = { vai: vai, total: total, cenas: cenas };
  }).catch(function (e) { $('texto').textContent = 'Não foi possível carregar a apresentação. Atualize a página.'; console.error(e); });
})();
