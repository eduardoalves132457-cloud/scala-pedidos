'use strict';
// Cabeça: rosto, olhos, expressões, cabelos, barbas, máscaras e chapéus.
// Coordenadas: centro da cabeça em (0,0), raio 25, olhando para a direita.

// Conjunto de tons de uma cor (base, sombra, luz, contorno), guardado para não recalcular.
const _tons = new Map();
function tons(h) {
  let t = _tons.get(h);
  if (!t) { t = { b: h, s: sombra(h), l: luz(h), t: traco(h) }; _tons.set(h, t); }
  return t;
}

// Silhueta de pontas: lista alterna vale, ponta, vale, ponta... (x,y seguidos). b = curva da ponta, g = gordura
function pontas(c, L, b = .12, g = .3) {
  const n = L.length / 2;
  c.moveTo(L[0], L[1]);
  for (let i = 0; i < n; i += 2) {
    const v0x = L[i * 2], v0y = L[i * 2 + 1], tx = L[i * 2 + 2], ty = L[i * 2 + 3];
    const j = (i + 2) % n, v1x = L[j * 2], v1y = L[j * 2 + 1];
    const mx = (v0x + v1x) / 2, my = (v0y + v1y) / 2, dx = tx - mx, dy = ty - my, px = -dy * b, py = dx * b;
    c.quadraticCurveTo((v0x + tx) / 2 + px + (v0x - mx) * g, (v0y + ty) / 2 + py + (v0y - my) * g, tx, ty);
    c.quadraticCurveTo((v1x + tx) / 2 + px + (v1x - mx) * g, (v1y + ty) / 2 + py + (v1y - my) * g, v1x, v1y);
  }
  c.closePath();
}
function lisa(c, L) { // curva suave fechada, pontos x,y seguidos
  const n = L.length / 2, x = i => L[(i % n) * 2], y = i => L[(i % n) * 2 + 1];
  c.moveTo((x(n - 1) + x(0)) / 2, (y(n - 1) + y(0)) / 2);
  for (let i = 0; i < n; i++) c.quadraticCurveTo(x(i), y(i), (x(i) + x(i + 1)) / 2, (y(i) + y(i + 1)) / 2);
  c.closePath();
}

// ---------- cabelo ----------
const TOPOS = {
  espetado: c => pontas(c, [-20, 6, -37, 10, -27, -3, -47, -8, -30, -13, -48, -31, -25, -25, -33, -50, -12, -33, -11, -60, 2, -35, 13, -57, 13, -32, 33, -45, 21, -22, 31, -20, 20, -12, 4, -16, -14, -10, -18, 0], .1, .25),
  tras: c => pontas(c, [-18, 8, -36, 17, -26, 1, -52, 4, -29, -9, -58, -13, -28, -20, -54, -34, -20, -30, -38, -50, -5, -35, -14, -54, 10, -34, 16, -44, 23, -20, 25, -15, 16, -14, 2, -18, -12, -10, -16, 2], .16, .3),
  bagunca: c => pontas(c, [-20, 7, -33, 12, -27, 0, -39, -3, -29, -11, -40, -22, -26, -22, -34, -38, -15, -32, -18, -47, -2, -35, 5, -47, 12, -33, 24, -40, 22, -21, 30, -17, 20, -12, 4, -17, -14, -10, -18, 0], .14, .35),
  liso: c => lisa(c, [-20, 12, -31, 2, -32, -18, -22, -35, -2, -39, 17, -35, 27, -20, 25, -9, 14, -18, -4, -16, -14, -6]),
  baixo: c => lisa(c, [-18, 8, -29, 0, -30, -16, -21, -31, -2, -35, 15, -31, 24, -18, 21, -12, 12, -19, -4, -17, -13, -6]),
  volume: c => { c.moveTo(-22, 12); for (const [x, y, r] of [[-30, 8, 13], [-40, -8, 14], [-41, -26, 14], [-30, -43, 14], [-12, -53, 14], [8, -53, 13], [25, -43, 12], [32, -28, 10], [22, -18, 9], [0, -22, 16], [-20, -8, 14]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.moveTo(20, -20); c.arc(-4, -26, 26, 0, TAU); },
  cachos: c => { for (const [x, y, r] of [[-25, 6, 9], [-31, -7, 9], [-31, -21, 9], [-23, -33, 9], [-9, -39, 9], [6, -39, 9], [19, -32, 8.5], [25, -20, 7], [-12, -22, 12], [6, -26, 12]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } },
  moicano: c => pontas(c, [-24, -2, -46, 4, -29, -10, -52, -16, -28, -21, -48, -42, -18, -31, -28, -62, -3, -34, 0, -66, 9, -33, 22, -58, 18, -26, 30, -34, 16, -20, 0, -24, -16, -20], .12, .4),
  raspado: c => lisa(c, [-17, 5, -27, -2, -28, -14, -20, -28, -3, -31.5, 13, -28.5, 21.5, -17, 19, -13, 12, -20, -5, -19, -13, -8]),
  careca: null,
  topete: c => { lisa(c, [-18, 8, -29, 0, -30, -16, -20, -31, 0, -34, 14, -28, 20, -14, 8, -20, -8, -16, -14, -4]); lisa(c, [-8, -28, 2, -52, 26, -56, 41, -44, 38, -28, 24, -20, 10, -22]); },
  cristal: c => { for (const [a, b, d, e, f, g] of [[-22, 4, -44, 10, -28, -10], [-26, -4, -52, -14, -26, -20], [-27, -14, -44, -42, -16, -30], [-20, -26, -20, -62, -2, -33], [-6, -33, 12, -64, 12, -31], [6, -33, 34, -52, 22, -22], [14, -26, 36, -26, 21, -12]]) { c.moveTo(a, b); c.lineTo(d, e); c.lineTo(f, g); c.closePath(); } lisa(c, [-18, 6, -29, -4, -27, -24, -8, -35, 14, -31, 23, -16, 10, -18, -10, -12]); },
  dividido: c => { lisa(c, [-20, 14, -32, 2, -33, -20, -20, -37, 0, -36, 6, -34, 20, -36, 29, -18, 27, -6, 14, -16, 5, -26, -6, -14, -14, -2]); },
  nenhum: null
};
const FRANJAS = {
  pontuda: c => pontas(c, [25, -20, 28, -1, 19, -11, 17, -3, 11, -13, 5, -2, -1, -13, -10, 4, -14, -8, -16, -20, 0, -34, 12, -34], .06, .2),
  reta: c => { c.moveTo(26, -22); c.lineTo(25.5, -4); c.lineTo(16, -2.5); c.lineTo(5, -2.5); c.lineTo(-7, -1.5); c.lineTo(-13, 0); c.quadraticCurveTo(-17, -18, -8, -30); c.lineTo(12, -32); c.closePath(); },
  lateral: c => { c.moveTo(-9, -34); c.bezierCurveTo(12, -38, 31, -24, 30, 2); c.bezierCurveTo(24, -10, 15, -14, 5, -12); c.bezierCurveTo(-1, -10, -7, -5, -13, 7); c.bezierCurveTo(-18, -8, -17, -26, -9, -34); c.closePath(); },
  caida: c => { c.moveTo(-5, -34); c.bezierCurveTo(16, -38, 33, -22, 29, 21); c.bezierCurveTo(24, 8, 15, 0, 11, -11); c.bezierCurveTo(4, -10, -7, -4, -14, 8); c.bezierCurveTo(-18, -10, -14, -27, -5, -34); c.closePath(); },
  dividida: c => { c.moveTo(8, -34); c.bezierCurveTo(22, -34, 31, -18, 29, 14); c.bezierCurveTo(24, 2, 20, -10, 10, -20); c.bezierCurveTo(4, -10, -6, 0, -14, 16); c.bezierCurveTo(-20, -8, -12, -30, 8, -34); c.closePath(); },
  curta: c => pontas(c, [23, -20, 23, -8, 14, -15, 11, -7, 4, -16, -3, -6, -9, -14, -15, 0, -16, -18, -8, -30, 12, -32, 22, -26], .05, .2),
  rala: c => pontas(c, [20, -24, 24, -4, 14, -20, 4, -28, -8, -24, -13, 4, -16, -14, -6, -32], .08, .1),
  nenhuma: null
};
// Cabelo de trás parado (vai atrás do rosto)
const TRASEIRAS = {
  curto: c => pontas(c, [-10, 2, -10, 20, -17, 10, -21, 25, -23, 8, -33, 18, -28, -4, -30, -20, 0, -20, 10, -10], .05, .3),
  chanel: c => lisa(c, [-6, 0, -8, 24, -20, 31, -36, 25, -38, 2, -33, -22, -10, -30, 10, -20]),
  chanelFrente: c => lisa(c, [16, -14, 28, -14, 29, 8, 25, 25, 18, 24, 20, 6]),
  armado: c => { for (const [x, y, r] of [[-30, 14, 15], [-40, -6, 17], [-38, -28, 16], [-22, 26, 12], [-20, -20, 20]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } },
  nuca: c => lisa(c, [-6, 4, -12, 20, -24, 18, -31, 2, -28, -16, -6, -20]),
  nenhum: null
};

// Desenha uma massa de cabelo: contorno, cor, sombra e brilho.
function massaCabelo(c, formas, H, brilho) {
  c.beginPath();
  for (const f of formas) if (f) f(c);
  c.lineJoin = 'round';
  c.strokeStyle = H.t; c.lineWidth = 5; c.stroke();
  c.fillStyle = H.b; c.fill();
  c.save();
  c.clip();
  c.fillStyle = alfa(H.s, .8);
  c.beginPath(); c.moveTo(-70, 40); c.lineTo(-70, -8); c.quadraticCurveTo(-34, -26, -14, 2); c.quadraticCurveTo(6, 0, 34, -8); c.lineTo(40, 40); c.closePath(); c.fill();
  if (brilho) {
    c.strokeStyle = alfa(H.l, .85); c.lineCap = 'round';
    c.lineWidth = 5; c.beginPath(); c.arc(0, -4, 27, -2.35, -1.75); c.stroke();
    c.lineWidth = 4.4; c.beginPath(); c.arc(0, -4, 27, -1.6, -1.05); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.arc(0, -4, 27, -.92, -.7); c.stroke();
  }
  c.restore();
}

// ---------- rosto ----------
const OLHOS = {
  aguda: { w: 6.4, h: 4.6, w2: 4.4, ang: -.16, cil: 2.7, iris: .62, alt: 0 },
  grande: { w: 6.6, h: 7.2, w2: 4.7, ang: -.03, cil: 2.7, iris: .68, alt: 1 },
  calma: { w: 6.5, h: 3.9, w2: 4.4, ang: .05, cil: 3, iris: .66, alt: .5 },
  felina: { w: 7, h: 5.6, w2: 4.8, ang: -.24, cil: 3, iris: .56, alt: 0, cilio: 1 },
  dama: { w: 6.6, h: 6, w2: 4.6, ang: -.1, cil: 3.2, iris: .64, alt: .5, cilio: 1 },
  velha: { w: 5.4, h: 2.8, w2: 3.6, ang: .1, cil: 2.2, iris: .6, alt: 0 },
  miuda: { w: 4.6, h: 3.6, w2: 3.2, ang: -.08, cil: 2.4, iris: .7, alt: 0 },
  brilho: { w: 6.6, h: 4.2, w2: 4.5, ang: -.2, cil: 2.2, iris: 0, alt: 0 },
  fechada: { w: 6.2, h: 0, w2: 4.4, ang: 0, cil: 2.4, iris: 0, alt: 1 },
  ponto: { w: 2.6, h: 3.4, w2: 2.3, ang: 0, cil: 0, iris: 1, alt: 0 }
};
const EXPRESSOES = [
  { ab: 1, br: 0, boca: 'reta' }, { ab: 1.12, br: -1, boca: 'grito' }, { ab: 0, br: .8, boca: 'dentes', dor: 1 },
  { ab: .75, br: .3, boca: 'riso' }, { ab: 0, br: .4, boca: 'mole' }, { ab: .82, br: -1, boca: 'cerrada' }, { ab: .7, br: -.4, boca: 'o' }
];

function desenhaOlho(c, x, y, w, T, cor, ab, dor, perto) {
  const h = T.h * ab, esc = '#1a0f1e';
  c.save(); c.translate(x, y); c.rotate(T.ang * (perto ? 1 : .8));
  c.lineCap = 'round';
  if (T.h === 0 || ab < .15) {
    c.strokeStyle = esc; c.lineWidth = T.cil || 2.4; c.beginPath();
    if (dor) { c.moveTo(-w * .8, -3); c.lineTo(w * .6, 0); c.lineTo(-w * .8, 3); }
    else { c.moveTo(-w, 0); c.quadraticCurveTo(0, 4.5, w, 0); }
    c.stroke(); c.restore(); return;
  }
  if (!T.cil) { elipse(c, 0, 0, w, h); c.fillStyle = esc; c.fill(); bola(c, w * .3, -h * .35, 1); c.fillStyle = '#fff'; c.fill(); c.restore(); return; }
  c.beginPath();
  c.moveTo(-w, h * .25);
  c.bezierCurveTo(-w * .7, -h * 1.25, w * .55, -h * 1.35, w, -h * .1);
  c.bezierCurveTo(w * .7, h * 1.05, -w * .5, h * 1.2, -w, h * .25);
  c.closePath();
  if (T.iris === 0) { c.fillStyle = cor; c.fill(); c.strokeStyle = esc; c.lineWidth = 1.6; c.stroke(); c.restore(); return; }
  c.fillStyle = '#fdfbff'; c.fill();
  c.save(); c.clip();
  const ir = Math.min(w * T.iris, 4.6), ih = Math.max(ir * 1.18, h * .92);
  elipse(c, w * .14, h * .02, ir, ih); c.fillStyle = mescla(cor, '#0c0716', .45); c.fill();
  elipse(c, w * .14, h * .3, ir * .82, ih * .66); c.fillStyle = cor; c.fill();
  elipse(c, w * .14, h * .05, ir * .42, ih * .48); c.fillStyle = '#120a1a'; c.fill();
  c.fillStyle = 'rgba(20,10,40,.28)'; c.fillRect(-w * 1.2, -h * 1.4, w * 2.6, h * .72);
  c.fillStyle = '#fff'; bola(c, -w * .02 + ir * .2, -h * .38, Math.max(.9, ir * .34)); c.fill();
  bola(c, w * .3, h * .42, Math.max(.5, ir * .18)); c.fill();
  c.restore();
  c.strokeStyle = esc; c.lineWidth = T.cil;
  c.beginPath(); c.moveTo(-w * 1.05, h * .2); c.bezierCurveTo(-w * .7, -h * 1.3, w * .55, -h * 1.4, w * 1.05, -h * .15); c.stroke();
  if (T.cilio) { c.lineWidth = 1.8; c.beginPath(); c.moveTo(-w * .98, -h * .05); c.lineTo(-w * 1.5, -h * .62); c.moveTo(-w * .7, -h * .55); c.lineTo(-w * 1.05, -h * 1.12); c.stroke(); }
  c.lineWidth = .9; c.beginPath(); c.moveTo(-w * .4, h * .98); c.quadraticCurveTo(w * .2, h * 1.15, w * .75, h * .5); c.stroke();
  c.restore();
}

function desenhaBoca(c, tipo, x, y, dama) {
  const esc = '#2a0f1a';
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = esc; c.lineWidth = 1.7;
  c.beginPath();
  if (tipo === 'reta') { c.moveTo(x - 4, y); c.quadraticCurveTo(x, y + (dama ? 1.6 : .4), x + 4.5, y - .6); c.stroke(); }
  else if (tipo === 'cerrada') { c.moveTo(x - 4.5, y + 1); c.quadraticCurveTo(x, y - 1.6, x + 4.5, y + .6); c.stroke(); }
  else if (tipo === 'riso') { c.moveTo(x - 5.5, y - 1.5); c.quadraticCurveTo(x + 1, y + 1, x + 6, y - 3); c.quadraticCurveTo(x + 2, y + 6.5, x - 5.5, y - 1.5); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); }
  else if (tipo === 'grito') {
    c.moveTo(x - 5, y - 3); c.quadraticCurveTo(x + 1, y - 5, x + 6.5, y - 4); c.quadraticCurveTo(x + 7, y + 7, x + .5, y + 8); c.quadraticCurveTo(x - 5, y + 6, x - 5, y - 3); c.closePath();
    c.fillStyle = '#5b1220'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 4, y - 3); c.quadraticCurveTo(x + 1, y - 4.6, x + 5.6, y - 3.7); c.lineTo(x + 5, y - 1.2); c.lineTo(x - 3.6, y - .8); c.closePath(); c.fillStyle = '#fff'; c.fill();
    elipse(c, x + .8, y + 5, 3, 2); c.fillStyle = '#e2606e'; c.fill();
  }
  else if (tipo === 'dentes') { caixa(c, x - 5, y - 2.6, 10.5, 5.6, 2); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(x - 5, y + .2); c.lineTo(x + 5.5, y + .2); c.moveTo(x - 1.5, y - 2.5); c.lineTo(x - 1.5, y + 3); c.moveTo(x + 2, y - 2.5); c.lineTo(x + 2, y + 3); c.stroke(); }
  else if (tipo === 'mole') { c.moveTo(x - 4, y + 1); c.quadraticCurveTo(x - 2, y - 2, x, y + 1); c.quadraticCurveTo(x + 2, y + 3, x + 4, y); c.stroke(); }
  else if (tipo === 'o') { elipse(c, x + 2, y, 3, 3.4); c.fillStyle = '#5b1220'; c.fill(); c.stroke(); }
}

const caminhoRosto = c => {
  c.beginPath(); c.moveTo(-15, 5);
  c.bezierCurveTo(-13, 15, -5, 23, 5, 27.5); c.quadraticCurveTo(10.5, 30, 14.5, 26);
  c.bezierCurveTo(19, 20, 22.5, 13, 22.8, 6); c.quadraticCurveTo(24.4, 1, 23, -5);
  c.bezierCurveTo(22, -23, 9, -31, -4, -30); c.bezierCurveTo(-21, -29, -29, -17, -27, -4);
  c.bezierCurveTo(-26, 3, -20, 8, -15, 5); c.closePath();
};
const caminhoRostoLargo = c => {
  c.beginPath(); c.moveTo(-16, 5);
  c.bezierCurveTo(-15, 18, -8, 27, 4, 29); c.quadraticCurveTo(15, 31, 19, 25);
  c.bezierCurveTo(23, 19, 24, 12, 23.6, 6); c.quadraticCurveTo(24.6, 1, 23, -5);
  c.bezierCurveTo(22, -23, 9, -31, -4, -30); c.bezierCurveTo(-21, -29, -29, -17, -27, -4);
  c.bezierCurveTo(-26, 3, -20, 8, -16, 5); c.closePath();
};

const BARBAS = {
  longa: (c, H, t) => { const s = Math.sin(t * .05) * 2; c.beginPath(); pontas(c, [-15, 4, -17, 22, -8, 24, -6 + s, 52, 4, 30, 8 + s, 60, 13, 30, 22 + s, 46, 21, 20, 25, 12, 22, 8, 14, 15, 9, 13, 4, 16, -4, 14, -10, 6], .02, .3); pinta(c, H.b, H.t, 4); c.strokeStyle = H.s; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, 26); c.lineTo(6 + s, 46); c.moveTo(12, 27); c.lineTo(14 + s, 42); c.stroke(); },
  cheia: (c, H) => { c.beginPath(); pontas(c, [-16, 2, -20, 18, -10, 20, -8, 33, 1, 29, 5, 41, 12, 31, 20, 36, 21, 20, 26, 12, 22.6, 7, 15, 14, 8, 12, 3, 16, -5, 14, -12, 4], .03, .4); pinta(c, H.b, H.t, 4); },
  cavanhaque: (c, H) => { c.beginPath(); pontas(c, [5, 23, 12, 41, 17, 23, 14, 21, 9, 21, 7, 22], .05, .5); pinta(c, H.b, H.t, 3); c.beginPath(); c.moveTo(4, 14); c.quadraticCurveTo(10, 10.5, 18, 13); c.lineWidth = 3; c.strokeStyle = H.b; c.stroke(); },
  bigode: (c, H) => { c.beginPath(); c.moveTo(11, 11); c.bezierCurveTo(4, 11, 0, 18, -9, 13); c.bezierCurveTo(-3, 22, 6, 21, 11, 16); c.bezierCurveTo(15, 21, 23, 20, 28, 12); c.bezierCurveTo(21, 16, 17, 11, 11, 11); c.closePath(); pinta(c, H.b, H.t, 3); },
  tranca: (c, H, t) => { BARBAS.cheia(c, H); const s = Math.sin(t * .06) * 2; for (let i = 0; i < 4; i++) { elipse(c, 6 + s * i * .4, 38 + i * 8, 6 - i * .8, 5.4); pinta(c, i % 2 ? H.s : H.b, H.t, 2.6); } },
  sombra: (c, H) => { c.beginPath(); c.moveTo(-14, 6); c.bezierCurveTo(-12, 16, -4, 23, 5, 27); c.quadraticCurveTo(10, 29.5, 14, 25.5); c.bezierCurveTo(18, 20, 22, 14, 22.6, 8); c.bezierCurveTo(14, 13, 4, 14, -14, 6); c.closePath(); c.fillStyle = alfa(H.b, .38); c.fill(); }
};

// Detalhes do rosto (cicatriz, óculos, pintura...)
const DETALHES = {
  cicatriz: c => { c.strokeStyle = '#a34a4a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-3, -9); c.lineTo(4, 13); c.moveTo(-2.4, 3); c.lineTo(2.6, 1.6); c.stroke(); },
  cicatrizNariz: c => { c.strokeStyle = '#a34a4a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(5, 8); c.lineTo(21, 6); c.stroke(); },
  sardas: (c, L) => { c.fillStyle = alfa(sombra(L.pele), .8); for (const [x, y] of [[-1, 9], [3, 11], [6, 9], [18, 9], [20, 7]]) { bola(c, x, y, .9); c.fill(); } },
  rubor: c => { c.fillStyle = 'rgba(255,90,110,.32)'; elipse(c, 0, 10, 5, 2.6); c.fill(); elipse(c, 19, 9.6, 3, 2.2); c.fill(); },
  tapaolho: c => { c.strokeStyle = '#1a1420'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-26, -12); c.lineTo(22, -5); c.stroke(); elipse(c, 3, 2, 8, 7.5); c.fillStyle = '#1a1420'; c.fill(); },
  oculos: (c, L) => { const k = L.corOculos || '#2b2230'; c.strokeStyle = k; c.lineWidth = 2; bola(c, 3, 2, 8.4); c.fillStyle = 'rgba(220,240,255,.28)'; c.fill(); c.stroke(); elipse(c, 18, 2, 5.4, 7.6); c.fill(); c.stroke(); c.beginPath(); c.moveTo(11, 1); c.lineTo(13, 1); c.moveTo(-5, 0); c.lineTo(-17, -2); c.stroke(); },
  monoculo: c => { c.strokeStyle = '#c99a2e'; c.lineWidth = 2.2; bola(c, 3, 2, 8.2); c.fillStyle = 'rgba(255,250,210,.3)'; c.fill(); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(-3, 8); c.quadraticCurveTo(-8, 20, -13, 26); c.stroke(); },
  tinta: c => { c.fillStyle = '#16202c'; c.beginPath(); c.moveTo(-4, 9); c.quadraticCurveTo(4, 6, 8, 11); c.quadraticCurveTo(2, 14, -6, 12.5); c.closePath(); c.fill(); bola(c, -9, 13, 1.5); c.fill(); },
  riscos: (c, L) => { c.strokeStyle = L.corDetalhe || '#d8402f'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, 9); c.lineTo(5, 8); c.moveTo(-4, 13.5); c.lineTo(4, 12.5); c.stroke(); },
  gota: (c, L) => { c.fillStyle = L.corDetalhe || '#37c5e8'; c.beginPath(); c.moveTo(3, 8); c.quadraticCurveTo(7, 15, 3, 16); c.quadraticCurveTo(-1, 15, 3, 8); c.fill(); },
  losango: (c, L) => { c.fillStyle = L.corDetalhe || '#ffd54a'; c.beginPath(); c.moveTo(10, -19); c.lineTo(13, -14.5); c.lineTo(10, -10); c.lineTo(7, -14.5); c.closePath(); c.fill(); },
  mimica: c => { c.strokeStyle = '#16121c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(3, -11); c.lineTo(3, 13); c.moveTo(17, -9); c.lineTo(17, 11); c.stroke(); c.fillStyle = '#d42a3c'; elipse(c, 11, 18.5, 4, 2); c.fill(); },
  batom: (c, L) => { c.fillStyle = L.corDetalhe || '#c22d4e'; elipse(c, 11.5, 18.6, 4, 1.9); c.fill(); },
  rugas: (c, L) => { c.strokeStyle = sombra(L.pele); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-6, 7); c.quadraticCurveTo(-1, 9.5, 4, 8.6); c.moveTo(6, 13); c.quadraticCurveTo(4, 17, 5, 21); c.moveTo(4, -18); c.lineTo(17, -17); c.moveTo(3, -22); c.lineTo(15, -21.5); c.stroke(); },
  brincos: (c, L) => { c.strokeStyle = L.corDetalhe || '#f2c14a'; c.lineWidth = 2; bola(c, -13, 14, 3.4); c.stroke(); },
  coral: (c, L) => { c.fillStyle = L.corDetalhe || '#ff6f7d'; for (const [x, y, r] of [[-9, 10, 2.6], [-5, 14, 2], [-12, 5, 2], [-1, 17, 1.5]]) { bola(c, x, y, r); c.fill(); } },
  estrelinha: (c, L) => { estrela(c, -2, 12, 4.4, 1.9, 5, -Math.PI / 2); c.fillStyle = L.corDetalhe || '#ffd54a'; c.fill(); },
  dourados: (c, L) => { c.strokeStyle = L.corDetalhe || '#f2c14a'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-6, 9); c.lineTo(2, 12); c.lineTo(-2, 16); c.moveTo(14, -18); c.lineTo(10, -13); c.stroke(); }
};

// Máscaras: vão por cima do rosto e escondem o que precisar
const MASCARAS = {
  pano: (c, L, k) => { c.beginPath(); c.moveTo(-17, 4); c.quadraticCurveTo(2, 8, 23.5, 4); c.bezierCurveTo(23, 14, 19, 21, 14, 27); c.quadraticCurveTo(9, 31, 4, 28); c.bezierCurveTo(-6, 24, -14, 15, -17, 4); c.closePath(); pinta(c, k[0], traco(k[0]), 2); c.strokeStyle = sombra(k[0]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10, 12); c.quadraticCurveTo(4, 15, 19, 12); c.moveTo(-4, 19); c.quadraticCurveTo(6, 21, 16, 18); c.stroke(); },
  veu: (c, L, k) => { c.beginPath(); c.moveTo(-17, 5); c.quadraticCurveTo(4, 9, 23.5, 5); c.quadraticCurveTo(24, 22, 17, 38); c.quadraticCurveTo(2, 42, -9, 34); c.quadraticCurveTo(-16, 20, -17, 5); c.closePath(); c.fillStyle = alfa(k[0], .82); c.fill(); c.strokeStyle = traco(k[0]); c.lineWidth = 1.8; c.stroke(); },
  oni: (c, L, k) => { // meia máscara com presas
    c.beginPath(); c.moveTo(-17, 2); c.quadraticCurveTo(-4, 8, 6, 7); c.lineTo(14, 5); c.lineTo(24.5, 6); c.quadraticCurveTo(26, 18, 18, 27); c.quadraticCurveTo(10, 34, 2, 29); c.quadraticCurveTo(-12, 22, -17, 2); c.closePath(); pinta(c, k[0], traco(k[0]), 2.4);
    c.beginPath(); c.moveTo(-6, 14); c.quadraticCurveTo(8, 20, 23, 13); c.quadraticCurveTo(19, 25, 9, 25); c.quadraticCurveTo(-1, 24, -6, 14); c.closePath(); c.fillStyle = '#1a0a10'; c.fill();
    c.fillStyle = '#fff3d6'; for (const [x, y, d] of [[-1, 17, 7], [5, 18.6, 4], [12, 18.6, 4], [18, 16.5, 7]]) { c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x, y + d); c.lineTo(x + 2, y); c.closePath(); c.fill(); }
    for (const [x, d] of [[2, -8], [15, -8]]) { c.beginPath(); c.moveTo(x - 2, 24); c.lineTo(x, 24 + d); c.lineTo(x + 2, 24); c.closePath(); c.fill(); }
  },
  gas: (c, L, k) => {
    c.beginPath(); c.moveTo(-19, -8); c.quadraticCurveTo(4, -16, 25, -9); c.quadraticCurveTo(29, 8, 21, 24); c.quadraticCurveTo(8, 34, -4, 26); c.quadraticCurveTo(-18, 14, -19, -8); c.closePath(); pinta(c, k[0], traco(k[0]), 2.6);
    for (const [x, r] of [[2, 8.4], [19, 6]]) { bola(c, x, 0, r); pinta(c, '#2b2426', traco(k[0]), 3); bola(c, x, 0, r - 2.2); c.fillStyle = k[1]; c.fill(); c.fillStyle = 'rgba(255,255,255,.65)'; elipse(c, x - 2, -2.6, 2.4, 1.5, -.5); c.fill(); }
    bola(c, 17, 21, 9); pinta(c, mescla(k[0], '#000000', .3), traco(k[0]), 2.6); c.strokeStyle = luz(k[0]); c.lineWidth = 1.4; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(12, 21 + i * 4); c.lineTo(22, 21 + i * 4); c.stroke(); }
  },
  vazia: (c, L, k) => { // máscara lisa e rachada do Guardião
    c.beginPath(); c.moveTo(-18, -20); c.quadraticCurveTo(2, -34, 23, -20); c.quadraticCurveTo(29, 4, 14, 31); c.quadraticCurveTo(8, 35, 3, 31); c.quadraticCurveTo(-19, 12, -18, -20); c.closePath(); pinta(c, k[0], '#120a1a', 2.8);
    c.fillStyle = alfa('#8a86a8', .5); c.beginPath(); c.moveTo(-18, -20); c.quadraticCurveTo(-8, 10, 6, 32); c.quadraticCurveTo(-18, 14, -18, -20); c.fill();
    c.strokeStyle = '#120a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(10, -28); c.lineTo(7, -16); c.lineTo(13, -8); c.lineTo(8, 4); c.lineTo(12, 13); c.lineTo(9, 32); c.stroke();
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(13, -8); c.lineTo(23, -12); c.moveTo(8, 4); c.lineTo(-6, 8); c.moveTo(12, 13); c.lineTo(20, 17); c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = k[1]; c.lineWidth = 1; c.beginPath(); c.moveTo(10, -28); c.lineTo(7, -16); c.lineTo(13, -8); c.lineTo(8, 4); c.lineTo(12, 13); c.lineTo(9, 32); c.stroke(); c.restore();
  },
  visor: (c, L, k, t, e) => { // tela com carinha
    caixa(c, -13, -14, 38, 25, 8); pinta(c, '#14121f', '#0a0812', 3);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = k[1];
    const q = 2.4, px = (x, y, w = 1, h = 1) => c.fillRect(x * q - 6, y * q - 9, w * q - .4, h * q - .4);
    if (e === 2 || e === 4) { for (const x of [0, 7]) { px(x, 1); px(x + 2, 1); px(x + 1, 2); px(x, 3); px(x + 2, 3); } px(4, 6, 4); }
    else if (e === 1 || e === 5) { px(0, 1, 2); px(1, 2, 2); px(8, 1, 2); px(7, 2, 2); px(3, 5, 5); px(3, 6); px(7, 6); }
    else { const p = t % 200 < 8; px(1, p ? 3 : 1, 2, p ? 1 : 3); px(7, p ? 3 : 1, 2, p ? 1 : 3); px(3, 6, 4); px(2, 5); px(7, 5); }
    c.restore();
  },
  sombria: (c, L, k, t, e) => { // rosto na escuridão com um olho só
    caminhoRosto(c); c.fillStyle = '#150c22'; c.fill();
    const ab = e === 2 || e === 4 ? .12 : (t % 170 < 7 ? .1 : 1);
    c.save(); c.translate(9, 1); elipse(c, 0, 0, 12, 8 * ab + .6); c.fillStyle = '#fff6da'; c.fill(); c.lineWidth = 2; c.strokeStyle = k[0]; c.stroke();
    if (ab > .5) { bola(c, 2, 0, 6); c.fillStyle = k[0]; c.fill(); elipse(c, 2, 0, 1.9, 5.4); c.fillStyle = '#120616'; c.fill(); bola(c, 4, -2.6, 1.5); c.fillStyle = '#fff'; c.fill(); }
    c.restore();
  }
};

// ---------- chapéus e enfeites ----------
const CHAPEUS = {
  kasa: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-46, -6); c.quadraticCurveTo(-20, -22, -2, -52); c.quadraticCurveTo(20, -24, 44, -8); c.quadraticCurveTo(0, 6, -46, -6); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.beginPath(); c.moveTo(-46, -6); c.quadraticCurveTo(0, 6, 44, -8); c.quadraticCurveTo(0, -4, -46, -6); c.fillStyle = sombra(k[0]); c.fill(); c.strokeStyle = sombra(k[0]); c.lineWidth = 1.4; for (const x of [-30, -16, -2, 14, 28]) { c.beginPath(); c.moveTo(-2, -50); c.quadraticCurveTo(x * .5, -24, x, -5); c.stroke(); } linha(c, -14, 0, 2, 30, k[1], 2.4); } },
  bandana: { tapa: 1, f(c, L, k, t) { const s = Math.sin(t * .09) * 3; c.beginPath(); c.moveTo(-27, -4); c.lineTo(-46, 6 + s); c.lineTo(-36, 8 + s); c.lineTo(-44, 18 + s); c.lineTo(-24, 2); c.closePath(); pinta(c, sombra(k[0]), traco(k[0]), 3); c.beginPath(); c.moveTo(-28, -4); c.bezierCurveTo(-31, -30, -8, -37, 4, -35); c.bezierCurveTo(18, -33, 26, -20, 25, -11); c.quadraticCurveTo(2, -17, -28, -4); c.closePath(); pinta(c, k[0], traco(k[0]), 4); if (k[1]) { c.fillStyle = k[1]; for (const [x, y] of [[-16, -17], [-4, -26], [9, -23], [18, -16], [-20, -8], [4, -17]]) { bola(c, x, y, 2); c.fill(); } } } },
  testeira: { f(c, L, k, t) { const s = Math.sin(t * .1) * 4; c.beginPath(); c.moveTo(-26, -10); c.quadraticCurveTo(-44, -8 + s, -58, 4 + s); c.quadraticCurveTo(-46, 4 + s, -54, 14 + s); c.quadraticCurveTo(-40, 4, -26, -3); c.closePath(); pinta(c, sombra(k[0]), traco(k[0]), 3); c.beginPath(); c.moveTo(-28, -9); c.quadraticCurveTo(0, -20, 25, -16); c.lineTo(24.6, -8); c.quadraticCurveTo(0, -11, -28, -1); c.closePath(); pinta(c, k[0], traco(k[0]), 2.6); if (k[1]) { c.beginPath(); c.moveTo(11, -19); c.lineTo(17, -13); c.lineTo(12, -6); c.lineTo(6, -12); c.closePath(); pinta(c, k[1], traco(k[1]), 1.8); } } },
  oculosTesta: { f(c, L, k) { c.beginPath(); c.moveTo(-29, -13); c.quadraticCurveTo(0, -30, 26, -22); c.lineWidth = 6; c.strokeStyle = traco(k[0]); c.stroke(); c.lineWidth = 3.4; c.strokeStyle = k[0]; c.stroke(); for (const [x, y, r] of [[3, -24, 8.6], [19, -21, 6.6]]) { bola(c, x, y, r); pinta(c, k[0], traco(k[0]), 3); bola(c, x, y, r - 2.6); c.fillStyle = k[1]; c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; elipse(c, x - 2, y - 2.4, 2.3, 1.4, -.6); c.fill(); } } },
  piloto: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-10, 16); c.quadraticCurveTo(-24, 18, -29, 2); c.bezierCurveTo(-33, -28, -10, -38, 4, -36); c.bezierCurveTo(20, -34, 27, -20, 25, -13); c.quadraticCurveTo(6, -20, -6, -10); c.quadraticCurveTo(-4, 6, -10, 16); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.strokeStyle = sombra(k[0]); c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -36); c.quadraticCurveTo(-10, -22, -12, 8); c.stroke(); CHAPEUS.oculosTesta.f(c, L, [k[1], k[2]]); } },
  largo: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-22, -18); c.quadraticCurveTo(-24, -46, -8, -48); c.quadraticCurveTo(4, -42, 14, -48); c.quadraticCurveTo(26, -42, 22, -20); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.beginPath(); c.moveTo(-22, -26); c.quadraticCurveTo(0, -18, 23, -27); c.lineTo(22.4, -19); c.quadraticCurveTo(0, -11, -22, -18); c.closePath(); c.fillStyle = k[1]; c.fill(); c.beginPath(); c.moveTo(-50, -10); c.quadraticCurveTo(-30, -25, 0, -21); c.quadraticCurveTo(30, -25, 48, -13); c.quadraticCurveTo(24, -7, 0, -8); c.quadraticCurveTo(-26, -4, -50, -10); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.beginPath(); c.moveTo(-50, -10); c.quadraticCurveTo(-24, -10, 0, -12); c.quadraticCurveTo(26, -12, 48, -13); c.quadraticCurveTo(24, -7, 0, -8); c.quadraticCurveTo(-26, -4, -50, -10); c.fillStyle = sombra(k[0]); c.fill(); } },
  bicorne: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-44, -8); c.quadraticCurveTo(-30, -24, -20, -44); c.quadraticCurveTo(2, -60, 24, -42); c.quadraticCurveTo(32, -24, 42, -14); c.quadraticCurveTo(24, -12, 6, -14); c.quadraticCurveTo(-18, -14, -44, -8); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.strokeStyle = k[1]; c.lineWidth = 3; c.beginPath(); c.moveTo(-41, -11); c.quadraticCurveTo(-28, -26, -18, -42); c.quadraticCurveTo(2, -56, 22, -40); c.quadraticCurveTo(30, -24, 39, -16); c.stroke(); bola(c, 8, -30, 6); pinta(c, k[2] || '#d84040', traco(k[1]), 2); bola(c, 8, -30, 2.4); c.fillStyle = k[1]; c.fill(); } },
  pluma: { f(c, L, k, t) { const s = Math.sin(t * .07) * 3; c.beginPath(); c.moveTo(-14, -26); c.bezierCurveTo(-30, -56, -56, -56, -66 + s, -30 + s); c.bezierCurveTo(-52, -40, -34, -30, -12, -18); c.closePath(); pinta(c, k[0], traco(k[0]), 3); c.strokeStyle = luz(k[0]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-15, -23); c.bezierCurveTo(-30, -46, -48, -46, -60 + s, -34 + s); c.stroke(); } },
  capuz: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-14, 32); c.bezierCurveTo(-40, 26, -46, -14, -30, -34); c.quadraticCurveTo(-10, -56, 18, -40); c.quadraticCurveTo(33, -28, 30, -6); c.quadraticCurveTo(26, -22, 8, -24); c.bezierCurveTo(-14, -24, -18, -4, -12, 14); c.quadraticCurveTo(-8, 26, -2, 32); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.fillStyle = sombra(k[0]); c.beginPath(); c.moveTo(-14, 32); c.bezierCurveTo(-36, 24, -40, -8, -30, -26); c.bezierCurveTo(-30, 0, -24, 18, -8, 28); c.closePath(); c.fill(); if (k[1]) { c.strokeStyle = k[1]; c.lineWidth = 3; c.beginPath(); c.moveTo(30, -6); c.quadraticCurveTo(26, -22, 8, -24); c.bezierCurveTo(-14, -24, -18, -4, -12, 14); c.quadraticCurveTo(-8, 26, -2, 32); c.stroke(); } } },
  escafandro: { tapa: 2, f(c, L, k, t) { bola(c, 2, -3, 37); pinta(c, k[0], traco(k[0]), 4.4); c.save(); c.clip(); c.fillStyle = sombra(k[0]); c.beginPath(); c.arc(-14, 12, 38, .6, 4); c.fill(); c.fillStyle = alfa(luz(k[0]), .8); elipse(c, 14, -29, 15, 5, -.2); c.fill(); c.restore(); caixa(c, -24, 26, 52, 12, 4); pinta(c, k[1], traco(k[0]), 3); for (const x of [-16, -4, 8, 20]) { bola(c, x, 32, 2.6); c.fillStyle = luz(k[1]); c.fill(); } bola(c, 14, -2, 20); pinta(c, k[1], traco(k[0]), 3.4); bola(c, 14, -2, 14.5); c.fillStyle = '#0b2230'; c.fill(); const p = .65 + Math.sin(t * .06) * .2; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = alfa(k[2], p); bola(c, 18, -1, 4.6); c.fill(); bola(c, 8, -1, 4.6); c.fill(); c.fillStyle = alfa(k[2], .25); bola(c, 13, -1, 13); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.4; c.beginPath(); c.arc(14, -2, 11, 3.6, 4.6); c.stroke(); c.strokeStyle = traco(k[0]); c.lineWidth = 2.6; for (const d of [-7, 7]) { c.beginPath(); c.moveTo(14 + d, -18); c.lineTo(14 + d, 14); c.stroke(); } bola(c, -20, -8, 7); pinta(c, k[1], traco(k[0]), 3); caixa(c, -6, -48, 14, 9, 3); pinta(c, k[1], traco(k[0]), 3); } },
  elmo: { tapa: 2, f(c, L, k) { c.beginPath(); c.moveTo(-26, 18); c.quadraticCurveTo(-34, -10, -26, -26); c.quadraticCurveTo(-8, -44, 14, -36); c.quadraticCurveTo(28, -26, 28, -4); c.lineTo(24, 26); c.quadraticCurveTo(10, 36, -4, 30); c.closePath(); pinta(c, k[0], traco(k[0]), 4.2); c.fillStyle = sombra(k[0]); c.beginPath(); c.moveTo(-26, 18); c.quadraticCurveTo(-34, -10, -26, -26); c.quadraticCurveTo(-16, 6, 2, 31); c.quadraticCurveTo(-14, 28, -26, 18); c.fill(); c.beginPath(); c.moveTo(-6, -3); c.lineTo(28, -7); c.lineTo(27, 3); c.lineTo(17, 5); c.lineTo(16, 24); c.lineTo(11, 24); c.lineTo(11, 6); c.lineTo(-5, 7); c.closePath(); c.fillStyle = '#120c18'; c.fill(); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = k[2]; elipse(c, 2, 1, 4.4, 2); c.fill(); elipse(c, 20, -1, 3.4, 2); c.fill(); c.restore(); c.beginPath(); c.moveTo(-20, -30); c.quadraticCurveTo(-4, -60, 22, -40); c.quadraticCurveTo(4, -44, -8, -26); c.closePath(); pinta(c, k[1], traco(k[1]), 3.4); } },
  boina: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-28, -12); c.bezierCurveTo(-50, -28, -34, -48, -8, -46); c.bezierCurveTo(16, -46, 34, -34, 25, -16); c.quadraticCurveTo(0, -24, -28, -12); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.fillStyle = sombra(k[0]); c.beginPath(); c.moveTo(-28, -12); c.bezierCurveTo(-46, -24, -38, -34, -30, -36); c.quadraticCurveTo(-28, -22, 25, -18); c.quadraticCurveTo(0, -24, -28, -12); c.fill(); linha(c, -6, -46, -4, -53, traco(k[0]), 3.4); } },
  quepe: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-28, -12); c.bezierCurveTo(-38, -34, -20, -46, 2, -44); c.bezierCurveTo(24, -44, 32, -34, 25, -16); c.quadraticCurveTo(-2, -22, -28, -12); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.beginPath(); c.moveTo(-28, -17); c.quadraticCurveTo(-2, -29, 26, -23); c.lineTo(25, -14); c.quadraticCurveTo(-2, -20, -28, -9); c.closePath(); c.fillStyle = k[1]; c.fill(); c.beginPath(); c.moveTo(8, -18); c.quadraticCurveTo(28, -22, 43, -9); c.quadraticCurveTo(28, -12, 9, -9); c.closePath(); pinta(c, '#2a2433', '#120c18', 3); caixa(c, 6, -36, 13, 9, 2); pinta(c, '#fff', traco(k[0]), 1.8); c.strokeStyle = traco(k[0]); c.lineWidth = 1.4; c.beginPath(); c.moveTo(6, -36); c.lineTo(12.5, -30.5); c.lineTo(19, -36); c.stroke(); } },
  cartola: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-22, -20); c.lineTo(-27, -64); c.quadraticCurveTo(0, -72, 25, -66); c.lineTo(21, -24); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.fillStyle = sombra(k[0]); c.beginPath(); c.moveTo(-22, -20); c.lineTo(-27, -64); c.lineTo(-14, -67); c.lineTo(-10, -20); c.fill(); c.beginPath(); c.moveTo(-23, -30); c.quadraticCurveTo(0, -24, 22, -32); c.lineTo(21, -23); c.quadraticCurveTo(0, -15, -22, -20); c.closePath(); c.fillStyle = k[1]; c.fill(); c.beginPath(); c.moveTo(-37, -15); c.quadraticCurveTo(-2, -28, 35, -19); c.quadraticCurveTo(0, -8, -37, -15); c.closePath(); pinta(c, k[0], traco(k[0]), 4); desenhaEngrenagem(c, 13, -30, 9, 8, k[2] || '#e0b04a', 0); } },
  coco: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-25, -17); c.bezierCurveTo(-28, -54, 24, -56, 24, -20); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.beginPath(); c.moveTo(-25, -24); c.quadraticCurveTo(0, -18, 24, -27); c.lineTo(24, -19); c.quadraticCurveTo(0, -11, -25, -16); c.closePath(); c.fillStyle = k[1]; c.fill(); c.beginPath(); c.moveTo(-37, -14); c.quadraticCurveTo(0, -26, 36, -18); c.quadraticCurveTo(0, -8, -37, -14); c.closePath(); pinta(c, k[0], traco(k[0]), 4); } },
  turbante: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-29, -6); c.bezierCurveTo(-46, -30, -24, -56, 2, -54); c.bezierCurveTo(30, -52, 36, -26, 25, -10); c.quadraticCurveTo(0, -18, -29, -6); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.strokeStyle = sombra(k[0]); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-34, -18); c.quadraticCurveTo(-6, -30, 26, -13); c.moveTo(-34, -32); c.quadraticCurveTo(0, -42, 29, -22); c.moveTo(-22, -48); c.quadraticCurveTo(4, -50, 27, -34); c.stroke(); bola(c, 13, -27, 5.6); pinta(c, k[1], traco(k[1]), 2.2); bola(c, 11.6, -28.6, 1.8); c.fillStyle = '#fff'; c.fill(); } },
  lencoCabeca: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(4, 34); c.bezierCurveTo(-30, 36, -42, 2, -33, -20); c.bezierCurveTo(-22, -44, 16, -44, 25, -18); c.quadraticCurveTo(28, -8, 25, -2); c.quadraticCurveTo(22, -20, 6, -21); c.bezierCurveTo(-14, -20, -17, 2, -11, 14); c.quadraticCurveTo(-4, 26, 9, 31); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.strokeStyle = sombra(k[0]); c.lineWidth = 2.2; c.beginPath(); c.moveTo(-30, -14); c.quadraticCurveTo(-30, 14, -8, 30); c.moveTo(-22, -26); c.quadraticCurveTo(-26, 4, -10, 20); c.stroke(); c.strokeStyle = k[1]; c.lineWidth = 2.4; c.beginPath(); c.moveTo(25, -4); c.quadraticCurveTo(22, -21, 6, -22); c.bezierCurveTo(-15, -21, -18, 2, -12, 14); c.stroke(); } },
  fones: { f(c, L, k) { c.beginPath(); c.arc(-1, -6, 34, -2.6, -.75); c.lineWidth = 9; c.strokeStyle = traco(k[0]); c.stroke(); c.lineWidth = 5; c.strokeStyle = k[0]; c.stroke(); elipse(c, -14, 3, 9, 12); pinta(c, k[0], traco(k[0]), 3.4); elipse(c, -14, 3, 5, 7.6); c.fillStyle = k[1]; c.fill(); } },
  antenas: { f(c, L, k, t) { for (const [x, d] of [[-2, -1], [10, 1]]) { const s = Math.sin(t * .08 + d) * 3; c.beginPath(); c.moveTo(x, -32); c.quadraticCurveTo(x + d * 4, -56, x + d * 22 + s, -66); c.lineWidth = 5; c.strokeStyle = traco(k[0]); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = k[0]; c.stroke(); c.save(); c.translate(x + d * 13 + s * .5, -58); c.rotate(d * .62); c.beginPath(); c.moveTo(0, 16); c.quadraticCurveTo(-9, 0, 0, -18); c.quadraticCurveTo(9, 0, 0, 16); c.closePath(); pinta(c, k[1] || luz(k[0]), traco(k[0]), 3); c.strokeStyle = k[0]; c.lineWidth = 1.5; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(0, i * 5 + 3); c.lineTo(-5, i * 5 - 2); c.moveTo(0, i * 5 + 3); c.lineTo(5, i * 5 - 2); } c.stroke(); linha(c, 0, 16, 0, -16, k[0], 1.8); c.restore(); } } },
  flores: { f(c, L, k) { for (const [x, y, r] of [[-20, -26, 9], [-27, -11, 7], [-8, -35, 7]]) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; elipse(c, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .52, r * .42, a); pinta(c, k[0], traco(k[0]), 2); } for (let i = 0; i < 5; i++) { const a = i * TAU / 5; elipse(c, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .52, r * .42, a); c.fillStyle = k[0]; c.fill(); } bola(c, x, y, r * .34); c.fillStyle = k[1]; c.fill(); } } },
  agulhas: { f(c) { for (const [a, b, d, e] of [[-34, -52, -4, -30], [-40, -28, -8, -50]]) { linha(c, a, b, d, e, '#3a2838', 5); linha(c, a, b, d, e, '#e8d3a8', 2.6); bola(c, a, b, 3.4); pinta(c, '#e0527a', '#3a2838', 2); } } },
  aro: { f(c, L, k, t) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = alfa(k[0], .35); c.lineWidth = 9; elipse(c, -8, -30, 30, 26, -.3); c.stroke(); c.strokeStyle = k[0]; c.lineWidth = 3; c.stroke(); bola(c, 10 + Math.cos(t * .02) * 3, -50, 4.6); c.fillStyle = '#fff'; c.fill(); c.restore(); }, tras: 1 },
  rosacea: { tras: 1, f(c, L, k) { const n = 10; for (let i = 0; i < n; i++) { const a = i * TAU / n; c.beginPath(); c.moveTo(-8, -10); c.arc(-8, -10, 46, a, a + TAU / n); c.closePath(); pinta(c, alfa(k[i % k.length], .85), '#2a2036', 2.6); } bola(c, -8, -10, 30); c.strokeStyle = '#2a2036'; c.lineWidth = 3; c.stroke(); } },
  coroaCoral: { f(c, L, k) { c.lineCap = 'round'; for (const pass of [[8, traco(k[0])], [4.4, k[0]]]) { c.strokeStyle = pass[1]; c.lineWidth = pass[0]; c.beginPath(); for (const [x, y, a] of [[-16, -30, -2.1], [-2, -34, -1.65], [13, -30, -1.1]]) { const X = x + Math.cos(a) * 20, Y = y + Math.sin(a) * 20; c.moveTo(x, y); c.lineTo(X, Y); c.lineTo(X + Math.cos(a - .7) * 13, Y + Math.sin(a - .7) * 13); c.moveTo(X, Y); c.lineTo(X + Math.cos(a + .6) * 15, Y + Math.sin(a + .6) * 15); c.moveTo((x + X) / 2, (y + Y) / 2); c.lineTo((x + X) / 2 + Math.cos(a + 1) * 11, (y + Y) / 2 + Math.sin(a + 1) * 11); } c.stroke(); } } },
  vela: { tapa: 1, f(c, L, k, t) { CHAPEUS.largo.f(c, L, k); caixa(c, 26, -30, 8, 12, 2); pinta(c, '#f6ecd2', '#4a3b2a', 2.4); const s = Math.sin(t * .3) * 1.5; c.save(); c.globalCompositeOperation = 'lighter'; elipse(c, 30 + s * .3, -38, 4, 8); c.fillStyle = '#ffb03a'; c.fill(); elipse(c, 30, -36, 2, 4); c.fillStyle = '#fff6c0'; c.fill(); bola(c, 30, -37, 16); c.fillStyle = 'rgba(255,170,60,.18)'; c.fill(); c.restore(); } },
  dado: { tapa: 1, f(c, L, k) { CHAPEUS.largo.f(c, L, k); c.save(); c.translate(-14, -36); c.rotate(-.3); caixa(c, -7, -7, 14, 14, 3); pinta(c, '#fff', '#2a1430', 2.4); c.fillStyle = '#d42a4c'; for (const [x, y] of [[-3, -3], [3, 3], [0, 0]]) { bola(c, x, y, 1.6); c.fill(); } c.restore(); } },
  faisca: { f(c, L, k, t) { const s = Math.sin(t * .1) * 3; c.beginPath(); c.moveTo(-10, -36); c.quadraticCurveTo(-18, -56, -32 + s, -58); c.lineWidth = 6; c.strokeStyle = '#3a2216'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#d9b98a'; c.stroke(); c.save(); c.globalCompositeOperation = 'lighter'; estrela(c, -33 + s, -58, 10 + Math.random() * 5, 3, 6, t * .3); c.fillStyle = '#ffd23a'; c.fill(); bola(c, -33 + s, -58, 3.4); c.fillStyle = '#fff'; c.fill(); c.restore(); } },
  capacete: { tapa: 1, f(c, L, k) { c.beginPath(); c.moveTo(-29, -6); c.bezierCurveTo(-34, -36, -10, -46, 4, -44); c.bezierCurveTo(24, -42, 30, -24, 27, -11); c.quadraticCurveTo(0, -20, -29, -6); c.closePath(); pinta(c, k[0], traco(k[0]), 4); c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(0, -20, 34, -12); c.lineTo(33, -6); c.quadraticCurveTo(0, -12, -33, 3); c.closePath(); pinta(c, k[1], traco(k[0]), 3); c.beginPath(); c.moveTo(-8, -44); c.quadraticCurveTo(-3, -56, 10, -44); c.lineTo(8, -20); c.lineTo(-4, -18); c.closePath(); pinta(c, k[1], traco(k[0]), 3); } }
};

function desenhaEngrenagem(c, x, y, r, n, cor, g) {
  c.beginPath();
  for (let i = 0; i < n * 4; i++) { const a = g + i * TAU / (n * 4), R = (i % 4 === 1 || i % 4 === 2) ? r * 1.24 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R); }
  c.closePath(); pinta(c, cor, traco(cor), Math.max(1.6, r * .16));
  bola(c, x, y, r * .62); c.fillStyle = sombra(cor); c.fill();
  bola(c, x, y, r * .3); c.fillStyle = traco(cor); c.fill();
}

// Parte de trás: cabelo parado que fica atrás do rosto e do pescoço.
function desenhaCabecaTras(c, L, t) {
  const h = L.chapeu && CHAPEUS[L.chapeu.t];
  if (h && h.tras) h.f(c, L, L.chapeu.c, t);
  if (h && h.tapa === 2) return;
  const f = TRASEIRAS[L.tras];
  if (f) massaCabelo(c, [f], { b: L.H.s, s: mescla(L.H.s, '#0c0716', .25), l: L.H.b, t: L.H.t }, 0);
}

// Frente completa da cabeça. e = índice da expressão, t = tempo (piscar, balançar)
function desenhaCabeca(c, L, e, t) {
  const E = EXPRESSOES[e] || EXPRESSOES[0], P = L.P, H = L.H;
  const ch = L.chapeu && CHAPEUS[L.chapeu.t], tapa = ch ? ch.tapa || 0 : 0;
  c.lineJoin = 'round';
  if (tapa < 2) {
    (L.rostoLargo ? caminhoRostoLargo : caminhoRosto)(c); pinta(c, P.b, P.t, 5);
    c.save(); (L.rostoLargo ? caminhoRostoLargo : caminhoRosto)(c); c.clip();
    c.fillStyle = P.s; c.beginPath(); c.moveTo(-30, -20); c.lineTo(-6, -10); c.bezierCurveTo(-10, 8, 0, 21, 14, 31); c.lineTo(-30, 34); c.closePath(); c.fill();
    if (L.franja !== 'nenhuma' || tapa) { c.fillStyle = alfa(P.s, .75); c.fillRect(-12, -30, 40, 21); }
    c.restore();
    // orelha
    if (!L.semOrelha && !(tapa === 1 && (L.chapeu.t === 'capuz' || L.chapeu.t === 'lencoCabeca'))) {
      c.beginPath(); c.moveTo(-11, -4); c.bezierCurveTo(-20, -10, -23, 0, -18, 7); c.quadraticCurveTo(-14, 11, -10, 8); c.closePath(); pinta(c, P.b, P.t, 2.4);
      c.strokeStyle = P.s; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-13, -2); c.quadraticCurveTo(-18, -2, -15, 5); c.stroke();
    }
    const m = L.mascara, cobre = m && (m.t === 'gas' || m.t === 'vazia' || m.t === 'visor' || m.t === 'sombria');
    if (!cobre) {
      const T = OLHOS[L.olho] || OLHOS.aguda;
      const pisca = !E.dor && t % 230 < 7 ? .08 : 1, ab = E.ab * pisca * (L.olho === 'fechada' ? 0 : 1);
      desenhaOlho(c, 3.5, 2 - T.alt, T.w, T, L.corOlho, ab, E.dor, 1);
      if (!L.caolho) desenhaOlho(c, 18, 2 - T.alt, T.w2, T, L.corOlho, ab, E.dor, 0);
      // sobrancelhas
      const sb = L.sobrancelha || 2.6, cs = L.corSob || mescla(H.b, '#0c0716', .3), dy = -9.5 - T.h * .35 - T.alt;
      c.strokeStyle = cs; c.lineCap = 'round'; c.lineWidth = sb;
      const inc = E.br * 3 + (T.ang < -.12 ? -1.2 : 0);
      c.beginPath(); c.moveTo(-4, dy + inc * .4 + 1.4); c.quadraticCurveTo(3, dy - 2.4 - inc * .1, 9.6, dy - inc); c.stroke();
      c.lineWidth = sb * .9; c.beginPath(); c.moveTo(14.4, dy - inc); c.quadraticCurveTo(18, dy - 1.8, 22.4, dy + inc * .3 + .6); c.stroke();
      // nariz
      c.strokeStyle = P.s; c.lineWidth = 1.8; c.beginPath(); c.moveTo(13.6, 7); c.quadraticCurveTo(16.6, 10.6, 12.6, 11.4); c.stroke();
      if (!m || m.t !== 'pano' && m.t !== 'veu' && m.t !== 'oni') desenhaBoca(c, E.boca, 10.5, 18.2, L.dama);
    }
    for (const d of L.detalhes) if (DETALHES[d]) DETALHES[d](c, L, t);
    if (L.barba) BARBAS[L.barba.t](c, L.Hb, t);
    if (m) MASCARAS[m.t](c, L, m.c, t, e);
    const fs = [];
    if (tapa < 1 && TOPOS[L.topo]) fs.push(TOPOS[L.topo]);
    else if (tapa === 1 && TOPOS[L.topo] && L.chapeu.t !== 'capuz' && L.chapeu.t !== 'lencoCabeca') fs.push(TOPOS.raspado);
    if (FRANJAS[L.franja] && !(tapa === 1 && L.chapeu.t === 'capuz' && !L.franjaFora)) fs.push(FRANJAS[L.franja]);
    if (L.tras === 'chanel') fs.push(TRASEIRAS.chanelFrente);
    if (fs.length) massaCabelo(c, fs, H, tapa ? 0 : L.topo !== 'raspado');
    if (L.cabeloPonta && fs.length) { // pontas de outra cor
      c.save(); c.beginPath(); for (const f of fs) f(c); c.clip(); c.fillStyle = L.cabeloPonta; c.globalAlpha = .9;
      c.beginPath(); c.rect(-80, -80, 160, 160); c.moveTo(34, -6); c.arc(-1, -6, 35, 0, TAU); c.fill('evenodd'); c.restore();
    }
  }
  if (ch && !ch.tras) ch.f(c, L, L.chapeu.c, t);
  for (const x of L.enfeites) { const o = CHAPEUS[x.t]; if (o) o.f(c, L, x.c || [], t); }
}
