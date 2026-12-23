'use strict';
/* Esqueletos e poses. O corpo tem 11 partes; as pernas e o tronco usam ângulos e os braços
   do jogador alcançam pontos no espaço (a mão vai até a arma, o volante, a boca). */

const Esq = (() => {
  /* índices da pose */
  const I = { QX: 0, QY: 1, QZ: 2, QH: 3, TX: 4, TY: 5, TZ: 6, CX: 7, CY: 8, CZ: 9, BEX: 10, BEY: 11, BEZ: 12, AEX: 13, BDX: 14, BDY: 15, BDZ: 16, ADX: 17, PEX: 18, PEZ: 19, KEX: 20, PDX: 21, PDZ: 22, KDX: 23, N: 24 };
  /* out[o] = pai[p] * mover(t) * girar Y, X, Z */
  function junta(o, k, p, q, tx, ty, tz, rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    const a0 = cy * cz + sy * sx * sz, a1 = cx * sz, a2 = -sy * cz + cy * sx * sz, b0 = -cy * sz + sy * sx * cz, b1 = cx * cz, b2 = sy * sz + cy * sx * cz, c0 = sy * cx, c1 = -sx, c2 = cy * cx;
    const p0 = p[q], p1 = p[q + 1], p2 = p[q + 2], p4 = p[q + 4], p5 = p[q + 5], p6 = p[q + 6], p8 = p[q + 8], p9 = p[q + 9], p10 = p[q + 10];
    const n12 = p0 * tx + p4 * ty + p8 * tz + p[q + 12], n13 = p1 * tx + p5 * ty + p9 * tz + p[q + 13], n14 = p2 * tx + p6 * ty + p10 * tz + p[q + 14];
    o[k] = p0 * a0 + p4 * a1 + p8 * a2; o[k + 1] = p1 * a0 + p5 * a1 + p9 * a2; o[k + 2] = p2 * a0 + p6 * a1 + p10 * a2; o[k + 3] = 0;
    o[k + 4] = p0 * b0 + p4 * b1 + p8 * b2; o[k + 5] = p1 * b0 + p5 * b1 + p9 * b2; o[k + 6] = p2 * b0 + p6 * b1 + p10 * b2; o[k + 7] = 0;
    o[k + 8] = p0 * c0 + p4 * c1 + p8 * c2; o[k + 9] = p1 * c0 + p5 * c1 + p9 * c2; o[k + 10] = p2 * c0 + p6 * c1 + p10 * c2; o[k + 11] = 0;
    o[k + 12] = n12; o[k + 13] = n13; o[k + 14] = n14; o[k + 15] = 1;
  }
  const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), B = new Float32Array(16);
  /* partes: 0 quadril 1 tronco 2 cabeça 3 braço E 4 antebraço E 5 braço D 6 antebraço D 7 coxa E 8 canela E 9 coxa D 10 canela D.
     tomba deita o corpo em volta dos pés; esc aumenta tudo. O quadril desce sozinho para o pé tocar o chão. */
  function calcula(x, y, z, giro, esc, tomba, P, S, bracos = true, rolo = 0, sobe = .1) {
    junta(B, 0, ID, 0, x, y, z, 0, giro, 0); if (tomba || rolo) junta(B, 0, B, 0, 0, sobe * Math.min(1, Math.abs(tomba)), 0, tomba, 0, rolo); if (esc !== 1) for (let i = 0; i < 11; i++) B[i] *= esc;
    const e = .44 * Math.cos(P[18]) * Math.cos(P[19]) + .475 * Math.cos(P[18] + P[20]), d = .44 * Math.cos(P[21]) * Math.cos(P[22]) + .475 * Math.cos(P[21] + P[23]), h = .03 + Math.max(e, d) + P[3];
    junta(S, 0, B, 0, 0, h, 0, P[0], P[1], P[2]); junta(S, 16, S, 0, 0, .09, 0, P[4], P[5], P[6]); junta(S, 32, S, 16, 0, .46, 0, P[7], P[8], P[9]);
    if (bracos) { junta(S, 48, S, 16, .2, .41, 0, P[10], P[11], P[12]); junta(S, 64, S, 48, 0, -.29, 0, P[13], 0, 0); junta(S, 80, S, 16, -.2, .41, 0, P[14], P[15], P[16]); junta(S, 96, S, 80, 0, -.29, 0, P[17], 0, 0); }
    junta(S, 112, S, 0, .1, -.03, 0, P[18], 0, P[19]); junta(S, 128, S, 112, 0, -.44, 0, P[20], 0, 0); junta(S, 144, S, 0, -.1, -.03, 0, P[21], 0, P[22]); junta(S, 160, S, 144, 0, -.44, 0, P[23], 0, 0);
  }
  function osso(S, k, ax, ay, az, bx, by, bz, zx, zy, zz) {   // eixo -y de a até b; z o mais perto possível do polo
    let yx = ax - bx, yy = ay - by, yz = az - bz, l = Math.hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l; const q = zx * yx + zy * yy + zz * yz; zx -= yx * q; zy -= yy * q; zz -= yz * q; l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    S[k] = yy * zz - yz * zy; S[k + 1] = yz * zx - yx * zz; S[k + 2] = yx * zy - yy * zx; S[k + 3] = 0; S[k + 4] = yx; S[k + 5] = yy; S[k + 6] = yz; S[k + 7] = 0; S[k + 8] = zx; S[k + 9] = zy; S[k + 10] = zz; S[k + 11] = 0; S[k + 12] = ax; S[k + 13] = ay; S[k + 14] = az; S[k + 15] = 1;
  }
  /* leva a mão do lado l (1 = esquerda, -1 = direita) até o ponto do mundo; polo = para onde aponta o cotovelo */
  const MAO = [0, 0, 0];
  function braco(S, l, tx, ty, tz, px, py, pz) {
    const T = 16, k = l > 0 ? 48 : 80, L1 = .29, L2 = .31, X = l * .2, Y = .41, sx = S[T] * X + S[T + 4] * Y + S[T + 12], sy = S[T + 1] * X + S[T + 5] * Y + S[T + 13], sz = S[T + 2] * X + S[T + 6] * Y + S[T + 14];
    let dx = tx - sx, dy = ty - sy, dz = tz - sz, D = Math.hypot(dx, dy, dz) || .01; dx /= D; dy /= D; dz /= D; D = limita(D, .1, L1 + L2 - .004); const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), q = px * dx + py * dy + pz * dz;
    px -= dx * q; py -= dy * q; pz -= dz * q; const n = Math.hypot(px, py, pz) || 1; px /= n; py /= n; pz /= n; const ex = sx + dx * a + px * h, ey = sy + dy * a + py * h, ez = sz + dz * a + pz * h, mx = sx + dx * D, my = sy + dy * D, mz = sz + dz * D;
    osso(S, k, sx, sy, sz, ex, ey, ez, -px, -py, -pz); osso(S, k + 16, ex, ey, ez, mx, my, mz, -px, -py, -pz); MAO[0] = mx; MAO[1] = my; MAO[2] = mz; return MAO;
  }
  /* pernas andando: f = fase, a = amplitude em radianos, dobra = quanto o joelho sobe; ab = abaixado (0 a 1) */
  function pernas(P, f, a, dobra, ab, abre = .03) {
    const s = Math.sin(f), c = Math.cos(f); P[18] = -a * s - ab * 1.02; P[20] = dobra * Math.pow(Math.max(0, c), 1.4) + .06 + ab * 1.72; P[21] = a * s - ab * .78; P[23] = dobra * Math.pow(Math.max(0, -c), 1.4) + .06 + ab * 1.72; P[19] = abre; P[22] = -abre;
  }
  return Object.assign({ calcula, junta, osso, braco, pernas, ID }, I);
})();

/* cada sobrevivente muda o começo da partida */
const SOBREVIVENTES = {
  davi: { nome: 'Davi', de: 'segurança noturno', dica: 'Atira melhor: 20% mais dano com armas de fogo.', cor: 0x3f6f80, visual: { pele: 0x8a5a3c, calca: 0x3f4654, blusa: 0x3f5f6e, camiseta: 0xd8d2c2, mochila: 0x6a5a3a, rolo: 0xa85a3a, cabelo: 0x1c1614, penteado: 'bone', chapeu: 0x2a3440, barba: true, bota: 0x33261e } },
  rosa: { nome: 'Rosa', de: 'enfermeira do posto', dica: 'Cura em dobro e começa com três bandagens.', cor: 0xb84a5a, visual: { pele: 0xb07850, calca: 0x4a5a5e, blusa: 0xb0485a, camiseta: 0xf0e8dc, mochila: 0x54603e, rolo: 0x4f86a8, cabelo: 0x2a1a14, penteado: 'coque', chapeu: 0xe8d8b0, mangaCurta: true, bota: 0x5a3a28 } },
  tonho: { nome: 'Tonho', de: 'mecânico', dica: 'Carros gastam metade da gasolina e consertos rendem o dobro.', cor: 0xd08a2c, visual: { pele: 0xc08a60, calca: 0x3a4a6a, blusa: 0xb8602c, xadrez: 0x7a3420, camiseta: 0xe0dccc, mochila: 0x4a4440, rolo: 0x6a7a4a, cabelo: 0x6a5a4c, penteado: 'curto', barba: true, bota: 0x2e2420 } },
  lia: { nome: 'Lia', de: 'maratonista', dica: 'Corre mais e o fôlego acaba 35% mais devagar.', cor: 0x6a8a3a, visual: { pele: 0x6e452e, calca: 0x2e3a44, blusa: 0xd8a82e, camiseta: 0x2e3a44, mochila: 0xa83a2a, rolo: 0xd8c8a0, cabelo: 0x17100e, penteado: 'rabo', mangaCurta: true, pulseira: 0xd8462c, bota: 0x6a5a4c } },
};

/* ---------- o corpo do jogador ---------- */
class CorpoJogador {
  constructor(cena, quem) {
    this.S = new Float32Array(16 * 11); this.P = new Float32Array(Esq.N); this.grupo = new THREE.Group(); this.grupo.matrixAutoUpdate = false; cena.add(this.grupo); this.mat = Mundo.material; this.item = null; this.itemMalha = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.prepara(this.itemMalha); this.itemMalha.visible = false; this.M = new THREE.Matrix4(); this.veste(quem);
    Object.assign(this, { fase: 0, mira: 0, ab: 0, and: 0, giroQ: 0, golpeT: 0, usoT: 0, dor: 0, morte: 0, dirige: 0, incl: 0, rec: 0, esp: 0, cor: 0, pulo: 0, saque: 0, rolo: 0, giroA: 0 });
  }
  prepara(m) { m.matrixAutoUpdate = false; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; this.grupo.add(m); return m; }
  veste(quem) {
    if (this.partes) for (const p of this.partes) { this.grupo.remove(p); p.geometry.dispose(); } const c = CORPO.jogador(SOBREVIVENTES[quem].visual), g = {}; for (const k in c) g[k] = geometriaDe(c[k]);
    this.partes = ['quadril', 'tronco', 'cabeca', 'braco', 'antebraco', 'braco', 'antebraco', 'coxa', 'canela', 'coxa', 'canela'].map(k => this.prepara(new THREE.Mesh(g[k], this.mat)));
  }
  poeItem(nome) { if (this.item === nome) return; this.item = nome; if (!nome || !ITENS3D[nome]) { this.itemMalha.visible = false; return; } this.itemMalha.geometry = CorpoJogador.geo[nome] || (CorpoJogador.geo[nome] = geometriaDe(ITENS3D[nome])); this.itemMalha.visible = true; }

  /* e: {x,y,z, giro (corpo), giroMira, inclina (olhar para cima e para baixo), vx, vz, noAr, mira, abaixado, correndo, arma, golpe, uso, recarga, dirigindo, volante, vivo} */
  atualiza(dt, e) {
    const P = this.P, S = this.S, v = Math.hypot(e.vx, e.vz), K = (n, a, k) => this[n] = amortece(this[n], a, k, dt), arma = e.arma || {}, fogo = arma.tipo === 'fogo', longa = fogo && arma.longa, duas = arma.duas;
    K('mira', e.mira && !e.dirigindo ? 1 : 0, 14); K('ab', e.abaixado ? 1 : 0, 11); K('and', limita(v / 6.6, 0, 1), 10); K('dirige', e.dirigindo ? 1 : 0, 30); K('pulo', e.noAr ? 1 : 0, 14); K('saque', e.vasculha ? 1 : 0, 9); K('rec', 0, 9); K('dor', 0, 7);
    if (!e.vivo) this.morte = Math.min(1, this.morte + dt * 1.5); else this.morte = 0; this.esp += dt; K('rolo', e.rolo > 0 ? 1 : 0, 12); K('incl', limita(difAngulo(this.giroA, e.giro) / dt * v * .035, -1, 1), 7); this.giroA = e.giro;
    /* quadril: acompanha a direção do movimento, com meia-volta quando anda de costas */
    let alvo = e.giro, tras = 1; if (v > .3) { const dm = Math.atan2(e.vx, e.vz); let d = difAngulo(e.giro, dm); if (Math.abs(d) > 1.75) { d = difAngulo(e.giro, dm + Math.PI); tras = -1; } alvo = e.giro + limita(d, -.95, .95); }
    this.giroQ = e.dirigindo ? e.giro : amorteceAngulo(this.giroQ, alvo, e.rolo > 0 ? 40 : 12, dt); const torce = limita(difAngulo(this.giroQ, e.giro), -1.3, 1.3);
    this.fase += dt * tras * (v < .05 ? 0 : 2.6 + v * 1.72); const f = this.fase, a = this.and, ab = this.ab, dir = this.dirige, amp = .22 * Math.min(1, v * 1.2) + a * .66, resp = Math.sin(this.esp * 1.9) * .018 * (1 - a);
    P.fill(0); Esq.pernas(P, f, amp * (1 - ab * .35), (.3 * Math.min(1, v) + a * 1.35), ab); const bob = Math.abs(Math.sin(f)) * a * .055;
    P[Esq.QH] = bob - .02; P[Esq.QX] = a * .1 + ab * .18; P[Esq.QY] = Math.sin(f) * a * .14 * (1 - this.mira); P[Esq.QZ] = Math.cos(f) * a * .03;
    P[Esq.TX] = a * .16 * (1 - this.mira) + ab * .42 + resp - this.dor * .22 + this.saque * .3; P[Esq.TY] = torce - Math.sin(f) * a * .24 * (1 - this.mira); P[Esq.TZ] = -this.incl * .2;
    if (this.pulo > .01) { const u = this.pulo; P[18] = mistura(P[18], -.75, u); P[20] = mistura(P[20], 1.1, u); P[21] = mistura(P[21], .1, u); P[23] = mistura(P[23], .75, u); }
    if (dir > .01) { const mo = e.moto, cx = mo ? -1.02 : -1.42, jo = mo ? 1.3 : 1.2; P[18] = mistura(P[18], cx, dir); P[21] = mistura(P[21], cx, dir); P[20] = mistura(P[20], jo, dir); P[23] = mistura(P[23], jo, dir); if (mo) { P[19] = .3 * dir; P[22] = -.3 * dir; } P[Esq.TX] = mistura(P[Esq.TX], mo ? .42 - this.mira * .25 : -.12, dir); P[Esq.TY] = P[Esq.TY] * (1 - dir) + this.mira * dir * limita(difAngulo(e.giro, e.giroMira), -1.2, 1.2) * .6; P[Esq.QX] *= 1 - dir; }
    /* rolando: encolhe tudo e dá a volta por cima do ombro */
    const ro = e.rolo || 0, enc = ro > 0 ? suave(0, .16, ro) * (1 - suave(.78, 1, ro)) : 0; if (enc > 0) { P[18] = mistura(P[18], -2.05, enc); P[21] = mistura(P[21], -1.8, enc); P[20] = mistura(P[20], 2.3, enc); P[23] = mistura(P[23], 2.2, enc); P[Esq.TX] = mistura(P[Esq.TX], .8, enc); P[Esq.TY] *= 1 - enc; P[Esq.QX] = mistura(P[Esq.QX], .3, enc); }
    /* golpe: prepara, acerta e volta */
    let g = null; if (e.golpe) { g = GOLPES[e.golpe.tipo]; const t = e.golpe.t; P[Esq.TY] += g.torce * (t < .3 ? -suave(0, .3, t) : t < .55 ? mistura(-1, 1.1, suave(.3, .55, t)) : 1.1 * (1 - suave(.55, 1, t))); P[Esq.TX] += g.dobra * suave(.25, .5, t) * (1 - suave(.6, 1, t)); }
    const rec = this.rec; if (fogo) P[Esq.TX] -= rec * .1;
    if (longa && this.mira > .01) P[Esq.TY] -= .5 * this.mira;
    P[Esq.CX] = limita(-e.inclina * (.75) - P[Esq.TX] * .8, -.8, .7) + this.saque * .25; P[Esq.CY] = limita(difAngulo(this.giroQ + P[Esq.TY] + P[Esq.QY], e.giroMira), -1.15, 1.15) * (1 - dir * .4); if (enc > 0) { P[Esq.CX] = mistura(P[Esq.CX], .55, enc); P[Esq.CY] *= 1 - enc; } if (!e.vivo) { P[Esq.CX] = -.3; P[Esq.CY] = .5; }
    let tomba = this.morte ? -suave(0, 1, this.morte) * 1.5 : 0; if (this.morte) { P[18] = -.25 * this.morte; P[20] = .5 * this.morte; P[21] = .1; P[23] = .15; }
    let xb = e.x, yb = e.y, zb = e.z; if (e.dirigindo) tomba = e.incX; else if (ro > 0) { const a = TAU * suave(.04, .88, ro), k = .5 * Math.sin(a); tomba = a; yb += .5 - .5 * Math.cos(a) - .08 * enc; xb -= Math.sin(this.giroQ) * k; zb -= Math.cos(this.giroQ) * k; } Esq.calcula(xb, yb, zb, this.giroQ, 1, tomba, P, S, false, e.dirigindo ? e.incZ : 0, ro > 0 || e.dirigindo ? 0 : .1);

    /* mãos */
    const T = 16, noT = (o, x, y, z) => { o[0] = S[T] * x + S[T + 4] * y + S[T + 8] * z + S[T + 12]; o[1] = S[T + 1] * x + S[T + 5] * y + S[T + 9] * z + S[T + 13]; o[2] = S[T + 2] * x + S[T + 6] * y + S[T + 10] * z + S[T + 14]; return o; }, dT = (o, x, y, z) => { o[0] = S[T] * x + S[T + 4] * y + S[T + 8] * z; o[1] = S[T + 1] * x + S[T + 5] * y + S[T + 9] * z; o[2] = S[T + 2] * x + S[T + 6] * y + S[T + 10] * z; return o; };
    const cx = S[T + 4] * .41 + S[T + 12], cy = S[T + 5] * .41 + S[T + 13], cz = S[T + 6] * .41 + S[T + 14], gm = e.giroMira, im = e.inclina, sg = Math.sin(gm), cg = Math.cos(gm), si = Math.sin(im), ci = Math.cos(im);
    /* quadro da mira: x para a esquerda, z para a frente, inclinado com o olhar */
    const dM = (o, x, y, z) => { const y2 = y * ci + z * si, z2 = -y * si + z * ci; o[0] = x * cg + z2 * sg; o[1] = y2; o[2] = -x * sg + z2 * cg; return o; }, noM = (o, x, y, z) => { dM(o, x, y, z); o[0] += cx; o[1] += cy; o[2] += cz; return o; };
    const md = V1, me = V2, di = V3, q = V4, s = Math.sin(f), m = this.mira, corre = a * (1 - m);
    let temE = false;
    if (fogo) {
      if (longa) { noT(md, -.16 + s * .03 * corre, .04 + Math.abs(s) * .03 * corre, .2); dT(di, .6, .3 - .5 * ab, .62); } else { noT(md, -.07 + s * .05 * corre, .03, .29); dT(di, .12, -.62, .78); }
      if (m > .001) { const w = longa ? noM(q, -.105, .015 - rec * .01, .23 - rec * .07) : noM(q, -.05, .035 + rec * .05, .5 - rec * .09); for (let i = 0; i < 3; i++) md[i] = mistura(md[i], w[i], m); dM(q, 0, rec * (longa ? .1 : .3), 1); for (let i = 0; i < 3; i++) di[i] = mistura(di[i], q[i], m); }
      norma(di); const fr = longa ? .33 : .015; me[0] = md[0] + di[0] * fr; me[1] = md[1] + di[1] * fr - (longa ? .03 : .025); me[2] = md[2] + di[2] * fr; if (!longa) { dM(q, .045, 0, 0); for (let i = 0; i < 3; i++) me[i] += q[i]; } temE = true;
      if (e.recarga > 0) { const t = 1 - e.recarga, vai = suave(.1, .35, t) * (1 - suave(.62, .85, t)); noT(q, .16, -.2, .1); for (let i = 0; i < 3; i++) me[i] = mistura(me[i], q[i], vai); di[1] += .35 * suave(0, .15, t) * (1 - suave(.8, 1, t)); norma(di); }
    } else {
      if (arma.descanso === 'ombro') { noT(md, -.19, .1 + Math.abs(s) * .03 * corre, .2 + s * .05 * corre); dT(di, -.3, .82, -.42); } else if (arma.descanso === 'lanca') { noT(md, -.24, .02, .1 + s * .06 * corre); dT(di, .12, .16, .95); }
      else if (arma.descanso === 'serra') { const k = e.serra || 0, t = U.uTempo.value; noT(md, -.17, -.17 + Math.abs(s) * .03 * corre, .2); dT(di, .12, -.14, 1); if (k > .01) { noM(q, -.1 + Math.sin(t * 71) * .007, -.15 + Math.sin(t * 97) * .009, .34); for (let i = 0; i < 3; i++) md[i] = mistura(md[i], q[i], k); dM(q, .05 + Math.sin(t * 4.1) * .16, .05 + Math.sin(t * 2.7) * .1, 1); for (let i = 0; i < 3; i++) di[i] = mistura(di[i], q[i], k); } }
      else if (e.arma && arma.tipo) { noT(md, -.29, -.04 + Math.abs(s) * .05 * corre, .16 + s * .16 * corre); dT(di, .05, .62, .72); }
      else { noT(md, -.27 + corre * .05, -.17 + corre * .2, .05 + corre * .08 + s * (.1 + .26 * corre) * Math.min(1, v)); dT(di, 0, -.3, 1); }
      if (m > .001 && !g && !arma.serra) { const L = arma.tipo === 'arremesso', w = L ? noM(q, -.3, .22, -.12) : noM(q, -.2, .02, .34); for (let i = 0; i < 3; i++) md[i] = mistura(md[i], w[i], m); dM(q, L ? 0 : -.1, .75, L ? -.2 : .5); for (let i = 0; i < 3; i++) di[i] = mistura(di[i], q[i], m); }
      if (g) { const t = e.golpe.t, w = curva(g.mao, t, q), k = suave(0, .16, t) * (1 - suave(.78, 1, t)); const x = w[0], y = w[1], z = w[2]; noM(q, x, y, z); for (let i = 0; i < 3; i++) md[i] = mistura(md[i], q[i], k); const u = curva(g.dir, t, q), ux = u[0], uy = u[1], uz = u[2]; dM(q, ux, uy, uz); for (let i = 0; i < 3; i++) di[i] = mistura(di[i], q[i], k); if (g.esq) { const w2 = curva(g.esq, t, V5), a1 = w2[0], b1 = w2[1], c1 = w2[2]; noT(me, .25, -.1, .12); noM(q, a1, b1, c1); for (let i = 0; i < 3; i++) me[i] = mistura(me[i], q[i], k); temE = true; } }
      norma(di);
      if (duas) { const p = arma.descanso === 'lanca' ? .42 : arma.serra ? .3 : -.13; me[0] = md[0] + di[0] * p; me[1] = md[1] + di[1] * p + (arma.serra ? .1 : 0); me[2] = md[2] + di[2] * p; temE = true; }
    }
    if (!temE) noT(me, .27 - corre * .05, -.17 + corre * .2, .05 + corre * .08 - s * (.1 + .26 * corre) * Math.min(1, v));
    if (e.uso > 0) { const w = Math.sin(this.esp * 9) * .015, k = suave(0, .15, e.uso) * (1 - suave(.88, 1, e.uso)); noT(q, -.05, e.usoTipo === 'cura' ? -.02 : .15 + w, .22); for (let i = 0; i < 3; i++) md[i] = mistura(md[i], q[i], k); dT(q, 0, e.usoTipo === 'bebida' ? .5 : .1, .9); for (let i = 0; i < 3; i++) di[i] = mistura(di[i], q[i], k); if (e.usoTipo === 'cura') { noT(q, -.12 + w * 3, -.05 + w * 2, .24); for (let i = 0; i < 3; i++) me[i] = mistura(me[i], q[i], k); } norma(di); }
    if (this.saque > .02) { const w = Math.sin(this.esp * 11) * .03; noT(q, -.13, -.02 + w, .46); for (let i = 0; i < 3; i++) md[i] = mistura(md[i], q[i], this.saque); noT(q, .13, -.02 - w, .46); for (let i = 0; i < 3; i++) me[i] = mistura(me[i], q[i], this.saque); }
    if (dir > .02 && e.maos) { const H = e.maos, k = m > .01 ? 1 - m : 1; for (let i = 0; i < 3; i++) { me[i] = H[i]; md[i] = mistura(md[i], H[3 + i], k); } }
    if (enc > 0) { noT(q, -.13, -.02, .34); for (let i = 0; i < 3; i++) md[i] = mistura(md[i], q[i], enc); noT(q, .13, -.02, .34); for (let i = 0; i < 3; i++) me[i] = mistura(me[i], q[i], enc); }
    if (!e.vivo) { noT(md, -.5, .2, -.05); noT(me, .52, .02, -.05); }
    dT(q, -.62, -.62, -.4); const h = Esq.braco(S, -1, md[0], md[1], md[2], q[0], q[1], q[2]), hx = h[0], hy = h[1], hz = h[2]; dT(q, .62, -.62, -.4); Esq.braco(S, 1, me[0], me[1], me[2], q[0], q[1], q[2]);
    for (let i = 0; i < 11; i++) { this.partes[i].matrix.fromArray(S, i * 16); this.partes[i].matrixWorldNeedsUpdate = true; }
    const item = e.itemMao; this.poeItem(dir > .5 && m < .15 && !e.uso || this.saque > .5 ? null : item || null);
    if (this.itemMalha.visible) { let ux = 0, uy = 1, uz = 0; if (Math.abs(di[1]) > .9) { dT(q, 0, 0, -1); ux = q[0]; uy = q[1]; uz = q[2]; } const z0 = di[0], z1 = di[1], z2 = di[2]; let x0 = uy * z2 - uz * z1, x1 = uz * z0 - ux * z2, x2 = ux * z1 - uy * z0; const n = Math.hypot(x0, x1, x2) || 1; x0 /= n; x1 /= n; x2 /= n; this.itemMalha.matrix.set(x0, z1 * x2 - z2 * x1, z0, hx, x1, z2 * x0 - z0 * x2, z1, hy, x2, z0 * x1 - z1 * x0, z2, hz, 0, 0, 0, 1); this.itemMalha.matrixWorldNeedsUpdate = true; }
    this.boca = this.boca || new THREE.Matrix4(); this.boca.copy(this.itemMalha.matrix); this.dir = di;
  }
  /* ponta da arma no mundo */
  ponta(comp, o) { const m = this.itemMalha.matrix.elements; o.set(m[12] + m[8] * comp, m[13] + m[9] * comp + .03, m[14] + m[10] * comp); return o; }
}
CorpoJogador.geo = {};
const V1 = [0, 0, 0], V2 = [0, 0, 0], V3 = [0, 0, 0], V4 = [0, 0, 0], V5 = [0, 0, 0];
const norma = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
/* caminho por pontos nos tempos 0, .3, .43, .56 e 1 */
const TG = [0, .3, .43, .56, 1];
function curva(p, t, o) { let i = 0; while (i < 3 && TG[i + 1] < t) i++; const k = suave(TG[i], TG[i + 1], t), a = p[i], b = p[i + 1]; o[0] = mistura(a[0], b[0], k); o[1] = mistura(a[1], b[1], k); o[2] = mistura(a[2], b[2], k); return o; }
/* x negativo é a direita. mao: por onde a mão passa; dir: para onde a ponta aponta */
const GOLPES = {
  direita: { torce: .62, dobra: .12, mao: [[-.3, .05, .2], [-.46, .12, .02], [-.1, .0, .52], [.26, -.1, .36], [-.2, 0, .3]], dir: [[-.2, .8, .2], [-.75, .4, -.45], [-.12, .08, 1], [.92, -.12, .3], [0, .6, .7]] },
  esquerda: { torce: -.55, dobra: .12, mao: [[-.2, .05, .3], [.2, .1, .22], [-.02, .02, .54], [-.38, -.06, .34], [-.25, 0, .25]], dir: [[0, .8, .3], [.86, .36, -.2], [.1, .08, 1], [-.92, -.1, .3], [0, .6, .7]] },
  cima: { torce: .2, dobra: .42, mao: [[-.2, .1, .2], [-.14, .44, -.02], [-.08, .22, .5], [-.05, -.3, .4], [-.2, 0, .3]], dir: [[-.1, .9, 0], [-.1, .72, -.62], [0, .5, .86], [0, -.8, .6], [0, .6, .7]] },
  estoca: { torce: .42, dobra: .1, mao: [[-.26, .02, .16], [-.32, .02, -.06], [-.1, .03, .58], [-.1, .02, .5], [-.24, 0, .2]], dir: [[0, .1, 1], [.02, .04, 1], [.04, 0, 1], [.04, 0, 1], [0, .2, 1]] },
  soco: { torce: .55, dobra: .08, mao: [[-.2, -.02, .24], [-.24, .02, .1], [-.05, .05, .58], [-.08, .03, .46], [-.22, -.05, .2]], dir: [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]], esq: [[.18, 0, .26], [.14, .05, .24], [.15, .04, .2], [.16, .04, .22], [.2, -.04, .22]] },
  soco2: { torce: -.55, dobra: .08, mao: [[-.18, 0, .26], [-.14, .05, .24], [-.15, .04, .2], [-.16, .04, .22], [-.2, -.04, .22]], dir: [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]], esq: [[.2, -.02, .24], [.24, .02, .1], [.05, .05, .58], [.08, .03, .46], [.22, -.05, .2]] },
  agarra: { torce: .3, dobra: .16, mao: [[-.2, .05, .36], [-.12, .1, .5], [.12, .08, .42], [-.24, .02, .3], [-.22, -.05, .2]], dir: [[.5, .5, .6], [.8, .2, .4], [1, .1, .1], [.3, -.5, .7], [0, .3, 1]], esq: [[.2, .05, .36], [.12, .16, .5], [-.1, .14, .44], [.24, 0, .3], [.22, -.05, .2]] },
  arremessa: { torce: .5, dobra: .2, mao: [[-.3, .2, 0], [-.32, .28, -.2], [-.14, .34, .42], [-.05, -.1, .46], [-.22, -.05, .2]], dir: [[0, .9, 0], [0, .7, -.6], [0, .6, .8], [0, -.4, .9], [0, .3, 1]] },
  empurra: { torce: .1, dobra: .25, mao: [[-.18, 0, .2], [-.15, .02, .12], [-.12, .02, .57], [-.12, .02, .5], [-.2, -.04, .2]], dir: [[0, .6, .7], [0, .6, .7], [0, .8, .5], [0, .8, .5], [0, .6, .7]], esq: [[.18, 0, .2], [.15, .02, .12], [.12, .02, .57], [.12, .02, .5], [.2, -.04, .2]] },
};
