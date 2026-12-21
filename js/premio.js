'use strict';
(function () {
  var q = new URLSearchParams(location.search);
  var nome = (q.get('n') || '').replace(/[^\p{L}\s'-]/gu, '').slice(0, 40);
  var pct = Math.max(0, Math.min(35, parseInt(q.get('p') || '0', 10) || 0));
  var plano = (q.get('pl') || 'Projeto Exclusivo').replace(/[<>]/g, '').slice(0, 80);
  document.getElementById('ola').textContent = nome ? 'Olá, ' + nome + '!' : 'Olá!';
  document.getElementById('pct').textContent = pct ? pct + '%' : '—';
  document.getElementById('plano').textContent = plano;
  document.getElementById('wpp').href = 'https://wa.me/5519982811576?text=' + encodeURIComponent('Olá, Eng. Bruce! A Avrill me contemplou com ' + pct + '% de desconto no ' + plano + ' e quero fechar meu projeto exclusivo.');

  var cv = document.getElementById('fx'), cx = cv.getContext('2d'), P = [], cores = ['#F28A1E', '#FFFFFF', '#FFC000', '#D9601A'];
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tam() { cv.width = innerWidth; cv.height = innerHeight; }
  addEventListener('resize', tam); tam();
  function explode(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 2 + Math.random() * 7; P.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 2 + Math.random() * 4, c: cores[i % 4], l: 70 + Math.random() * 50, q: Math.random() < 0.5 }); } }
  function laco() {
    cx.clearRect(0, 0, cv.width, cv.height);
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.99; p.l--; cx.globalAlpha = Math.max(0, p.l / 120); cx.fillStyle = p.c; if (p.q) cx.fillRect(p.x, p.y, p.r * 2, p.r); else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); } if (p.l <= 0) P.splice(i, 1); }
    cx.globalAlpha = 1; requestAnimationFrame(laco);
  }
  function show() { if (calmo) return; var w = cv.width, h = cv.height; [[.2, .3], [.8, .25], [.5, .18], [.3, .55], [.7, .5]].forEach(function (k, i) { setTimeout(function () { explode(w * k[0], h * k[1], 90); }, i * 350); }); }
  laco(); show(); setInterval(show, 4500);

  var A = null;
  function tom(t0, f0, f1, dur, tipo, vol) { var o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f1, t0 + dur); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(A.destination); o.start(t0); o.stop(t0 + dur + 0.05); }
  function festa() {
    try { A = A || new (window.AudioContext || window.webkitAudioContext)(); A.resume(); } catch (e) { return; }
    var t = A.currentTime + 0.05, i;
    for (i = 0; i < 3; i++) { tom(t + i * 0.9, 650, 1250, 0.45, 'sawtooth', 0.12); tom(t + i * 0.9 + 0.45, 1250, 650, 0.45, 'sawtooth', 0.12); }
    var tc = t + 2.8, notas = [392, 523, 659, 784];
    notas.forEach(function (f, k) { tom(tc + k * 0.18, f, f, 0.22, 'square', 0.09); });
    [523, 659, 784].forEach(function (f) { tom(tc + 0.85, f, f, 1.1, 'sawtooth', 0.07); tom(tc + 0.85, f * 1.005, f * 1.005, 1.1, 'square', 0.04); });
    show();
  }
  document.getElementById('som').addEventListener('click', festa);
  document.addEventListener('pointerdown', function u() { document.removeEventListener('pointerdown', u); festa(); }, { once: true });
})();
