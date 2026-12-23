'use strict';
/* Zumbis: caminho até o jogador, sentidos, ataque, desenho em lote e as hordas da noite. */

/* ---------- mapa de caminhos: 128 m em volta do jogador, em quadrados de meio metro ----------
   Uma onda parte do jogador e marca a distância de cada quadrado; o zumbi só desce o número.
   Porta fechada e barricada custam caro mas passam: quem chega ali tem de quebrar. */
const Nav = (() => {
  const N = 256, C = .5, T = N * N, LAR = N * C, NB = 512;
  const novo = () => ({ c: new Uint8Array(T), ox: 0, oz: 0, ok: false }), campo = () => ({ d: new Uint16Array(T).fill(65535), ox: 0, oz: 0, ok: false });
  let custo = novo(), custo2 = novo(), A = campo(), B = campo(), tarefa = null, sujo = true, espera = 0, selo = 1; const baldes = Array.from({ length: NB }, () => []);
  const FOLGA = .2;

  function* raster(px, pz) {
    const K = custo2, c = K.c; K.ox = Math.floor((px - LAR / 2) / 8) * 8; K.oz = Math.floor((pz - LAR / 2) / 8) * 8; c.fill(0); selo++; const ox = K.ox, oz = K.oz, L = MAPA.lago;
    if (dist(px, pz, L.x, L.z) < L.r + 130) for (let j = 0; j < N; j += 2) { for (let i = 0; i < N; i += 2) if (Mundo.profundidade(ox + (i + 1) * C, oz + (j + 1) * C) > 1.05) { const k = j * N + i; c[k] = c[k + 1] = c[k + N] = c[k + N + 1] = 255; } if (j % 64 === 0) yield; }
    let feitos = 0;
    for (let z = oz + 4; z < oz + LAR; z += 8) for (let x = ox + 4; x < ox + LAR; x += 8) for (const q of Mundo.celula(x, z)) {
      if (q.nav === selo || q.teto || q.piso) continue; q.nav = selo; const h = Mundo.altura(q.x, q.z); if (q.y1 < h + .5 || q.y0 > h + 1.75) continue;
      let v = 255; if (q.alvo) v = Math.min(230, 70 + (q.alvo.barr || 0) * 45 + (q.alvo.ferro || q.alvo.enrolar ? 45 : 0)); else if (q.obra) v = q.obra.tipo === 'chapa' ? 230 : q.obra.tipo === 'parede' ? 150 : q.obra.tipo === 'portao' ? 120 : 90; else if (q.veiculo) v = 255;
      const e = q.r !== undefined ? q.r + FOLGA : 0, hw = q.r !== undefined ? 0 : q.hw + FOLGA, hd = q.r !== undefined ? 0 : q.hd + FOLGA, ex = e || Math.abs(q.c) * hw + Math.abs(q.s) * hd, ez = e || Math.abs(q.s) * hw + Math.abs(q.c) * hd;
      const i0 = Math.max(0, Math.ceil((q.x - ex - ox) / C - .5)), i1 = Math.min(N - 1, Math.floor((q.x + ex - ox) / C - .5)), j0 = Math.max(0, Math.ceil((q.z - ez - oz) / C - .5)), j1 = Math.min(N - 1, Math.floor((q.z + ez - oz) / C - .5));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = ox + (i + .5) * C - q.x, dz = oz + (j + .5) * C - q.z; if (e ? dx * dx + dz * dz > e * e : Math.abs(dx * q.c - dz * q.s) > hw || Math.abs(dx * q.s + dz * q.c) > hd) continue; const k = j * N + i; if (v > c[k]) c[k] = v; }
      if (++feitos % 260 === 0) yield;
    }
    for (const o of Obras.lista) if (o.tipo === 'espinhos') { const i = Math.floor((o.x - ox) / C), j = Math.floor((o.z - oz) / C); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = (j + b) * N + i + a; if (i + a > 0 && i + a < N && j + b > 0 && j + b < N && c[k] < 30) c[k] = 30; } } yield;
    /* um pouco mais caro encostado em parede, para não raspar nas quinas */
    for (let j = 1; j < N - 1; j++) { for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (c[k] === 0 && (c[k - 1] === 255 || c[k + 1] === 255 || c[k - N] === 255 || c[k + N] === 255)) c[k] = 4; } if (j % 60 === 0) yield; }
    K.ok = true; custo2 = custo; custo = K;
  }
  function* onda(px, pz) {
    const K = custo, c = K.c, D = B.d; B.ox = K.ox; B.oz = K.oz; D.fill(65535); for (const b of baldes) b.length = 0; let i = Math.floor((px - K.ox) / C), j = Math.floor((pz - K.oz) / C); if (i < 1 || j < 1 || i > N - 2 || j > N - 2) return;
    const s = j * N + i; D[s] = 0; baldes[0].push(s); let vivos = 1, n = 0;
    for (let d = 0; vivos > 0 && d < 60000; d++) {
      const b = baldes[d & (NB - 1)];
      while (b.length) {
        const k = b.pop(); vivos--; if (D[k] !== d) continue; const x = k & (N - 1), y = k >> 8; if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
        const l = c[k - 1] !== 255, r = c[k + 1] !== 255, u = c[k - N] !== 255, o = c[k + N] !== 255, passo = (q, w) => { const e = d + w + c[q]; if (e < D[q]) { D[q] = e; baldes[e & (NB - 1)].push(q); vivos++; } };
        if (l) passo(k - 1, 5); if (r) passo(k + 1, 5); if (u) passo(k - N, 5); if (o) passo(k + N, 5);
        if (l && u && c[k - N - 1] !== 255) passo(k - N - 1, 7); if (r && u && c[k - N + 1] !== 255) passo(k - N + 1, 7); if (l && o && c[k + N - 1] !== 255) passo(k + N - 1, 7); if (r && o && c[k + N + 1] !== 255) passo(k + N + 1, 7);
        if (++n % 5200 === 0) yield;
      }
    }
    B.ok = true; const t = A; A = B; B = t;
  }
  function* tudo(px, pz) { const longe = !custo.ok || Math.abs(px - custo.ox - LAR / 2) > 18 || Math.abs(pz - custo.oz - LAR / 2) > 18; if (longe || sujo) { sujo = false; yield* raster(px, pz); } yield; yield* onda(jog.x, jog.z); }
  function atualiza(dt) { espera -= dt; if (!tarefa && espera <= 0) { tarefa = tudo(jog.x, jog.z); } if (tarefa) { const t0 = performance.now(); do { if (tarefa.next().done) { tarefa = null; espera = .22; break; } } while (performance.now() - t0 < 1.3); } }
  const jaTudo = () => { sujo = true; for (const _ of tudo(jog.x, jog.z)); tarefa = null; };
  /* direção para descer até o jogador. Devolve a distância em passos, ou -1 fora do mapa de caminhos */
  const DX = [-1, 1, 0, 0, -1, 1, -1, 1], DZ = [0, 0, -1, 1, -1, -1, 1, 1];
  function direcao(x, z, o) {
    if (!A.ok) return -1; let i = Math.floor((x - A.ox) / C), j = Math.floor((z - A.oz) / C); if (i < 3 || j < 3 || i > N - 4 || j > N - 4) return -1; const D = A.d; let k = j * N + i, d0 = D[k];
    if (d0 === 65535) { let m = 65535, mk = -1; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const q = k + b * N + a; if (D[q] < m) { m = D[q]; mk = q; } } if (mk < 0) return -1; o.x = A.ox + ((mk & 255) + .5) * C - x; o.z = A.oz + ((mk >> 8) + .5) * C - z; const l = Math.hypot(o.x, o.z) || 1; o.x /= l; o.z /= l; return m; }
    let q = k; for (let p = 0; p < 3; p++) { let m = D[q], mk = q; for (let n = 0; n < 8; n++) { const w = q + DX[n] + DZ[n] * N; if (D[w] >= m) continue; if (n > 3 && (D[q + DX[n]] === 65535 || D[q + DZ[n] * N] === 65535)) continue; m = D[w]; mk = w; } if (mk === q) break; q = mk; if ((p > 0 || m < 6) && custo.c[q] > 60) break; }
    if (q === k) { o.x = jog.x - x; o.z = jog.z - z; } else { o.x = A.ox + ((q & 255) + .5) * C - x; o.z = A.oz + ((q >> 8) + .5) * C - z; } const l = Math.hypot(o.x, o.z) || 1; o.x /= l; o.z /= l; return d0;
  }
  const livre = (x, z) => { if (!custo.ok) return true; const i = Math.floor((x - custo.ox) / C), j = Math.floor((z - custo.oz) / C); return i < 1 || j < 1 || i > N - 2 || j > N - 2 || custo.c[j * N + i] < 5; };
  const alcanca = (x, z) => { if (!A.ok) return true; const i = Math.floor((x - A.ox) / C), j = Math.floor((z - A.oz) / C); return i < 1 || j < 1 || i > N - 2 || j > N - 2 || A.d[j * N + i] !== 65535; };
  return { atualiza, jaTudo, direcao, livre, alcanca, sujar() { sujo = true; }, zera() { custo.ok = A.ok = B.ok = false; tarefa = null; sujo = true; espera = 0; } };
})();

const TIPOS_Z = {
  errante: { nome: 'Um errante', vida: 60, anda: .8, corre: [2, 3], dano: 9, xp: 6, porta: 4 },
  corredor: { nome: 'Um corredor', vida: 44, anda: 1.1, corre: [4.8, 5.6], dano: 8, xp: 10, porta: 3, magro: true },
  rastejante: { nome: 'Um rastejante', vida: 38, anda: .45, corre: [1.5, 2.1], dano: 7, xp: 7, porta: 2 },
  cao: { nome: 'Um cão infectado', vida: 30, anda: 1.5, corre: [6.2, 7.2], dano: 7, xp: 9, porta: 1 },
  gritador: { nome: 'Um gritador', vida: 55, anda: .9, corre: [2.6, 3], dano: 7, xp: 18, porta: 3 },
  saltador: { nome: 'Um saltador', vida: 56, anda: 1, corre: [4, 4.7], dano: 13, xp: 20, porta: 3, magro: true },
  cuspidor: { nome: 'Um cuspidor', vida: 58, anda: .8, corre: [2.6, 3.2], dano: 9, xp: 20, porta: 3 },
  soldado: { nome: 'Um soldado', vida: 95, anda: .8, corre: [2.4, 3.1], dano: 12, xp: 16, porta: 5, capacete: true },
  inchado: { nome: 'Um inchado', vida: 120, anda: .6, corre: [1.7, 2], dano: 12, xp: 24, porta: 6, gordo: 1.5, esc: 1.08 },
  bruto: { nome: 'Um brutamontes', vida: 440, anda: .8, corre: [2.2, 2.5], dano: 27, xp: 70, porta: 26, gordo: 1.24, esc: 1.38, grande: true, especial: true },
  colosso: { nome: 'O colosso', vida: 1350, anda: .8, corre: [2.5, 2.8], dano: 38, xp: 340, porta: 70, gordo: 1.42, esc: 2.05, grande: true, especial: true, chefe: true },
};

const Zumbis = (() => {
  const lista = [], PELE = [0x8a9a78, 0x9aa488, 0x7f8f7a, 0xa39a80, 0x918a76, 0x6f806c, 0xa8a890, 0x8a7a6a], ROUPA = [0x9a3b2e, 0x3f6f80, 0xd2a63a, 0x5f7a4a, 0x7a6a58, 0xb8b0a0, 0x4a4a55, 0x8a5a7a, 0xc8742c, 0x3a5a48, 0xd8d0c0, 0x6a3a30, 0x2f3a4a, 0xa8b4b8], CALCA = [0x3a4456, 0x4a4238, 0x2e3238, 0x5a5040, 0x3f4a3a, 0x6a5a48, 0x26282e], CABELO = [0x1c1614, 0x3a281c, 0x5a4a3a, 0x8a8478, 0x26201c];
  const PARTES = [['quadril', 1], ['tronco', 1], ['cabeca', 1], ['braco', 2], ['antebraco', 2], ['coxa', 2], ['canela', 2], ['cabeloCurto', 1], ['cabeloLongo', 1], ['chapeuPalha', 1], ['capacete', 1], ['cao_corpo', .25], ['cao_cabeca', .25], ['cao_rabo', .25], ['cao_perna', 1]], M = {}, CAP = 200;
  /* as onze peças do corpo, na ordem da pose: malha e qual das quatro cores usa. SOME: quais peças vão embora com cada membro */
  const PECAS = [['quadril', 2], ['tronco', 1], ['cabeca', 0], ['braco', 1], ['antebraco', 0], ['braco', 1], ['antebraco', 0], ['coxa', 2], ['canela', 2], ['coxa', 2], ['canela', 2]], SOME = { bracoE: 24, bracoD: 96, maoE: 16, maoD: 64, pernaE: 384, pernaD: 1536, peE: 256, peD: 1024, cabeca: 4 }, TOCO = { bracoE: 48, bracoD: 80, maoE: 64, maoD: 96, pernaE: 112, pernaD: 144, peE: 128, peD: 160, cabeca: 32 };
  let id = 1, ordem = 0, somT = 0, atkT = 0, perigo = 0, perto = 0, nuvens = [], iscas = [], bolas; const tiros = [], pocas = [], cT = new THREE.Color(), dir = { x: 0, z: 0 }, O = { x: 0, z: 0, ignora: null };

  function monta(cena) {
    /* o cão infectado usa o mesmo corpo do Caramelo, com o pelo sujo, falhas e feridas */
    const doente = g => { const c = g.attributes.color.array.slice(), r = criaSorteio(31); for (let i = 0; i + 11 < c.length; i += 12) { const f = r(), q = f < .13 ? [92, 18, 14] : f < .3 ? [58, 50, 44] : null; for (let v = 0; v < 3; v++) { const o = i + v * 4, l = c[o] * .42 + c[o + 1] * .42 + c[o + 2] * .16; if (q) { c[o] = q[0]; c[o + 1] = q[1]; c[o + 2] = q[2]; } else { c[o] = l * .92; c[o + 1] = l * .9; c[o + 2] = l * .74; } } } g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); return g; };
    for (const [n, k] of PARTES) { const m = M[n] = new THREE.InstancedMesh(/^cao/.test(n) ? doente(geometriaDe(CORPO[n])) : geometriaDe(CORPO[n]), Mundo.material, CAP * k + 34 | 0); m.setColorAt(0, cT.setHex(0xffffff)); m.castShadow = !/cabelo/.test(n); m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.dono = []; cena.add(m); }
    bolas = new THREE.InstancedMesh(geometriaDe(modela(m => { m.r = criaSorteio(9); m.bolha(0, 0, 0, 1, 1, 1, 0xffffff, { seg: 7, an: 5, irr: .12 }); })), Mundo.material, 20); bolas.setColorAt(0, cT.setHex(0xffffff)); bolas.frustumCulled = false; bolas.count = 0; bolas.castShadow = true; cena.add(bolas);
  }

  const COR_TIPO = { soldado: [0, 0x5c6340, 0x545a3a], cuspidor: [0x9ab048, 0x4a4a34, 0], saltador: [0xa87c70, 0xa87c70, 0x2e2a2c], colosso: [0x7a6a5e, 0x6e5c50, 0x35322e], inchado: [0x9a9c80, 0, 0], cao: [0xd8dcd0, 0, 0] };
  function cria(tipo, x, z, o = {}) {
    const T = TIPOS_Z[tipo], r = Math.random, dia = Ceu.est.dia, X = COR_TIPO[tipo] || [0, 0, 0], tinta = (a, L) => cT.setHex(a || umDe(L)).clone(), pele = tinta(X[0], PELE), cao = tipo === 'cao', nu = !X[1] && r() < .07;
    const z0 = { id: id++, tipo, T, nome: T.nome, x, z, y: Mundo.piso(x, z, Mundo.altura(x, z) + .35), vx: 0, vz: 0, giro: r() * TAU, vidaMax: T.vida * (1 + Math.min(1.1, (dia - 1) * .055)), esc: (T.esc || 1) * acaso(.92, 1.07), raio: T.chefe ? .72 : T.grande ? .5 : T.gordo ? .4 : cao ? .27 : .31, grande: T.grande, especial: T.especial, vel: acaso(...T.corre), alerta: false, aten: 0, perde: 0, ve: false, tp: r() * .3, estado: 'vaga', ax: x, az: z, espera: r() * 5, atk: null, cool: 0, cool2: acaso(1, 3), camb: 0, morto: 0, queda: 1, fase: r() * 6, sem: r() * 100, P: new Float32Array(24), S: new Float32Array(176), dist: 99, al: 0, som: acaso(2, 12), preso: 0, desvio: 0, nasce: 0, fogo: 0, batido: 0,
      sumiu: 0, pv: {}, flanco: acaso(-1, 1) * (tipo === 'corredor' || cao ? 1.5 : 1), manca: r() < .35 ? acaso(.25, .6) * umDe([-1, 1]) : 0, rasteja: tipo === 'rastejante', caido: null, salto: null, lanca: null, agarrado: 0, come: !!o.come,
      cor: [pele, nu ? pele : tinta(X[1], ROUPA), tinta(X[2], CALCA), tinta(0, CABELO)], cabelo: tipo === 'soldado' || T.grande || tipo === 'saltador' ? 0 : r() < .2 ? 0 : r() < .6 ? 1 : 2, chapeu: o.chapeu && r() < .45, capacete: T.capacete && r() < .8, curva: tipo === 'saltador' ? .5 : acaso(.06, .34), torto: acaso(-.12, .12), cab: acaso(-.35, .35), braE: acaso(.35, 1), braD: acaso(.35, 1), pedaco: o.pedaco === undefined ? null : o.pedaco, horda: !!o.horda, dentro: !!o.dentro, manada: o.manada || null, gordo: T.gordo || (T.magro ? .87 : acaso(.9, 1.14)) };
    if (tipo === 'rastejante') { z0.sumiu = umDe([384, 1536, 1920, 256, 1280]); } else if (!T.grande && !cao && r() < .06) z0.sumiu = umDe([24, 96, 16, 64]);
    z0.vida = z0.vidaMax; z0.dist = dist(x, z, jog.x, jog.z); if (o.horda) alerta(z0, true); lista.push(z0); poseia(z0, 0); return z0;
  }

  /* ---------- sentidos ---------- */
  function alerta(z, quieto) {
    if (z.alerta || z.morto) return; z.alerta = true; z.aten = 1; z.perde = 0; z.ux = jog.x; z.uz = jog.z; z.estado = 'persegue'; z.come = false; z.manada = null; if (quieto) return;
    if (somT <= 0) { Som.toca(z.grande ? 'rugido' : z.tipo === 'cao' ? 'latidoZ' : 'viu', { x: z.x, z: z.z }); somT = .25; } if (z.tipo === 'gritador') z.grita = 1.7;
    for (const q of lista) if (q !== z && !q.alerta && !q.morto && dist2(q.x, q.z, z.x, z.z) < (z.tipo === 'cao' ? 200 : 64)) { if (z.tipo === 'cao' && q.tipo === 'cao') { alerta(q, true); continue; } q.estado = 'investiga'; q.ax = jog.x + acaso(-3, 3); q.az = jog.z + acaso(-3, 3); q.tempo = 0; }
  }
  /* r: até onde o som chega. forte: quem está perto já sabe que é você */
  function barulho(x, z, r, forte, doJogador) {
    if (Ceu.est.chuva > .4) r *= .75; const r2 = r * r; for (const q of lista) { if (q.morto || q.alerta || q.isca) continue; const d2 = dist2(q.x, q.z, x, z); if (d2 > r2) continue; const d = Math.sqrt(d2); if (doJogador && d < r * .4 && Math.random() < .35 || forte && d < r * .3) { alerta(q); continue; } const e = d * .16; q.estado = 'investiga'; q.come = false; q.ax = x + acaso(-e, e); q.az = z + acaso(-e, e); q.tempo = 0; q.aten = Math.min(.8, q.aten + .2); }
  }
  const olhos = z => z.rasteja || z.caido ? .4 : z.tipo === 'cao' ? .6 : 1.55 * z.esc;
  function percebe(z, dt) {
    if (!jog.vivo) { z.alerta = false; if (z.estado === 'persegue') z.estado = 'vaga'; z.ve = false; return; } const dx = jog.x - z.x, dz = jog.z - z.z, d = z.dist, an = Math.abs(difAngulo(z.giro, Math.atan2(dx, dz))), E = Ceu.est; let a = mistura(27, 14, E.escuro) * (E.vis < .5 ? .7 : 1);
    if (jog.abaixado) a *= .48; if (jog.correndo) a *= 1.25; if (jog.lanterna && E.escuro > .4) a += 9; if (jog.carro) a *= 1.7; if (z.tipo === 'cao') a *= 1.3; if (z.come) a *= .5; if (an > 1.2) a *= jog.abaixado ? .06 : .22; if (z.alerta) a = Math.max(32, a * 1.6);
    z.ve = d < a && Mundo.visao(z.x, z.y + olhos(z), z.z, jog.x, jog.y + (jog.abaixado ? .8 : 1.35), jog.z);
    if (z.alerta) { if (z.ve || d < 3) { z.perde = 0; z.ux = jog.x; z.uz = jog.z; } else { z.perde += dt; if (z.perde > (z.horda || z.T.chefe ? 60 : 9)) { z.alerta = false; z.aten = .4; z.estado = 'investiga'; z.ax = z.ux; z.az = z.uz; z.tempo = 0; } } }
    else if (z.ve) { z.aten += dt * (d < 4 ? 5 : d < 9 ? 2.1 : .85) * (an < .6 ? 1.4 : 1); if (z.aten >= 1) alerta(z); } else z.aten = Math.max(0, z.aten - dt * .25);
    /* iscas: sinalizador aceso e o cachorro latindo */
    z.isca = null; if (!z.grande) for (const i of iscas) if (dist2(i.x, i.z, z.x, z.z) < i.r * i.r && !(z.ve && d < 5)) { z.isca = i; break; }
  }

  /* ---------- cada zumbi ---------- */
  function passo(z, dt) {
    if (z.morto) { z.morto += dt; if (z.corpo || z.afunda) return; z.vx *= Math.exp(-5 * dt); z.vz *= Math.exp(-5 * dt); O.x = z.x + z.vx * dt; O.z = z.z + z.vz * dt; z.y = amortece(z.y, Mundo.resolve(O, .3, z.y), 12, dt); z.x = O.x; z.z = O.z; return; }
    const dx = jog.x - z.x, dz = jog.z - z.z, d = z.dist = Math.sqrt(dx * dx + dz * dz), T = z.T; z.tp -= dt; if (z.tp <= 0) { const q = .24 + Math.random() * .1 + (d > 40 ? .3 : 0); percebe(z, q - z.tp); z.tp = q; } z.cool -= dt; z.cool2 -= dt; if (z.batido > 0) z.batido -= dt; if (z.dor > 0) z.dor -= dt * 5; z.nasce = Math.min(1, z.nasce + dt * 2.4); z.al = amortece(z.al, z.alerta ? 1 : 0, 5, dt);
    if (z.jorra > 0) { z.jorra -= dt; if (Math.random() < dt * 26) { const S = z.S, k = z.jorraK; Efeitos.sangue(S[k + 12], S[k + 13], S[k + 14], acaso(-.5, .5), acaso(-.5, .5), 1, .7, z.y); } }
    if (z.fogo > 0) { z.fogo -= dt; z.vida -= dt * (z.grande ? 34 : 17); if (Math.random() < dt * 16) Efeitos.fogo(z.x, z.y + acaso(.3, 1.5) * z.esc, z.z, .2, .8); if (z.vida <= 0) { mata(z, { dx: 0, dz: 0, arma: 'fogo' }); return; } }
    let lento = 1; for (const o of Obras.espinhos) if (Math.abs(o.x - z.x) < 1.1 && Math.abs(o.z - z.z) < 1.1) { lento = .3; z.espT = (z.espT || 0) - dt; if (z.espT <= 0) { z.espT = .5; Obras.gasta(o, z.grande ? 14 : 5); if (fere(z, 13 * jog.M.obra, { dx: 0, dz: 0, arma: 'espinhos', leve: true })) return; } }
    if (z.salto && z.salto.fase === 1) { noAr(z, dt, d); return; }
    let vx = 0, vz = 0, v = 0, olha = null; const freia = k => { z.vx *= Math.exp(-k * dt); z.vz *= Math.exp(-k * dt); };
    if (z.agarrado) { freia(14); if (!jog.golpe || jog.golpe.A.agarra !== z) z.agarrado = 0; }
    else if (z.caido) { freia(3.4); z.caido.t += dt; if (z.caido.t > z.caido.dur) { z.caido = null; z.cool = Math.max(z.cool, .25); } }
    else if (z.camb > 0) { z.camb -= dt; freia(4.5); }
    else if (z.salto) { freia(9); z.salto.t += dt; if (z.salto.fase === 0) { z.giro = amorteceAngulo(z.giro, Math.atan2(dx, dz), 12, dt); if (z.salto.t > .48) decola(z, d); } else if (z.salto.t > .6) { z.salto = null; z.cool2 = acaso(3.2, 6); z.cool = Math.max(z.cool, .2); } }
    else if (z.lanca) { freia(7); const a = z.lanca; a.t += dt / a.dur; z.giro = amorteceAngulo(z.giro, Math.atan2(dx, dz), 9, dt); if (!a.feito && a.t > .56) { a.feito = true; atira(z, a.tipo, d); } if (a.t >= 1) { z.lanca = null; z.cool2 = a.tipo === 'pedra' ? acaso(5, 9) : acaso(2.8, 5); } }
    else if (z.grita > 0) { z.grita -= dt; olha = Math.atan2(dx, dz); if (!z.gritou) { z.gritou = true; Som.toca('grito', { x: z.x, z: z.z, al: 70 }); barulho(z.x, z.z, 80); Hordas.reforco(z); } z.vx *= .8; z.vz *= .8; }
    else if (z.atk) ataca(z, dt, d);
    else {
      const I = z.isca;
      if (I) { const ix = I.x - z.x, iz = I.z - z.z, l = Math.hypot(ix, iz) || 1; if (l > 1.6) { vx = ix / l; vz = iz / l; v = z.vel * .9; } olha = Math.atan2(ix, iz); if (I.cao && l < 1.5 && z.cool <= 0) comeca(z, { cao: I.cao }); }
      else if (z.estado === 'persegue') {
        const alcance = z.raio + (jog.carro ? 1.5 : z.rasteja ? .8 : .92), alto = Math.abs(jog.y - z.y), pe = !jog.carro && alto < 1.6; if (d < alcance && alto < 1.4 && z.cool <= 0 && (z.ve || d < .8)) comeca(z, { jogador: true });
        if (z.tipo === 'saltador' && pe && z.ve && d > 3.4 && d < 10 && z.cool2 <= 0 && Mundo.superficie(z.x, z.z, z.y) !== 5) { z.salto = { t: 0, fase: 0 }; Som.toca('salta', { x: z.x, z: z.z, r: .7 }); }
        if (z.tipo === 'cuspidor' && z.ve && d > 4 && d < 17 && z.cool2 <= 0) { z.lanca = { tipo: 'cuspe', t: 0, dur: .95 }; Som.toca('cospe', { x: z.x, z: z.z }); }
        if (T.chefe) { if (z.ve && d > 9 && d < 40 && z.cool2 <= 0) { z.lanca = { tipo: 'pedra', t: 0, dur: 1.25 }; Som.toca('esforco', { x: z.x, z: z.z, r: .5, al: 60 }); } else if (d < 4 && z.cool <= 0 && !z.lanca && Math.random() < dt * 1.6) comeca(z, { pisao: true, jogador: true }); }
        /* investida do brutamontes */
        if (z.grande) { z.inv = (z.inv === undefined ? 3 : z.inv) - dt; if (z.inv <= 0 && z.ve && d > 4 && d < (T.chefe ? 22 : 15) && !z.lanca) { z.corrida = 1.6; z.inv = acaso(7, 11); z.cx = dx / d; z.cz = dz / d; Som.toca('rugido', { x: z.x, z: z.z, al: 60, r: T.chefe ? .7 : 1 }); } if (z.corrida > 0) { z.corrida -= dt; vx = z.cx; vz = z.cz; v = T.chefe ? 8.6 : 7.4; if (Math.random() < dt * 14) Efeitos.poeira(z.x, z.y, z.z, 2, 0xb89a74, 1.4); if (d < 1.4 + z.raio) { z.corrida = 0; comeca(z, { jogador: true, rapido: true }); } } }
        if (!v && !z.salto && !z.lanca && d > z.raio + .42) {
          const n = d < 1.6 && z.ve ? -1 : Nav.direcao(z.x, z.z, dir), reto = n < 0 || (z.ve && d < 14 && alto < .6 && !z.preso); if (reto) { vx = dx / d; vz = dz / d; } else { vx = dir.x; vz = dir.z; }
          v = z.vel * (Ceu.est.escuro > .8 ? 1.1 : 1) * (1 + Ceu.est.sangue * .14) * (T.grande || d > 5 ? 1 : .94); if (z.perde > 3 && n < 0 && !z.horda) { const ux = z.ux - z.x, uz = z.uz - z.z, l = Math.hypot(ux, uz) || 1; vx = ux / l; vz = uz / l; }
          /* cada um vem por um lado: o grupo cerca em vez de fazer fila */
          if (reto && z.ve && !T.grande && d > 2) { const a = z.flanco * suave(2, 7, d) * .75, c = Math.cos(a), s = Math.sin(a), q = vx * c - vz * s; vz = vx * s + vz * c; vx = q; }
          if (z.tipo === 'cuspidor' && z.ve) { if (d < 6) { vx = -dx / d; vz = -dz / d; v = 2.2; } else if (d < 11) v = 0; olha = Math.atan2(dx, dz); }
          if (z.recua > 0) { z.recua -= dt; const c = Math.cos(2.1 * z.lado2), s = Math.sin(2.1 * z.lado2), ex = dx / d, ez = dz / d; vx = ex * c - ez * s; vz = ex * s + ez * c; v = z.vel * .8; }
        } if (d < 4 && !(z.recua > 0)) olha = Math.atan2(dx, dz);
      } else if (z.estado === 'investiga') { const ix = z.ax - z.x, iz = z.az - z.z, l = Math.hypot(ix, iz); z.tempo = (z.tempo || 0) + dt; if (l < 1.4 || z.tempo > 16) { z.estado = 'vaga'; z.espera = acaso(3, 8); z.ax = z.x; z.az = z.z; } else { vx = ix / l; vz = iz / l; v = T.anda * 1.9; } }
      else if (z.manada) { const m = z.manada, ix = m.x + z.mox - z.x, iz = m.z + z.moz - z.z, l = Math.hypot(ix, iz) || 1; vx = m.dx * .6 + ix / l * .5; vz = m.dz * .6 + iz / l * .5; v = l > 1 ? 1.35 : .8; }
      else if (!z.come) { z.espera -= dt; const ix = z.ax - z.x, iz = z.az - z.z, l = Math.hypot(ix, iz); if (z.espera <= 0) { z.espera = acaso(4, 14); const a = Math.random() * TAU, q = z.dentro ? acaso(.5, 2) : acaso(2, 9); z.ax = z.x + Math.cos(a) * q; z.az = z.z + Math.sin(a) * q; } else if (l > .5) { vx = ix / l; vz = iz / l; v = T.anda; } }
      /* preso em alguma coisa: contorna por um instante */
      if (z.desvio > 0) { z.desvio -= dt; const c = Math.cos(z.lado), s = Math.sin(z.lado), a = vx * c - vz * s; vz = vx * s + vz * c; vx = a; }
      if (z.rasteja && z.tipo !== 'rastejante') v = Math.min(v, 1.9); v *= lento; const k = z.tipo === 'corredor' || z.tipo === 'cao' ? 7 : 5; z.vx = amortece(z.vx, vx * v, k, dt); z.vz = amortece(z.vz, vz * v, k, dt);
    }
    const ax = z.x, az = z.z; O.x = z.x + z.vx * dt; O.z = z.z + z.vz * dt; const p = Mundo.resolve(O, z.raio * .92, z.y, z.rasteja || z.tipo === 'cao' ? .7 : 1.7), Q2 = Mundo.toque.col; if (Mundo.profundidade(O.x, O.z) > 1.1 && p < Mundo.nivelAgua - .8) { O.x = ax; O.z = az; } z.x = O.x; z.z = O.z; z.y = amortece(z.y, p, 13, dt);
    const and = Math.hypot(z.x - ax, z.z - az) / Math.max(dt, 1e-4);
    if (v > .3 && !z.atk && !(z.camb > 0)) {
      if (Q2 && (Q2.alvo || Q2.obra || Q2.veiculo && jog.carro === Q2.veiculo) && z.cool <= 0 && (z.estado === 'persegue' || z.estado === 'investiga' && Math.random() < dt * 1.5)) comeca(z, { col: Q2 });
      /* os grandes derrubam o que encontram pela frente */
      if (z.grande && Q2 && Q2.posto && and < v * .8) Fisica.pancada(Q2, T.chefe ? 260 : z.corrida > 0 ? 150 : 45, vx, vz, z.x + vx, z.y + 1, z.z + vz);
      if (z.corrida > 0 && and < 2 && z.corrida < 1.3) { z.corrida = 0; z.camb = T.chefe ? 1 : 1.5; z.cambF = 1; Som.toca('batida', { x: z.x, z: z.z, v: .6 }); Efeitos.treme(.5, z.x, z.z); if (Q2 && Q2.alvo) estraga(Q2, 120); else if (Q2 && Q2.obra) estraga(Q2, 150); }
      if (and < v * .3) { z.preso += dt; if (z.preso > (z.estado === 'persegue' ? .9 : .5) && !(z.desvio > 0) && !(Q2 && (Q2.alvo || Q2.obra))) { z.desvio = acaso(.5, 1.3); z.lado = umDe([-1, 1]) * acaso(.8, 1.6); z.preso = .1; if (z.estado === 'vaga') { z.ax = z.x; z.az = z.z; } } } else z.preso = Math.max(0, z.preso - dt * 1.5);
    }
    if (T.chefe && v > .5) { const q = Math.floor(z.fase / Math.PI); if (q !== z.pisada) { z.pisada = q; Efeitos.treme(.32 * Math.max(0, 1 - d / 34)); if (d < 40) Som.toca('batida', { x: z.x, z: z.z, v: .35, r: .55, al: 50 }); } }
    const g = olha !== null ? olha : v > .2 && and > .15 ? Math.atan2(z.vx, z.vz) : z.giro; if (!z.caido && !z.agarrado) z.giro = amorteceAngulo(z.giro, g, z.tipo === 'cao' ? 10 : z.alerta ? 7 : 3.5, dt);
    z.som -= dt; if (z.som <= 0) { z.som = z.alerta ? acaso(2.5, 7) : acaso(7, 20); if (d < 34 && somT <= 0) { Som.toca(z.come ? 'mastiga' : z.grande ? 'rugido' : z.tipo === 'cao' ? (z.alerta ? umDe(['latidoZ', 'rosnaZ']) : 'rosnaZ') : umDe(['gemido1', 'gemido2', 'gemido3', 'gemido4', 'gemido5']), { x: z.x, z: z.z, v: z.alerta ? 1 : .6, r: (T.chefe ? .62 : z.grande ? .8 : z.tipo === 'corredor' ? 1.2 : z.tipo === 'saltador' ? 1.4 : 1) * acaso(.92, 1.08) }); somT = lista.length > 40 ? .3 : .5; } }
  }
  function comeca(z, alvo) {
    if (alvo.jogador && !alvo.pisao) { if (atkT > 0) return; atkT = .13; } const r = alvo.pisao ? 1.25 : z.tipo === 'corredor' ? .55 : z.tipo === 'cao' ? .46 : z.grande ? .95 : z.rasteja ? .7 : .78; z.atk = { t: 0, dur: alvo.rapido ? .5 : r, feito: false, ...alvo }; if (!alvo.col && Math.random() < .7) Som.toca(z.tipo === 'cao' ? 'rosnaZ' : 'ataque', { x: z.x, z: z.z, r: z.grande ? .7 : acaso(.92, 1.1) });
  }
  function ataca(z, dt, d) {
    const a = z.atk; a.t += dt / a.dur; z.vx *= Math.exp(-6 * dt); z.vz *= Math.exp(-6 * dt); if (a.jogador) { z.giro = amorteceAngulo(z.giro, Math.atan2(jog.x - z.x, jog.z - z.z), 8, dt); if (a.t < .5 && d > z.raio + .8 && !jog.carro && !a.pisao) { const k = z.tipo === 'cao' ? 34 : 14; z.vx += (jog.x - z.x) / d * dt * k; z.vz += (jog.z - z.z) / d * dt * k; } }
    if (a.t > .52 && !a.feito) {
      a.feito = true; const dia = 1 + Math.min(.6, (Ceu.est.dia - 1) * .03), bra = z.sumiu & 120 ? .75 : 1;
      if (a.pisao) { Efeitos.treme(1); Som.toca('batidaForte', { x: z.x, z: z.z, r: .6, al: 70 }); for (let i = 0; i < 22; i++) { const q = i / 22 * TAU; Efeitos.poeira(z.x + Math.sin(q) * acaso(1.5, 4), z.y, z.z + Math.cos(q) * acaso(1.5, 4), 1, 0xb89a74, 2.4); } Fisica.explosao(z.x, z.y + .3, z.z, 5, .35); if (d < 5.4 && jog.vivo && jog.noChao) { const l = d || 1; Jogador.fere(z.T.dano * .7 * dia, 'mordida', z.x - jog.x, z.z - jog.z, z.nome); if (!(jog.invencivel > 0) && !jog.carro) { jog.vx += (jog.x - z.x) / l * 8; jog.vz += (jog.z - z.z) / l * 8; jog.vy = 3.4; jog.noChao = false; } if (jog.carro) Frota.fere(jog.carro, 40, z); } }
      else if (a.jogador) { if (jog.carro) { if (d < z.raio + 1.9) Frota.fere(jog.carro, z.T.dano * .8, z); } else if (d < z.raio + 1.25 && Math.abs(jog.y - z.y) < 1.5 && jog.vivo) { const l = d || 1, livre = jog.invencivel > 0; Jogador.fere(z.T.dano * acaso(.8, 1.2) * dia * bra, 'mordida', z.x - jog.x, z.z - jog.z, z.nome); if (!livre) { if (z.grande) { const f = z.T.chefe ? 13 : 9; jog.vx += (jog.x - z.x) / l * f; jog.vz += (jog.z - z.z) / l * f; if (z.T.chefe) { jog.vy = 3; jog.noChao = false; } } else jog.preso = .3; } } }
      else if (a.cao) Caramelo.apanha(z.T.dano, z); else if (a.col) estraga(a.col, z.T.porta * acaso(.8, 1.2) * bra, z);
    }
    if (a.t >= 1) { z.atk = null; z.cool = a.pisao ? 1.6 : z.tipo === 'corredor' ? acaso(.25, .6) : z.tipo === 'cao' ? acaso(.7, 1.3) : acaso(.35, .95); if (z.tipo === 'cao') { z.recua = acaso(.5, 1); z.lado2 = umDe([-1, 1]); } }
  }
  function estraga(c, v, z) {
    const ferro = c.alvo && (c.alvo.ferro || c.alvo.enrolar) || c.obra && c.obra.tipo === 'chapa'; if (c.alvo) { const q = Mundo.danoPorta(c.alvo, v), l = c.alvo; Som.toca(ferro ? 'bateFerro' : 'bate', { x: c.x, z: c.z, al: 44 }); Efeitos.lasca(l.x, l.y + 1.2, l.z, 0, 0, ferro ? 0xa0a4a6 : 0x9a7448, 3); if (q) { Som.toca('quebra', { x: c.x, z: c.z, al: 60 }); Efeitos.lasca(l.x, l.y + 1, l.z, 0, 0, 0x9a7448, 8); for (let i = 0; i < 7; i++) Fisica.caco(l.x, l.y + acaso(.5, 1.9), l.z, acaso(-2.5, 2.5) + (jog.x - l.x) * .12, acaso(.5, 3), acaso(-2.5, 2.5) + (jog.z - l.z) * .12, ferro ? 0x9a9ea0 : 0x9a7448, [acaso(.05, .12), .025, acaso(.15, .4)], 1); Nav.sujar(); if (dist(l.x, l.z, jog.x, jog.z) < 22) UI.aviso('Eles arrombaram uma porta!', 'ruim'); } }
    else if (c.obra) { Som.toca(ferro ? 'bateFerro' : 'bate', { x: c.x, z: c.z, al: 44, v: .8 }); Obras.fere(c.obra, v); } else if (c.veiculo) Frota.fere(c.veiculo, v, z);
  }

  /* ---------- o pulo do saltador ---------- */
  function decola(z, d) { const s = z.salto, T = limita(d / 11, .34, .8), m = 9 / Math.max(9, d), tx = jog.x + jog.vx * T * .55, tz = jog.z + jog.vz * T * .55; s.fase = 1; s.t = 0; s.vx = (tx - z.x) / T * m; s.vz = (tz - z.z) / T * m; s.vy = 7.2 * T + .5; z.giro = Math.atan2(s.vx, s.vz); Som.toca('salta', { x: z.x, z: z.z }); Efeitos.poeira(z.x, z.y, z.z, 5, 0xb89a74, 1.2); }
  function noAr(z, dt, d) {
    const s = z.salto; s.t += dt; s.vy -= 14 * dt; O.x = z.x + s.vx * dt; O.z = z.z + s.vz * dt; const p = Mundo.resolve(O, z.raio * .9, z.y + .25, 1.1); z.vx = s.vx; z.vz = s.vz; z.x = O.x; z.z = O.z; z.y += s.vy * dt; z.al = 1;
    if (!s.bateu && d < 1.15 && Math.abs(jog.y + .6 - z.y) < 1.5 && jog.vivo && !jog.carro) { s.bateu = true; if (!(jog.invencivel > 0)) { jog.vx += s.vx * .8; jog.vz += s.vz * .8; jog.preso = .5; } Jogador.fere(z.T.dano * acaso(.9, 1.2) * (1 + Math.min(.6, (Ceu.est.dia - 1) * .03)), 'mordida', z.x - jog.x, z.z - jog.z, z.nome); s.vx *= .25; s.vz *= .25; }
    if (z.y <= p && s.vy < 0 || s.t > 1.6) { z.y = Math.max(z.y, p); s.fase = 2; s.t = 0; z.vx *= .4; z.vz *= .4; Som.toca('passoTerra', { x: z.x, z: z.z }); }
  }

  /* ---------- cuspe ácido e pedra ---------- */
  function atira(z, tipo, d) {
    const S = z.S, pd = tipo === 'pedra', T = Math.max(.25, d / (pd ? 20 : 13)), k = acaso(.3, .95), ox = S[44] + S[40] * .25, oy = S[45] + (pd ? .5 : .12), oz = S[46] + S[42] * .25, tx = jog.x + jog.vx * T * k + acaso(-.4, .4), ty = jog.y + (jog.carro ? .8 : 1), tz = jog.z + jog.vz * T * k + acaso(-.4, .4);
    if (tiros.length < 20) tiros.push({ tipo, x: ox, y: oy, z: oz, vx: (tx - ox) / T, vy: (ty - oy) / T + 6 * T, vz: (tz - oz) / T, t: 0, dano: z.T.dano, nome: z.nome, e: pd ? acaso(.32, .42) : .13 }); Som.toca(pd ? 'vento' : 'cospe', { x: z.x, z: z.z, r: pd ? .5 : 1.2 });
  }
  function voam(dt) {
    for (let i = tiros.length - 1; i >= 0; i--) {
      const p = tiros[i], pd = p.tipo === 'pedra'; p.t += dt; p.vy -= 12 * dt; const l = Math.hypot(p.vx, p.vy, p.vz) || 1, r = Mundo.raio(p.x, p.y, p.z, p.vx / l, p.vy / l, p.vz / l, l * dt + .1, 0); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (!pd && Math.random() < dt * 40) Efeitos.sangue(p.x, p.y, p.z, 0, 0, 1, .5, p.y - 3);
      const c = jog.carro, ac = jog.vivo && (c ? dist(p.x, p.z, c.x, c.z) < c.V.w * .75 && p.y < c.y + c.V.h : dist(p.x, p.z, jog.x, jog.z) < (pd ? .75 : .55) && p.y > jog.y - .2 && p.y < jog.y + (jog.rolo ? .8 : 1.95)); if (!ac && !r.col && !r.chao && p.t < 6 && p.y > Mundo.altura(p.x, p.z)) continue;
      tiros.splice(i, 1); const y = Mundo.piso(p.x, p.z, p.y + .3);
      if (ac) { if (c) { Frota.fere(c, pd ? 60 : 12); if (pd) { c.vx += p.vx * 120 / c.m; c.vz += p.vz * 120 / c.m; c.wy += acaso(-1, 1); } if (c.V.aberto) Jogador.fere(p.dano * .6, pd ? 'pedra' : 'acido', -p.vx, -p.vz, p.nome); } else { const livre = jog.invencivel > 0; Jogador.fere(pd ? p.dano * .75 : p.dano, pd ? 'pedra' : 'acido', -p.vx, -p.vz, p.nome); if (pd && !livre) { jog.vx += p.vx * .5; jog.vz += p.vz * .5; } } }
      if (pd) { Som.toca('batidaForte', { x: p.x, z: p.z, v: .8 }); Efeitos.treme(.6, p.x, p.z); Efeitos.poeira(p.x, y, p.z, 10, 0xa89a88, 2); for (let k = 0; k < 7; k++) Fisica.caco(p.x, p.y, p.z, acaso(-4, 4), acaso(1, 5), acaso(-4, 4), 0x8a8278, [acaso(.06, .14), acaso(.06, .12), acaso(.06, .14)], 1); if (r.col) { if (r.col.obra) Obras.fere(r.col.obra, 170); else if (r.col.alvo) estraga(r.col, 150); else Fisica.pancada(r.col, 180, p.vx / l, p.vz / l, p.x, p.y, p.z); } }
      else { Som.toca('acido', { x: p.x, z: p.z }); if (pocas.length > 7) pocas.shift(); pocas.push({ x: p.x, y, z: p.z, r: 1.5, t: 5.5 }); Efeitos.marca(p.x, y, p.z, 1.5, 0x7a9a28); if (r.col && r.col.obra) Obras.fere(r.col.obra, 25); }
    }
    let pisou = false; for (let i = pocas.length - 1; i >= 0; i--) { const q = pocas[i]; q.t -= dt; if (Math.random() < dt * 9) Efeitos.gas(q.x, q.y, q.z, q.r * .6); if (!pisou && jog.vivo && !jog.carro && jog.noChao && dist(q.x, q.z, jog.x, jog.z) < q.r && Math.abs(q.y - jog.y) < 1) { pisou = true; Jogador.fere(dt * 7, 'acido'); } if (q.t <= 0) pocas.splice(i, 1); }
  }

  /* ---------- ferir, arrancar pedaço e matar ---------- */
  function tiraMembro(z, qual, vx, vy, vz) {
    if (z.tipo === 'cao' || z.sumiu & SOME[qual]) return false; Fisica.membro(z, qual, vx, vy, vz); z.sumiu |= SOME[qual]; z.jorra = z.morto ? .7 : 1.6; z.jorraK = TOCO[qual]; const S = z.S, k = TOCO[qual]; Efeitos.sangue(S[k + 12], S[k + 13], S[k + 14], vx * .2, vz * .2, 14, 1.2, z.y); Som.toca('esmaga', { x: z.x, z: z.z, v: .8 }); return true;
  }
  function estouraCabeca(z, o) { if (z.sumiu & 4) return; z.sumiu |= 4; z.capacete = z.chapeu = false; z.cabelo = 0; const S = z.S, x = S[44], y = S[45] + .15 * z.esc, q = S[46]; Efeitos.sangue(x, y, q, o.dx, o.dz, 26, 1.7, z.y); for (let i = 0; i < 5; i++) Fisica.caco(x, y, q, o.dx * acaso(1, 5) + acaso(-1.6, 1.6), acaso(1, 4), o.dz * acaso(1, 5) + acaso(-1.6, 1.6), i % 2 ? 0x7a1a14 : 0xc8bfa0, acaso(.03, .06), 0); z.jorra = 1.2; z.jorraK = 32; Som.toca('esmaga', { x: z.x, z: z.z }); }
  function derruba(z, dx, dz, f) { if (z.grande || z.rasteja || z.tipo === 'cao' || z.caido || z.morto) return false; const q = Math.sin(z.giro) * dx + Math.cos(z.giro) * dz; z.caido = { t: 0, dur: acaso(1.9, 2.7), q: q > 0 ? 1 : -1 }; z.atk = z.salto = z.lanca = null; z.camb = 0; z.vx += dx * f; z.vz += dz * f; Som.toca('corpo', { x: z.x, z: z.z, em: .28, v: .7 }); return true; }
  function fere(z, v, o) {
    if (z.morto) return true; const cor = o.corta || o.tiro; if (z.capacete && o.cabeca) { v *= .3; Som.toca('lata', { x: z.x, z: z.z }); Efeitos.faisca(z.x, z.y + 1.7 * z.esc, z.z, 5); if (Math.random() < .4) { z.capacete = false; Fisica.caco(z.x, z.y + 1.75 * z.esc, z.z, o.dx * 3, 3, o.dz * 3, 0x59613e, [.13, .09, .13], 1); } }
    if (z.caido && !o.tiro && !o.leve) v *= 1.6; if (T_OSSO[z.tipo] && !o.cabeca && o.tiro) v *= T_OSSO[z.tipo]; z.vida -= v; z.dor = 1; z.dorL = umDe([-1, 1]);
    if (!o.leve) { Efeitos.sangue(o.x !== undefined ? o.x : z.x - o.dx * .15, o.y || z.y + 1.2, o.z !== undefined ? o.z : z.z - o.dz * .15, o.dx, o.dz, cor ? 9 : 5, 1, z.y); if (cor && Math.random() < .35) Efeitos.marca(z.x + o.dx * acaso(.3, 1.4), z.y, z.z + o.dz * acaso(.3, 1.4), acaso(.12, .3)); }
    if (z.vida <= 0) { mata(z, o); return true; } if (!o.quieto) alerta(z, o.leve); const k = z.grande ? .12 : z.gordo > 1.3 ? .5 : 1; if (o.emp) { z.vx += o.dx * o.emp * 1.9 * k; z.vz += o.dz * o.emp * 1.9 * k; }
    /* tiro na perna aleija, tiro no braço enfraquece */
    const p = o.parte; if (p && !z.grande && z.tipo !== 'cao') { z.pv[p] = (z.pv[p] || 0) + v; const perna = p[0] === 'p'; if (z.pv[p] > z.vidaMax * (perna ? .36 : .42) && !(z.sumiu & SOME[p])) { const l = p.slice(-1); tiraMembro(z, (perna ? (Math.random() < .5 ? 'pe' : 'perna') : Math.random() < .5 ? 'mao' : 'braco') + l, o.dx * 3, 2.4, o.dz * 3); if (perna && !z.rasteja) { derruba(z, o.dx, o.dz, 1); if (z.caido) z.caido.q = 1; z.rasteja = true; z.salto = null; } } }
    if (!o.leve && v > z.vidaMax * (z.grande ? .2 : .14)) { const f = Math.sin(z.giro) * o.dx + Math.cos(z.giro) * o.dz; z.cambF = f > .3 ? -1 : 1; if (o.derruba && Math.random() < o.derruba || z.camb > .12 && v > z.vidaMax * .32 && Math.random() < .5) derruba(z, o.dx, o.dz, 1.4); if (!z.caido) z.camb = Math.max(z.camb, z.grande ? .35 : .42 + Math.min(.4, v / z.vidaMax * .5)); z.atk = null; z.corrida = 0; z.lanca = null; if (z.salto && z.salto.fase === 0) z.salto = null; } return false;
  }
  const T_OSSO = { colosso: .8 };
  function mata(z, o) {
    poseia(z, 0, true); z.vida = 0; z.morto = .001; z.atk = z.caido = z.lanca = null; z.agarrado = 0; const f = Math.sin(z.giro) * o.dx + Math.cos(z.giro) * o.dz, dx = o.dx || 0, dz = o.dz || 0, emp = o.emp || .5, g = z.grande ? .45 : 1; z.queda = f > .25 ? 1 : f < -.25 ? -1 : umDe([-1, 1]);
    if (z.tipo === 'cao') { const e = Math.min(6, emp * 1.7); z.vx = dx * e; z.vz = dz * e; }
    else {
      const r = Math.random(), boom = o.arma === 'explosao', forte = o.tiro && (o.forca || 0) > 90;
      if (boom && !z.grande) { const n = (o.k || .5) > .55 ? acasoInt(1, 3) : r < .4 ? 1 : 0, L = ['pernaE', 'pernaD', 'bracoE', 'bracoD', 'peE', 'maoD']; for (let i = 0; i < n; i++) tiraMembro(z, L.splice(Math.floor(Math.random() * L.length), 1)[0], dx * 5 + acaso(-3, 3), acaso(4, 8), dz * 5 + acaso(-3, 3)); if (n === 3) estouraCabeca(z, { dx, dz }); }
      else if (o.cabeca && o.tiro && !z.grande && (forte || r < .3)) estouraCabeca(z, o);
      else if (o.corta && !z.grande && o.arma !== 'faca' && o.arma !== 'agarra' && (o.cabeca ? r < .7 : r < .3)) tiraMembro(z, o.cabeca || r < .1 ? 'cabeca' : umDe(['bracoE', 'bracoD', 'maoE', 'maoD']), dx * 3 + acaso(-1, 1), acaso(2.5, 4.5), dz * 3 + acaso(-1, 1));
      else if (o.parte && !z.grande && r < .45) tiraMembro(z, o.parte, dx * 4, 3, dz * 4); else if (o.arma === 'batida' && emp > 6 && r < .4) tiraMembro(z, umDe(['pernaE', 'pernaD', 'bracoE', 'bracoD']), dx * emp, 4, dz * emp);
      z.vy = z.salto ? z.salto.vy || 0 : 0; Fisica.cai(z, o.cx !== undefined ? { cx: o.cx, cy: o.cy, cz: o.cz, f: (o.f || 10) * g, dx, dz } : { dx, dz, emp: Math.min(o.arma === 'batida' ? 14 : 6.5, emp * (o.arma === 'batida' ? 1.15 : 1.5)) * g, sobe: (o.sobe || 0) * g, y: o.y });
    } z.salto = null;
    if (!o.quieto) Som.toca(z.tipo === 'cao' ? 'doiZ' : 'morre', { x: z.x, z: z.z, v: o.cabeca ? .35 : .8, r: (z.T.chefe ? .5 : z.grande ? .65 : 1) * acaso(.92, 1.08) }); if (o.cabeca && !(z.sumiu & 4)) Efeitos.sangue(z.x, z.y + 1.62 * z.esc, z.z, dx, dz, 12, 1.3, z.y);
    EST.conta.zumbis++; EST.conta[o.arma === 'fogo' || o.arma === 'explosao' ? 'fogo' : o.tiro ? 'tiro' : 'mao']++; if (o.cabeca) EST.conta.cabeca++; Prog.ganha(z.T.xp); Metas.fez('matou', z.tipo); if (EST.melhorias.friza) jog.folego = Math.min(jog.M.folegoMax, jog.folego + 14);
    if (z.pedaco !== null) { const p = z.pedaco; EST.povo[p] = Math.max(0, (EST.povo[p] === undefined ? 1 : EST.povo[p]) - 1 / Math.max(1, popDe(p))); } if (z.aoMorrer) z.aoMorrer(z);
    if (z.tipo === 'inchado') { nuvens.push({ x: z.x, y: z.y, z: z.z, r: 3.3, t: 7 }); Som.toca('estouro', { x: z.x, z: z.z }); Efeitos.sangue(z.x, z.y + 1, z.z, 0, 0, 30, 1.6, z.y); if (!z.sumiu) for (const q of ['bracoE', 'bracoD']) if (Math.random() < .6) tiraMembro(z, q, acaso(-3, 3), 4, acaso(-3, 3)); }
    if (z.T.chefe) { Metas.fez('colosso'); UI.faixa('O colosso caiu', 'Veja o que ele carregava.'); Efeitos.treme(.9); for (const [t, n] of [['caixa', 3], ['armas', 3]]) { const s = sorteiaSaque(t, n); let i = 0; for (const k in s) if (i++ < 6) Acoes.larga(k, s[k], z.x + acaso(-1.6, 1.6), z.y, z.z + acaso(-1.6, 1.6)); } return; }
    const ch = z.grande ? 1 : z.tipo === 'cao' ? 0 : z.tipo === 'soldado' ? .5 : z.horda ? .13 : .19; if (Math.random() < ch) { const s = z.grande ? sorteiaSaque('armas', 2) : z.tipo === 'soldado' ? { municao_rifle: acasoInt(4, 10) } : sorteiaSaque('corpo', 1); for (const k in s) { Acoes.larga(k, s[k], z.x + acaso(-.5, .5), z.y, z.z + acaso(-.5, .5)); if (!z.grande) break; } }
  }
  /* empurrão: quem já está tonto ou vem correndo vai para o chão */
  function empurra(z, dx, dz, f, t) { const rapido = Math.hypot(z.vx, z.vz) > 3.4; if (z.camb > .1 || rapido || Math.random() < .3) if (derruba(z, dx, dz, f * .8)) { if (!z.alerta) alerta(z); return; } z.vx = dx * f; z.vz = dz * f; z.camb = t; z.cambF = 1; z.atk = z.salto = z.lanca = null; z.corrida = 0; if (!z.alerta) alerta(z); }
  function explosao(x, y, z, r, v) { for (const q of lista.slice()) { if (q.morto) continue; const d = dist(q.x, q.z, x, z); if (d > r || Math.abs(q.y - y) > 4) continue; const k = 1 - d / r * .7, l = d || 1; fere(q, v * k, { dx: (q.x - x) / l, dz: (q.z - z) / l, emp: 3.4 * k, arma: 'explosao', cx: x, cy: y, cz: z, f: 14, k, derruba: 1 }); } }
  function maisPerto(x, z, max, giro, arco) { let m = null, md = max; for (const q of lista) { if (q.morto) continue; const d = dist(q.x, q.z, x, z); if (d < md && (giro === undefined || Math.abs(difAngulo(giro, Math.atan2(q.x - x, q.z - z))) < arco)) { md = d; m = q; } } return m; }

  /* tiro: cabeça é uma esfera; tronco, braços e pernas são cápsulas que seguem a pose */
  function raio(ox, oy, oz, dx, dy, dz, max, n) {
    const L = []; let d, qual, S;
    const bola = (x, y, z, R, nome) => { const hx = x - ox, hy = y - oy, hz = z - oz, b = hx * dx + hy * dy + hz * dz, q = hx * hx + hy * hy + hz * hz - b * b; if (q < R * R && b > 0) { const k = b - Math.sqrt(R * R - q); if (k < d) { d = k; qual = nome; } } };
    const cap = (ax, ay, az, bx, by, bz, r, nome) => { const ux = bx - ax, uy = by - ay, uz = bz - az, wx = ox - ax, wy = oy - ay, wz = oz - az, a = ux * ux + uy * uy + uz * uz, bb = ux * dx + uy * dy + uz * dz, c = ux * wx + uy * wy + uz * wz, w = dx * wx + dy * wy + dz * wz, D = a - bb * bb, s = limita(D < 1e-5 ? 0 : (c - bb * w) / D, 0, 1), tt = Math.max(0, s * bb - w), px = wx + dx * tt - ux * s, py = wy + dy * tt - uy * s, pz = wz + dz * tt - uz * s, h = px * px + py * py + pz * pz; if (h < r * r) { const k = tt - Math.sqrt(r * r - h); if (k < d - .02) { d = Math.max(0, k); qual = nome; } } };
    const osso = (a, b, f, r, nome) => { cap(S[a + 12], S[a + 13], S[a + 14], S[b + 12], S[b + 13], S[b + 14], r, nome); cap(S[b + 12], S[b + 13], S[b + 14], S[b + 12] - S[b + 4] * f, S[b + 13] - S[b + 5] * f, S[b + 14] - S[b + 6] * f, r * .85, nome); };
    for (const z of lista) {
      if (z.morto) continue; const e = z.esc, cx = z.x - ox, cy = z.y + (z.rasteja || z.caido ? .5 : 1) * e - oy, cz = z.z - oz, t = cx * dx + cy * dy + cz * dz; if (t < -.5 * e || t > max + e) continue; const e2 = cx * cx + cy * cy + cz * cz - t * t; if (e2 > 2.2 * e * e) continue;
      S = z.S; d = 1e9; qual = '';
      if (z.tipo === 'cao') { bola(S[28] + S[24] * .12, S[29] + S[25] * .12 + .05, S[30] + S[26] * .12, .16 * e, 'cabeca'); cap(S[12] + S[8] * .28, S[13] + S[9] * .28, S[14] + S[10] * .28, S[12] - S[8] * .3, S[13] - S[9] * .3, S[14] - S[10] * .3, .17 * e, 'tronco'); }
      else { if (!(z.sumiu & 4)) bola(S[44] + S[36] * .19, S[45] + S[37] * .19, S[46] + S[38] * .19, .165 * e, 'cabeca'); cap(S[12], S[13], S[14], S[44], S[45], S[46], .195 * e * Math.max(1, z.gordo), 'tronco'); if (!(z.sumiu & 384)) osso(112, 128, .47, .1 * e, 'pernaE'); if (!(z.sumiu & 1536)) osso(144, 160, .47, .1 * e, 'pernaD'); if (!(z.sumiu & 24)) osso(48, 64, .32, .068 * e, 'bracoE'); if (!(z.sumiu & 96)) osso(80, 96, .32, .068 * e, 'bracoD'); }
      if (d < max) L.push({ z, d, cabeca: qual === 'cabeca', parte: qual === 'cabeca' || qual === 'tronco' ? null : qual });
    }
    if (L.length > 1) L.sort((a, b) => a.d - b.d); if (L.length > n) L.length = n; return L;
  }

  /* ---------- pose e desenho ---------- */
  const BC = new Float32Array(16);
  function poseiaCao(z, dt) {
    const S = z.S, v = z.morto ? 0 : Math.hypot(z.vx, z.vz), t = U.uTempo.value + z.sem, e = z.esc * 1.12, gal = suave(3, 5.5, v); z.fase += dt * (v > .15 ? 4 + v * 2.3 : 0); const f = z.fase, a = Math.min(1, v / 4) * .8 + (v > .2 ? .15 : 0), at = z.atk ? Math.sin(Math.min(1, z.atk.t) * Math.PI) : 0, k = z.morto ? suave(0, .4, z.morto) : 0;
    let y = z.y + (.46 + Math.abs(Math.sin(f)) * a * .05 + at * .12 - k * .32) * e; if (z.morto > z.some) y -= (z.morto - z.some) * .35; Esq.junta(BC, 0, Esq.ID, 0, z.x, y, z.z, Math.sin(f) * gal * .12 - at * .35, z.giro, k * 1.5 * z.queda + (z.camb > 0 ? .3 : 0)); for (let i = 0; i < 11; i++) BC[i] *= e; S.set(BC, 0);
    Esq.junta(S, 16, BC, 0, 0, .15, .33, (z.alerta ? -.1 : .35) + at * .5 + Math.sin(t * 3) * .05, Math.sin(t * .9) * .25 * (1 - z.al), 0); Esq.junta(S, 32, BC, 0, 0, .06, -.29, -.2 + Math.sin(t * 2) * .1, 0, Math.sin(t * 4) * .15);
    for (let i = 0; i < 4; i++) { const tr = i > 1, q = i === 0 || i === 3 ? 0 : Math.PI; Esq.junta(S, 48 + i * 16, BC, 0, i % 2 ? -.07 : .07, -.06, tr ? -.2 : .22, k > 0 ? (tr ? .5 : -.5) * k : Math.sin(f + q * (1 - gal) + (tr ? gal * 2.2 : 0)) * a * .95 - at * (tr ? -.4 : .8), 0, 0); }
  }
  function poseia(z, dt, ja) {
    if (z.corpo || z.afunda) return; if (z.tipo === 'cao') return poseiaCao(z, dt);
    const P = z.P, v = z.morto ? 0 : Math.hypot(z.vx, z.vz), cor = suave(3, 4.8, v) * (z.rasteja ? 0 : 1), t = U.uTempo.value + z.sem, al = z.al; z.fase += dt * (v > .06 && !(z.camb > 0) ? (z.rasteja ? 1.4 + v * 1.7 : 1.7 + v * (2 - cor * .4)) : 0) / z.esc; const f = z.fase, s = Math.sin(f), c = Math.cos(f), and = Math.min(1, v * 1.5), mc = z.manca * and * (1 - cor);
    let tomba = 0, y = z.y, x0 = z.x, z0 = z.z; P.fill(0);
    if (z.rasteja && !z.caido) {   // de bruços, puxando o corpo com os braços
      tomba = 1.43; const g = z.giro, r = .82 * z.esc; x0 -= Math.sin(g) * r; z0 -= Math.cos(g) * r; const pe = Math.max(0, s), pd = Math.max(0, -s), at = z.atk ? Math.sin(Math.min(1, z.atk.t) * Math.PI) : 0; P[Esq.TX] = -.34 - at * .3; P[Esq.QY] = s * .14; P[Esq.TY] = -s * .22; P[Esq.CX] = -.75 - at * .2; P[Esq.CY] = Math.sin(t * .6) * .3 * (1 - al); P[Esq.CZ] = z.cab * .6; P[Esq.BEX] = -2.55 + pe * 1; P[Esq.BDX] = -2.55 + pd * 1; P[Esq.BEZ] = .3; P[Esq.BDZ] = -.3; P[Esq.AEX] = -.35 - pe * .9; P[Esq.ADX] = -.35 - pd * .9; P[18] = .08 + s * .12; P[21] = .08 - s * .12; P[19] = .12; P[22] = -.12; P[20] = .1; P[23] = .1; if (at) { P[Esq.BDX] = -2.9 + at * 1.6; P[Esq.ADX] = -.2; }
      Esq.calcula(x0, y + .02, z0, g, z.esc, tomba, P, z.S); engorda(z); return;
    }
    Esq.pernas(P, f, Math.min(.2 + v * .15, .9) * and, .3 * and + cor * 1, 0, .05); if (mc > 0) { P[18] *= 1 - mc; P[20] *= 1 - mc; } else if (mc < 0) { P[21] *= 1 + mc; P[23] *= 1 + mc; } P[Esq.QZ] = c * (.06 + Math.abs(mc) * .1) * (1 - cor) * and; P[Esq.QY] = s * .1 * and; P[Esq.TX] = z.curva + cor * .22 + Math.sin(t * 1.3) * .03; P[Esq.TY] = -s * .16 * and; P[Esq.TZ] = z.torto + Math.sin(t * .8) * .05 + c * .05 * and - mc * .12;
    P[Esq.CX] = -.08 - P[Esq.TX] * .55 + Math.sin(t * 1.7) * .07; P[Esq.CY] = Math.sin(t * .5) * .3 * (1 - al); P[Esq.CZ] = z.cab * (1 - al * .5) + Math.sin(t * 1.1) * .08;
    P[Esq.BEX] = mistura(-.12 + s * .3 * and, -1.3 + Math.sin(t * 2.1) * .1, al * z.braE * (1 - cor)); P[Esq.BDX] = mistura(-.12 - s * .3 * and, -1.3 + Math.sin(t * 1.9 + 2) * .1, al * z.braD * (1 - cor)); P[Esq.BEZ] = .11; P[Esq.BDZ] = -.11; P[Esq.AEX] = -.2 - .2 * al - cor * .7; P[Esq.ADX] = -.25 - .15 * al - cor * .7; if (cor > 0) { P[Esq.BEX] = mistura(P[Esq.BEX], -.55 + s * 1, cor); P[Esq.BDX] = mistura(P[Esq.BDX], -.55 - s * 1, cor); }
    if (z.come) { const m = Math.sin(t * 5) * .08; P[18] = -1.75; P[20] = 2.35; P[21] = -.55; P[23] = 2.1; P[Esq.TX] = .85 + m; P[Esq.CX] = .35 + m * 2; P[Esq.BEX] = -1.1 + m; P[Esq.BDX] = -1.2 - m; P[Esq.AEX] = P[Esq.ADX] = -.9; }
    if (z.atk) {
      const k = z.atk.t, u = k < .42 ? suave(0, .42, k) : 1 - suave(.42, .6, k), b = suave(.42, .6, k) * (1 - suave(.75, 1, k)), g = z.atk.pisao ? 1.5 : 1; P[Esq.BEX] = mistura(P[Esq.BEX], -2.5, u) + b * .75 * g; P[Esq.BDX] = mistura(P[Esq.BDX], z.atk.pisao ? -2.5 : -2.3, u) + b * .7 * g; P[Esq.AEX] -= u * .5; P[Esq.ADX] -= u * .5; P[Esq.TX] += b * .5 * g - u * .25; P[Esq.CX] -= u * .3; if (z.atk.pisao) { P[18] -= b * .7; P[20] += b * 1.1; P[21] -= b * .5; P[23] += b * 1.1; }
    }
    if (z.lanca) { const k = z.lanca.t, u = suave(0, .45, k) * (1 - suave(.5, .62, k)), b = suave(.5, .62, k) * (1 - suave(.7, 1, k)); if (z.lanca.tipo === 'pedra') { P[Esq.BEX] = mistura(P[Esq.BEX], -2.9, u) + b * .6; P[Esq.BDX] = mistura(P[Esq.BDX], -2.9, u) + b * .6; P[Esq.TX] += b * .7 - u * .4; P[Esq.AEX] = P[Esq.ADX] = -.6 * u; } else { P[Esq.TX] += b * .45 - u * .4; P[Esq.CX] += b * .3 - u * .7; P[Esq.BEX] = .4 * (u + b); P[Esq.BDX] = .4 * (u + b); } }
    if (z.salto) { const q = z.salto; if (q.fase === 0) { const k = suave(0, .3, q.t); P[18] = -1.3 * k; P[20] = 2 * k; P[21] = -1.1 * k; P[23] = 2 * k; P[Esq.TX] = z.curva + .5 * k; P[Esq.CX] = -.7 * k; P[Esq.BEX] = P[Esq.BDX] = .7 * k; } else if (q.fase === 1) { tomba = .45; P[18] = .5; P[21] = .1; P[20] = .7; P[23] = 1.3; P[Esq.TX] = .2; P[Esq.CX] = -.6; P[Esq.BEX] = P[Esq.BDX] = -2.5; P[Esq.AEX] = P[Esq.ADX] = -.3; } else { const k = 1 - suave(.2, .6, q.t); P[18] = -1.1 * k; P[20] = 1.8 * k; P[21] = -.9 * k; P[23] = 1.8 * k; P[Esq.TX] += .4 * k; } }
    if (z.grita > 0) { P[Esq.TX] = -.32; P[Esq.CX] = -.55 + Math.sin(t * 40) * .05; P[Esq.BEX] = P[Esq.BDX] = .5; P[Esq.BEZ] = .7; P[Esq.BDZ] = -.7; }
    if (z.dor > 0) { const k = z.dor * (z.grande ? .4 : 1); P[Esq.TY] += k * .4 * z.dorL; P[Esq.CX] -= k * .25; }
    if (z.camb > 0) { const k = Math.min(1, z.camb * 2.6), g = z.cambF || 1; P[Esq.TX] -= .55 * k * g; P[Esq.QX] = -.16 * k * g; P[Esq.CX] += .35 * k * g; P[Esq.BEX] = -.9 * k; P[Esq.BDX] = -.7 * k; P[Esq.BEZ] = .8 * k; P[Esq.BDZ] = -.8 * k; P[18] = -.45 * k; P[20] = .55 * k; }
    if (z.agarrado) { const m = Math.sin(t * 22) * .12; P[Esq.TX] = -.3 + m; P[Esq.CX] = -.4; P[Esq.BEX] = -2.2 + m; P[Esq.BDX] = -2.2 - m; P[Esq.AEX] = P[Esq.ADX] = -1.5; P[18] = -.3 + m; P[20] = .7; }
    if (z.caido) { const q = z.caido, cai = suave(0, .36, q.t), lev = suave(q.dur - .95, q.dur, q.t), k = cai * (1 - lev), m = lev * (1 - lev) * 4; tomba = q.q * 1.5 * k; P[Esq.BEX] = mistura(P[Esq.BEX], -1.2 + Math.sin(t * 6) * .25, k); P[Esq.BDX] = mistura(P[Esq.BDX], -1.4 + Math.sin(t * 5) * .25, k); P[Esq.BEZ] = .7 * k + .11; P[Esq.BDZ] = -.7 * k - .11; P[18] = mistura(P[18], Math.sin(t * 4) * .2 - .1, k) - 1.1 * m; P[21] = mistura(P[21], -.1 - Math.sin(t * 4) * .2, k) - .8 * m; P[20] = mistura(P[20], .4, k) + 1.6 * m; P[23] = mistura(P[23], .5, k) + 1.6 * m; P[Esq.TX] += .7 * m; }
    Esq.calcula(x0, y, z0, z.giro, z.esc * (z.nasce < 1 && !z.horda && !ja ? .4 + .6 * z.nasce : 1), tomba, P, z.S); engorda(z);
  }
  function engorda(z) { if (z.gordo === 1) return; const S = z.S, g = z.gordo, h = (g + 1) / 2; for (let i = 0; i < 3; i++) { S[16 + i] *= g; S[24 + i] *= g; S[i] *= h; S[8 + i] *= h; } if (g > 1.1) for (let k = 48; k < 176; k += 16) for (let i = 0; i < 3; i++) { S[k + i] *= h; S[k + 8 + i] *= h; } }

  const NUM = {}; for (const [n] of PARTES) NUM[n] = 0;
  const poe = (n, S, k, cor) => { const m = M[n], i = NUM[n]++; if (i >= m.instanceMatrix.count) { NUM[n]--; return; } const a = m.instanceMatrix.array, o = i * 16; for (let q = 0; q < 16; q++) a[o + q] = S[k + q]; if (m.dono[i] !== cor) { m.dono[i] = cor; const c = m.instanceColor.array; c[i * 3] = cor.r; c[i * 3 + 1] = cor.g; c[i * 3 + 2] = cor.b; m.pintou = true; } };
  const BRANCO = new THREE.Color(1, 1, 1), cabeleira = (z, S, k) => { if (z.capacete) poe('capacete', S, k, BRANCO); else if (z.chapeu) poe('chapeuPalha', S, k, BRANCO); else if (z.cabelo) poe(z.cabelo === 1 ? 'cabeloCurto' : 'cabeloLongo', S, k, z.cor[3]); };
  const mB = new THREE.Matrix4(), eB = new THREE.Euler(), qB = new THREE.Quaternion(), pB = new THREE.Vector3(), sB = new THREE.Vector3();
  function desenha(dt, cam) {
    for (const n in NUM) NUM[n] = 0; const P = cam.position, D = Cam.D; ordem++;
    for (const z of lista) {
      const S = z.S; if (z.afunda) for (let k = 13; k < 176; k += 16) S[k] -= dt * .35;
      const dx = z.x - P.x, dz = z.z - P.z, d = Math.hypot(dx, dz), fr = dx * D.x + dz * D.z; if (d > Ceu.est.alcance * 1.1 + 10 && !z.morto) continue; const fora = fr < -3 * z.esc && d > 14 || d > 6 && fr / d < .2 && d > 16; if (fora) { z.pul = (z.pul || 0) + dt; continue; }
      const cada = d > 60 ? 4 : d > 34 ? 2 : 1; z.pul = (z.pul || 0) + dt; if ((z.id + ordem) % cada === 0) { poseia(z, z.pul); z.pul = 0; } const c = z.cor;
      if (z.tipo === 'cao') { poe('cao_corpo', S, 0, c[0]); poe('cao_cabeca', S, 16, c[0]); poe('cao_rabo', S, 32, c[0]); for (let i = 0; i < 4; i++) poe('cao_perna', S, 48 + i * 16, c[0]); continue; }
      const f = z.sumiu; for (let i = 0; i < 11; i++) if (!(f & 1 << i)) poe(PECAS[i][0], S, i * 16, c[PECAS[i][1]]); if (!(f & 4)) cabeleira(z, S, 32);
    }
    for (const m of Fisica.membros) { for (let i = 0; i < m.nomes.length; i++) poe(m.nomes[i], m.S, i * 16, m.cores[i]); if (m.cab) cabeleira(m.cab, m.S, 0); }
    for (const n in NUM) { const m = M[n]; m.count = NUM[n]; if (!NUM[n]) continue; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, NUM[n] * 16); m.instanceMatrix.needsUpdate = true; if (m.pintou) { m.instanceColor.needsUpdate = true; m.pintou = false; } }
    bolas.count = tiros.length; if (tiros.length) { tiros.forEach((p, i) => { bolas.setMatrixAt(i, mB.compose(pB.set(p.x, p.y, p.z), qB.setFromEuler(eB.set(p.t * 5, p.t * 3, 0)), sB.set(p.e, p.e * (p.tipo === 'pedra' ? .8 : 1), p.e * (p.tipo === 'pedra' ? 1.1 : 1.5)))); bolas.setColorAt(i, cT.setHex(p.tipo === 'pedra' ? 0x8a8278 : 0xa8e038)); }); bolas.instanceMatrix.needsUpdate = bolas.instanceColor.needsUpdate = true; }
  }

  /* ---------- quem mora em cada pedaço do mapa ---------- */
  function lugarDe(p) { let m = null, md = 1e9; for (const l of MAPA.lugares) { const d = dist(p.cx, p.cz, l.x, l.z); if (d < l.r0 * .9 + 42 && d < md) { md = d; m = l; } } return m; }
  const popDe = i => { const p = Mundo.pedacos[i]; if (p.pop === undefined) { const l = lugarDe(p); p.lugar = l; p.pop = (l ? l.pop : .55 + acasoDe(i, 5, 9) * .7) * 2.6; } return p.pop; };
  function sorteiaTipo(l) {
    const d = Ceu.est.dia, r = Math.random(); if (l && l.militar) return r < .5 ? 'soldado' : r < .5 + Math.min(.2, d * .02) ? 'corredor' : r > .97 && d > 3 ? 'bruto' : r > .92 && d > 2 ? 'cuspidor' : 'errante';
    let a = 0; const t = (p, n) => (a += p, r < a ? n : ''); return t(.06, 'rastejante') || d >= 2 && t(Math.min(.24, .03 + (d - 1) * .04), 'corredor') || d >= 2 && t(.022, 'cao') || d >= 3 && t(.035, 'gritador') || d >= 3 && t(.035, 'saltador') || d >= 4 && t(.035, 'cuspidor') || d >= 5 && t(.04, 'inchado') || d >= 6 && t(.02, 'bruto') || 'errante';
  }
  function habita(p) {   // chamado quando um pedaço carrega: só sorteia; quem está perto ganha vida depois
    const n0 = popDe(p.id) * (EST.povo[p.id] === undefined ? 1 : EST.povo[p.id]) * (.88 + Math.min(.92, (Ceu.est.dia - 1) * .07)) * (p.lugar && p.lugar.cheia ? Math.min(1, .35 + Ceu.est.dia * .22) : 1), n = Math.floor(n0) + (Math.random() < n0 % 1 ? 1 : 0), L = p.hab = []; const mor = (p.perto.moradores || []).slice();
    for (let i = 0; i < n; i++) {
      let x, z, dentro = false; if (mor.length && Math.random() < .36) { const m = mor.splice(Math.floor(Math.random() * mor.length), 1)[0]; x = m[0]; z = m[1]; dentro = true; } else { let ok = false; const rua = p.lugar && Math.random() < .8; for (let t = 0; t < 22 && !ok; t++) { x = p.x0 + Math.random() * 64; z = p.z0 + Math.random() * 64; ok = (!rua || t > 14 || Mundo.distEstrada(x, z) < 2) && !Mundo.predioNo(x, z, .4) && Mundo.profundidade(x, z) < 0; } if (!ok) continue; O.x = x; O.z = z; Mundo.resolve(O, .4, Mundo.altura(x, z)); x = O.x; z = O.z; } if (dist(x, z, MAPA.inicio.x, MAPA.inicio.z) < 26 && Ceu.est.dia === 1) continue;
      const tipo = sorteiaTipo(p.lugar), chapeu = p.lugar && /Fazenda|Sítio|Vila|Rancho/.test(p.lugar.nome); L.push({ x, z, dentro, tipo, chapeu, come: !dentro && tipo === 'errante' && Math.random() < .12 }); if (tipo === 'cao') for (let k = acasoInt(1, 2); k > 0; k--) L.push({ x: x + acaso(-2, 2), z: z + acaso(-2, 2), dentro, tipo });
    }
  }
  let atv = 0;
  function acorda(dt) {
    atv -= dt; if (atv > 0) return; atv = .4; let vivos = 0; for (const z of lista) if (!z.morto) vivos++; const teto = Math.round(Q.zumbis * (Ceu.noite() ? Math.min(.55, .31 + Ceu.est.dia * .04) : .85)), F = [];
    for (const p of Mundo.pedacos) if (p.perto && p.hab && p.dist < 82) for (const h of p.hab) { const d = dist(h.x, h.z, jog.x, jog.z); if (d < 78) F.push([d, p, h]); }
    if (F.length) { F.sort((a, b) => a[0] - b[0]); for (const [, p, h] of F) { if (vivos >= teto) break; p.hab.splice(p.hab.indexOf(h), 1); const z = cria(h.tipo, h.x, h.z, { pedaco: p.id, dentro: h.dentro, chapeu: h.chapeu, come: h.come }); if (h.come) Efeitos.marca(z.x + Math.sin(z.giro) * .6, z.y, z.z + Math.cos(z.giro) * .6, .7); vivos++; } }
    /* longe e distraído volta a dormir no pedaço dele; horda perdida some */
    for (let i = lista.length - 1; i >= 0; i--) { const z = lista[i]; if (z.morto) continue; if (z.dist > (z.alerta ? 125 : z.manada ? 150 : 92)) { const p = z.pedaco !== null ? Mundo.pedacos[z.pedaco] : null; if (p && p.perto && p.hab) p.hab.push({ x: z.x, z: z.z, dentro: false, tipo: z.tipo, chapeu: z.chapeu }); lista.splice(i, 1); } }
  }

  function atualiza(dt) {
    somT -= dt; atkT -= dt; acorda(dt); let k = 0, mortos = 0; perto = 0; voam(dt);
    for (const n of nuvens) { n.t -= dt; if (Math.random() < dt * 24) Efeitos.gas(n.x, n.y + .2, n.z, n.r); if (jog.vivo && !jog.carro && dist(n.x, n.z, jog.x, jog.z) < n.r && Math.abs(n.y - jog.y) < 2) Jogador.fere(dt * 8, 'gas'); } if (nuvens.length) nuvens = nuvens.filter(n => n.t > 0); for (let i = iscas.length - 1; i >= 0; i--) if ((iscas[i].t -= dt) <= 0) iscas.splice(i, 1);
    for (let i = lista.length - 1; i >= 0; i--) { const z = lista[i]; if (z.morto) { mortos++; if (z.some === undefined) z.some = z.T.chefe ? 90 : 42; } } const guarda = 16 + (Q.corpos || 13);
    for (let i = 0; i < lista.length; i++) {
      const z = lista[i];
      if (z.morto) { if (mortos > guarda && z.some > z.morto) { z.some = z.morto; mortos--; } if (z.morto < 1.4) passo(z, dt); else z.morto += dt; if (z.morto > .8 && !z.marcou) { z.marcou = true; Efeitos.marca(z.x, z.y, z.z, .6 * z.esc); } if (z.morto > z.some && !z.afunda && z.tipo !== 'cao') { Fisica.solta(z); z.afunda = true; } if (z.morto > z.some + 1.6) { Fisica.solta(z); lista.splice(i--, 1); } continue; }
      const salto = z.dist > 46 ? 3 : 1; z.acum = (z.acum || 0) + dt; if ((z.id + ordem) % salto === 0) { passo(z, Math.min(.12, z.acum)); z.acum = 0; } if (z.alerta && z.dist < 42) { k += (1 - z.dist / 46) * (z.grande ? 1 : .34); if (z.dist < 16) perto++; }
    }
    /* um não atravessa o outro */
    for (let i = 0; i < lista.length; i++) { const a = lista[i]; if (a.morto || a.dist > 50 || a.salto && a.salto.fase === 1) continue; for (let j = i + 1; j < lista.length; j++) { const b = lista[j], dx = b.x - a.x, dz = b.z - a.z; if (dx > 1.5 || dx < -1.5 || dz > 1.5 || dz < -1.5 || b.morto) continue; const r = (a.raio + b.raio) * .95, d2 = dx * dx + dz * dz; if (d2 < r * r && d2 > 1e-6) { const d = Math.sqrt(d2), f = (r - d) * .5 / d, ka = a.grande ? .3 : 1, kb = b.grande ? .3 : 1; a.x -= dx * f * ka; a.z -= dz * f * ka; b.x += dx * f * kb; b.z += dz * f * kb; } } if (jog.vivo && !jog.carro && !a.agarrado) { const dx = jog.x - a.x, dz = jog.z - a.z, r = a.raio + (jog.rolo ? .1 : .3), d2 = dx * dx + dz * dz; if (d2 < r * r && d2 > 1e-6 && Math.abs(a.y - jog.y) < 1.4) { const d = Math.sqrt(d2), f = (r - d) / d, q = a.grande ? .15 : .7; a.x -= dx * f * q; a.z -= dz * f * q; jog.x += dx * f * (1 - q); jog.z += dz * f * (1 - q); } } }
    perigo = Math.min(1, k); jog.calma = perigo > .02 ? 0 : jog.calma + dt;
  }
  function limpa() { for (const z of lista) if (z.corpo) Fisica.solta(z); lista.length = tiros.length = pocas.length = 0; nuvens = []; iscas.length = 0; perigo = 0; for (const p of Mundo.pedacos) p.hab = null; }
  return { monta, cria, lista, atualiza, desenha, raio, fere, mata, empurra, derruba, explosao, barulho, alerta, maisPerto, habita, limpa, iscas, sorteiaTipo, tiros, pocas, get perigo() { return perigo; }, get perto() { return perto; }, get chefe() { for (const z of lista) if (z.T.chefe && !z.morto) return z; return null; }, get vivos() { let n = 0; for (const z of lista) if (!z.morto) n++; return n; } };
})();

/* ---------- a noite ---------- */
const Hordas = (() => {
  let fila = [], filaT = 0;
  const ondas = d => Math.min(6, 2 + Math.floor((d - 1) / 2)), tamanho = d => Math.round((9 + 4.2 * d) * (d % 5 === 0 ? 1.7 : 1));
  function comeca() { const d = Ceu.est.dia, n = ondas(d); EST.noite = { dia: d, i: 0, h: Array.from({ length: n }, (_, k) => 19.8 + (k + .15) * (8.2 / n)), sangue: d % 5 === 0 }; UI.faixa(EST.noite.sangue ? 'Lua de sangue' : 'Anoiteceu', EST.noite.sangue ? 'Eles vêm em dobro, e um colosso vem junto.' : d === 1 ? 'Eles ficam mais atentos no escuro. Feche as portas.' : plural(n, 'onda a caminho', 'ondas a caminho') + '. Aguente até as 5h30.', EST.noite.sangue ? 'ruim' : ''); Som.toca('alerta'); }
  function lugar(r0, r1, ang) { for (let t = 0; t < 30; t++) { const a = ang === undefined || t > 14 ? Math.random() * TAU : ang + acaso(-.5, .5), r = acaso(r0, r1), x = limita(jog.x + Math.sin(a) * r, -780, 780), z = limita(jog.z + Math.cos(a) * r, -780, 780); if (Mundo.predioEm(x, z) || Mundo.profundidade(x, z) > .2 || !Nav.livre(x, z) || !Nav.alcanca(x, z)) continue; const o = { x, z }; Mundo.resolve(o, .4, Mundo.altura(x, z)); if (dist(o.x, o.z, x, z) > .8) continue; return o; } return null; }
  function tipo(d) { const r = Math.random(); let a = 0; const t = (p, n) => (a += p, r < a ? n : ''); return d >= 2 && t(Math.min(.32, .1 + d * .03), 'corredor') || t(.05, 'rastejante') || d >= 3 && t(.03, 'gritador') || d >= 3 && t(.05, 'cao') || d >= 4 && t(.05, 'saltador') || d >= 4 && t(.06, 'soldado') || d >= 5 && t(.05, 'cuspidor') || d >= 5 && t(.05, 'inchado') || 'errante'; }
  function onda(n, sangue) {
    const d = Ceu.est.dia, ang = Math.random() * TAU, q = Math.min(n, Q.zumbis * 1.3); for (let i = 0; i < q; i++) { const t = tipo(d), a = Math.random() < .7 ? ang : ang + Math.PI * acaso(.5, 1.5); fila.push({ tipo: t, ang: a }); if (t === 'cao') fila.push({ tipo: t, ang: a }, { tipo: t, ang: a }); } if (d >= 4) for (let i = 0; i < Math.min(4, Math.floor(d / 4) + (sangue ? 1 : 0)); i++) if (Math.random() < .7) fila.push({ tipo: 'bruto', ang });
    if (sangue && !EST.noite.colosso && EST.noite.i >= 2) { EST.noite.colosso = 1; for (let i = 0; i < (d >= 15 ? 2 : 1); i++) fila.splice(4, 0, { tipo: 'colosso', ang }); UI.faixa('O colosso acordou', 'Fogo, explosão e carro machucam mais. Role para fugir das pancadas.', 'ruim'); Som.toca('rugido', { v: 1, r: .5 }); }
    const x = jog.x + Math.sin(ang) * 40, z = jog.z + Math.cos(ang) * 40; Som.toca('grito', { x, z, al: 90, v: .8, r: .8 }); Som.toca('gemido3', { x, z, al: 90, em: .7 }); Som.toca('gemido4', { x, z, al: 90, em: 1.3 }); UI.rumo(ang, 'Vêm vindo do ' + rosa(ang)); EST.conta.ondas++;
  }
  const rosa = a => ['sul', 'sudeste', 'leste', 'nordeste', 'norte', 'noroeste', 'oeste', 'sudoeste'][Math.round((((a % TAU) + TAU) % TAU) / (TAU / 8)) % 8];
  function reforco(z) { if (EST.reforcoT > EST.tempo) return; EST.reforcoT = EST.tempo + 45; const n = 6 + Math.floor(Ceu.est.dia * .7); for (let i = 0; i < Math.min(18, n); i++) fila.push({ tipo: Math.random() < .3 ? 'corredor' : 'errante', ang: Math.atan2(z.x - jog.x, z.z - jog.z) }); UI.aviso('O gritador chamou mais deles.', 'ruim'); }
  function atualiza(dt) {
    const E = Ceu.est, h = E.hora, N = EST.noite; if (h >= 19 && (!N || N.dia !== E.dia)) comeca(); const s = EST.noite && EST.noite.sangue && Ceu.noite() ? 1 : 0; E.sangue = amortece(E.sangue, s, .5, dt); if (E.sangue < .002) E.sangue = 0;
    if (N && N.i < N.h.length && Ceu.noite()) { const agora = h < 12 ? h + 24 : h; if (agora >= N.h[N.i]) { N.i++; onda(tamanho(N.dia) * (.75 + N.i * .12), N.sangue); } }
    filaT -= dt; if (fila.length && filaT <= 0 && Zumbis.vivos < Q.zumbis) { filaT = .11; const f = fila.shift(), p = lugar(jog.carro ? 55 : 42, 60, f.ang); if (p) { const z = Zumbis.cria(f.tipo, p.x, p.z, { horda: true }); const e = Math.max(0, 22 - 3.2 * Ceu.est.dia); z.ux = jog.x + acaso(-e, e); z.uz = jog.z + acaso(-e, e); } }
    if (!Ceu.noite() && fila.length) fila.length = 0;
  }
  function amanheceu() { fila.length = 0; for (const z of Zumbis.lista) z.horda = false; }
  return { atualiza, amanheceu, reforco, onda, tamanho, ondas, rosa, lugar, limpa() { fila.length = 0; }, get fila() { return fila.length; } };
})();
