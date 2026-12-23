'use strict';
/* O mundo: relevo, estradas, colisões, raios, portas e o carregamento por pedaços de 64 m.
   Perto do jogador cada pedaço tem tudo (interiores, capim, colisores). Longe, só a silhueta. */

const Mundo = (() => {
  const LADO = 1600, MEIO = 800, PED = 64, NP = 25, PASSO = 4, NG = LADO / PASSO + 1, CEL = 8, NC = LADO / CEL;
  const alt = new Float32Array(NG * NG), estr = new Float32Array(NG * NG).fill(90);
  const pedacos = [], grade = new Array(NC * NC), portas = new Map();
  let cena, matMundo, matPlacas, matAgua, aguaMalha, nivelAgua = -99, folhas, folhasRolo, tabuasPorta, portasSujas = true;
  const RASC = new Malha(60000), RASC_DENTRO = new Malha(20000), VE_DENTRO = 38;   // móveis: só aparecem a menos disto do pedaço

  for (let j = 0; j < NP; j++) for (let i = 0; i < NP; i++) pedacos.push({ i, j, id: j * NP + i, x0: -MEIO + i * PED, z0: -MEIO + j * PED, cx: -MEIO + (i + .5) * PED, cz: -MEIO + (j + .5) * PED, predios: [], objetos: [], vias: [], placas: [], perto: null, longe: null, fila: 0 });
  const pedacoEm = (x, z) => { const i = Math.floor((x + MEIO) / PED), j = Math.floor((z + MEIO) / PED); return i < 0 || j < 0 || i >= NP || j >= NP ? null : pedacos[j * NP + i]; };

  /* ---------- relevo ---------- */
  function interpola(A, x, z) {
    const fx = limita((x + MEIO) / PASSO, 0, NG - 1.001), fz = limita((z + MEIO) / PASSO, 0, NG - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * NG + i, b = A[k + 1], c = A[k + NG];
    return u + v < 1 ? A[k] + (b - A[k]) * u + (c - A[k]) * v : A[k + NG + 1] + (c - A[k + NG + 1]) * (1 - u) + (b - A[k + NG + 1]) * (1 - v);
  }
  const altura = (x, z) => interpola(alt, x, z); let velha = null; const alturaVelha = (x, z) => interpola(velha || alt, x, z);   // velha: o chão de antes dos bairros novos, para acertar partidas antigas
  const distEstrada = (x, z) => interpola(estr, x, z);
  const baixa = (x, z) => { let h = Ruido.camadas(x / 560 + 3, z / 560 - 7, 2) * 17; for (const m of MAPA.morros) h += m.a * Math.exp(-dist2(x, z, m.x, m.z) / (2 * m.s * m.s)); return h; };
  const alta = (x, z) => Math.max(0, Ruido.camadas(x / 150 + 31, z / 150 + 12, 4) + .22) * 24 + Ruido.em(x / 38, z / 38) * 1.5;
  const raioLago = (x, z) => { const a = Math.atan2(z - MAPA.lago.z, x - MAPA.lago.x); return MAPA.lago.r + 30 * Ruido.em(Math.cos(a) * 1.7 + 9, Math.sin(a) * 1.7 + 4) + 8 * Ruido.em(Math.cos(a) * 5, Math.sin(a) * 5 + 8); };

  /* Catmull-Rom a cada ~4 m: [x, z, tangente x, tangente z] */
  function amostra(p) {
    const s = [];
    if (p.length === 2) { const L = dist(...p[0], ...p[1]), n = Math.max(1, Math.round(L / 4)), tx = (p[1][0] - p[0][0]) / L, tz = (p[1][1] - p[0][1]) / L; for (let i = 0; i <= n; i++) s.push([mistura(p[0][0], p[1][0], i / n), mistura(p[0][1], p[1][1], i / n), tx, tz]); return s; }
    for (let k = 0; k < p.length - 1; k++) {
      const a = p[k - 1] || [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]], b = p[k], c = p[k + 1], d = p[k + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]], n = Math.max(1, Math.round(dist(...b, ...c) / 4));
      for (let i = k ? 1 : 0; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); s.push([f(0), f(1), 0, 0]); }
    }
    for (let i = 0; i < s.length; i++) { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], L = dist(a[0], a[1], b[0], b[1]) || 1; s[i][2] = (b[0] - a[0]) / L; s[i][3] = (b[1] - a[1]) / L; }
    return s;
  }
  function traca(v) {
    v.s = amostra(v.p); const meia = v.w / 2;
    for (let k = 0; k < v.s.length; k++) {
      const [x, z] = v.s[k], R = 72, i0 = Math.max(0, Math.ceil((x - R + MEIO) / PASSO)), i1 = Math.min(NG - 1, Math.floor((x + R + MEIO) / PASSO)), j0 = Math.max(0, Math.ceil((z - R + MEIO) / PASSO)), j1 = Math.min(NG - 1, Math.floor((z + R + MEIO) / PASSO));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = dist(i * PASSO - MEIO, j * PASSO - MEIO, x, z) - meia, q = j * NG + i; if (d < estr[q]) estr[q] = d; }
      if (k < v.s.length - 1) { const n = v.s[k + 1], p = pedacoEm((x + n[0]) / 2, (z + n[1]) / 2); if (p) p.vias.push([v, k]); }
    }
  }
  const preparaVias = () => MAPA.vias.forEach(traca);
  function preparaRelevo() {
    const L = MAPA.lago; for (const s of MAPA.lugares) s.h = baixa(s.x, s.z); const hl = baixa(L.x, L.z) - 1; nivelAgua = hl - .9;
    for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
      const x = i * PASSO - MEIO, z = j * PASSO - MEIO, m = suave(3, 62, estr[j * NG + i]), b = suave(690, 800, Math.max(Math.abs(x), Math.abs(z)));
      let h = baixa(x, z) + m * (alta(x, z) + b * b * 60);
      const dl = dist(x, z, L.x, L.z); if (dl < L.r + 140) { const r = raioLago(x, z); h = mistura(h, hl, 1 - suave(r + 18, r + 110, dl)); h = mistura(h, hl - 4.2, 1 - suave(r - 34, r + 7, dl)); }
      for (const s of MAPA.lugares) { const d = dist(x, z, s.x, s.z); if (d < s.r1) h = mistura(h, s.h, 1 - suave(s.r0, s.r1, d)); }
      alt[j * NG + i] = h;
    }
  }
  /* deixa plano o terreno em volta de um ponto, para uma casa não ficar no ar */
  function aplaina(x, z, r0, r1) {
    const h = altura(x, z), i0 = Math.max(0, Math.floor((x - r1 + MEIO) / PASSO)), i1 = Math.min(NG - 1, Math.ceil((x + r1 + MEIO) / PASSO)), j0 = Math.max(0, Math.floor((z - r1 + MEIO) / PASSO)), j1 = Math.min(NG - 1, Math.ceil((z + r1 + MEIO) / PASSO));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * NG + i; alt[k] = mistura(alt[k], h, 1 - suave(r0, r1, dist(i * PASSO - MEIO, j * PASSO - MEIO, x, z))); }
  }
  /* Bairros que entraram depois, cada um um retângulo {x, z, w, d, giro, h, e}: ganham rua, chão plano e pouca mata.
     O que já existia fica na mesma altura: a obra perde força perto dos lugares e das casas antigas. */
  const bairros = [];
  const foraDe = (q, x, z) => { const dx = x - q.x, dz = z - q.z, k = Math.cos(q.giro), s = Math.sin(q.giro), a = Math.max(Math.abs(dx * k - dz * s) - q.w / 2, 0), b = Math.max(Math.abs(dx * s + dz * k) - q.d / 2, 0); return Math.sqrt(a * a + b * b); };
  const foraDosBairros = (x, z) => { let m = 99; for (const q of bairros) if (Math.abs(x - q.x) < q.R + 40 && Math.abs(z - q.z) < q.R + 40) m = Math.min(m, foraDe(q, x, z)); return m; };
  const naCidade = (x, z) => dist2(x, z, MAPA.cidade.x, MAPA.cidade.z) < 22500 || foraDosBairros(x, z) < 3;
  function amplia(ruas, quadras) {
    velha = alt.slice(); const antigos = MAPA.lugares.slice(1), velhos = pedacos.flatMap(p => p.predios);
    for (const v of ruas) { v.id = MAPA.vias.length; MAPA.vias.push(v); traca(v); }
    for (const q of quadras) {
      if (q.h === undefined) q.h = altura(q.x, q.z); q.R = Math.hypot(q.w, q.d) / 2; const e = q.e || 56, R = q.R + e, n = c => limita(Math.round((c + MEIO) / PASSO), 0, NG - 1), B = velhos.filter(b => Math.abs(b.y - q.h) > .04 && dist(b.x, b.z, q.x, q.z) < R + 26), L = antigos.filter(s => dist(s.x, s.z, q.x, q.z) < R + s.r0 + 28);
      for (let j = n(q.z - R); j <= n(q.z + R); j++) for (let i = n(q.x - R); i <= n(q.x + R); i++) {
        const x = i * PASSO - MEIO, z = j * PASSO - MEIO, d = foraDe(q, x, z); if (d >= e) continue; let w = 1 - suave(5, e, d); for (const s of L) w *= suave(s.r0, s.r0 + 28, dist(x, z, s.x, s.z)); for (const b of B) w *= suave(9, 26, dist(x, z, b.x, b.z)); const k = j * NG + i; alt[k] = mistura(alt[k], q.h, w);
      }
      bairros.push(q);
    }
    for (const b of velhos) b.y = altura(b.x, b.z);
  }
  /* prédio neste ponto, com folga m. Vale para o mapa todo, mesmo onde o pedaço não está carregado */
  function predioNo(x, z, m = 0) {
    const p = pedacoEm(x, z); if (!p) return null; for (let j = Math.max(0, p.j - 1); j <= Math.min(NP - 1, p.j + 1); j++) for (let i = Math.max(0, p.i - 1); i <= Math.min(NP - 1, p.i + 1); i++) for (const b of pedacos[j * NP + i].predios) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.giro), s = Math.sin(b.giro); if (Math.abs(dx * c - dz * s) < b.w / 2 + m && Math.abs(dx * s + dz * c) < b.d / 2 + m) return b; } return null;
  }
  const profundidade = (x, z) => dist2(x, z, MAPA.lago.x, MAPA.lago.z) < 40000 ? nivelAgua - altura(x, z) : -9;

  /* ---------- cores do chão e mata ---------- */
  function mata(x, z) {
    let d = suave(-.16, .3, Ruido.camadas(x / 230 + 90, z / 230 - 60, 3)) * .9 + .05; d = Math.max(d, suave(640, 740, Math.max(Math.abs(x), Math.abs(z))) * .8);
    for (const s of MAPA.lugares) { const q = s.limpo || s.r0; if (Math.abs(x - s.x) < q * 1.4 && Math.abs(z - s.z) < q * 1.4) d *= .03 + .97 * suave(q * .85, q * 1.3, dist(x, z, s.x, s.z)); }
    for (const c of MAPA.campos) if (dentroCampo(c, x, z, 3)) d = 0; const fb = foraDosBairros(x, z); if (fb < 30) d *= .03 + .97 * suave(2, 30, fb);
    return d;
  }
  const dentroCampo = (c, x, z, f = 0) => { const dx = x - c.x, dz = z - c.z, k = Math.cos(c.giro), s = Math.sin(c.giro); return Math.abs(dx * k - dz * s) < c.w / 2 + f && Math.abs(dx * s + dz * k) < c.d / 2 + f; };
  function corChao(x, z) {
    const n = Ruido.camadas(x / 52, z / 52, 3), n2 = Ruido.em(x / 11 + 50, z / 11), de = distEstrada(x, z);
    let c = n > .12 ? corMista(TINTA.capim, TINTA.capimVivo, limita((n - .12) * 2.6, 0, .9)) : corMista(TINTA.capim, TINTA.capimSeco, limita((.12 - n) * 1.9, 0, .95));
    c = corMista(c, TINTA.mata, mata(x, z) * .75);
    const terra = Ruido.camadas(x / 23 + 7, z / 23 - 3, 2); if (terra > .24) c = corMista(c, TINTA.poeira, limita((terra - .24) * 3, 0, .7));
    if (de < 4) c = corMista(TINTA.poeira, c, suave(-1, 4.5, de + n2 * 1.4));
    for (const s of MAPA.lugares) if (s.chao) { const d = dist(x, z, s.x, s.z); if (d < s.r0) c = corMista(c, s.chao, (1 - suave(s.r0 * .5, s.r0 * .95, d + n2 * 9)) * (s.forca || .6)); }
    { const fb = foraDosBairros(x, z); if (fb < 16) c = corMista(c, 0xa08258, .62 * (1 - suave(0, 16, fb + n2 * 6))); }
    for (const f of MAPA.campos) if (dentroCampo(f, x, z)) c = corMista(TINTA.terra, c, .2);
    const p = profundidade(x, z); if (p > -2.2) c = corMista(TINTA.areia, c, suave(.2, 2.2, -p)); if (p > .1) c = corMista(TINTA.areia, 0x4a5a4a, limita(p * .5, 0, .9));
    return corClara(c, 1 + n2 * .09);
  }

  /* ---------- colisores ---------- */
  function poeColisor(c) {
    const f = .95, ex = c.r !== undefined ? c.r + f : Math.abs(c.c) * c.hw + Math.abs(c.s) * c.hd + f, ez = c.r !== undefined ? c.r + f : Math.abs(c.s) * c.hw + Math.abs(c.c) * c.hd + f;
    c.i0 = limita(Math.floor((c.x - ex + MEIO) / CEL), 0, NC - 1); c.i1 = limita(Math.floor((c.x + ex + MEIO) / CEL), 0, NC - 1); c.j0 = limita(Math.floor((c.z - ez + MEIO) / CEL), 0, NC - 1); c.j1 = limita(Math.floor((c.z + ez + MEIO) / CEL), 0, NC - 1); c.selo = 0; c.posto = true;
    for (let j = c.j0; j <= c.j1; j++) for (let i = c.i0; i <= c.i1; i++) { const k = j * NC + i; (grade[k] || (grade[k] = [])).push(c); }
    return c;
  }
  function tiraColisor(c) {
    if (!c.posto) return; c.posto = false;
    for (let j = c.j0; j <= c.j1; j++) for (let i = c.i0; i <= c.i1; i++) { const l = grade[j * NC + i], k = l ? l.indexOf(c) : -1; if (k >= 0) { l[k] = l[l.length - 1]; l.pop(); } }
  }
  const VAZIO = [];
  const celula = (x, z) => { const i = Math.floor((x + MEIO) / CEL), j = Math.floor((z + MEIO) / CEL); return i < 0 || j < 0 || i >= NC || j >= NC ? VAZIO : grade[j * NC + i] || VAZIO; };

  /* empurra um corpo redondo para fora das paredes. Devolve a altura do piso debaixo dele. */
  const toque = { col: null };
  function resolve(o, r, y, h = 1.7) {
    toque.col = null;
    for (let t = 0; t < 3; t++) {
      let mexeu = false; const L = celula(o.x, o.z);
      for (let k = 0; k < L.length; k++) {
        const c = L[k]; if (c.teto || c.y1 <= y + .42 || c.y0 >= y + h || c === o.ignora) continue;
        const dx = o.x - c.x, dz = o.z - c.z;
        if (c.r !== undefined) { const R = c.r + r, d2 = dx * dx + dz * dz; if (d2 < R * R) { const d = Math.sqrt(d2) || .001; o.x = c.x + dx / d * R; o.z = c.z + dz / d * R; mexeu = true; toque.col = c; } continue; }
        const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c, px = limita(lx, -c.hw, c.hw), pz = limita(lz, -c.hd, c.hd); let ex = lx - px, ez = lz - pz; const d2 = ex * ex + ez * ez;
        if (d2 >= r * r) continue;
        let nx, nz;
        if (d2 > 1e-8) { const d = Math.sqrt(d2), f = (r - d) / d; nx = ex * f; nz = ez * f; }
        else { const fx = c.hw - Math.abs(lx), fz = c.hd - Math.abs(lz); if (fx < fz) { nx = (fx + r) * (lx < 0 ? -1 : 1); nz = 0; } else { nx = 0; nz = (fz + r) * (lz < 0 ? -1 : 1); } }
        o.x += nx * c.c + nz * c.s; o.z += -nx * c.s + nz * c.c; mexeu = true; toque.col = c;
      }
      if (!mexeu) break;
    }
    o.x = limita(o.x, -MEIO + 14, MEIO - 14); o.z = limita(o.z, -MEIO + 14, MEIO - 14);
    return piso(o.x, o.z, y);
  }
  /* do que é feito o chão: 0 mato, 1 asfalto, 2 terra, 3 trilho, 4 piso, 5 água */
  function superficie(x, z, y) {
    if (profundidade(x, z) > .12) return 5; if (y !== undefined) { const L = celula(x, z), h = altura(x, z); for (let k = 0; k < L.length; k++) { const c = L[k]; if (!c.piso || c.y1 > y + .5 || c.y1 < h + .03) continue; const dx = x - c.x, dz = z - c.z; if (c.r !== undefined ? dx * dx + dz * dz < c.r * c.r : Math.abs(dx * c.c - dz * c.s) < c.hw && Math.abs(dx * c.s + dz * c.c) < c.hd) return 4; } if (predioEm(x, z)) return 4; }
    if (distEstrada(x, z) > 2.6) return 0; const p = pedacoEm(x, z); let t = 0, md = .35; if (!p) return 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (x - p.x0 > 10 && i < 0 || p.x0 + PED - x > 10 && i > 0 || z - p.z0 > 10 && j < 0 || p.z0 + PED - z > 10 && j > 0) continue; const a = p.i + i, b = p.j + j; if (a < 0 || b < 0 || a >= NP || b >= NP) continue; for (const [v, k] of pedacos[b * NP + a].vias) { const A = v.s[k], B = v.s[k + 1], ux = B[0] - A[0], uz = B[1] - A[1], u = limita(((x - A[0]) * ux + (z - A[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1), d = dist(x, z, A[0] + ux * u, A[1] + uz * u) - v.w / 2; if (d < md && (d < 0 || !t)) { md = Math.max(d, 0); const q = v.t === 'terra' ? 2 : v.t === 'trilho' ? 3 : 1; t = t && d < 0 ? Math.min(t, q) : q; } } }
    return t;
  }
  function piso(x, z, y) {
    let p = altura(x, z); const L = celula(x, z);
    for (let k = 0; k < L.length; k++) {
      const c = L[k]; if (c.y1 > y + .45 || c.y1 <= p || c.teto) continue; const dx = x - c.x, dz = z - c.z;
      if (c.r !== undefined ? dx * dx + dz * dz < c.r * c.r : Math.abs(dx * c.c - dz * c.s) < c.hw + .05 && Math.abs(dx * c.s + dz * c.c) < c.hd + .05) p = c.y1;
    }
    return p;
  }

  /* ---------- raios ---------- */
  let selo = 1; const RAIO = { d: 0, col: null, chao: false };
  /* modo: 0 = tiro, 1 = câmera, 2 = visão */
  function raio(ox, oy, oz, dx, dy, dz, max, modo) {
    selo++; let melhor = max, achou = null, i = Math.floor((ox + MEIO) / CEL), j = Math.floor((oz + MEIO) / CEL), t = 0;
    const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1, tdx = dx ? CEL / Math.abs(dx) : 1e9, tdz = dz ? CEL / Math.abs(dz) : 1e9;
    let tx = dx ? ((dx > 0 ? (i + 1) * CEL - MEIO - ox : ox - (i * CEL - MEIO)) / Math.abs(dx)) : 1e9, tz = dz ? ((dz > 0 ? (j + 1) * CEL - MEIO - oz : oz - (j * CEL - MEIO)) / Math.abs(dz)) : 1e9;
    while (t <= melhor && i >= 0 && j >= 0 && i < NC && j < NC) {
      const L = grade[j * NC + i];
      if (L) for (let k = 0; k < L.length; k++) {
        const c = L[k]; if (c.selo === selo) continue; c.selo = selo;
        if (c.grade || c.piso || (modo === 1 && (c.r !== undefined || c.movel || c.solto || c.baixo)) || (modo === 2 && (c.movel || c.solto))) continue;
        const rx = ox - c.x, rz = oz - c.z; let a = 0, b = melhor;
        if (dy !== 0) { let p = (c.y0 - oy) / dy, q = (c.y1 - oy) / dy; if (p > q) { const w = p; p = q; q = w; } if (p > a) a = p; if (q < b) b = q; if (a > b) continue; } else if (oy < c.y0 || oy > c.y1) continue;
        if (c.r !== undefined) { const A = dx * dx + dz * dz, B = rx * dx + rz * dz, C = rx * rx + rz * rz - c.r * c.r, D = B * B - A * C; if (D < 0 || A < 1e-9) continue; const q = Math.sqrt(D), p = (-B - q) / A, u = (-B + q) / A; if (p > a) a = p; if (u < b) b = u; if (a > b || a <= 0) continue; }
        else {
          const lx = rx * c.c - rz * c.s, lz = rx * c.s + rz * c.c, ex = dx * c.c - dz * c.s, ez = dx * c.s + dz * c.c;
          if (Math.abs(ex) > 1e-9) { let p = (-c.hw - lx) / ex, q = (c.hw - lx) / ex; if (p > q) { const w = p; p = q; q = w; } if (p > a) a = p; if (q < b) b = q; if (a > b) continue; } else if (Math.abs(lx) > c.hw) continue;
          if (Math.abs(ez) > 1e-9) { let p = (-c.hd - lz) / ez, q = (c.hd - lz) / ez; if (p > q) { const w = p; p = q; q = w; } if (p > a) a = p; if (q < b) b = q; if (a > b) continue; } else if (Math.abs(lz) > c.hd) continue;
        }
        if (a < melhor && b > 0) { melhor = Math.max(a, 0); achou = c; }
      }
      if (tx < tz) { t = tx; tx += tdx; i += si; } else { t = tz; tz += tdz; j += sj; }
    }
    RAIO.d = melhor; RAIO.col = achou; RAIO.chao = false;
    if (modo !== 2) { const passo = modo === 1 ? .35 : 1.4; for (let q = passo; q < melhor; q += passo * (1 + q * .02)) if (oy + dy * q < altura(ox + dx * q, oz + dz * q) + (modo === 1 ? .2 : 0)) { RAIO.d = Math.max(0, q - passo * .5); RAIO.chao = true; RAIO.col = null; break; } }
    return RAIO;
  }
  function visao(ax, ay, az, bx, by, bz) { const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.sqrt(dx * dx + dy * dy + dz * dz); if (L < .3) return true; return !raio(ax, ay, az, dx / L, dy / L, dz / L, L - .2, 2).col; }

  /* ---------- desenho das partes de um pedaço ---------- */
  function terreno(M, p, passo, saia) {
    const n = PED / passo, cor = [], Y = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = p.x0 + i * passo, z = p.z0 + j * passo; Y.push(altura(x, z) - (saia ? .12 : 0)); cor.push(corChao(x, z)); }
    M.cresce(n * n * 6 + n * 24); const k0 = M.n;
    const pinta = (v, c, f) => { const k = v * 4; M.cor[k] = Math.min(255, ((c >> 16) & 255) * f); M.cor[k + 1] = Math.min(255, ((c >> 8) & 255) * f); M.cor[k + 2] = Math.min(255, (c & 255) * f); };
    M.extra = 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1, x0 = p.x0 + i * passo, z0 = p.z0 + j * passo, x1 = x0 + passo, z1 = z0 + passo; let v = M.n;
      const f = 1 + (acasoDe(p.id, a, 1) - .5) * .06, g = 1 + (acasoDe(p.id, a, 2) - .5) * .06;
      M.tri(x0, Y[a], z0, x0, Y[c], z1, x1, Y[b], z0, 0xffffff); pinta(v, cor[a], f); pinta(v + 1, cor[c], f); pinta(v + 2, cor[b], f);
      M.tri(x1, Y[d], z1, x1, Y[b], z0, x0, Y[c], z1, 0xffffff); pinta(v + 3, cor[d], g); pinta(v + 4, cor[b], g); pinta(v + 5, cor[c], g);
    }
    if (saia) for (let i = 0; i < n; i++) for (const [a, b, ax, az, bx, bz] of [[i + 1, i, i + 1, 0, i, 0], [n * (n + 1) + i, n * (n + 1) + i + 1, i, n, i + 1, n], [i * (n + 1), (i + 1) * (n + 1), 0, i, 0, i + 1], [(i + 1) * (n + 1) + n, i * (n + 1) + n, n, i + 1, n, i]]) { const X = q => p.x0 + q * passo, Z = q => p.z0 + q * passo; M.quad(X(ax), Y[a] - 4, Z(az), X(bx), Y[b] - 4, Z(bz), X(bx), Y[b], Z(bz), X(ax), Y[a], Z(az), cor[a], .9, 1); }
    M.extra = 0; return k0;
  }
  function vias(M, p, longe) {
    for (const [v, k] of p.vias) {
      M.extra = v.t === 'terra' || v.t === 'trilho' ? 1 : 2;
      const A = v.s[k], B = v.s[k + 1], m = v.w / 2, r = q => acasoDe(k, v.w * 10 | 0, q + v.id * 31), al = longe ? .16 : 0;
      const pt = (S, l, dy) => { const x = S[0] - S[3] * l, z = S[1] + S[2] * l; return [x, altura(x, z) + dy + al, z]; };
      const faixa = (l0, l1, dy, cor, f = 1) => { const a = pt(A, l0, dy), b = pt(A, l1, dy), c = pt(B, l1, dy), d = pt(B, l0, dy); M.quad(...a, ...b, ...c, ...d, cor, f, f); };
      if (v.t === 'trilho') {
        faixa(-1.7, 0, .05, 0x8a8076); faixa(0, 1.7, .05, 0x857b70); if (longe) continue;
        const L = dist(A[0], A[1], B[0], B[1]), n = Math.round(L / .95), g = Math.atan2(A[2], A[3]); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = mistura(A[0], B[0], t), z = mistura(A[1], B[1], t); M.empurra().mover(x, altura(x, z) + .05, z).girarY(g).caixa(0, 0, 0, 2.3, .09, .24, 0x5a4636, { sem: '' }).solta(); }
        for (const l of [-.72, .72]) { faixa(l - .05, l + .05, .24, 0x8f8a86, 1.1); for (const s of [-.05, .05]) { const a = pt(A, l + s, .12), b = pt(B, l + s, .12), c = pt(B, l + s, .24), d = pt(A, l + s, .24); if (s > 0) M.quad(...a, ...b, ...c, ...d, 0x5a4a40); else M.quad(...b, ...a, ...d, ...c, 0x5a4a40); } }
        continue;
      }
      const terra = v.t === 'terra', ponta = Math.min(k, v.s.length - 2 - k), cor = terra ? (ponta < 3 ? corMista(corChao(A[0], A[1]), 0xa8683f, ponta * .3) : 0xa8683f) : TINTA.asfalto, dy = terra ? .045 : v.t === 'rua' ? .06 + (v.sobe || 0) : .075, f0 = .95 + r(1) * .09, f1 = .95 + r(2) * .09;
      faixa(-m, 0, dy, cor, f0); faixa(0, m, dy, cor, f1); if (longe) continue;
      if (terra) { if (ponta < 3) continue; faixa(-m * .62, -m * .26, dy + .012, 0x8f5633, .96 + r(3) * .08); faixa(m * .26, m * .62, dy + .012, 0x8f5633, .96 + r(4) * .08); if (r(5) < .55) faixa(-.35, .3, dy + .01, TINTA.capimSeco, .8 + r(6) * .2); }
      else {
        const t = v.t === 'rua' ? ((k * 4 - 2) % 56 + 56) % 56 : 28, cruz = Math.min(t, 56 - t);
        if (k % 2 === 0 && cruz > 7) faixa(-.08, .08, dy + .012, TINTA.faixaAmarela, .7 + r(7) * .3);
        if (cruz > 5 && cruz < 7 && acasoDe(Math.floor((k + 7) / 14), v.id, 3) < .6) for (let q = -3; q <= 3; q++) faixa(q * 1.05 - .27, q * 1.05 + .27, dy + .013, TINTA.faixa, .62 + r(20 + q) * .3); if (v.t === 'asfalto') { faixa(-m + .3, -m + .42, dy + .012, TINTA.faixa, .7 + r(8) * .25); faixa(m - .42, m - .3, dy + .012, TINTA.faixa, .7 + r(9) * .25); }
        if (r(10) < .22) { const l = (r(11) - .5) * v.w * .7, w = .4 + r(12) * .9; faixa(l - w / 2, l + w / 2, dy + .008, 0x3a3a3e, .9 + r(13) * .2); }
      }
    }
    M.extra = 0;
  }
  function prediosPerto(p) { const l = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = p.i + i >= 0 && p.j + j >= 0 && p.i + i < NP && p.j + j < NP ? pedacos[(p.j + j) * NP + p.i + i] : null; if (q) l.push(...q.predios); } return l; }
  /* espalha árvores, arbustos e pedras; a mesma conta serve para perto e para longe */
  function semeia(p, fn) {
    const n = 9, c = PED / n, r = criaSorteio(sementeDe(p.id, 31)), perto = prediosPerto(p);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = p.x0 + (i + r()) * c, z = p.z0 + (j + r()) * c, s = r(), t = r(), g = r() * TAU, e = r(); if (Math.abs(x) > 792 || Math.abs(z) > 792) continue;
      const d = mata(x, z), de = distEstrada(x, z); if (de < 1.6 || profundidade(x, z) > -.5) continue;
      if (perto.some(b => dist2(x, z, b.x, b.z) < Math.pow(Math.max(b.w, b.d) * .62 + 2.4, 2))) continue;
      const M = MODELOS, F = M.longe, lago = dist(x, z, MAPA.lago.x, MAPA.lago.z);
      if (s < d * .82) {
        if (de < 3) continue; const eu = x < -470 && z > 10 && z < 200;
        if (eu) fn(M.eucalipto[t < .5 ? 0 : 1], x, z, g, .9 + e * .3, .2, F.alta, 0x66835a);
        else if (z < -360 && t < .34) fn(M.araucaria, x, z, g, .75 + e * .4, .32, F.alta, 0x3f6339);
        else if (lago < 250 && t < .45) fn(t < .32 ? M.coqueiro[t < .16 ? 0 : 1] : M.bananeira, x, z, g, .85 + e * .35, t < .32 ? .18 : .5, t < .32 ? F.palma : F.baixa, 0x6b8a40);
        else if (t > .955) fn(M.ipes[0], x, z, g, .9 + e * .4, .22, F.arvore, TINTA.amarelo); else if (t > .93) fn(M.ipes[1], x, z, g, .9 + e * .4, .22, F.arvore, TINTA.roxo);
        else if (t > .88) fn(M.seca[e < .5 ? 0 : 1], x, z, g, .9 + e * .4, .2, null, 0); else if (t > .82) fn(M.mangueira, x, z, g, .8 + e * .3, .42, F.arvore, 0x37592f);
        else { const k = Math.floor(t / .82 * 4) % 4; fn(M.arvores[k], x, z, g, .8 + e * .5, .22, F.arvore, [0x4f7a3a, 0x3b6236, 0x7d9a45, 0x4a6e38][k]); }
      } else if (s < d * .82 + .07 + d * .12) fn(M.arbustos[Math.floor(t * 3)], x, z, g, .7 + e * .7, 0, d > .4 ? null : F.baixa, 0x5f7f3c);
      else if (s > .975) fn(M.pedras[Math.floor(t * 3)], x, z, g, .6 + e * 1.1, t > .33 ? .45 + e * .5 : 0, null, 0);
    }
  }
  function capim(M, p) {
    const n = Math.round(2200 * Q.grama), r = criaSorteio(sementeDe(p.id, 47)), C = MODELOS.capins, casas = prediosPerto(p).filter(b => Math.abs(b.x - p.cx) < 32 + b.w && Math.abs(b.z - p.cz) < 32 + b.w);
    for (let i = 0; i < n; i++) {
      const x = p.x0 + r() * PED, z = p.z0 + r() * PED, t = r(), g = r() * TAU, e = r(); if (distEstrada(x, z) < .5 || profundidade(x, z) > -.35) continue; let fora = true;
      for (const b of casas) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.giro), s = Math.sin(b.giro); if (Math.abs(dx * c - dz * s) < b.w / 2 + .4 && Math.abs(dx * s + dz * c) < b.d / 2 + .4) { fora = false; break; } } if (!fora) continue;
      const cid = naCidade(x, z); if (acasoDe(i, p.id, 8) > (cid ? .2 : .62 + Ruido.em(x / 17 + 9, z / 17) * 1.1)) continue;
      if (t > .965) M.carimba(MODELOS.flor, x, altura(x, z), z, g, .9 + e * .5, { tinta: [0xf4ecd8, 0xf0c040, 0xc878b0, 0xe8604a][Math.floor(e * 4)] }); else M.carimba(C[Math.floor(t * 4.14) % 4], x, altura(x, z), z, g, .7 + e * .75);
    }
  }

  function desenhaObjeto(M, o, y, longe) {
    if (longe && o.longe !== true) return void M.carimba(o.longe, o.x, y, o.z, o.giro, o.esc || 1, { tinta: o.tl || o.tinta });
    if (o.md) M.carimba(o.md, o.x, y, o.z, o.giro, o.esc || 1, o);
    if (o.faz) { const c = Math.cos(o.giro), s = Math.sin(o.giro); M.empurra().mover(o.x, y, o.z).girarY(o.giro); o.faz(M, o, (lx, lz) => altura(o.x + lx * c + lz * s, o.z - lx * s + lz * c) - y); M.solta(); }
  }

  /* ---------- carregar e soltar ---------- */
  function* fazPerto(p) {
    const M = RASC, I = RASC_DENTRO; for (const m of [M, I]) { m.n = 0; m.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; m.pilha.length = 0; m.luz = 1; m.extra = 0; m.r = criaSorteio(p.id + 5); }
    const cols = [], copas = [], S = { dentro: I, portas: [], placas: [], interativos: [], moradores: [], colisor(c) { cols.push(c); }, porta(o) { this.portas.push(o); } };
    const copa = (md, x, y, z, e) => { const c = Sombras.copaDe(md); if (c) copas.push({ x, y, z, r: c.r * e, h: c.h * e }); };
    terreno(M, p, PASSO, false); vias(M, p, false); yield;
    for (const o of p.objetos) {
      if (Mundo.estado.fora[o.id] === 1) continue; const y = o.ya !== undefined ? o.ya : altura(o.x, o.z) + (o.y || 0), v0 = M.n; desenhaObjeto(M, o, y, false); if (o.md && o.longe && !o.solto) copa(o.md, o.x, y, o.z, o.esc || 1); const v1 = M.n, nc = cols.length;
      if (o.cr) cols.push({ x: o.x, z: o.z, r: o.cr, y0: y - 1, y1: y + (o.ch || 3), objeto: o.solto || o.md ? o : undefined }); else if (o.cw) cols.push({ x: o.x, z: o.z, hw: o.cw / 2, hd: o.cd / 2, c: Math.cos(o.giro), s: Math.sin(o.giro), y0: y - (o.cy === undefined ? 1 : -o.cy), y1: y + (o.ch || 1), solto: o.solto, piso: o.piso, teto: o.teto, grade: o.grade, baixo: o.baixo, objeto: o });
      if (cols.length > nc) { const c = cols[nc]; c.v0 = v0; c.v1 = v1; c.ped = p; }
      if (o.saque) S.interativos.push({ tipo: 'saque', id: o.id, x: o.x + (o.sx || 0), y: y + (o.sy || .7), z: o.z + (o.sz || 0), tabela: o.saque, nome: o.nome, nivel: o.nivel || 1, prof: o.prof || .5 });
      if (o.agua) S.interativos.push({ tipo: 'agua', id: o.id, x: o.x, y: y + .8, z: o.z, nome: o.nome, limpa: o.limpa, prof: o.cr || .9 });
      if (o.bomba || o.radio || o.fogo) S.interativos.push({ tipo: o.bomba ? 'bomba' : o.radio ? 'radio' : 'fogo', id: o.id, x: o.x, y: y + .8, z: o.z, nome: o.nome, prof: .5 });
    }
    yield;
    for (const b of p.predios) { constroiPredio(b, M, S); yield; }
    semeia(p, (md, x, z, g, e, r) => { M.carimba(md, x, altura(x, z) - .04, z, g, e); if (r) copa(md, x, altura(x, z), z, e); if (r) cols.push({ x, z, r: r * e, y0: altura(x, z) - 1, y1: altura(x, z) + 3 * e, arvore: true }); }); yield;
    for (const c of MAPA.campos) if (Math.abs(c.x - p.cx) < 110 && Math.abs(c.z - p.cz) < 110) plantacao(M, p, c);
    capim(M, p); yield; const gi = I.n ? geometriaDe(I) : null; if (gi) yield;
    const g = geometriaDe(M), ma = new THREE.Mesh(g, matMundo); ma.castShadow = ma.receiveShadow = true; ma.matrixAutoUpdate = false; cena.add(ma);
    let mi = null; if (gi) { mi = new THREE.Mesh(gi, matMundo); mi.castShadow = mi.receiveShadow = true; mi.matrixAutoUpdate = false; mi.visible = p.dist < VE_DENTRO; cena.add(mi); }
    const L = S.placas.concat(p.placas.map(q => ({ ...q, y: q.y + altura(q.x, q.z) }))); let mp = null; if (L.length) { mp = new THREE.Mesh(Placas.malha(L), matPlacas); mp.receiveShadow = true; mp.matrixAutoUpdate = false; cena.add(mp); }
    for (const c of cols) poeColisor(c);
    p.perto = { ma, mi, mp, cols, copas, portas: S.portas, interativos: S.interativos, moradores: S.moradores, tris: M.n / 3 };
    for (const d of S.portas) { const e = Mundo.estado.portas[d.id]; Object.assign(d, { hp: d.enrolar || d.ferro ? 520 : 260, hpMax: d.enrolar || d.ferro ? 520 : 260, barr: 0, quebrada: false, abre: 0 }, e || {}); if (d.quebrada) d.aberta = true; d.abre = d.aberta ? 1 : 0; d.pedaco = p; portas.set(d.id, d); colisorPorta(d); }
    portasSujas = true; if (p.longe) p.longe.visible = false; if (Mundo.aoCarregar) Mundo.aoCarregar(p);
  }
  function soltaPerto(p) {
    const q = p.perto; if (!q) return; if (Mundo.aoSoltar) Mundo.aoSoltar(p);
    cena.remove(q.ma); q.ma.geometry.dispose(); if (q.mi) { cena.remove(q.mi); q.mi.geometry.dispose(); } if (q.mp) { cena.remove(q.mp); q.mp.geometry.dispose(); }
    for (const c of q.cols) tiraColisor(c); for (const d of q.portas) { if (d.col) tiraColisor(d.col); portas.delete(d.id); } portasSujas = true; p.perto = null; if (p.longe) p.longe.visible = true;
  }
  function plantacao(M, p, c) {
    const k = Math.cos(c.giro), s = Math.sin(c.giro), n1 = Math.floor(c.w / 1.7), n2 = Math.floor(c.d / 1.05);
    for (let i = 0; i < n1; i++) for (let j = 0; j < n2; j++) { const a = acasoDe(i, j, c.sem), lx = -c.w / 2 + (i + .5) * 1.7 + (a - .5) * .3, lz = -c.d / 2 + (j + .5) * 1.05, x = c.x + lx * k + lz * s, z = c.z - lx * s + lz * k; if (x < p.x0 || x >= p.x0 + PED || z < p.z0 || z >= p.z0 + PED || a < .06 || distEstrada(x, z) < 1) continue; M.carimba(MODELOS.milho[a < .5 ? 0 : 1], x, altura(x, z), z, a * 40, .85 + a * .35); }
  }
  function fazLonge(p) {
    const M = RASC; M.n = 0; M.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; M.pilha.length = 0; M.luz = 1; M.extra = 0; M.r = criaSorteio(p.id + 5);
    terreno(M, p, 8, true); vias(M, p, true);
    for (const o of p.objetos) if (o.longe && Mundo.estado.fora[o.id] !== 1) desenhaObjeto(M, o, o.ya !== undefined ? o.ya : altura(o.x, o.z) + (o.y || 0), true);
    for (const b of p.predios) {
      M.empurra().mover(b.x, b.y, b.z).girarY(b.giro).caixa(0, -.5, 0, b.w, b.h + .5 + (b.telhado === 'laje' && !b.andares ? .5 : 0), b.d, b.fora, { ao: .8, c: { py: 0x9a958a } });
      if (b.andares) fazAndares(M, b, true); if (b.telhado !== 'laje') { const vira = b.d > b.w, w = (vira ? b.d : b.w) / 2 + .5, d = (vira ? b.w : b.d) / 2 + .5, y = topoDe(b) - .1, h = y + b.alt; M.empurra(); if (vira) M.girarY(Math.PI / 2); M.quad(-w, y, d, w, y, d, w, h, 0, -w, h, 0, b.telha, .95); M.quad(w, y, -d, -w, y, -d, -w, h, 0, w, h, 0, b.telha, .95); M.tri(w, y, d, w, y, -d, w, h, 0, b.fora); M.tri(-w, y, -d, -w, y, d, -w, h, 0, b.fora); M.solta(); } M.solta();
    }
    semeia(p, (md, x, z, g, e, r, lg, cor) => { if (lg) M.carimba(lg, x, altura(x, z), z, g, e, { tinta: cor }); });
    for (const c of MAPA.campos) if (dentroCampo(c, p.cx, p.cz, 60)) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = p.x0 + (i + .5) * 8, z = p.z0 + (j + .5) * 8; if (dentroCampo(c, x, z, 2)) M.caixa(x, altura(x, z), z, 8, 1.7, 8, 0x9a9a4a, { ao: .55 }); }
    p.longe = new THREE.Mesh(geometriaDe(M), matMundo); p.longe.matrixAutoUpdate = false; p.longe.visible = !p.perto; cena.add(p.longe);
  }

  /* a versão de longe é refeita depois que um objeto sai do lugar de vez */
  function apagaLonge(p) { if (!p.longe) return; cena.remove(p.longe); p.longe.geometry.dispose(); p.longe = null; }

  let gerador = null, alvoG = null;
  function atualiza(px, pz, tudo) {
    const R = Q.perto * PED, L = Q.longe * PED; let melhor = null, md = 1e9, ml = null, mld = 1e9;
    for (const p of pedacos) {
      const dx = Math.max(Math.abs(px - p.cx) - PED / 2, 0), dz = Math.max(Math.abs(pz - p.cz) - PED / 2, 0), d = Math.sqrt(dx * dx + dz * dz); p.dist = d;
      if (p.perto) { if (d > R + 26) soltaPerto(p); else if (p.perto.mi) p.perto.mi.visible = d < VE_DENTRO; } else if (d < R && p !== alvoG && d < md) { md = d; melhor = p; }
      if (!p.longe) { if (d < L && d < mld) { mld = d; ml = p; } } else { p.longe.visible = !p.perto && d < L + 40; if (d > L + 260) { cena.remove(p.longe); p.longe.geometry.dispose(); p.longe = null; } }
    }
    if (tudo) {   // na abertura e ao se teletransportar: carrega o necessário de uma vez
      if (gerador) { while (!gerador.next().done); gerador = alvoG = null; }
      const fila = pedacos.filter(p => !p.perto && p.dist < (tudo === 'tudo' ? R : 40)); for (const p of fila) for (const _ of fazPerto(p)); return;
    }
    const t0 = performance.now(), lim = md < 14 ? 14 : 3.2;
    if (!gerador && melhor) { gerador = fazPerto(melhor); alvoG = melhor; }
    if (gerador) { do { if (gerador.next().done) { gerador = alvoG = null; break; } } while (performance.now() - t0 < lim); } else if (ml) { do { fazLonge(ml); ml = null; for (const p of pedacos) if (!p.longe && p.dist < L && (!ml || p.dist < ml.dist)) ml = p; } while (ml && performance.now() - t0 < 2.5); }
  }
  const faltaLonge = () => pedacos.filter(p => !p.longe && p.dist !== undefined && p.dist < Q.longe * PED);
  function soltaTudo() { gerador = alvoG = null; for (const p of pedacos) soltaPerto(p); }
  function recarrega() { gerador = alvoG = null; for (const p of pedacos) { soltaPerto(p); if (p.longe) { cena.remove(p.longe); p.longe.geometry.dispose(); p.longe = null; } } }

  /* ---------- portas ---------- */
  function colisorPorta(d) {
    if (d.col) { tiraColisor(d.col); d.col = null; } if ((d.aberta || d.quebrada) && !(d.barr > 0)) return;
    d.col = poeColisor({ x: d.x, z: d.z, hw: d.w / 2, hd: .09, c: Math.cos(d.giro), s: Math.sin(d.giro), y0: d.y, y1: d.y + d.h, alvo: d });
  }
  const gravaPorta = d => { Mundo.estado.portas[d.id] = { hp: Math.round(d.hp), barr: d.barr, quebrada: d.quebrada, aberta: d.aberta }; };
  function abrePorta(d, abrir, px, pz) { if (d.quebrada || d.barr > 0) return false; d.aberta = abrir; if (px !== undefined) d.lado = (px - d.x) * Math.sin(d.giro) + (pz - d.z) * Math.cos(d.giro) > 0 ? -1 : 1; colisorPorta(d); gravaPorta(d); portasSujas = true; return true; }
  function reforcaPorta(d) { if (d.barr >= 3) return false; d.barr++; if (!d.quebrada) d.aberta = false; if (d.quebrada && d.barr === 1) { d.hp = 0; } d.hp += 240; d.hpMax = Math.max(d.hpMax, d.hp); colisorPorta(d); gravaPorta(d); portasSujas = true; return true; }
  function danoPorta(d, v) { d.hp -= v; d.treme = 1; portasSujas = true; const n = Math.ceil(Math.max(0, d.hp - (d.quebrada ? 0 : 260)) / 240); if (d.barr > n) { d.barr = Math.max(0, n); } if (d.hp <= 0) { d.barr = 0; d.quebrada = true; d.aberta = true; colisorPorta(d); gravaPorta(d); return true; } gravaPorta(d); return false; }
  const mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), corT = new THREE.Color();
  function desenhaPortas(dt) {
    if (!portasSujas) return; let mexendo = false, n = 0, nr = 0, nt = 0; const cap = folhas.instanceMatrix.count;
    for (const d of portas.values()) {
      const al = d.aberta ? 1 : 0; if (Math.abs(d.abre - al) > .002) { d.abre = amortece(d.abre, al, 9, dt); mexendo = true; } else d.abre = al; if (d.treme > 0) { d.treme = Math.max(0, d.treme - dt * 5); mexendo = true; }
      const c = Math.cos(d.giro), s = Math.sin(d.giro), tr = d.treme > 0 ? Math.sin(d.treme * 40) * .025 * d.treme : 0;
      if (d.enrolar) { if (nr < 60 && !d.quebrada) { const h = mistura(d.h, .22, d.abre); mA.makeRotationY(d.giro).setPosition(d.x + s * tr, d.y + d.h - h, d.z + c * tr); mB.makeScale(d.w, h, 1); mA.multiply(mB); folhasRolo.setMatrixAt(nr++, mA); } }
      else { const duas = d.w > 1.5, w = duas ? d.w / 2 : d.w; for (let k = 0; k < (duas ? 2 : 1); k++) { if (n >= cap) break; const l = k ? 1 : -1, a = d.giro + (k ? Math.PI : 0) + (d.quebrada ? 0 : d.abre * 1.75 * (d.lado || 1) * (k ? -1 : 1)), hx = d.x + c * l * d.w / 2 + s * tr, hz = d.z - s * l * d.w / 2 + c * tr; if (d.quebrada) { mA.makeRotationY(a + .4).setPosition(hx + s * .9, d.y + .1, hz + c * .9); mB.makeRotationX(-1.52); mA.multiply(mB); } else mA.makeRotationY(a).setPosition(hx, d.y, hz); mB.makeScale(w, d.h, 1); mA.multiply(mB); folhas.setMatrixAt(n, mA); folhas.setColorAt(n, corT.setHex(d.ferro ? 0x7f8a8c : d.cor)); n++; } }
      for (let k = 0; k < d.barr; k++) for (let i = 0; i < 2; i++) { if (nt >= 180) break; mA.makeRotationY(d.giro).setPosition(d.x + s * (.12 + tr), d.y + .42 + k * .62 + i * .3, d.z + c * (.12 + tr)); mB.makeRotationZ((acasoDe(k, i, 3) - .5) * .24); mA.multiply(mB); mB.makeScale(d.w + .36, 1, 1); mA.multiply(mB); tabuasPorta.setMatrixAt(nt++, mA); }
    }
    folhas.count = n; folhasRolo.count = nr; tabuasPorta.count = nt; for (const f of [folhas, folhasRolo, tabuasPorta]) f.instanceMatrix.needsUpdate = true; if (folhas.instanceColor) folhas.instanceColor.needsUpdate = true; portasSujas = mexendo;
  }

  /* ---------- água ---------- */
  function fazAgua() {
    const L = MAPA.lago, N = 48, m = []; for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, q = t => { const x = L.x + Math.cos(t), z = L.z + Math.sin(t), r = raioLago(x, z) + 12; return [L.x + Math.cos(t) * r, 0, L.z + Math.sin(t) * r]; }; m.push(L.x, 0, L.z, ...q(b), ...q(a)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m), 3)); g.computeBoundingSphere();
    const uni = { uMolhado: U.uMolhado }; for (const k of ['uTempo', 'uCeuTopo', 'uCeuHor', 'uSolCor', 'uSolDir', 'uNevoa']) uni[k] = U[k];
    matAgua = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vP; uniform float uTempo; uniform vec2 uNevoa;` + GLSL_CEU + `
        void main(){ vec3 v = vP - cameraPosition; float dm = length(v); v /= dm; vec2 p = vP.xz; float t = uTempo;
          vec3 n = normalize(vec3(sin(p.x*0.9+t*1.1)*0.05 + sin(p.y*2.3-t*1.7+p.x)*0.035, 1.0, cos(p.y*0.8-t*0.9)*0.05 + sin(p.x*2.1+t*1.5-p.y*0.7)*0.035)); vec3 r = reflect(v, n); r.y = abs(r.y);
          float f = 0.12 + 0.88 * pow(1.0 - max(dot(-v, n), 0.0), 3.0); vec3 c = mix((uCeuTopo * 0.22 + uCeuHor * 0.12) * vec3(0.55, 0.95, 0.85), corDoCeu(r), f * 0.85); c += uSolCor * pow(max(dot(r, uSolDir), 0.0), 140.0) * 2.2;
          float fn = 1.0 - exp(-pow(dm * uNevoa.x, uNevoa.y)); c = mix(c, corDoCeu(vec3(v.x, max(v.y, 0.0) * 0.35, v.z)), clamp(fn, 0.0, 1.0)); gl_FragColor = vec4(c, mix(0.86, 1.0, f));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    aguaMalha = new THREE.Mesh(g, matAgua); aguaMalha.position.y = nivelAgua; cena.add(aguaMalha);
  }

  function monta(c) {
    cena = c; matMundo = criaMaterial(); matPlacas = criaMaterial({ map: Placas.desenha(), transparent: true, alphaTest: .35, comTextura: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    MAPA.vias.forEach((v, i) => v.id = i); preparaVias(); preparaRelevo(); MAPA.povoa(Mundo); fazAgua();
    const fg = modela(m => { m.caixa(.5, 0, 0, 1, 1, .055, 0xffffff, { base: true }); for (const s of [-1, 1]) { for (const [y, h] of [[.08, .36], [.54, .38]]) m.caixa(.5, y, s * .031, .66, h, .012, 0xd8d8d8, { base: true }); m.caixa(.9, .47, s * .05, .07, .02, .05, 0xb8a870, { base: true }); } }), rg = modela(m => { for (let i = 0; i < 9; i++) m.caixa(0, i / 9, (i % 2) * .015, 1, 1 / 9, .05, i === 0 ? 0x6a7274 : 0x9aa2a4, { base: true, ao: .78 }); }), tg = modela(m => { m.caixa(0, 0, 0, 1, .19, .05, 0xb08850, { base: true }); for (const x of [-.44, .44]) m.caixa(x, .07, .03, .03, .04, .01, 0x3a3a3c, { base: true }); });
    folhas = new THREE.InstancedMesh(geometriaDe(fg), criaMaterial(), 240); folhasRolo = new THREE.InstancedMesh(geometriaDe(rg), criaMaterial(), 60); tabuasPorta = new THREE.InstancedMesh(geometriaDe(tg), criaMaterial(), 180); folhas.setColorAt(0, corT.setHex(0xffffff));
    for (const f of [folhas, folhasRolo, tabuasPorta]) { f.castShadow = f.receiveShadow = true; f.frustumCulled = false; f.count = 0; cena.add(f); }
  }

  /* o prédio em que um ponto está, ou null */
  function predioEm(x, z) {
    const p = pedacoEm(x, z); if (!p) return null;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = pedacos[(p.j + j) * NP + p.i + i]; if (!q || !q.perto || p.i + i < 0 || p.i + i >= NP) continue; for (const b of q.predios) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.giro), s = Math.sin(b.giro); if (Math.abs(dx * c - dz * s) < b.w / 2 && Math.abs(dx * s + dz * c) < b.d / 2) return b; } }
    return null;
  }

  return {
    LADO, MEIO, PED, NP, pedacos, portas, grade, CEL, NC, estado: { portas: {}, fora: {} }, superficie, apagaLonge, monta, atualiza, recarrega, soltaTudo, faltaLonge, fazLonge, altura, alturaVelha, aplaina, amplia, naCidade, foraDosBairros, predioNo, distEstrada, profundidade, mata, corChao, resolve, toque, piso, raio, visao, poeColisor, tiraColisor, celula, pedacoEm, predioEm, abrePorta, reforcaPorta, danoPorta, colisorPorta, desenhaPortas, dentroCampo, raioLago,
    get nivelAgua() { return nivelAgua; }, get material() { return matMundo; }, sujaPortas() { portasSujas = true; }, aoCarregar: null, aoSoltar: null, get tris() { let t = 0; for (const p of pedacos) if (p.perto) t += p.perto.tris; return t; },
  };
})();
