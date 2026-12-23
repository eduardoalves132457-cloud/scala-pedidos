'use strict';
/* O que acontece no mapa sem você pedir: ninhos que não param de soltar zumbi, manadas de passagem e o helicóptero que cai. */
const Eventos = (() => {
  let cena, gNinho, gNinhoM, gHeli, gHelice, gResto, heli = null, voo = null, mandaT = 0; const ninhos = [], LON = 45;
  const agora = () => Ceu.est.dia * 24 + Ceu.est.hora;

  /* ---------- modelos ---------- */
  function desenhaNinho(m, morto) {
    const r = m.r = criaSorteio(77), C = morto ? [0x3a2a26, 0x2e2220, 0x463430] : [0x8a2f34, 0x6e2230, 0xa04a44]; m.bolha(0, .25, 0, 1.75, .75, 1.6, C[1], { seg: 11, an: 5, irr: .16 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * .4, d = .75 + r() * .7; m.bolha(Math.cos(a) * d, .3 + r() * .4, Math.sin(a) * d, .34 + r() * .3, .3 + r() * .4, .34 + r() * .3, C[i % 3], { seg: 7, an: 4, irr: .14 }); }
    if (!morto) m.bolha(0, 1.15, 0, .85, .8, .8, C[2], { seg: 9, an: 5, irr: .12 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, d = 1.5 + r() * .3; m.empurra().mover(Math.cos(a) * d, -.05, Math.sin(a) * d).girarY(-a).girarZ(1.25 + r() * .2); m.loft([{ y: -.2, rx: .16 }, { y: .8, rx: .1 }, { y: 1.6 + r() * .9, rx: .02 }], 5, { cor: C[1] }); m.solta(); }
    if (!morto) { m.extra = 190; for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4, d = .55 + (i % 2) * .5; m.bolha(Math.cos(a) * d, .95 + (i % 3) * .28, Math.sin(a) * d, .17, .2, .17, 0xd8a03a, { seg: 6, an: 4 }); } m.extra = 0; }
    for (let i = 0; i < 5; i++) { const a = r() * TAU, d = 1.7 + r() * .7; m.empurra().mover(Math.cos(a) * d, .02, Math.sin(a) * d).girarY(r() * 6).caixa(0, 0, 0, .05, .05, .34, 0xd8ccb0).solta(); }
  }
  function desenhaHeli(m, q) {
    const V = q ? 0x2c2e26 : 0x55613f, P = 0x1e2022; m.empurra().mover(0, 1.5, 0).girarX(Math.PI / 2); m.loft([{ y: -1.5, rx: .45, rz: .5 }, { y: -.8, rx: .95, rz: .92 }, { y: .7, rx: 1, rz: .98 }, { y: 1.6, rx: .86, rz: .8 }, { y: 2.35, rx: .32, rz: .34, z: .2 }], 10, { cor: V }); m.solta();
    m.caixa(0, 1.5, 1.66, 1.34, .62, .6, 0x16252c, { base: true }); for (const s of [-1, 1]) { m.caixa(s * .97, .92, .15, .08, 1.02, 1.35, 0x101314, { base: true }); m.caixa(s * .88, 0, .2, .1, .1, 3, P, { base: true }); for (const z of [-.6, 1]) m.empurra().mover(s * .88, .08, z).girarZ(s * .28).caixa(0, 0, 0, .06, .7, .06, P, { base: true }).solta(); m.caixa(s * 1.0, 1.1, -.85, .02, .3, .3, 0xe6e0d2, { base: true }); }
    m.empurra().mover(0, 1.75, -1.3).girarX(-Math.PI / 2); m.loft([{ y: 0, rx: .42 }, { y: 3.7, rx: .15 }], 8, { cor: V }); m.solta(); m.caixa(0, 1.65, -4.95, .08, 1.2, .55, V, { base: true }); m.caixa(0, 1.95, -4.6, 1.4, .06, .4, V, { base: true }); m.cilindro(0, 2.4, 0, .17, .12, .42, 8, P);
    if (q) { m.empurra().mover(.2, 2.75, .3).girarY(.5).girarZ(-.35).caixa(1.1, 0, 0, 2.3, .04, .26, P, { base: true }).solta(); m.empurra().mover(2.6, .5, 2.2).girarY(1.9).girarX(.2).caixa(0, 0, 0, .26, .04, 3, P, { base: true }).solta(); for (let i = 0; i < 9; i++) m.empurra().mover(Math.cos(i * 2.3) * (2 + i * .25), .3, Math.sin(i * 2.3) * (2 + i * .25)).girarY(i).girarX(i * .3).caixa(0, 0, 0, .3 + (i % 3) * .15, .04, .24, i % 2 ? V : 0x4a4c44, { base: true }).solta(); }
  }
  function monta(c) {
    cena = c; gNinho = geometriaDe(modela(m => desenhaNinho(m, false))); gNinhoM = geometriaDe(modela(m => desenhaNinho(m, true))); gHeli = geometriaDe(modela(m => desenhaHeli(m, false))); gResto = geometriaDe(modela(m => desenhaHeli(m, true))); gHelice = geometriaDe(modela(m => { m.caixa(0, 0, 0, .28, .03, 8.6, 0x1e2022, { base: true }); m.caixa(0, 0, 0, 8.6, .03, .28, 0x1e2022, { base: true }); }));
    /* oito ninhos espalhados, sempre nos mesmos lugares */
    for (let k = 0; k < 900 && ninhos.length < 9; k++) { const x = acasoDe(k, 71, 3) * 1400 - 700, z = acasoDe(k, 13, 8) * 1400 - 700, e = Mundo.distEstrada(x, z); if (e < 13 || e > 75 || Mundo.profundidade(x, z) > -1.5 || Mundo.predioEm(x, z) || dist(x, z, MAPA.inicio.x, MAPA.inicio.z) < 210 || ninhos.some(n => dist(n.x, n.z, x, z) < 250)) continue; const h = Mundo.altura(x, z); let ma = 0; for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) ma = Math.max(ma, Math.abs(Mundo.altura(x + a, z + b) - h)); if (ma > 1.1) continue; ninhos.push({ id: ninhos.length, x, z, y: h, vida: 0, vidaMax: 760, m: null, col: null, luz: null, t: 0, solta: 2, vivo: false, dor: 0 }); }
  }

  /* ---------- ninhos ---------- */
  function vivo(n) { const d = EST.ev.ninhos[n.id]; return !d || agora() - d > 24 * 6; }
  function mostra(n) { n.vivo = vivo(n); n.vida = n.vidaMax * (1 + Math.min(1.5, (Ceu.est.dia - 1) * .06)); n.cheia = n.vida; n.y = Mundo.altura(n.x, n.z); n.m = new THREE.Mesh(n.vivo ? gNinho : gNinhoM, Mundo.material); n.m.castShadow = n.m.receiveShadow = true; n.m.position.set(n.x, n.y, n.z); n.m.rotation.y = n.id; cena.add(n.m); n.col = Mundo.poeColisor({ x: n.x, z: n.z, r: 1.5, y0: n.y - 1, y1: n.y + 1.5, ninho: n, solto: true }); if (n.vivo) { n.luz = { x: n.x, y: n.y + 1.7, z: n.z, cor: 0xff5a30, forca: .9, raio: 9 }; Efeitos.dinamicas.add(n.luz); } }
  function esconde(n) { if (!n.m) return; cena.remove(n.m); n.m = null; if (n.col) Mundo.tiraColisor(n.col); n.col = null; if (n.luz) Efeitos.dinamicas.delete(n.luz); n.luz = null; }
  function fereNinho(n, v, x, y, z) { if (!n.vivo) return; n.vida -= v; n.dor = 1; Efeitos.sangue(x, y, z, acaso(-.6, .6), acaso(-.6, .6), 7, 1.1, n.y); if (Math.random() < .5) Som.toca('esmaga', { x: n.x, z: n.z, v: .6 }); if (n.vida <= 0) acaba(n); }
  function acaba(n) {
    EST.ev.ninhos[n.id] = +agora().toFixed(1); esconde(n); mostra(n); const y = n.y + 1; for (let i = 0; i < 4; i++) Efeitos.sangue(n.x + acaso(-1, 1), y + acaso(-.3, .6), n.z + acaso(-1, 1), acaso(-1, 1), acaso(-1, 1), 26, 2, n.y); for (let i = 0; i < 14; i++) Fisica.caco(n.x + acaso(-1, 1), y, n.z + acaso(-1, 1), acaso(-5, 5), acaso(3, 8), acaso(-5, 5), i % 2 ? 0x8a2f34 : 0x5e1c24, [acaso(.08, .2), acaso(.06, .14), acaso(.08, .2)], 0); Som.toca('estouro', { x: n.x, z: n.z, r: .7 }); Som.toca('esmaga', { x: n.x, z: n.z }); Efeitos.treme(.7, n.x, n.z);
    /* a área em volta esvazia */
    for (const p of Mundo.pedacos) if (dist(p.cx, p.cz, n.x, n.z) < 150) { EST.povo[p.id] = Math.min(EST.povo[p.id] === undefined ? 1 : EST.povo[p.id], .1); if (p.hab) p.hab.length = Math.min(p.hab.length, 1); }
    const s = sorteiaSaque('armas', 2), t = sorteiaSaque('corpo', 2); let i = 0; for (const L of [s, t]) for (const k in L) if (i++ < 6) Acoes.larga(k, L[k], n.x + acaso(-1.4, 1.4), n.y + .4, n.z + acaso(-1.4, 1.4)); UI.faixa('Ninho destruído', 'A área em volta esvaziou por uns dias.'); Prog.ganha(90); Metas.fez('ninho');
  }
  const TN = () => { const r = Math.random(), d = Ceu.est.dia; return r < .22 ? 'corredor' : r < .4 ? 'rastejante' : r < .47 && d > 2 ? 'saltador' : r < .53 && d > 3 ? 'cuspidor' : 'errante'; };
  function cuidaNinhos(dt) {
    let mosca = 0;
    for (const n of ninhos) {
      const d = dist(n.x, n.z, jog.x, jog.z); if (d > 190) { esconde(n); continue; } if (!n.m) mostra(n); if (!n.vivo) { if (vivo(n)) { esconde(n); mostra(n); } continue; }
      n.t += dt; n.dor = Math.max(0, n.dor - dt * 4); const k = 1 + Math.sin(n.t * 2.3) * .035 + n.dor * .07; n.m.scale.set(1 + (k - 1) * .5, k, 1 + (k - 1) * .5); n.luz.forca = .7 + Math.sin(n.t * 2.3) * .35;
      const f = Acoes.fogoEm(n.x, n.z, 2.1); if (f) { fereNinho(n, dt * 150, n.x + acaso(-1, 1), n.y + acaso(.4, 1.6), n.z + acaso(-1, 1)); if (!n.vivo) continue; if (Math.random() < dt * 20) Efeitos.fogo(n.x + acaso(-1.2, 1.2), n.y + acaso(.4, 1.7), n.z + acaso(-1.2, 1.2), .3, 1); }
      if (d < LON && jog.vivo) { if (!n.avisou) { n.avisou = true; UI.aviso('Tem um ninho aqui perto. Fogo resolve rápido.', 'ruim'); } n.solta -= dt * (d < 22 ? 1.6 : 1); if (n.solta <= 0) { n.solta = acaso(3.4, 5.4); let q = 0; for (const z of Zumbis.lista) if (z.ninho === n && !z.morto) q++; if (q < 5 + Math.min(6, Ceu.est.dia * .6) && Zumbis.vivos < Q.zumbis) { const a = Math.random() * TAU, z = Zumbis.cria(TN(), n.x + Math.sin(a) * 2, n.z + Math.cos(a) * 2, {}); z.ninho = n; z.giro = a; Som.toca('mastiga', { x: n.x, z: n.z, r: .6 }); Efeitos.sangue(z.x, n.y + .6, z.z, 0, 0, 8, 1, n.y); if (d < 26) Zumbis.alerta(z, true); } } if (Math.random() < dt * .4) Som.toca('mastiga', { x: n.x, z: n.z, v: .35, r: .5 }); mosca = Math.max(mosca, .8 * suave(24, 3, d)); }
    }
    Som.laco('moscas', mosca);
  }

  /* ---------- manada ---------- */
  let manada = null;
  function soltaManada() {
    for (let t = 0; t < 40; t++) {
      const a = Math.random() * TAU, lado = umDe([-1, 1]) * acaso(24, 42), x = jog.x + Math.sin(a) * 78 + Math.cos(a) * lado, z = jog.z + Math.cos(a) * 78 - Math.sin(a) * lado; if (Math.abs(x) > 760 || Math.abs(z) > 760 || Mundo.predioEm(x, z) || Mundo.profundidade(x, z) > -1 || Mundo.mata(x, z) > .6) continue; if (Mundo.visao(jog.x, jog.y + 1.6, jog.z, x, Mundo.altura(x, z) + 1.6, z) && t < 25 && Ceu.est.vis > .8) continue;
      const m = manada = { x, z, dx: -Math.sin(a), dz: -Math.cos(a), t: 0, som: 1, n: 0 }, n = Math.min(Q.zumbis * .55, 13 + Math.floor(Math.min(15, Ceu.est.dia * 1.4))) | 0, d = Ceu.est.dia; for (let i = 0; i < n; i++) { const ox = acaso(-9, 9), oz = acaso(-7, 7), px = x + ox, pz = z + oz; if (Mundo.predioEm(px, pz) || Mundo.profundidade(px, pz) > 0) continue; const r = Math.random(), q = Zumbis.cria(r < .1 && d > 1 ? 'corredor' : r < .16 && d > 4 ? 'inchado' : r < .2 && d > 5 ? 'bruto' : 'errante', px, pz, { manada: m }); q.mox = ox; q.moz = oz; q.giro = Math.atan2(m.dx, m.dz); q.nasce = 1; m.n++; } return m.n > 5;
    } return false;
  }
  function cuidaManada(dt) {
    const h = Ceu.est.hora; if (manada) { const m = manada; m.t += dt; m.x += m.dx * dt * .95; m.z += m.dz * dt * .95; const px = m.x + m.dx * 9, pz = m.z + m.dz * 9; if (Mundo.profundidade(px, pz) > -.5 || Mundo.predioEm(px, pz) || Mundo.predioEm(px + m.dz * 5, pz - m.dx * 5)) { const g = dt * .9 * (m.vira || (m.vira = umDe([-1, 1]))), c = Math.cos(g), s = Math.sin(g), a = m.dx * c - m.dz * s; m.dz = m.dx * s + m.dz * c; m.dx = a; } const d = dist(m.x, m.z, jog.x, jog.z); m.som -= dt; if (m.som <= 0) { m.som = acaso(1.2, 2.6); let v = 0; for (const z of Zumbis.lista) if (z.manada === m && !z.morto) v++; if (!v) { manada = null; return; } if (d < 95) Som.toca(umDe(['gemido1', 'gemido2', 'gemido4', 'gemido5']), { x: m.x, z: m.z, al: 80, v: .9 }); } if (!m.avisou && d < 66 && !jog.dentro) { m.avisou = true; UI.rumo(Math.atan2(m.x - jog.x, m.z - jog.z), 'Manada passando a ' + Hordas.rosa(Math.atan2(m.x - jog.x, m.z - jog.z))); UI.aviso('Fique longe ou abaixado e eles seguem viagem.'); } if (m.t > 260 || d > 170) manada = null; return; }
    mandaT -= dt; if (mandaT > 0) return; mandaT = 3; if (EST.ev.manada === undefined) EST.ev.manada = 34; if (h > 8.5 && h < 17 && agora() >= EST.ev.manada && Zumbis.perigo < .1 && !jog.dentro) { if (soltaManada()) EST.ev.manada = agora() + acaso(15, 30); }
  }

  /* ---------- helicóptero ---------- */
  function poeResto(d) { const y = Mundo.altura(d.x, d.z), m = new THREE.Mesh(gResto, Mundo.material); m.castShadow = m.receiveShadow = true; m.position.set(d.x, y - .28, d.z); m.rotation.set(.1, d.g, .3); cena.add(m); const s = Math.sin(d.g), c = Math.cos(d.g); heli = { d, m, y, cols: [[0, 1.1, 2.1], [-3, .5, 1.9]].map(([o, w, l]) => Mundo.poeColisor({ x: d.x + s * o, z: d.z + c * o, hw: w, hd: l, c, s, y0: y - 1, y1: y + (o ? 1.9 : 2.5), metal: true, solto: true })), luz: null }; }
  function tiraResto() { if (!heli) return; cena.remove(heli.m); for (const c of heli.cols) Mundo.tiraColisor(c); if (heli.luz) Efeitos.dinamicas.delete(heli.luz); heli = null; }
  function chamaHeli() {
    let p = null; for (let t = 0; t < 80 && !p; t++) { const a = Math.random() * TAU, r = acaso(110, 210), x = jog.x + Math.sin(a) * r, z = jog.z + Math.cos(a) * r; if (Math.abs(x) > 730 || Math.abs(z) > 730 || Mundo.profundidade(x, z) > -1.5 || Mundo.predioEm(x, z) || Mundo.distEstrada(x, z) < 6 || Mundo.distEstrada(x, z) > 60 || Mundo.mata(x, z) > .5) continue; const h = Mundo.altura(x, z); if (Math.abs(Mundo.altura(x + 4, z) - h) > 1.3 || Math.abs(Mundo.altura(x, z + 4) - h) > 1.3 || Mundo.predioEm(x + 7, z) || Mundo.predioEm(x - 7, z) || Mundo.predioEm(x, z + 7) || Mundo.predioEm(x, z - 7)) continue; p = [x, z]; } if (!p) return false;
    tiraResto(); const a = Math.atan2(p[0] - jog.x, p[1] - jog.z), ax = jog.x - Math.sin(a) * 190, az = jog.z - Math.cos(a) * 190, g = new THREE.Group(), c = new THREE.Mesh(gHeli, Mundo.material), h = new THREE.Mesh(gHelice, Mundo.material); c.castShadow = true; h.position.y = 2.84; g.add(c, h); cena.add(g); voo = { g, h, t: 0, dur: 9.5, x0: ax, z0: az, x1: p[0], z1: p[1], giro: a, y0: Math.max(Mundo.altura(jog.x, jog.z), Mundo.altura(p[0], p[1])) + 40 }; Som.toca('helicoptero', { v: 1 }); UI.faixa('Helicóptero em pane', 'Veja onde ele cai. Vem coisa do exército dentro.'); return true;
  }
  function cuidaHeli(dt) {
    if (voo) {
      const v = voo; v.t += dt; const u = Math.min(1, v.t / v.dur), y1 = Mundo.altura(v.x1, v.z1), q = suave(.5, 1, u), x = mistura(v.x0, v.x1, u), z = mistura(v.z0, v.z1, u), y = mistura(v.y0, y1 + 1, q * q); v.g.position.set(x, y, z); v.g.rotation.set(.16 + q * .3, v.giro + q * q * 9, Math.sin(v.t * 3) * .12 * (1 + q * 2)); v.h.rotation.y += dt * 26; if (Math.random() < dt * 40) Efeitos.fumaca(x, y + 1.6, z, 1.2, 0x2a2a2a, 3); if (u > .3 && Math.random() < dt * 20) Efeitos.fogo(x, y + 2, z, .5, 1.2);
      if (u >= 1) { cena.remove(v.g); voo = null; const d = EST.ev.heli = { x: +v.x1.toFixed(1), z: +v.z1.toFixed(1), g: +(v.giro + 9).toFixed(2), h: +agora().toFixed(1), n: 4 + Math.min(6, Math.floor(Ceu.est.dia * .7)) }; Efeitos.explosao(d.x, y1 + 1, d.z); Efeitos.explosao(d.x + 2, y1 + 2, d.z - 1); Efeitos.pulso(d.x, y1 + 3, d.z, 0xffa040, 7, 60, .5); Som.toca('explode', { x: d.x, z: d.z, al: 400, v: 1 }); Efeitos.treme(.5, d.x, d.z); poeResto(d); Acoes.poeFogo(d.x + Math.sin(d.g) * 3, y1, d.z + Math.cos(d.g) * 3, 2.2, 26); Zumbis.barulho(d.x, d.z, 110); UI.aviso('Caiu a ' + Hordas.rosa(Math.atan2(d.x - jog.x, d.z - jog.z)) + '. Siga a fumaça preta.'); } return;
    }
    const E = EST.ev; if (E.prox === undefined) E.prox = 24 * 2 + 14; if (agora() >= E.prox && Ceu.est.hora > 8 && Ceu.est.hora < 17 && !jog.dentro && Zumbis.perigo < .2) E.prox = chamaHeli() ? agora() + 24 * 3 + acaso(-6, 10) : agora() + .5;
    if (heli) { const d = heli.d, l = dist(d.x, d.z, jog.x, jog.z), idade = agora() - d.h; if (idade < 40 && l < 340 && Math.random() < dt * 11) Efeitos.fumaca(d.x, heli.y + 2.4, d.z, 1.9, 0x26262a, 5.5); if (idade < 20 && l < 90 && Math.random() < dt * 9) Efeitos.fogo(d.x + acaso(-.8, .8), heli.y + 1.6, d.z + acaso(-.8, .8), .35, 1.1); if (d.n && l < 80) { for (let i = 0; i < d.n; i++) { const a = Math.random() * TAU, r = acaso(4, 13), x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r; if (Mundo.predioEm(x, z) || Mundo.profundidade(x, z) > 0) continue; Zumbis.cria(Math.random() < .7 ? 'soldado' : 'errante', x, z, {}).nasce = 1; } d.n = 0; } if (idade > 24 * 5 && l > 160) { tiraResto(); EST.ev.heli = null; } }
  }

  /* ---------- ligações ---------- */
  function acoes(poe) { if (!heli || heli.d.vazio) return; const d = heli.d, x = d.x + Math.cos(d.g) * 1.3, z = d.z - Math.sin(d.g) * 1.3, x2 = d.x - Math.cos(d.g) * 1.3, z2 = d.z + Math.sin(d.g) * 1.3, p = dist(x, z, jog.x, jog.z) < dist(x2, z2, jog.x, jog.z); poe(p ? x : x2, heli.y + 1.1, p ? z : z2, 2.3, { txt: 'Vasculhar o helicóptero', t: 3, vasc: true, k: 'heli', faz: () => { if (!d.resto) { const L = sorteiaSaque('militar', 3), M = sorteiaSaque('caixa', 3); for (const k in M) L[k] = (L[k] || 0) + M[k]; if (!L.submetralhadora && !L.fuzil && !L.rifle) L[umDe(['submetralhadora', 'fuzil'])] = 1; d.resto = L; Prog.ganha(50); Metas.fez('heli'); } const r = Acoes.pegaTudo(d.resto, 'no helicóptero'); if (r) d.resto = r; else d.vazio = true; } }); }
  function explosao(x, y, z, r, v) { for (const n of ninhos) if (n.vivo && n.m) { const d = dist(n.x, n.z, x, z); if (d < r + 1.4) fereNinho(n, v * 1.9 * (1 - Math.max(0, d - 1.4) / r * .7), n.x, n.y + 1, n.z); } }
  function pontos() { const L = []; for (const n of ninhos) if (vivo(n) && EST.visto[Math.floor((n.x + 800) / 32) + Math.floor((n.z + 800) / 32) * 50]) L.push([n.x, n.z, '#c05a8a', 6]); if (EST.ev.heli && !EST.ev.heli.vazio) L.push([EST.ev.heli.x, EST.ev.heli.z, '#e8d060', 7]); return L; }
  function inicia() { if (!EST.ev) EST.ev = { ninhos: {} }; if (!EST.ev.ninhos) EST.ev.ninhos = {}; mandaT = 5; if (EST.ev.heli) poeResto(EST.ev.heli); }
  function atualiza(dt) { cuidaNinhos(dt); cuidaManada(dt); cuidaHeli(dt); }
  function limpa() { for (const n of ninhos) { esconde(n); n.avisou = false; } tiraResto(); if (voo) { cena.remove(voo.g); voo = null; } manada = null; }
  return { monta, inicia, atualiza, acoes, explosao, fere: fereNinho, pontos, limpa, ninhos, chamaHeli, soltaManada, get manada() { return manada; }, get heli() { return heli; } };
})();
