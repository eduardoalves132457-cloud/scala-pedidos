'use strict';
/* Os bairros que vieram depois: a avenida dos prédios, o conjunto habitacional, as ruas de casas em volta da
   cidade velha, os povoados das estradas e as casas soltas no campo.
   Roda no fim de MAPA.povoa, com as ferramentas dele. Assim nada do mapa antigo muda de lugar nem de número,
   e as partidas salvas continuam valendo. */

function bairrosNovos(H) {
  const { W, r, poe, placa, predio, T, cid, muroC, cerca, sucata, vaga, luz, arvore, cx, corpo, sacos, fio, poste, noLado, pertoDe, local, quadraBase, casaLote, fundos, rural, horta, poco } = H;
  const PI = Math.PI, g0 = MAPA.cidade.giro, { vias, lugares, vagas } = MAPA, hc = lugares[0].h, velhos = W.pedacos.flatMap(p => p.predios);
  const uv = (x, z) => { const K = Math.cos(g0), S = Math.sin(g0), a = x - MAPA.cidade.x, b = z - MAPA.cidade.z; return [a * K - b * S, a * S + b * K]; };

  /* ---------- ruas e chão ---------- */
  const trechos = [], rua = (u0, v0, u1, v1, sobe) => { trechos.push([u0, v0, u1, v1]); return { t: 'rua', w: 8, p: [cid(u0, v0), cid(u1, v1)], sobe }; }, ruas = [];
  for (const u of [-140, -84, -28, 84, 140]) ruas.push(rua(u, 108, u, u < -28 ? 172 : 228, .012));
  ruas.push(rua(196, -172, 196, 228, .012)); for (const u of [-140, -84, -28]) ruas.push(rua(u, -228, u, -108, .012)); for (const u of [84, 140]) ruas.push(rua(u, -172, u, -108, .012));
  for (const v of [-112, -56, 0, 56, 112]) ruas.push(rua(136, v, 200, v, .018));
  ruas.push(rua(-144, 168, 200, 168, 0), rua(-32, 224, 200, 224, 0), rua(-144, -168, 200, -168, 0), rua(-144, -224, -24, -224, 0));
  const chao = (u0, v0, u1, v1) => { const [x, z] = cid((u0 + u1) / 2, (v0 + v1) / 2); return { x, z, w: u1 - u0, d: v1 - v0, giro: g0, h: hc, e: 58 }; };
  const quadras = [chao(-146, 100, 204, 174), chao(-34, 170, 204, 230), chao(136, -174, 204, 174), chao(-146, -230, -22, -100), chao(-34, -174, 204, -100)];
  /* povoados: nome, estrada, ponto da estrada, meio comprimento, quantos andares o mais alto pode ter */
  const POVOADOS = [['Vila São João', 0, 104, 66, 4], ['Vila Esperança', 0, 284, 66, 4], ['Vila do Trevo', 0, 324, 46, 2], ['Vila da Serraria', 0, 77, 44, 1], ['Arraial do Sul', 9, 47, 44, 1], ['Colônia da Usina', 2, 143, 40, 1], ['Pouso Alegre', 11, 50, 44, 1]];
  for (const [, vi, k, m] of POVOADOS) { const s = vias[vi].s[k]; quadras.push({ x: s[0], z: s[1], w: 56, d: m * 2, giro: Math.atan2(s[2], s[3]), e: 46 }); }
  W.amplia(ruas, quadras);
  const lugar = (nome, u, v, r0, pop, nivel = 1) => { const [x, z] = cid(u, v); lugares.push({ nome, x, z, r0, r1: r0 + 30, pop, nivel }); };
  lugar('Avenida dos Prédios', 28, 172, 62, 12, 2); lugares[lugares.length - 1].cheia = true;   // enche aos poucos: no dia 1 ainda dá para passar lugar('Conjunto Boa Esperança', 168, 168, 54, 6.6); lugar('Vila Operária', -86, 142, 50, 5); lugar('Jardim Leste', 168, -30, 80, 5.2); lugar('Morada do Sol', -84, -170, 74, 5); lugar('Alto da Boa Vista', 56, -146, 58, 5.2);
  for (const [nome, vi, k, m] of POVOADOS) { const s = vias[vi].s[k]; lugares.push({ nome, x: s[0], z: s[1], r0: m + 4, r1: m + 30, pop: vi ? 3.2 : 4.2, nivel: 1 }); }

  /* ---------- peças ---------- */
  const TONS = [0xe6ded0, 0xd8cdb8, 0xc9b79c, 0xb9c4c6, 0xd9b79a, 0xc4cbb4, 0xdcd6cc, 0xb8a8a0, 0xcfc4d0], MORADIA = ['quarto', 'quarto', 'cozinha', 'sala', 'deposito', 'banheiro'];
  const alto = (u, v, a, w, d, andares, o) => { const p = T(u, v, a); return predio(Object.assign({ x: p.x, z: p.z, giro: p.giro, w, d, h: 3.5, telhado: 'laje', platibanda: 1.15, andares, fachada: 'varanda', fora: r.um(TONS), nivel: andares > 6 ? 2 : 1 }, o)); };
  const moradia = (u, v, a, w, d, andares, o) => alto(u, v, a, w, d, andares, Object.assign({ planta0: 'corredor', h: 3.2, salas: MORADIA, nome: 'Prédio' }, o));
  const comercial = (u, v, a, w, d, andares, txt, ramo, o) => alto(u, v, a, w, d, andares, Object.assign({ planta0: 'comercio', ramo, placa: Placas.acha(txt) }, o));
  const TIJOLO = { fachada: 'tijolo', fora: 0xb8643e, barra: 0x9a958c };
  const quadra = (i, j, fn, chao = true) => { const [u, v] = quadraBase(i, j); if (chao) patio(u, v); fn((a, b, g = 0) => T(u + a, v + b, g), u, v); };
  /* chão de cimento entre os prédios: placas de tom diferente, e o mato só cresce fora dele */
  const patio = (u, v, w = 44, d = 44, cor = 0x8f8b82) => { const p = T(u, v); poe({ x: p.x, z: p.z, giro: p.giro, cw: w, cd: d, cy: -.4, ch: .1, piso: true, longe: true, faz(M) { M.extra = 3; const n = Math.max(1, Math.round(w / 5.5)), m = Math.max(1, Math.round(d / 5.5)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = -w / 2 + (i + .5) * w / n, z = -d / 2 + (j + .5) * d / m; M.caixa(x, -.08, z, w / n - .03, .18, d / m - .03, corClara(cor, .92 + acasoDe(i, j, w + u) * .14), { sem: 'FTDE', ao: 1 }); } M.extra = 0; } }); };
  const casasCheias = (i, j, ns, sobrados) => {
    const [u, v] = quadraBase(i, j), c = r.um(CASA.fora);
    ns.forEach((n, q) => {
      const sg = q ? 1 : -1, Lg = 44 / n; for (let k = 0; k < n; k++) casaLote(u - 22 + (k + .5) * Lg, v, sg, Lg, r.chance(sobrados) ? { andares: 1, fachada: 'casa', telhado: r.um(['duas', 'quatro', 'laje']) } : r.chance(.16) ? { fora: 0xb8643e, barra: 0x9a5a3a } : {});
      for (let k = 0; k <= n; k++) { const x = u - 22 + k * Lg + (k === 0 ? .1 : k === n ? -.1 : 0), a = r.chance(.5) ? r.entre(4, 16) : 99; muroC(x, v + sg * 21.8, x, v + sg * Math.min(21.8, a + 1), 1.9, c); if (a < 90) muroC(x, v + sg * (a - .8), x, v, 1.9, c); }
    });
    let x = u - 21.9; while (x < u + 21.8) { const L2 = Math.min(r.entre(6, 13), u + 21.9 - x); muroC(x, v, x + L2, v, 1.9, c); x += L2 + (r.chance(.6) ? 1.6 : 0); }
  };
  const lojasAltas = (u, v, sg, nomes, andares) => { const Lg = 44 / nomes.length; nomes.forEach(([txt, ramo], k) => { const d = r.entre(11, 14), n = r.um(andares), p = T(u - 22 + (k + .5) * Lg, v + sg * (21.9 - d / 2), sg > 0 ? 0 : PI); predio(Object.assign({ planta0: 'comercio', ramo, x: p.x, z: p.z, giro: p.giro, w: Lg - .35, d, h: r.entre(3.2, 3.6), telhado: 'laje', platibanda: r.entre(1, 1.4), placa: Placas.acha(txt), andares: n || undefined, fachada: r.um(['comum', 'comum', 'varanda', 'fita']) }, r.chance(.2) ? TIJOLO : {})); }); };
  const tralha = (q, n = 5) => { for (let i = 0; i < n; i++) { const p = q(), t = r(), o = t < .3 ? sacos(p.x, p.z) : t < .42 ? poe({ md: MODELOS.cacamba, x: p.x, z: p.z, giro: r() * 3, cw: 2.8, cd: 1.5, ch: 1.25, solto: true, saque: 'lixo', nome: 'Caçamba' }) : t < .6 ? cx(p.x, p.z, r() * TAU, 'caixas', 'deposito', 'Caixas') : t < .8 ? corpo(p.x, p.z) : arvore(p.x, p.z, r.um(MODELOS.arvores), .8); o.y = .1; } };

  /* ---------- avenida dos prédios: torres dos dois lados ---------- */
  quadra(2, 4, (q, u, v) => { comercial(u + 10.5, v - 11.6, PI / 2, 18, 15, 10, 'FARMÁCIA POPULAR', 'farmacia'); moradia(u + 10.5, v + 11.6, PI / 2, 18, 15, 8, { placa: Placas.acha('EDIFÍCIO AURORA') }); moradia(u - 13.4, v - 11.6, -PI / 2, 18, 14, 7, { fachada: 'comum' }); comercial(u - 13.4, v + 11.6, -PI / 2, 18, 14, 5, 'ACADEMIA', 'oficina', { fachada: 'fita' }); tralha(() => q(r.entre(-4.6, 1.6), r.entre(-19, 19)), 6); });
  quadra(3, 4, (q, u, v) => { moradia(u - 10.5, v - 11.6, -PI / 2, 18, 15, 9, { placa: Placas.acha('HOTEL AVENIDA'), nome: 'Hotel Avenida', fora: 0xd9b79a, barra: 0x7a2430, salas: ['quarto', 'quarto', 'quarto', 'cozinha', 'deposito'] }); comercial(u - 10.5, v + 11.6, -PI / 2, 18, 15, 12, 'BANCO DO VALE', 'loterica', { fachada: 'fita', fora: 0xb9c4c6, barra: 0x2a4a7a }); comercial(u + 13.4, v - 11.6, PI / 2, 18, 14, 4, 'RESTAURANTE', 'bar', TIJOLO); moradia(u + 13.4, v + 11.6, PI / 2, 18, 14, 7, { fachada: 'obra', fora: CIMENTO, barra: CIMENTO, nome: 'Obra parada', salas: ['deposito', 'deposito', 'cozinha'] }); tralha(() => q(r.entre(-1.6, 4.6), r.entre(-19, 19)), 6); });
  quadra(2, 5, (q, u, v) => { moradia(u + 10.5, v - 11.6, PI / 2, 18, 15, 11, { placa: Placas.acha('EDIFÍCIO SÃO JORGE'), fora: 0xc9b79c }); comercial(u + 10.5, v + 11.6, PI / 2, 18, 15, 9, 'CELULARES', 'loterica', { fachada: 'fita', fora: 0xdcd6cc }); comercial(u - 13.4, v - 11.6, -PI / 2, 18, 14, 6, 'PET SHOP', 'agro', { fachada: 'comum' }); moradia(u - 13.4, v + 11.6, -PI / 2, 18, 14, 5, TIJOLO); tralha(() => q(r.entre(-4.6, 1.6), r.entre(-19, 19)), 6); });
  quadra(3, 5, (q, u, v) => { moradia(u - 10.5, v - 11.6, -PI / 2, 18, 15, 10, { fora: 0xc4cbb4 }); comercial(u - 10.5, v + 11.6, -PI / 2, 18, 15, 8, 'LANCHONETE', 'bar', { fachada: 'varanda' }); moradia(u + 13.4, v - 11.6, PI / 2, 18, 14, 6, { fachada: 'comum' }); comercial(u + 13.4, v + 11.6, PI / 2, 18, 14, 7, 'MODAS CIDA', 'roupas', { fachada: 'varanda' }); tralha(() => q(r.entre(-1.6, 4.6), r.entre(-19, 19)), 6); });

  /* ---------- comércio com sobreloja e supermercado ---------- */
  quadra(4, 4, (q, u, v) => { lojasAltas(u, v, -1, [['SORVETERIA', 'padaria'], ['MÓVEIS SILVA', 'roupas'], ['CELULARES', 'loterica'], ['CLÍNICA', 'farmacia']], [1, 2, 3, 3]); lojasAltas(u, v, 1, [['RESTAURANTE', 'bar'], ['PET SHOP', 'agro'], ['BARBEARIA', 'barbearia'], ['PADARIA AURORA', 'padaria']], [1, 2, 2, 4]); fundos(u, v); }, false);
  quadra(4, 5, (q, u, v) => {
    const p = q(-7, -9.5); predio({ planta0: 'comercio', ramo: 'mercado', x: p.x, z: p.z, giro: p.giro, w: 29, d: 22, h: 4.4, telhado: 'laje', platibanda: 1.6, placa: Placas.acha('SUPERMERCADO'), fora: 0xf0e8d4, barra: 0xc8402c, nivel: 2, nome: 'Supermercado' }); moradia(u + 15, v - 9.6, PI / 2, 21, 12, 5, { fachada: 'comum' });
    const c = q(0, 11.6); poe({ x: c.x, z: c.z, giro: c.giro, cw: 43.8, cd: 20.6, cy: -.4, ch: .04, piso: true, longe: true, faz(M) { M.caixa(0, -.1, 0, 43.8, .14, 20.6, 0x6a686a, { ao: 1 }); for (let i = -7; i < 8; i++) M.caixa(i * 2.8, .04, 6, .1, .012, 5, 0xd8d2c2, { sem: 'FTDE' }); } }); for (let i = -7; i < 7; i++) if (r.chance(.45)) { const k = q((i + .5) * 2.8, 17.4 - 1.4, (r.chance(.5) ? PI : 0) + r.entre(-.06, .06)); sucata(k.x, k.z, k.giro); } for (let i = 0; i < 5; i++) { const k = q(r.entre(-19, 19), r.entre(4, 11)); corpo(k.x, k.z); }
  }, false);

  /* ---------- conjunto habitacional ---------- */
  const conjunto = (i, j, letras) => quadra(i, j, (q, u, v) => {
    patio(u, v, 3.2, 44); for (const s of [-1, 1]) for (const b of [-7.7, 7.7]) patio(u + s * 11.8, v + b, 20.4, 3);
    const cor = r.um([0x2f5a80, 0xa83a28, 0x3f7a4a, 0x8a5a2a]); let n = 0;
    for (const b of [-15.4, 0, 15.4]) for (const a of [-11.4, 11.4]) { const k = moradia(u + a, v + b, b > 0 ? 0 : PI, 19.6, 9.6, r.um([3, 4, 4]), { fachada: 'popular', h: 3, fora: r.um([0xe8e0cc, 0xdcd0b4, 0xe2d8d0]), barra: cor, nome: 'Bloco ' + letras[n % letras.length] }), m = local(k.x, k.z, k.giro)(0, k.d / 2 + .12); placa(m.x, m.z, 2.72, k.giro, 2.2, 'BLOCO ' + letras[n++ % letras.length], .42); }
    for (let t = 0; t < 4; t++) { const k = q(r.um([-1, 1]) * r.entre(3, 19), r.um([-7.7, 7.7])), t0 = r(); if (t0 < .4) sucata(k.x, k.z, k.giro + PI / 2 + r.entre(-.1, .1)); else if (t0 < .7) arvore(k.x, k.z, r.um(MODELOS.arvores), .7); else sacos(k.x, k.z).y = .1; }
  }, false);
  conjunto(5, 4, 'AB'); conjunto(5, 5, 'CD'); { const p = T(143.4, 168 - 5.6, PI / 2); for (const d of [-1.6, 1.6]) { const k = T(143.4, 168 - 5.6 + d); poe({ md: MODELOS.placaRua, x: k.x, z: k.z, giro: p.giro, cr: .08, ch: 2.8 }); } for (const s of [0, PI]) placa(p.x + Math.sin(p.giro + s) * .06, p.z + Math.cos(p.giro + s) * .06, 2.5, p.giro + s, 4.4, 'CONJUNTO BOA ESPERANÇA', .85); }

  /* ---------- leste ---------- */
  casasCheias(5, -1, [4, 3], .4);
  quadra(5, 0, (q, u, v) => { moradia(u - 12.4, v - 13, -PI / 2, 17, 13, 5, { fachada: 'varanda' }); comercial(u + 12.4, v - 13, PI / 2, 17, 13, 4, 'ELETRÔNICA', 'loterica', { placa: Placas.acha('CELULARES'), fachada: 'comum' }); comercial(u - 12.4, v + 13, 0, 17, 13, 3, 'ARMAZÉM', 'mercado', TIJOLO); moradia(u + 12.4, v + 13, 0, 17, 13, 6, { fachada: 'varanda' }); tralha(() => q(r.entre(-19, 19), r.entre(-2.6, 3.4)), 6); });
  quadra(5, 1, (q, u, v) => { lojasAltas(u, v, -1, [['ARMAZÉM', 'mercado'], ['BORRACHARIA', 'oficina'], ['LANCHONETE', 'bar']], [0, 1, 2]); lojasAltas(u, v, 1, [['FERRAGENS', 'ferragens'], ['SORVETERIA', 'padaria'], ['MODAS CIDA', 'roupas'], ['CLÍNICA', 'farmacia']], [1, 1, 2, 3]); fundos(u, v); }, false);
  casasCheias(5, 2, [4, 4], .35);
  quadra(5, 3, (q, u, v) => { for (const [a, b, n, o] of [[-11.4, -14, 4, {}], [11.4, -14, 3, TIJOLO], [-11.4, 14, 3, { fachada: 'varanda' }], [11.4, 14, 5, { fachada: 'comum' }]]) moradia(u + a, v + b, b > 0 ? 0 : PI, 19, 12, n, Object.assign({ fachada: 'popular' }, o)); tralha(() => q(r.entre(-19, 19), r.entre(-5, 5)), 8); });

  /* ---------- sul e oeste: casas ---------- */
  casasCheias(0, 4, [4, 4], .3); casasCheias(1, 4, [4, 4], .3);

  /* ---------- norte ---------- */
  casasCheias(0, -1, [4, 4], .3); casasCheias(1, -1, [4, 4], .75);
  quadra(2, -1, (q, u, v) => { moradia(u - 12, v - 12, PI, 18, 14, 7, {}); moradia(u + 11, v - 12, PI, 18, 14, 9, { fachada: 'comum' }); comercial(u - 12, v + 12, 0, 18, 14, 4, 'RESTAURANTE', 'bar', { fachada: 'fita' }); comercial(u + 11, v + 12, 0, 18, 14, 6, 'MERCADO BOM DIA', 'mercado', { fachada: 'varanda' }); tralha(() => q(r.entre(-19, 19), r.entre(-3, 3)), 6); });
  quadra(4, -1, (q, u, v) => { comercial(u - 12, v + 12.6, 0, 19, 15, 5, 'CLÍNICA', 'farmacia', { fachada: 'fita', fora: 0xf0f0e8, barra: 0x2f8a7a, nivel: 2 }); moradia(u + 11, v + 13, 0, 19, 13, 8, {}); moradia(u - 12, v - 13, PI, 19, 13, 4, TIJOLO); moradia(u + 11, v - 13, PI, 19, 13, 6, { fachada: 'comum' }); tralha(() => q(r.entre(-19, 19), r.entre(-4, 3)), 6); });
  for (let i = 0; i < 3; i++) casasCheias(i, -2, [r.inteiro(3, 4), 4], .25);
  { const p = T(72, -121.5); predio({ planta0: 'comercio', ramo: 'oficina', x: p.x, z: p.z, giro: p.giro, w: 13, d: 10, h: 3.6, telhado: 'laje', platibanda: 1.1, placa: Placas.acha('BORRACHARIA'), semFundo: true }); for (const [a, b] of [[62, -117], [80, -128], [78, -140], [66, -132]]) { const k = T(a, b); if (b === -117 || b === -140) poe({ md: MODELOS.pneus, x: k.x, z: k.z, cr: .4, ch: .6, solto: true }); else sucata(k.x, k.z, r() * TAU); } for (const [a, b] of [[36, -152], [40, -160], [80, -154], [77, -161]]) { const k = T(a, b); arvore(k.x, k.z, r.um([MODELOS.mangueira, MODELOS.ipes[0], ...MODELOS.arvores]), 1); } }

  /* ---------- a cidade velha também subiu: sobrelojas, sobrados, hospital de quatro andares ---------- */
  for (const b of velhos) {
    const [u, v] = uv(b.x, b.z); if (Math.abs(u) > 142 || Math.abs(v) > 114 || b.telhado !== 'laje' || b.w * b.d > 640) continue; const t = acasoDe(b.sem, 91), f = acasoDe(b.sem, 92);
    if (b.nome === 'Hospital') Object.assign(b, { andares: 3, fachada: 'fita' }); else if (b.nome === 'Delegacia') Object.assign(b, { andares: 1, fachada: 'comum' }); else if (b.planta0 === 'comercio') { const n = [0, 1, 1, 2, 2, 3, 3, 4, 5][Math.floor(t * 9)]; if (n) Object.assign(b, { andares: n, fachada: f < .4 ? 'comum' : f < .65 ? 'varanda' : f < .85 ? 'fita' : 'tijolo' }, f < .85 ? {} : { fora: 0xb8643e }); } else if (b.planta0 === 'casa' && t < .6) Object.assign(b, { andares: 1, fachada: 'casa' });
  }

  /* ---------- postes, carros largados e sujeira das ruas novas ---------- */
  const emBloco = t => { const q = ((t + 140) % 56 + 56) % 56; return Math.abs(q - 28) < 18; }, corredorAv = (u, v) => Math.abs(u - 28) < 9 && v > 96;
  for (const [u0, v0, u1, v1] of trechos) {
    if (v0 === v1) { let a = null; for (let u = u0 + 10; u < u1 - 4; u += 28) { if (corredorAv(u, v0)) { a = null; continue; } const lado = v0 === 224 || v0 === -224 ? Math.sign(-v0) : 1, p = T(u, v0 + lado * 5.1), q = poste(p.x, p.z, p.giro + PI / 2, { luz: r.chance(.4), gl: p.giro + (lado > 0 ? PI : 0), trafo: r.chance(.2) }); if (a) fio(a, q); a = q; } }
    else for (let v = Math.ceil((Math.min(v0, v1) + 112) / 56) * 56 - 84; v < Math.max(v0, v1); v += 56) if (v > Math.min(v0, v1) + 8 && r.chance(.75)) { const p = T(u0 + 5.1, v); poste(p.x, p.z, p.giro, { luz: r.chance(.35), gl: p.giro - PI / 2 }); }
  }
  const total = trechos.reduce((s, t) => s + Math.abs(t[2] - t[0]) + Math.abs(t[3] - t[1]), 0), naRua = () => { let m = r() * total; for (const t of trechos) { const L = Math.abs(t[2] - t[0]) + Math.abs(t[3] - t[1]); if (m < L) return [t, m]; m -= L; } return [trechos[0], 1]; };
  for (let i = 0; i < 64; i++) { const [t, m] = naRua(), h = t[1] === t[3], s = r.um([-1, 1]), solto = r.chance(.3), l = solto ? r.entre(-1.6, 1.6) : s * 2.9, u = h ? t[0] + m : t[0] + l, v = h ? t[1] + l : t[1] + m; if (!emBloco(h ? u : v + 28) || corredorAv(u, v)) continue; const q = T(u, v, (h ? PI / 2 : 0) + (r.chance(.5) ? PI : 0) + (solto ? r.entre(-.9, .9) : r.entre(-.05, .05))); sucata(q.x, q.z, q.giro, r.chance(.05) ? 'viatura' : r.chance(.05) ? 'onibus' : undefined); if (r.chance(.4)) { const k = T(u + r.entre(-3, 3), v + r.entre(-3, 3)); corpo(k.x, k.z); } }
  for (let i = 0; i < 80; i++) { const [t, m] = naRua(), h = t[1] === t[3], l = r.um([-1, 1]) * r.entre(1, 5.4), q = h ? T(t[0] + m, t[1] + l) : T(t[0] + l, t[1] + m); poe({ md: MODELOS.papeis, x: q.x, z: q.z, giro: r() * TAU, y: Math.abs(l) > 4 ? .125 : .08 }); }
  for (let i = 0; i < 30; i++) { const [t, m] = naRua(), h = t[1] === t[3], l = r.um([-1, 1]) * 5.3, u = h ? t[0] + m : t[0] + l, v = h ? t[1] + l : t[1] + m; if (!emBloco(h ? u : v + 28) || corredorAv(u, v)) continue; const q = T(u, v); if (r.chance(.5)) poe({ md: MODELOS.lixeira, x: q.x, z: q.z, y: .12, cr: .3, ch: 1, solto: true, saque: 'lixo', nome: 'Lixeira', sy: .8, prof: .3 }); else sacos(q.x, q.z).y = .12; }
  /* a avenida ficou entupida */
  for (const [u, v, g, tipo] of [[29.6, 124, .12, 'onibus'], [26.2, 160, PI + .3, 'carro'], [30.4, 190, -.4, 'kombi'], [25.8, 204, .1, 'fusca'], [30.2, 214, PI, 'caminhao']]) { const q = T(u, v, g); sucata(q.x, q.z, q.giro, tipo); } for (let i = 0; i < 12; i++) { const q = T(28 + r.entre(-6, 6), r.entre(114, 226)); corpo(q.x, q.z); }
  for (const [u, v, g] of [[22.9, 146, -PI / 2], [33.1, 200, PI / 2], [100, 162.6, PI], [150, 5.4, PI], [-60, 162.6, PI]]) { const q = T(u, v, g); poe({ md: MODELOS.orelhao, x: q.x, z: q.z, giro: q.giro, y: .12, cr: .4, ch: 2.1, nome: 'Orelhão' }); }

  /* ---------- cabe um prédio aqui? olha prédios, objetos com corpo, rua, água, carros e ninhos ---------- */
  const cabe = (x, z, giro, w, d, m = 1.6, rua = 1.5) => {
    if (Math.abs(x) > 730 || Math.abs(z) > 730) return false; const c = Math.cos(giro), s = Math.sin(giro), dentro = (px, pz, f) => { const dx = px - x, dz = pz - z; return Math.abs(dx * c - dz * s) < w / 2 + f && Math.abs(dx * s + dz * c) < d / 2 + f; };
    for (let a = -1; a <= 1; a += .5) for (let b = -1; b <= 1; b += .5) { const px = x + a * w / 2 * c + b * d / 2 * s, pz = z - a * w / 2 * s + b * d / 2 * c; if (W.distEstrada(px, pz) < rua || W.profundidade(px, pz) > -1.2 || W.predioNo(px, pz, m)) return false; }
    for (const p of W.pedacos) { if (Math.abs(p.cx - x) > 62 || Math.abs(p.cz - z) > 62) continue; for (const b of p.predios) if (dentro(b.x, b.z, m)) return false; for (const o of p.objetos) if (o.cr || o.cw) { const k = Math.cos(o.giro), q = Math.sin(o.giro), n = o.cr ? 0 : Math.ceil(o.cw / 3); for (let i = 0; i <= n; i++) { const t = n ? (i / n - .5) * o.cw : 0; if (dentro(o.x + k * t, o.z - q * t, m + (o.cr || 0) * .6)) return false; } } }
    return !vagas.some(q => dentro(q.x, q.z, 3)) && !MAPA.ninhos.some(q => dentro(q[0], q[1], 8));
  };

  /* ---------- povoados ---------- */
  const COMERCIO = [['MERCADO BOM DIA', 'mercado'], ['BORRACHARIA', 'oficina'], ['LANCHONETE', 'bar'], ['FARMÁCIA POPULAR', 'farmacia'], ['AGROPECUÁRIA', 'agro'], ['PADARIA AURORA', 'padaria'], ['ARMAZÉM', 'mercado'], ['FERRAGENS', 'ferragens'], ['POUSADA', 0], ['BAR DO TONHO', 'bar']]; let nc = 0;
  for (const [, vi, kc, m, teto] of POVOADOS) {
    const v = vias[vi], meia = v.w / 2, passos = Math.floor(m / 6.3); let n = 0;
    for (let i = -passos; i <= passos; i++) for (const s of [-1, 1]) {
      const k = kc + Math.round(i * 12.6 / 4), loja = n++ % 4 === 1, w = loja ? r.entre(9.6, 10.8) : r.entre(8.2, 10.2), d = loja ? r.entre(9.5, 11.5) : r.entre(7.4, 8.8), p = noLado(v, k, s * (meia + (vi ? 4.4 : 6.2) + r.entre(0, 1.6) + d / 2)); if (!cabe(p.x, p.z, p.giro, w, d, 1.1, 2.4)) continue;
      const alta = teto > 1 && r.chance(.42) ? r.inteiro(1, teto) : 0;
      if (loja) { const [txt, ramo] = COMERCIO[nc++ % COMERCIO.length]; predio(Object.assign({ planta0: ramo ? 'comercio' : 'casa', ramo, x: p.x, z: p.z, giro: p.giro, w, d, h: 3.3, telhado: 'laje', platibanda: 1.1, placa: Placas.acha(txt), andares: alta || (r.chance(.3) ? 1 : undefined), fachada: r.um(['comum', 'varanda']) }, r.chance(.25) ? TIJOLO : {})); }
      else if (alta) predio(Object.assign({ x: p.x, z: p.z, giro: p.giro, w, d, h: 3, telhado: alta < 2 ? r.um(['duas', 'quatro']) : 'laje', andares: alta, fachada: alta < 2 ? 'casa' : 'comum' }, r.chance(.35) ? { fora: 0xb8643e } : {}));
      else rural(p.x, p.z, p.giro, { w, d, varanda: r.chance(.45) });
      const f = local(p.x, p.z, p.giro), t = r(); if (t < .3) { const q = f(r.entre(-3, 3), -d / 2 - r.entre(3, 6)); arvore(q.x, q.z, r.um([MODELOS.mangueira, MODELOS.bananeira, ...MODELOS.arvores]), .8); } else if (t < .5) { const q = f(r.entre(-3, 3), -d / 2 - 2.4, r.um([0, PI])); cx(q.x, q.z, q.giro, 'caixas', 'deposito', 'Tralha do quintal'); } else if (t < .62) { const q = f(0, -d / 2 - 4); poe({ md: MODELOS.varal, x: q.x, z: q.z, giro: q.giro }); }
    }
    for (let i = 0; i < m / 11; i++) { const p = noLado(v, kc + r.inteiro(-Math.floor(m / 4), Math.floor(m / 4)), r.um([-1, 1]) * r.entre(1.2, meia + 2)); if (r.chance(.5)) sucata(p.x, p.z, p.ao + r.entre(-.6, .6)); else corpo(p.x, p.z); }
    for (const dk of [-m / 6, m / 9]) { const p = noLado(v, kc + Math.round(dk), meia + 3); poste(p.x, p.z, p.ao, { luz: true, gl: p.giro + PI }); }
  }

  /* ---------- casas soltas pelas estradas de terra e pela rodovia ---------- */
  const soltas = MAPA.casasDaRoca.slice(); let feitas = 0;
  for (let t = 0; t < 900 && feitas < 34; t++) {
    const v = vias[t % 3 ? r.inteiro(2, 12) : 0], k = r.inteiro(8, v.s.length - 9), p = noLado(v, k, r.um([-1, 1]) * r.entre(v.w / 2 + 9, v.w / 2 + 17)); if (lugares.some(l => dist(p.x, p.z, l.x, l.z) < l.r0 + 14) || W.foraDosBairros(p.x, p.z) < 24 || dist(p.x, p.z, MAPA.lago.x, MAPA.lago.z) < 195 || soltas.some(f => dist(f[0], f[1], p.x, p.z) < 52) || !cabe(p.x, p.z, p.giro, 11, 10, 3, 3.5)) continue;
    let mi = 1e9, ma = -1e9; for (const [a, b] of [[0, 0], [6, 6], [-6, 6], [6, -6], [-6, -6]]) { const h = W.altura(p.x + a, p.z + b); mi = Math.min(mi, h); ma = Math.max(ma, h); } if (ma - mi > 2.4) continue;
    feitas++; soltas.push([p.x, p.z]); W.aplaina(p.x, p.z, 10, 21); const x = r(), f = local(p.x, p.z, p.giro);
    if (x < .16) { const [txt, ramo] = COMERCIO[nc++ % COMERCIO.length]; predio({ planta0: ramo ? 'comercio' : 'casa', ramo, x: p.x, z: p.z, giro: p.giro, w: 10, d: 9.6, h: 3.2, telhado: 'laje', platibanda: 1.1, placa: Placas.acha(txt), andares: r.chance(.4) ? 1 : undefined, fachada: 'comum' }); } else rural(p.x, p.z, p.giro, x < .34 ? { andares: 1, fachada: 'casa', varanda: false } : {});
    const q = f(r.um([-1, 1]) * r.entre(8, 10), r.entre(-6, 3)), y = r(); if (y < .3) poco(q.x, q.z); else if (y < .5) horta(q.x, q.z, p.giro); else if (y < .72) sucata(q.x, q.z, p.giro + r.entre(-.4, .4)); else cx(q.x, q.z, r() * 6, 'caixas', 'fazenda', 'Tralha'); const a = f(r.entre(-8, 8), -r.entre(9, 13)); arvore(a.x, a.z, r.um([MODELOS.mangueira, ...MODELOS.arvores]), .95); if (r.chance(.4)) { const q = f(r.entre(-7, 7), r.entre(6.5, 9.5)); corpo(q.x, q.z); }
  }

  { const antes = new Set(velhos); for (const p of W.pedacos) for (const b of p.predios) if (!antes.has(b)) b.novo = true; }   // jogo.js usa para tirar de dentro deles o que uma partida antiga deixou ali

  /* carros que andam: sempre no fim da lista, para os das partidas antigas manterem o número */
  for (const [u, v, g, tipo, cor, tanque] of [[22.9, 172, 0, 'carro', 0x3f78a0, 9], [100, 171, PI / 2, 'picape', 0xb84a3a, 12], [143, 140, 0, 'fusca', 0xd8a83a, 8], [193, 196, PI, 'kombi', 0x5f8a6a, 11], [-112, 165, PI / 2, 'moto', 0xc8402c, 5], [193, -30, 0, 'jipe', 0x5c6340, 14], [-81, -196, 0, 'carro', 0xe0d8c8, 9], [112, -165, PI / 2, 'moto', 0x3f78a0, 5]]) { const p = T(u, v, g); vaga(p.x, p.z, p.giro, tipo, cor, tanque); }
  for (const [, vi, kc, m] of POVOADOS.slice(0, 4)) { const p = noLado(vias[vi], kc + Math.round(m / 5), vias[vi].w / 2 + 1.6); vaga(p.x, p.z, p.ao, r.um(['fusca', 'carro', 'picape', 'moto']), r.um([0xc8402c, 0x3f78a0, 0xe0d8c8, 0xd8a83a]), r.inteiro(6, 13)); }
}
