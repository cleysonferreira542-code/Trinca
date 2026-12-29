/* O núcleo: uma nuvem de pontos em 3D que vira o Jarvis, a Sexta-Feira ou o Ultron.
   Ele acompanha o elemento .lugar da área aberta. */
const Nucleo = (() => {
  "use strict";
  const tela = document.getElementById("nucleo"), c = tela.getContext("2d");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  const PAL = { jarvis: ["#ff3340", "#ffb3a8"], sexta: ["#2f9dff", "#c8f0ff"], ultron: ["#9a4dff", "#efe2ff"] };
  const T = Math.PI * 2, OURO = Math.PI * (3 - Math.sqrt(5));
  let N = 2400, quem = "jarvis", leve = false, W = 0, H = 0, dpr = 1;
  let P, S, rosto, sorte;
  const pos = { x: 0, y: 0, r: 0, ok: false };
  let forca = 0, alvoForca = 0, brilho = {}, espalha = 1, ligado = false;

  const semente = () => {
    P = new Float32Array(N * 3); S = new Float32Array(N * 3); sorte = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * OURO;
      S[i * 3] = Math.cos(a) * r; S[i * 3 + 1] = y; S[i * 3 + 2] = Math.sin(a) * r;
      sorte[i] = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const l = 2.4 + sorte[i] * 3; P[i * 3] = S[i * 3] * l; P[i * 3 + 1] = S[i * 3 + 1] * l; P[i * 3 + 2] = S[i * 3 + 2] * l;
    }
  };
  const gira = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)];

  const FORMA = {
    /* anéis de giroscópio em volta de uma esfera calma */
    jarvis(i, t, f, o) {
      const k = i / N;
      if (k < .34) { const r = .34 + f * .1, a = i * OURO, y = 1 - 2 * ((k / .34)), q = Math.sqrt(Math.max(0, 1 - y * y)), [x, z] = gira(Math.cos(a) * q, Math.sin(a) * q, t * .5); o[0] = x * r; o[1] = y * r; o[2] = z * r; return 1; }
      const n = Math.floor((k - .34) / .22), r = [.62, .8, 1][n] + f * .07 * (n + 1) * .6, a = sorte[i] * T + t * [.55, -.38, .24][n];
      const falha = n === 2 && Math.sin(a * 3) > .55 ? .9 : 1, x = Math.cos(a) * r * falha, y0 = Math.sin(a) * r * falha, g = [1.1, -.75, .28][n] + Math.sin(t * .3 + n) * .22;
      o[0] = x; o[1] = y0 * Math.cos(g); o[2] = y0 * Math.sin(g); return 0;
    },
    /* fitas que ondulam em volta de uma estrela */
    sexta(i, t, f, o) {
      const k = i / N;
      if (k < .24) { const a = sorte[i] * T, q = Math.pow(k / .24, .7) * (.36 + f * .16), cs = Math.cos(a), sn = Math.sin(a); o[0] = Math.sign(cs) * Math.pow(Math.abs(cs), 3) * q; o[1] = Math.sign(sn) * Math.pow(Math.abs(sn), 3) * q; o[2] = 0; return 1; }
      const n = i % 4, a = sorte[i] * T, onda = Math.sin(6 * a + t * (n % 2 ? -1.1 : .9) + n * 1.3), r = .78 + onda * (.09 + f * .16) + (n - 1.5) * .035;
      const x = Math.cos(a + t * .1) * r, y = Math.sin(a + t * .1) * r, z = Math.sin(3 * a - t * .8 + n) * (.2 + f * .2), g = .35 * Math.sin(t * .35);
      o[0] = x * Math.cos(g) + z * Math.sin(g); o[1] = y; o[2] = z * Math.cos(g) - x * Math.sin(g); return n === 0 ? 1 : 0;
    },
    /* olho de fiscal: seis lâminas que abrem e fecham, uma pupila que desconfia e as 12 marcas do relógio */
    ultron(i, t, f, o) {
      const k = i / N, u = sorte[i], v = (i * .618034) % 1, tx = .32 * Math.sin(t * .4), ty = .22 * Math.cos(t * .33); let x, y, z = 0, luz = 0;
      if (k < .14) { const h = (u - .5) * 2, larg = .115 * (1 - h * h) * (1 + f * .9), vai = .1 * Math.max(-1, Math.min(1, Math.sin(t * .7) * 2.2)); x = vai + (v - .5) * 2 * larg; y = h * .3; z = .2; luz = 1; }
      else if (k < .3) { const n = i % 12, g = n * T / 12, forte = n % 3 === 0, r = (forte ? .98 : 1.03) + u * (forte ? .17 : .08), l = (v - .5) * .05; x = Math.cos(g) * r - Math.sin(g) * l; y = Math.sin(g) * r + Math.cos(g) * l; luz = forte ? 1 : 0; }
      else {
        const passo = Math.floor(t * .5), e = Math.min(1, (t * .5 - passo) * 3), a = (passo + e * e * (3 - 2 * e)) * T / 6, n = i % 6, dentro = .42 + f * .16 + .03 * Math.sin(t * .9), g0 = n * T / 6 + a, g1 = g0 + 1.08, R = .88;
        const ax = Math.cos(g0) * R, ay = Math.sin(g0) * R, bx = Math.cos(g1) * dentro, by = Math.sin(g1) * dentro, parte = (i % 30) / 30;
        if (parte < .4) { x = ax + (bx - ax) * u; y = ay + (by - ay) * u; luz = 0; }
        else if (parte < .6) { const g = g0 + u * T / 6; x = Math.cos(g) * R; y = Math.sin(g) * R; }
        else { const g = g0 + v * T / 6, q = u * .97, cx = Math.cos(g1 + v * T / 6) * dentro, cy = Math.sin(g1 + v * T / 6) * dentro; x = Math.cos(g) * R * (1 - q) + cx * q; y = Math.sin(g) * R * (1 - q) + cy * q; z = -.12 * n / 6; }
        z += .16 * u;
      }
      const x2 = x * Math.cos(tx) + z * Math.sin(tx), z2 = z * Math.cos(tx) - x * Math.sin(tx); o[0] = x2; o[1] = y * Math.cos(ty) - z2 * Math.sin(ty); o[2] = z2 * Math.cos(ty) + y * Math.sin(ty); return luz;
    }
  };

  const halo = cor => {
    if (brilho[cor]) return brilho[cor];
    const b = document.createElement("canvas"); b.width = b.height = 256; const x = b.getContext("2d"), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, cor + "66"); g.addColorStop(.45, cor + "22"); g.addColorStop(1, cor + "00"); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return brilho[cor] = b;
  };
  const medir = () => { dpr = Math.min(devicePixelRatio || 1, leve ? 1 : 1.5); W = innerWidth; H = innerHeight; tela.width = W * dpr; tela.height = H * dpr; };
  const lugar = () => {
    const e = [...document.querySelectorAll(".lugar")].find(x => x.offsetParent || x.closest(".liga:not([hidden])"));
    if (!e) return null; const q = e.getBoundingClientRect(); return q.width ? { x: q.left + q.width / 2, y: q.top + q.height / 2 + (e.closest(".liga") ? 0 : scrollY), r: Math.min(q.width, q.height) / 2.35, fixo: !!e.closest(".liga") } : null;
  };

  const o = [0, 0, 0], baldes = [[], [], [], [], [], []];
  const pinta = (t, k) => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const L = lugar(); if (!L) { pos.ok = false; return; }
    if (!pos.ok) { pos.x = L.x; pos.y = L.y; pos.r = L.r * .6; pos.ok = true; }
    const m = 1 - Math.pow(.0025, k); pos.x += (L.x - pos.x) * m; pos.y += (L.y - pos.y) * m; pos.r += (L.r - pos.r) * m;
    const cx = pos.x, cy = pos.y - (L.fixo ? 0 : scrollY), R = pos.r; if (cy < -R * 1.6 || cy > H + R * 1.6) return;
    forca += (alvoForca - forca) * Math.min(1, k * 14);
    const [cor, clara] = PAL[quem], h = halo(cor), hr = R * (1.75 + forca * .5); c.globalAlpha = ligado ? .9 : .25; c.drawImage(h, cx - hr, cy - hr, hr * 2, hr * 2);
    solido += ((ligado ? 1 : 0) - solido) * Math.min(1, k * 2.6);
    if (solido > .02) { const e = R / 50; c.save(); c.translate(cx, cy); c.scale(e, e); c.globalAlpha = solido * .8; c.fillStyle = "#050507"; c.beginPath(); c.arc(0, 0, 59, 0, T); c.fill(); DESENHO[quem](t, forca); c.restore(); }
    if (solido > .97) return;
    baldes.forEach(b => b.length = 0); const F = FORMA[quem], pt = Math.max(1.25, R / (leve ? 85 : 118));
    for (let i = 0; i < N; i++) {
      const luz = F(i, t, forca, o), j = i * 3, v = 1 - Math.pow(.02 + sorte[i] * .06, k * (ligado ? 1.5 : .5)), e = ligado ? 1 : espalha;
      P[j] += (o[0] * e - P[j]) * v; P[j + 1] += (o[1] * e - P[j + 1]) * v; P[j + 2] += (o[2] * e - P[j + 2]) * v;
      const z = P[j + 2], p = 1 / (1 - z * .28), n = Math.max(0, Math.min(2, Math.floor((z + 1) * 1.5)));
      baldes[luz * 3 + n].push(cx + P[j] * R * p, cy + P[j + 1] * R * p, pt * p * (luz ? 1.35 : 1));
    }
    for (let b = 0; b < 6; b++) { const B = baldes[b]; c.fillStyle = b < 3 ? cor : clara; c.globalAlpha = [.42, .75, 1][b % 3] * (ligado ? 1 - solido : .55); c.beginPath(); for (let i = 0; i < B.length; i += 3) c.rect(B[i], B[i + 1], B[i + 2], B[i + 2]); c.fill(); }
    c.globalAlpha = 1;
  };

  /* o desenho de cada um, igual ao ícone, numa folha de 120 por 120 */
  let solido = 0;
  const arco = (r, larg, cor, a, de = 0, ate = T) => { c.beginPath(); c.arc(0, 0, r, de, ate); c.lineWidth = larg; c.strokeStyle = cor; c.globalAlpha = solido * a; c.stroke(); };
  const traco = (larg, cor, a) => { c.lineWidth = larg; c.strokeStyle = cor; c.globalAlpha = solido * a; c.stroke(); };
  const pisca = t => { const q = t % 6; return q > 5.6 && q < 5.9 ? .12 : 1; };
  const hexa = (x, y, r, a = 0) => { for (let i = 0; i < 6; i++) c.lineTo(x + r * Math.cos(a + i * T / 6), y + r * Math.sin(a + i * T / 6)); c.closePath(); };
  const porca = (r, furo, a) => { c.beginPath(); hexa(0, 0, r, a); c.moveTo(furo, 0); c.arc(0, 0, furo, 0, T); c.globalAlpha = solido; c.fillStyle = "#f6efff"; c.fill("evenodd"); };
  const parafuso = (g, r, t) => { c.beginPath(); hexa(Math.cos(g) * r, Math.sin(g) * r, t, g); c.globalAlpha = solido; c.fillStyle = "#dcc4ff"; c.fill(); };
  /* seis placas parafusadas: abrem, giram um passo e travam de novo */
  const blindagem = (t, f, extra) => {
    const p = Math.floor(t / 3.4), u = Math.min(1, (t / 3.4 - p) * 2.4), e = u * u * (3 - 2 * u), g = (p + e) * T / 6, abre = 3.4 * Math.sin(Math.PI * u) + extra + f * 2.5;
    c.lineCap = c.lineJoin = "round";
    for (let i = 0; i < 6; i++) {
      const a = g + i * T / 6, m = a + T / 12, A = a + .087, B = a + .96, h = i * T / 6; c.save(); c.translate(Math.cos(m) * abre, Math.sin(m) * abre);
      c.beginPath(); c.arc(0, 0, 54, A, B); c.arc(0, 0, 43, B, A, true); c.closePath(); c.globalAlpha = solido * .2; c.fillStyle = "#a45cff"; c.fill(); traco(2.4, "#a45cff", 1); parafuso(a + .244, 48.5, 2.3); parafuso(a + .803, 48.5, 2.3); c.restore();
      c.beginPath(); c.moveTo(Math.cos(h) * 37, Math.sin(h) * 37); c.lineTo(Math.cos(h) * 40.5, Math.sin(h) * 40.5); traco(2, "#dcc4ff", 1);
    }
    arco(31, 16 + f * 6, "#a45cff", .25); arco(31, 9 + f * 3, "#a45cff", .3); arco(31, 4, "#a45cff", 1); arco(20, 1.4, "#a45cff", .7); porca(12.5 + f * 2, 4.6, t * .15);
  };
  /* trilho tracejado, três braços e seis pistões que batem */
  const motor = (t, f) => {
    c.lineCap = "butt"; c.setLineDash([5.2, 6.3]); c.lineDashOffset = -t * 5; arco(55, 3, "#a45cff", .75); c.setLineDash([]); c.lineCap = "round";
    arco(40, 16 + f * 6, "#a45cff", .25); arco(40, 9 + f * 3, "#a45cff", .3); arco(40, 4, "#a45cff", 1);
    for (let i = 0; i < 3; i++) { const a = t * .6 + i * T / 3; arco(48.5, 4, "#a45cff", 1, a, a + 1.33); parafuso(a + 1.71, 48.5, 3); }
    for (let i = 0; i < 6; i++) { const g = i * T / 6 - T / 4, k = 30.5 + 2.5 * Math.sin(t * 4 + i * T / 3) + f * 2, x = Math.cos(g), y = Math.sin(g); c.beginPath(); c.moveTo(x * 20, y * 20); c.lineTo(x * k, y * k); traco(6.5, "#a45cff", 1); c.beginPath(); c.moveTo(x * 24, y * 24); c.lineTo(x * (k - 3.5), y * (k - 3.5)); traco(2.4, "#050507", 1); }
    arco(17, 2, "#a45cff", 1); porca(11.5 + f * 2, 4, -t * .3 - T / 4);
  };
  const DESENHO = {
    jarvis(t, f) {
      c.lineCap = "butt"; c.setLineDash([1, 6.2]); arco(55, 3, "#ff2b38", .6); c.setLineDash([]);
      arco(35, 16 + f * 8, "#ff2b38", .25); arco(35, 9 + f * 4, "#ff2b38", .3); arco(35, 4, "#ff2b38", 1);
      c.lineCap = "round"; const g = t * .7; for (let i = 0; i < 3; i++) arco(47, 4, "#ff2b38", 1, g + i * T / 3, g + i * T / 3 + 62 / 47);
      c.beginPath(); c.ellipse(0, 0, 11 + f * 2, (11 + f * 2) * pisca(t), 0, 0, T); c.globalAlpha = solido; c.fillStyle = "#f1f1f4"; c.fill();
    },
    /* o mesmo desenho, com seis ou oito ondas */
    sexta(t, f) {
      const q = t % 16, m = q < 7 ? 0 : q < 8 ? q - 7 : q < 15 ? 1 : 16 - q, v = m * m * (3 - 2 * m), base = solido, g = t * .39;
      const flor = (n, a, r0) => { c.beginPath(); for (let i = 0; i <= 144; i++) { const b = i / 144 * T, r = 41 + a * (1 + f * .7) * Math.cos(n * b); c.lineTo(Math.cos(b + r0) * r, Math.sin(b + r0) * r); } c.closePath(); c.lineJoin = "round"; };
      const estrela = (e, gi, cor) => { c.save(); c.rotate(gi); c.scale(e, e); c.beginPath(); c.moveTo(0, -18); c.bezierCurveTo(2.6, -5, 5, -2.6, 18, 0); c.bezierCurveTo(5, 2.6, 2.6, 5, 0, 18); c.bezierCurveTo(-2.6, 5, -5, 2.6, -18, 0); c.bezierCurveTo(-5, -2.6, -2.6, -5, 0, -18); c.globalAlpha = solido; c.fillStyle = cor; c.fill(); c.restore(); };
      for (const [n, a, k] of [[6, 5, 1 - v], [8, 4, v]]) { if (k < .01) continue; solido = base * k; flor(n, a, g); traco(8, "#2ba6ff", .22); traco(3, "#2ba6ff", 1); flor(n, a, -g); traco(1.6, "#a9e6ff", 1); }
      solido = base; c.lineCap = "butt"; if (v > .5) c.setLineDash([7, 4.39]); c.lineDashOffset = -t * 3; arco(29, 1.7, "#2ba6ff", .75 * (.35 + Math.abs(v - .5) * 1.3)); c.setLineDash([]);
      c.fillStyle = "#a9e6ff"; for (let i = 0; i < 6; i++) { const b = g + i * T / 6 - T / 4; c.globalAlpha = base * (i % 2 ? v : 1); c.beginPath(); c.arc(Math.cos(b) * 53.5, Math.sin(b) * 53.5, 2.6, 0, T); c.fill(); }
      c.save(); c.scale(1 + f * .15, (1 + f * .15) * pisca(t + 2)); if (v > .01) estrela(.8 * v, T / 8 * v, "#4db5ff"); estrela(1, 0, "#f4fbff"); c.restore();
    },
    /* dois visuais que se revezam: a blindagem e o motor */
    ultron(t, f) {
      const q = t % 16, m = q < 7 ? 0 : q < 8 ? q - 7 : q < 15 ? 1 : 16 - q, v = m * m * (3 - 2 * m), base = solido;
      if (v < 1) { solido = base * (1 - v); blindagem(t, f, v * 14 + (1 - base) * 12); }
      if (v > 0) { solido = base * v; c.save(); c.scale(.82 + .18 * v, .82 + .18 * v); motor(t, f); c.restore(); }
      solido = base;
    }
  };

  let antes = 0, tempo = 0, soma = 0, conta = 0, ouvintes = [];
  const quadro = agora => {
    requestAnimationFrame(quadro);
    if (document.hidden) { antes = agora; return; }
    const d = agora - antes; if (leve && d < 30) return; antes = agora;
    const k = Math.min(.06, d / 1000); if (!calmo.matches) tempo += k; pinta(tempo, k); ouvintes.forEach(f => f(tempo, k));
    /* se o aparelho engasgar, o núcleo fica mais leve sozinho */
    if (!leve && d < 400) { soma += d; if (++conta === 90) { if (soma / conta > 30) Nucleo.leve(true, true); soma = conta = 0; } }
  };
  let avisa = () => {};
  semente(); medir(); addEventListener("resize", medir); requestAnimationFrame(quadro);
  return {
    virar(q) { if (q !== quem) solido = 0; quem = q; }, get quem() { return quem; },
    forca(v) { alvoForca = v; }, ligar(v) { ligado = v; }, espalhar(v) { espalha = v; },
    leve(v, sozinho) { leve = v; N = v ? 700 : 2400; semente(); for (let i = 0; i < N * 3; i++) P[i] *= .35; medir(); document.documentElement.classList.toggle("leve", v); if (sozinho) avisa(); },
    get ehLeve() { return leve; }, aoFicarLeve(f) { avisa = f; }, aCada(f) { ouvintes.push(f); }
  };
})();
