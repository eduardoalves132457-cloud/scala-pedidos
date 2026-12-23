'use strict';
// Esqueleto: medidas de cada tipo de corpo, poses e transformação de pose em juntas.
// Convenção: tudo é desenhado olhando para a direita. "n" = lado perto da câmera, "f" = lado longe.

const CORPO_PADRAO = {
  esc: 1, coxa: 54, canela: 53, braco: 39, ante: 36, tronco: 80, R: 25, ombro: 20,
  lp: 23, lc: 16.5, lq: 18.5,          // meia largura: peito, cintura, quadril
  gb: [11.5, 9.5, 8], gp: [16, 11.5, 8.5], // grossura: braço e perna
  mao: 9.5, pe: 1, peito: 0, barriga: 0, curva: 0, pesc: 9
};
const CORPOS = {
  atletico: {},
  esguio: { coxa: 56, canela: 56, lp: 19.5, lc: 14, lq: 15.5, gb: [9.6, 8, 6.8], gp: [13.5, 9.5, 7.2], mao: 8.6, ombro: 18 },
  feminino: { coxa: 56, canela: 54, tronco: 75, lp: 18, lc: 12.5, lq: 18.5, gb: [8.6, 7.4, 6.2], gp: [15, 9.8, 6.8], mao: 7.8, ombro: 16.5, peito: 4, pesc: 10 },
  forte: { tronco: 85, lp: 28, lc: 20, lq: 21, gb: [16, 13, 10.5], gp: [19, 13.5, 10], mao: 11.5, ombro: 25, pesc: 7 },
  fortona: { tronco: 82, lp: 25, lc: 17.5, lq: 22, gb: [13.5, 11, 9], gp: [19, 12.5, 9], mao: 10, ombro: 22, peito: 4, pesc: 8 },
  gigante: { esc: 1.1, coxa: 50, canela: 50, tronco: 98, lp: 37, lc: 30, lq: 28, gb: [20, 16.5, 14], gp: [23, 17, 12.5], mao: 14.5, ombro: 34, barriga: 8, pesc: 4 },
  redondo: { coxa: 44, canela: 43, braco: 36, ante: 33, tronco: 80, lp: 29, lc: 33, lq: 29, gb: [14, 12, 9.5], gp: [21, 14.5, 10], mao: 10.5, ombro: 25, barriga: 13, pesc: 4 },
  jovem: { coxa: 48, canela: 47, braco: 35, ante: 32, tronco: 69, R: 25.5, lp: 18, lc: 13.8, lq: 15.5, gb: [8.8, 7.8, 6.6], gp: [13, 9.6, 7], mao: 8.4, ombro: 16 },
  moca: { coxa: 50, canela: 48, braco: 34, ante: 32, tronco: 67, R: 25.5, lp: 16.5, lc: 11.8, lq: 16.5, gb: [7.8, 6.8, 5.8], gp: [13.5, 9.2, 6.5], mao: 7.6, ombro: 15, peito: 2.5, pesc: 9 },
  crianca: { coxa: 37, canela: 36, braco: 29, ante: 27, tronco: 56, R: 26, lp: 16.5, lc: 14, lq: 15.5, gb: [8.2, 7.2, 6.2], gp: [12, 9, 7], mao: 7.8, ombro: 14.5, pesc: 7 },
  velhinho: { coxa: 36, canela: 36, braco: 32, ante: 30, tronco: 56, R: 25, lp: 18, lc: 17, lq: 17, gb: [8, 7, 6], gp: [12, 9, 7], mao: 8, ombro: 13, curva: 26, pesc: 6 }
};
for (const k in CORPOS) CORPOS[k] = Object.assign({}, CORPO_PADRAO, CORPOS[k]);

// ---------- poses ----------
// hx,hy quadril | t inclina tronco | w dobra do peito | r giro dos ombros (-1 abre, 1 fecha)
// k cabeça | n,f mãos (a partir da base do pescoço) | p,q pés perto/longe [x,y,ângulo]
// a,a2 ângulo das armas | d segunda mão no cabo (0 solta, 1 firme) | g giro do corpo todo | v espelha (para piruetas) | e expressão | m mão aberta
const POSE0 = { hx: 0, hy: -102, t: 6, w: 4, r: -.7, k: 0, n: [16, 26], f: [42, 16], p: [-34, 0, 0], q: [32, 0, 0], a: -52, a2: -52, g: 0, v: 1, d: 1, e: 0, m: 0 };
const _NUM = ['hx', 'hy', 't', 'w', 'r', 'k', 'a', 'a2', 'g', 'v', 'd'], _VEC = ['n', 'f', 'p', 'q'];

function pose(base, o) { return Object.assign({}, base, o); }
function misturaPose(A, B, t, S) {
  S = S || {};
  for (const k of _NUM) S[k] = A[k] + (B[k] - A[k]) * t;
  for (const k of _VEC) {
    const a = A[k], b = B[k], s = S[k] || (S[k] = [0, 0, 0]);
    s[0] = a[0] + (b[0] - a[0]) * t; s[1] = a[1] + (b[1] - a[1]) * t; s[2] = (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t;
  }
  S.e = t < .5 ? A.e : B.e; S.m = t < .5 ? A.m : B.m;
  return S;
}

// Junta do meio (cotovelo/joelho) para ligar A até B com ossos l1 e l2.
function junta(ax, ay, bx, by, l1, l2, s) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01;
  const mx = l1 + l2 - .05, mn = Math.abs(l1 - l2) + .05;
  if (d > mx) { bx = ax + dx / d * mx; by = ay + dy / d * mx; d = mx; }
  else if (d < mn) { bx = ax + dx / d * mn; by = ay + dy / d * mn; d = mn; }
  const ang = Math.atan2(by - ay, bx - ax) + s * Math.acos(lim((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [ax + Math.cos(ang) * l1, ay + Math.sin(ang) * l1, bx, by];
}

// Pose + medidas => posição de cada junta (pés em y=0, para cima é negativo).
function montaEsqueleto(P, c, arma) {
  const kp = (c.coxa + c.canela) / 107, kb = (c.braco + c.ante) / 75, s = {};
  const H = s.H = [P.hx * kp, P.hy * kp];
  const t = (P.t + c.curva * .4) * RAD, w = (P.t + P.w + c.curva) * RAD;
  const W = s.W = [H[0] + Math.sin(t) * c.tronco * .42, H[1] - Math.cos(t) * c.tronco * .42];
  const N = s.N = [W[0] + Math.sin(w) * c.tronco * .58, W[1] - Math.cos(w) * c.tronco * .58];
  s.t = t; s.w = w;
  const cw = Math.cos(w), sw = Math.sin(w);
  s.noPeito = (x, y) => [N[0] + cw * x - sw * y, N[1] + sw * x + cw * y];
  s.SN = s.noPeito(P.r * c.ombro, 13 + c.gb[0] * .15);
  s.SF = s.noPeito(-P.r * c.ombro * .9, 11 + c.gb[0] * .15);
  let mn = [N[0] + P.n[0] * kb, N[1] + P.n[1] * kb], mf = [N[0] + P.f[0] * kb, N[1] + P.f[1] * kb];
  let j = junta(s.SN[0], s.SN[1], mn[0], mn[1], c.braco, c.ante, 1);
  s.EN = [j[0], j[1]]; s.MN = [j[2], j[3]];
  if (arma && arma.duas && P.d > 0) { // segunda mão acompanha o cabo
    const g = gira(arma.duas, 0, P.a * RAD);
    mf = [mist(mf[0], s.MN[0] + g[0], P.d), mist(mf[1], s.MN[1] + g[1], P.d)];
  }
  j = junta(s.SF[0], s.SF[1], mf[0], mf[1], c.braco, c.ante, 1);
  s.EF = [j[0], j[1]]; s.MF = [j[2], j[3]];
  s.QN = [H[0] + P.r * c.lq * .42, H[1] + 2]; s.QF = [H[0] - P.r * c.lq * .42, H[1]];
  const pe = 10 * c.pe;
  const pn = gira(0, -pe, (P.p[2] || 0) * RAD), pf = gira(0, -pe, (P.q[2] || 0) * RAD);
  j = junta(s.QN[0], s.QN[1], P.p[0] * kp + pn[0], P.p[1] * kp + pn[1], c.coxa, c.canela, -1);
  s.KN = [j[0], j[1]]; s.AN = [j[2], j[3]];
  j = junta(s.QF[0], s.QF[1], P.q[0] * kp + pf[0], P.q[1] * kp + pf[1], c.coxa, c.canela, -1);
  s.KF = [j[0], j[1]]; s.AF = [j[2], j[3]];
  s.pn = (P.p[2] || 0) * RAD; s.pf = (P.q[2] || 0) * RAD;
  const hk = (P.k + (P.t + P.w) * .35) * RAD;
  s.k = hk;
  s.P0 = s.noPeito(2, 2);
  s.C = [N[0] + Math.sin(w * .7) * (c.pesc + c.R * .85) + 4, N[1] - Math.cos(w * .7) * (c.pesc + c.R * .85)];
  // coluna curva: u 0 (pescoço) -> 1 (quadril), v -1 (costas) -> 1 (frente)
  const largura = u => {
    const L = [[-.02, 9], [.07, c.lp * .8], [.17, c.lp], [.36, c.lp * 1.0], [.64, c.lc + c.barriga * .4], [.84, mist(c.lc, c.lq, .7) + c.barriga * .5], [1.05, c.lq]];
    if (u <= L[0][0]) return L[0][1];
    for (let i = 1; i < L.length; i++) if (u <= L[i][0]) return mist(L[i - 1][1], L[i][1], (u - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
    return c.lq;
  };
  s.larg = largura;
  s.T = (u, v) => {
    const a = 1 - u, x = a * a * N[0] + 2 * a * u * W[0] + u * u * H[0], y = a * a * N[1] + 2 * a * u * W[1] + u * u * H[1];
    let tx = 2 * a * (W[0] - N[0]) + 2 * u * (H[0] - W[0]), ty = 2 * a * (W[1] - N[1]) + 2 * u * (H[1] - W[1]);
    const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    let l = largura(u) * v;
    if (v > 0) { // peito e barriga aparecem na frente
      if (c.peito) l += c.peito * v * Math.exp(-Math.pow((u - .33) / .13, 2));
      if (c.barriga) l += c.barriga * v * Math.exp(-Math.pow((u - .72) / .24, 2));
    }
    return [x + ty * l, y - tx * l];
  };
  return s;
}

// ---------- posturas (parado) de cada estilo ----------
const POSTURAS = {
  punho: pose(POSE0, {}),
  chute: pose(POSE0, { hy: -104, t: 0, w: 2, n: [4, 40], f: [34, 30], p: [-30, 0, 0], q: [28, -3, 14] }),
  espada: pose(POSE0, { t: 5, n: [30, 46], f: [30, 40], a: -48, a2: -40 }),
  duplas: pose(POSE0, { hy: -98, t: 10, n: [6, 48], f: [46, 34], a: -30, a2: -44 }),
  pesada: pose(POSE0, { hy: -99, t: 9, r: -.7, n: [-12, 58], f: [44, 26], a: 158, a2: -60, d: 0, p: [-40, 0, 0], q: [36, 0, 0] }),
  haste: pose(POSE0, { t: 6, n: [-2, 48], f: [38, 30], a: -26 }),
  arma: pose(POSE0, { t: 4, n: [10, 42], f: [38, 34], a: -14 }),
  magia: pose(POSE0, { hy: -105, t: 2, w: 2, n: [18, 48], f: [44, 26], p: [-24, 0, 0], q: [24, 0, 0], a: -62, m: 1 }),
  garra: pose(POSE0, { hy: -94, t: 16, w: 8, n: [24, 44], f: [46, 34], p: [-42, 0, 0], q: [38, 0, 0], a: -20, a2: -20 }),
  corrente: pose(POSE0, { t: 2, n: [-8, 54], f: [38, 28], a: 40 }),
  velho: pose(POSE0, { hy: -104, t: 4, n: [40, 44], f: [-12, 44], p: [-18, 0, 0], q: [18, 0, 0], a: 82 }),
  livro: pose(POSE0, { hy: -105, t: 0, n: [22, 40], f: [38, 32], p: [-22, 0, 0], q: [22, 0, 0], a: -70 })
};
