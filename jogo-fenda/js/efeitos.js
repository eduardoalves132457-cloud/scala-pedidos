'use strict';
// Partículas, choques, anéis, poeira, clarões e tremores. Tudo em coordenadas da arena (chão em y = 0).

// ---------- brilho pronto (evita criar degradê a cada quadro) ----------
const _brilhos = new Map();
function brilho(cor) {
  let k = _brilhos.get(cor);
  if (!k) {
    k = tela(128, 128); const c = k.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64), q = rgb(cor), f = a => `rgba(${q[0]},${q[1]},${q[2]},${a})`;
    g.addColorStop(0, f(1)); g.addColorStop(.22, f(.72)); g.addColorStop(.5, f(.26)); g.addColorStop(1, f(0)); c.fillStyle = g; c.fillRect(0, 0, 128, 128); _brilhos.set(cor, k);
  }
  return k;
}
function luzEm(c, x, y, r, cor, a = 1, ry) {
  if (a <= 0 || r <= 0) return; const g = c.globalCompositeOperation, h = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = h * Math.min(1, a);
  c.drawImage(brilho(cor), x - r, y - (ry || r), r * 2, (ry || r) * 2); c.globalAlpha = h; c.globalCompositeOperation = g;
}
// Risco afinado nas pontas
function fuso(c, x0, y0, x1, y1, w, cor) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d * w, ny = dx / d * w, mx = mist(x0, x1, .68), my = mist(y0, y1, .68);
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(mx + nx, my + ny); c.lineTo(x1, y1); c.lineTo(mx - nx, my - ny); c.closePath(); c.fillStyle = cor; c.fill();
}
// Raio quebrado entre dois pontos
function relampago(c, x0, y0, x1, y1, amp, cores, lw, s = 0) {
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 34)), a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, p = [[x0, y0]];
  for (let i = 1; i < n; i++) { const k = i / n, d = (Math.abs(Math.sin((i + s) * 78.233 + s * 12.9898) * 43758.5453) % 1 - .5) * 2 * amp; p.push([mist(x0, x1, k) + Math.cos(a) * d, mist(y0, y1, k) + Math.sin(a) * d]); }
  p.push([x1, y1]); c.lineJoin = 'miter'; c.lineCap = 'round';
  for (const [cor, w] of [[cores[2], 3.2], [cores[1], 2], [cores[0], .9]]) { poligono(c, p, false); c.strokeStyle = cor; c.lineWidth = lw * w; c.stroke(); }
  return p;
}

// ---------- desenho de cada tipo de partícula (k = 0 nasce, 1 some) ----------
const MASSA = { chama: 1, fumo: 1, gota: 1 }; // desenhadas em camadas, para virar uma mancha só, com contorno
const DP = {
  risco(c, p, k) { const e = 1 - k; fuso(c, p.x - p.vx * p.l * e, p.y - p.vy * p.l * e, p.x + p.vx * .4, p.y + p.vy * .4, p.r * .42 * e + .5, p.cor); },
  faisca(c, p, k) { const e = 1 - k * k; c.beginPath(); c.moveTo(p.x - p.vx * 2.1 * e, p.y - p.vy * 2.1 * e); c.lineTo(p.x, p.y); c.strokeStyle = p.cor; c.lineWidth = Math.max(.8, p.r * .32 * e); c.stroke(); },
  brasa(c, p, k) { bola(c, p.x, p.y, p.r * .34 * (1 - k)); c.fillStyle = p.cor; c.fill(); },
  graos(c, p, k) { c.globalAlpha = 1 - k * k; c.fillStyle = p.cor; c.fillRect(p.x, p.y, p.r * .32, p.r * .32); c.globalAlpha = 1; },
  brilho(c, p, k) { luzEm(c, p.x, p.y, p.r * (1.5 - k * .6), p.cor, .9 * (1 - k)); bola(c, p.x, p.y, p.r * .26 * (1 - k)); c.fillStyle = '#ffffff'; c.fill(); },
  bolha(c, p, k) { const r = p.r * .55 * Math.min(1, k * 6) * (k > .9 ? 1.2 : 1); bola(c, p.x + Math.sin(p.t * .15 + p.a) * 3, p.y, r); c.strokeStyle = p.cor; c.lineWidth = 2.2; c.globalAlpha = k > .9 ? .3 : .95; c.stroke(); c.globalAlpha = 1; bola(c, p.x - r * .32, p.y - r * .34, r * .2); c.fillStyle = '#ffffff'; c.fill(); },
  folha(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.cos(p.t * .2 + p.a) * .7 + .3); const r = p.r * .75 * (1 - k * k * .8); c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * .8, r, 0); c.quadraticCurveTo(0, r * .8, -r, 0); pinta(c, p.cor, p.lin, 1.8); c.restore(); },
  caco(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); const r = p.r * .72 * (1 - k * k); c.beginPath(); c.moveTo(r, 0); c.lineTo(-r * .6, r * .55); c.lineTo(-r * .35, -r * .7); c.closePath(); pinta(c, p.cor, p.lin, 1.8); c.beginPath(); c.moveTo(r * .7, 0); c.lineTo(-r * .3, r * .2); c.lineTo(-r * .2, -r * .4); c.closePath(); c.fillStyle = alfa('#ffffff', .55); c.fill(); c.restore(); },
  lasca(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); const r = p.r * .7 * (1 - k * k); c.beginPath(); c.moveTo(r, r * .1); c.lineTo(-r, r * .3); c.lineTo(-r * .8, -r * .3); c.closePath(); pinta(c, p.cor, p.lin, 1.8); c.restore(); },
  pedra(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); const r = p.r * .62 * (1 - k * k * k); poligono(c, [[r, -.1 * r], [.4 * r, r * .8], [-r * .7, r * .6], [-r, -.3 * r], [-.1 * r, -r]]); pinta(c, p.cor, p.lin, 2); poligono(c, [[r * .7, -.2 * r], [-r * .6, -.25 * r], [-.1 * r, -r * .8]]); c.fillStyle = alfa('#ffffff', .28); c.fill(); c.restore(); },
  quadrado(c, p, k) { const r = Math.max(2, Math.round(p.r * .7 * (1 - k * .7) / 3) * 3), q = 3; c.fillStyle = p.cor; c.fillRect(Math.round(p.x / q) * q - r / 2, Math.round(p.y / q) * q - r / 2, r, r); },
  papel(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, Math.cos(p.t * .22 + p.a * 2)); const r = p.r * .8 * (1 - k * k * k); caixa(c, -r * .7, -r * .5, r * 1.4, r); pinta(c, p.cor, p.lin, 1.6); c.restore(); },
  floco(c, p, k) { c.globalAlpha = 1 - k * k; bola(c, p.x + Math.sin(p.t * .1 + p.a) * 5, p.y, p.r * .3); c.fillStyle = p.cor; c.fill(); c.globalAlpha = 1; },
  estrela(c, p, k) { estrela(c, p.x, p.y, p.r * (1 - k * k), p.r * .24 * (1 - k), 4, p.a * .3); c.fillStyle = p.cor; c.fill(); },
  fagulha(c, p, k) { fuso(c, p.x - p.vx * 3.4 * (1 - k), p.y - p.vy * 3.4 * (1 - k), p.x, p.y, p.r * .2, p.cor); if (k > .5) { estrela(c, p.x, p.y, p.r * .6 * (1 - k) * 2, p.r * .1, 4, p.t * .3); c.fillStyle = '#ffffff'; c.fill(); } },
  moeda(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a * .3); c.scale(Math.cos(p.t * .3 + p.a), 1); bola(c, 0, 0, p.r * .55); pinta(c, p.cor, p.lin, 2); bola(c, 0, 0, p.r * .34); c.strokeStyle = alfa('#ffffff', .8); c.lineWidth = 1.5; c.stroke(); c.restore(); },
  dente(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); const r = p.r * .6 * (1 - k * k); estrela(c, 0, 0, r, r * .72, 7); pinta(c, p.cor, p.lin, 1.8); bola(c, 0, 0, r * .3); c.fillStyle = p.lin; c.fill(); c.restore(); },
  pluma(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a + Math.sin(p.t * .1) * .5); const r = p.r * (1 - k * k); c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * .2, -r * .5, r, -r * .1); c.quadraticCurveTo(0, r * .35, -r, 0); pinta(c, p.cor, p.lin, 1.6); c.restore(); },
  fiapo(c, p, k) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); const r = p.r * (1 - k * .6); c.globalAlpha = 1 - k * k; c.beginPath(); c.moveTo(-r, 0); c.bezierCurveTo(-r * .3, -r * .8, r * .3, r * .8, r, 0); c.strokeStyle = p.cor; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; c.restore(); },
  zigue(c, p, k) { const e = p.r * 1.3 * (1 - k * .5), a = p.a; c.globalAlpha = 1 - k * k; relampago(c, p.x, p.y, p.x + Math.cos(a) * e * 1.6, p.y + Math.sin(a) * e * 1.6, e * .34, p.cs, 1.1, (p.t >> 1) + p.a); c.globalAlpha = 1; },
  anel(c, p, k) { bola(c, p.x, p.y, p.r * (.3 + k * 1.3)); c.strokeStyle = p.cor; c.lineWidth = 3 * (1 - k) + .4; c.stroke(); },
  sopro(c, p, k) { const e = 1 - k, a = Math.atan2(p.vy, p.vx), s = p.r * 2.2; c.save(); c.translate(p.x, p.y); c.rotate(a); c.globalAlpha = e; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * .22, s * .7, 0); c.quadraticCurveTo(s * 1.05, s * .26, s * .72, s * .3); c.strokeStyle = p.cor; c.lineWidth = Math.max(1, p.r * .22 * e + 1); c.stroke(); c.globalAlpha = 1; c.restore(); }
};
const GRAV_P = { gota: .55, faisca: .32, pedra: .6, lasca: .5, caco: .45, moeda: .5, dente: .5, brasa: -.05, chama: -.12, bolha: -.07, floco: .05, folha: .06, papel: .07, pluma: .05, graos: .05, fagulha: .16, fiapo: .1, quadrado: .3 };
const FREIO_P = { risco: .86, faisca: .95, brilho: .9, fumo: .9, chama: .92, folha: .93, papel: .92, pluma: .92, floco: .96, estrela: .9, graos: .93, fagulha: .95, sopro: .92, fiapo: .93, zigue: .86, anel: .9, bolha: .94 };

class Efeitos {
  constructor() { this.p = []; this.aneis = []; this.choques = []; this.riscos = []; this.textos = []; this.marcas = []; this.tremor = 0; this.tx = this.ty = 0; this.clarao = 0; this.corClarao = '#ffffff'; this.zoom = 0; this.max = 380; this.calmo = false; }
  limpa() { this.p.length = this.aneis.length = this.choques.length = this.riscos.length = this.textos.length = this.marcas.length = 0; this.tremor = 0; this.clarao = 0; this.zoom = 0; }
  // uma partícula
  solta(tp, x, y, vx, vy, r, d, cor, o) {
    if (this.p.length >= this.max) return; const q = { tp, x, y, vx, vy, r, d, cor, t: 0, a: Math.random() * TAU, va: (Math.random() - .5) * .3, g: GRAV_P[tp] || 0, f: FREIO_P[tp] || .98, l: 2.4, lin: null, luz: 0 }; if (o) Object.assign(q, o); this.p.push(q); return q;
  }
  // n partículas de um elemento, espalhadas numa direção
  jorro(E, x, y, n, o = {}) {
    if (this.calmo) n = Math.ceil(n * .6); const v = o.v || 7, abre = o.abre == null ? TAU : o.abre, ang = o.ang || 0, raio = o.raio || 0, r = o.r || 13, d = o.d || 30;
    for (let i = 0; i < n; i++) {
      const tp = o.tp || (Math.random() < .68 ? E.p : E.p2), a = ang + (Math.random() - .5) * abre, vv = v * (.35 + Math.random() * .85), rx = raio ? (Math.random() - .5) * 2 * raio : 0, ry = raio ? (Math.random() - .5) * 2 * (o.raioY || raio) : 0;
      this.solta(tp, x + rx, y + ry, Math.cos(a) * vv, Math.sin(a) * vv - (o.sobe || 0), r * (.6 + Math.random() * .8), d * (.65 + Math.random() * .6), corVaria(E), { lin: E.k, luz: E.luz && !MASSA[tp] && tp !== 'pedra' && tp !== 'caco' ? 1 : 0, cs: E.c, E });
    }
  }
  anel(x, y, r0, r1, cor, d = 16, lw = 8, o) { this.aneis.push(Object.assign({ x, y, r0, r1, cor, d, lw, t: 0, k: 1 }, o)); }
  treme(n) { this.tremor = Math.max(this.tremor, this.calmo ? n * .35 : n); }
  pisca(cor, a) { if (this.calmo) a *= .3; if (a > this.clarao) { this.clarao = a; this.corClarao = cor; } }
  // choque de um golpe
  choque(x, y, f, E, dir, o = {}) {
    const t = [0, .62, .95, 1.45][f] * (o.esc || 1); this.choques.push({ x, y, t: 0, d: 8 + f * 2, r: 58 * t, E, dir, a: Math.random() * TAU, f });
    const n = [0, 5, 8, 13][f]; for (let i = 0; i < n; i++) { const a = (dir > 0 ? 0 : Math.PI) + (Math.random() - .5) * (f > 2 ? TAU : 2.6), v = (9 + Math.random() * 13) * (.7 + f * .22); this.solta('risco', x, y, Math.cos(a) * v, Math.sin(a) * v, 9 + f * 3, 9 + Math.random() * 7, Math.random() < .5 ? '#ffffff' : E.c[1], { luz: 1, l: 2.6 }); }
    if (E !== ELEM.impacto) this.jorro(E, x, y, 4 + f * 3, { v: 6 + f * 2, ang: dir > 0 ? -.4 : Math.PI + .4, abre: 2.8, r: 10 + f * 2.5, d: 24 + f * 4 }); else this.jorro(E, x, y, 1 + f, { v: 7, r: 9, d: 18, tp: 'estrela' });
    if (f > 1) this.anel(x, y, 8, 60 * t, '#ffffff', 11, 6 * t); if (f > 2) { this.anel(x, y, 14, 120 * t, E.c[1], 17, 10); this.treme(9); this.zoom = Math.max(this.zoom, .035); }
  }
  bloqueio(x, y, dir, E) { this.choques.push({ x, y, t: 0, d: 11, r: 40, E: ELEM.aco, dir, a: 0, f: 1, escudo: 1 }); for (let i = 0; i < 6; i++) { const a = (dir > 0 ? Math.PI : 0) + (Math.random() - .5) * 2.4; this.solta('faisca', x, y, Math.cos(a) * 10, Math.sin(a) * 10, 8, 14, i % 2 ? '#ffffff' : '#a8d8ff', { luz: 1 }); } }
  poeira(x, n = 6, dir = 0, f = 1) { for (let i = 0; i < n; i++) { const s = dir || (i % 2 ? 1 : -1); this.solta('fumo', x + (Math.random() - .5) * 30, -5 - Math.random() * 6, s * (1.4 + Math.random() * 3.4) * f, -Math.random() * 1.6 * f, (11 + Math.random() * 12) * (.7 + f * .3), 20 + Math.random() * 14, '#ffffff', { E: this.chaoE || ELEM.vapor, g: -.03 }); } }
  // explosão: bola de fogo/energia em camadas
  explode(x, y, r, E) {
    this.choques.push({ x, y, t: 0, d: 22, r, E, dir: 1, a: Math.random() * TAU, f: 3, bum: 1 }); this.anel(x, y, r * .3, r * 1.45, E.c[0], 16, 12); this.anel(x, y, r * .2, r * 1.15, E.c[1], 22, 16);
    this.jorro(E, x, y, Math.min(22, 9 + r / 9), { v: 6 + r / 13, r: 11 + r / 12, d: 34, raio: r * .25 }); this.treme(6 + r / 16); if (y > -70) this.poeira(x, 8, 0, 1.5);
  }
  texto(x, y, s, cor, o) { this.textos.push(Object.assign({ x, y, s, cor, t: 0, d: 52, tam: 34 }, o)); }
  trinca(x, r, cor) { const s = []; for (let i = 0; i < 7; i++) { const a = Math.PI * (i / 6) + (Math.random() - .5) * .3, n = []; let px = 0, py = 0; for (let j = 0; j < 4; j++) { px += Math.cos(a + (Math.random() - .5) * .9) * r * .3; py += Math.abs(Math.sin(a)) * r * .06 + Math.random() * 2; n.push([px, py]); } s.push(n); } this.marcas.push({ x, r, s, t: 0, d: 130, cor }); if (this.marcas.length > 6) this.marcas.shift(); }

  passo() {
    const P = this.p; let j = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i]; p.t++; if (p.t >= p.d) continue; p.vx *= p.f; p.vy = p.vy * p.f + p.g; p.x += p.vx; p.y += p.vy; p.a += p.va; if (p.y > -2 && p.vy > 0 && p.g > .2) { p.y = -2; p.vy *= -.42; p.vx *= .7; p.va *= .5; } P[j++] = p; } P.length = j;
    for (const k of ['aneis', 'choques', 'textos', 'marcas']) { const L = this[k]; j = 0; for (const a of L) if (++a.t < a.d) L[j++] = a; L.length = j; }
    this.tremor *= .87; if (this.tremor < .3) this.tremor = 0; const a = Math.random() * TAU; this.tx = Math.cos(a) * this.tremor; this.ty = Math.sin(a) * this.tremor * .8; this.clarao *= .8; if (this.clarao < .02) this.clarao = 0; this.zoom *= .86;
  }
  // chão rachado e anéis rasteiros, atrás dos lutadores
  tras(c) {
    c.lineCap = 'round'; for (const m of this.marcas) { c.globalAlpha = Math.min(1, (m.d - m.t) / 40); c.save(); c.translate(m.x, 2); const k = Math.min(1, m.t / 5); c.scale(k, k); for (const n of m.s) { c.beginPath(); c.moveTo(0, 0); for (const q of n) c.lineTo(q[0], q[1]); c.strokeStyle = '#1a1020'; c.lineWidth = 5; c.stroke(); if (m.cor) { c.strokeStyle = m.cor; c.lineWidth = 2; c.globalAlpha *= .9; c.stroke(); } } c.restore(); } c.globalAlpha = 1;
    for (const a of this.aneis) if (a.chao) this.umAnel(c, a);
  }
  umAnel(c, a) { const k = a.t / a.d, r = mist(a.r0, a.r1, saiRapido(k)); c.save(); c.translate(a.x, a.y); if (a.ang) c.rotate(a.ang); if (a.chao || a.ach) c.scale(1, a.ach || .26); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - k * k; bola(c, 0, 0, r); c.strokeStyle = a.cor; c.lineWidth = Math.max(.5, a.lw * (1 - k)); c.stroke(); c.restore(); }
  frente(c) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    // manchas (fogo, fumaça, líquidos) em três camadas para formarem um corpo só
    const M = this.p.filter(p => MASSA[p.tp]);
    if (M.length) for (let q = 0; q < 4; q++) for (const p of M) {
      const k = p.t / p.d, E = p.E || ELEM.vapor; let r = p.tp === 'fumo' ? p.r * (.5 + saiRapido(Math.min(1, k * 1.6)) * .9) * (k > .55 ? 1 - (k - .55) / .45 : 1) : p.tp === 'chama' ? p.r * (k < .15 ? k / .15 : 1 - (k - .15) / .85) * 1.15 : p.r * .62 * (1 - k * k); if (r < .6) continue;
      const cor = q === 0 ? E.k : q === 1 ? E.c[p.tp === 'fumo' ? 1 : 2] : q === 2 ? E.c[p.tp === 'fumo' ? 0 : 1] : E.c[0]; if (q === 0) r += 2.4; else if (q === 2) r *= .74; else if (q === 3) { if (p.tp === 'fumo') continue; r *= p.tp === 'gota' ? .3 : .42; }
      const ox = q === 2 ? -r * .12 : q === 3 ? -r * .2 : 0, oy = q > 1 ? -r * .16 : 0; c.beginPath();
      if (p.tp === 'gota') { const v = Math.hypot(p.vx, p.vy), s = 1 + Math.min(1.1, v * .09); c.ellipse(p.x + ox, p.y + oy, r * s, r / Math.sqrt(s), Math.atan2(p.vy, p.vx), 0, TAU); } else c.arc(p.x + ox, p.y + oy, r, 0, TAU); c.fillStyle = cor; c.fill();
    }
    for (const p of this.p) { if (MASSA[p.tp] || p.luz) continue; DP[p.tp](c, p, p.t / p.d); }
    c.globalCompositeOperation = 'lighter'; for (const p of this.p) if (p.luz && !MASSA[p.tp]) DP[p.tp](c, p, p.t / p.d); c.globalCompositeOperation = 'source-over';
    for (const h of this.choques) this.umChoque(c, h);
    for (const a of this.aneis) if (!a.chao) this.umAnel(c, a);
  }
  umChoque(c, h) {
    const k = h.t / h.d, E = h.E; c.save(); c.translate(h.x, h.y);
    if (h.bum) { this.estouro(c, h, k, E); c.restore(); return; }
    if (h.escudo) { const e = 1 - k; c.scale(-h.dir, 1); c.globalCompositeOperation = 'lighter'; for (const [r, w, cor] of [[1, 7, '#7ac4ff'], [.86, 3, '#ffffff']]) { c.beginPath(); c.arc(-h.r * .5, 0, h.r * r * (1 + k * .5), -1.05, 1.05); c.strokeStyle = cor; c.lineWidth = w * e; c.stroke(); } luzEm(c, 0, 0, h.r * 1.3 * e, '#9ad4ff', .8); c.restore(); return; }
    // estrela de impacto: pontas compridas na direção do golpe
    const e = k < .25 ? .6 + k * 1.6 : 1 - (k - .25) / .75, n = h.f > 2 ? 9 : 7; luzEm(c, 0, 0, h.r * 2.1 * e, E.c[1], .85); c.rotate(h.dir > 0 ? 0 : Math.PI);
    for (const [cor, q] of [[E.c[1], 1.12], ['#ffffff', .82]]) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + .2, frente = Math.max(0, Math.cos(a)), r = i % 2 ? h.r * .26 : h.r * (.62 + .5 * frente + .28 * Math.sin(i * 5.3 + h.a * 4)); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * q * e, Math.sin(a) * r * q * e); } c.closePath(); c.fillStyle = cor; c.fill(); }
    c.restore();
  }
  // explosão: gomos de fogo e fumaça que se abrem, ou estrela de energia de pontas longas
  estouro(c, h, k, E) {
    const s = 1 - Math.max(0, k - .3) / .7, abre = saiRapido(Math.min(1, k * 1.5)), z = i => { const q = Math.sin((i + h.a) * 127.1) * 43758.5; return q - Math.floor(q); }; if (E.luz) luzEm(c, 0, 0, h.r * 1.9, E.c[1], .75 * s);
    if (MASSA[E.p]) {
      const n = 13, R = h.r * (.3 + .52 * abre), g = h.r * .4 * Math.pow(s, .7); for (const [cor, m, o, de] of [[E.k, 1, 0, 6], [E.c[2], 1, 0, 0], [E.c[1], .78, .16, 0], [E.c[0], .5, .24, 0]]) { c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + h.a, d = R * (.5 + .72 * z(i)), q = Math.max(0, g * (.5 + .95 * z(i + 40)) * m - (m < 1 ? h.r * (k * .16 + .05 * z(i + 80)) : 0) + de * s), x = Math.cos(a) * d - o * g * .5, y = Math.sin(a) * d * .92 - o * g - k * k * h.r * .3; if (q < 1) continue; c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } if (k < .5) { const q = h.r * (.86 - k * 1.3) * (m < 1 ? m * .9 : 1) + de, y = -o * h.r * .5; if (q > 1) { c.moveTo(q, y); c.arc(0, y, q, 0, TAU); } } c.fillStyle = cor; c.fill(); }
    } else {
      const n = 15; for (const [cor, q, de] of [[E.k, 1.04, 7], [E.c[2], 1, 0], [E.c[1], .82, 0], [E.c[0], .6, 0], ['#ffffff', .4, 0]]) { const e = q - k * (1.1 - q) * 1.5; if (e <= 0) continue; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + h.a, ponta = i % 2 === 0, r = ponta ? h.r * e * (.72 + .62 * z(i)) * (.45 + .65 * abre) + de : h.r * e * .56 * s * (.6 + .4 * abre) + de * .6; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = cor; c.globalAlpha = Math.min(1, s * 2.4); c.fill(); } c.globalAlpha = 1;
    }
  }
  escreve(c, fonte) { // textos soltos
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const t of this.textos) { const k = t.t / t.d, s = k < .14 ? elastico(k / .14) : 1; c.save(); c.translate(t.x, t.y - saiRapido(k) * 34); c.rotate(t.g || 0); c.scale(s, s); c.globalAlpha = k > .75 ? (1 - k) / .25 : 1; c.font = `${t.tam}px ${fonte}`; c.strokeStyle = t.lin || '#160c22'; c.lineWidth = t.tam * .24; c.strokeText(t.s, 0, 0); c.fillStyle = t.cor; c.fillText(t.s, 0, 0); c.restore(); }
  }
}
