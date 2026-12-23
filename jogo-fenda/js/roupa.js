'use strict';
// Corpo vestido: tronco, braços, pernas, sapatos, capas, saias e itens das costas.
// S = esqueleto montado, L = aparência resolvida, K = medidas do corpo.

const LW = 2.7; // grossura do contorno

// Membro de dois segmentos com contorno único e sombra de um lado.
function membro(c, A, B, C, g, T, extra = 0, parcial = 1) {
  const r0 = g[0] + extra, r1 = g[1] + extra, r2 = mist(g[1], g[2], parcial) + extra;
  const X = parcial < 1 ? [mist(B[0], C[0], parcial), mist(B[1], C[1], parcial)] : C;
  c.lineJoin = 'round'; c.strokeStyle = T.t; c.lineWidth = LW * 2;
  capsula(c, A[0], A[1], r0, B[0], B[1], r1); c.stroke();
  if (parcial > 0) { capsula(c, B[0], B[1], r1, X[0], X[1], r2); c.stroke(); }
  c.fillStyle = T.b;
  capsula(c, A[0], A[1], r0, B[0], B[1], r1); c.fill();
  if (parcial > 0) { capsula(c, B[0], B[1], r1, X[0], X[1], r2); c.fill(); }
  c.fillStyle = T.s;
  faixaSombra(c, A, B, r0, r1); if (parcial > 0) faixaSombra(c, B, X, r1, r2);
}
function faixaSombra(c, A, B, ra, rb) {
  let nx = -(B[1] - A[1]), ny = B[0] - A[0]; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
  if (nx * -.55 + ny * .83 < 0) { nx = -nx; ny = -ny; }
  c.beginPath(); c.moveTo(A[0] + nx * ra, A[1] + ny * ra); c.lineTo(B[0] + nx * rb, B[1] + ny * rb);
  c.lineTo(B[0] + nx * rb * .25, B[1] + ny * rb * .25);
  c.quadraticCurveTo((A[0] + B[0]) / 2 + nx * ra * .05, (A[1] + B[1]) / 2 + ny * ra * .05, A[0] + nx * ra * .3, A[1] + ny * ra * .3);
  c.closePath(); c.fill();
}
const entre = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];

// ---------- mãos ----------
function desenhaMao(c, M, E, r, T, aberta) {
  const g = Math.atan2(M[1] - E[1], M[0] - E[0]);
  c.save(); c.translate(M[0], M[1]); c.rotate(g);
  if (aberta) {
    c.lineCap = 'round';
    for (const p of [[T.t, r * .62 + LW * 1.7], [T.b, r * .62]]) {
      c.strokeStyle = p[0]; c.lineWidth = p[1]; c.beginPath();
      for (const a of [-.55, -.2, .14, .46]) { c.moveTo(r * .5, Math.sin(a) * r * .9); c.lineTo(r * 1.9 * Math.cos(a * .8), Math.sin(a * 1.1) * r * 1.8); }
      c.moveTo(r * .1, -r * .5); c.lineTo(r * .75, -r * 1.35); c.stroke();
      if (p[0] === T.t) { elipse(c, r * .25, 0, r * 1.02 + LW * .8, r * .95 + LW * .8); c.fillStyle = T.t; c.fill(); }
    }
    elipse(c, r * .25, 0, r * 1.02, r * .95); c.fillStyle = T.b; c.fill();
  } else {
    caixa(c, -r * .55, -r * .95, r * 1.85, r * 1.9, r * .72); pinta(c, T.b, T.t, LW * 1.8);
    c.fillStyle = T.s; caixa(c, -r * .4, r * .2, r * 1.5, r * .62, r * .3); c.fill();
    c.strokeStyle = T.t; c.lineWidth = 1.3; c.beginPath();
    for (const y of [-.42, .04, .48]) { c.moveTo(r * .62, y * r); c.lineTo(r * 1.22, y * r); }
    c.stroke();
    elipse(c, r * .3, -r * .35, r * .55, r * .32, .5); c.fillStyle = T.b; c.fill(); c.strokeStyle = T.t; c.lineWidth = 1.2; c.stroke();
  }
  c.restore();
}

// ---------- braço inteiro ----------
function desenhaBraco(c, S, L, K, lado, aberta, escuro) {
  const A = S['S' + lado], B = S['E' + lado], C = S['M' + lado], R = L.roupa, g = K.gb;
  const esc = h => escuro ? tons(mescla(h, '#1b1040', .2)) : tons(h);
  const pele = esc(L.pele), m = lado === 'N' && R.mangaN || lado === 'F' && R.mangaF || R.manga || 'longa', cm = esc(R.corManga || R.cor);
  const esp = L.bracoEspecial && lado === (L.bracoEspecial.lado || 'N') ? L.bracoEspecial : null;
  if (esp) { BRACOS[esp.t](c, A, B, C, g, esp.c, K, S); return; }
  membro(c, A, B, C, g, pele);
  if (L.tatuagem) { const k = L.tatuagem; c.strokeStyle = k; c.lineWidth = 2.6; c.lineCap = 'round'; for (const [P, Q, r] of [[A, B, g[0]], [B, C, g[1]]]) for (const u of [.3, .55, .8]) { const p = entre(P, Q, u), n = Math.atan2(Q[1] - P[1], Q[0] - P[0]) + Math.PI / 2, d = r * .72; c.beginPath(); c.moveTo(p[0] - Math.cos(n) * d, p[1] - Math.sin(n) * d); c.quadraticCurveTo(p[0] + Math.cos(n - 1.2) * 6, p[1] + Math.sin(n - 1.2) * 6, p[0] + Math.cos(n) * d, p[1] + Math.sin(n) * d); c.stroke(); } }
  // luvas e faixas (antes da manga, para a manga cobrir)
  const lv = R.luva, cl = esc(R.corLuva || '#ece2cf');
  let mao = pele;
  if (lv === 'luva' || lv === 'manopla' || lv === 'luvaCurta') mao = cl;
  if (lv === 'faixa') { membro(c, entre(B, C, .25), entre(B, C, .6), C, [g[1] + .8, g[1] + .5, g[2] + .8], cl); c.strokeStyle = cl.s; c.lineWidth = 1.5; for (const u of [.4, .56, .72, .88]) { const p = entre(B, C, u), a = Math.atan2(C[1] - B[1], C[0] - B[0]) + 1.25; c.beginPath(); c.moveTo(p[0] - Math.cos(a) * g[1], p[1] - Math.sin(a) * g[1]); c.lineTo(p[0] + Math.cos(a) * g[1], p[1] + Math.sin(a) * g[1]); c.stroke(); } mao = cl; }
  // mangas
  if (m === 'curta') membro(c, A, entre(A, B, .75), entre(A, B, .8), [g[0], g[0] * .95, g[0] * .95], cm, 2.6);
  else if (m === 'dobrada') { membro(c, A, B, entre(B, C, .12), [g[0], g[1], g[1]], cm, 2.4); }
  else if (m === 'longa' || m === 'justa') { membro(c, A, B, entre(B, C, .92), g, cm, m === 'justa' ? .6 : 2.2); }
  else if (m === 'larga') {
    // manga de quimono: tecido no braço e um pano pendurado no antebraço
    const u = entre(B, C, .86), h = 19 + g[0] * 1.2, r1 = g[1] + 4;
    const pano = () => { c.beginPath(); c.moveTo(B[0] - r1 * .8, B[1] - r1 * .5); c.lineTo(u[0], u[1] - g[2] - 4); c.lineTo(u[0] + 4, u[1] + h * .82); c.quadraticCurveTo(mist(B[0], u[0], .5), mist(B[1], u[1], .5) + h * 1.15, B[0] - r1 * .9, B[1] + h * .55); c.closePath(); };
    c.lineJoin = 'round'; c.strokeStyle = cm.t; c.lineWidth = LW * 2; capsula(c, A[0], A[1], g[0] + 2.5, B[0], B[1], r1); c.stroke(); pano(); c.stroke();
    c.fillStyle = cm.b; capsula(c, A[0], A[1], g[0] + 2.5, B[0], B[1], r1); c.fill(); pano(); c.fill();
    c.fillStyle = cm.s; faixaSombra(c, A, B, g[0] + 2.5, r1);
    c.save(); pano(); c.clip(); c.beginPath(); c.moveTo(B[0] - 20, B[1] + 2); c.quadraticCurveTo(mist(B[0], u[0], .5), mist(B[1], u[1], .5) + 10, u[0] + 2, u[1] + 8); c.lineTo(u[0] + 12, u[1] + 60); c.lineTo(B[0] - 30, B[1] + 60); c.closePath(); c.fill();
    if (R.corPunho) { c.strokeStyle = R.corPunho; c.lineWidth = 9; c.beginPath(); c.moveTo(u[0], u[1] - g[2] - 8); c.lineTo(u[0] + 4, u[1] + h); c.stroke(); }
    c.restore();
  } else if (m === 'armadura') {
    membro(c, A, B, entre(B, C, .3), g, cm, .8);
    const am = esc(R.corArma || '#8b93a6'); membro(c, entre(B, C, -.12), entre(B, C, .5), entre(B, C, .98), [g[1], g[1], g[2]], am, 3.6);
    const p = entre(B, C, .1); bola(c, p[0], p[1], g[1] * .62); pinta(c, am.l, am.t, 2.4);
  }
  if (R.corPunho && (m === 'longa' || m === 'curta' || m === 'dobrada')) { const p = m === 'longa' ? entre(B, C, .88) : m === 'curta' ? entre(A, B, .74) : entre(B, C, .06), q = m === 'curta' ? [A, B] : [B, C], a = Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]) + Math.PI / 2, r = (m === 'longa' ? g[2] : m === 'curta' ? g[0] : g[1]) + 2; c.lineCap = 'butt'; linha(c, p[0] - Math.cos(a) * r, p[1] - Math.sin(a) * r, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, R.corPunho, 5.5); }
  if (lv === 'bracelete') { const p = entre(B, C, .74), a = Math.atan2(C[1] - B[1], C[0] - B[0]) + Math.PI / 2, r = g[2] + 2; c.lineCap = 'butt'; linha(c, p[0] - Math.cos(a) * r, p[1] - Math.sin(a) * r, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, cl.t, 11); linha(c, p[0] - Math.cos(a) * r, p[1] - Math.sin(a) * r, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, cl.b, 7); }
  if (lv === 'manopla') membro(c, entre(B, C, .2), entre(B, C, .6), entre(B, C, .98), [g[1], g[1], g[2] + 1], cl, 4);
  else if (lv === 'luva') membro(c, entre(B, C, .55), entre(B, C, .75), entre(B, C, .98), [g[2] + 2, g[2] + 1, g[2]], cl, 1.6);
  desenhaMao(c, C, B, K.mao * (lv === 'manopla' ? 1.35 : 1), mao, aberta);
  // ombreira
  if (R.ombro && (lado === 'N' || R.ombro.dois)) OMBROS[R.ombro.t](c, A, g[0], esc(R.ombro.c), R.ombro);
}

// Braços que não são de gente
const BRACOS = {
  pedra(c, A, B, C, g, k, K) {
    const T = tons(k[0]);
    membro(c, A, B, C, [g[0] * 1.35, g[1] * 1.7, g[2] * 2], T, 2);
    c.save(); c.translate(C[0], C[1]); c.rotate(Math.atan2(C[1] - B[1], C[0] - B[0]));
    poligono(c, [[-16, -22], [8, -25], [26, -17], [31, 0], [27, 17], [8, 25], [-16, 21]]); pinta(c, T.b, T.t, LW * 2);
    poligono(c, [[-16, 21], [8, 25], [27, 17], [31, 0], [16, 8], [-10, 9]]); c.fillStyle = T.s; c.fill();
    poligono(c, [[-14, -20], [8, -23], [23, -16], [10, -9], [-12, -8]]); c.fillStyle = T.l; c.fill();
    c.strokeStyle = T.t; c.lineWidth = 2; c.beginPath(); c.moveTo(14, -20); c.lineTo(12, 22); c.moveTo(13, -7); c.lineTo(30, -6); c.moveTo(12, 7); c.lineTo(29, 7); c.stroke();
    c.restore();
    c.strokeStyle = k[1]; c.lineWidth = 2.6; c.beginPath(); const m = entre(A, B, .5), n = entre(B, C, .45); c.moveTo(m[0] - 6, m[1] - 5); c.lineTo(m[0] + 3, m[1] + 1); c.lineTo(m[0], m[1] + 9); c.moveTo(n[0] - 7, n[1] - 6); c.lineTo(n[0] + 1, n[1]); c.lineTo(n[0] + 9, n[1] - 3); c.stroke();
  },
  pinca(c, A, B, C, g, k, K, S) {
    const T = tons(k[0]), ab = S.garraAberta == null ? .32 : S.garraAberta;
    membro(c, A, B, C, [g[0] * 1.15, g[1] * 1.35, g[2] * 1.5], T, 2);
    c.save(); c.translate(C[0], C[1]); c.rotate(Math.atan2(C[1] - B[1], C[0] - B[0]));
    for (const s of [1, -1]) { // dedo de baixo e de cima
      c.save(); c.rotate(s * ab * (s > 0 ? .55 : 1));
      c.beginPath(); c.moveTo(-10, 0); c.bezierCurveTo(-6, s * 34, 30, s * 44, 66, s * 8); c.bezierCurveTo(48, s * 14, 36, s * 12, 30, s * 5); c.lineTo(24, s * 9); c.lineTo(17, s * 3); c.lineTo(8, 0); c.closePath();
      pinta(c, T.b, T.t, LW * 2);
      c.beginPath(); c.moveTo(-6, s * 8); c.bezierCurveTo(0, s * 26, 28, s * 36, 54, s * 14); c.bezierCurveTo(30, s * 24, 10, s * 20, -6, s * 8); c.fillStyle = s > 0 ? T.s : T.l; c.fill();
      c.restore();
    }
    bola(c, -2, 0, 15); pinta(c, T.b, T.t, LW * 1.8); bola(c, -4, -4, 5); c.fillStyle = T.l; c.fill();
    c.fillStyle = k[1]; for (const [x, y] of [[2, 6], [-7, 7], [6, -3]]) { bola(c, x, y, 2); c.fill(); }
    c.restore();
  },
  coral(c, A, B, C, g, k) {
    const T = tons(k[0]);
    membro(c, A, B, C, [g[0] * 1.1, g[1] * 1.35, g[2] * 1.5], T, 1.5);
    const a = Math.atan2(C[1] - B[1], C[0] - B[0]); c.lineCap = 'round';
    for (const [w, cor] of [[11, T.t], [6.4, T.b]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); for (const [d, l] of [[-.55, 24], [-.1, 34], [.4, 26]]) { c.moveTo(C[0], C[1]); const x = C[0] + Math.cos(a + d) * l, y = C[1] + Math.sin(a + d) * l; c.lineTo(x, y); c.moveTo(mist(C[0], x, .55), mist(C[1], y, .55)); c.lineTo(mist(C[0], x, .55) + Math.cos(a + d - 1) * 12, mist(C[1], y, .55) + Math.sin(a + d - 1) * 12); } for (const u of [.25, .6]) { const p = entre(B, C, u); c.moveTo(p[0], p[1]); c.lineTo(p[0] + Math.cos(a - 1.7) * 19, p[1] + Math.sin(a - 1.7) * 19); } c.stroke(); }
    c.fillStyle = T.l; for (const u of [.1, .45, .8]) { const p = entre(B, C, u); bola(c, p[0], p[1] - 2, 2.2); c.fill(); }
  },
  exo(c, A, B, C, g, k, K) {
    const T = tons(k[0]), D = tons(k[1]);
    membro(c, A, B, C, [g[0], g[1], g[2]], tons('#3a3644'), 1);
    capsula(c, A[0], A[1], g[0] + 7, ...entre(A, B, .72), g[1] + 6); pinta(c, T.b, T.t, LW * 2);
    capsula(c, ...entre(B, C, .12), g[1] + 7, C[0], C[1], g[2] + 9); pinta(c, T.b, T.t, LW * 2); c.fillStyle = T.s; faixaSombra(c, entre(B, C, .12), C, g[1] + 7, g[2] + 9);
    c.save(); c.translate(C[0], C[1]); c.rotate(Math.atan2(C[1] - B[1], C[0] - B[0])); caixa(c, -4, -20, 32, 40, 8); pinta(c, D.b, D.t, LW * 2); c.fillStyle = D.s; caixa(c, -2, 4, 28, 14, 5); c.fill(); c.strokeStyle = D.t; c.lineWidth = 2; c.beginPath(); for (const y of [-8, 2, 11]) { c.moveTo(13, y); c.lineTo(27, y); } c.stroke(); c.restore();
    bola(c, B[0], B[1], 8); pinta(c, D.b, D.t, 2.6);
  },
  brasa(c, A, B, C, g, k, K) {
    const P = tons(k[0]);
    membro(c, A, B, C, g, tons(k[3]));
    membro(c, entre(A, B, .72), B, C, [g[1] * 1.02, g[1] * 1.12, g[2] * 1.35], P);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = k[1]; c.lineWidth = 2.4; c.lineCap = 'round';
    for (const u of [.15, .45, .75]) { const p = entre(B, C, u), q = entre(B, C, u + .2); c.beginPath(); c.moveTo(p[0] - 5, p[1] - 5); c.lineTo(p[0] + 3, p[1] + 1); c.lineTo(q[0], q[1] + 4); c.stroke(); }
    c.restore();
    desenhaMao(c, C, B, K.mao * 1.3, tons(k[2] || k[0]), 0);
  }
};

const OMBROS = {
  placa(c, A, r, T, o) { c.beginPath(); c.moveTo(A[0] - r - 9, A[1] + 7); c.quadraticCurveTo(A[0] - r - 6, A[1] - r - 9, A[0] + 3, A[1] - r - 7); c.quadraticCurveTo(A[0] + r + 9, A[1] - r - 3, A[0] + r + 7, A[1] + 9); c.quadraticCurveTo(A[0], A[1] - 1, A[0] - r - 9, A[1] + 7); c.closePath(); pinta(c, T.b, T.t, LW * 1.9); c.strokeStyle = T.l; c.lineWidth = 2; c.beginPath(); c.moveTo(A[0] - r - 1, A[1] - 4); c.quadraticCurveTo(A[0] - 2, A[1] - r - 5, A[0] + r, A[1] - 3); c.stroke(); },
  epaulete(c, A, r, T) { elipse(c, A[0], A[1] - r + 1, r + 6, 6); pinta(c, T.b, T.t, LW * 1.8); c.strokeStyle = T.t; c.lineCap = 'round'; for (let i = -3; i < 4; i++) { linha(c, A[0] + i * 4.4, A[1] - r + 4, A[0] + i * 5, A[1] - r + 15, T.t, 5); } for (let i = -3; i < 4; i++) linha(c, A[0] + i * 4.4, A[1] - r + 4, A[0] + i * 5, A[1] - r + 15, T.b, 2.8); },
  pelo(c, A, r, T) { c.beginPath(); pontas(c, [A[0] - r - 10, A[1] + 3, A[0] - r - 18, A[1] - 9, A[0] - r - 2, A[1] - r - 5, A[0] - 5, A[1] - r - 20, A[0] + 4, A[1] - r - 7, A[0] + r + 9, A[1] - r - 10, A[0] + r + 8, A[1] + 2, A[0] + r + 7, A[1] + 18, A[0] + 5, A[1] + 8, A[0] - 4, A[1] + 21, A[0] - 9, A[1] + 9, A[0] - r - 13, A[1] + 17], .08, .5); pinta(c, T.b, T.t, LW * 1.8); },
  concha(c, A, r, T) { c.beginPath(); c.arc(A[0], A[1] + 2, r + 12, Math.PI * .95, TAU * 1.02); c.closePath(); pinta(c, T.b, T.t, LW * 1.9); c.strokeStyle = T.s; c.lineWidth = 2.6; for (const a of [-2.6, -2.1, -1.57, -1, -.5]) linha(c, A[0], A[1] + 1, A[0] + Math.cos(a) * (r + 10), A[1] + 2 + Math.sin(a) * (r + 10), T.s, 2.6); for (const a of [-2.4, -1.57, -.7]) { c.beginPath(); const x = A[0] + Math.cos(a) * (r + 12), y = A[1] + 2 + Math.sin(a) * (r + 12); c.moveTo(x - 4, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.lineTo(x + 4, y); c.closePath(); pinta(c, T.b, T.t, 2.4); } },
  engrenagem(c, A, r, T) { desenhaEngrenagem(c, A[0], A[1] - 2, r + 4, 8, T.b, .2); },
  vidro(c, A, r, T, o) { const k = o.cores; for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 5; c.beginPath(); c.moveTo(A[0], A[1] + 5); c.lineTo(A[0] + Math.cos(a) * (r + 15), A[1] + 5 + Math.sin(a) * (r + 15)); c.lineTo(A[0] + Math.cos(a + Math.PI / 5) * (r + 15), A[1] + 5 + Math.sin(a + Math.PI / 5) * (r + 15)); c.closePath(); pinta(c, k[i % k.length], '#2a2036', 2.6); } }
};

// ---------- tronco ----------
function caminhoTronco(c, S, extra = 0) {
  const p = [], us = [-.01, .06, .17, .34, .5, .64, .84, 1.06];
  for (const u of us) p.push(S.T(u, -1 - extra / 20));
  for (let i = us.length - 1; i >= 0; i--) p.push(S.T(us[i], 1 + extra / 20));
  curvaFechada(c, p);
}
const _q = (c, S, L) => { c.beginPath(); L.forEach((p, i) => { const q = S.T(p[0], p[1]); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); };
// linha no espaço do tronco
function risco(c, S, L, cor, lw) { _q(c, S, L); c.strokeStyle = cor; c.lineWidth = lw; c.stroke(); }
function placa(c, S, L, cor, tr, lw = LW) { _q(c, S, L); c.closePath(); if (tr) { c.strokeStyle = tr; c.lineWidth = lw; c.stroke(); } c.fillStyle = cor; c.fill(); }

const TRONCOS = {
  gi(c, S, R, T, P) {
    placa(c, S, [[-.02, -.35], [-.02, .7], [.46, .3]], R.interno ? R.interno : P.b);
    if (!R.interno) risco(c, S, [[.2, .1], [.32, .22]], P.s, 1.6);
    const g = R.gola || luz(R.cor);
    risco(c, S, [[-.03, .8], [.2, .72], [.5, .1], [.74, -.5]], T.t, 10); risco(c, S, [[-.03, .8], [.2, .72], [.5, .1], [.74, -.5]], g, 6.4);
    risco(c, S, [[-.03, -.5], [.16, -.18], [.48, .32], [.76, .85]], T.t, 10); risco(c, S, [[-.03, -.5], [.16, -.18], [.48, .32], [.76, .85]], g, 6.4);
  },
  jaqueta(c, S, R, T, P) {
    const i = tons(R.interno || '#f4efe6');
    placa(c, S, [[-.02, -.1], [-.02, .75], [.3, .72], [.7, .62], [1.05, .66], [1.05, -.02], [.6, .0], [.2, .02]], i.b);
    placa(c, S, [[.1, .5], [.2, .74], [.7, .62], [1.05, .66], [1.05, .36], [.5, .34]], i.s);
    risco(c, S, [[-.01, -.12], [.2, .0], [.6, -.02], [1.05, -.04]], T.t, 3.4); risco(c, S, [[-.01, .78], [.2, .73], [.7, .62], [1.05, .66]], T.t, 3.4);
    placa(c, S, [[-.03, -.5], [-.04, -.05], [.22, .06], [.12, -.35]], R.gola || T.l, T.t); placa(c, S, [[-.03, .6], [.0, .98], [.18, .98], [.24, .7]], R.gola || T.l, T.t);
  },
  casaco(c, S, R, T, P) { TRONCOS.jaqueta(c, S, R, T, P); c.fillStyle = R.detalhe || '#e6b84a'; for (const u of [.36, .5, .64]) { for (const v of [-.14, .84]) { const p = S.T(u, v); bola(c, p[0], p[1], 2.5); c.fill(); } } },
  tunica(c, S, R, T, P) {
    placa(c, S, [[-.02, .02], [-.02, .66], [1.06, .7], [1.06, .06]], R.detalhe || T.l, T.t, 2.2);
    risco(c, S, [[-.03, -.7], [.03, .2], [-.01, .9]], T.t, 9); risco(c, S, [[-.03, -.7], [.03, .2], [-.01, .9]], R.gola || R.detalhe || T.l, 5.6);
  },
  colete(c, S, R, T, P) {
    const i = tons(R.interno || P.b); placa(c, S, [[-.02, -.3], [-.02, .86], [.24, .8], [.62, .5], [1.05, .52], [1.05, .2], [.6, .2], [.22, -.05]], i.b);
    if (!R.interno) { risco(c, S, [[.3, .0], [.36, .4], [.3, .74]], P.s, 1.8); risco(c, S, [[.5, .3], [.9, .34]], P.s, 1.8); }
    risco(c, S, [[-.01, -.32], [.22, -.05], [.6, .2], [1.05, .2]], T.t, 3.2); risco(c, S, [[-.01, .88], [.24, .8], [.62, .5], [1.05, .52]], T.t, 3.2);
    if (R.detalhe) { risco(c, S, [[.42, -.5], [.44, -.1]], R.detalhe, 3); risco(c, S, [[.58, -.5], [.6, -.1]], R.detalhe, 3); }
  },
  camiseta(c, S, R, T, P) { placa(c, S, [[-.02, -.3], [-.02, .7], [.08, .3]], P.b, T.t, 2); if (R.detalhe) { risco(c, S, [[.42, -1], [.44, 0], [.42, 1.02]], R.detalhe, 9); } },
  listrada(c, S, R, T, P) { placa(c, S, [[-.02, -.5], [-.02, .9], [.09, .4], [.08, 0]], P.b, T.t, 2); for (const u of [.2, .34, .48, .62, .76, .9]) risco(c, S, [[u, -1], [u + .03, .1], [u, 1.03]], R.detalhe || '#1d2233', 6.4); },
  regata(c, S, R, T, P) { placa(c, S, [[-.05, -.8], [.15, -1.1], [.3, -1.1], [.12, -.6], [-.02, -.5]], P.b); placa(c, S, [[-.05, -.5], [-.05, .9], [.17, .62], [.16, .02]], P.b, T.t, 2); placa(c, S, [[-.05, .9], [.04, 1.1], [.26, 1.12], [.12, .8]], P.b); if (R.detalhe) risco(c, S, [[.4, -1], [.42, 0], [.4, 1.02]], R.detalhe, 8); },
  nu(c, S, R, T, P) { // peito aberto: peitoral e abdômen
    c.lineCap = 'round'; risco(c, S, [[.33, -.62], [.37, -.1], [.3, .24]], P.s, 2.8); risco(c, S, [[.3, .3], [.37, .6], [.32, .9]], P.s, 2.8); risco(c, S, [[.14, .27], [.3, .27]], P.s, 2.2); risco(c, S, [[.42, .3], [.92, .34]], P.s, 2.4);
    for (const u of [.54, .67, .8]) { risco(c, S, [[u, -.08], [u + .02, .24]], P.s, 2); risco(c, S, [[u + .02, .4], [u, .68]], P.s, 2); }
    if (R.detalhe) { risco(c, S, [[.08, -.9], [.5, .1], [.98, .95]], traco(R.detalhe), 11); risco(c, S, [[.08, -.9], [.5, .1], [.98, .95]], R.detalhe, 7); }
  },
  armadura(c, S, R, T, P) {
    const k = tons(R.detalhe || luz(R.cor));
    placa(c, S, [[.02, -.8], [-.01, .8], [.2, 1.08], [.46, 1.06], [.56, .5], [.56, -.2], [.44, -1.02], [.18, -1.05]], T.b, T.t, 3); placa(c, S, [[.18, -1.05], [.44, -1.02], [.56, -.2], [.5, -.1], [.3, -.55], [.1, -.7]], T.s);
    risco(c, S, [[.02, .32], [.55, .34]], T.t, 2.4); risco(c, S, [[.1, .6], [.26, .88]], T.l, 3); risco(c, S, [[-.02, -.7], [.04, .3], [-.02, .95]], k.b, 5);
    for (const u of [.66, .78, .9]) { risco(c, S, [[u, -1.02], [u + .05, .3], [u, 1.02]], T.t, 2.6); risco(c, S, [[u - .05, .0], [u - .03, .7]], T.l, 1.8); }
  },
  traje(c, S, R, T, P) { // uniforme de herói
    const d = R.detalhe || T.l;
    placa(c, S, [[.0, -.95], [.12, -1.1], [.5, -1.1], [.8, -1.1], [1.06, -.5], [.6, -.35], [.24, -.3]], d); placa(c, S, [[.1, 1.1], [.5, 1.1], [.9, 1.1], [1.06, .8], [.62, .74], [.24, .84]], d);
    risco(c, S, [[.02, -.9], [.24, -.3], [.6, -.35], [1.06, -.5]], T.t, 2); risco(c, S, [[.1, 1.05], [.24, .84], [.62, .74], [1.06, .8]], T.t, 2);
    risco(c, S, [[-.03, -.6], [.03, .3], [-.02, 1]], T.t, 8); risco(c, S, [[-.03, -.6], [.03, .3], [-.02, 1]], R.gola || d, 5);
  },
  terno(c, S, R, T, P) {
    const i = R.interno || '#f7f2ea'; placa(c, S, [[-.02, -.2], [-.02, .8], [.5, .36]], i, T.t, 2); placa(c, S, [[.0, .22], [.02, .44], [.4, .4], [.46, .33], [.4, .24]], R.detalhe || '#b8293d', T.t, 1.6);
    placa(c, S, [[-.03, -.55], [-.03, -.08], [.52, .33], [.24, -.42]], T.l, T.t, 2.2); placa(c, S, [[-.03, .72], [.06, 1], [.3, .84], [.52, .35]], T.l, T.t, 2.2);
    risco(c, S, [[.52, .34], [1.05, .3]], T.t, 2.2); c.fillStyle = R.botao || '#e6b84a'; for (const u of [.62, .76]) { const p = S.T(u, .42); bola(c, p[0], p[1], 2.4); c.fill(); }
  },
  moletom(c, S, R, T, P) { const d = R.detalhe || T.l; risco(c, S, [[-.02, -.8], [.1, .2], [-.01, .95]], T.t, 12); risco(c, S, [[-.02, -.8], [.1, .2], [-.01, .95]], T.l, 8.4); placa(c, S, [[.62, -.3], [.62, .7], [.9, .86], [.9, -.48]], T.s, T.t, 2); risco(c, S, [[.12, .14], [.3, .12]], '#fff', 2.2); risco(c, S, [[.12, .4], [.28, .42]], '#fff', 2.2); if (R.detalhe) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) { const p = S.T(.38 + i * .07, .1 + j * .2); c.fillStyle = d; c.fillRect(p[0] - 3, p[1] - 3, 5.6, 5.6); } },
  avental(c, S, R, T, P) { const d = tons(R.detalhe || '#fbf6ea'); placa(c, S, [[.16, -.35], [.16, .82], [.5, 1.02], [1.08, 1.04], [1.08, -.7], [.5, -.6]], d.b, d.t, 2.4); placa(c, S, [[.5, -.6], [1.08, -.7], [1.08, -.1], [.6, -.1]], d.s); risco(c, S, [[-.01, -.5], [.17, -.3]], d.t, 5); risco(c, S, [[-.01, .9], [.17, .8]], d.t, 5); placa(c, S, [[.62, .1], [.62, .7], [.82, .72], [.82, .08]], d.b, d.s, 2); },
  vestido(c, S, R, T, P) { if (R.decote !== 0) placa(c, S, [[-.02, -.35], [-.02, .8], [.16, .58], [.18, .2], [.12, -.1]], P.b, T.t, 2); if (R.detalhe) { risco(c, S, [[.52, -1], [.55, .2], [.5, 1.02]], R.detalhe, 6); risco(c, S, [[.18, .28], [.52, .3]], R.detalhe, 2.4); } },
  poncho(c, S, R, T, P) { },
  mergulho(c, S, R, T, P) { const d = tons(R.detalhe || '#b98838'); for (const u of [.42, .6, .78]) risco(c, S, [[u, -1], [u + .05, .2], [u, 1.03]], T.s, 3.4); placa(c, S, [[.0, -.9], [-.02, .95], [.2, 1.0], [.28, .3], [.2, -.95]], d.b, d.t, 3); for (const v of [-.6, -.1, .4, .8]) { const p = S.T(.17, v); bola(c, p[0], p[1], 2.6); c.fillStyle = d.l; c.fill(); } risco(c, S, [[.28, -.4], [.95, -.55]], d.t, 7); risco(c, S, [[.28, -.4], [.95, -.55]], '#7a4a28', 4); },
  corset(c, S, R, T, P) { const i = tons(R.interno || P.b); placa(c, S, [[-.03, -.9], [-.03, .95], [.24, 1.04], [.22, .3], [.22, -1.02]], i.b); if (R.interno) risco(c, S, [[.0, -.5], [.05, .3], [.0, .9]], i.s, 2); risco(c, S, [[.23, -1.02], [.22, .3], [.25, 1.04]], T.t, 3); const d = R.detalhe || T.l; risco(c, S, [[.3, .3], [1, .34]], d, 2.4); for (const u of [.38, .5, .62, .74]) risco(c, S, [[u, .14], [u + .04, .5]], d, 2.2); }
};

function desenhaTronco(c, S, L, K) {
  const R = L.roupa, T = tons(R.tronco === 'nu' ? L.pele : R.cor), P = L.P;
  caminhoTronco(c, S, R.folga || 0); c.lineJoin = 'round'; pinta(c, T.b, T.t, LW * 2);
  c.save(); caminhoTronco(c, S, R.folga || 0); c.clip();
  c.fillStyle = T.s; _q(c, S, [[-.05, -1.3], [.1, -.5], [.4, -.62], [.7, -.42], [1.1, -.35], [1.1, -1.5]]); c.closePath(); c.fill();
  if (TRONCOS[R.tronco]) TRONCOS[R.tronco](c, S, R, T, P);
  if (L.tatuagem && R.tronco !== 'nu') { }
  if (L.tatuagem && (R.tronco === 'nu' || R.tronco === 'colete')) { risco(c, S, [[.1, .5], [.22, .84], [.36, .5], [.24, .38], [.2, .6]], L.tatuagem, 3); risco(c, S, [[.5, -.3], [.62, .1], [.76, -.2], [.9, .2]], L.tatuagem, 3); }
  // sombra do queixo
  c.fillStyle = 'rgba(20,8,40,.22)'; _q(c, S, [[-.05, -.6], [.05, .1], [.1, .7], [-.05, 1.1]]); c.closePath(); c.fill();
  c.restore();
  if (R.emblema) EMBLEMAS[R.emblema.t] && (() => { const p = S.T(R.emblema.u || .32, R.emblema.v == null ? .32 : R.emblema.v); c.save(); c.translate(p[0], p[1]); c.rotate(S.w); EMBLEMAS[R.emblema.t](c, R.emblema.c, R.emblema.r || 9); c.restore(); })();
}

const EMBLEMAS = {
  circulo: (c, k, r) => { bola(c, 0, 0, r); pinta(c, k, traco(k), 2); },
  anel: (c, k, r) => { bola(c, 0, 0, r); c.strokeStyle = k; c.lineWidth = 3; c.stroke(); bola(c, r * .7, -r * .7, 2.6); c.fillStyle = '#fff'; c.fill(); },
  estrela: (c, k, r) => { estrela(c, 0, 0, r, r * .42, 5, -Math.PI / 2); pinta(c, k, traco(k), 2); },
  espiral: (c, k, r) => { c.strokeStyle = k; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .5, q = r * i / 26; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); },
  triangulo: (c, k, r) => { poligono(c, [[0, -r], [r, r * .8], [-r, r * .8]]); c.strokeStyle = k; c.lineWidth = 3; c.stroke(); },
  raio: (c, k, r) => { poligono(c, [[r * .3, -r], [-r * .6, r * .1], [-r * .05, r * .1], [-r * .3, r], [r * .6, -r * .2], [r * .08, -r * .2]]); pinta(c, k, traco(k), 2); },
  dobra: (c, k, r) => { poligono(c, [[-r, -r], [r, -r], [0, 0]]); c.fillStyle = k; c.fill(); poligono(c, [[-r, r], [r, r], [0, 0]]); c.fillStyle = sombra(k); c.fill(); },
  play: (c, k, r) => { poligono(c, [[r * .9, -r], [-r * .1, 0], [r * .9, r]]); c.fillStyle = k; c.fill(); poligono(c, [[-r * .1, -r], [-r * 1.1, 0], [-r * .1, r]]); c.fill(); },
  carta: (c, k, r) => { caixa(c, -r, -r * .7, r * 2, r * 1.4, 2); pinta(c, k, traco(k), 1.8); c.beginPath(); c.moveTo(-r, -r * .7); c.lineTo(0, r * .15); c.lineTo(r, -r * .7); c.stroke(); },
  losangos: (c, k, r) => { for (const [x, q] of [[-r, '#ff4d8d'], [0, '#ffd23a'], [r, '#37d0ff']]) { poligono(c, [[x, -r * .8], [x + r * .5, 0], [x, r * .8], [x - r * .5, 0]]); pinta(c, q, '#2a2036', 1.6); } },
  gota: (c, k, r) => { c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 1.1, r * .4, 0, r); c.quadraticCurveTo(-r * 1.1, r * .4, 0, -r); pinta(c, k, traco(k), 2); },
  chama: (c, k, r) => { c.beginPath(); pontas(c, [-r * .7, r * .6, -r * .8, -r * .5, -r * .2, 0, r * .1, -r * 1.3, r * .4, 0, r * .9, -r * .4, r * .7, r * .6, 0, r], .1, .4); pinta(c, k, traco(k), 1.8); },
  colar: (c, k, r) => { c.strokeStyle = traco(k); c.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = .25 + i * .33; bola(c, Math.cos(a) * r * 2 - 1, Math.sin(a) * r * 1.5 - r, 4.2); pinta(c, k, traco(k), 2.2); } },
  mapa: (c, k, r) => { caixa(c, -r, -r, r * 2, r * 2, 2); pinta(c, k, traco(k), 1.8); linha(c, -r, r * .2, r, -r * .4, '#c2452f', 1.8); }
};

// ---------- cinto ----------
function desenhaCinto(c, S, L, t) {
  const R = L.roupa, o = R.cinto; if (!o) return;
  const T = tons(o.c), u = o.u || .8;
  c.lineCap = 'butt';
  if (o.t === 'faixa' || o.t === 'corda') {
    const lw = o.t === 'corda' ? 8 : 12;
    risco(c, S, [[u, -1.12], [u + .06, .1], [u, 1.12]], T.t, lw + LW * 2); risco(c, S, [[u, -1.1], [u + .06, .1], [u, 1.1]], T.b, lw);
    if (o.t === 'corda') { for (let i = -4; i < 5; i++) { const p = S.T(u + .03, i * .24); linha(c, p[0] - 3, p[1] - 4, p[0] + 2, p[1] + 4, T.s, 1.8); } }
    const p = S.T(u + .06, .35), s = Math.sin(t * .07) * 3;
    for (const [dx, l] of [[-6, 34], [7, 28]]) { c.beginPath(); c.moveTo(p[0] - 4, p[1]); c.quadraticCurveTo(p[0] + dx - 7, p[1] + l * .5, p[0] + dx * 1.6 - 7 - s, p[1] + l); c.lineTo(p[0] + dx * 1.6 + 4 - s, p[1] + l + 2); c.quadraticCurveTo(p[0] + dx + 5, p[1] + l * .5, p[0] + 5, p[1]); c.closePath(); pinta(c, T.b, T.t, LW * 1.5); }
    bola(c, p[0], p[1], o.t === 'corda' ? 6 : 7); pinta(c, T.b, T.t, LW * 1.5);
  } else {
    risco(c, S, [[u + .06, -1.1], [u + .1, .1], [u + .06, 1.1]], T.t, 9 + LW * 2); risco(c, S, [[u + .06, -1.08], [u + .1, .1], [u + .06, 1.08]], T.b, 9);
    const p = S.T(u + .1, .35), f = o.fivela || '#e6b84a'; c.save(); c.translate(p[0], p[1]); c.rotate(S.t); caixa(c, -7, -6.5, 14, 13, 3); pinta(c, f, traco(f), LW * 1.3); caixa(c, -3, -2.6, 6, 5.2, 1); c.fillStyle = T.b; c.fill(); c.restore();
    if (o.bolsas) for (const v of [-.75, .85]) { const q = S.T(u + .12, v); caixa(c, q[0] - 7, q[1] - 3, 14, 15, 3); pinta(c, T.b, T.t, LW * 1.5); caixa(c, q[0] - 7, q[1] - 3, 14, 6, 3); c.fillStyle = T.l; c.fill(); }
  }
}

// ---------- pernas ----------
function desenhaPerna(c, S, L, K, lado, escuro) {
  const A = S['Q' + lado], B = S['K' + lado], C = S['A' + lado], R = L.roupa, g = K.gp, ang = lado === 'N' ? S.pn : S.pf;
  const esc = h => escuro ? tons(mescla(h, '#1b1040', .24)) : tons(h);
  const pele = esc(L.pele), T = esc(R.corCalca || '#2f3548'), tipo = R.calca || 'calca';
  const nua = tipo === 'short' || tipo === 'bermuda' || tipo === 'saia' || tipo === 'nenhuma';
  if (nua) membro(c, A, B, C, g, R.meia ? esc(R.meia) : pele);
  desenhaPe(c, C, B, ang, R, K, esc, pele);
  if (tipo === 'calca' || tipo === 'justa') membro(c, A, B, C, g, T, tipo === 'justa' ? .4 : 2.2);
  else if (tipo === 'short') membro(c, A, entre(A, B, .5), entre(A, B, .52), [g[0], g[0] * .96, g[0] * .96], T, 2.6);
  else if (tipo === 'bermuda') membro(c, A, entre(A, B, .8), entre(A, B, .86), [g[0], g[1] + 3, g[1] + 3], T, 3);
  else if (tipo === 'bufante') {
    const m = entre(B, C, .55); c.beginPath(); capsula(c, A[0], A[1], g[0] + 4, B[0], B[1], g[1] + 7.5); c.strokeStyle = T.t; c.lineWidth = LW * 2; c.stroke();
    membro(c, A, B, m, [g[0] + 4, g[1] + 7.5, g[2] + 3.5], T); const cn = esc(R.corCanela || '#e8dcc4'); membro(c, entre(B, C, .52), entre(B, C, .8), C, [g[2] + 1.5, g[2] + 1, g[2] + .4], cn);
    c.strokeStyle = cn.s; c.lineWidth = 1.5; for (const u of [.64, .76, .88]) { const p = entre(B, C, u); linha(c, p[0] - g[2] - 1, p[1] + 2, p[0] + g[2] + 1, p[1] - 2, cn.s, 1.5); }
  } else if (tipo === 'larga') { // hakama
    const d = Math.atan2(C[1] - B[1], C[0] - B[0]), nx = -Math.sin(d), ny = Math.cos(d), w = g[2] + 14;
    c.beginPath(); c.moveTo(A[0] - g[0] - 3, A[1] - 4); c.quadraticCurveTo(B[0] + nx * (g[1] + 6), B[1] + ny * (g[1] + 6), C[0] + nx * w, C[1] + ny * w - 1); c.quadraticCurveTo(C[0], C[1] + 6, C[0] - nx * w, C[1] - ny * w - 1); c.quadraticCurveTo(B[0] - nx * (g[1] + 6), B[1] - ny * (g[1] + 6), A[0] + g[0] + 3, A[1] - 4); c.closePath();
    pinta(c, T.b, T.t, LW * 2); c.save(); c.clip(); c.fillStyle = T.s; c.beginPath(); c.moveTo(A[0] - g[0] - 8, A[1]); c.lineTo(A[0] - 3, A[1] + 6); c.lineTo(B[0] - 2, B[1]); c.lineTo(C[0] + nx * w * .1, C[1] + 8); c.lineTo(C[0] + nx * w * 1.4, C[1] + 8); c.closePath(); c.fill(); c.strokeStyle = T.t; c.lineWidth = 1.6; c.beginPath(); c.moveTo(A[0] + 4, A[1] + 10); c.quadraticCurveTo(B[0] + 5, B[1], C[0] - nx * w * .4, C[1]); c.stroke();
    if (R.barra) { c.strokeStyle = R.barra; c.lineWidth = 6; c.beginPath(); c.moveTo(C[0] + nx * w, C[1] + ny * w - 5); c.quadraticCurveTo(C[0], C[1] + 2, C[0] - nx * w, C[1] - ny * w - 5); c.stroke(); } c.restore();
  } else if (tipo === 'armadura') {
    membro(c, A, B, C, g, esc('#35313f'), 1.5); membro(c, entre(A, B, .1), entre(A, B, .5), entre(A, B, .78), [g[0], g[0] * .9, g[1] + 1], T, 3.6); membro(c, entre(B, C, .1), entre(B, C, .5), entre(B, C, .95), [g[1] + 1, g[1], g[2] + 1], T, 3.8); bola(c, B[0] + 2, B[1], g[1] + 2.4); pinta(c, T.l, T.t, LW * 1.5);
  } else if (tipo === 'mergulho') { membro(c, A, B, C, g, T, 4); c.strokeStyle = T.s; for (const u of [.3, .65]) { const p = entre(A, B, u), q = entre(B, C, u); linha(c, p[0] - g[0], p[1] + 2, p[0] + g[0], p[1] - 2, T.s, 3); linha(c, q[0] - g[1], q[1] + 2, q[0] + g[1], q[1] - 2, T.s, 3); } }
  if (R.listraCalca && !nua) { const n = 1; c.strokeStyle = R.listraCalca; c.lineWidth = 3.4; c.beginPath(); c.moveTo(A[0] + 2, A[1]); c.quadraticCurveTo(B[0] + n * 3, B[1], C[0] + 1, C[1]); c.stroke(); }
  if (R.joelheira) { bola(c, B[0] + 3, B[1], g[1] + 1.6); pinta(c, R.joelheira, traco(R.joelheira), LW * 1.5); }
  // cano da bota por cima da calça
  const cano = { bota: .5, botao: .85, armadura: .4 }[R.pe];
  if (cano && tipo !== 'larga') { const F = esc(R.corPe || '#3a2b2b'); membro(c, entre(B, C, 1 - cano), entre(B, C, 1 - cano / 2), C, [mist(g[2], g[1], cano) + 3.4, mist(g[2], g[1], cano * .5) + 2.6, g[2] + 2], F); if (R.debrum) { const p = entre(B, C, 1 - cano), a = Math.atan2(C[1] - B[1], C[0] - B[0]) + Math.PI / 2, r = mist(g[2], g[1], cano) + 4; linha(c, p[0] - Math.cos(a) * r, p[1] - Math.sin(a) * r, p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, esc(R.debrum).b, 5.5); } }
}

function desenhaPe(c, A, J, ang, R, K, esc, pele) {
  const tipo = R.pe || 'bota', F = esc(R.corPe || '#3a2b2b'), k = K.pe * (K.esc > 1 ? 1.15 : 1) * (K.gp[2] / 8.5 * .35 + .65);
  c.save(); c.translate(A[0], A[1]); c.rotate(ang); c.scale(k, k);
  const pe = () => { c.beginPath(); c.moveTo(-8.5, -5); c.lineTo(7.5, -6); c.bezierCurveTo(11, -1, 22, 0, 27, 5.5); c.quadraticCurveTo(29, 10, 24, 10); c.lineTo(-9, 10); c.quadraticCurveTo(-13, 9, -11, 3); c.closePath(); };
  if (tipo === 'sandalia' || tipo === 'descalco') {
    pe(); pinta(c, pele.b, pele.t, LW * 1.9); c.strokeStyle = pele.s; c.lineWidth = 1.4; c.beginPath(); c.moveTo(21, 6); c.lineTo(23, 9); c.moveTo(17, 5); c.lineTo(18.5, 9); c.stroke();
    if (tipo === 'sandalia') { caixa(c, -13, 8, 42, 5, 2); pinta(c, F.b, F.t, LW * 1.2); c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -3); c.quadraticCurveTo(8, -2, 16, 7); c.moveTo(7, -4); c.quadraticCurveTo(9, 3, 3, 9); c.strokeStyle = F.t; c.lineWidth = 6; c.stroke(); c.strokeStyle = F.b; c.lineWidth = 3.4; c.stroke(); }
  } else if (tipo === 'tenis') {
    pe(); pinta(c, F.b, F.t, LW * 1.9); const s = R.corSola || '#ffffff'; c.beginPath(); c.moveTo(-12, 5); c.quadraticCurveTo(8, 7, 28, 6); c.quadraticCurveTo(31, 12, 25, 12); c.lineTo(-10, 12); c.quadraticCurveTo(-14, 10, -12, 5); c.closePath(); pinta(c, s, F.t, LW); c.strokeStyle = s; c.lineWidth = 2.2; c.beginPath(); c.moveTo(6, -2); c.lineTo(11, 3); c.moveTo(10, -1); c.lineTo(15, 4); c.stroke(); if (R.detalhePe) { c.strokeStyle = R.detalhePe; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(0, 4, 6, 1); c.stroke(); }
  } else if (tipo === 'sapato') { pe(); pinta(c, F.b, F.t, LW * 1.9); caixa(c, -12, 8, 14, 5, 1); c.fillStyle = F.t; c.fill(); c.fillStyle = F.l; elipse(c, 19, 3.6, 5, 1.8, .3); c.fill(); }
  else if (tipo === 'armadura') { pe(); pinta(c, F.b, F.t, LW * 2); c.strokeStyle = F.t; c.lineWidth = 2; for (const x of [4, 11, 18]) { c.beginPath(); c.moveTo(x, -4 + (x - 4) * .4); c.quadraticCurveTo(x + 4, 3, x + 2, 10); c.stroke(); } }
  else if (tipo === 'chumbo') { c.beginPath(); c.moveTo(-12, -8); c.lineTo(10, -8); c.quadraticCurveTo(30, -6, 34, 4); c.lineTo(34, 12); c.lineTo(-15, 12); c.closePath(); pinta(c, F.b, F.t, LW * 2); caixa(c, -16, 7, 52, 6.5, 2); c.fillStyle = F.s; c.fill(); }
  else { pe(); pinta(c, F.b, F.t, LW * 1.9); caixa(c, -12, 7.4, 40, 5, 2); c.fillStyle = F.t; c.fill(); }
  c.restore();
}

// ---------- panos de baixo (saia, abas do casaco, túnica) ----------
function desenhaSaia(c, S, L, K, sim, frente) {
  const o = L.roupa.saia; if (!o) return;
  const T = tons(o.c), leg = K.coxa + K.canela, l = leg * o.l, H = S.H;
  const frt = S.KN[0] > S.KF[0] ? 'N' : 'F', tras = frt === 'N' ? 'F' : 'N';
  const pt = (q, u) => { const A = S['Q' + q], B = S['K' + q], C = S['A' + q]; const m = K.coxa / leg; return u < m ? entre(A, B, u / m) : entre(B, C, (u - m) / (1 - m)); };
  const F = pt(frt, o.l), B = pt(tras, o.l), sw = sim ? sim.saia : 0, ab = 7 + l * (o.rodada || .12);
  const w0 = S.T(.8, -1.1), w1 = S.T(.8, 1.1);
  const joelho = o.l > .5 && !o.aberta ? Math.max(S.KN[0], S.KF[0]) - ab * .35 : H[0];
  const f = [Math.max(F[0], H[0], joelho) + ab + sw * .4, mist(F[1], H[1] + l, .5)], b = [Math.min(B[0], H[0]) - ab + sw, mist(B[1], H[1] + l, .5)];
  if (o.aberta) { // abas de casaco: duas partes, mostra as pernas
    const parte = (p0, p1, x, y, dx) => { c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(mist(p0[0], x, .4), mist(p0[1], y, .55), x, y); c.quadraticCurveTo(x + dx * .5, y + 7, x + dx, y - 3); c.quadraticCurveTo(mist(p1[0], x + dx, .5) + dx * .1, mist(p1[1], y, .5), p1[0], p1[1]); c.closePath(); pinta(c, T.b, T.t, LW * 2); };
    if (!frente) { const m = S.T(.82, .1); parte(w0, m, b[0] - 5, b[1], 30); c.save(); c.clip(); c.fillStyle = T.s; c.beginPath(); c.moveTo(m[0] + 10, m[1]); c.quadraticCurveTo(b[0] + 26, mist(m[1], b[1], .5), b[0] + 10, b[1] + 12); c.lineTo(b[0] + 60, b[1] + 12); c.closePath(); c.fill(); if (o.barra) { c.strokeStyle = o.barra; c.lineWidth = 6; c.beginPath(); c.moveTo(b[0] - 9, b[1] - 3); c.quadraticCurveTo(b[0] + 8, b[1] + 6, b[0] + 30, b[1] - 5); c.stroke(); } c.restore(); }
    else { const m = S.T(.82, .62); parte(m, w1, f[0] - 15, f[1] - l * .06, 15); }
    return;
  }
  c.beginPath(); c.moveTo(w0[0], w0[1]); c.quadraticCurveTo(mist(w0[0], b[0], .45) - 3, mist(w0[1], b[1], .5), b[0], b[1]);
  const n = 5; for (let i = 1; i <= n; i++) { const u = i / n, x = mist(b[0], f[0], u), y = mist(b[1], f[1], u) + 5, X = mist(b[0], f[0], u - .5 / n); c.quadraticCurveTo(X, y + 6, x, y - (i === n ? 5 : 0)); }
  c.quadraticCurveTo(mist(w1[0], f[0], .55) + 3, mist(w1[1], f[1], .5), w1[0], w1[1]); c.closePath(); pinta(c, T.b, T.t, LW * 2);
  c.save(); c.clip(); c.fillStyle = T.s; c.beginPath(); c.moveTo(w0[0] - 4, w0[1]); c.lineTo(mist(w0[0], w1[0], .35), w0[1]); c.quadraticCurveTo(mist(b[0], f[0], .3), mist(w0[1], b[1], .6), mist(b[0], f[0], .32), b[1] + 14); c.lineTo(b[0] - 20, b[1] + 14); c.closePath(); c.fill();
  c.strokeStyle = T.s; c.lineWidth = 2.4; for (const u of [.52, .74]) { c.beginPath(); c.moveTo(mist(w0[0], w1[0], u), w0[1] + 8); c.quadraticCurveTo(mist(b[0], f[0], u), mist(w0[1], b[1], .5), mist(b[0], f[0], u), b[1] + 8); c.stroke(); }
  if (o.barra) { c.strokeStyle = o.barra; c.lineWidth = 7; c.beginPath(); c.moveTo(b[0] - 3, b[1] - 3); c.quadraticCurveTo(mist(b[0], f[0], .5), Math.max(b[1], f[1]) + 6, f[0] + 3, f[1] - 3); c.stroke(); }
  c.restore();
}

// ---------- capa, lenço, cabelo comprido (panos com física) ----------
function fitaDe(c, p, w0, w1, conv) { // fita a partir de um Fio; conv leva do mundo para o corpo
  const E = [], D = [], n = p.length;
  for (let i = 0; i < n; i++) { const a = conv(p[Math.max(0, i - 1)]), b = conv(p[Math.min(n - 1, i + 1)]), m = conv(p[i]); let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1, w = mist(w0, w1, i / (n - 1)) / 2; E.push([m[0] - dy / d * w, m[1] + dx / d * w]); D.push([m[0] + dy / d * w, m[1] - dx / d * w]); }
  c.moveTo(E[0][0], E[0][1]);
  for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(E[i][0], E[i][1], (E[i][0] + E[i + 1][0]) / 2, (E[i][1] + E[i + 1][1]) / 2);
  const f = conv(p[n - 1]); c.lineTo(E[n - 1][0], E[n - 1][1]); if (w1 < 5) c.lineTo(f[0], f[1]); c.lineTo(D[n - 1][0], D[n - 1][1]);
  for (let i = n - 2; i > 0; i--) c.quadraticCurveTo(D[i][0], D[i][1], (D[i][0] + D[i - 1][0]) / 2, (D[i][1] + D[i - 1][1]) / 2);
  c.lineTo(D[0][0], D[0][1]); c.closePath();
}
function desenhaCapa(c, S, L, sim, conv) {
  const o = L.roupa.capa; if (!o || !sim || !sim.capa) return;
  const T = tons(o.c), A = sim.capa[0].p.map(conv), B = sim.capa[1].p.map(conv), n = A.length;
  c.beginPath(); c.moveTo(A[0][0], A[0][1]);
  for (let i = 1; i < n; i++) { const a = A[i - 1], b = A[i]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  c.lineTo(A[n - 1][0], A[n - 1][1]);
  if (o.forma === 'rasgada') { const m = 7; for (let i = 1; i < m; i++) { const u = i / m, x = mist(A[n - 1][0], B[n - 1][0], u), y = mist(A[n - 1][1], B[n - 1][1], u); c.lineTo(x, y + (i % 2 ? -17 : 7)); } }
  else if (o.forma === 'asa') { const x = (A[n - 1][0] + B[n - 1][0]) / 2, y = (A[n - 1][1] + B[n - 1][1]) / 2; c.quadraticCurveTo(mist(A[n - 1][0], x, .5) - 6, A[n - 1][1] + 24, x, y - 14); c.quadraticCurveTo(mist(B[n - 1][0], x, .5) + 6, B[n - 1][1] + 24, B[n - 1][0], B[n - 1][1]); }
  else c.quadraticCurveTo((A[n - 1][0] + B[n - 1][0]) / 2, (A[n - 1][1] + B[n - 1][1]) / 2 + 9, B[n - 1][0], B[n - 1][1]);
  for (let i = n - 1; i > 0; i--) { const a = B[i], b = B[i - 1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  c.lineTo(B[0][0], B[0][1]); c.closePath(); c.lineJoin = 'round'; pinta(c, T.b, T.t, LW * 2);
  c.save(); c.clip();
  c.fillStyle = T.s; c.beginPath(); c.moveTo(mist(A[0][0], B[0][0], .5), A[0][1]); for (let i = 1; i < n; i++) c.lineTo(mist(A[i][0], B[i][0], .55 + (i % 2 ? .06 : -.04)), mist(A[i][1], B[i][1], .5)); c.lineTo(B[n - 1][0] + 30, B[n - 1][1] + 30); c.lineTo(B[0][0] + 10, B[0][1]); c.closePath(); c.fill();
  c.strokeStyle = T.t; c.globalAlpha = .5; c.lineWidth = 1.8; for (const u of [.25, .72]) { c.beginPath(); c.moveTo(mist(A[1][0], B[1][0], u), A[1][1]); for (let i = 2; i < n; i++) c.lineTo(mist(A[i][0], B[i][0], u), mist(A[i][1], B[i][1], u)); c.stroke(); } c.globalAlpha = 1;
  if (o.barra) { c.strokeStyle = o.barra; c.lineWidth = 9; c.beginPath(); c.moveTo(A[n - 1][0], A[n - 1][1]); c.quadraticCurveTo((A[n - 1][0] + B[n - 1][0]) / 2, (A[n - 1][1] + B[n - 1][1]) / 2 + 9, B[n - 1][0], B[n - 1][1]); c.stroke(); }
  if (o.olhos) for (const u of [.3, .72]) { const i = Math.floor(n * .62), x = mist(A[i][0], B[i][0], u), y = mist(A[i][1], B[i][1], u); elipse(c, x, y, 11, 13); c.fillStyle = o.olhos[0]; c.fill(); elipse(c, x, y, 6, 8); c.fillStyle = o.olhos[1]; c.fill(); bola(c, x - 1, y - 2, 2); c.fillStyle = '#fff'; c.fill(); }
  if (o.estrelas) { c.fillStyle = o.estrelas; for (let i = 0; i < 14; i++) { const v = ruido(i * 3.7, 2), k = 1 + Math.floor(ruido(i * 5.1, 4) * (n - 2)); estrela(c, mist(A[k][0], B[k][0], v), mist(A[k][1], B[k][1], v), 2 + ruido(i, 9) * 2.6, .9, 4, 0); c.fill(); } }
  c.restore();
}
function desenhaFita(c, fio, w0, w1, cor, conv, listra) {
  const T = tons(cor); c.beginPath(); fitaDe(c, fio.p, w0, w1, conv); c.lineJoin = 'round'; pinta(c, T.b, T.t, LW * 1.9);
  c.save(); c.clip(); c.beginPath(); const p = fio.p.map(conv); c.moveTo(p[0][0], p[0][1] + w0 * .3); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1] + mist(w0, w1, i / p.length) * .32); c.strokeStyle = T.s; c.lineWidth = w0 * .42; c.stroke();
  if (listra) { c.strokeStyle = listra; c.lineWidth = 4; for (let i = 1; i < p.length; i += 1) { const a = p[i - 1], b = p[i], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, d = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; c.beginPath(); c.moveTo(x - Math.cos(d) * w0, y - Math.sin(d) * w0); c.lineTo(x + Math.cos(d) * w0, y + Math.sin(d) * w0); c.stroke(); } }
  c.restore();
}

// ---------- itens das costas ----------
const COSTAS = {
  mochila(c, k, t) { const T = tons(k[0]); caixa(c, -30, -8, 32, 56, 10); pinta(c, T.b, T.t, LW * 2); caixa(c, -30, 22, 32, 26, 8); c.fillStyle = T.s; c.fill(); caixa(c, -34, -20, 36, 15, 7); const U = tons(k[1]); pinta(c, U.b, U.t, LW * 1.8); linha(c, -22, 26, -22, 40, T.t, 2.6); },
  bolsa(c, k) { const T = tons(k[0]); caixa(c, -34, 36, 38, 34, 7); pinta(c, T.b, T.t, LW * 2); c.beginPath(); c.moveTo(-34, 38); c.quadraticCurveTo(-16, 64, 4, 38); c.closePath(); pinta(c, T.l, T.t, LW * 1.6); caixa(c, -20, 47, 10, 8, 2); c.fillStyle = k[1]; c.fill(); },
  tanque(c, k, t) { const T = tons(k[0]); for (const x of [-31, -16]) { caixa(c, x, -16, 15, 66, 7); pinta(c, T.b, T.t, LW * 1.8); caixa(c, x + 2.6, -12, 3.6, 56, 2); c.fillStyle = T.l; c.fill(); caixa(c, x + 4, -24, 7, 9, 2); pinta(c, k[1], T.t, LW * 1.3); } linha(c, -31, 12, -1, 12, T.t, 5); if (Math.floor(t / 5) % 4 === 0) { c.fillStyle = 'rgba(255,255,255,.35)'; bola(c, -20 + sorte(-6, 6), -32 + sorte(-6, 2), 5); c.fill(); } },
  chave(c, k, t) { c.save(); c.translate(-26, 20); c.scale(Math.cos(t * .05) * .8 + .001, 1); const T = tons(k[0]); for (const y of [-13, 13]) { bola(c, 0, y, 12); pinta(c, T.b, T.t, LW * 1.8); bola(c, 0, y, 5); c.fillStyle = T.t; c.fill(); } c.restore(); linha(c, -26, 20, -4, 20, traco(k[0]), 9); linha(c, -26, 20, -4, 20, k[0], 5); },
  saco(c, k, t) { const T = tons(k[0]), i = 1 + Math.sin(t * .07) * .04; c.save(); c.translate(-34, 22); c.scale(i, 1 / i); c.beginPath(); c.moveTo(16, -44); c.bezierCurveTo(-46, -46, -62, 30, -20, 46); c.bezierCurveTo(16, 56, 36, 20, 16, -44); c.closePath(); pinta(c, T.b, T.t, LW * 2.2); c.save(); c.clip(); c.fillStyle = T.s; c.beginPath(); c.ellipse(-12, 40, 60, 40, -.2, 0, TAU); c.fill(); poligono(c, [[-34, -14], [-12, -20], [-8, 4], [-32, 8]]); c.fillStyle = k[1]; c.fill(); poligono(c, [[-6, 12], [16, 8], [14, 32], [-6, 30]]); c.fillStyle = k[2]; c.fill(); c.restore(); c.strokeStyle = T.t; c.setLineDash([4, 4]); c.lineWidth = 1.6; poligono(c, [[-34, -14], [-12, -20], [-8, 4], [-32, 8]]); c.stroke(); poligono(c, [[-6, 12], [16, 8], [14, 32], [-6, 30]]); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(8, -40); c.lineTo(22, -58); c.lineTo(32, -40); c.closePath(); pinta(c, T.b, T.t, LW * 1.6); linha(c, 8, -40, 27, -42, k[2], 5); c.restore(); },
  pipa(c, k, t) { c.save(); c.translate(-30, -8); c.rotate(-.42 + Math.sin(t * .05) * .05); poligono(c, [[0, -76], [48, -8], [0, 66], [-48, -8]]); pinta(c, k[0], traco(k[0]), LW * 2); poligono(c, [[0, -76], [48, -8], [0, -8]]); c.fillStyle = k[1]; c.fill(); poligono(c, [[0, 66], [-48, -8], [0, -8]]); c.fill(); poligono(c, [[0, 66], [48, -8], [0, -8]]); c.fillStyle = k[2]; c.fill(); poligono(c, [[0, -76], [48, -8], [0, 66], [-48, -8]]); c.strokeStyle = traco(k[0]); c.lineWidth = LW; c.stroke(); linha(c, 0, -76, 0, 66, traco(k[0]), 2.4); linha(c, -48, -8, 48, -8, traco(k[0]), 2.4); let x = 0, y = 66; for (let i = 0; i < 6; i++) { const nx = x - 7 + Math.sin(t * .1 + i) * 7, ny = y + 11; linha(c, x, y, nx, ny, traco(k[0]), 2); poligono(c, [[nx - 6, ny - 4], [nx + 6, ny + 4], [nx + 6, ny - 4], [nx - 6, ny + 4]]); pinta(c, i % 2 ? k[1] : k[2], traco(k[0]), 1.6); x = nx; y = ny; } c.restore(); },
  asaDelta(c, k, t) { c.save(); c.translate(-14, 2); c.rotate(-.24 + Math.sin(t * .05) * .02); c.beginPath(); c.moveTo(4, -14); c.quadraticCurveTo(-46, -64, -104, -56); c.quadraticCurveTo(-88, -34, -80, -14); c.quadraticCurveTo(-60, -20, -46, 2); c.quadraticCurveTo(-26, -6, 4, 12); c.closePath(); pinta(c, k[0], traco(k[0]), LW * 2); c.beginPath(); c.moveTo(4, -2); c.quadraticCurveTo(-40, -32, -88, -36); c.lineTo(-80, -14); c.quadraticCurveTo(-60, -20, -46, 2); c.quadraticCurveTo(-26, -6, 4, 12); c.closePath(); c.fillStyle = k[1]; c.fill(); c.strokeStyle = traco(k[0]); c.lineWidth = 2.6; c.beginPath(); c.moveTo(2, -4); c.quadraticCurveTo(-48, -44, -104, -56); c.moveTo(0, 0); c.quadraticCurveTo(-36, -22, -80, -14); c.stroke(); c.restore(); },
  mapa(c, k) { c.save(); c.translate(-18, 14); c.rotate(.6); const T = tons(k[0]); caixa(c, -9, -52, 18, 100, 7); pinta(c, T.b, T.t, LW * 1.9); caixa(c, -11, -56, 22, 12, 4); pinta(c, k[1], T.t, LW * 1.4); caixa(c, -11, 38, 22, 12, 4); pinta(c, k[1], T.t, LW * 1.4); linha(c, -4, -38, -4, 32, T.l, 3); c.restore(); },
  fole(c, k, t) { const T = tons(k[0]), a = 1 + Math.sin(t * .08) * .1; caixa(c, -40, -18, 40, 72, 10); pinta(c, k[1], traco(k[1]), LW * 2); c.save(); c.translate(-20, 18); c.scale(1, a); for (let i = -2; i < 3; i++) { elipse(c, 0, i * 11, 21, 7.4); pinta(c, i % 2 ? T.b : T.s, T.t, LW * 1.4); } c.restore(); bola(c, -20, -8, 8); pinta(c, '#f3e8cf', traco(k[1]), 2.4); linha(c, -20, -8, -16, -13, '#c2362b', 2); },
  aneis(c, k, t) { c.save(); c.translate(-2, 6); for (const [r, w, v] of [[62, 1, .012], [50, .55, -.02]]) { c.save(); c.rotate(t * v * .4 - .4); c.scale(1, Math.max(.16, Math.abs(Math.cos(t * v)) * w)); bola(c, 0, 0, r); c.lineWidth = 8; c.strokeStyle = traco(k[0]); c.stroke(); c.lineWidth = 4; c.strokeStyle = k[0]; c.stroke(); c.restore(); } c.restore(); },
  cilindro(c, k) { const T = tons(k[0]); for (const x of [-34, -20]) { caixa(c, x, -30, 13, 58, 6); pinta(c, T.b, T.t, LW * 1.8); poligono(c, [[x, -28], [x + 6.5, -48], [x + 13, -28]]); pinta(c, k[1], T.t, LW * 1.4); linha(c, x + 1, -10, x + 12, -14, k[2], 4); linha(c, x + 1, 6, x + 12, 2, k[2], 4); } },
  vitrola(c, k) { }
};
