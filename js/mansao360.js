/* Bruce Containers · Mansão Container em 3D ao vivo · giro 360° lento, noite de gala */
(function () {
  const cv = document.getElementById("maquete");
  if (!cv || !window.THREE) return;
  const T = THREE, PI = Math.PI;
  let ren;
  try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: "high-performance" }); }
  catch (e) { cv.parentElement.style.background = "url(img/mansao-helicoptero.jpg) center/cover"; return; }
  const movel = matchMedia("(max-width: 760px)").matches;
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, movel ? 1.5 : 2));
  ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.95;
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;

  const cena = new T.Scene();
  // céu noturno em degradê + estrelas
  (function () {
    const c = document.createElement("canvas"); c.width = 2; c.height = 256; const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#02040a"); gr.addColorStop(.45, "#0a1430"); gr.addColorStop(.72, "#1d2350"); gr.addColorStop(.86, "#4a2a4a"); gr.addColorStop(1, "#8a3f22");
    g.fillStyle = gr; g.fillRect(0, 0, 2, 256); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; cena.background = t;
  })();
  cena.fog = new T.FogExp2(0x0a0f22, 0.0105);
  const cam = new T.PerspectiveCamera(38, 1, 0.1, 500);

  // luz
  cena.add(new T.HemisphereLight(0x5070b0, 0x140a06, 0.55));
  const lua = new T.DirectionalLight(0xa9c2ff, 0.55); lua.position.set(-20, 30, 14); lua.castShadow = true;
  lua.shadow.mapSize.set(movel ? 1024 : 2048, movel ? 1024 : 2048);
  Object.assign(lua.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); lua.shadow.bias = -0.0005; cena.add(lua);

  // ambiente de reflexo (inox, vidro, metais)
  (function () {
    const es = new T.Scene();
    const c = document.createElement("canvas"); c.width = 16; c.height = 256; const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#1a2850"); gr.addColorStop(.45, "#6a7cb0"); gr.addColorStop(.55, "#ffb070"); gr.addColorStop(1, "#140a06");
    g.fillStyle = gr; g.fillRect(0, 0, 16, 256); const t = new T.CanvasTexture(c);
    es.add(new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide })));
    [[0xff7a12, 6, 1, 0], [0xffffff, -5, 3, 4], [0x30c8ff, 0, -1, -7], [0xff2d9a, -6, 4, -3]].forEach(([cor, x, y, z]) => { const m = new T.Mesh(new T.PlaneGeometry(4, 2), new T.MeshBasicMaterial({ color: cor, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); });
    const pm = new T.PMREMGenerator(ren); cena.environment = pm.fromScene(es, 0.02).texture; pm.dispose();
  })();
  // ---------- texturas procedurais ----------
  function canvasTex(w, h, fn, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
  const ondulada = (r, g_, b) => canvasTex(256, 8, (g, w) => { for (let x = 0; x < w; x++) { const k = 0.78 + Math.sin(x / w * PI * 16) * 0.22; g.fillStyle = `rgb(${r * k | 0},${g_ * k | 0},${b * k | 0})`; g.fillRect(x, 0, 1, 8); } }, [3, 1]);
  const porcelanato = canvasTex(512, 512, (g, w) => { g.fillStyle = "#cfc8bd"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${150 + Math.random() * 60 | 0},${140 + Math.random() * 50 | 0},${130 + Math.random() * 40 | 0},.18)`; g.fillRect(Math.random() * w, Math.random() * w, 3, 3); } g.strokeStyle = "rgba(60,55,50,.55)"; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, [10, 10]);
  const escovado = canvasTex(256, 256, (g, w) => { g.fillStyle = "#c9cdd2"; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y++) { g.fillStyle = `rgba(${Math.random() < .5 ? 255 : 90},${Math.random() < .5 ? 255 : 95},${Math.random() < .5 ? 255 : 100},${Math.random() * .18})`; g.fillRect(0, y, w, 1); } }, [1, 3]);
  const aguaTex = canvasTex(256, 256, (g, w) => { g.fillStyle = "#0a7fa8"; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * w, r = 6 + Math.random() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(140,240,255,.55)"); gr.addColorStop(1, "rgba(140,240,255,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } }, [3, 2]);
  const quedaTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = "rgba(220,245,255,.25)"; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = Math.random() * w; g.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .6})`; g.fillRect(x, Math.random() * h, 1 + Math.random() * 1.5, 12 + Math.random() * 40); } }, [6, 1]);
  quedaTex.encoding = T.LinearEncoding;

  const M = {
    corten: new T.MeshStandardMaterial({ map: ondulada(120, 58, 28), metalness: .45, roughness: .62, envMapIntensity: .25 }),
    grafite: new T.MeshStandardMaterial({ map: ondulada(46, 50, 56), metalness: .65, roughness: .38, envMapIntensity: .35 }),
    moldura: new T.MeshStandardMaterial({ color: 0x17191d, metalness: .7, roughness: .35 }),
    vidro: new T.MeshStandardMaterial({ color: 0x0a0c10, metalness: .9, roughness: .05, emissive: 0xff9c4a, emissiveIntensity: .32, envMapIntensity: .5 }),
    led: new T.MeshBasicMaterial({ color: 0xfff1dc }),
    ledLaranja: new T.MeshBasicMaterial({ color: 0xff7a12 }),
    conc: new T.MeshStandardMaterial({ color: 0x8d8983, roughness: .92 }),
    piso: new T.MeshStandardMaterial({ map: porcelanato, color: 0x9a948c, roughness: .22, metalness: .05, envMapIntensity: .35 }),
    grama: new T.MeshStandardMaterial({ color: 0x1f3317, roughness: 1, envMapIntensity: .1 }),
    inox: new T.MeshStandardMaterial({ map: escovado, color: 0xe8ecf0, metalness: 1, roughness: .16, envMapIntensity: 1.6, side: T.DoubleSide }),
    pastilha: new T.MeshStandardMaterial({ color: 0xc9d2da, roughness: .35, emissive: 0x2a7fb0, emissiveIntensity: .25, envMapIntensity: .4 }),
    agua: new T.MeshStandardMaterial({ map: aguaTex, color: 0x5fd8ff, emissive: 0x0aa6d8, emissiveIntensity: .75, roughness: .05, metalness: .2, transparent: true, opacity: .93 }),
    queda: new T.MeshBasicMaterial({ map: quedaTex, transparent: true, opacity: .85, depthWrite: false, side: T.DoubleSide, color: 0xd8f6ff }),
    tronco: new T.MeshStandardMaterial({ color: 0x5a4636, roughness: .95 }),
    folha: new T.MeshStandardMaterial({ color: 0x173d1a, roughness: .7, side: T.DoubleSide, envMapIntensity: .2 }),
    heli: new T.MeshStandardMaterial({ color: 0x2a2d33, roughness: .7 }),
    branco: new T.MeshBasicMaterial({ color: 0xffffff }),
    preto: new T.MeshStandardMaterial({ color: 0x0b0c0f, metalness: .4, roughness: .3 })
  };
  const G = new T.Group(); cena.add(G);
  function cx(w, h, d, x, y, z, m, sombra = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; G.add(o); return o; }

  // ---------- assinatura (branca e laranja) ----------
  const assin = new Image(); const espera = [];
  function texAssin(cor, glow) {
    const c = document.createElement("canvas"); c.width = 894; c.height = 505; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    espera.push(() => { const g = c.getContext("2d"); if (glow) { g.shadowColor = glow; g.shadowBlur = 26; } g.drawImage(assin, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = cor; g.fillRect(0, 0, 894, 505); t.needsUpdate = true; });
    return t;
  }
  const assinLaranja = texAssin("#ff8a10", "#ffb000"), assinBranca = texAssin("#ffffff");
  assin.onload = () => espera.forEach(f => f()); assin.src = "img/assinatura-branca.png";

  // ---------- containers ----------
  const L = 12.19, W = 2.44, H = 2.9, B = 0.35, H2 = B + H + 0.12;
  function container(xc, zc, y0, mat, comprimento = L) {
    cx(comprimento - .2, H - .2, W - .06, xc, y0 + H / 2, zc, mat);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => cx(.15, H, .15, xc + sx * (comprimento / 2 - .075), y0 + H / 2, zc + sz * (W / 2 - .075), M.moldura));
    [y0 + .07, y0 + H - .07].forEach(y => { cx(comprimento, .14, .14, xc, y, zc + W / 2 - .07, M.moldura); cx(comprimento, .14, .14, xc, y, zc - W / 2 + .07, M.moldura); });
  }
  // térreo: dois corten lado a lado em bases de concreto
  cx(L + .6, B, 2 * W + .6, 0, B / 2, -W / 2, M.conc);
  container(0, 0, B, M.corten); container(0, -W, B, M.corten);
  // pavimento superior: dois grafite com balanços de 3 m e 4 m
  container(-3, 0, H2, M.grafite); container(4, -W, H2, M.grafite);
  cx(L + 7.4, .1, .1, 0.5, H2 - .03, W / 2 + .02, M.moldura);
  // fachadas de vidro (frente +Z) com luz quente interna
  function vidro(x, w, y, h, z) { cx(w + .1, h + .1, .06, x, y + h / 2, z, M.moldura); cx(w, h, .07, x, y + h / 2, z + .01, M.vidro, false); const n = Math.max(1, Math.round(w / 1.6)); for (let i = 1; i < n; i++) cx(.05, h, .09, x - w / 2 + i * w / n, y + h / 2, z + .02, M.moldura); }
  vidro(-1.5, 8.4, B + .2, 2.4, W / 2 + .03); vidro(-4.2, 6.6, H2 + .2, 2.4, W / 2 + .03); vidro(7.6, 4.2, H2 + .2, 2.4, -W / 2 + .03 + 0.0);
  // cabeceiras em vidro
  cx(.07, 2.4, 2.2, -9.1 - .03, H2 + 1.4, 0, M.vidro, false); cx(.07, 2.4, 2.2, 10.1 + .03, H2 + 1.4, -W, M.vidro, false);
  // frisos de LED sob os balanços e na laje
  cx(L + 7.2, .04, .05, 0.5, H2 - .1, W / 2 + .08, M.led, false);
  cx(6.2, .04, .05, -6.1, H2 + H + .02, W / 2 + .02, M.ledLaranja, false);
  cx(6.2, .04, .05, 7.1, H2 + H + .02, -W / 2 + .02, M.ledLaranja, false);
  // lâminas curvas de aço (pilares) sob os balanços
  function lamina(xTopo, zc, sentido) {
    const p0 = new T.Vector3(xTopo - sentido * 2.6, 0.02, zc), p1 = new T.Vector3(xTopo - sentido * 0.2, 0.6, zc), p2 = new T.Vector3(xTopo, H2, zc);
    const curva = new T.QuadraticBezierCurve3(p0, p1, p2);
    const forma = new T.Shape(); forma.moveTo(-.06, -.32); forma.lineTo(.06, -.32); forma.lineTo(.06, .32); forma.lineTo(-.06, .32); forma.lineTo(-.06, -.32);
    const geo = new T.ExtrudeGeometry(forma, { steps: 40, extrudePath: curva, bevelEnabled: false });
    const o = new T.Mesh(geo, M.inox); o.castShadow = true; G.add(o);
  }
  lamina(-8.6, 0, -1); lamina(9.6, -W, 1);

  // ---------- pátio, deck e jardim ----------
  const chao = new T.Mesh(new T.CircleGeometry(95, 72), M.grama); chao.rotation.x = -PI / 2; chao.receiveShadow = true; G.add(chao);
  const patio = cx(34, .06, 16, 4, .03, 6.4, M.piso, false); patio.receiveShadow = true;

  // ---------- piscina elevada 1,60 m com cascata em todo o perímetro ----------
  const P = { x0: 1, x1: 15, z0: 2.6, z1: 7.8, h: 1.6 };
  const pw = P.x1 - P.x0, pd = P.z1 - P.z0, pcx = (P.x0 + P.x1) / 2, pcz = (P.z0 + P.z1) / 2;
  cx(pw, P.h, .25, pcx, P.h / 2, P.z0, M.pastilha); cx(pw, P.h, .25, pcx, P.h / 2, P.z1, M.pastilha);
  cx(.25, P.h, pd, P.x0, P.h / 2, pcz, M.pastilha); cx(.25, P.h, pd, P.x1, P.h / 2, pcz, M.pastilha);
  const espelho = new T.Mesh(new T.PlaneGeometry(pw - .25, pd - .25), M.agua); espelho.rotation.x = -PI / 2; espelho.position.set(pcx, P.h - .06, pcz); G.add(espelho);
  // lâminas d'água descendo pelas paredes externas (perímetro)
  const quedas = [];
  function cortina(w, x, z, ry) { const o = new T.Mesh(new T.PlaneGeometry(w, P.h - .05), M.queda); o.position.set(x, P.h / 2, z); o.rotation.y = ry; G.add(o); quedas.push(o); }
  cortina(pw, pcx, P.z1 + .2, 0); cortina(pw, pcx, P.z0 - .2, PI); cortina(pd, P.x1 + .2, pcz, PI / 2);
  // fita de LED azul na borda
  [[pw + .4, pcx, P.z1 + .16], [pw + .4, pcx, P.z0 - .16]].forEach(([w, x, z]) => cx(w, .04, .04, x, .08, z, new T.MeshBasicMaterial({ color: 0x29c8ff }), false));
  const luzPisc = new T.PointLight(0x2fd0ff, 1.4, 22, 2); luzPisc.position.set(pcx, P.h + .6, pcz); cena.add(luzPisc);

  // ---------- CASCATA DE INOX (igual à foto): arco ∩ na cabeça lateral, entrando na piscina ----------
  const C = new T.Group(); G.add(C);
  const CW = 2.6, RR = 1.15, ZT = 4.2, xPerna = P.x0 - 1.0;
  (function () {
    const forma = new T.Shape();
    // perfil em XY (x = direção da piscina, y = altura); extrudado na largura (Z)
    const e = .035, pts = [];
    pts.push([xPerna, 0]); pts.push([xPerna, ZT - RR]);
    for (let i = 0; i <= 24; i++) { const a = PI - i * PI / 24; pts.push([xPerna + RR + Math.cos(a) * RR, ZT - RR + Math.sin(a) * RR]); }
    const xBico = xPerna + 2 * RR; pts.push([xBico, ZT - RR - .55]); pts.push([xBico + .18, ZT - RR - .72]);
    const nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
    forma.moveTo(pts[0][0] - nrm[0][0] * e, pts[0][1] - nrm[0][1] * e);
    pts.forEach((p, i) => forma.lineTo(p[0] - nrm[i][0] * e, p[1] - nrm[i][1] * e));
    for (let i = pts.length - 1; i >= 0; i--) forma.lineTo(pts[i][0] + nrm[i][0] * e, pts[i][1] + nrm[i][1] * e);
    const geo = new T.ExtrudeGeometry(forma, { depth: CW, bevelEnabled: false, curveSegments: 24 });
    const arco = new T.Mesh(geo, M.inox); arco.position.z = pcz - CW / 2; arco.castShadow = true; C.add(arco);
    // bico: lâmina d'água larga caindo dentro da piscina (animada)
    const yBico = ZT - RR - .72, alt = yBico - (P.h - .06);
    const lam = new T.Mesh(new T.PlaneGeometry(CW * .92, alt), new T.MeshBasicMaterial({ map: quedaTex.clone(), transparent: true, opacity: .92, depthWrite: false, side: T.DoubleSide, color: 0xe6fbff }));
    lam.material.map.needsUpdate = true; lam.material.map.repeat.set(4, 1);
    lam.position.set(xBico + .25, P.h - .06 + alt / 2, pcz); lam.rotation.y = PI / 2; lam.rotation.x = -0.12; C.add(lam); quedas.push(lam);
    // espuma onde a água bate
    const esp = new T.Mesh(new T.CircleGeometry(1.2, 32), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false }));
    esp.rotation.x = -PI / 2; esp.scale.set(.55, 1.2, 1); esp.position.set(xBico + .4, P.h - .04, pcz); C.add(esp); C.userData.espuma = esp;
    // ASSINATURA GRANDE cortada a laser NA FRENTE da cascata (face externa da perna)
    const sw = CW * .95, sh = sw * 505 / 894;
    const placa = new T.Mesh(new T.PlaneGeometry(sw, sh), new T.MeshBasicMaterial({ map: assinLaranja, transparent: true, depthWrite: false, toneMapped: false }));
    placa.position.set(xPerna - .045, ZT - RR - .3, pcz); placa.rotation.y = -PI / 2; C.add(placa);
    const placa2 = placa.clone(); placa2.position.z += 0; placa2.position.x = xPerna + .045; placa2.rotation.y = PI / 2; placa2.visible = false; C.add(placa2);
    const brilho = new T.PointLight(0xff7a10, 3.2, 14, 2); brilho.position.set(xPerna - 1.2, ZT - 1.4, pcz); cena.add(brilho); C.userData.brilho = brilho;
    C.userData.base = [xPerna, ZT];
  })();

  // ---------- fachos (cones volumétricos aditivos) ----------
  const feixeGeo = (() => { const g = new T.CylinderGeometry(.06, 1.9, 26, 24, 1, true); g.translate(0, -13, 0); g.rotateX(-PI / 2); return g; })();
  function matFeixe(cor) {
    return new T.ShaderMaterial({
      uniforms: { cor: { value: new T.Color(cor) }, forca: { value: 1 } },
      vertexShader: "varying float vd; varying vec3 vn; varying vec3 vv; void main(){ vd = clamp(position.z/26.0,0.0,1.0); vec4 mv = modelViewMatrix*vec4(position,1.0); vn = normalize(normalMatrix*normal); vv = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",
      fragmentShader: "uniform vec3 cor; uniform float forca; varying float vd; varying vec3 vn; varying vec3 vv; void main(){ float bord = pow(abs(dot(vn,vv)),1.6); float a = (1.0-vd)*(1.0-vd)*bord*0.55*forca; gl_FragColor = vec4(cor*1.6, a); }",
      transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide
    });
  }
  function feixe(cor) { const m = new T.Mesh(feixeGeo, matFeixe(cor)); m.frustumCulled = false; return m; }

  // moving heads de balada no perímetro: giram 360° o tempo todo e trocam de cor
  const heads = [], cores = [0xff2d6f, 0x2f7bff, 0x22ffb0, 0xffb000, 0xb84dff, 0xff5a1f, 0x30e0ff, 0xff3cf0];
  const CEN = new T.Vector3(3.5, 0, 1.5);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * PI * 2, r = 19;
    const base = new T.Group(); base.position.set(CEN.x + Math.cos(a) * r, 0, CEN.z + Math.sin(a) * r); G.add(base);
    const corpo = new T.Mesh(new T.CylinderGeometry(.35, .45, .5, 16), M.preto); corpo.position.y = .25; base.add(corpo);
    const giro = new T.Group(); giro.position.y = .6; base.add(giro);
    const f1 = feixe(cores[i]), f2 = feixe(cores[(i + 3) % 8]); giro.add(f1); giro.add(f2);
    const lente = new T.Mesh(new T.SphereGeometry(.18, 12, 8), new T.MeshBasicMaterial({ color: cores[i] })); lente.position.y = .1; base.add(lente);
    heads.push({ giro, f1, f2, lente, fase: i * .9, i });
  }
  // fachos laranja e amarelos explodindo PARA FORA da cascata
  const explos = [];
  for (let i = 0; i < 14; i++) {
    const f = feixe(i % 2 ? 0xffd21a : 0xff6a00); f.scale.set(.7, .7, .55);
    const g = new T.Group(); g.position.set(xPerna - .2, ZT - 1.2, pcz); g.add(f); C.add(g);
    explos.push({ g, f, az: -PI / 2 + (i / 13 - .5) * 2.6, el: .15 + (i % 4) * .22, fase: i * .7 });
  }

  // ---------- FAIXA DE 1,5 m EM VOLTA DA PISCINA (pedra tipo madeira antiderrapante) ----------
  const madeiraPedra = canvasTex(512, 512, (g, w) => {
    for (let i = 0; i < 8; i++) {
      const y0 = i * 64, tom = 120 + (i * 37 % 40);
      const gr = g.createLinearGradient(0, y0, w, y0 + 64); gr.addColorStop(0, `rgb(${tom},${tom * .72 | 0},${tom * .5 | 0})`); gr.addColorStop(1, `rgb(${tom - 22},${(tom - 22) * .72 | 0},${(tom - 22) * .5 | 0})`);
      g.fillStyle = gr; g.fillRect(0, y0, w, 64);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(60,38,22,${.08 + Math.random() * .12})`; g.lineWidth = 1 + Math.random() * 1.5; g.beginPath(); const yy = y0 + Math.random() * 64; g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + 3, w * .6, yy - 3, w, yy + 1); g.stroke(); }
      g.fillStyle = "rgba(25,16,10,.75)"; g.fillRect(0, y0 + 62, w, 2);
      const jx = (i * 173) % w; g.fillRect(jx, y0, 2, 64);
    }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * w, 1, 1); }
  }, [1, 1]);
  const mFaixa = new T.MeshStandardMaterial({ map: madeiraPedra, roughness: .72, metalness: 0, envMapIntensity: .3 });
  (function () {
    const F = 1.5, e = .1, xa = P.x0 - F, xb = P.x1 + F, za = Math.max(P.z0 - F, 1.32), zb = P.z1 + F;
    const placa = (x0, x1, z0, z1) => { const t = madeiraPedra.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set((x1 - x0) / 2.4, (z1 - z0) / 2.4); const m = mFaixa.clone(); m.map = t; const o = cx(x1 - x0, e, z1 - z0, (x0 + x1) / 2, e / 2 + .02, (z0 + z1) / 2, m, false); o.receiveShadow = true; };
    placa(xa, xb, P.z1, zb); placa(xa, xb, za, P.z0); placa(xa, P.x0, P.z0, P.z1); placa(P.x1, xb, P.z0, P.z1);
    // canaleta de inox recebendo a água das cascatas do perímetro
    [[pw + .6, pcx, P.z1 + .32, 0], [pw + .6, pcx, P.z0 - .32, 0]].forEach(([w, x, z]) => cx(w, .03, .14, x, e + .035, z, M.inox, false));
    cx(.14, .03, pd + .6, P.x1 + .32, e + .035, pcz, M.inox, false);
  })();

  // ---------- DECK ELEVADO DE LUXO (nível da borda, 1,60 m) com 4 espreguiçadeiras e jacuzzi ----------
  const DK = { x0: P.x1 + .15, x1: P.x1 + 6.6, z0: 1.5, z1: P.z1 + 1.5, y: P.h };
  const jaz = { x: DK.x1 - 1.75, z: DK.z1 - 1.85, r: 1.35 };
  const jacuzzi = {};
  (function () {
    const w = DK.x1 - DK.x0, d = DK.z1 - DK.z0;
    const t = madeiraPedra.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w / 2.4, d / 2.4);
    const mDeck = new T.MeshStandardMaterial({ map: t, roughness: .6, envMapIntensity: .35 });
    cx(w, .14, d, DK.x0 + w / 2, DK.y - .07, DK.z0 + d / 2, mDeck);
    // base em pedra escura com fita de LED
    cx(w - .1, DK.y - .14, d - .1, DK.x0 + w / 2, (DK.y - .14) / 2, DK.z0 + d / 2, new T.MeshStandardMaterial({ color: 0x2b2622, roughness: .8 }));
    cx(w, .04, .04, DK.x0 + w / 2, DK.y - .16, DK.z1 + .01, M.ledLaranja, false);
    cx(.04, .04, d, DK.x1 + .01, DK.y - .16, DK.z0 + d / 2, M.ledLaranja, false);
    // guarda-corpo de vidro com corrimão de inox
    const vidroG = new T.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: .18, roughness: .02, metalness: 0, envMapIntensity: 1.2, side: T.DoubleSide });
    [[w, DK.x0 + w / 2, DK.z1, 0], [w - 1.4, DK.x0 + (w + 1.4) / 2, DK.z0, 0]].forEach(([l, x, z]) => { cx(l, 1.0, .03, x, DK.y + .5, z, vidroG, false); cx(l, .05, .07, x, DK.y + 1.02, z, M.inox, false); });
    cx(.03, 1.0, d, DK.x1, DK.y + .5, DK.z0 + d / 2, vidroG, false); cx(.07, .05, d, DK.x1, DK.y + 1.02, DK.z0 + d / 2, M.inox, false);
    // escada de acesso (lado da frente, junto à casa)
    for (let k = 0; k < 9; k++) { const h = (k + 1) * DK.y / 9; cx(1.3, .06, .32, DK.x0 + .75, h - .03, DK.z0 - .32 * (9 - k) + .16, mDeck); }
    // 4 espreguiçadeiras de luxo (estrutura em inox escovado, estofado off-white, almofada e toalha laranja)
    const mEst = new T.MeshStandardMaterial({ color: 0xf1ece2, roughness: .85 });
    const mToalha = new T.MeshStandardMaterial({ color: 0xff7a12, roughness: .9 });
    for (let k = 0; k < 4; k++) {
      const z = DK.z0 + .9 + k * 1.05, x = DK.x0 + 2.2, g = new T.Group(); g.position.set(x, DK.y, z); G.add(g);
      const base = new T.Mesh(new T.BoxGeometry(1.45, .1, .72), M.inox); base.position.set(.1, .32, 0); g.add(base);
      [[-.55, -.3], [-.55, .3], [.7, -.3], [.7, .3]].forEach(([px, pz]) => { const p = new T.Mesh(new T.CylinderGeometry(.025, .025, .3, 8), M.inox); p.position.set(px, .15, pz); g.add(p); });
      const assento = new T.Mesh(new T.BoxGeometry(1.4, .1, .68), mEst); assento.position.set(.12, .42, 0); assento.castShadow = true; g.add(assento);
      const encosto = new T.Mesh(new T.BoxGeometry(.75, .1, .68), mEst); encosto.position.set(-.82, .62, 0); encosto.rotation.z = -.62; encosto.castShadow = true; g.add(encosto);
      const alm = new T.Mesh(new T.BoxGeometry(.32, .1, .5), mToalha); alm.position.set(-.95, .82, 0); alm.rotation.z = -.62; g.add(alm);
      const toalha = new T.Mesh(new T.BoxGeometry(.5, .02, .69), mToalha); toalha.position.set(.55, .48, 0); g.add(toalha);
      if (k % 2 === 0) { const mesa = new T.Mesh(new T.CylinderGeometry(.22, .22, .45, 20), M.inox); mesa.position.set(-.4, .225, .55); g.add(mesa); }
    }
    // JACUZZI DE LUXO: casco em pedra clara, borda de inox, água pressurizada em movimento extremo
    const casco = new T.Mesh(new T.CylinderGeometry(jaz.r + .18, jaz.r + .22, .85, 48), new T.MeshStandardMaterial({ color: 0xd9d2c5, roughness: .4, envMapIntensity: .5 }));
    casco.position.set(jaz.x, DK.y + .42, jaz.z); casco.castShadow = true; G.add(casco);
    const aro = new T.Mesh(new T.TorusGeometry(jaz.r + .1, .06, 10, 64), M.inox); aro.rotation.x = PI / 2; aro.position.set(jaz.x, DK.y + .86, jaz.z); G.add(aro);
    const ledJ = new T.Mesh(new T.TorusGeometry(jaz.r + .2, .025, 6, 64), new T.MeshBasicMaterial({ color: 0xff2d9a })); ledJ.rotation.x = PI / 2; ledJ.position.set(jaz.x, DK.y + .05, jaz.z); G.add(ledJ);
    const planoAgua = new T.RingGeometry(.01, jaz.r, 56, 14); planoAgua.rotateX(-PI / 2);
    const mAguaJ = new T.MeshStandardMaterial({ color: 0x9ff0ff, emissive: 0x1a9fd8, emissiveIntensity: .9, roughness: .05, metalness: .1, transparent: true, opacity: .9 });
    const agua = new T.Mesh(planoAgua, mAguaJ); agua.position.set(jaz.x, DK.y + .8, jaz.z); G.add(agua);
    const pa = planoAgua.attributes.position, base0 = new Float32Array(pa.count);
    for (let i = 0; i < pa.count; i++) base0[i] = Math.hypot(pa.getX(i), pa.getZ(i));
    jacuzzi.agua = agua; jacuzzi.pos = pa; jacuzzi.r0 = base0; jacuzzi.mat = mAguaJ; jacuzzi.led = ledJ;
    // espuma/bolhas saltando
    const nB = 260, pb = new Float32Array(nB * 3), vb = [];
    for (let i = 0; i < nB; i++) { const a = Math.random() * PI * 2, r = Math.random() * jaz.r * .95; pb[i * 3] = jaz.x + Math.cos(a) * r; pb[i * 3 + 1] = DK.y + .8 + Math.random() * .4; pb[i * 3 + 2] = jaz.z + Math.sin(a) * r; vb.push(.6 + Math.random() * 1.6); }
    const gb = new T.BufferGeometry(); gb.setAttribute("position", new T.BufferAttribute(pb, 3));
    const bolhas = new T.Points(gb, new T.PointsMaterial({ color: 0xffffff, size: .07, transparent: true, opacity: .85, depthWrite: false })); G.add(bolhas);
    jacuzzi.bolhas = bolhas; jacuzzi.vb = vb;
    // jatos laterais (cones brancos pulsando)
    jacuzzi.jatos = [];
    for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; const j = new T.Mesh(new T.ConeGeometry(.12, .7, 12, 1, true), new T.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: .55, depthWrite: false })); j.position.set(jaz.x + Math.cos(a) * jaz.r * .7, DK.y + .95, jaz.z + Math.sin(a) * jaz.r * .7); G.add(j); jacuzzi.jatos.push(j); }
    // luzes coloridas saindo da jacuzzi
    jacuzzi.luz = new T.PointLight(0xff2d9a, 2.2, 9, 2); jacuzzi.luz.position.set(jaz.x, DK.y + 1.1, jaz.z); cena.add(jacuzzi.luz);
    jacuzzi.fachos = [];
    for (let k = 0; k < 8; k++) { const f = feixe(cores[k]); f.scale.set(.45, .45, .38); const g = new T.Group(); g.position.set(jaz.x, DK.y + .85, jaz.z); g.add(f); G.add(g); jacuzzi.fachos.push({ g, f, k }); }
  })();

  // ---------- drone vigia de alta tecnologia ----------
  const D = new T.Group(); cena.add(D);
  (function () {
    const carbono = new T.MeshStandardMaterial({ color: 0x15171b, metalness: .6, roughness: .28 });
    const corpo = new T.Mesh(new T.BoxGeometry(1.1, .32, .7), carbono); corpo.castShadow = true; D.add(corpo);
    const cupula = new T.Mesh(new T.SphereGeometry(.34, 20, 12, 0, PI * 2, 0, PI / 2), carbono); cupula.position.y = .14; cupula.scale.set(1.3, .6, 1); D.add(cupula);
    const anel = new T.Mesh(new T.TorusGeometry(.5, .03, 8, 40), M.ledLaranja); anel.rotation.x = PI / 2; anel.position.y = -.05; D.add(anel);
    const topo = new T.Mesh(new T.PlaneGeometry(.95, .95 * 505 / 894), new T.MeshBasicMaterial({ map: assinLaranja, transparent: true, depthWrite: false, toneMapped: false }));
    topo.rotation.x = -PI / 2; topo.position.y = .2; D.add(topo);
    D.userData.rotores = [];
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz], k) => {
      const braco = new T.Mesh(new T.BoxGeometry(.95, .06, .1), carbono); braco.position.set(sx * .55, 0, sz * .45); braco.rotation.y = Math.atan2(sz * .45, sx * .55) * -1; D.add(braco);
      const motor = new T.Mesh(new T.CylinderGeometry(.08, .08, .14, 12), carbono); motor.position.set(sx * 1.0, .07, sz * .82); D.add(motor);
      const guarda = new T.Mesh(new T.TorusGeometry(.46, .025, 6, 40), carbono); guarda.rotation.x = PI / 2; guarda.position.set(sx * 1.0, .1, sz * .82); D.add(guarda);
      const disco = new T.Mesh(new T.CircleGeometry(.43, 32), new T.MeshBasicMaterial({ color: 0x9aa4b0, transparent: true, opacity: .18, side: T.DoubleSide, depthWrite: false })); disco.rotation.x = -PI / 2; disco.position.set(sx * 1.0, .15, sz * .82); D.add(disco);
      const pa = new T.Mesh(new T.BoxGeometry(.84, .012, .07), carbono); pa.position.set(sx * 1.0, .16, sz * .82); D.add(pa); D.userData.rotores.push(pa);
      const luz = new T.Mesh(new T.SphereGeometry(.07, 10, 8), new T.MeshBasicMaterial({ color: sx > 0 ? 0x00ff5a : 0xff1a1a })); luz.position.set(sx * 1.0, -.02, sz * .82); D.add(luz);
    });
    const strobe = new T.Mesh(new T.SphereGeometry(.09, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); strobe.position.y = .3; D.add(strobe); D.userData.strobe = strobe;
    const cam_ = new T.Mesh(new T.SphereGeometry(.12, 12, 10), M.preto); cam_.position.y = -.24; D.add(cam_);
    // holofote de vigilância varrendo o chão
    const holo = new T.SpotLight(0xe8f2ff, 6, 40, .26, .5, 1.6); holo.position.set(0, -.3, 0); D.add(holo); D.add(holo.target); D.userData.holo = holo;
    const cone = feixe(0xcfe4ff); cone.scale.set(.45, .45, .5); D.add(cone); D.userData.cone = cone;
  })();

  // ---------- heliponto com jogo completo de luzes ----------
  const anelHeli = [];
  (function () {
    const hx = 30, hz = -6, R = 8.2;
    const pad = new T.Mesh(new T.CylinderGeometry(R, R, .14, 64), M.heli); pad.position.set(hx, .07, hz); pad.receiveShadow = true; G.add(pad);
    const aro = new T.Mesh(new T.TorusGeometry(R - .7, .1, 6, 80), M.branco); aro.rotation.x = PI / 2; aro.position.set(hx, .15, hz); G.add(aro);
    const hMat = new T.MeshBasicMaterial({ color: 0xffffff });
    [[-1.4, 0, .55, 4.2], [1.4, 0, .55, 4.2], [0, 0, 2.3, .55]].forEach(([dx, dz, w, d]) => { const o = new T.Mesh(new T.BoxGeometry(w, .02, d), hMat); o.position.set(hx + dx, .15, hz + dz); G.add(o); });
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; const l = new T.Mesh(new T.SphereGeometry(.13, 10, 8), new T.MeshBasicMaterial({ color: i % 2 ? 0x30ff6a : 0xffd000 })); l.position.set(hx + Math.cos(a) * (R + .15), .2, hz + Math.sin(a) * (R + .15)); G.add(l); }
    for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2; const l = new T.Mesh(new T.CylinderGeometry(.16, .16, .05, 12), new T.MeshBasicMaterial({ color: 0x331500 })); l.position.set(hx + Math.cos(a) * (R - 1.2), .16, hz + Math.sin(a) * (R - 1.2)); G.add(l); anelHeli.push(l); }
    // postes de holofote iluminando a aeronave
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * PI * 2 + PI / 4, px = hx + Math.cos(a) * (R + 1.4), pz = hz + Math.sin(a) * (R + 1.4);
      const p = new T.Mesh(new T.CylinderGeometry(.08, .1, 5.2, 8), M.preto); p.position.set(px, 2.6, pz); G.add(p);
      const cab = new T.Mesh(new T.BoxGeometry(.4, .3, .4), M.preto); cab.position.set(px, 5.3, pz); G.add(cab);
      if (!movel || k % 2 === 0) { const sl = new T.SpotLight(0xfff1e0, 0.9, 30, .6, .5, 1.4); sl.position.set(px, 5.3, pz); sl.target.position.set(hx, 1.5, hz); G.add(sl); G.add(sl.target); }
    }
    // biruta iluminada
    const m_ = new T.Mesh(new T.CylinderGeometry(.05, .05, 4, 8), M.preto); m_.position.set(hx + R + 1, 2, hz - 5); G.add(m_);
    const bir = new T.Mesh(new T.CylinderGeometry(.18, .35, 1.6, 16, 1, true), new T.MeshStandardMaterial({ color: 0xff6a00, emissive: 0xff4a00, emissiveIntensity: .5, side: T.DoubleSide })); bir.rotation.z = PI / 2 - .15; bir.position.set(hx + R + 1.8, 3.85, hz - 5); G.add(bir);
    // moving heads girando em volta do heliponto
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * PI * 2, px = hx + Math.cos(a) * (R + .9), pz = hz + Math.sin(a) * (R + .9);
      const base = new T.Group(); base.position.set(px, 0, pz); G.add(base);
      const corpo = new T.Mesh(new T.CylinderGeometry(.3, .38, .45, 14), M.preto); corpo.position.y = .22; base.add(corpo);
      const giro = new T.Group(); giro.position.y = .55; base.add(giro);
      const f1 = feixe(0xff7a00), f2 = feixe(0xffd000); f1.scale.set(.8, .8, .8); f2.scale.set(.8, .8, .8); giro.add(f1); giro.add(f2);
      const lente = new T.Mesh(new T.SphereGeometry(.15, 10, 8), new T.MeshBasicMaterial({ color: 0xff8a10 })); lente.position.y = .1; base.add(lente);
      heads.push({ giro, f1, f2, lente, fase: k * 1.6 + 3, i: k * 2 + 1 });
    }
  })();

  // ---------- helicóptero preto (modelo do Bruce), trem de pouso baixado, assinatura pintada na fuselagem ----------
  const HX = 30, HZ = -6;
  const HEL = new T.Group(); HEL.position.set(HX, .14, HZ); HEL.rotation.y = 2.5; G.add(HEL);
  HEL.userData.rotor = new T.Group(); HEL.userData.beacon = new T.Object3D();
  (function () {
    if (!T.GLTFLoader) return;
    const ALT = 0.55, ESC = 13.5;
    new T.GLTFLoader().load("img/helicoptero.glb", gl => {
      let corpo = null; gl.scene.traverse(o => { if (o.isMesh && !corpo) corpo = o; });
      if (!corpo) return;
      const mapa = corpo.material && corpo.material.map;
      corpo.material = new T.MeshPhysicalMaterial({ map: mapa || null, color: 0x040405, metalness: 0, roughness: .42, clearcoat: .8, clearcoatRoughness: .08, envMapIntensity: .45 });
      corpo.geometry = corpo.geometry.clone(); corpo.updateMatrixWorld(true); corpo.geometry.applyMatrix4(corpo.matrixWorld);
      corpo.geometry.applyMatrix4(new T.Matrix4().makeRotationY(PI)); corpo.geometry.scale(ESC, ESC, ESC);
      corpo.geometry.computeBoundingBox(); const bb = corpo.geometry.boundingBox; corpo.geometry.translate(0, ALT - bb.min.y, 0);
      corpo.geometry.computeVertexNormals();
      corpo.position.set(0, 0, 0); corpo.rotation.set(0, 0, 0); corpo.scale.set(1, 1, 1); corpo.castShadow = true; corpo.receiveShadow = true;
      HEL.add(corpo);
      // rotor de 5 pás (gira devagar)
      const rot = HEL.userData.rotor; rot.position.set(1.49, 5.2, 0); HEL.add(rot);
      const pmat = new T.MeshPhysicalMaterial({ color: 0x050506, roughness: .35, clearcoat: 1 });
      const cubo = new T.Mesh(new T.SphereGeometry(.38, 20, 12), pmat); cubo.scale.y = .45; rot.add(cubo);
      for (let k = 0; k < 5; k++) { const b = new T.Group(); b.rotation.y = k / 5 * PI * 2; const pa = new T.Mesh(new T.BoxGeometry(6.3, .05, .34), pmat); pa.position.x = 3.5; pa.castShadow = true; b.add(pa); rot.add(b); }
      // trem de pouso baixado
      const pneu = new T.MeshStandardMaterial({ color: 0x111111, roughness: .85 }), cromo = new T.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: .12 });
      [[5.16, 0, .24], [.6, -1.15, .28], [.6, 1.15, .28]].forEach(([x, z, r]) => {
        const w = new T.Mesh(new T.CylinderGeometry(r, r, .18, 24), pneu); w.rotation.x = PI / 2; w.position.set(x, r, z); w.castShadow = true; HEL.add(w);
        const c = new T.Mesh(new T.CylinderGeometry(r * .55, r * .55, .2, 16), cromo); c.rotation.x = PI / 2; c.position.set(x, r, z); HEL.add(c);
        const h = new T.Mesh(new T.CylinderGeometry(.055, .055, ALT + .4, 10), cromo); h.position.set(x, r + (ALT + .4) / 2 - .05, z * .85); HEL.add(h);
      });
      // luzes de navegação e anticolisão
      [[1, 1.9, 1.25, 0x00ff5a], [1, 1.9, -1.25, 0xff1a1a]].forEach(([x, y, z, c]) => { const l = new T.Mesh(new T.SphereGeometry(.08, 8, 6), new T.MeshBasicMaterial({ color: c })); l.position.set(x, y, z); HEL.add(l); });
      const bc = new T.Mesh(new T.SphereGeometry(.1, 8, 6), new T.MeshBasicMaterial({ color: 0xff2020 })); bc.position.set(.3, 4.75, 0); HEL.add(bc); HEL.userData.beacon = bc;
      // ASSINATURA pintada sobre a fuselagem (decalque que acompanha a superfície)
      HEL.updateMatrixWorld(true);
      const pintar = () => {
        if (!T.DecalGeometry) return;
        const dm = new T.MeshBasicMaterial({ map: assinLaranja, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, toneMapped: false });
        const lado = (x, y, larg, sz) => {
          const h = larg * 505 / 894;
          const pos = HEL.localToWorld(new T.Vector3(x, y, sz * 1.0));
          const ori = new T.Euler(0, HEL.rotation.y + (sz > 0 ? 0 : PI), 0);
          const g = new T.DecalGeometry(corpo, pos, ori, new T.Vector3(larg, h, 2.2));
          const d = new T.Mesh(g, dm); d.renderOrder = 2; G.add(d);
        };
        lado(2.3, 2.2, 2.6, 1); lado(2.3, 2.2, 2.6, -1); lado(-5.15, 4.43, 1.0, 1); lado(-5.15, 4.43, 1.0, -1);
      };
      pintar();
    });
  })();

  // ---------- palmeiras e balizadores ----------
  const folhaGeo = (() => { const g = new T.PlaneGeometry(3.4, .7, 12, 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 1.7; const w = p.getY(i) * (1 - u / 3.6); p.setXYZ(i, u, .5 * u - .22 * u * u + Math.abs(w) * .25, w); } g.computeVertexNormals(); return g; })();
  function palmeira(x, z, h) {
    const tr = new T.Mesh(new T.CylinderGeometry(.13, .22, h, 8), M.tronco); tr.position.set(x, h / 2, z); tr.castShadow = true; G.add(tr);
    for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2 + h; const f = new T.Mesh(folhaGeo, M.folha); f.position.set(x, h, z); f.rotation.y = a; f.castShadow = true; G.add(f); }
    if (!movel) { const up = new T.PointLight(0xffc27a, .6, 7, 2); up.position.set(x + .5, .3, z + .5); cena.add(up); }
  }
  [[-12, 8, 7], [-13, -6, 8], [18, 11, 7.5], [-19, 14, 6.5], [13, -8, 8], [30, 6, 7]].forEach(p => palmeira(...p));
  for (let i = 0; i < 18; i++) { const x = -14 + i * 2.4; const b = new T.Mesh(new T.CylinderGeometry(.07, .07, .4, 8), M.led); b.position.set(x, .2, 13.2); G.add(b); }

  // ---------- totem Bruce Containers (igual ao do filme) ----------
  (function () {
    const c = document.createElement("canvas"); c.width = 512; c.height = 1024; const g = c.getContext("2d");
    const desenha = () => {
      g.fillStyle = "#0D192A"; g.fillRect(0, 0, 512, 1024);
      g.fillStyle = "#fff"; g.font = "800 150px 'Barlow Condensed', Arial Narrow, Arial"; g.textAlign = "center"; g.fillText("BRUCE", 256, 250);
      g.fillStyle = "#F28A1E"; g.font = "600 56px 'Barlow Condensed', Arial Narrow, Arial"; g.fillText("C O N T A I N E R S", 256, 330); g.fillRect(40, 372, 432, 12);
      if (assin.complete && assin.naturalWidth) g.drawImage(assin, 36, 450, 440, 249);
      g.fillStyle = "#E9EEF3"; g.font = "600 44px 'Barlow Condensed', Arial"; g.fillText("Eng. Bruce Flôres", 256, 830);
      g.fillStyle = "#9fb0c4"; g.font = "500 30px 'Barlow Condensed', Arial"; g.fillText("Engenheiro Civil", 256, 880);
      tex.needsUpdate = true;
    };
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; espera.push(desenha); desenha();
    const face = new T.MeshStandardMaterial({ map: tex, roughness: .5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .45 });
    const o = new T.Mesh(new T.BoxGeometry(1.3, 2.6, .25), [M.moldura, M.moldura, M.moldura, M.moldura, face, M.moldura]);
    o.position.set(-6.5, 1.3, 11); o.rotation.y = .35; o.castShadow = true; G.add(o);
  })();

  // ---------- estrelas ----------
  (function () { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, e = .15 + Math.random() * 1.3, r = 220; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); cena.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.1, sizeAttenuation: false, fog: false }))); })();

  // ---------- câmera: giro 360° lento e contínuo ----------
  let ang = -0.35, alvoAng = ang, arrastando = false, ux = 0, auto = true, tAuto;
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tamanho() { const r = cv.getBoundingClientRect(); if (!r.width) return; ren.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); }
  addEventListener("resize", tamanho); tamanho();
  cv.addEventListener("pointerdown", e => { arrastando = true; ux = e.clientX; auto = false; clearTimeout(tAuto); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (!arrastando) return; alvoAng -= (e.clientX - ux) * 0.006; ux = e.clientX; });
  const solta = () => { arrastando = false; tAuto = setTimeout(() => auto = true, 3000); };
  cv.addEventListener("pointerup", solta); cv.addEventListener("pointercancel", solta);
  let visivel = true; new IntersectionObserver(es => { visivel = es[0].isIntersecting; }, { threshold: 0.05 }).observe(cv);

  const tmp = new T.Vector3(); let ult = performance.now(), tempo = 0;
  function quadro(t) {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (t - ult) / 1000); ult = t;
    if (!visivel || document.hidden) return;
    tempo += dt;
    if (auto && !reduzir) alvoAng += dt * 0.11; // ~57 s por volta completa
    ang += (alvoAng - ang) * 0.06;
    const R = cam.aspect < 1 ? 44 : 36;
    cam.position.set(CEN.x + Math.sin(ang) * R, 9 + Math.sin(ang * .5) * 2.2, CEN.z + Math.cos(ang) * R);
    cam.lookAt(CEN.x, 3.0, CEN.z);

    // água caindo
    quedas.forEach((q, k) => { q.material.map.offset.y = (tempo * (k > 2 ? 1.6 : 1.1)) % 1; });
    aguaTex.offset.set(Math.sin(tempo * .3) * .05, tempo * .02);
    const esp = C.userData.espuma; esp.material.opacity = .45 + Math.sin(tempo * 9) * .12; esp.scale.x = .55 + Math.sin(tempo * 7) * .05;

    // luzes de balada: 360° o tempo todo + troca de cor
    heads.forEach(h => {
      h.giro.rotation.y = tempo * 0.9 + h.fase;
      h.f1.rotation.x = -0.35 - (0.25 + Math.sin(tempo * .7 + h.fase) * .2);
      h.f2.rotation.x = -0.35 - (0.25 + Math.cos(tempo * .6 + h.fase) * .2); h.f2.rotation.y = PI;
      const c1 = new T.Color().setHSL((tempo * .05 + h.i / 8) % 1, 1, .55), c2 = new T.Color().setHSL((tempo * .05 + h.i / 8 + .4) % 1, 1, .55);
      h.f1.material.uniforms.cor.value.copy(c1); h.f2.material.uniforms.cor.value.copy(c2); h.lente.material.color.copy(c1);
    });
    // jacuzzi: água pressurizada ondulando forte, bolhas, jatos e luzes coloridas girando
    if (jacuzzi.pos) {
      const pa = jacuzzi.pos;
      for (let i = 0; i < pa.count; i++) {
        const r = jacuzzi.r0[i]; const x = pa.getX(i), z = pa.getZ(i);
        const y = r > jaz.r * .97 ? 0 : (Math.sin(r * 9 - tempo * 9) * .045 + Math.sin(x * 7 + tempo * 6.3) * Math.cos(z * 6 - tempo * 7.1) * .05 + (Math.random() - .5) * .025);
        pa.setY(i, y);
      }
      pa.needsUpdate = true; jacuzzi.agua.geometry.computeVertexNormals();
      const bp = jacuzzi.bolhas.geometry.attributes.position;
      for (let i = 0; i < bp.count; i++) {
        let y = bp.getY(i) + jacuzzi.vb[i] * dt;
        if (y > DK.y + 1.35) { const a = Math.random() * PI * 2, r = Math.random() * jaz.r * .95; bp.setXYZ(i, jaz.x + Math.cos(a) * r, DK.y + .8, jaz.z + Math.sin(a) * r); }
        else bp.setY(i, y);
      }
      bp.needsUpdate = true;
      jacuzzi.jatos.forEach((j, k) => { const s = .7 + Math.abs(Math.sin(tempo * 8 + k)) * .8; j.scale.set(1, s, 1); j.position.y = DK.y + .82 + .35 * s / 2; });
      const cj = new T.Color().setHSL((tempo * .12) % 1, 1, .55);
      jacuzzi.luz.color.copy(cj); jacuzzi.mat.emissive.copy(cj).multiplyScalar(.6); jacuzzi.led.material.color.copy(cj);
      jacuzzi.fachos.forEach(o => { o.g.rotation.order = "YXZ"; o.g.rotation.y = o.k / 8 * PI * 2 + tempo * 1.4; o.g.rotation.x = -(.9 + Math.sin(tempo * 2 + o.k) * .25); o.f.material.uniforms.cor.value.setHSL((tempo * .12 + o.k / 8) % 1, 1, .55); });
    }
    // cascata: laranja e amarelo explodindo para fora, pulsando
    explos.forEach(e => {
      const az = e.az + Math.sin(tempo * .8 + e.fase) * .35;
      e.g.rotation.set(0, 0, 0); e.g.rotation.order = "YXZ"; e.g.rotation.y = az; e.g.rotation.x = -(e.el + Math.sin(tempo * 1.3 + e.fase) * .08);
      e.f.material.uniforms.forca.value = .8 + Math.sin(tempo * 3 + e.fase) * .35;
    });
    C.userData.brilho.intensity = 3 + Math.sin(tempo * 3) * .8;

    // drone: sobrevoa a casa e a piscina num oito lento
    const s = tempo * 0.16;
    D.position.set(CEN.x + Math.sin(s) * 13, 9.5 + Math.sin(s * 2.3) * .8, CEN.z + Math.sin(s * 2) * 6.5);
    tmp.set(CEN.x + Math.sin(s + .05) * 13, D.position.y, CEN.z + Math.sin((s + .05) * 2) * 6.5);
    D.lookAt(tmp); D.rotateY(PI / 2); D.rotation.z += Math.sin(s * 2) * .08;
    const passo = Math.floor(tempo * 10) % 32; anelHeli.forEach((l, k) => l.material.color.setHex(((k - passo + 32) % 32) < 5 ? 0xff7a10 : 0x331500));
    HEL.userData.rotor.rotation.y = tempo * 0.35; HEL.userData.beacon.visible = (tempo * 1.1) % 1 < .15;
    D.userData.rotores.forEach((r, k) => r.rotation.y = tempo * 60 * (k % 2 ? 1 : -1));
    D.userData.strobe.visible = (tempo * 1.4) % 1 < .12;
    const holo = D.userData.holo; holo.target.position.set(Math.sin(tempo * .9) * 3, -10, Math.cos(tempo * .7) * 3);
    D.userData.cone.lookAt(D.localToWorld(holo.target.position.clone()));

    ren.render(cena, cam);
  }
  requestAnimationFrame(quadro);
})();
