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
  const porcelanato = canvasTex(512, 512, (g, w) => { g.fillStyle = "#cfc8bd"; g.fillRect(0, 0, w, w); for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${150 + Math.random() * 60 | 0},${140 + Math.random() * 50 | 0},${130 + Math.random() * 40 | 0},.18)`; g.fillRect(Math.random() * w, Math.random() * w, 3, 3); } g.strokeStyle = "rgba(60,55,50,.55)"; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, w); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, [10, 10]);
  const escovado = canvasTex(256, 256, (g, w) => { g.fillStyle = "#c9cdd2"; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y++) { g.fillStyle = `rgba(${Math.random() < .5 ? 255 : 90},${Math.random() < .5 ? 255 : 95},${Math.random() < .5 ? 255 : 100},${Math.random() * .18})`; g.fillRect(0, y, w, 1); } }, [1, 3]);
  const aguaTex = canvasTex(256, 256, (g, w) => { g.fillStyle = "#0a7fa8"; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * w, r = 6 + Math.random() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(140,240,255,.55)"); gr.addColorStop(1, "rgba(140,240,255,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } }, [3, 2]);
  const quedaTex = canvasTex(64, 256, (g, w, h) => { g.fillStyle = "rgba(220,245,255,.25)"; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = Math.random() * w; g.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .6})`; g.fillRect(x, Math.random() * h, 1 + Math.random() * 1.5, 12 + Math.random() * 40); } }, [6, 1]);
  quedaTex.encoding = T.LinearEncoding;

  const M = {
    corten: new T.MeshStandardMaterial({ color: 0x7a3a1c, metalness: .4, roughness: .6, envMapIntensity: .3 }),
    grafite: new T.MeshStandardMaterial({ color: 0x30353c, metalness: .55, roughness: .42, envMapIntensity: .45 }),
    canto: new T.MeshStandardMaterial({ color: 0x24272c, metalness: .6, roughness: .45 }),
    porta: new T.MeshStandardMaterial({ color: 0x6b3218, metalness: .4, roughness: .6, envMapIntensity: .3 }),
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
  // chapa trapezoidal na medida real: 278 mm de passo e 36 mm de profundidade nas quatro faces
  const cascos = {};
  function cascoGeo(comp) {
    if (cascos[comp]) return cascos[comp];
    const a = comp / 2 - .1, b = W / 2 - .03, d = .036, f = new T.Shape(), pts = [];
    const lado = (x0, z0, x1, z1, nx, nz) => {
      const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / .278), p = l / n, ux = (x1 - x0) / l, uz = (z1 - z0) / l;
      for (let i = 0; i < n; i++) [[0, 0], [.25, 0], [.5, 1], [.75, 1]].forEach(([t, k]) => { const q = (i + t) * p; pts.push([x0 + ux * q + nx * d * k, z0 + uz * q + nz * d * k]); });
    };
    lado(-a, -b, a, -b, 0, 1); lado(a, -b, a, b, -1, 0); lado(a, b, -a, b, 0, -1); lado(-a, b, -a, -b, 1, 0);
    pts.forEach((p, i) => i ? f.lineTo(p[0], p[1]) : f.moveTo(p[0], p[1]));
    const g = new T.ExtrudeGeometry(f, { depth: H - .2, bevelEnabled: false }); g.rotateX(PI / 2); g.translate(0, H - .2, 0);
    return cascos[comp] = g;
  }
  function container(xc, zc, y0, mat, comprimento = L) {
    const casco = new T.Mesh(cascoGeo(comprimento), mat); casco.position.set(xc, y0 + .1, zc); casco.castShadow = true; casco.receiveShadow = true; G.add(casco);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => [y0 + .06, y0 + H - .06].forEach(y => cx(.186, .124, .17, xc + sx * (comprimento / 2 - .089), y, zc + sz * (W / 2 - .081), M.canto))));
    [-1, 1].forEach(sx => [y0 + .07, y0 + H - .07].forEach(y => cx(.14, .14, W - .3, xc + sx * (comprimento / 2 - .07), y, zc, M.moldura)));
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => cx(.15, H, .15, xc + sx * (comprimento / 2 - .075), y0 + H / 2, zc + sz * (W / 2 - .075), M.moldura));
    [y0 + .07, y0 + H - .07].forEach(y => { cx(comprimento, .14, .14, xc, y, zc + W / 2 - .07, M.moldura); cx(comprimento, .14, .14, xc, y, zc - W / 2 + .07, M.moldura); });
  }
  // térreo: dois corten lado a lado em bases de concreto
  cx(L + .6, B, 2 * W + .6, 0, B / 2, -W / 2, M.conc);
  container(0, 0, B, M.corten); container(0, -W, B, M.corten);
  // vigas de transição: o pavimento superior apoia nelas (antes havia um vão de 12 cm)
  [-5.95, -2, 2, 5.95].forEach(x => cx(.2, H2 - B - H, 2 * W - .04, x, B + H + (H2 - B - H) / 2, -W / 2, M.moldura));
  // pavimento superior: dois grafite com balanços de 3 m e 4 m
  container(-3, 0, H2, M.grafite); container(4, -W, H2, M.grafite);
  // frisos de LED sob os balanços e na laje
  [[-3, 0], [4, -W]].forEach(([xc, zc]) => {
    cx(L - .5, .035, .035, xc, H2 - .02, zc + W / 2 - .05, M.led, false);
    cx(L - .5, .035, .035, xc, H2 + H + .018, zc + W / 2 - .05, M.ledLaranja, false);
  });
  // lâminas de aço sob os balanços: larga no topo, afina em curva e morre rente ao piso, sem dente
  const laser = [], PISO = .061;
  M.lamina = new T.MeshStandardMaterial({ color: 0x16222e, metalness: .3, roughness: .55, envMapIntensity: .35 });
  M.ambar = new T.MeshStandardMaterial({ color: 0xc58a4a, metalness: .15, roughness: .6, emissive: 0x9a5518, emissiveIntensity: .35, envMapIntensity: .3, side: T.DoubleSide });
  M.ledBranco = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  // máscaras da assinatura: r = traço · g = brilho curto · b = brilho largo
  const recorte = (() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 640; const t = new T.CanvasTexture(c); t.anisotropy = 8;
    espera.push(() => {
      const g = c.getContext("2d"), a = document.createElement("canvas"); a.width = 1024; a.height = 640; const h = a.getContext("2d");
      const camada = (cor, borrao, grosso) => {
        h.globalCompositeOperation = "source-over"; h.clearRect(0, 0, 1024, 640); h.filter = borrao ? `blur(${borrao}px)` : "none";
        for (let k = 0; k < 8; k++) h.drawImage(assin, 65 + Math.cos(k * PI / 4) * grosso, 67 + Math.sin(k * PI / 4) * grosso);
        h.filter = "none"; h.globalCompositeOperation = "source-in"; h.fillStyle = cor; h.fillRect(0, 0, 1024, 640); g.drawImage(a, 0, 0);
      };
      g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 640); g.globalCompositeOperation = "lighter";
      camada("#f00", 0, 3.5); camada("#0f0", 9, 5); camada("#00f", 30, 9); t.needsUpdate = true;
    });
    return t;
  })();
  const vertLaser = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
  const LUZ = "uniform sampler2D m; uniform float t; uniform float lum; uniform float k; uniform float peso; varying vec2 vUv;"
    // focos brancos que nascem no centro do corte e explodem para as pontas
    + "float focos(vec2 p){ float d = length((p - .5) * vec2(1.6, 1.)); float o = fract(t * .55); float o2 = fract(t * .55 + .5);"
    + " return exp(-pow((d - o * .95) * 7., 2.)) * (1. - o) + exp(-pow((d - o2 * .95) * 7., 2.)) * (1. - o2); }";
  function assinaturaLaser(x, y, z, larg, giro, camadas = 30) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = giro; G.add(g);
    const pl = new T.PlaneGeometry(larg, larg * .625), feixes = [];
    const mat = (frag, k, extra) => new T.ShaderMaterial(Object.assign({ uniforms: { m: { value: recorte }, t: { value: 0 }, lum: { value: 1 }, k: { value: k }, peso: { value: 30 / camadas } }, vertexShader: vertLaser, fragmentShader: LUZ + frag, transparent: true, depthWrite: false }, extra));
    // borda escura do corte (espessura da chapa) e caixa de luz por dentro
    const borda = new T.Mesh(pl, mat("void main(){ float a = texture2D(m, vUv + vec2(-.004, .007)).r; gl_FragColor = vec4(0., 0., 0., a * .9); }", 0)); borda.position.z = .004; borda.renderOrder = 40; g.add(borda);
    const corte = new T.Mesh(pl, mat("void main(){ float a = texture2D(m, vUv).r; float i = .42 + .58 * lum + focos(vUv) * 1.2 * lum; gl_FragColor = vec4(vec3(min(i, 1.)), a); }", 0)); corte.position.z = .008; corte.renderOrder = 41; g.add(corte);
    const halo = new T.Mesh(pl, mat("void main(){ vec4 c = texture2D(m, vUv); float i = (c.g * .42 + c.b * .5) * lum * (.6 + focos(vUv) * .8); gl_FragColor = vec4(vec3(1.), i); }", 0, { blending: T.AdditiveBlending })); halo.position.z = .012; halo.renderOrder = 5; g.add(halo);
    // raios volumétricos: a luz sai pelo recorte e abre para fora da lâmina
    for (let n = 0; n < camadas; n++) {
      const q = (n + 1) / camadas, r = new T.Mesh(pl, mat("void main(){ vec4 c = texture2D(m, vUv); float o = fract(t * .55) * 1.25; float onda = .4 + 1.5 * exp(-pow((k - o) * 4., 2.)); gl_FragColor = vec4(vec3(1.), (c.r * .035 + c.g * .085) * peso * (1. - k) * (1. - k) * onda * lum * lum); }", q, { blending: T.AdditiveBlending }));
      r.position.z = .012 + q * .8; r.scale.setScalar(1 + q * .9); r.renderOrder = 6 + n; g.add(r); feixes.push(r);
    }
    const luz = new T.PointLight(0xffffff, 1, 6, 2); luz.position.set(0, .1, 1.3); if (!giro && camadas === 30) g.add(luz);
    laser.push({ mats: [borda, corte, halo, ...feixes].map(o => o.material), luz });
  }
  function lamina(xTopo, zc, sentido, o_ = {}) {
    const k = o_.k || 1, PISO = o_.piso || .061, D = 2.3 * k, LT = 1.6 * k, prof = o_.prof || W - .2, topo = (o_.topo || H2) - PISO, X = u => xTopo - sentido * (D - u);
    // borda externa: vertical no topo e tangente ao piso na ponta · borda interna: barriga suave até a mesma ponta
    const ext = new T.CubicBezierCurve(new T.Vector2(D, topo), new T.Vector2(D, topo * .42), new T.Vector2(D * .62, 0), new T.Vector2(0, 0));
    const int = new T.CubicBezierCurve(new T.Vector2(0, 0), new T.Vector2(D * .42, topo * .12), new T.Vector2(D * .66, topo * .62), new T.Vector2(D - LT, topo));
    const pe = ext.getPoints(48), pi = int.getPoints(48), f = new T.Shape(pe.concat(pi.slice(1)).map(p => new T.Vector2(X(p.x), PISO + p.y)));
    const o = new T.Mesh(new T.ExtrudeGeometry(f, { depth: prof, bevelEnabled: false }), M.lamina); o.position.z = zc - prof / 2; o.castShadow = true; o.receiveShadow = true; G.add(o);
    // face externa em âmbar, acompanhando a curva
    const v = [], ix = []; pe.forEach((p, k) => { const e = .006; [-1, 1].forEach(s => v.push(X(p.x) + sentido * e, PISO + p.y, zc + s * (prof / 2 - .03))); if (k) { const a = k * 2 - 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(v, 3)); ge.setIndex(ix); ge.computeVertexNormals(); G.add(new T.Mesh(ge, M.ambar));
    // filete de LED branco nas duas arestas da curva externa
    [-1, 1].forEach(s => { const cur = new T.CatmullRomCurve3(pe.map(p => new T.Vector3(X(p.x), PISO + p.y + .012, zc + s * prof / 2))); G.add(new T.Mesh(new T.TubeGeometry(cur, 60, .016, 6), M.ledBranco)); });
    [-1, 1].forEach(s => assinaturaLaser(X((s * sentido > 0 ? 1.668 : 1.53) * k), PISO + topo * .81, zc + s * (prof / 2), (s * sentido > 0 ? 1.27 : 1.43) * k, s > 0 ? 0 : PI, o_.camadas));
  }
  lamina(-9.0, 0, -1); lamina(10.0, -W, 1);
  // piso sob a lâmina direita, contínuo com o pátio
  cx(4.4, .06, 2.7, 8.6, .03, -2.95, M.piso, false);

  // ---------- pátio, deck e jardim ----------
  const chao = new T.Mesh(new T.CircleGeometry(95, 72), M.grama); chao.rotation.x = -PI / 2; chao.receiveShadow = true; G.add(chao);
  const patio = cx(34, .06, 16, 4, .03, 6.4, M.piso, false); patio.receiveShadow = true;

  // ---------- piscina elevada 1,60 m com cascata em todo o perímetro ----------
  const P = { x0: 1, x1: 15, z0: 3.6, z1: 8.8, h: 1.6 };
  const pw = P.x1 - P.x0, pd = P.z1 - P.z0, pcx = (P.x0 + P.x1) / 2, pcz = (P.z0 + P.z1) / 2;
  cx(pw, P.h, .25, pcx, P.h / 2, P.z0, M.pastilha); cx(pw, P.h, .25, pcx, P.h / 2, P.z1, M.pastilha);
  cx(.25, P.h, pd - .25, P.x0 + .125, P.h / 2, pcz, M.pastilha); cx(.25, P.h, pd - .25, P.x1 - .125, P.h / 2, pcz, M.pastilha);
  const espelho = new T.Mesh(new T.PlaneGeometry(pw - .5, pd - .25), M.agua); espelho.rotation.x = -PI / 2; espelho.position.set(pcx, P.h - .06, pcz); G.add(espelho);
  // lâminas d'água descendo pelas paredes externas (perímetro)
  const quedas = [];
  function cortina(w, x, z, ry) { const o = new T.Mesh(new T.PlaneGeometry(w, P.h - .05), M.queda); o.position.set(x, P.h / 2, z); o.rotation.y = ry; G.add(o); quedas.push(o); }
  cortina(pw, pcx, P.z1 + .2, 0); cortina(pw, pcx, P.z0 - .2, PI); cortina(pd, P.x0 - .06, pcz, -PI / 2);
  // fita de LED azul na borda
  [[pw, pcx, P.z1 + .16], [pw, pcx, P.z0 - .16]].forEach(([w, x, z]) => cx(w, .04, .04, x, .15, z, new T.MeshBasicMaterial({ color: 0x29c8ff }), false));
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
  const CEN = new T.Vector3(3.5, 0, 1.5), MIRA = new T.Vector3(3.2, 0, .9);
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
    const F = 1.5, e = .1, xa = P.x0 - F, xb = P.x1 + .15, za = P.z0 - F, zb = P.z1 + F;
    const placa = (x0, x1, z0, z1) => { const t = madeiraPedra.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set((x1 - x0) / 2.4, (z1 - z0) / 2.4); const m = mFaixa.clone(); m.map = t; const o = cx(x1 - x0, e, z1 - z0, (x0 + x1) / 2, e / 2 + .02, (z0 + z1) / 2, m, false); o.receiveShadow = true; };
    placa(xa, xb, P.z1, zb); placa(xa, xb, za, P.z0); placa(xa, P.x0, P.z0, P.z1);
    // canaleta de inox recebendo a água das cascatas do perímetro
    [[pw, pcx, P.z1 + .32, 0], [pw, pcx, P.z0 - .32, 0]].forEach(([w, x, z]) => cx(w, .03, .14, x, e + .035, z, M.inox, false));
    // patamar de entrada da casa: vence os 50 cm entre o pátio e o piso interno
    cx(8.6, .33, .54, -1.5, .165, 1.8, mFaixa);
  })();

  // ---------- DECK ELEVADO DE LUXO (nível da borda, 1,60 m) com 4 espreguiçadeiras e jacuzzi ----------
  const DK = { x0: P.x1 + .15, x1: P.x1 + 6.6, z0: 2.5, z1: P.z1 + 1.5, y: P.h };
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
    [[w, DK.x0 + w / 2, DK.z1, 0], [w - 1.4, DK.x0 + (w + 1.4) / 2, DK.z0, 0]].forEach(([l, x, z]) => { cx(l, 1.05, .03, x, DK.y + .525, z, vidroG, false); cx(l, .05, .07, x, DK.y + 1.075, z, M.inox, false); });
    cx(.03, 1.05, d - .06, DK.x1, DK.y + .525, DK.z0 + d / 2, vidroG, false); cx(.07, .05, d, DK.x1, DK.y + 1.075, DK.z0 + d / 2, M.inox, false);
    // escada de acesso (lado da frente, junto à casa)
    // 9 espelhos de 17,1 cm e pisos de 29 cm (2e + p = 63 cm), corpo maciço apoiado no pátio e guarda-corpo dos dois lados
    // fechamento em vidro entre o corrimão direito, o canto do deck e a borda da piscina (e no outro extremo)
    const fecha = (za, zb) => { cx(.03, 1.05, zb - za, DK.x0 + .035, DK.y + .525, (za + zb) / 2, vidroG, false); cx(.07, .05, zb - za, DK.x0 + .035, DK.y + 1.075, (za + zb) / 2, M.inox, false); };
    fecha(DK.z0, P.z0 - .125); fecha(P.z1 + .125, DK.z1);
    cx(.1, 1.05, .03, DK.x0 + .07, DK.y + .525, DK.z0, vidroG, false); cx(.14, .05, .07, DK.x0 + .07, DK.y + 1.075, DK.z0, M.inox, false);
    const nE = 9, y0E = .06, eE = (DK.y - y0E) / nE, pE = .29, lE = 1.3, xE = DK.x0 + .75, mEsc = new T.MeshStandardMaterial({ color: 0x2b2622, roughness: .8 });
    for (let k = 0; k < nE - 1; k++) {
      const topo = y0E + (k + 1) * eE, zc = DK.z0 - pE * (nE - 1 - k) + pE / 2;
      cx(lE, topo - .05 - y0E + .02, pE, xE, (topo - .05 + y0E - .02) / 2, zc, mEsc); cx(lE + .04, .05, pE + .03, xE, topo - .025, zc - .015, mDeck);
      cx(lE - .1, .015, .015, xE, topo - .06, zc - pE / 2 - .012, M.ledLaranja, false);
    }
    const zBaixo = DK.z0 - pE * (nE - 1), incl = Math.atan2(eE, pE), cE = Math.hypot(DK.z0 - zBaixo, DK.y - y0E - eE);
    [-1, 1].forEach(sx => {
      const x = xE + sx * (lE / 2 - .03);
      for (let k = 0; k < nE - 1; k += 2) { const t = y0E + (k + 1) * eE, z = zBaixo + (k + .5) * pE; cx(.04, 1.08, .04, x, t + .54, z, M.inox, false); }
      const c = cx(.06, .05, cE, x, (y0E + eE + DK.y) / 2 + 1.0 + eE / 2, (zBaixo + DK.z0) / 2, M.inox, false); c.rotation.x = -incl;
      // vidro sob o corrimão, acompanhando a inclinação da escada
      const yk = z => (y0E + eE + DK.y) / 2 + 1.0 + eE / 2 + (z - (zBaixo + DK.z0) / 2) * eE / pE, za = zBaixo + .02, zb = DK.z0 - .02, fv = new T.Shape();
      fv.moveTo(-za, yk(za) - .82); fv.lineTo(-zb, yk(zb) - .82); fv.lineTo(-zb, yk(zb) - .02); fv.lineTo(-za, yk(za) - .02);
      const gv = new T.Mesh(new T.ExtrudeGeometry(fv, { depth: .012, bevelEnabled: false }), vidroG); gv.rotation.y = PI / 2; gv.position.x = x - .006; G.add(gv);
    });
    // 4 espreguiçadeiras de luxo (estrutura em inox escovado, estofado off-white, almofada e toalha laranja)
    const mEst = new T.MeshStandardMaterial({ color: 0xf1ece2, roughness: .85 });
    const mToalha = new T.MeshStandardMaterial({ color: 0xff7a12, roughness: .9 });
    for (let k = 0; k < 4; k++) {
      const z = DK.z0 + 1.15 + k * 1.15, x = DK.x0 + 2.2, g = new T.Group(); g.position.set(x, DK.y, z); G.add(g);
      const base = new T.Mesh(new T.BoxGeometry(1.45, .1, .72), M.inox); base.position.set(.1, .32, 0); g.add(base);
      [[-.55, -.3], [-.55, .3], [.7, -.3], [.7, .3]].forEach(([px, pz]) => { const p = new T.Mesh(new T.CylinderGeometry(.025, .025, .3, 8), M.inox); p.position.set(px, .15, pz); g.add(p); });
      const assento = new T.Mesh(new T.BoxGeometry(1.4, .1, .68), mEst); assento.position.set(.12, .42, 0); assento.castShadow = true; g.add(assento);
      const encosto = new T.Mesh(new T.BoxGeometry(.75, .1, .68), mEst); encosto.position.set(-.82, .62, 0); encosto.rotation.z = -.62; encosto.castShadow = true; g.add(encosto);
      const alm = new T.Mesh(new T.BoxGeometry(.32, .1, .5), mToalha); alm.position.set(-.95, .82, 0); alm.rotation.z = -.62; g.add(alm);
      const toalha = new T.Mesh(new T.BoxGeometry(.5, .02, .69), mToalha); toalha.position.set(.55, .48, 0); g.add(toalha);
      if (k % 2 === 0) { const mesa = new T.Mesh(new T.CylinderGeometry(.18, .18, .45, 20), M.inox); mesa.position.set(-.4, .225, .575); g.add(mesa); }
    }
    // JACUZZI DE LUXO: casco em pedra clara, borda de inox, água pressurizada em movimento extremo
    const casco = new T.Mesh(new T.CylinderGeometry(jaz.r + .18, jaz.r + .22, .95, 48, 1, true), new T.MeshStandardMaterial({ color: 0xd9d2c5, roughness: .4, envMapIntensity: .5 }));
    casco.position.set(jaz.x, DK.y + .475, jaz.z); casco.castShadow = true; G.add(casco);
    // borda e parede interna: a água fica dentro da cuba, sem atravessar a tampa
    const borda = new T.Mesh(new T.RingGeometry(jaz.r, jaz.r + .18, 48), casco.material); borda.rotation.x = -PI / 2; borda.position.set(jaz.x, DK.y + .95, jaz.z); G.add(borda);
    const cuba = new T.Mesh(new T.CylinderGeometry(jaz.r, jaz.r, .5, 48, 1, true), new T.MeshStandardMaterial({ color: 0xd9d2c5, roughness: .4, side: T.BackSide })); cuba.position.set(jaz.x, DK.y + .7, jaz.z); G.add(cuba);
    const aro = new T.Mesh(new T.TorusGeometry(jaz.r + .1, .06, 10, 64), M.inox); aro.rotation.x = PI / 2; aro.position.set(jaz.x, DK.y + .96, jaz.z); G.add(aro);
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

  // ---------- JANELAS DE ALTO PADRÃO (caixilho preto minimalista, contorno de luz e interiores acesos) ----------
  const YV = H2 + .13;
  const interiorTex = canvasTex(1536, 768, (g, w, h) => {
    const n = 4, l = w / n;
    for (let k = 0; k < n; k++) {
      g.save(); g.beginPath(); g.rect(k * l, 0, l, h); g.clip(); g.translate(k * l, 0);
      const p = g.createLinearGradient(0, 0, 0, h); p.addColorStop(0, "#ffd9a0"); p.addColorStop(.35, "#c98a4c"); p.addColorStop(.78, "#7d4c26"); p.addColorStop(.8, "#5a3a22"); p.addColorStop(1, "#2c1b10");
      g.fillStyle = p; g.fillRect(0, 0, l, h);
      g.fillStyle = "#fff3d8"; g.fillRect(0, 16, l, 9); // sanca iluminada
      if (k % 2) for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "rgba(70,38,16,.5)" : "rgba(255,214,150,.18)"; g.fillRect(i * l / 9, 25, l / 9, h * .77); } // painel ripado
      const luz = (x, y, r) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(255,246,220,1)"); q.addColorStop(.12, "rgba(255,226,160,.85)"); q.addColorStop(1, "rgba(255,190,100,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
      (k === 0 ? [.3, .52, .74] : k === 2 ? [.55] : [.4]).forEach((f, i) => { const y = h * (.24 + .05 * (i % 2)); g.strokeStyle = "rgba(30,18,8,.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(f * l, 25); g.lineTo(f * l, y); g.stroke(); luz(f * l, y, 120); });
      const rr = (cor, x, y, w_, h_, q) => { g.fillStyle = cor; g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w_, y, x + w_, y + h_, q); g.arcTo(x + w_, y + h_, x, y + h_, q); g.arcTo(x, y + h_, x, y, q); g.arcTo(x, y, x + w_, y, q); g.fill(); };
      g.fillStyle = "#3a2415";
      if (k === 0) { g.fillRect(l * .18, h * .66, l * .66, 14); g.fillRect(l * .24, h * .66, 9, h * .16); g.fillRect(l * .76, h * .66, 9, h * .16); } // mesa de jantar
      if (k === 1) { rr("#a98a68", l * .1, h * .52, l * .8, h * .15, 22); rr("#c4a582", l * .13, h * .61, l * .36, h * .1, 14); rr("#c4a582", l * .51, h * .61, l * .36, h * .1, 14); rr("#8f7152", l * .06, h * .58, l * .09, h * .15, 14); rr("#8f7152", l * .85, h * .58, l * .09, h * .15, 14); rr("#c2651c", l * .2, h * .56, l * .12, h * .08, 10); } // sofá
      if (k === 2) { g.fillStyle = "#10151d"; g.fillRect(l * .12, h * .34, l * .3, h * .2); g.strokeStyle = "#ff9a35"; g.lineWidth = 4; g.strokeRect(l * .12, h * .34, l * .3, h * .2); g.fillStyle = "#24170d"; g.fillRect(l * .06, h * .7, l * .7, h * .09); }
      if (k === 3) { rr("#4a2d18", l * .24, h * .42, l * .9, h * .24, 18); rr("#d9c3a2", l * .3, h * .56, l * .28, h * .08, 14); rr("#d9c3a2", l * .62, h * .56, l * .28, h * .08, 14); rr("#bfa27e", l * .24, h * .62, l * .9, h * .13, 16); rr("#7a4f2c", l * .24, h * .69, l * .9, h * .07, 8); luz(l * .16, h * .5, 90); } // suíte
      // cortina de linho recolhida
      for (let i = 0; i < 9; i++) { const x = (k % 2 ? l - 9 * 9 : 0) + i * 9; g.fillStyle = i % 2 ? "rgba(255,240,215,.82)" : "rgba(214,184,146,.85)"; g.fillRect(x, 25, 9, h * .79); }
      g.restore();
    }
  });
  const matVidraca = new T.MeshStandardMaterial({ color: 0x05070b, metalness: .85, roughness: .06, emissive: 0xffffff, emissiveMap: interiorTex, emissiveIntensity: .62, envMapIntensity: .55 });
  const vitrais = [0, 1, 2, 3].map(k => { const g = new T.PlaneGeometry(1, 1), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, (k + u.getX(i)) / 4); return g; });
  const barras = [], luzes = []; let nv = 0;
  function janela(x, y, z, w, h, giro) {
    const M4 = new T.Matrix4().makeRotationY(giro).setPosition(x, y + h / 2, z);
    const b = (lista, lx, ly, lz, sx, sy, sz) => lista.push(M4.clone().multiply(new T.Matrix4().makeTranslation(lx, ly, lz)).multiply(new T.Matrix4().makeScale(sx, sy, sz)));
    b(barras, 0, 0, -.045, w, h, .05); // fundo do caixilho
    b(barras, 0, h / 2 - .03, .0, w, .06, .1); b(barras, 0, -h / 2 + .03, .0, w, .06, .1); b(barras, -w / 2 + .03, 0, 0, .06, h - .12, .1); b(barras, w / 2 - .03, 0, 0, .06, h - .12, .1);
    b(luzes, 0, h / 2 - .07, .03, w - .12, .018, .02);
    const n = Math.max(1, Math.round(w / 1.45)), l = (w - .12) / n;
    for (let i = 0; i < n; i++) {
      const v = new T.Mesh(vitrais[nv++ % 4], matVidraca); v.matrixAutoUpdate = false;
      v.matrix.copy(M4).multiply(new T.Matrix4().makeTranslation(-w / 2 + .06 + l * (i + .5), 0, -.005)).multiply(new T.Matrix4().makeScale(l, h - .12, 1)); G.add(v);
      if (i) b(barras, -w / 2 + .06 + l * i, 0, .0, .035, h - .12, .07);
    }
  }
  const zf = W / 2 + .045, yT = B + .2, yS = H2 + .2;
  // frentes
  janela(-1.5, yT, zf, 8.4, 2.4, 0); janela(-3.6, yS, zf, 5.9, 2.4, 0); janela(6.55, yS, -W / 2 + .045, 6.2, 2.4, 0);
  // fachada posterior: térreo, pavimento superior e suíte com saída para a sacada
  janela(-3.05, yT, -1.5 * W - .045, 5.0, 2.4, PI); janela(3.05, yT, -1.5 * W - .045, 5.0, 2.4, PI);
  janela(.95, yS, -1.5 * W - .045, 5.2, 2.4, PI); janela(7.05, yS, -1.5 * W - .045, 5.2, 2.4, PI);
  janela(-7.6, yS, -W / 2 - .045, 2.4, 2.4, PI); janela(-4.1, yS, -W / 2 - .045, 3.4, 2.4, PI);
  // laterais dos quatro containers, encaixadas entre os montantes
  [[-L / 2, 0, B, -1], [-L / 2, -W, B, -1], [L / 2, 0, B, 1], [L / 2, -W, B, 1], [-3 - L / 2, 0, H2, -1], [-3 + L / 2, 0, H2, 1], [4 - L / 2, -W, H2, -1], [4 + L / 2, -W, H2, 1]]
    .forEach(([x, z, y, s]) => janela(x + s * .012, y + .15, z, W - .3, H - .3, s * PI / 2));
  const caixa1 = new T.BoxGeometry(1, 1, 1);
  [[barras, M.moldura], [luzes, M.led]].forEach(([l, m]) => { const o = new T.InstancedMesh(caixa1, m, l.length); l.forEach((q, i) => o.setMatrixAt(i, q)); o.frustumCulled = false; o.receiveShadow = true; G.add(o); });

  // ---------- SACADAS, VARANDA EM "S" E PONTE AÉREA EM "S" ----------
  const pulsos = [];
  (function () {
    const ripado = canvasTex(512, 512, (g, w) => { for (let i = 0; i < 8; i++) { const t = 118 + (i * 41 % 34); g.fillStyle = `rgb(${t + 34},${t - 14},${t - 58})`; g.fillRect(0, i * 64, w, 64); for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(60,30,10,${Math.random() * .16})`; g.fillRect(Math.random() * w, i * 64 + Math.random() * 64, 60 + Math.random() * 160, 1.5); } g.fillStyle = "rgba(20,10,4,.75)"; g.fillRect(0, i * 64, w, 3); } }, [.8, .8]);
    const mPiso = new T.MeshStandardMaterial({ map: ripado, roughness: .55, envMapIntensity: .35 });
    const mFita = new T.MeshStandardMaterial({ color: 0xe9edf1, metalness: .55, roughness: .3, envMapIntensity: .8 });
    const mTecido = new T.MeshStandardMaterial({ color: 0xf4ecdf, roughness: .92, envMapIntensity: .2 }), mBase = new T.MeshStandardMaterial({ color: 0x3a2618, roughness: .5 });
    const mAlm = new T.MeshStandardMaterial({ color: 0xe8741a, roughness: .9 }), mAlm2 = new T.MeshStandardMaterial({ color: 0x1c3450, roughness: .9 });
    const mGuarda = new T.MeshPhysicalMaterial({ color: 0xcfeaff, transparent: true, opacity: .16, roughness: .02, envMapIntensity: 1.2, side: T.DoubleSide, depthWrite: false });
    const azul = new T.MeshBasicMaterial({ color: 0x3fa0ff, toneMapped: false }), quente = new T.MeshBasicMaterial({ color: 0xffdca6, toneMapped: false });
    const add = (g, m, sombra) => { const o = new T.Mesh(g, m); o.castShadow = !!sombra; o.receiveShadow = true; G.add(o); return o; };
    const tubo = (pts, r, m, dy = 0) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p.x, p.y + dy, p.z)), false, "centripetal"), Math.max(8, pts.length * 2), r, 6), m);
    function fita(a, b, m) { // superfície entre duas linhas de pontos
      const v = [], u = [], ix = []; let s = 0;
      a.forEach((p, k) => { if (k) s += p.distanceTo(a[k - 1]); v.push(p.x, p.y, p.z, b[k].x, b[k].y, b[k].z); u.push(s, 0, s, 1); if (k) { const i = k * 2 - 2; ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } });
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return add(g, m);
    }
    const sobe = (pts, dy) => pts.map(p => new T.Vector3(p.x, p.y + dy, p.z));
    // guarda-corpo de 1,10 m: vidro, corrimão de inox e luz embutida na base e sob o corrimão
    function guarda(pts, luz) { fita(sobe(pts, .02), sobe(pts, 1.06), mGuarda); tubo(pts, .028, M.inox, 1.08); tubo(pts, .013, luz, 1.045); tubo(pts, .018, luz, .02); }
    function laje(pts, y, e) { const f = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), g = new T.ExtrudeGeometry(f, { depth: e, bevelEnabled: false, curveSegments: 24 }); g.rotateX(PI / 2); const o = add(g, [mPiso, mFita], true); o.position.y = y; return o; }
    const arred = (x0, z0, x1, z1, r) => { // borda livre com cantos arredondados, de (x0,z0) a (x1,z0), avançando até z1
      const s = Math.sign(z1 - z0), l = [[x0, z0]], c = (cx_, cz, a, b) => { for (let i = 0; i <= 10; i++) { const t = a + (b - a) * i / 10; l.push([cx_ + Math.cos(t) * r, cz + Math.sin(t) * r * s]); } };
      c(x0 + r, z1 - s * r, PI, PI / 2); c(x1 - r, z1 - s * r, PI / 2, 0); l.push([x1, z0]); return l;
    };
    // --- mobiliário de luxo
    function estofado(w, d, h, m, r = .07) { const f = new T.Shape(), a = w / 2 - r, b = d / 2 - r, q = .1; f.moveTo(-a + q, -b); f.lineTo(a - q, -b); f.quadraticCurveTo(a, -b, a, -b + q); f.lineTo(a, b - q); f.quadraticCurveTo(a, b, a - q, b); f.lineTo(-a + q, b); f.quadraticCurveTo(-a, b, -a, b - q); f.lineTo(-a, -b + q); f.quadraticCurveTo(-a, -b, -a + q, -b); const g = new T.ExtrudeGeometry(f, { depth: h - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 6 }); g.rotateX(-PI / 2); g.translate(0, r, 0); const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
    function por(g, o, x, y, z, rx = 0, ry = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, 0); g.add(o); return o; }
    function sofa(x, y, z, giro, comp, chaise) { // frente do assento voltada para +z local
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = giro; G.add(g); const n = Math.round(comp / .85), l = (comp - .4) / n;
      por(g, new T.Mesh(new T.BoxGeometry(comp - .12, .1, .84), mBase), 0, .1, 0); por(g, new T.Mesh(new T.BoxGeometry(comp - .2, .02, .8), quente), 0, .04, 0);
      por(g, estofado(comp, .22, .72, mTecido), 0, .13, -.4); [-1, 1].forEach(s => por(g, estofado(.2, .98, .5, mTecido), s * (comp / 2 - .1), .13, 0));
      for (let i = 0; i < n; i++) { const px = -comp / 2 + .2 + l * (i + .5); por(g, estofado(l - .015, .78, .28, mTecido), px, .16, .09); por(g, estofado(l - .04, .18, .46, mTecido), px, .43, -.21, -.16); }
      [[-1, mAlm], [1, mAlm2]].forEach(([s, m]) => por(g, estofado(.44, .15, .42, m, .06), s * (comp / 2 - .45), .45, -.02, -.3, s * -.25));
      if (chaise) { const s = chaise; por(g, new T.Mesh(new T.BoxGeometry(.86, .1, .9), mBase), s * (comp / 2 - .55), .1, .86); por(g, estofado(.92, 1.0, .28, mTecido), s * (comp / 2 - .55), .16, .95); }
    }
    function mesa(x, y, z, r) { const g = new T.Group(); g.position.set(x, y, z); G.add(g); por(g, new T.Mesh(new T.CylinderGeometry(r, r, .05, 40), M.preto), 0, .36, 0); por(g, new T.Mesh(new T.CylinderGeometry(r * .45, r * .6, .33, 32), M.inox), 0, .17, 0); por(g, new T.Mesh(new T.TorusGeometry(r, .012, 6, 40), quente), 0, .335, 0, PI / 2); por(g, new T.Mesh(new T.SphereGeometry(.07, 14, 10), quente), r * .3, .45, 0); }
    function vaso(x, y, z, h = 1) { const g = new T.Group(); g.position.set(x, y, z); G.add(g); por(g, new T.Mesh(new T.CylinderGeometry(.24, .17, .5, 24), M.preto), 0, .25, 0); por(g, new T.Mesh(new T.TorusGeometry(.235, .012, 6, 28), quente), 0, .49, 0, PI / 2); const lam = new T.ConeGeometry(.055, h, 5); lam.translate(0, h / 2, 0); const fl = new T.InstancedMesh(lam, M.folha, 16), o = new T.Object3D(); o.rotation.order = "YXZ"; o.position.y = .46; for (let i = 0; i < 16; i++) { o.rotation.y = i * 2.4; o.rotation.x = .18 + (i % 4) * .2; o.updateMatrix(); fl.setMatrixAt(i, o.matrix); } fl.castShadow = true; g.add(fl); }
    function luminaria(x, y, z) { cx(.05, .5, .05, x, y + .25, z, M.preto, false); cx(.13, .16, .13, x, y + .56, z, quente, false); }

    function cama(x, z) { // cama redonda de descanso
      const g = new T.Group(); g.position.set(x, YV, z); G.add(g); por(g, new T.Mesh(new T.CylinderGeometry(.72, .66, .16, 40), mBase), 0, .12, 0); por(g, new T.Mesh(new T.TorusGeometry(.66, .014, 6, 44), quente), 0, .04, 0, PI / 2);
      const f = new T.Shape(); f.absarc(0, 0, .7, 0, PI * 2); const q = new T.ExtrudeGeometry(f, { depth: .14, bevelThickness: .07, bevelSize: .07, bevelSegments: 4, curveSegments: 36 }); q.rotateX(-PI / 2); por(g, new T.Mesh(q, mTecido), 0, .27, 0);
      [[-.25, mAlm], [.25, mAlm2]].forEach(([dx, m]) => por(g, estofado(.44, .15, .42, m, .06), dx, .5, -.42, -.3)); }
    // borda livre em "S" contínua: passa pelos pontos com curvatura suave e chega perpendicular à parede
    const bordaS = l => new T.CatmullRomCurve3(l.map(p => new T.Vector3(p[0], YV, p[1])), false, "catmullrom", .5).getPoints(l.length * 9);
    function sacadaS(livres, parede, e, lado) {
      const p = bordaS(livres), o = p.map(q => [q.x, q.z]); laje(o.concat(parede), YV, e); guarda(p, quente); tubo(p, .022, M.ledBranco, -e - .005);
      const n = p.map((q, i) => { const u = p[Math.max(0, i - 1)], v = p[Math.min(p.length - 1, i + 1)], dx = v.x - u.x, dz = v.z - u.z, h = Math.hypot(dx, dz); return new T.Vector3(q.x + dz / h * .3 * lado, YV, q.z - dx / h * .3 * lado); });
      tubo(n.slice(5, -5), .012, quente, .008); // filete de luz no piso acompanhando o "S"
    }
    // --- SACADA 1 (frente, suíte): "S" de 6,45 m de frente e até 3,0 m de profundidade, atirantada
    {
      sacadaS([[-6.75, zf - .02], [-6.8, 2.35], [-6.35, 3.6], [-5.2, 4.3], [-3.9, 4.1], [-2.8, 3.32], [-1.85, 2.98], [-.85, 2.98], [-.3, 2.3], [-.3, zf - .02]], [], .22, 1);
      sofa(-4.62, YV, 1.95, 0, 3.0, 1); mesa(-5.05, YV, 3.05, .36); cama(-1.45, 2.05); vaso(-6.42, YV, 1.62, .7); vaso(-2.6, YV, 1.58, .8); luminaria(-5.75, YV, 3.6);
      [[-6.45, 3.0], [-.62, 2.1]].forEach(([x, z]) => { const a = new T.Vector3(x, H2 + H - .07, W / 2), c = new T.Vector3(x, YV - .1, z), d = c.clone().sub(a), o = add(new T.CylinderGeometry(.022, .022, d.length(), 10), M.inox); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); });
    }
    // --- SACADA 2 (posterior): "S" de 10 m ligando as duas suítes, apoiada no teto do térreo
    { const z0 = -W / 2 - .03, z1 = -1.5 * W - .03;
      sacadaS([[-6.15, z0], [-6.2, -2.5], [-5.95, -4.3], [-5.0, -5.75], [-3.5, -6.2], [-2.0, -5.7], [-.8, -4.95], [.5, -4.85], [1.9, -5.7], [3.1, -5.75], [3.85, -4.95], [3.9, z1]], [[-2.13, z1], [-2.13, z0]], .25, -1);
      sofa(-3.95, YV, -2.5, PI, 3.0, 1); mesa(-3.5, YV, -3.68, .34); cama(-3.3, -5.2); sofa(1.9, YV, -4.25, PI, 2.4, 0); mesa(1.9, YV, -5.12, .27); vaso(-5.82, YV, -1.6, .75); vaso(-.5, YV, -4.05, .8); vaso(3.5, YV, -4.2, .7); luminaria(-5.3, YV, -4.95);
    }
    // --- VARANDA-LOUNGE EM "S" na saída do pavimento superior
    const SV = new T.CubicBezierCurve(new T.Vector2(3.13, 2.0), new T.Vector2(5.2, 4.5), new T.Vector2(7.3, .1), new T.Vector2(10.3, 1.75)), pv = SV.getPoints(48);
    const z0 = -W / 2 + .1, livre = pv.map(p => [p.x, p.y]); for (let i = 1; i <= 8; i++) { const t = PI / 2 * (1 - i / 8) ; livre.push([10.3 + Math.cos(t) * .55, 1.2 + Math.sin(t) * .55]); } livre.push([10.85, -1.0]);
    const X0 = 8.1, meia = .68, zS = x => { for (let i = 1; i < pv.length; i++) if (pv[i].x >= x) { const f = (x - pv[i - 1].x) / (pv[i].x - pv[i - 1].x); return pv[i - 1].y + (pv[i].y - pv[i - 1].y) * f; } };
    // a laje é dividida pelo caminho de vidro, que nasce na porta do container
    const cE = [X0 - meia, zS(X0 - meia)], cD = [X0 + meia, zS(X0 + meia)], lE = livre.filter(p => p[0] < cE[0] - .01).concat([cE]), lD = [cD].concat(livre.filter(p => p[0] > cD[0] + .01));
    laje([[3.13, z0]].concat(lE, [[cE[0], z0]]), YV, .25); laje([[cD[0], z0]].concat(lD, [[10.85, z0]]), YV, .25);
    const P3 = l => l.map(p => new T.Vector3(p[0], YV, p[1]));
    guarda(P3([[3.13, zf + .05]].concat(lE)), quente); guarda(P3(lD.concat([[10.85, z0]])), quente);
    tubo(P3(lE), .022, M.ledBranco, -.255); tubo(P3(lD), .022, M.ledBranco, -.255);
{ const fio = pv.map((p, i) => { const t = SV.getTangent(i / 48); return [p.x + t.y * .32, p.y - t.x * .32]; }).filter(p => p[0] > 3.3);
      [fio.filter(p => p[0] < X0 - meia - .05), fio.filter(p => p[0] > X0 + meia + .05)].forEach(l => tubo(P3(l), .012, quente, .008)); }
    { // sofá curvo voltado para a piscina, com lareira ecológica ao centro
      const g = new T.Group(); g.position.set(5.15, YV, 1.15); G.add(g);
      const setor = (r0, r1, a0, a1, h, m, r = .06) => { const f = new T.Shape(); f.absarc(0, 0, r1 - r, a0, a1, false); f.absarc(0, 0, r0 + r, a1, a0, true); const q = new T.ExtrudeGeometry(f, { depth: h - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 4, curveSegments: 28 }); q.rotateX(-PI / 2); q.translate(0, r, 0); const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
      const a0 = -.12, a1 = PI + .12, n = 5; setor(.95, 1.72, a0, a1, .14, mBase, .02).position.y = .05; setor(1.0, 1.68, a0, a1, .03, quente, .005).position.y = .02;
      for (let i = 0; i < n; i++) { const p = (a1 - a0) / n, s = a0 + p * i + .02, f = s + p - .04; setor(.9, 1.56, s, f, .28, mTecido).position.y = .17; setor(1.42, 1.62, s, f, .44, mTecido).position.y = .42; }
      setor(1.58, 1.78, a0, a1, .68, mTecido).position.y = .12;
      [.35, 1.1, 2.05, 2.8].forEach((a, i) => { const o = estofado(.42, .15, .4, i % 2 ? mAlm2 : mAlm, .06); o.position.set(Math.cos(a) * 1.3, .46, -Math.sin(a) * 1.3); o.rotation.order = "YXZ"; o.rotation.y = a - PI / 2; o.rotation.x = -.28; g.add(o); });
      por(g, new T.Mesh(new T.CylinderGeometry(.44, .36, .34, 40), M.preto), 0, .17, 0); por(g, new T.Mesh(new T.TorusGeometry(.44, .013, 6, 44), quente), 0, .34, 0, PI / 2);
      const cone = new T.LatheGeometry([[0, 0], [.035, .03], [.05, .1], [.04, .2], [.018, .31], [0, .4]].map(q => new T.Vector2(q[0], q[1])), 10);
      const fogo = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: "varying float a; void main(){ a = position.y / .4; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying float a; void main(){ gl_FragColor = vec4(mix(vec3(1., .5, .1), vec3(.9, .13, .0), a), .5 * (1. - a)); }" });
      const ch = []; for (let i = 0; i < 9; i++) { const o = new T.Mesh(cone, fogo); o.position.set(Math.cos(i * 2.4) * .2 * Math.sqrt(i / 9), .34, Math.sin(i * 2.4) * .2 * Math.sqrt(i / 9)); g.add(o); ch.push(o); }
      pulsos.push(t => ch.forEach((o, i) => o.scale.set(1, .65 + .45 * Math.sin(t * 7 + i * 1.9) * Math.sin(t * 4.3 + i), 1)));
    }
    cama(9.95, .1);
    vaso(3.55, YV, -.75); vaso(10.42, YV, -.8, .8);
    if (!movel) { const l = new T.PointLight(0xffc98a, 1.1, 8, 2); l.position.set(5.2, YV + 1.9, 1.4); G.add(l); }

    // --- PONTE AÉREA EM "S": piso de vidro, luz azul por baixo, rampa de 8,33 % e avanço de 50 cm sobre a água
    const zBorda = P.z0 + .125 + .5, LP = 1.3;
    const zIni = pv.reduce((a, p) => Math.abs(p.x - X0) < Math.abs(a.x - X0) ? p : a).y - .02;
    const eixo = new T.CubicBezierCurve(new T.Vector2(X0, zIni), new T.Vector2(X0, zIni + 2.8), new T.Vector2(13.3, zBorda - 2.7), new T.Vector2(13.3, zBorda)), N = 72;
    const cen = [], esq = [], dir = []; let s = 0;
    const nR = 20, zP = -W / 2 + .07; // trecho reto, em nível, da porta do container até a borda da varanda
    for (let i = 0; i < nR; i++) { const z = zP + (zIni - zP) * i / nR; cen.push(new T.Vector3(X0, YV, z)); esq.push(new T.Vector3(X0 + LP / 2, YV, z)); dir.push(new T.Vector3(X0 - LP / 2, YV, z)); }
    for (let i = 0; i <= N; i++) { const p = eixo.getPoint(i / N), t = eixo.getTangent(i / N); if (i) s += Math.hypot(p.x - cen[nR + i - 1].x, p.y - cen[nR + i - 1].z); const y = YV - s * .0833; cen.push(new T.Vector3(p.x, y, p.y)); esq.push(new T.Vector3(p.x + t.y * LP / 2, y, p.y - t.x * LP / 2)); dir.push(new T.Vector3(p.x - t.y * LP / 2, y, p.y + t.x * LP / 2)); }
    const mPisoVidro = new T.MeshPhysicalMaterial({ color: 0xd8f0ff, transparent: true, opacity: .14, roughness: .02, envMapIntensity: 1.4, side: T.DoubleSide, depthWrite: false });
    fita(esq, dir, mPisoVidro).renderOrder = 3; fita(sobe(esq, -.045), sobe(dir, -.045), mPisoVidro).renderOrder = 2;
    [esq, dir].forEach(l => { fita(sobe(l, 0), sobe(l, -.3), M.inox); guarda(l.slice(nR), azul); tubo(l, .02, azul, -.31); });
    // longarinas e travessas esbeltas sob o vidro
    const mTrav = new T.MeshStandardMaterial({ color: 0x10264a, metalness: .6, roughness: .35, emissive: 0x0f4dff, emissiveIntensity: .8 }), F = nR + N, nT = Math.round((s + zIni - zP) / .6); for (let k = 0; k <= nT; k++) { const i = Math.round(k * F / nT), a = esq[i], b = dir[i], o = cx(.05, .12, LP - .06, cen[i].x, cen[i].y - .12, cen[i].z, mTrav, false); o.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); }
    // luz azul em várias tonalidades, com lúmens variando ao longo do percurso
    const mAzul = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, f: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: "varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "uniform float t; uniform float f; varying vec2 q; void main(){ float s = q.x, v = abs(q.y - .5) * 2.;"
        + " float a = .5 + .5 * sin(s * 2.1 - t * 1.7), b = .5 + .5 * sin(s * 5.3 + t * 2.6 + 1.3), c = .5 + .5 * sin(s * .9 - t * .8);"
        + " vec3 cor = mix(vec3(.01, .07, .85), vec3(.0, .36, 1.), a); cor = mix(cor, vec3(.15, .85, 1.), b * b * .7); cor = mix(cor, vec3(.05, .16, 1.), c * .3);"
        + " float fio = exp(-pow(fract(s * 3.333) - .5, 2.) * 26.); float lum = (.3 + .7 * a * c + .35 * b) * (.45 + .55 * fio) * (.55 + .75 * v * v); gl_FragColor = vec4(cor * (.45 + 1.15 * lum), (.42 + .4 * min(lum, 1.)) * f); }" });
    fita(sobe(esq, -.2), sobe(dir, -.2), mAzul).renderOrder = 1; pulsos.push(t => { mAzul.uniforms.t.value = t; });
    // reflexo azul projetado no pátio e na água
    const chaoAzul = mAzul.clone(); chaoAzul.uniforms.f.value = .3; const no = (l, y) => l.map(p => new T.Vector3(p.x, y, p.z)); const seco = cen.map((p, i) => i).filter(i => Math.max(esq[i].z, dir[i].z) < P.z0 - .15);
    fita(no(seco.map(i => esq[i]), .125), no(seco.map(i => dir[i]), .125), chaoAzul); pulsos.push(t => { chaoAzul.uniforms.t.value = t; });
    const la = new T.PointLight(0x2a7bff, 2, 9, 2); la.position.set(10.8, 2.3, 2.6); G.add(la); pulsos.push(t => { la.intensity = 1.5 + .9 * Math.sin(t * 1.7) * Math.sin(t * .9); });
    // borda de salto: perfil de inox com luz e alças; poço de salto sinalizado na água
    const fimE = esq[F], fimD = dir[F]; tubo([fimE, fimE.clone().lerp(fimD, .5), fimD], .022, azul, -.03);
    const poco = add(new T.CircleGeometry(1.5, 48), new T.MeshBasicMaterial({ color: 0x012a66, transparent: true, opacity: .42, depthWrite: false })); poco.rotation.x = -PI / 2; poco.position.set(13.3, P.h + .012, 5.95); poco.renderOrder = 2;
    const aro = add(new T.RingGeometry(1.47, 1.53, 64), new T.MeshBasicMaterial({ color: 0x9fe0ff, transparent: true, opacity: .8, depthWrite: false })); aro.rotation.x = -PI / 2; aro.position.set(13.3, P.h + .016, 5.95); aro.renderOrder = 3;
    // uma única lâmina oficial, a 1,00 m do fim do caminho, transversal à ponte: recebe as duas longarinas
    let iL = F, d = 0; while (d < 1) { d += cen[iL].distanceTo(cen[iL - 1]); iL--; }
    { const c = cen[iL], topoY = c.y - .3, k = (topoY - .115) / (H2 - PISO); lamina(c.x + .8 * k, c.z - .04, 1, { k, prof: .36, piso: .115, topo: topoY, camadas: movel ? 8 : 14 }); }
    // ancoragem no container: chapas de topo com chumbadores nas longarinas, fixadas na viga inferior e na lâmina da casa
    [-1, 1].forEach(q => { const x = X0 + q * LP / 2; cx(.3, .34, .16, x, YV - .24, -W / 2 - .03, M.canto); cx(.12, .3, .1, x, YV - .16, -W / 2 + .06, M.inox, false);
      [-.1, .1].forEach(dx => [-.13, -.33].forEach(dy => { const p = add(new T.CylinderGeometry(.022, .022, .04, 6), M.inox); p.rotation.x = PI / 2; p.position.set(x + dx, YV + dy, -W / 2 + .065); })); });
  })();

  // ---------- drone vigia de alta tecnologia ----------
  const D = new T.Group(); D.scale.setScalar(.65); cena.add(D);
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
  [[2.6, -32.2, 6.4], [-12.9, -28.3, 5.8], [-25.1, -17.2, 6.6], [-30.4, -0.4, 6.0], [-26.3, 16.8, 6.5], [-13.4, 29.7, 5.8], [25, -27, 6.2]].forEach(p => palmeira(...p));
  for (let i = 0; i < 18; i++) { const x = -14 + i * 2.4; const b = new T.Mesh(new T.CylinderGeometry(.07, .07, .4, 8), M.led); b.position.set(x, .2, 13.2); G.add(b); }

  // ---------- totem Bruce Containers (igual ao do filme) ----------
  (function () {
    const c = document.createElement("canvas"); c.width = 512; c.height = 1024; const g = c.getContext("2d");
    const desenha = () => {
      g.fillStyle = "#0D192A"; g.fillRect(0, 0, 512, 1024);
      g.fillStyle = "#fff"; g.font = "800 150px 'Barlow Condensed', Arial Narrow, Arial"; g.textAlign = "center"; g.fillText("BRUCE", 256, 250, 432);
      g.fillStyle = "#F28A1E"; g.font = "600 56px 'Barlow Condensed', Arial Narrow, Arial"; g.fillText("C O N T A I N E R S", 256, 330, 432); g.fillRect(40, 372, 432, 12);
      if (assin.complete && assin.naturalWidth) g.drawImage(assin, 36, 450, 440, 249);
      g.fillStyle = "#E9EEF3"; g.font = "600 44px 'Barlow Condensed', Arial"; g.fillText("Eng. Bruce Flôres", 256, 830);
      g.fillStyle = "#9fb0c4"; g.font = "500 30px 'Barlow Condensed', Arial"; g.fillText("Engenheiro Civil", 256, 880);
      tex.needsUpdate = true;
    };
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; espera.push(desenha); desenha(); if (document.fonts && document.fonts.load) document.fonts.load("800 150px 'Barlow Condensed'").then(desenha, () => {});
    const face = new T.MeshStandardMaterial({ map: tex, roughness: .5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .45 });
    const o = new T.Mesh(new T.BoxGeometry(1.3, 2.6, .25), [M.moldura, M.moldura, M.moldura, M.moldura, face, M.moldura]);
    o.position.set(-5.6, 1.36, 9.6); o.rotation.y = .35; o.castShadow = true; G.add(o);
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
    const perto = Math.max(0, Math.cos(ang - 1.85)), R = (cam.aspect < 1 ? 37 : 29) + 13 * perto * perto;
    cam.position.set(MIRA.x + Math.sin(ang) * R, 8.4 + Math.sin(ang * .5) * 1.4 + perto * perto * 4, MIRA.z + Math.cos(ang) * R);
    cam.lookAt(MIRA.x + perto * 1.5, 2.9, MIRA.z);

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
    pulsos.forEach(f => f(tempo));
    // assinatura a laser: lúmens sobem ao máximo, estouram e recuam ao mínimo
    laser.forEach((l, k) => {
      const f = (tempo * .275 + (k >> 1) * .5) % 1, sobe = f < .32 ? f / .32 : f < .5 ? 1 : Math.max(0, 1 - (f - .5) / .42);
      const lum = .05 + .95 * sobe * sobe * (3 - 2 * sobe) * (f > .3 && f < .5 ? .88 + .12 * Math.sin(tempo * 34) : 1);
      l.mats.forEach(m => { m.uniforms.t.value = tempo; m.uniforms.lum.value = lum; }); l.luz.intensity = lum * 1.3;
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
