'use strict';
// Boneco: junta esqueleto + cabeça + roupa + arma + panos com física em um desenho só.

const APARENCIA0 = {
  corpo: 'atletico', pele: '#f0c49b', cor: '#2b2233', topo: 'bagunca', franja: 'pontuda', tras: 'curto', fio: null,
  olho: 'aguda', corOlho: '#3f7fc0', detalhes: [], enfeites: []
};
function resolveAparencia(a) {
  const L = Object.assign({}, APARENCIA0, a);
  L.K = Object.assign({}, CORPOS[L.corpo], L.medidas || {});
  if (L.escala) L.K.esc *= L.escala;
  L.P = tons(L.pele); L.H = tons(L.cor); L.Hb = L.barba ? tons(L.barba.c || L.cor) : null;
  L.roupa = Object.assign({ tronco: 'gi', cor: '#e8e2d4', calca: 'calca', corCalca: '#2f3548', pe: 'bota', corPe: '#3a2b2b' }, a.roupa);
  if (typeof L.chapeu === 'string') L.chapeu = { t: L.chapeu, c: [] };
  return L;
}
// Cores trocadas para quando os dois jogadores escolhem o mesmo lutador.
function trocaCores(o, chave) {
  if (typeof o === 'string') return /^#[0-9a-f]{3,6}$/i.test(o) && chave !== 'pele' ? giraMatiz(o, 155) : o;
  if (Array.isArray(o)) return o.map(x => trocaCores(x));
  if (o && typeof o === 'object') { const r = {}; for (const k in o) r[k] = trocaCores(o[k], k); return r; }
  return o;
}
function giraMatiz(h, g) {
  const [r, gg, b] = rgb(h).map(v => v / 255), mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2, d = mx - mn;
  if (d < .04) return mescla(h, l > .5 ? '#6b7cc4' : '#7a2f45', .3);
  let H = mx === r ? ((gg - b) / d) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4; H = (H * 60 + g + 360) % 360;
  const s = d / (1 - Math.abs(2 * l - 1)), q = (1 - Math.abs(2 * l - 1)) * s, x = q * (1 - Math.abs((H / 60) % 2 - 1)), m = l - q / 2;
  const c = H < 60 ? [q, x, 0] : H < 120 ? [x, q, 0] : H < 180 ? [0, q, x] : H < 240 ? [0, x, q] : H < 300 ? [x, 0, q] : [q, 0, x];
  return '#' + c.map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
}

// Fios de cabelo comprido: [x, y na cabeça, nós, passo, largura0, largura1, frente?]
const FIOS = {
  longo: { L: [[-22, -14, 7, 14, 20, 5], [-25, -2, 7, 14, 20, 4], [-21, 8, 7, 13, 18, 4], [-13, 14, 6, 13, 14, 3]] },
  medio: { L: [[-22, -12, 5, 12, 20, 5], [-24, 0, 5, 12, 19, 4], [-18, 10, 5, 11, 16, 4]] },
  juba: { L: [[-16, -26, 6, 14, 24, 3], [-24, -16, 7, 14, 26, 4], [-26, -4, 7, 15, 26, 3], [-22, 8, 7, 14, 22, 4], [-12, 14, 6, 12, 15, 3]] },
  ondas: { onda: 1, L: [[-22, -14, 7, 14, 22, 8], [-26, -2, 7, 14, 22, 8], [-21, 8, 7, 14, 19, 7]] },
  rabo: { laco: 1, L: [[-23, -24, 8, 13, 19, 3]] },
  raboBaixo: { laco: 1, L: [[-22, 9, 8, 12, 14, 3]] },
  marias: { laco: 1, L: [[-22, -8, 7, 13, 17, 3], [12, -26, 6, 12, 14, 3, -1]] },
  tranca: { tranca: 1, L: [[-22, 6, 8, 12, 14, 9]] },
  trancas: { tranca: 1, L: [[-19, 10, 8, 11, 12, 8], [9, 27, 6, 10, 9, 6, 1]] },
  dreads: { grosso: 1, L: [[-14, -26, 6, 12, 9, 7], [-22, -18, 7, 12, 9, 7], [-26, -8, 7, 12, 9, 7], [-26, 2, 6, 12, 9, 7], [-20, 10, 6, 11, 9, 7], [-12, 14, 5, 10, 8, 6]] },
  mechas: { L: [[-16, 12, 6, 12, 10, 3], [22, 4, 5, 11, 8, 2, 1]] }
};

class Boneco {
  constructor(ap, arma, corArma, arma2) {
    this.L = resolveAparencia(ap); this.K = this.L.K;
    this.arma = ARMAS[arma || 'nenhuma']; this.corArma = corArma || []; this.arma2 = arma2 ? ARMAS[arma2] : null;
    this.t = Math.floor(Math.random() * 400); this.saia = 0; this.estica = 0; this.garra = .32;
    const L = this.L, f = L.fio && FIOS[L.fio];
    if (f) this.cabelo = f.L.map(q => new Fio(q[2] + (L.fioMais || 0), q[3]));
    if (L.roupa.capa) { const n = L.roupa.capa.n || 7, p = L.roupa.capa.passo || 21; this.capa = [new Fio(n, p), new Fio(n, p)]; }
    if (L.roupa.lenco) this.lenco = [new Fio(L.roupa.lenco.n || 8, 14), new Fio((L.roupa.lenco.n || 8) - 1, 13)];
    this.x = this.y = 0; this.dir = 1;
  }
  // leva um ponto do corpo para o mundo
  mundo(p) {
    const e = this.K.esc, S = this.S; let x = p[0], y = p[1];
    if (S.g) { const r = gira(x - S.H[0], y - S.H[1], S.g); x = r[0] + S.H[0]; y = r[1] + S.H[1]; }
    return [this.x + x * e * this.dir, this.y + y * e];
  }
  passo(P, x, y, dir, vento = 0) {
    this.t++; this.P = P;
    const vx = x - this.x, vy = y - this.y; this.x = x; this.y = y; this.dir = dir;
    const S = this.S = montaEsqueleto(P, this.K, this.arma); S.g = P.g * RAD;
    const t = this.t, e = this.K.esc, L = this.L;
    this.saia += ((-vx * dir) * 2.2 + Math.sin(t * .06) * 3 - this.saia) * .18;
    const vt = vento + -dir * .34 + Math.sin(t * .05) * .16;
    if (this.cabelo) { const f = FIOS[L.fio].L, m = L.fioLeve || 1; this.cabelo.forEach((h, i) => { const q = gira(f[i][0], f[i][1], S.k), a = this.mundo([S.C[0] + q[0], S.C[1] + q[1]]); h.move(a[0], a[1], vt * .8 * m + Math.sin(t * .07 + i) * .06, Math.sin(t * .09 + i * 1.3) * .05, .5 / m); }); }
    if (this.capa) { const o = L.roupa.capa, w = o.larg || 1, a = this.mundo(S.T(.05, -1.0)), b = this.mundo(S.T(.05, .5)), l = o.leve || 1; this.capa[0].move(a[0], a[1], vt * 1.1 * l - dir * .1 * w, Math.sin(t * .06) * .05, .55); this.capa[1].move(b[0], b[1], vt * .5 * l + dir * .16 * w, Math.sin(t * .06 + 1) * .05, .6); }
    if (this.lenco) { const a = this.mundo(S.noPeito(-7, 0)); this.lenco[0].move(a[0], a[1], vt * 1.7, Math.sin(t * .11) * .26 - .16, .32); this.lenco[1].move(a[0], a[1] + 4, vt * 1.5, Math.sin(t * .1 + 1.4) * .24, .4); }
  }
  // Ponta e base da arma no mundo, para o rastro do golpe
  pontasArma(lado) {
    const S = this.S, P = this.P, W = lado === 'F' && this.arma2 ? this.arma2 : this.arma, a = (lado === 'F' ? P.a2 : P.a) * RAD, M = lado === 'F' ? S.MF : S.MN;
    let f = W.fio; if (W.elastica) f = [20, 20 + 132 * this.estica];
    const p = gira(f[0], 0, a), q = gira(f[1], 0, a);
    return [this.mundo([M[0] + p[0], M[1] + p[1]]), this.mundo([M[0] + q[0], M[1] + q[1]])];
  }
  junta(n) { return this.mundo(this.S[n]); }

  // Desenha com os pés em (0,0). c já deve estar virado para o lado certo.
  desenha(c, opt = {}) {
    const S = this.S, P = this.P, L = this.L, K = this.K, R = L.roupa, t = this.t, e = K.esc;
    if (!S) return;
    S.garraAberta = this.garra;
    c.save(); c.scale(e * (P.v || .15), e);
    if (S.g) { c.translate(S.H[0], S.H[1]); c.rotate(S.g); c.translate(-S.H[0], -S.H[1]); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    const conv = q => { let x = (q.x - this.x) / e * this.dir, y = (q.y - this.y) / e; if (S.g) { const r = gira(x - S.H[0], y - S.H[1], -S.g); x = r[0] + S.H[0]; y = r[1] + S.H[1]; } return [x, y]; };
    const ex = opt.e != null ? opt.e : P.e;
    const noPeito = f => { c.save(); c.translate(S.N[0], S.N[1]); c.rotate(S.w); f(); c.restore(); };
    const naCabeca = f => { c.save(); c.translate(S.C[0], S.C[1]); c.rotate(S.k); f(); c.restore(); };

    if (L.flutuaTras) L.flutuaTras(c, S, t);
    if (this.lenco) { desenhaFita(c, this.lenco[1], 13, 17, sombra(R.lenco.c), conv); desenhaFita(c, this.lenco[0], 14, 19, R.lenco.c, conv, R.lenco.listra); }
    if (R.capa) desenhaCapa(c, S, L, this, conv);
    if (R.costas) noPeito(() => COSTAS[R.costas.t](c, R.costas.c, t));
    if (this.cabelo) this.fios(c, S, L, conv, 0);
    naCabeca(() => desenhaCabecaTras(c, L, t));
    const frente = this.arma.duas || P.fFrente;
    if (!frente) this.braco(c, S, L, K, 'F', P);
    if (R.saia && R.saia.aberta) desenhaSaia(c, S, L, K, this, 0);
    desenhaPerna(c, S, L, K, 'F', 1);
    desenhaPerna(c, S, L, K, 'N', 0);
    // pescoço
    if (!(L.chapeu && (L.chapeu.t === 'escafandro'))) { const T = L.pescoco ? tons(L.pescoco) : L.P; capsula(c, S.P0[0], S.P0[1] + 3, K.gb[0] * .82, S.C[0] - 3, S.C[1] + 14, K.gb[0] * .76); pinta(c, T.s, T.t, LW * 2); }
    desenhaTronco(c, S, L, K);
    if (R.saia && !R.saia.aberta) desenhaSaia(c, S, L, K, this, 1);
    if (R.saia && R.saia.aberta) desenhaSaia(c, S, L, K, this, 1);
    desenhaCinto(c, S, L, t);
    if (R.golaAlta) noPeito(() => { const T = tons(R.golaAlta); c.beginPath(); c.moveTo(-17, 7); c.quadraticCurveTo(-19, -14, -12, -24); c.quadraticCurveTo(-2, -12, 7, -8); c.lineTo(17, -16); c.quadraticCurveTo(21, 0, 15, 8); c.quadraticCurveTo(0, 15, -17, 7); c.closePath(); pinta(c, T.b, T.t, LW * 1.8); });
    naCabeca(() => desenhaCabeca(c, L, ex, t));
    if (this.cabelo) this.fios(c, S, L, conv, 1);
    if (R.golaPelo) noPeito(() => { const T = tons(R.golaPelo); c.beginPath(); pontas(c, [-21, 8, -31, 1, -17, -3, -15, -12, -4, -4, 5, -8, 12, -2, 24, -4, 21, 7, 28, 16, 13, 14, 8, 25, 0, 15, -11, 24, -12, 13, -27, 18], .08, .5); pinta(c, T.b, T.t, LW * 1.8); c.strokeStyle = T.s; c.lineWidth = 2; for (const x of [-12, 0, 12]) linha(c, x, 2, x - 2, 11, T.s, 2); });
    if (R.lenco) noPeito(() => { const T = tons(R.lenco.c); c.beginPath(); c.moveTo(-17, -5); c.quadraticCurveTo(-1, -14, 18, -7); c.quadraticCurveTo(24, 4, 16, 11); c.quadraticCurveTo(0, 18, -16, 10); c.quadraticCurveTo(-23, 3, -17, -5); c.closePath(); pinta(c, T.b, T.t, LW * 1.9); c.strokeStyle = T.s; c.lineWidth = 3; c.beginPath(); c.moveTo(-15, 4); c.quadraticCurveTo(0, 10, 18, 2); c.stroke(); });
    if (R.tronco === 'poncho') noPeito(() => { const T = tons(R.cor), s = this.saia * .4; c.beginPath(); c.moveTo(-14, -4); c.quadraticCurveTo(-44, 12, -46 + s, 56); c.quadraticCurveTo(-14, 60, 8 + s, 76); c.quadraticCurveTo(24, 58, 44 + s, 50); c.quadraticCurveTo(38, 10, 15, -4); c.quadraticCurveTo(0, 7, -14, -4); c.closePath(); pinta(c, T.b, T.t, LW * 2); c.save(); c.clip(); c.fillStyle = T.s; c.beginPath(); c.moveTo(-14, -4); c.quadraticCurveTo(-30, 20, -20 + s, 74); c.lineTo(-70, 70); c.lineTo(-60, -10); c.closePath(); c.fill(); c.lineWidth = 6; for (const [i, k] of (R.listras || ['#e0b04a', '#c2452f']).entries()) { c.strokeStyle = k; c.beginPath(); c.moveTo(-60 + s, 44 - i * 13); c.quadraticCurveTo(-14, 48 - i * 13, 8 + s, 64 - i * 13); c.quadraticCurveTo(24, 46 - i * 13, 60 + s, 38 - i * 13); c.stroke(); } c.restore(); });
    if (frente) this.braco(c, S, L, K, 'F', P);
    if (L.flutua) L.flutua(c, S, t);
    this.braco(c, S, L, K, 'N', P);
    c.restore();
  }
  braco(c, S, L, K, l, P) {
    const W = l === 'N' ? this.arma : this.arma2, M = S['M' + l], a = (l === 'N' ? P.a : P.a2) * RAD;
    const mao = !!P.m && (!W || W === ARMAS.nenhuma || W.flutua) && !(l === 'N' && this.arma.duas);
    const poe = () => { if (!W || W === ARMAS.nenhuma) return; c.save(); c.translate(M[0], M[1]); c.rotate(a); if (Math.cos(a) < -.1 && !W.elastica && !W.duas) c.scale(1, -1); if (W.flutua) c.translate(6, -26); W.f(c, this.corArma2 && l === 'F' ? this.corArma2 : this.corArma, this.t, { ang: a, estica: this.estica }); c.restore(); };
    if (l === 'N') { if (W && W.duas) { poe(); this.maoExtra(c, S, L, K); desenhaBraco(c, S, L, K, 'N', false, 0); } else { poe(); desenhaBraco(c, S, L, K, 'N', mao, 0); } }
    else { if (W) poe(); desenhaBraco(c, S, L, K, 'F', mao, this.arma.duas || P.fFrente ? 0 : 1); }
  }
  // dedos da mão de longe por cima do cabo
  maoExtra(c, S, L, K) { const lv = L.roupa.luva; desenhaMao(c, S.MF, S.EF, K.mao * .96, lv === 'luva' || lv === 'manopla' || lv === 'faixa' || lv === 'luvaCurta' ? tons(L.roupa.corLuva || '#ece2cf') : L.P, 0); }
  fios(c, S, L, conv, frente) {
    const F = FIOS[L.fio], T = L.H, s = F.L.map((q, i) => i).filter(i => (F.L[i][6] === 1 ? 1 : 0) === frente); if (!s.length) return;
    const k = L.cabeloPonta;
    if (F.tranca) { for (const i of s) { const p = this.cabelo[i].p.map(conv), w0 = F.L[i][4], w1 = F.L[i][5]; for (let j = 1; j < p.length; j++) { const w = mist(w0, w1, j / p.length) / 2, a = Math.atan2(p[j][1] - p[j - 1][1], p[j][0] - p[j - 1][0]); elipse(c, (p[j][0] + p[j - 1][0]) / 2, (p[j][1] + p[j - 1][1]) / 2, F.L[i][3] * .66, w, a + (j % 2 ? .35 : -.35)); pinta(c, j % 2 ? T.b : T.s, T.t, LW * 1.5); } const u = p[p.length - 1]; bola(c, u[0], u[1], w1 * .52); pinta(c, L.corLaco || '#e0b04a', T.t, LW * 1.4); } return; }
    c.beginPath();
    for (const i of s) {
      const f = F.L[i]; if (F.onda) { const p = this.cabelo[i].p, q = p.map((a, j) => ({ x: a.x + Math.sin(j * 1.9 + i) * 5 * (j ? 1 : 0), y: a.y })); fitaDe(c, q, f[4], f[5], conv); } else fitaDe(c, this.cabelo[i].p, f[4], f[5], conv);
    }
    c.lineJoin = 'round'; c.strokeStyle = T.t; c.lineWidth = LW * 1.9; c.stroke(); c.fillStyle = frente ? T.b : mescla(T.b, T.s, .45); c.fill();
    c.save(); c.clip();
    for (const i of s) { const p = this.cabelo[i].p.map(conv); c.beginPath(); c.moveTo(p[0][0] - 2, p[0][1]); for (let j = 1; j < p.length; j++) c.lineTo(p[j][0] - 3, p[j][1] + 2); c.strokeStyle = alfa(T.s, .75); c.lineWidth = F.L[i][4] * .4; c.stroke(); if (k) { const n = p.length; c.beginPath(); c.moveTo(p[n - 1][0], p[n - 1][1]); c.lineTo(p[n - 2][0], p[n - 2][1]); c.lineTo(p[Math.max(0, n - 3)][0], p[Math.max(0, n - 3)][1]); c.strokeStyle = alfa(k, .9); c.lineWidth = 26; c.lineCap = 'butt'; c.stroke(); } }
    c.restore();
    if (F.laco) for (const i of s) { const q = gira(F.L[i][0], F.L[i][1], S.k); bola(c, S.C[0] + q[0], S.C[1] + q[1], F.L[i][4] * .42); pinta(c, L.corLaco || '#e0b04a', T.t, LW * 1.4); }
  }
}

// Retrato: busto do lutador enquadrado num retângulo w×h
function desenhaRetrato(c, def, w, h, o = {}) {
  const b = new Boneco(o.trocado ? trocaCores(def.ap) : def.ap, def.arma, o.trocado ? trocaCores(def.corArma || []) : def.corArma, def.arma2);
  if (def.corArma2) b.corArma2 = def.corArma2;
  b.t = 60;
  const P = Object.assign({}, poseParada(def), o.pose || {}); P.e = o.e || 0;
  for (let i = 0; i < 70; i++) b.passo(P, 0, 0, 1, 0);
  b.t = 60;
  const S = b.S, e = b.K.esc, z = (o.zoom || 1) * h / 150, hx = S.C[0] * e, hy = S.C[1] * e;
  c.save(); c.translate(w * (o.cx || .47) - hx * z, h * (o.cy || .5) - hy * z); c.scale(z, z); b.desenha(c); c.restore();
  return b;
}
function poseParada(def) { return Object.assign({}, POSTURAS[def.estilo] || POSTURAS.punho, def.postura || {}); }
