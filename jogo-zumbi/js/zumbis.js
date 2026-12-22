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
  errante: { nome: 'Um errante', vida: 60, anda: .8, corre: [2, 2.9], dano: 9, xp: 6, porta: 5 },
  corredor: { nome: 'Um corredor', vida: 44, anda: 1.1, corre: [4.8, 5.5], dano: 8, xp: 10, porta: 4, magro: true },
  gritador: { nome: 'Um gritador', vida: 55, anda: .9, corre: [2.6, 3], dano: 7, xp: 18, porta: 4, especial: true },
  soldado: { nome: 'Um soldado', vida: 95, anda: .8, corre: [2.4, 3.1], dano: 12, xp: 16, porta: 7, capacete: true },
  inchado: { nome: 'Um inchado', vida: 120, anda: .6, corre: [1.7, 2], dano: 12, xp: 24, porta: 8, gordo: 1.5, esc: 1.08 },
  bruto: { nome: 'Um brutamontes', vida: 440, anda: .8, corre: [2.2, 2.5], dano: 27, xp: 70, porta: 34, gordo: 1.24, esc: 1.38, grande: true, especial: true },
};

const Zumbis = (() => {
  const lista = [], PELE = [0x8a9a78, 0x9aa488, 0x7f8f7a, 0xa39a80, 0x918a76, 0x6f806c, 0xa8a890], ROUPA = [0x9a3b2e, 0x3f6f80, 0xd2a63a, 0x5f7a4a, 0x7a6a58, 0xb8b0a0, 0x4a4a55, 0x8a5a7a, 0xc8742c, 0x3a5a48, 0xd8d0c0, 0x6a3a30], CALCA = [0x3a4456, 0x4a4238, 0x2e3238, 0x5a5040, 0x3f4a3a, 0x6a5a48], CABELO = [0x1c1614, 0x3a281c, 0x5a4a3a, 0x8a8478, 0x26201c];
  const PARTES = [['quadril', 1], ['tronco', 1], ['cabeca', 1], ['braco', 2], ['antebraco', 2], ['coxa', 2], ['canela', 2], ['cabeloCurto', 1], ['cabeloLongo', 1], ['chapeuPalha', 1], ['capacete', 1]], M = {}; let CAP = 70, id = 1, ordem = 0, somT = 0, perigo = 0, perto = 0, nuvens = [], iscas = [];
  const cT = new THREE.Color(), dir = { x: 0, z: 0 };

  function monta(cena) { for (const [n, k] of PARTES) { const m = M[n] = new THREE.InstancedMesh(geometriaDe(CORPO[n]), Mundo.material, CAP * 1.3 * k | 0); m.setColorAt(0, cT.setHex(0xffffff)); m.castShadow = !/cabelo/.test(n); m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.dono = []; cena.add(m); } }

  function cria(tipo, x, z, o = {}) {
    const T = TIPOS_Z[tipo], r = Math.random, dia = Ceu.est.dia, pele = cT.setHex(umDe(PELE)).clone(), roupa = cT.setHex(tipo === 'soldado' ? 0x5c6340 : umDe(ROUPA)).clone(), calca = cT.setHex(tipo === 'soldado' ? 0x545a3a : umDe(CALCA)).clone();
    const z0 = { id: id++, tipo, T, nome: T.nome, x, z, y: Mundo.piso(x, z, Mundo.altura(x, z) + .35), vx: 0, vz: 0, giro: r() * TAU, vidaMax: T.vida * (1 + Math.min(1.1, (dia - 1) * .055)), esc: (T.esc || 1) * acaso(.94, 1.06), raio: T.grande ? .5 : T.gordo ? .4 : .31, grande: T.grande, especial: T.especial, vel: acaso(...T.corre), alerta: false, aten: 0, perde: 0, ve: false, tp: r() * .3, estado: 'vaga', ax: x, az: z, espera: r() * 5, atk: null, cool: 0, camb: 0, morto: 0, queda: 1, fase: r() * 6, sem: r() * 100, P: new Float32Array(24), S: new Float32Array(176), dist: 99, al: 0, som: acaso(2, 12), preso: 0, desvio: 0, nasce: 0, fogo: 0, 
      cor: [pele, roupa, calca, cT.setHex(umDe(CABELO)).clone()], cabelo: tipo === 'soldado' ? 0 : tipo === 'bruto' ? 0 : r() < .2 ? 0 : r() < .6 ? 1 : 2, chapeu: o.chapeu && r() < .45, capacete: T.capacete && r() < .8, curva: acaso(.08, .32), torto: acaso(-.12, .12), cab: acaso(-.35, .35), braE: acaso(.35, 1), braD: acaso(.35, 1), pedaco: o.pedaco || null, horda: !!o.horda, dentro: !!o.dentro, gordo: T.gordo || (T.magro ? .88 : 1) };
    z0.vida = z0.vidaMax; z0.dist = dist(x, z, jog.x, jog.z); if (o.horda) alerta(z0, true); lista.push(z0); poseia(z0, 0); return z0;
  }

  /* ---------- sentidos ---------- */
  function alerta(z, quieto) { if (z.alerta || z.morto) return; z.alerta = true; z.aten = 1; z.perde = 0; z.ux = jog.x; z.uz = jog.z; z.estado = 'persegue'; if (quieto) return; if (somT <= 0) { Som.toca(z.tipo === 'bruto' ? 'rugido' : 'viu', { x: z.x, z: z.z }); somT = .25; } if (z.tipo === 'gritador') { z.grita = 1.7; } for (const q of lista) if (q !== z && !q.alerta && !q.morto && dist2(q.x, q.z, z.x, z.z) < 64) { q.estado = 'investiga'; q.ax = jog.x + acaso(-3, 3); q.az = jog.z + acaso(-3, 3); q.tempo = 0; } }
  /* r: até onde o som chega. forte: quem está perto já sabe que é você */
  function barulho(x, z, r, forte, doJogador) {
    if (Ceu.est.chuva > .4) r *= .75; const r2 = r * r; for (const q of lista) { if (q.morto || q.alerta || q.isca) continue; const d2 = dist2(q.x, q.z, x, z); if (d2 > r2) continue; const d = Math.sqrt(d2); if (doJogador && d < r * .4 && Math.random() < .35 || forte && d < r * .3) { alerta(q); continue; } const e = d * .16; q.estado = 'investiga'; q.ax = x + acaso(-e, e); q.az = z + acaso(-e, e); q.tempo = 0; q.aten = Math.min(.8, q.aten + .2); }
  }
  function percebe(z, dt) {
    if (!jog.vivo) { z.alerta = false; if (z.estado === 'persegue') z.estado = 'vaga'; z.ve = false; return; } const dx = jog.x - z.x, dz = jog.z - z.z, d = z.dist, an = Math.abs(difAngulo(z.giro, Math.atan2(dx, dz))), E = Ceu.est; let a = mistura(27, 14, E.escuro) * (E.vis < .5 ? .7 : 1);
    if (jog.abaixado) a *= .48; if (jog.correndo) a *= 1.25; if (jog.lanterna && E.escuro > .4) a += 9; if (jog.carro) a *= 1.7; if (an > 1.2) a *= .22; if (z.alerta) a = Math.max(32, a * 1.6);
    z.ve = d < a && Mundo.visao(z.x, z.y + 1.55 * z.esc, z.z, jog.x, jog.y + (jog.abaixado ? .8 : 1.35), jog.z);
    if (z.alerta) { if (z.ve || d < 3) { z.perde = 0; z.ux = jog.x; z.uz = jog.z; } else { z.perde += dt; if (z.perde > (z.horda ? 60 : 9)) { z.alerta = false; z.aten = .4; z.estado = 'investiga'; z.ax = z.ux; z.az = z.uz; z.tempo = 0; } } }
    else if (z.ve) { z.aten += dt * (d < 4 ? 5 : d < 9 ? 2.1 : .85) * (an < .6 ? 1.4 : 1); if (z.aten >= 1) alerta(z); } else z.aten = Math.max(0, z.aten - dt * .25);
    /* iscas: sinalizador aceso e o cachorro latindo */
    z.isca = null; if (!z.grande) for (const i of iscas) if (dist2(i.x, i.z, z.x, z.z) < i.r * i.r && !(z.ve && d < 5)) { z.isca = i; break; }
  }

  /* ---------- cada zumbi ---------- */
  const O = { x: 0, z: 0, ignora: null };
  function passo(z, dt) {
    if (z.morto) { z.morto += dt; z.vx *= Math.exp(-5 * dt); z.vz *= Math.exp(-5 * dt); O.x = z.x + z.vx * dt; O.z = z.z + z.vz * dt; z.y = amortece(z.y, Mundo.resolve(O, .3, z.y), 12, dt); z.x = O.x; z.z = O.z; return; }
    const dx = jog.x - z.x, dz = jog.z - z.z, d = z.dist = Math.sqrt(dx * dx + dz * dz); z.tp -= dt; if (z.tp <= 0) { const q = .24 + Math.random() * .1 + (d > 40 ? .3 : 0); percebe(z, q - z.tp); z.tp = q; } z.cool -= dt; z.nasce = Math.min(1, z.nasce + dt * 2.4); z.al = amortece(z.al, z.alerta ? 1 : 0, 5, dt);
    if (z.fogo > 0) { z.fogo -= dt; z.vida -= dt * 17; if (Math.random() < dt * 16) Efeitos.fogo(z.x, z.y + acaso(.3, 1.5), z.z, .2, .8); if (z.vida <= 0) { mata(z, { dx: 0, dz: 0, arma: 'fogo' }); return; } }
    let lento = 1; for (const o of Obras.espinhos) if (Math.abs(o.x - z.x) < 1.1 && Math.abs(o.z - z.z) < 1.1) { lento = .3; z.espT = (z.espT || 0) - dt; if (z.espT <= 0) { z.espT = .5; Obras.gasta(o, z.grande ? 14 : 5); if (fere(z, 13 * jog.M.obra, { dx: 0, dz: 0, arma: 'espinhos', leve: true })) return; } }
    let vx = 0, vz = 0, v = 0, olha = null;
    if (z.camb > 0) { z.camb -= dt; z.vx *= Math.exp(-4.5 * dt); z.vz *= Math.exp(-4.5 * dt); }
    else if (z.grita > 0) { z.grita -= dt; olha = Math.atan2(dx, dz); if (!z.gritou) { z.gritou = true; Som.toca('grito', { x: z.x, z: z.z, al: 70 }); barulho(z.x, z.z, 80); Hordas.reforco(z); } z.vx *= .8; z.vz *= .8; }
    else if (z.atk) ataca(z, dt, d);
    else {
      const I = z.isca;
      if (I) { const ix = I.x - z.x, iz = I.z - z.z, l = Math.hypot(ix, iz) || 1; if (l > 1.6) { vx = ix / l; vz = iz / l; v = z.vel * .9; } olha = Math.atan2(ix, iz); if (I.cao && l < 1.5 && z.cool <= 0) comeca(z, { cao: I.cao }); }
      else if (z.estado === 'persegue') {
        const alcance = z.raio + (jog.carro ? 1.5 : .92), alto = Math.abs(jog.y - z.y); if (d < alcance && alto < 1.4 && z.cool <= 0 && (z.ve || d < .8)) comeca(z, { jogador: true });
        /* investida do brutamontes */
        if (z.grande) { z.inv = (z.inv === undefined ? 3 : z.inv) - dt; if (z.inv <= 0 && z.ve && d > 4 && d < 15) { z.corrida = 1.5; z.inv = acaso(7, 11); z.cx = dx / d; z.cz = dz / d; Som.toca('rugido', { x: z.x, z: z.z, al: 60 }); } if (z.corrida > 0) { z.corrida -= dt; vx = z.cx; vz = z.cz; v = 7.4; if (d < 1.7) { z.corrida = 0; comeca(z, { jogador: true, rapido: true }); } } }
        if (!v && d > .75) { const n = d < 1.6 && z.ve ? -1 : Nav.direcao(z.x, z.z, dir); if (n < 0 || (z.ve && d < 14 && alto < .6 && !z.preso)) { vx = dx / d; vz = dz / d; } else { vx = dir.x; vz = dir.z; } v = z.vel * (Ceu.est.escuro > .8 ? 1.1 : 1) * (1 + Ceu.est.sangue * .14) * (z.T.grande || d > 5 ? 1 : .94); if (z.perde > 3 && n < 0 && !z.horda) { const ux = z.ux - z.x, uz = z.uz - z.z, l = Math.hypot(ux, uz) || 1; vx = ux / l; vz = uz / l; } } if (d < 4) olha = Math.atan2(dx, dz);
      } else if (z.estado === 'investiga') { const ix = z.ax - z.x, iz = z.az - z.z, l = Math.hypot(ix, iz); z.tempo = (z.tempo || 0) + dt; if (l < 1.4 || z.tempo > 16) { z.estado = 'vaga'; z.espera = acaso(3, 8); z.ax = z.x; z.az = z.z; } else { vx = ix / l; vz = iz / l; v = z.T.anda * 1.9; } }
      else { z.espera -= dt; const ix = z.ax - z.x, iz = z.az - z.z, l = Math.hypot(ix, iz); if (z.espera <= 0) { z.espera = acaso(4, 14); const a = Math.random() * TAU, q = z.dentro ? acaso(.5, 2) : acaso(2, 9); z.ax = z.x + Math.cos(a) * q; z.az = z.z + Math.sin(a) * q; } else if (l > .5) { vx = ix / l; vz = iz / l; v = z.T.anda; } }
      /* preso em alguma coisa: contorna por um instante */
      if (z.desvio > 0) { z.desvio -= dt; const c = Math.cos(z.lado), s = Math.sin(z.lado), a = vx * c - vz * s; vz = vx * s + vz * c; vx = a; }
      v *= lento; z.vx = amortece(z.vx, vx * v, z.tipo === 'corredor' ? 7 : 5, dt); z.vz = amortece(z.vz, vz * v, z.tipo === 'corredor' ? 7 : 5, dt);
    }
    const ax = z.x, az = z.z; O.x = z.x + z.vx * dt; O.z = z.z + z.vz * dt; const p = Mundo.resolve(O, z.raio * .92, z.y, 1.7), T = Mundo.toque.col; if (Mundo.profundidade(O.x, O.z) > 1.1 && p < Mundo.nivelAgua - .8) { O.x = ax; O.z = az; } z.x = O.x; z.z = O.z; z.y = amortece(z.y, p, 13, dt);
    const and = Math.hypot(z.x - ax, z.z - az) / Math.max(dt, 1e-4);
    if (v > .3 && !z.atk && !(z.camb > 0)) {
      if (T && (T.alvo || T.obra || T.veiculo && jog.carro === T.veiculo) && z.cool <= 0 && (z.estado === 'persegue' || z.estado === 'investiga' && Math.random() < dt * 1.5)) comeca(z, { col: T });
      if (z.corrida > 0 && and < 2 && z.corrida < 1.3) { z.corrida = 0; z.camb = 1.5; Som.toca('batida', { x: z.x, z: z.z, v: .6 }); Efeitos.treme(.5, z.x, z.z); if (T && T.alvo) estraga(T, 120); else if (T && T.obra) estraga(T, 150); }
      if (and < v * .3) { z.preso += dt; if (z.preso > (z.estado === 'persegue' ? .9 : .5) && !(z.desvio > 0) && !(T && (T.alvo || T.obra))) { z.desvio = acaso(.5, 1.3); z.lado = umDe([-1, 1]) * acaso(.8, 1.6); z.preso = .1; if (z.estado === 'vaga') { z.ax = z.x; z.az = z.z; } } } else z.preso = Math.max(0, z.preso - dt * 1.5);
    }
    const g = olha !== null ? olha : v > .2 && and > .15 ? Math.atan2(z.vx, z.vz) : z.giro; z.giro = amorteceAngulo(z.giro, g, z.alerta ? 7 : 3.5, dt);
    z.som -= dt; if (z.som <= 0) { z.som = z.alerta ? acaso(2.5, 7) : acaso(7, 20); if (d < 34 && somT <= 0) { Som.toca(z.grande ? 'rugido' : umDe(['gemido1', 'gemido2', 'gemido3']), { x: z.x, z: z.z, v: z.alerta ? 1 : .6, r: z.grande ? .8 : z.tipo === 'corredor' ? 1.25 : 1 }); somT = .5; } }
  }
  function comeca(z, alvo) { const r = z.tipo === 'corredor' ? .55 : z.grande ? .95 : .78; z.atk = { t: 0, dur: alvo.rapido ? .5 : r, feito: false, ...alvo }; if (!alvo.col && Math.random() < .7) Som.toca('ataque', { x: z.x, z: z.z, r: z.grande ? .7 : 1 }); }
  function ataca(z, dt, d) {
    const a = z.atk; a.t += dt / a.dur; z.vx *= Math.exp(-6 * dt); z.vz *= Math.exp(-6 * dt); if (a.jogador) { z.giro = amorteceAngulo(z.giro, Math.atan2(jog.x - z.x, jog.z - z.z), 8, dt); if (a.t < .5 && d > z.raio + .8 && !jog.carro) { z.vx += (jog.x - z.x) / d * dt * 14; z.vz += (jog.z - z.z) / d * dt * 14; } }
    if (a.t > .52 && !a.feito) {
      a.feito = true;
      if (a.jogador) { if (jog.carro) { if (d < z.raio + 1.9) Frota.fere(jog.carro, z.T.dano * .8, z); } else if (d < z.raio + 1.25 && Math.abs(jog.y - z.y) < 1.5 && jog.vivo) { const l = d || 1; Jogador.fere(z.T.dano * acaso(.8, 1.2) * (1 + Math.min(.6, (Ceu.est.dia - 1) * .03)), 'mordida', z.x - jog.x, z.z - jog.z, z.nome); if (z.grande) { jog.vx += (jog.x - z.x) / l * 9; jog.vz += (jog.z - z.z) / l * 9; } else jog.preso = .3; } }
      else if (a.cao) Caramelo.apanha(z.T.dano, z); else if (a.col) estraga(a.col, z.T.porta * acaso(.8, 1.2), z);
    }
    if (a.t >= 1) { z.atk = null; z.cool = z.tipo === 'corredor' ? acaso(.25, .6) : acaso(.35, .95); }
  }
  function estraga(c, v, z) {
    const ferro = c.alvo && (c.alvo.ferro || c.alvo.enrolar) || c.obra && c.obra.tipo === 'chapa'; if (c.alvo) { const q = Mundo.danoPorta(c.alvo, v), l = c.alvo; Som.toca(ferro ? 'bateFerro' : 'bate', { x: c.x, z: c.z, al: 44 }); Efeitos.lasca(l.x, l.y + 1.2, l.z, 0, 0, ferro ? 0xa0a4a6 : 0x9a7448, 3); if (q) { Som.toca('quebra', { x: c.x, z: c.z, al: 60 }); Efeitos.lasca(l.x, l.y + 1, l.z, 0, 0, 0x9a7448, 14); Nav.sujar(); if (dist(l.x, l.z, jog.x, jog.z) < 22) UI.aviso('Eles arrombaram uma porta!', 'ruim'); } }
    else if (c.obra) { Som.toca(ferro ? 'bateFerro' : 'bate', { x: c.x, z: c.z, al: 44, v: .8 }); Obras.fere(c.obra, v); } else if (c.veiculo) Frota.fere(c.veiculo, v, z);
  }

  /* ---------- ferir e matar ---------- */
  function fere(z, v, o) {
    if (z.morto) return true; const cor = o.corta || o.tiro; if (z.capacete && o.cabeca) { v *= .3; Som.toca('lata', { x: z.x, z: z.z }); Efeitos.faisca(z.x, z.y + 1.7 * z.esc, z.z, 5); if (Math.random() < .4) z.capacete = false; }
    z.vida -= v; if (!o.leve) { Efeitos.sangue(o.x !== undefined ? o.x : z.x - o.dx * .15, o.y || z.y + 1.2, o.z !== undefined ? o.z : z.z - o.dz * .15, o.dx, o.dz, cor ? 9 : 5, 1, z.y); if (cor && Math.random() < .35) Efeitos.marca(z.x + o.dx * acaso(.3, 1.4), z.y, z.z + o.dz * acaso(.3, 1.4), acaso(.12, .3)); }
    if (z.vida <= 0) { mata(z, o); return true; } alerta(z, o.leve); const k = z.grande ? .12 : z.gordo > 1.3 ? .5 : 1; if (o.emp) { z.vx += o.dx * o.emp * 1.9 * k; z.vz += o.dz * o.emp * 1.9 * k; } if (!o.leve && v > z.vidaMax * (z.grande ? .2 : .14)) { z.camb = Math.max(z.camb, z.grande ? .35 : .42 + Math.min(.4, v / z.vidaMax * .5)); z.atk = null; z.corrida = 0; } return false;
  }
  function mata(z, o) {
    z.vida = 0; z.morto = .001; z.atk = null; const f = Math.sin(z.giro) * o.dx + Math.cos(z.giro) * o.dz; z.queda = f > .25 ? 1 : f < -.25 ? -1 : umDe([-1, 1]); const e = Math.min(6, (o.emp || .5) * 1.7); z.vx = o.dx * e; z.vz = o.dz * e; z.mole = [acaso(-1.6, .3), acaso(-1.6, .3), acaso(.1, .9), acaso(.1, .9), acaso(-.5, .3), acaso(-.5, .3), acaso(-.6, .6)];
    Som.toca('morre', { x: z.x, z: z.z, v: o.cabeca ? .35 : .8, r: z.grande ? .65 : 1 }); if (o.cabeca) Efeitos.sangue(z.x, z.y + 1.62 * z.esc, z.z, o.dx, o.dz, 12, 1.3, z.y); setTimeout(() => { if (z.morto) Efeitos.marca(z.x, z.y, z.z, .55 * z.esc); }, 500);
    if (o.arma !== 'batida' || true) { EST.conta.zumbis++; EST.conta[o.arma === 'fogo' || o.arma === 'explosao' ? 'fogo' : o.tiro ? 'tiro' : 'mao']++; if (o.cabeca) EST.conta.cabeca++; } Prog.ganha(z.T.xp); Metas.fez('matou', z.tipo); if (EST.melhorias.friza) jog.folego = Math.min(jog.M.folegoMax, jog.folego + 14);
    if (z.pedaco !== null) { const p = z.pedaco; EST.povo[p] = Math.max(0, (EST.povo[p] === undefined ? 1 : EST.povo[p]) - 1 / Math.max(1, popDe(p))); }
    if (z.tipo === 'inchado') { nuvens.push({ x: z.x, y: z.y, z: z.z, r: 3.3, t: 7 }); Som.toca('estouro', { x: z.x, z: z.z }); Efeitos.sangue(z.x, z.y + 1, z.z, 0, 0, 22, 1.4, z.y); }
    const ch = z.grande ? 1 : z.tipo === 'soldado' ? .5 : .2; if (Math.random() < ch) { const s = z.grande ? sorteiaSaque('armas', 2) : z.tipo === 'soldado' ? { municao_rifle: acasoInt(4, 10) } : sorteiaSaque('corpo', 1); for (const k in s) { Acoes.larga(k, s[k], z.x + acaso(-.5, .5), z.y, z.z + acaso(-.5, .5)); if (!z.grande) break; } }
  }
  function empurra(z, dx, dz, f, t) { z.vx = dx * f; z.vz = dz * f; z.camb = t; z.atk = null; z.corrida = 0; if (!z.alerta) alerta(z); }
  function explosao(x, y, z, r, v, quem) { for (const q of lista) { if (q.morto) continue; const d = dist(q.x, q.z, x, z); if (d > r || Math.abs(q.y - y) > 4) continue; const k = 1 - d / r * .7, l = d || 1; fere(q, v * k, { dx: (q.x - x) / l, dz: (q.z - z) / l, emp: 3.4 * k, arma: 'explosao' }); } }
  function maisPerto(x, z, max, giro, arco) { let m = null, md = max; for (const q of lista) { if (q.morto) continue; const d = dist(q.x, q.z, x, z); if (d < md && (giro === undefined || Math.abs(difAngulo(giro, Math.atan2(q.x - x, q.z - z))) < arco)) { md = d; m = q; } } return m; }

  /* tiro: cabeça é uma esfera, tronco e pernas são cápsulas que seguem a pose */
  function raio(ox, oy, oz, dx, dy, dz, max, n) {
    const L = [];
    for (const z of lista) {
      if (z.morto) continue; const cx = z.x - ox, cy = z.y + 1 - oy, cz = z.z - oz, t = cx * dx + cy * dy + cz * dz; if (t < -.5 || t > max + 1) continue; const e2 = cx * cx + cy * cy + cz * cz - t * t; if (e2 > 2.2 * z.esc * z.esc) continue;
      const S = z.S, e = z.esc; let d = 1e9, cab = false; const hx = S[44] + S[36] * .19 - ox, hy = S[45] + S[37] * .19 - oy, hz = S[46] + S[38] * .19 - oz, b = hx * dx + hy * dy + hz * dz, q = hx * hx + hy * hy + hz * hz - b * b, R = .165 * e; if (q < R * R && b > 0) { d = b - Math.sqrt(R * R - q); cab = true; }
      const cap = (ax, ay, az, bx, by, bz, r) => { const ux = bx - ax, uy = by - ay, uz = bz - az, wx = ox - ax, wy = oy - ay, wz = oz - az, a = ux * ux + uy * uy + uz * uz, bb = ux * dx + uy * dy + uz * dz, c = ux * wx + uy * wy + uz * wz, w = dx * wx + dy * wy + dz * wz, D = a - bb * bb, s = limita(D < 1e-5 ? 0 : (c - bb * w) / D, 0, 1), tt = Math.max(0, s * bb - w), px = wx + dx * tt - ux * s, py = wy + dy * tt - uy * s, pz = wz + dz * tt - uz * s, h = px * px + py * py + pz * pz; if (h < r * r) { const k = tt - Math.sqrt(r * r - h); if (k < d - .02) { d = Math.max(0, k); cab = false; } } };
      cap(S[12], S[13], S[14], S[44], S[45], S[46], .205 * e * Math.max(1, z.gordo)); cap(S[12], S[13], S[14], z.x, z.y + .1, z.z, .17 * e); if (d < max) L.push({ z, d, cabeca: cab });
    }
    if (L.length > 1) L.sort((a, b) => a.d - b.d); if (L.length > n) L.length = n; return L;
  }

  /* ---------- pose e desenho ---------- */
  function poseia(z, dt) {
    const P = z.P, v = z.morto ? 0 : Math.hypot(z.vx, z.vz), cor = suave(3, 4.8, v), t = U.uTempo.value + z.sem, al = z.al; z.fase += dt * (v > .06 && !(z.camb > 0) ? 1.7 + v * (2 - cor * .4) : 0) / z.esc; const f = z.fase, s = Math.sin(f), c = Math.cos(f), and = Math.min(1, v * 1.5);
    P.fill(0); Esq.pernas(P, f, Math.min(.2 + v * .15, .9) * and, .3 * and + cor * 1, 0, .05); P[Esq.QZ] = c * .06 * (1 - cor) * and; P[Esq.QY] = s * .1 * and; P[Esq.TX] = z.curva + cor * .22 + Math.sin(t * 1.3) * .03; P[Esq.TY] = -s * .16 * and; P[Esq.TZ] = z.torto + Math.sin(t * .8) * .05 + c * .05 * and;
    P[Esq.CX] = -.08 - P[Esq.TX] * .55 + Math.sin(t * 1.7) * .07; P[Esq.CY] = Math.sin(t * .5) * .3 * (1 - al); P[Esq.CZ] = z.cab * (1 - al * .5) + Math.sin(t * 1.1) * .08;
    P[Esq.BEX] = mistura(-.12 + s * .3 * and, -1.3 + Math.sin(t * 2.1) * .1, al * z.braE * (1 - cor)); P[Esq.BDX] = mistura(-.12 - s * .3 * and, -1.3 + Math.sin(t * 1.9 + 2) * .1, al * z.braD * (1 - cor)); P[Esq.BEZ] = .11; P[Esq.BDZ] = -.11; P[Esq.AEX] = -.2 - .2 * al - cor * .7; P[Esq.ADX] = -.25 - .15 * al - cor * .7; if (cor > 0) { P[Esq.BEX] = mistura(P[Esq.BEX], -.55 + s * 1, cor); P[Esq.BDX] = mistura(P[Esq.BDX], -.55 - s * 1, cor); }
    if (z.atk) { const k = z.atk.t, u = k < .42 ? suave(0, .42, k) : 1 - suave(.42, .6, k), b = suave(.42, .6, k) * (1 - suave(.75, 1, k)); P[Esq.BEX] = mistura(P[Esq.BEX], -2.5, u) + b * .75; P[Esq.BDX] = mistura(P[Esq.BDX], -2.3, u) + b * .7; P[Esq.AEX] -= u * .5; P[Esq.ADX] -= u * .5; P[Esq.TX] += b * .5 - u * .25; P[Esq.CX] -= u * .3; }
    if (z.grita > 0) { P[Esq.TX] = -.32; P[Esq.CX] = -.55 + Math.sin(t * 40) * .05; P[Esq.BEX] = P[Esq.BDX] = .5; P[Esq.BEZ] = .7; P[Esq.BDZ] = -.7; }
    if (z.camb > 0) { const k = Math.min(1, z.camb * 2.6); P[Esq.TX] -= .55 * k; P[Esq.QX] = -.16 * k; P[Esq.CX] += .35 * k; P[Esq.BEX] = -.9 * k; P[Esq.BDX] = -.7 * k; P[Esq.BEZ] = .8 * k; P[Esq.BDZ] = -.8 * k; P[18] = -.45 * k; P[20] = .55 * k; }
    let tomba = 0, y = z.y; if (z.morto) { const k = suave(0, .55, z.morto), q = z.mole || [0, 0, .4, .4, 0, 0, 0]; tomba = z.queda * 1.5 * k * k; P[Esq.BEX] = mistura(-.6, q[0], k); P[Esq.BDX] = mistura(-.6, q[1], k); P[Esq.BEZ] = .9 * k; P[Esq.BDZ] = -.9 * k; P[18] = q[4] * k - .2 * k; P[21] = q[5] * k; P[20] = q[2] * k; P[23] = q[3] * k; P[Esq.TX] = .1 * k; P[Esq.CY] = q[6] * k; P[Esq.CX] = z.queda * -.2; if (z.morto > z.some) y -= (z.morto - z.some) * .35; }
    Esq.calcula(z.x, y, z.z, z.giro, z.esc * (z.nasce < 1 && !z.horda ? .4 + .6 * z.nasce : 1), tomba, P, z.S); if (z.gordo !== 1) { const S = z.S, g = z.gordo, h = (g + 1) / 2; for (let i = 0; i < 3; i++) { S[16 + i] *= g; S[24 + i] *= g; S[i] *= h; S[8 + i] *= h; } if (g > 1.1) for (let k = 48; k < 176; k += 16) for (let i = 0; i < 3; i++) { S[k + i] *= h; S[k + 8 + i] *= h; } }
  }
  const NUM = {}; for (const [n] of PARTES) NUM[n] = 0;
  const poe = (n, z, S, k, cor) => { const m = M[n], i = NUM[n]++; if (i >= m.instanceMatrix.count) { NUM[n]--; return; } const a = m.instanceMatrix.array, o = i * 16; for (let q = 0; q < 16; q++) a[o + q] = S[k + q]; if (m.dono[i] !== cor) { m.dono[i] = cor; const c = m.instanceColor.array; c[i * 3] = cor.r; c[i * 3 + 1] = cor.g; c[i * 3 + 2] = cor.b; m.pintou = true; } };
  const BRANCO = new THREE.Color(1, 1, 1);
  function desenha(dt, cam) {
    for (const n in NUM) NUM[n] = 0; const P = cam.position, D = Cam.D; ordem++;
    for (const z of lista) {
      const dx = z.x - P.x, dz = z.z - P.z, d = Math.hypot(dx, dz), fr = dx * D.x + dz * D.z; if (d > Ceu.est.alcance * 1.1 + 10 && !z.morto) continue; const fora = fr < -3 && d > 14 || d > 6 && fr / d < .2 && d > 16; if (fora) { z.pul = (z.pul || 0) + dt; continue; }
      const cada = d > 60 ? 4 : d > 34 ? 2 : 1; z.pul = (z.pul || 0) + dt; if ((z.id + ordem) % cada === 0) { poseia(z, z.pul); z.pul = 0; }
      const S = z.S, c = z.cor; poe('quadril', z, S, 0, c[2]); poe('tronco', z, S, 16, c[1]); poe('cabeca', z, S, 32, c[0]); poe('braco', z, S, 48, c[1]); poe('antebraco', z, S, 64, c[0]); poe('braco', z, S, 80, c[1]); poe('antebraco', z, S, 96, c[0]); poe('coxa', z, S, 112, c[2]); poe('canela', z, S, 128, c[2]); poe('coxa', z, S, 144, c[2]); poe('canela', z, S, 160, c[2]);
      if (z.capacete) poe('capacete', z, S, 32, BRANCO); else if (z.chapeu) poe('chapeuPalha', z, S, 32, BRANCO); else if (z.cabelo) poe(z.cabelo === 1 ? 'cabeloCurto' : 'cabeloLongo', z, S, 32, c[3]);
    }
    for (const n in NUM) { const m = M[n]; m.count = NUM[n]; if (!NUM[n]) continue; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, NUM[n] * 16); m.instanceMatrix.needsUpdate = true; if (m.pintou) { m.instanceColor.needsUpdate = true; m.pintou = false; } }
  }

  /* ---------- quem mora em cada pedaço do mapa ---------- */
  function lugarDe(p) { let m = null, md = 1e9; for (const l of MAPA.lugares) { const d = dist(p.cx, p.cz, l.x, l.z); if (d < l.r0 * .9 + 42 && d < md) { md = d; m = l; } } return m; }
  const popDe = i => { const p = Mundo.pedacos[i]; if (p.pop === undefined) { const l = lugarDe(p); p.lugar = l; p.pop = l ? l.pop : .55 + acasoDe(i, 5, 9) * .7; } return p.pop; };
  function sorteiaTipo(l) { const d = Ceu.est.dia, r = Math.random(); if (l && l.militar) return r < .5 ? 'soldado' : r < .5 + Math.min(.2, d * .02) ? 'corredor' : r > .97 && d > 3 ? 'bruto' : 'errante'; if (d >= 5 && r > .95) return 'inchado'; if (d >= 3 && r > .92) return 'gritador'; if (d >= 6 && r > .905) return 'bruto'; return r < Math.min(.26, (d - 1) * .05) ? 'corredor' : 'errante'; }
  function habita(p) {   // chamado quando um pedaço carrega: só sorteia; quem está perto ganha vida depois
    const n0 = popDe(p.id) * (EST.povo[p.id] === undefined ? 1 : EST.povo[p.id]) * (1 + Math.min(.7, (Ceu.est.dia - 1) * .05)), n = Math.floor(n0) + (Math.random() < n0 % 1 ? 1 : 0), L = p.hab = []; const mor = (p.perto.moradores || []).slice();
    for (let i = 0; i < n; i++) { let x, z, dentro = false; if (mor.length && Math.random() < .42) { const m = mor.splice(Math.floor(Math.random() * mor.length), 1)[0]; x = m[0]; z = m[1]; dentro = true; } else { let ok = false; for (let t = 0; t < 8 && !ok; t++) { x = p.x0 + Math.random() * 64; z = p.z0 + Math.random() * 64; ok = !Mundo.predioEm(x, z) && Mundo.profundidade(x, z) < 0; } if (!ok) continue; O.x = x; O.z = z; Mundo.resolve(O, .4, Mundo.altura(x, z)); x = O.x; z = O.z; } if (dist(x, z, MAPA.inicio.x, MAPA.inicio.z) < 26 && Ceu.est.dia === 1) continue; L.push({ x, z, dentro, tipo: sorteiaTipo(p.lugar), chapeu: p.lugar && /Fazenda|Sítio|Vila|Rancho/.test(p.lugar.nome) }); }
  }
  let atv = 0;
  function acorda(dt) {
    atv -= dt; if (atv > 0) return; atv = .4; let vivos = 0; for (const z of lista) if (!z.morto) vivos++; const teto = Math.round(Q.zumbis * (Ceu.noite() ? .62 : .9)), F = [];
    for (const p of Mundo.pedacos) if (p.perto && p.hab && p.dist < 82) for (const h of p.hab) { const d = dist(h.x, h.z, jog.x, jog.z); if (d < 78) F.push([d, p, h]); }
    if (F.length) { F.sort((a, b) => a[0] - b[0]); for (const [d, p, h] of F) { if (vivos >= teto) break; if (d < 14 && !h.novo && !Jogo.abrindo) { } p.hab.splice(p.hab.indexOf(h), 1); cria(h.tipo, h.x, h.z, { pedaco: p.id, dentro: h.dentro, chapeu: h.chapeu }); vivos++; } }
    /* longe e distraído volta a dormir no pedaço dele; horda perdida some */
    for (let i = lista.length - 1; i >= 0; i--) { const z = lista[i]; if (z.morto) continue; if (z.dist > (z.alerta ? 125 : 92)) { const p = z.pedaco !== null ? Mundo.pedacos[z.pedaco] : null; if (p && p.perto && p.hab) p.hab.push({ x: z.x, z: z.z, dentro: false, tipo: z.tipo, chapeu: z.chapeu }); lista.splice(i, 1); } }
  }

  function atualiza(dt) {
    somT -= dt; acorda(dt); let k = 0, mortos = 0; perto = 0;
    for (const n of nuvens) { n.t -= dt; if (Math.random() < dt * 24) Efeitos.gas(n.x, n.y + .2, n.z, n.r); if (jog.vivo && !jog.carro && dist(n.x, n.z, jog.x, jog.z) < n.r && Math.abs(n.y - jog.y) < 2) Jogador.fere(dt * 8, 'gas'); } if (nuvens.length) nuvens = nuvens.filter(n => n.t > 0); for (let i = iscas.length - 1; i >= 0; i--) if ((iscas[i].t -= dt) <= 0) iscas.splice(i, 1);
    for (let i = lista.length - 1; i >= 0; i--) { const z = lista[i]; if (z.morto) { mortos++; if (z.some === undefined) z.some = 26; } }
    for (let i = 0; i < lista.length; i++) {
      const z = lista[i]; if (z.morto) { if (mortos > 22 && z.some > z.morto) { z.some = z.morto; mortos--; } if (z.morto < 1.4) passo(z, dt); else z.morto += dt; if (z.morto > z.some + 1.6) lista.splice(i--, 1); continue; }
      const salto = z.dist > 46 ? 3 : 1; z.acum = (z.acum || 0) + dt; if ((z.id + ordem) % salto === 0) { passo(z, Math.min(.12, z.acum)); z.acum = 0; } if (z.alerta && z.dist < 42) { k += (1 - z.dist / 46) * (z.grande ? 1 : .34); if (z.dist < 16) perto++; }
    }
    /* um não atravessa o outro */
    for (let i = 0; i < lista.length; i++) { const a = lista[i]; if (a.morto || a.dist > 50) continue; for (let j = i + 1; j < lista.length; j++) { const b = lista[j]; if (b.morto) continue; const dx = b.x - a.x, dz = b.z - a.z, r = (a.raio + b.raio) * .95, d2 = dx * dx + dz * dz; if (d2 < r * r && d2 > 1e-6) { const d = Math.sqrt(d2), f = (r - d) * .5 / d, ka = a.grande ? .3 : 1, kb = b.grande ? .3 : 1; a.x -= dx * f * ka; a.z -= dz * f * ka; b.x += dx * f * kb; b.z += dz * f * kb; } } if (jog.vivo && !jog.carro) { const dx = jog.x - a.x, dz = jog.z - a.z, r = a.raio + .3, d2 = dx * dx + dz * dz; if (d2 < r * r && d2 > 1e-6 && Math.abs(a.y - jog.y) < 1.4) { const d = Math.sqrt(d2), f = (r - d) / d; a.x -= dx * f * .7; a.z -= dz * f * .7; jog.x += dx * f * .3; jog.z += dz * f * .3; } } }
    perigo = Math.min(1, k); jog.calma = perigo > .02 ? 0 : jog.calma + dt;
  }
  function limpa() { lista.length = 0; nuvens = []; iscas.length = 0; perigo = 0; for (const p of Mundo.pedacos) p.hab = null; }
  return { monta, cria, lista, atualiza, desenha, raio, fere, mata, empurra, explosao, barulho, alerta, maisPerto, habita, limpa, iscas, sorteiaTipo, get perigo() { return perigo; }, get perto() { return perto; }, get vivos() { let n = 0; for (const z of lista) if (!z.morto) n++; return n; } };
})();

/* ---------- a noite ---------- */
const Hordas = (() => {
  let fila = [], filaT = 0;
  const ondas = d => Math.min(6, 2 + Math.floor((d - 1) / 2)), tamanho = d => Math.round((5 + 1.7 * d) * (d % 5 === 0 ? 1.6 : 1));
  function comeca() { const d = Ceu.est.dia, n = ondas(d); EST.noite = { dia: d, i: 0, h: Array.from({ length: n }, (_, k) => 19.8 + (k + .15) * (8.2 / n)), sangue: d % 5 === 0 }; UI.faixa(EST.noite.sangue ? 'Lua de sangue' : 'Anoiteceu', EST.noite.sangue ? 'Esta noite eles vêm em dobro.' : d === 1 ? 'Eles ficam mais atentos no escuro. Feche as portas.' : plural(n, 'onda a caminho', 'ondas a caminho') + '. Aguente até as 5h30.', EST.noite.sangue ? 'ruim' : ''); Som.toca('alerta'); }
  function lugar(r0, r1, ang) { for (let t = 0; t < 30; t++) { const a = ang === undefined || t > 14 ? Math.random() * TAU : ang + acaso(-.5, .5), r = acaso(r0, r1), x = limita(jog.x + Math.sin(a) * r, -780, 780), z = limita(jog.z + Math.cos(a) * r, -780, 780); if (Mundo.predioEm(x, z) || Mundo.profundidade(x, z) > .2 || !Nav.livre(x, z) || !Nav.alcanca(x, z)) continue; const o = { x, z }; Mundo.resolve(o, .4, Mundo.altura(x, z)); if (dist(o.x, o.z, x, z) > .8) continue; return o; } return null; }
  function tipo(d) { const r = Math.random(); if (d >= 2 && r < Math.min(.38, .1 + d * .035)) return 'corredor'; if (d >= 3 && r > .955) return 'gritador'; if (d >= 5 && r > .895) return 'inchado'; if (d >= 4 && r > .85) return 'soldado'; return 'errante'; }
  function onda(n, sangue) {
    const d = Ceu.est.dia, ang = Math.random() * TAU, q = Math.min(n, Q.zumbis); for (let i = 0; i < q; i++) fila.push({ tipo: tipo(d), ang: Math.random() < .7 ? ang : ang + Math.PI * acaso(.5, 1.5) }); if (d >= 4) for (let i = 0; i < Math.min(3, Math.floor(d / 4) + (sangue ? 1 : 0)); i++) if (Math.random() < .7) fila.push({ tipo: 'bruto', ang });
    const x = jog.x + Math.sin(ang) * 40, z = jog.z + Math.cos(ang) * 40; Som.toca('grito', { x, z, al: 90, v: .8, r: .8 }); Som.toca('gemido3', { x, z, al: 90, em: .7 }); UI.rumo(ang, 'Vêm vindo do ' + rosa(ang)); EST.conta.ondas++;
  }
  const rosa = a => ['sul', 'sudeste', 'leste', 'nordeste', 'norte', 'noroeste', 'oeste', 'sudoeste'][Math.round((((a % TAU) + TAU) % TAU) / (TAU / 8)) % 8];
  function reforco(z) { if (EST.reforcoT > EST.tempo) return; EST.reforcoT = EST.tempo + 45; const n = 3 + Math.floor(Ceu.est.dia / 2); for (let i = 0; i < Math.min(9, n); i++) fila.push({ tipo: Math.random() < .3 ? 'corredor' : 'errante', ang: Math.atan2(z.x - jog.x, z.z - jog.z) }); UI.aviso('O gritador chamou mais deles.', 'ruim'); }
  function atualiza(dt) {
    const E = Ceu.est, h = E.hora, N = EST.noite; if (h >= 19 && (!N || N.dia !== E.dia)) comeca(); const s = EST.noite && EST.noite.sangue && Ceu.noite() ? 1 : 0; E.sangue = amortece(E.sangue, s, .5, dt); if (E.sangue < .002) E.sangue = 0;
    if (N && N.i < N.h.length && Ceu.noite()) { const agora = h < 12 ? h + 24 : h; if (agora >= N.h[N.i]) { N.i++; onda(tamanho(N.dia) * (.75 + N.i * .12), N.sangue); } }
    filaT -= dt; if (fila.length && filaT <= 0 && Zumbis.vivos < Q.zumbis) { filaT = .16; const f = fila.shift(), p = lugar(jog.carro ? 55 : 42, 60, f.ang); if (p) { const z = Zumbis.cria(f.tipo, p.x, p.z, { horda: true }); const e = Math.max(0, 22 - 3.2 * Ceu.est.dia); z.ux = jog.x + acaso(-e, e); z.uz = jog.z + acaso(-e, e); } }
    if (!Ceu.noite() && fila.length) fila.length = 0;
  }
  function amanheceu() { fila.length = 0; for (const z of Zumbis.lista) z.horda = false; }
  return { atualiza, amanheceu, reforco, onda, tamanho, ondas, rosa, limpa() { fila.length = 0; }, get fila() { return fila.length; } };
})();
