'use strict';
/* Corpos que caem de verdade, objetos que voam e pedaços que se soltam.
   Um corpo são 15 pontos ligados por hastes (integração de Verlet); um objeto é uma caixa rígida com oito quinas. */

const Fisica = (() => {
  const G = 9.8, H = 1 / 60, O = { x: 0, z: 0, ignora: null }; let cena, sobra = 0;

  /* ---------- corpos moles ----------
     0 quadril 1 pescoço 2 topo da cabeça 3,4 ombros 5,6 cotovelos 7,8 mãos 9,10 coxas 11,12 joelhos 13,14 pés (ímpar = esquerda) */
  const NP = 15, corpos = [], RAIO = [.13, .09, .1, .09, .09, .05, .05, .045, .045, .1, .1, .07, .07, .05, .05];
  const OSSOS = [[0, 1], [1, 2], [3, 4], [3, 1], [4, 1], [3, 0], [4, 0], [9, 10], [9, 0], [10, 0], [3, 5], [5, 7], [4, 6], [6, 8], [9, 11], [11, 13], [10, 12], [12, 14]];
  const MOLES = [[9, 1, .3], [10, 1, .3], [9, 3, .1], [10, 4, .1], [2, 3, .16], [2, 4, .16]];
  /* nunca mais perto do que isto: queixo no peito, calcanhar na coxa, braço dentro do tronco */
  const LONGE = [[2, 0, .62], [7, 3, .17], [8, 4, .17], [13, 9, .32], [14, 10, .32], [11, 12, .16], [13, 14, .14], [5, 0, .25], [6, 0, .25], [7, 0, .18], [8, 0, .18], [11, 1, .3], [12, 1, .3], [7, 1, .2], [8, 1, .2]];

  /* d: quem cai {S, esc, gordo, vx, vz, vy, y}. o: a pancada {dx, dz, emp, sobe, y} ou explosão {cx, cy, cz, f} */
  function cai(d, o = {}) {
    const S = d.S, e = d.esc || 1, b = { d, p: new Float32Array(NP * 3), a: new Float32Array(NP * 3), L: null, M: null, t: 0, quieto: 0, dorme: false, e, w: Math.max(1, d.gordo || 1), bateu: 0, rasto: 0 }, P = b.p, A = b.a, poe = (i, k, y = 0) => { for (let q = 0; q < 3; q++) P[i * 3 + q] = S[k + 12 + q] + S[k + 4 + q] * y; };
    poe(0, 0); poe(1, 32); poe(2, 32, .25); poe(3, 48); poe(4, 80); poe(5, 64); poe(6, 96); poe(7, 64, -.3); poe(8, 96, -.3); poe(9, 112); poe(10, 144); poe(11, 128); poe(12, 160); poe(13, 128, -.45); poe(14, 160, -.45);
    const D = (i, j) => Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]); b.L = OSSOS.map(([i, j]) => D(i, j)); b.M = [.57 * e, .57 * e, .5 * e, .5 * e, .36 * e, .36 * e];
    const vx = d.vx || 0, vy = d.vy || 0, vz = d.vz || 0, f = o.emp || 0, hy = o.y !== undefined ? o.y : d.y + 1.25 * e, R = () => (Math.random() - .5) * .9;
    for (let i = 0; i < NP; i++) { const k = i * 3, dh = (P[k + 1] - hy) / e; let g = f * (.4 + 1.05 * Math.exp(-dh * dh * 5)), ax = vx + (o.dx || 0) * g + R(), ay = vy + (o.sobe || 0) * (.7 + .3 * Math.random()) + (f > 1 ? f * .12 : 0), az = vz + (o.dz || 0) * g + R();
      if (o.cx !== undefined) { const ex = P[k] - o.cx, ey = P[k + 1] - o.cy + .7, ez = P[k + 2] - o.cz, l = Math.hypot(ex, ey, ez) || 1, q = o.f / (.8 + l * .45); ax += ex / l * q; ay += ey / l * q + q * .35; az += ez / l * q; } A[k] = P[k] - ax * H; A[k + 1] = P[k + 1] - ay * H; A[k + 2] = P[k + 2] - az * H; }
    d.corpo = b; corpos.push(b); let n = 0; for (const c of corpos) if (!c.dorme) n++; if (n > (Q.corpos || 14)) for (const c of corpos) if (!c.dorme && c !== b && c.t > .8) { c.dorme = true; break; } return b;
  }
  function chuta(d, vx, vy, vz, y) { const b = d.corpo; if (!b) return; b.dorme = false; b.quieto = 0; b.t = Math.min(b.t, 1.5); for (let i = 0; i < NP; i++) { const k = i * 3, g = y === undefined ? 1 : .3 + Math.exp(-Math.pow(b.p[k + 1] - y, 2) * 8), r = .7 + Math.random() * .6; b.a[k] -= vx * H * g * r; b.a[k + 1] -= vy * H * g * r; b.a[k + 2] -= vz * H * g * r; } }
  function solta(d) { const i = corpos.indexOf(d.corpo); if (i >= 0) corpos.splice(i, 1); d.corpo = null; }

  function haste(P, i, j, L, f) { const a = i * 3, b = j * 3, x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-4, k = (d - L) / d * .5 * f; P[a] += x * k; P[a + 1] += y * k; P[a + 2] += z * k; P[b] -= x * k; P[b + 1] -= y * k; P[b + 2] -= z * k; }
  /* tira um ponto de dentro do chão, das paredes e dos móveis. Devolve quanto precisou empurrar */
  function bate(P, A, k, r, L, lado) {
    let pen = 0, x = P[k], y = P[k + 1], z = P[k + 2]; const chao = Mundo.altura(x, z) + r; if (y < chao) { pen = chao - y; atrita(P, A, k, pen, chao); y = P[k + 1]; }
    for (let q = 0; q < L.length; q++) {
      const c = L[q]; if (c.teto || c.grade || y - r > c.y1 || y + r < c.y0) continue; const dx = x - c.x, dz = z - c.z, topo = c.y1 + r - y;
      if (c.r !== undefined) { const d = Math.sqrt(dx * dx + dz * dz) || 1e-3, l = c.r + r - d; if (l <= 0) continue; if (topo < l && topo < .5) { atrita(P, A, k, topo, c.y1 + r); y = P[k + 1]; } else if (!c.piso) { const nx = dx / d, nz = dz / d; P[k] = x += nx * l; P[k + 2] = z += nz * l; const v = (P[k] - A[k]) * nx + (P[k + 2] - A[k + 2]) * nz; A[k] += nx * v; A[k + 2] += nz * v; } pen = Math.max(pen, .01); continue; }
      const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c, ex = c.hw + r - Math.abs(lx), ez = c.hd + r - Math.abs(lz); if (ex <= 0 || ez <= 0) continue;
      if (topo < ex && topo < ez && topo < .5 || c.piso && topo < .6) { atrita(P, A, k, topo, c.y1 + r); y = P[k + 1]; pen = Math.max(pen, .01); continue; } if (c.piso) continue; let nx, nz, l; if (ex < ez) { l = ex; const s = lx < 0 ? -1 : 1; nx = c.c * s; nz = -c.s * s; } else { l = ez; const s = lz < 0 ? -1 : 1; nx = c.s * s; nz = c.c * s; }
      if (l > .6) continue; P[k] = x += nx * l; P[k + 2] = z += nz * l; const v = (P[k] - A[k]) * nx + (P[k + 2] - A[k + 2]) * nz; A[k] += nx * v; A[k + 2] += nz * v; pen = Math.max(pen, .01);
    }
    return pen;
  }
  function atrita(P, A, k, pen, y) { const v = P[k + 1] - A[k + 1]; P[k + 1] = y; A[k + 1] = y + Math.min(0, v) * .12; const x = P[k] - A[k], z = P[k + 2] - A[k + 2], l = Math.sqrt(x * x + z * z); if (l > 1e-6) { const f = Math.min(1, (pen * .42 + .0011) / l); A[k] += x * f; A[k + 2] += z * f; } }
  /* carro passando por cima ou jogando para o alto */
  const ALTO = { kombi: 1, caminhao: 1, onibus: 1, blindado: 1 };
  function contraCarro(P, A, k, r, c) {
    const V = c.V, s = Math.sin(c.giro), q = Math.cos(c.giro), dx = P[k] - c.x, dz = P[k + 2] - c.z, lx = dx * q - dz * s, lz = dx * s + dz * q, hw = V.w / 2 + r, hd = V.d / 2 + r; if (Math.abs(lx) > hw || Math.abs(lz) > hd) return 0;
    const y = P[k + 1] - c.y, u = lz / V.d, topo = V.h * (ALTO[c.tipo] ? 1 : u > .14 ? .6 + Math.max(0, .24 - u) : u < -.32 ? .72 : 1) + r; if (y > topo || y < .16) return 0; const pt = topo - y, pf = hd - Math.abs(lz), pl = hw - Math.abs(lx);
    if (pt < pf * 1.3 && pt < pl) { P[k + 1] = c.y + topo; A[k + 1] = P[k + 1] - Math.max(0, c.vy) * H; A[k] = mistura(A[k], P[k] - c.vx * H, .12); A[k + 2] = mistura(A[k + 2], P[k + 2] - c.vz * H, .12); return 1; }
    if (pf < pl) { const n = lz < 0 ? -1 : 1, v = (c.vx * s + c.vz * q) * n; P[k] += s * n * pf; P[k + 2] += q * n * pf; if (v > .5) { A[k] = P[k] - c.vx * H * 1.04; A[k + 2] = P[k + 2] - c.vz * H * 1.04; A[k + 1] -= v * .11 * H; } }
    else { const n = lx < 0 ? -1 : 1; P[k] += q * n * pl; P[k + 2] -= s * n * pl; A[k] = mistura(A[k], P[k] - c.vx * H * .5 - q * n * .8 * H, .5); A[k + 2] = mistura(A[k + 2], P[k + 2] - c.vz * H * .5 + s * n * .8 * H, .5); } return 1;
  }
  const CARROS = [];
  function passoCorpo(b) {
    const P = b.p, A = b.a, e = b.e; let mv = 0; b.t += H;
    for (let i = 0; i < NP; i++) { const k = i * 3; for (let q = 0; q < 3; q++) { let v = (P[k + q] - A[k + q]) * .994; v = limita(v, -.6, .6); A[k + q] = P[k + q]; P[k + q] += v; } P[k + 1] -= G * H * H; const x = P[k] - A[k], y = P[k + 1] - A[k + 1], z = P[k + 2] - A[k + 2]; mv += x * x + y * y + z * z; }
    const L = Mundo.celula(P[0], P[2]); let car = null; for (const c of CARROS) if (dist2(c.x, c.z, P[0], P[2]) < 40) car = c;
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < OSSOS.length; i++) haste(P, OSSOS[i][0], OSSOS[i][1], b.L[i], 1); for (let i = 0; i < MOLES.length; i++) haste(P, MOLES[i][0], MOLES[i][1], b.M[i], MOLES[i][2]);
      for (let i = 0; i < LONGE.length; i++) { const [m, n, l] = LONGE[i], x = P[n * 3] - P[m * 3], y = P[n * 3 + 1] - P[m * 3 + 1], z = P[n * 3 + 2] - P[m * 3 + 2], q = l * e; if (x * x + y * y + z * z < q * q) haste(P, m, n, q, .7); }
      if (it === 2 || it === 5) {
        dobras(P); if (car) for (let i = 0; i < NP; i++) contraCarro(P, A, i * 3, RAIO[i] * e, car); let forte = 0; for (let i = 0; i < NP; i++) forte = Math.max(forte, bate(P, A, i * 3, RAIO[i] * e * (i < 5 || i === 9 || i === 10 ? b.w : 1), L));
        if (forte > .03 && !b.bateu) { b.bateu = 1; if (b.d.nome) { Som.toca('corpo', { x: P[0], z: P[2], v: Math.min(1, forte * 9) }); } }
      }
    }
    mv /= NP; b.v = Math.sqrt(mv) / H; if (mv < 7e-6) b.quieto += H; else b.quieto = Math.max(0, b.quieto - H * .5); if (b.quieto > .35 || b.t > 7) b.dorme = true; if (car) { b.dorme = false; b.quieto = 0; }
    /* arrastado pelo chão deixa rastro */
    if (b.d.nome && b.bateu && b.v > 2.4 && (b.rasto -= b.v * H) <= 0) { b.rasto = .45; Efeitos.marca(P[0], Mundo.piso(P[0], P[2], P[1]), P[2], acaso(.12, .24)); }
  }
  /* joelho só dobra para trás e cotovelo só para a frente */
  function dobras(P) {
    let ax = P[9] - P[12], ay = P[10] - P[13], az = P[11] - P[14], ux = P[3] - P[0], uy = P[4] - P[1], uz = P[5] - P[2], fx = ay * uz - az * uy, fy = az * ux - ax * uz, fz = ax * uy - ay * ux; const l = Math.sqrt(fx * fx + fy * fy + fz * fz); if (l < 1e-4) return; fx /= l; fy /= l; fz /= l;
    const so = (i, m, j, s) => { const a = i * 3, b = m * 3, c = j * 3, d = ((P[b] - (P[a] + P[c]) / 2) * fx + (P[b + 1] - (P[a + 1] + P[c + 1]) / 2) * fy + (P[b + 2] - (P[a + 2] + P[c + 2]) / 2) * fz) * s; if (d > .012) return; const k = (.012 - d) * .5 * s; P[b] += fx * k; P[b + 1] += fy * k; P[b + 2] += fz * k; P[a] -= fx * k * .4; P[a + 1] -= fy * k * .4; P[a + 2] -= fz * k * .4; P[c] -= fx * k * .6; P[c + 1] -= fy * k * .6; P[c + 2] -= fz * k * .6; }; so(9, 11, 13, 1); so(10, 12, 14, 1); so(3, 5, 7, -1); so(4, 6, 8, -1);
  }
  /* pontos -> as 11 partes do corpo */
  function eixo(S, k, ox, oy, oz, ux, uy, uz, ax, ay, az, sx, sy) {
    let zx = ay * uz - az * uy, zy = az * ux - ax * uz, zz = ax * uy - ay * ux; const l = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1; zx /= l; zy /= l; zz /= l; const xx = uy * zz - uz * zy, xy = uz * zx - ux * zz, xz = ux * zy - uy * zx;
    S[k] = xx * sx; S[k + 1] = xy * sx; S[k + 2] = xz * sx; S[k + 3] = 0; S[k + 4] = ux * sy; S[k + 5] = uy * sy; S[k + 6] = uz * sy; S[k + 7] = 0; S[k + 8] = zx * sx; S[k + 9] = zy * sx; S[k + 10] = zz * sx; S[k + 11] = 0; S[k + 12] = ox; S[k + 13] = oy; S[k + 14] = oz; S[k + 15] = 1;
  }
  const engorda = (S, k, e, h) => { for (let i = 0; i < 3; i++) { S[k + i] *= e * h; S[k + 4 + i] *= e; S[k + 8 + i] *= e * h; } };
  function monta11(b) {
    const P = b.p, S = b.d.S, e = b.e, g = b.d.gordo || 1, h = (g + 1) / 2, hm = g > 1.1 ? h : 1, N = i => { const l = Math.hypot(P[i * 3] - P[0], 0) || 1; return l; }; let ux = P[3] - P[0], uy = P[4] - P[1], uz = P[5] - P[2], l = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1; ux /= l; uy /= l; uz /= l;
    const ax = P[9] - P[12], ay = P[10] - P[13], az = P[11] - P[14], c = .46 * e; eixo(S, 16, P[3] - ux * c, P[4] - uy * c, P[5] - uz * c, ux, uy, uz, ax, ay, az, e * g, e); const fx = S[24], fy = S[25], fz = S[26];
    eixo(S, 0, P[0], P[1], P[2], ux, uy, uz, P[27] - P[30], P[28] - P[31], P[29] - P[32], e * h, e); let vx = P[6] - P[3], vy = P[7] - P[4], vz = P[8] - P[5]; l = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1; eixo(S, 32, P[3], P[4], P[5], vx / l, vy / l, vz / l, ax, ay, az, e, e);
    const os = (k, i, j) => { Esq.osso(S, k, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], P[j * 3], P[j * 3 + 1], P[j * 3 + 2], fx, fy, fz); engorda(S, k, e, hm); }; os(48, 3, 5); os(64, 5, 7); os(80, 4, 6); os(96, 6, 8); os(112, 9, 11); os(128, 11, 13); os(144, 10, 12); os(160, 12, 14);
  }

  /* ---------- membros arrancados: uma corrente de dois ou três pontos ---------- */
  const membros = [], JUNTA = { bracoE: [[48, 'braco', 1], [64, 'antebraco', 0]], bracoD: [[80, 'braco', 1], [96, 'antebraco', 0]], maoE: [[64, 'antebraco', 0]], maoD: [[96, 'antebraco', 0]], pernaE: [[112, 'coxa', 2], [128, 'canela', 2]], pernaD: [[144, 'coxa', 2], [160, 'canela', 2]], peE: [[128, 'canela', 2]], peD: [[160, 'canela', 2]], cabeca: [[32, 'cabeca', 0]] };
  function membro(z, qual, vx, vy, vz) {
    const J = JUNTA[qual], n = J.length + 1, S = z.S, m = { nomes: J.map(j => j[1]), cores: J.map(j => z.cor[j[2]]), S: new Float32Array(16 * J.length), p: new Float32Array(n * 3), a: new Float32Array(n * 3), L: [], n, e: z.esc, t: 0, g: Math.random() * 6, cab: qual === 'cabeca' ? z : null }, P = m.p; J.forEach(([k], i) => { for (let q = 0; q < 3; q++) P[i * 3 + q] = S[k + 12 + q]; });
    const u = J[J.length - 1][0], f = qual === 'cabeca' ? .22 : /perna|pe/.test(qual) ? -.45 : -.3; for (let q = 0; q < 3; q++) P[(n - 1) * 3 + q] = S[u + 12 + q] + S[u + 4 + q] * f; for (let i = 0; i < n - 1; i++) m.L.push(Math.hypot(P[i * 3] - P[i * 3 + 3], P[i * 3 + 1] - P[i * 3 + 4], P[i * 3 + 2] - P[i * 3 + 5]));
    for (let i = 0; i < n; i++) { const r = .5 + Math.random() * 1.1; m.a[i * 3] = P[i * 3] - (vx * r + acaso(-1, 1)) * H; m.a[i * 3 + 1] = P[i * 3 + 1] - (vy * r) * H; m.a[i * 3 + 2] = P[i * 3 + 2] - (vz * r + acaso(-1, 1)) * H; } membros.push(m); if (membros.length > 26) membros.shift(); montaMembro(m);
  }
  function passoMembro(m) {
    const P = m.p, A = m.a, L = Mundo.celula(P[0], P[2]); let mv = 0; for (let i = 0; i < m.n * 3; i++) { const v = limita((P[i] - A[i]) * .994, -.5, .5); A[i] = P[i]; P[i] += v - (i % 3 === 1 ? G * H * H : 0); mv += v * v; }
    for (let it = 0; it < 3; it++) { for (let i = 0; i < m.n - 1; i++) haste(P, i, i + 1, m.L[i], 1); for (let i = 0; i < m.n; i++) bate(P, A, i * 3, m.cab ? .11 * m.e : .055 * m.e, L); } if (mv < 1e-6 * m.n) m.quieto = (m.quieto || 0) + H; if (m.quieto > .3 || m.t > 6) m.dorme = true; if (m.t < 1.1 && Math.random() < .5) Efeitos.sangue(P[0], P[1], P[2], 0, 0, 1, .4, Mundo.altura(P[0], P[2]));
  }
  function montaMembro(m) { const P = m.p, S = m.S, c = Math.cos(m.g), s = Math.sin(m.g); for (let i = 0; i < m.n - 1; i++) { const a = i * 3; if (m.cab) { let x = P[3] - P[0], y = P[4] - P[1], z = P[5] - P[2]; const l = Math.hypot(x, y, z) || 1; eixo(S, 0, P[0], P[1], P[2], x / l, y / l, z / l, c, .05, s, m.e, m.e); } else { Esq.osso(S, i * 16, P[a], P[a + 1], P[a + 2], P[a + 3], P[a + 4], P[a + 5], c, .1, s); engorda(S, i * 16, m.e, 1); } } }

  /* ---------- objetos soltos ---------- */
  const props = [], bombas = [], pesos = new Map(), VERMELHO = 0xa83a2a; let geoProp = new Map();
  /* m: quilos; f: quanto de embalo (kg·m/s) precisa para arrancar; som ao bater */
  function preparaPesos() {
    const M = MODELOS, p = (md, m, som, o) => { if (Array.isArray(md)) md.forEach(q => p(q, m, som, o)); else if (md) pesos.set(md, Object.assign({ m, f: m * 5, som }, o)); };
    p(M.cavalete, 14, 'madeira'); p(M.sacosAreia, 190, 'terra', { f: 1500 }); p(M.banco, 46, 'madeira', { f: 600 }); p(M.lixeira, 13, 'lata'); p(M.tambor, 20, 'lata', { tambor: 1 }); p(M.pneus, 30, 'borracha'); p(M.cacamba, 380, 'lata', { f: 3600 }); p(M.caixote, 14, 'madeira'); p(M.tabuas, 110, 'madeira', { f: 1100 }); p(M.barracaCamping, 9, 'pano'); p(M.arame, 24, 'lata'); p(M.orelhao, 70, 'lata', { f: 900 }); p(M.placaRua, 20, 'lata', { f: 350 }); p(M.cruz, 12, 'madeira'); p(M.bombaCombustivel, 150, 'lata', { f: 2600, tambor: 1 }); p(M.fardo, 180, 'palha', { f: 1500 }); p(M.bote, 80, 'madeira', { f: 900 }); p(M.guarita, 300, 'madeira', { f: 9000 }); p(M.cone, 3, 'pano');
    for (const k in MOVEIS) p(MOVEIS[k].md, limita(MOVEIS[k].w * MOVEIS[k].d * MOVEIS[k].h * 95, 8, 160), 'madeira');
  }
  const CERCA = { m: 24, f: 900, quebra: 'cerca', som: 'madeira' }, TELA = { m: 90, f: 4200, tela: 1, som: 'lata' }, SUCATA = { m: 0, f: 1e9, sucata: 1 };
  function peso(q) { if (q.prop) return q.prop.W; const o = q.objeto; if (!o) return null; if (o.carro) return null; if (o.tipoC === 'cerca') return CERCA; if (o.tipoC === 'tela') return TELA; return o.md ? pesos.get(o.md) || null : null; }

  /* apaga o objeto da malha do pedaço: junta os vértices dele num ponto só */
  function tiraDoPedaco(q, fica) {
    const o = q.objeto, p = q.ped; Mundo.tiraColisor(q); Mundo.estado.fora[o.id] = fica ? 1 : 2; if (!p || !p.perto) return; const at = p.perto.ma.geometry.attributes.position; if (q.v1 > q.v0) { at.array.fill(0, q.v0 * 3, q.v1 * 3); at.addUpdateRange(q.v0 * 3, (q.v1 - q.v0) * 3); at.needsUpdate = true; }
    for (const c of p.perto.cols) if (c !== q && c.objeto === o) Mundo.tiraColisor(c); const L = p.perto.interativos, i = L.findIndex(s => s.id === o.id); if (i >= 0) { o.inter = L[i]; L.splice(i, 1); } if (fica) Mundo.apagaLonge(p); Nav.sujar();
  }
  function modeloDe(o) { return o.md || o.mdF || (o.mdF = modela(m => o.faz(m, o, () => 0))); }
  function nasce(md, x, y, z, giro, esc, tinta, W, o) {
    let g = geoProp.get(md); if (!g) { const geo = geometriaDe(md); geo.computeBoundingBox(); const b = geo.boundingBox; geoProp.set(md, g = { geo, c: [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2], h: [Math.max(.05, (b.max.x - b.min.x) / 2), Math.max(.05, (b.max.y - b.min.y) / 2), Math.max(.05, (b.max.z - b.min.z) / 2)], cores: new Map() }); }
    let geo = g.geo; if (tinta !== undefined && tinta !== null) { geo = g.cores.get(tinta); if (!geo) { geo = new THREE.BufferGeometry(); geo.setAttribute('position', g.geo.attributes.position); geo.setAttribute('normal', g.geo.attributes.normal); const c = g.geo.attributes.color.array.slice(), r = [(tinta >> 16) & 255, (tinta >> 8) & 255, tinta & 255]; for (let i = 0; i < c.length; i += 4) for (let k = 0; k < 3; k++) c[i + k] = c[i + k] * r[k] / 255; geo.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); geo.boundingSphere = g.geo.boundingSphere; g.cores.set(tinta, geo); } }
    const s = Math.sin(giro), c = Math.cos(giro), h = g.h.map(v => v * esc), p = { W, o, md, tinta, esc, h, c: g.c, x: x + (g.c[0] * c + g.c[2] * s) * esc, y: y + g.c[1] * esc, z: z + (-g.c[0] * s + g.c[2] * c) * esc, q: new THREE.Quaternion().setFromAxisAngle(EY, giro), vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, m: W.m, iI: 1 / (W.m * (h[0] * h[0] + h[1] * h[1] + h[2] * h[2]) / 3 * 1.15), t: 0, quieto: 0, dorme: false, vida: W.tambor ? 26 : 60 };
    p.malha = new THREE.Mesh(geo, Mundo.material); p.malha.castShadow = p.malha.receiveShadow = true; p.malha.matrixAutoUpdate = false; cena.add(p.malha); props.push(p); if (props.length > 46) { let k = 0, md2 = 0; props.forEach((q, i) => { const d = dist2(q.x, q.z, jog.x, jog.z); if (q !== p && d > md2) { md2 = d; k = i; } }); someProp(k); } desenhaProp(p); return p;
  }
  const EY = new THREE.Vector3(0, 1, 0), mP = new THREE.Matrix4(), vP = new THREE.Vector3(), vE = new THREE.Vector3(), R9 = new Float64Array(9);
  function someProp(i) { const p = props[i]; cena.remove(p.malha); if (p.col) Mundo.tiraColisor(p.col); props.splice(i, 1); }
  function desenhaProp(p) { giraR(p.q); const c = p.c, e = p.esc; p.malha.matrix.compose(vP.set(p.x - (R9[0] * c[0] + R9[1] * c[1] + R9[2] * c[2]) * e, p.y - (R9[3] * c[0] + R9[4] * c[1] + R9[5] * c[2]) * e, p.z - (R9[6] * c[0] + R9[7] * c[1] + R9[8] * c[2]) * e), p.q, vE.setScalar(e)); p.malha.matrixWorldNeedsUpdate = true; }
  function giraR(q) { const x = q.x, y = q.y, z = q.z, w = q.w; R9[0] = 1 - 2 * (y * y + z * z); R9[1] = 2 * (x * y - z * w); R9[2] = 2 * (x * z + y * w); R9[3] = 2 * (x * y + z * w); R9[4] = 1 - 2 * (x * x + z * z); R9[5] = 2 * (y * z - x * w); R9[6] = 2 * (x * z - y * w); R9[7] = 2 * (y * z + x * w); R9[8] = 1 - 2 * (x * x + y * y); }
  /* arranca um objeto do lugar com a velocidade de quem bateu nele */
  function arranca(q, vx, vz, vel, W, vy) {
    W = W || peso(q); let p = q.prop; const o = q.objeto; if (!W) return null;
    if (!p) {
      if (W.quebra) { tiraDoPedaco(q, true); const L = o.L || 3, c = Math.cos(o.giro), s = Math.sin(o.giro); for (let i = 0; i < Math.min(12, 3 + L * 1.4); i++) { const l = acaso(-L / 2, L / 2), x = o.x + c * l, z = o.z - s * l, k = Math.exp(-dist2(x, z, O.x, O.z) * .04); caco(x, Mundo.altura(x, z) + acaso(.3, 1), z, vx * acaso(.3, 1.1) * k + acaso(-1, 1), acaso(1.5, 5) * (.4 + k), vz * acaso(.3, 1.1) * k + acaso(-1, 1), i % 3 ? 0x7a6248 : 0x9a7c58, [acaso(.08, .13), acaso(.4, 1.1), .1]); } Som.toca('quebra', { x: o.x, z: o.z, al: 60 }); return null; }
      const y = o.ya !== undefined ? o.ya : Mundo.altura(o.x, o.z) + (o.y || 0); tiraDoPedaco(q, false); p = nasce(modeloDe(o), o.x, y, o.z, o.giro, o.esc || 1, o.md ? o.tinta : undefined, W, o); if (o.inter && o.saque) { p.inter = o.inter; if (q.ped && q.ped.perto) q.ped.perto.interativos.push(o.inter); }
    } else acorda(p);
    const k = W.tela ? .5 : 1.02; p.vx = vx * k + acaso(-.6, .6); p.vz = vz * k + acaso(-.6, .6); p.vy = vy !== undefined ? vy : 1 + Math.min(6, vel * .16) * acaso(.6, 1.2); const g = Math.min(12, vel * .7) / Math.max(.6, p.h[1] + p.h[0]); p.wx += vz / (vel || 1) * g * acaso(.4, 1); p.wz -= vx / (vel || 1) * g * acaso(.4, 1); p.wy += acaso(-g, g) * .7; somDe(p, Math.min(1, .35 + vel / 16)); if (W.tambor && vel > 9 && inflama(p)) estoura(p, .12); return p;
  }
  const SOM_P = { madeira: 'bateMadeira', lata: 'bateLata', terra: 'corpo', borracha: 'quica', pano: 'corpo', palha: 'corpo' };
  function somDe(p, v) { if (p.somT > 0) return; p.somT = .12; Som.toca(SOM_P[p.W.som] || 'pedra', { x: p.x, z: p.z, v, r: limita(1.25 - p.m / 400, .6, 1.25) }); if (v > .3) Zumbis.barulho(p.x, p.z, 8 + v * 14); }
  function acorda(p) { p.dorme = false; p.quieto = 0; p.t = 0; if (p.col) { Mundo.tiraColisor(p.col); p.col = null; } }
  const inflama = p => p.W.tambor && (p.tinta === VERMELHO || p.md === MODELOS.bombaCombustivel);
  function estoura(p, t) { if (p.pavio) return; p.pavio = 1; bombas.push({ t, p }); }
  function passoProp(p) {
    const n = 2, h = H / n, [hx, hy, hz] = p.h; p.t += H; p.somT = Math.max(0, (p.somT || 0) - H); let toca = 0, forte = 0;
    for (let k = 0; k < n; k++) {
      p.vy -= G * h; p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; const q = p.q, ax = p.wx * h * .5, ay = p.wy * h * .5, az = p.wz * h * .5, x = q.x, y = q.y, z = q.z, w = q.w; q.set(x + ax * w + ay * z - az * y, y + ay * w + az * x - ax * z, z + az * w + ax * y - ay * x, w - ax * x - ay * y - az * z).normalize(); giraR(q); let fundo = 0;
      for (let i = 0; i < 8; i++) {
        const a = i & 1 ? hx : -hx, b = i & 2 ? hy : -hy, c = i & 4 ? hz : -hz, rx = R9[0] * a + R9[1] * b + R9[2] * c, ry = R9[3] * a + R9[4] * b + R9[5] * c, rz = R9[6] * a + R9[7] * b + R9[8] * c; if (ry > hy * .2 && p.y > 0 && ry > 0) continue; const X = p.x + rx, Y = p.y + ry, Z = p.z + rz, g = Mundo.piso(X, Z, Y + .12), pen = g - Y; if (pen <= 0) continue; toca++; if (pen > fundo) fundo = pen;
        let vx = p.vx + p.wy * rz - p.wz * ry, vy = p.vy + p.wz * rx - p.wx * rz, vz = p.vz + p.wx * ry - p.wy * rx; const im = 1 / p.m; if (vy < 0) { if (-vy > forte) forte = -vy; const j = -(1 + (vy < -1.2 ? .28 : 0)) * vy / (im + p.iI * (rx * rx + rz * rz)); p.vy += j * im; p.wx -= rz * j * p.iI; p.wz += rx * j * p.iI; const vt = Math.hypot(vx, vz); if (vt > 1e-3) { const jt = Math.min(j * .5 + p.m * .02, vt / (im + p.iI * (ry * ry + (rx * rx + rz * rz) * .5))), fx = -vx / vt * jt, fz = -vz / vt * jt; p.vx += fx * im; p.vz += fz * im; p.wx += ry * fz * p.iI; p.wy += (rz * fx - rx * fz) * p.iI; p.wz -= ry * fx * p.iI; } }
      }
      if (fundo > 0) p.y += fundo * .55;
    }
    const f = Math.exp(-(toca ? 1.6 : .15) * H); p.wx *= f; p.wy *= f; p.wz *= f; if (toca) { p.vx *= Math.exp(-.8 * H); p.vz *= Math.exp(-.8 * H); } if (forte > 1.6) somDe(p, Math.min(1, forte / 8));
    /* paredes: um círculo no meio do objeto */
    O.x = p.x; O.z = p.z; O.ignora = null; const r = Math.min(hx, hz) * .85 + .04; Mundo.resolve(O, r, p.y - hy, Math.max(.4, hy * 2)); const dx = O.x - p.x, dz = O.z - p.z, d = Math.hypot(dx, dz); if (d > 1e-3) { const nx = dx / d, nz = dz / d, v = p.vx * nx + p.vz * nz; p.x = O.x; p.z = O.z; if (v < 0) { p.vx -= nx * v * 1.35; p.vz -= nz * v * 1.35; if (v < -2) { somDe(p, Math.min(1, -v / 9)); p.wy += acaso(-2, 2); } } }
    for (const c of CARROS) { const s = Math.sin(c.giro), q = Math.cos(c.giro), ex = p.x - c.x, ez = p.z - c.z, lx = ex * q - ez * s, lz = ex * s + ez * q, w = c.V.w / 2 + r, l = c.V.d / 2 + r; if (Math.abs(lx) < w && Math.abs(lz) < l && p.y < c.y + c.V.h) { if (l - Math.abs(lz) < w - Math.abs(lx)) { const g = lz < 0 ? -1 : 1, e = (l - Math.abs(lz)) * g; p.x += s * e; p.z += q * e; } else { const g = lx < 0 ? -1 : 1, e = (w - Math.abs(lx)) * g; p.x += q * e; p.z -= s * e; } p.vx = mistura(p.vx, c.vx * 1.05, .8); p.vz = mistura(p.vz, c.vz * 1.05, .8); p.vy = Math.max(p.vy, .6); p.quieto = 0; } }
    const v2 = p.vx * p.vx + p.vy * p.vy + p.vz * p.vz; if (v2 > 16) for (const z of Zumbis.lista) if (!z.morto && !(z.batido > 0) && dist2(z.x, z.z, p.x, p.z) < Math.pow(z.raio + r + .1, 2) && Math.abs(z.y + .9 - p.y) < 1.2) { const v = Math.sqrt(v2); z.batido = .5; Zumbis.fere(z, Math.min(160, p.m * v * .22), { dx: p.vx / v, dz: p.vz / v, emp: Math.min(4, p.m * v * .012), arma: 'objeto', y: p.y }); p.vx *= .5; p.vz *= .5; }
    if (v2 + (p.wx * p.wx + p.wy * p.wy + p.wz * p.wz) * .1 < .05 && toca) p.quieto += H; else p.quieto = Math.max(0, p.quieto - H); if (p.quieto > .4 || p.t > 14) deita(p); if (p.inter) { p.inter.x = p.x; p.inter.y = p.y; p.inter.z = p.z; }
  }
  function deita(p) { p.dorme = true; p.vx = p.vy = p.vz = p.wx = p.wy = p.wz = 0; giraR(p.q); const g = Math.atan2(R9[2], R9[8]), c = Math.cos(g), s = Math.sin(g), [hx, hy, hz] = p.h; let w = 0, h = 0, d = 0; for (const [i, v] of [[0, hx], [1, hy], [2, hz]]) { const x = R9[i], y = R9[3 + i], z = R9[6 + i]; w += Math.abs(x * c - z * s) * v; h += Math.abs(y) * v; d += Math.abs(x * s + z * c) * v; } if (h > .16) p.col = Mundo.poeColisor({ x: p.x, z: p.z, hw: w, hd: d, c, s, y0: p.y - h, y1: p.y + h, prop: p, objeto: p.o, solto: true, baixo: true, metal: p.W.som === 'lata' }); }
  /* bala, facada ou pancada num objeto. Devolve true se ele reagiu */
  function pancada(q, v, dx, dz, x, y, z) {
    if (q.ninho) { Eventos.fere(q.ninho, v, x, y, z); return true; }
    const W = peso(q); if (!W) return false; const o = q.objeto, perigosa = W.tambor && ((q.prop ? q.prop.tinta : o.tinta) === VERMELHO || o && o.md === MODELOS.bombaCombustivel); if (perigosa) { const t = q.prop || q; t.furo = (t.furo || 0) + v; Efeitos.faisca(x, y, z, 5); if (t.furo > 40) { if (q.prop) estoura(q.prop, .05); else { const c = q; tiraDoPedaco(c, true); bombas.push({ t: .05, x: o.x, y: Mundo.altura(o.x, o.z), z: o.z }); } } return true; }
    if (W.quebra || W.tela || v * 7 < W.f * .35) return false; const f = Math.min(5, v * 2.2 / W.m); arranca(q, dx * f, dz * f, f * 1.5, W, 1 + f * .3); return true;
  }
  /* onda de choque: empurra corpos, objetos, carros e acende o que é inflamável */
  function explosao(x, y, z, r, f) {
    for (const b of corpos) { const d = dist(b.p[0], b.p[2], x, z); if (d > r * 1.2) continue; b.dorme = false; b.quieto = 0; b.t = Math.min(b.t, 1); for (let i = 0; i < NP; i++) { const k = i * 3, ex = b.p[k] - x, ey = b.p[k + 1] - y + .8, ez = b.p[k + 2] - z, l = Math.hypot(ex, ey, ez) || 1, q = f * 11 / (1 + l * .6) * H * acaso(.7, 1.3); b.a[k] -= ex / l * q; b.a[k + 1] -= (ey / l + .4) * q; b.a[k + 2] -= ez / l * q; } }
    const vistos = new Set(); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const q of Mundo.celula(x + i * 8, z + j * 8).slice()) { if (vistos.has(q) || !q.posto) continue; vistos.add(q); const W = peso(q); if (!W) continue; const ex = q.x - x, ez = q.z - z, d = Math.max(.4, Math.hypot(ex, ez) - (q.hw || q.r || 0) * .5); if (d > r) continue; const o = q.objeto, v = f * 9 * (1 - d / r * .7) * Math.min(1.4, 60 / W.m + .25); if (W.tambor && (o.tinta === VERMELHO || o.md === MODELOS.bombaCombustivel)) { const p = arranca(q, ex / d * v * .3, ez / d * v * .3, 2, W, 2); if (p) estoura(p, acaso(.12, .5)); continue; } if (v < 2) continue; O.x = x; O.z = z; arranca(q, ex / d * v, ez / d * v, v, W, v * .55); }
    for (const p of props) { if (p.dorme) continue; const ex = p.x - x, ez = p.z - z, d = Math.hypot(ex, ez) || 1; if (d < r && p.t > .05) { const v = f * 6 * (1 - d / r) * Math.min(1.4, 60 / p.m + .2); p.vx += ex / d * v; p.vz += ez / d * v; p.vy += v * .5; } }
    for (const c of Frota.lista) { const ex = c.x - x, ez = c.z - z, d = Math.hypot(ex, ez); if (d > r * 1.1 || d < .2) continue; const v = f * 5.5 * (1 - d / r * .8) * Math.min(1.5, 1000 / c.m); c.vx += ex / d * v; c.vz += ez / d * v; c.vy += v * .7; c.wy += acaso(-1, 1) * v * .3; c.wx += acaso(-1, 1) * v * .35; c.wz += acaso(-1, 1) * v * .35; c.acorda = 4; }
  }

  /* ---------- cacos e cápsulas ---------- */
  const NC = 150, C = { x: new Float32Array(NC), y: new Float32Array(NC), z: new Float32Array(NC), vx: new Float32Array(NC), vy: new Float32Array(NC), vz: new Float32Array(NC), g: new Float32Array(NC), w: new Float32Array(NC), t: new Float32Array(NC), e: Array.from({ length: NC }, () => [1, 1, 1]), ch: new Float32Array(NC), ex: Array.from({ length: NC }, () => new THREE.Vector3(1, 0, 0)), som: new Uint8Array(NC) }; let malhaC, iC = 0; const qC = new THREE.Quaternion(), cC = new THREE.Color();
  function caco(x, y, z, vx, vy, vz, cor, e = .12, som = 0) { const i = iC; iC = (iC + 1) % NC; C.x[i] = x; C.y[i] = y; C.z[i] = z; C.vx[i] = vx; C.vy[i] = vy; C.vz[i] = vz; C.g[i] = Math.random() * 6; C.w[i] = acaso(-16, 16); C.t[i] = som ? 9 : acaso(6, 12); C.e[i] = Array.isArray(e) ? e : [e * acaso(.5, 1.4), e * acaso(.3, 1), e * acaso(.5, 1.4)]; C.ex[i].set(acaso(-1, 1), acaso(-1, 1), acaso(-1, 1)).normalize(); C.ch[i] = Mundo.piso(x, z, y); C.som[i] = som; malhaC.setColorAt(i, cC.setHex(cor)); malhaC.instanceColor.needsUpdate = true; }
  const capsula = (x, y, z, vx, vy, vz, grande) => caco(x, y, z, vx, vy, vz, grande ? 0xa83020 : 0xd8a840, grande ? [.022, .022, .06] : [.012, .012, .03], grande ? 2 : 1);
  function passoCacos(dt) {
    let vivo = false; for (let i = 0; i < NC; i++) { if (C.t[i] <= 0) continue; vivo = true; C.t[i] -= dt; const some = Math.min(1, C.t[i] * 1.5); if (C.vy[i] || C.vx[i] || C.vz[i]) { C.vy[i] -= G * dt; C.x[i] += C.vx[i] * dt; C.y[i] += C.vy[i] * dt; C.z[i] += C.vz[i] * dt; C.g[i] += C.w[i] * dt; const a = C.ch[i] + Math.min(C.e[i][0], C.e[i][1]) * .5 + .01; if (C.y[i] < a) { C.y[i] = a; if (C.som[i] && C.vy[i] < -1) { Som.toca('capsula', { x: C.x[i], z: C.z[i], r: C.som[i] > 1 ? .6 : 1 }); } if (C.vy[i] < -1.1) { C.vy[i] *= -.34; C.vx[i] *= .6; C.vz[i] *= .6; C.w[i] *= .6; C.ch[i] = Mundo.piso(C.x[i], C.z[i], C.y[i] + .3); } else C.vx[i] = C.vy[i] = C.vz[i] = 0; } }
      mP.compose(vP.set(C.x[i], C.y[i], C.z[i]), qC.setFromAxisAngle(C.ex[i], C.g[i]), vE.set(C.e[i][0] * some, C.e[i][1] * some, C.e[i][2] * some)); malhaC.setMatrixAt(i, mP); if (C.t[i] <= 0) { mP.makeScale(0, 0, 0); malhaC.setMatrixAt(i, mP); } } malhaC.visible = vivo; if (vivo) malhaC.instanceMatrix.needsUpdate = true;
  }

  function monta(c) {
    cena = c; malhaC = new THREE.InstancedMesh(geometriaDe(modela(m => { m.tremor = .1; m.caixa(0, -.5, 0, 1, 1, 1, 0xffffff, { base: true, ao: .8 }); })), criaMaterial(), NC); malhaC.setColorAt(0, cC.setHex(0xffffff)); mP.makeScale(0, 0, 0); for (let i = 0; i < NC; i++) malhaC.setMatrixAt(i, mP); malhaC.frustumCulled = false; malhaC.castShadow = true; malhaC.visible = false; cena.add(malhaC); preparaPesos();
  }
  function atualiza(dt) {
    CARROS.length = 0; for (const c of Frota.lista) if ((c === jog.carro || c.acorda > 0) && c.vx * c.vx + c.vz * c.vz > .3) CARROS.push(c);
    for (let i = bombas.length - 1; i >= 0; i--) { const b = bombas[i]; b.t -= dt; if (b.t > 0) continue; bombas.splice(i, 1); let { x, y, z } = b; if (b.p) { x = b.p.x; y = b.p.y; z = b.p.z; const k = props.indexOf(b.p); if (k >= 0) someProp(k); if (b.p.o) Mundo.estado.fora[b.p.o.id] = 1; } for (let k = 0; k < 7; k++) caco(x, y + .5, z, acaso(-8, 8), acaso(4, 11), acaso(-8, 8), 0x8a3226, .3); Acoes.explode(x, y, z, 6.2, 210); Acoes.poeFogo(x, Mundo.piso(x, z, y + .3), z, 1.9, 7); }
    sobra = Math.min(sobra + dt, H * 3.5); let n = 0; while (sobra >= H && n < 3) { sobra -= H; n++; for (const b of corpos) if (!b.dorme) passoCorpo(b); for (const m of membros) if (!m.dorme) { m.t += H; passoMembro(m); } for (let i = props.length - 1; i >= 0; i--) if (!props[i].dorme) passoProp(props[i]); }
    if (n) { for (const b of corpos) if (!b.dorme || !b.pronto) { monta11(b); b.pronto = b.dorme; b.d.x = b.p[0]; b.d.z = b.p[2]; b.d.y = Mundo.piso(b.p[0], b.p[2], b.p[1]); } for (const m of membros) if (!m.dorme) montaMembro(m); for (const p of props) if (!p.dorme || !p.pronto) { desenhaProp(p); p.pronto = p.dorme; } }
    for (let i = membros.length - 1; i >= 0; i--) { const m = membros[i]; m.tt = (m.tt || 0) + dt; if (m.tt > 24) membros.splice(i, 1); } passoCacos(dt);
  }
  /* pedaço que vai embora leva os objetos soltos junto; quando voltar, eles estarão no lugar de antes */
  function soltaPedaco(p) { for (let i = props.length - 1; i >= 0; i--) { const q = props[i]; if (Mundo.pedacoEm(q.x, q.z) === p || q.o && Mundo.pedacoEm(q.o.x, q.o.z) === p) { if (q.o && Mundo.estado.fora[q.o.id] === 2) delete Mundo.estado.fora[q.o.id]; someProp(i); } } }
  function limpa() { corpos.length = membros.length = bombas.length = 0; while (props.length) someProp(0); C.t.fill(0); if (malhaC) { mP.makeScale(0, 0, 0); for (let i = 0; i < NC; i++) malhaC.setMatrixAt(i, mP); malhaC.instanceMatrix.needsUpdate = true; } }
  return { monta, atualiza, limpa, cai, chuta, solta, membro, membros, corpos, props, peso, arranca, pancada, explosao, caco, capsula, tiraDoPedaco, soltaPedaco, nasce, estoura, monta11 };
})();
