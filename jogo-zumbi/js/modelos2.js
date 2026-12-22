'use strict';
/* Continuação dos modelos: móveis, veículos, itens da mochila e partes do corpo. */

let NOME_MOVEL_EXTRA = {};
/* ---------- móveis: w e d são o tamanho no chão, h a altura, guarda = tabela de saque ---------- */
(() => {
  const mv = (nome, w, d, h, guarda, f, extra) => { MOVEIS[nome] = Object.assign({ md: modela(f), w, d, h, guarda }, extra); };
  const M = TINTA.madeira, ME = TINTA.madeiraEscura, MC = TINTA.madeiraClara;
  mv('cama', 1.5, 2.05, .6, null, m => { m.caixa(0, .1, 0, 1.45, .24, 2, ME); m.caixa(0, .34, .02, 1.38, .18, 1.9, 0xd9d2c0); m.caixa(0, .5, .28, 1.42, .06, 1.38, 0x5f86a0); m.caixa(0, .5, -.74, .9, .12, .34, 0xece6d8); m.caixa(0, 0, -1, 1.5, .95, .07, ME); });
  mv('camaSolteiro', 1, 2, .6, null, m => { m.caixa(0, .1, 0, .95, .22, 1.95, M); m.caixa(0, .32, 0, .9, .16, 1.88, 0xd9d2c0); m.caixa(0, .46, .25, .93, .05, 1.3, 0xb4584a); m.caixa(0, .46, -.72, .6, .1, .3, 0xece6d8); m.caixa(0, 0, -.98, 1, .85, .06, M); });
  mv('guardaRoupa', 1.5, .6, 2.05, 'roupa', m => { m.caixa(0, 0, 0, 1.5, 2.05, .58, M); for (const x of [-.375, .375]) { m.caixa(x, .1, .295, .7, 1.86, .025, MC); m.caixa(x + (x < 0 ? .26 : -.26), 1, .32, .03, .2, .03, 0x3a3632); } });
  mv('comoda', 1.1, .5, .85, 'roupa', m => { m.caixa(0, 0, 0, 1.1, .85, .48, ME); for (let i = 0; i < 3; i++) { m.caixa(0, .07 + i * .26, .245, 1, .22, .02, M); m.caixa(0, .16 + i * .26, .265, .16, .03, .02, 0xc9b98a); } });
  mv('sofa', 1.9, .85, .8, null, m => { m.caixa(0, .08, 0, 1.9, .36, .84, 0x7f4a3e); m.caixa(0, .44, -.3, 1.9, .4, .24, 0x8a5246); for (const x of [-.86, .86]) m.caixa(x, .08, 0, .2, .54, .84, 0x744136); for (const x of [-.4, .4]) m.caixa(x, .44, .1, .72, .1, .54, 0x96604f); });
  mv('mesa', 1.3, .85, .76, null, m => { m.caixa(0, .7, 0, 1.3, .06, .85, MC, { base: true }); for (const x of [-.56, .56]) for (const z of [-.34, .34]) m.caixa(x, 0, z, .07, .7, .07, M); m.cilindro(.2, .76, .1, .08, .1, .06, 7, 0xd8d2c4); });
  mv('cadeira', .46, .46, .9, null, m => { m.caixa(0, .43, 0, .44, .05, .44, MC, { base: true }); for (const x of [-.18, .18]) for (const z of [-.18, .18]) m.caixa(x, 0, z, .05, .43, .05, M); m.caixa(0, .48, -.2, .44, .44, .04, MC, { base: true }); });
  mv('geladeira', .72, .7, 1.75, 'cozinha', m => { m.caixa(0, 0, 0, .7, 1.72, .66, 0xdedacf); m.caixa(0, .05, .335, .66, 1.05, .03, 0xe9e5da); m.caixa(0, 1.14, .335, .66, .55, .03, 0xe9e5da); m.caixa(-.26, .75, .365, .03, .3, .03, 0x8a8c88); m.caixa(-.26, 1.2, .365, .03, .22, .03, 0x8a8c88); m.caixa(.1, 1.36, .352, .14, .1, .01, 0xc8402c); });
  mv('fogao', .62, .6, .9, 'cozinha', m => { m.caixa(0, 0, 0, .6, .86, .56, 0xd8d4c8); m.caixa(0, .86, 0, .6, .03, .56, 0x2b2b2e); m.caixa(0, .2, .285, .48, .4, .02, 0x24282b); for (const x of [-.2, -.07, .07, .2]) m.caixa(x, .72, .29, .05, .05, .03, 0x3a3a3e); for (const x of [-.15, .15]) for (const z of [-.13, .13]) m.cilindro(x, .89, z, .08, .08, .02, 6, 0x4a4a4e); });
  mv('pia', 1.5, .58, .92, 'cozinha', m => { m.caixa(0, 0, 0, 1.5, .84, .54, 0xc9c2ae); m.caixa(0, .84, 0, 1.54, .06, .58, 0xa9aca8); m.caixa(-.3, .9, .02, .46, .005, .34, 0x6d7274); m.caixa(-.3, .9, -.2, .04, .2, .04, 0xb8bab8); for (const x of [-.5, 0, .5]) m.caixa(x, .1, .275, .46, .66, .02, 0xd6cfba); });
  mv('armarioAlto', .9, .45, 2, 'cozinha', m => { m.caixa(0, 0, 0, .9, 2, .43, 0xb9c4b0); for (const x of [-.22, .22]) for (const y of [.08, 1.05]) m.caixa(x, y, .22, .41, .86, .02, 0xc9d2be); });
  mv('estante', 1.2, .38, 1.9, 'estante', m => { m.r = criaSorteio(3); m.caixa(0, 0, -.16, 1.2, 1.9, .04, ME); for (const x of [-.58, .58]) m.caixa(x, 0, 0, .04, 1.9, .36, M); for (let k = 0; k < 5; k++) { m.caixa(0, .04 + k * .45, 0, 1.2, .04, .36, M, { base: true }); if (k < 4) { let x = -.52; while (x < .5) { const w = .05 + m.r() * .06; if (m.r() < .78) m.caixa(x + w / 2, .08 + k * .45, .02, w * .9, .22 + m.r() * .12, .22, m.r.um([0x8a3a2e, 0x3f6070, 0xb99a4a, 0x4a6a48, 0xd2c8b0, 0x5a4460])); x += w; } } } });
  mv('raque', 1.4, .42, .55, null, m => { m.caixa(0, 0, 0, 1.4, .5, .4, ME); m.caixa(0, .5, 0, .9, .56, .07, 0x202226); m.caixa(0, .54, .037, .82, .48, .01, 0x2f3b42); });
  mv('criado', .46, .42, .55, 'remedio', m => { m.caixa(0, 0, 0, .46, .52, .4, M); m.caixa(0, .28, .205, .38, .18, .02, MC); m.cilindro(0, .52, 0, .07, .05, .16, 6, 0xb8a27a); m.cilindro(0, .68, 0, .13, .08, .16, 7, 0xe2d8b8); });
  mv('vaso', .42, .66, .75, null, m => { m.loft([{ y: 0, rx: .13, rz: .2, z: .02 }, { y: .4, rx: .2, rz: .26, z: .06 }], 8, { cor: 0xe6e2d8 }); m.caixa(0, .36, -.24, .4, .38, .16, 0xe6e2d8); });
  mv('lavatorio', .6, .45, 1.7, 'remedio', m => { m.loft([{ y: 0, rx: .09 }, { y: .74, rx: .08 }, { y: .84, rx: .28, rz: .2 }], 8, { cor: 0xe6e2d8 }); m.caixa(0, 1.15, -.18, .5, .6, .1, 0x9fb4b8); m.caixa(0, 1.15, -.125, .46, .56, .01, 0x6f8a92); });
  mv('prateleira', 2.4, .8, 1.7, 'mercado', m => { m.r = criaSorteio(9); m.caixa(0, 0, 0, 2.4, .14, .8, 0xb8bab4); m.caixa(0, 0, 0, 2.4, 1.7, .06, 0xc9cac4); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const y = .14 + k * .42; if (k) m.caixa(0, y, s * .2, 2.4, .03, .36, 0xa9aba6, { base: true }); let x = -1.1; while (x < 1.05) { const w = .12 + m.r() * .12; if (m.r() < .42) m.caixa(x + w / 2, y + .03, s * .22, w * .9, .16 + m.r() * .14, .2, m.r.um([0xc8402c, 0xe0b040, 0x3f78a0, 0x6f8a40, 0xe6dcc4, 0xd07a3a, 0x8a4a7a])); x += w + .02; } } });
  mv('balcao', 2.2, .7, 1.05, 'balcao', m => { m.caixa(0, 0, 0, 2.2, 1, .66, 0xa8784e); m.caixa(0, 1, 0, 2.3, .06, .74, 0xd8d0bc); m.caixa(.6, 1.06, 0, .36, .22, .34, 0x3a3f44); m.caixa(.6, 1.26, -.06, .3, .16, .05, 0x2a2e32); });
  mv('freezer', 1.5, .7, .95, 'cozinha', m => { m.caixa(0, 0, 0, 1.5, .88, .7, 0xe2e4de); m.caixa(0, .88, 0, 1.52, .06, .72, 0x8fb0b8); m.caixa(0, .3, .355, 1.1, .3, .01, 0xc8402c); });
  mv('maca', .8, 2, .85, null, m => { m.caixa(0, .55, 0, .74, .1, 1.95, 0xb8bab8, { base: true }); m.caixa(0, .65, 0, .7, .1, 1.9, 0xcfdcd4); m.caixa(0, .75, -.7, .5, .08, .3, 0xeeeae0); for (const x of [-.3, .3]) for (const z of [-.8, .8]) m.caixa(x, 0, z, .05, .55, .05, 0x8a8c88); m.caixa(.36, .7, .2, .03, .24, .8, 0x9a9c98, { base: true }); });
  mv('armarioRemedio', .9, .42, 1.9, 'farmacia', m => { m.r = criaSorteio(12); m.caixa(0, 0, 0, .9, 1.9, .4, 0xdfe4de); m.caixa(0, .85, .205, .82, 1, .01, 0x84a2a6); for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) m.caixa(-.32 + i * .16, .92 + k * .3, .215, .1, .12 + m.r() * .08, .02, m.r.um([0xe6e0d0, 0xc8402c, 0x3f8aa0, 0xe0a040])); m.caixa(0, .3, .21, .16, .34, .015, 0xc8402c); m.caixa(0, .4, .211, .34, .14, .015, 0xc8402c); });
  mv('escrivaninha', 1.4, .7, .76, 'escritorio', m => { m.caixa(0, .7, 0, 1.4, .05, .7, MC, { base: true }); m.caixa(-.5, 0, 0, .36, .7, .64, M); m.caixa(.62, 0, 0, .06, .7, .64, M); m.caixa(.1, .75, -.12, .5, .36, .05, 0x2a2e32); m.caixa(.1, .75, .16, .44, .02, .16, 0x3a3e42); });
  mv('armarioAco', .9, .5, 1.9, 'aco', m => { m.caixa(0, 0, 0, .9, 1.9, .48, 0x7f8c8a); for (const x of [-.22, .22]) { m.caixa(x, .05, .245, .41, 1.8, .015, 0x8d9a98); for (let i = 0; i < 3; i++) m.caixa(x, 1.5 + i * .07, .256, .22, .02, .01, 0x55605e); m.caixa(x + .14, .95, .26, .03, .12, .03, 0x3a3f3e); } });
  mv('armeiro', 1.1, .45, 2, 'armas', m => { m.caixa(0, 0, 0, 1.1, 2, .43, 0x4a5250); for (const x of [-.27, .27]) m.caixa(x, .06, .22, .5, 1.88, .02, 0x59635f); m.caixa(0, .95, .24, .12, .16, .05, 0xc9a94a); for (let i = 0; i < 4; i++) m.caixa(-.38 + i * .25, 1.5, .235, .03, .3, .01, 0x2c3230); });
  mv('carteira', .6, .75, .75, null, m => { m.caixa(0, .68, .1, .6, .04, .42, 0xc9b98a, { base: true }); m.caixa(0, .4, -.24, .4, .04, .34, 0xc9b98a, { base: true }); m.caixa(0, .5, -.4, .4, .3, .03, 0xc9b98a, { base: true }); for (const x of [-.24, .24]) { m.caixa(x, 0, .1, .04, .68, .04, 0x5a6a74); m.caixa(x * .8, 0, -.24, .04, .4, .04, 0x5a6a74); } });
  mv('lousa', 3, .1, 2, null, m => { m.caixa(0, .85, 0, 3, 1.15, .05, 0x7a5a3a, { base: true }); m.caixa(0, .9, .03, 2.9, 1.05, .01, 0x2f5a46, { base: true }); m.caixa(-.6, 1.5, .04, .9, .03, .005, 0xd8dcd0); m.caixa(-.5, 1.35, .04, 1.1, .03, .005, 0xd8dcd0); });
  mv('bancoIgreja', 2.6, .6, .95, null, m => { m.caixa(0, .4, .02, 2.6, .06, .42, M, { base: true }); m.caixa(0, .46, -.2, 2.6, .48, .05, M, { base: true }); for (const x of [-1.25, 0, 1.25]) m.caixa(x, 0, 0, .07, .9, .5, ME); });
  mv('altar', 2.4, .9, 1.05, 'estante', m => { m.caixa(0, 0, 0, 2.4, 1, .9, 0xe6e0d0); m.caixa(0, 1, 0, 2.6, .06, 1, 0xf2eee2); m.caixa(0, 0, .46, .1, .9, .02, 0xc9a94a); m.caixa(0, .55, .46, .5, .1, .02, 0xc9a94a); for (const x of [-.9, .9]) { m.cilindro(x, 1.06, 0, .05, .05, .3, 6, 0xf2eee2); } });
  mv('bancada', 1.9, .7, .95, 'ferramentas', m => { m.caixa(0, .86, 0, 1.9, .08, .7, MC, { base: true }); for (const x of [-.85, .85]) for (const z of [-.28, .28]) m.caixa(x, 0, z, .1, .86, .1, M); m.caixa(0, .2, 0, 1.7, .05, .6, M, { base: true }); m.caixa(-.5, .94, .02, .44, .2, .24, 0xc8402c); m.caixa(-.5, 1.14, .02, .3, .04, .05, 0x2a2a2e); m.caixa(.45, .94, 0, .3, .14, .2, 0x4a5a64); m.caixa(.3, .25, 0, .5, .3, .4, 0x7a6a4a); });
  mv('caixas', 1.1, .9, 1.15, 'deposito', m => { m.caixa(-.2, 0, 0, .62, .52, .62, 0xb58f5e); m.caixa(-.2, .52, 0, .62, .01, .1, 0xd8c8a0); m.caixa(.36, 0, .08, .42, .4, .5, 0xa9834f); m.caixa(-.14, .53, .02, .5, .42, .5, 0xc09a68); m.caixa(-.14, .95, .02, .5, .01, .09, 0xd8c8a0); });
  mv('paletes', 1.2, 1.2, .9, 'deposito', m => { for (let k = 0; k < 2; k++) m.caixa(0, k * .1, 0, 1.2, .06, 1.2, M, { base: true }); m.r = criaSorteio(14); for (let i = 0; i < 6; i++) m.caixa(-.36 + (i % 3) * .36, .18 + Math.floor(i / 3) * .3, (m.r() - .5) * .1, .33, .28, 1, 0xd9d0b8); });
  mv('mesaBar', .8, .8, .75, null, m => { m.caixa(0, .7, 0, .75, .04, .75, 0xc8402c, { base: true }); for (const s of [-1, 1]) m.empurra().mover(s * .3, 0, 0).girarZ(s * .1).caixa(0, 0, 0, .05, .7, .6, 0xb03626).solta(); m.cilindro(.12, .74, .1, .035, .025, .22, 6, 0x5a3a1e); });
  mv('sinuca', 2.3, 1.3, .9, null, m => { m.caixa(0, .62, 0, 2.3, .22, 1.3, ME, { base: true }); m.caixa(0, .84, 0, 2.05, .005, 1.05, 0x2f7a52); for (const x of [-.95, .95]) for (const z of [-.45, .45]) m.caixa(x, 0, z, .14, .62, .14, ME); for (const [x, z, c] of [[.3, .1, 0xc8402c], [-.4, -.2, 0xe0b040], [.6, .3, 0x3f78a0], [-.1, .28, 0xf0ece0]]) m.bolha(x, .87, z, .035, .035, .035, c, { seg: 5, an: 2, irr: 0 }); });
  mv('forno', 1.8, 1.6, 1.9, 'cozinha', m => { m.caixa(0, 0, 0, 1.8, .8, 1.6, 0xb0644a); m.loft([{ y: .8, rx: .9, rz: .8 }, { y: 1.35, rx: .8, rz: .7 }, { y: 1.7, rx: .35, rz: .3 }], 9, { cor: 0xc27a58 }); m.caixa(0, .82, .74, .66, .44, .12, 0x1c1614); m.caixa(0, 1.7, -.2, .3, .9, .3, 0x8f4a36); });
  mv('fardoRacao', 1, .7, .7, 'fazenda', m => { m.r = criaSorteio(18); for (let k = 0; k < 3; k++) m.bolha(0, .12 + k * .2, 0, .48, .14, .32, [0xc9b98a, 0xb8a87a, 0xd2c498][k], { seg: 7, an: 3, irr: .06 }); });
  mv('caixaMilitar', 1.1, .6, .6, 'militar', m => { m.caixa(0, 0, 0, 1.1, .5, .6, 0x5c6440); m.caixa(0, .5, 0, 1.14, .1, .64, 0x4e5636); m.caixa(0, .2, .31, .5, .16, .01, 0xe0d8b8); for (const x of [-.4, .4]) m.caixa(x, .42, .32, .08, .14, .03, 0x2f3426); });
  mv('beliche', .95, 2, 1.7, null, m => { for (const y of [.3, 1.2]) { m.caixa(0, y, 0, .92, .08, 1.95, 0x5c6440, { base: true }); m.caixa(0, y + .08, 0, .86, .12, 1.9, 0x8a8f6a); m.caixa(0, y + .2, -.74, .5, .08, .3, 0xd8d2c0); } for (const x of [-.44, .44]) for (const z of [-.95, .95]) m.caixa(x, 0, z, .06, 1.7, .06, 0x3f4630); });
})();

/* peças grandes que enchem galpões e celeiros */
(() => {
  MOVEIS.feno = { md: MODELOS.fardo, w: 1.15, d: 1.15, h: 1.2, guarda: null };
  MOVEIS.estanteAco = { w: 2.2, d: .7, h: 2.05, guarda: 'deposito', md: modela(m => { m.r = criaSorteio(61); for (const x of [-1.05, 1.05]) for (const z of [-.3, .3]) m.caixa(x, 0, z, .06, 2.05, .06, 0x4f6a78); for (const y of [.12, .78, 1.44, 2]) m.caixa(0, y, 0, 2.16, .04, .66, 0x7a8486, { base: true }); for (const y of [.16, .82, 1.48]) for (let x = -.8; x < 1; x += .52) if (m.r() < .78) m.caixa(x, y, (m.r() - .5) * .12, .36 + m.r() * .12, .28 + m.r() * .22, .46, m.r() < .6 ? 0xb8935f : [0x8a4a34, 0x4f6a78, 0x7a8a5a][Math.floor(m.r() * 3)]); }) };
  MOVEIS.maquina = { w: 2.3, d: 1.5, h: 1.9, guarda: 'ferramentas', md: modela(m => { m.caixa(0, 0, 0, 2.3, .5, 1.5, 0x4a5458); m.caixa(-.5, .5, 0, 1.2, 1.1, 1.2, 0x5f7f6a, { base: true }); m.caixa(.65, .5, 0, .8, .7, 1, 0x6a8a74, { base: true }); m.empurra().mover(.65, 1.45, -.5).girarX(Math.PI / 2).cilindro(0, 0, 0, .34, .34, 1, 10, 0x8a8f8c).solta(); m.cilindro(-.8, 1.6, .3, .1, .1, .3, 6, 0x3a3c3e); m.caixa(-.3, 1.05, .61, .4, .3, .03, 0x26302c); m.caixa(.1, 1.1, .61, .08, .08, .04, 0xc8402c); m.caixa(0, .02, .76, 2.2, .14, .02, 0xd8a82e); }) };
  NOME_MOVEL_EXTRA = { estanteAco: 'Estante de aço', maquina: 'Máquina' };
})();

/* ---------- veículos: frente em +z. roda = posição das rodas para os que andam ---------- */
(() => {
  const V = TINTA.vidro;
  const roda = (m, x, y, z, r, e) => { m.empurra().mover(x, y, z).girarZ(Math.PI / 2); m.cilindro(0, -e / 2, 0, r, r, e, 10, TINTA.pneu, { f0: 1 }); m.cilindro(0, -e / 2 - .012, 0, r * .55, r * .55, e + .024, 8, 0xb9bbb6, { f0: 1 }); m.solta(); };
  /* casco: estações ao longo de z com {z, y0, y1, w}; teto da estação i recebe a cor c */
  const casco = (m, E, cor) => {
    const q = (a, b, c, d, cr, f0, f1) => m.quad(...d, ...c, ...b, ...a, cr, f1, f0);
    for (let i = 0; i < E.length - 1; i++) {
      const a = E[i], b = E[i + 1], ca = a.c || cor, cl = a.l || cor, at = a.wt || a.w, bt = b.wt || b.w;
      q([a.w, a.y0, a.z], [b.w, b.y0, b.z], [bt, b.y1, b.z], [at, a.y1, a.z], cl, .82, 1);
      q([-b.w, b.y0, b.z], [-a.w, a.y0, a.z], [-at, a.y1, a.z], [-bt, b.y1, b.z], cl, .82, 1);
      q([-at, a.y1, a.z], [at, a.y1, a.z], [bt, b.y1, b.z], [-bt, b.y1, b.z], ca, 1.03, 1.03);
      q([a.w, a.y0, a.z], [-a.w, a.y0, a.z], [-b.w, b.y0, b.z], [b.w, b.y0, b.z], 0x2a2a2c, .7, .7);
    }
    const p = E[0], u = E[E.length - 1], pt = p.wt || p.w, ut = u.wt || u.w;
    q([-p.w, p.y0, p.z], [p.w, p.y0, p.z], [pt, p.y1, p.z], [-pt, p.y1, p.z], cor, .82, .98);
    q([u.w, u.y0, u.z], [-u.w, u.y0, u.z], [-ut, u.y1, u.z], [ut, u.y1, u.z], cor, .82, .98);
  };
  /* as estações vão da frente (+z) para trás, então o casco é desenhado de costas e girado */
  const giro = (m, f) => { m.empurra().girarY(Math.PI); f(); m.solta(); };
  const luzes = (m, z, y, x, tras) => { for (const s of [-1, 1]) { m.extra = 255; m.caixa(s * x, y, z, .24, .14, .05, tras ? 0xb02418 : 0xfff0c8, { base: true }); m.extra = 0; } };
  const veic = (nome, d, fCorpo, rodas) => {
    const corpo = modela(fCorpo), todo = modela(m => { fCorpo(m); for (const [x, z] of rodas.pos) roda(m, x, rodas.r, z, rodas.r, rodas.e); });
    VEICULOS[nome] = Object.assign({ corpo, todo, rodas, roda: modela(m => roda(m, 0, 0, 0, rodas.r, rodas.e)) }, d);
  };
  veic('carro', { w: 1.72, d: 4.2, h: 1.42, vel: 24, forca: 7.5, vida: 300, tanque: 45, gasto: 1, nome: 'Carro' }, m => {
    const B = 0xffffff;
    giro(m, () => {
      casco(m, [{ z: -2.1, y0: .34, y1: .66, w: .74 }, { z: -1.95, y0: .27, y1: .76, w: .82 }, { z: -.95, y0: .25, y1: .86, w: .84 }, { z: 1.45, y0: .25, y1: .88, w: .84 }, { z: 1.98, y0: .28, y1: .84, w: .8 }, { z: 2.1, y0: .36, y1: .7, w: .76 }], B);
      casco(m, [{ z: -.98, y0: .85, y1: .86, w: .78, c: V, l: V }, { z: -.3, y0: .85, y1: 1.38, w: .8, wt: .62, l: V }, { z: .3, y0: .86, y1: 1.41, w: .8, wt: .63, l: B }, { z: .38, y0: .86, y1: 1.41, w: .8, wt: .63, l: V }, { z: 1.0, y0: .87, y1: 1.36, w: .8, wt: .6, c: V, l: B }, { z: 1.62, y0: .87, y1: .88, w: .76, wt: .74 }], B);
    });
    m.caixa(0, .3, 2.1, 1.5, .18, .08, 0x8d8f8c, { base: true }); m.caixa(0, .32, -2.1, 1.5, .18, .08, 0x8d8f8c, { base: true }); luzes(m, 2.09, .56, .56); luzes(m, -2.09, .56, .58, true); m.caixa(0, .54, 2.09, .7, .12, .03, 0x26282a, { base: true });
    for (const s of [-1, 1]) m.caixa(s * .92, .92, .72, .16, .1, .08, 0x2a2a2c, { base: true });
  }, { r: .31, e: .2, pos: [[-.77, 1.28], [.77, 1.28], [-.77, -1.3], [.77, -1.3]] });
  veic('fusca', { w: 1.56, d: 4, h: 1.5, vel: 20, forca: 6, vida: 340, tanque: 40, gasto: .8, nome: 'Fusca' }, m => {
    const B = 0xffffff, Q = .72;
    m.empurra().mover(0, .62, -1.98).girarX(Math.PI / 2);
    m.loft([{ y: 0, rx: .36, rz: .18, z: .02 }, { y: .28, rx: .52, rz: .3, z: -.02 }, { y: 1, rx: .62, rz: .36, z: -.06 }, { y: 2.7, rx: .62, rz: .34, z: -.02 }, { y: 3.55, rx: .5, rz: .28, z: .04 }, { y: 3.92, rx: .34, rz: .15, z: .1 }], 10, { cor: B, q: Q }); m.solta();
    m.empurra().mover(0, 1.02, -1.42).girarX(Math.PI / 2);
    m.loft([{ y: 0, rx: .5, rz: .08, z: .02 }, { y: .55, rx: .57, rz: .34, z: -.06 }, { y: 1.1, rx: .6, rz: .46, z: -.05 }, { y: 1.75, rx: .6, rz: .44, z: -.04 }, { y: 2.32, rx: .56, rz: .1, z: .04 }], 10, { cor: B, q: .78 }); m.solta();
    m.quad(-.5, 1.02, .82, .5, 1.02, .82, .44, 1.4, .46, -.44, 1.4, .46, V, 1, 1.15); m.quad(.4, 1.12, -1.22, -.4, 1.12, -1.22, -.34, 1.38, -.94, .34, 1.38, -.94, V, 1, 1.15);
    for (const s of [-1, 1]) { const q = (z0, z1, yt) => s > 0 ? m.quad(.622, 1.05, z1, .622, 1.05, z0, .545, yt, z0 + .06, .545, yt, z1 - .06, V, 1, 1.12) : m.quad(-.622, 1.05, z0, -.622, 1.05, z1, -.545, yt, z1 - .06, -.545, yt, z0 + .06, V, 1, 1.12); q(-.28, .5, 1.4); q(-.95, -.36, 1.38);
      for (const z of [1.28, -1.24]) { m.r = criaSorteio(2); m.empurra().mover(s * .62, .5, z).bolha(0, 0, 0, .19, .36, .54, B, { seg: 8, an: 4, irr: .02, f0: .7, f1: 1.05 }).solta(); } m.caixa(s * .7, .3, 0, .16, .06, 1.5, 0x3a3a3c, { base: true });
      m.empurra().mover(s * .56, .72, 1.68).girarX(Math.PI / 2 - .35); m.extra = 255; m.loft([{ y: 0, rx: .13 }, { y: .1, rx: .12 }], 9, { cor: 0xfff0c8 }); m.extra = 0; m.solta(); m.extra = 255; m.caixa(s * .58, .62, -1.8, .11, .18, .06, 0xb02418, { base: true }); m.extra = 0; }
    m.caixa(0, .42, 1.98, 1.4, .1, .08, 0xc4c6c2, { base: true }); m.caixa(0, .42, -2, 1.4, .1, .08, 0xc4c6c2, { base: true });
  }, { r: .32, e: .17, pos: [[-.64, 1.28], [.64, 1.28], [-.64, -1.24], [.64, -1.24]] });
  veic('kombi', { w: 1.78, d: 4.3, h: 2, vel: 19, forca: 5.6, vida: 420, tanque: 50, gasto: 1.15, nome: 'Kombi' }, m => {
    const B = 0xffffff, C = 0xf0ead8;
    giro(m, () => {
      casco(m, [{ z: -2.12, y0: .4, y1: 1.02, w: .74 }, { z: -2.0, y0: .3, y1: 1.05, w: .84 }, { z: 2.0, y0: .3, y1: 1.05, w: .86 }, { z: 2.12, y0: .4, y1: 1.0, w: .78 }], B);
      casco(m, [{ z: -2.06, y0: 1.03, y1: 1.06, w: .8, c: V, l: C }, { z: -1.78, y0: 1.04, y1: 1.76, w: .84, wt: .72, c: C, l: C }, { z: -1.66, y0: 1.04, y1: 1.86, w: .84, wt: .72, c: C, l: V }, { z: -1.0, y0: 1.04, y1: 1.94, w: .84, wt: .72, c: C, l: C }, { z: -.86, y0: 1.04, y1: 1.95, w: .84, wt: .72, c: C, l: V }, { z: .1, y0: 1.04, y1: 1.96, w: .84, wt: .72, c: C, l: C }, { z: .22, y0: 1.04, y1: 1.96, w: .84, wt: .72, c: C, l: V }, { z: 1.2, y0: 1.04, y1: 1.94, w: .84, wt: .72, c: C, l: C }, { z: 1.32, y0: 1.04, y1: 1.93, w: .84, wt: .72, c: C, l: V }, { z: 1.85, y0: 1.04, y1: 1.86, w: .84, wt: .7, c: C, l: C }, { z: 2.06, y0: 1.04, y1: 1.6, w: .8, wt: .68 }], C);
    });
    for (const s of [-1, 1]) { m.empurra().mover(s * .56, .72, 2.1).girarX(Math.PI / 2); m.extra = 255; m.loft([{ y: 0, rx: .13 }, { y: .05, rx: .12 }], 9, { cor: 0xfff0c8 }); m.extra = 0; m.solta(); }
    luzes(m, -2.13, .7, .62, true); m.caixa(0, .36, 2.14, 1.6, .16, .08, 0xe6e2d6, { base: true }); m.caixa(0, .36, -2.14, 1.6, .16, .08, 0xe6e2d6, { base: true }); m.caixa(0, .82, 2.125, .26, .26, .02, C, { base: true });
  }, { r: .33, e: .2, pos: [[-.79, 1.3], [.79, 1.3], [-.79, -1.3], [.79, -1.3]] });
  veic('picape', { w: 1.86, d: 5, h: 1.75, vel: 23, forca: 8, vida: 460, tanque: 60, gasto: 1.35, nome: 'Picape' }, m => {
    const B = 0xffffff;
    giro(m, () => {
      casco(m, [{ z: -2.5, y0: .5, y1: .94, w: .84 }, { z: -2.36, y0: .42, y1: 1.02, w: .9 }, { z: -1.2, y0: .4, y1: 1.08, w: .92 }, { z: .55, y0: .4, y1: 1.1, w: .92 }], B);
      casco(m, [{ z: -1.22, y0: 1.06, y1: 1.08, w: .86, c: V, l: V }, { z: -.62, y0: 1.08, y1: 1.7, w: .88, wt: .72, l: V }, { z: .3, y0: 1.1, y1: 1.72, w: .88, wt: .72, l: B }, { z: .52, y0: 1.1, y1: 1.7, w: .88, wt: .72 }], B);
      m.caixa(0, .45, 1.55, 1.8, .14, 1.95, 0x3a3a3e, { base: true }); for (const s of [-1, 1]) m.caixa(s * .88, .42, 1.55, .08, .68, 1.95, B, { base: true }); m.caixa(0, .42, 2.5, 1.84, .68, .08, B, { base: true });
    });
    m.caixa(0, .46, 2.52, 1.76, .2, .1, 0x3c3e40, { base: true }); m.caixa(0, .7, 2.5, .9, .2, .04, 0x26282a, { base: true }); luzes(m, 2.47, .76, .66); luzes(m, -2.56, .7, .74, true);
  }, { r: .39, e: .26, pos: [[-.8, 1.58], [.8, 1.58], [-.8, -1.52], [.8, -1.52]] });
  const parado = (nome, w, d, h, f) => { VEICULOS[nome] = { w, d, h, todo: modela(f), parado: true, nome: 'Veículo' }; };
  parado('viatura', 1.72, 4.2, 1.5, m => { m.carimba(VEICULOS.carro.todo, 0, 0, 0); m.caixa(0, 1.4, 0, 1, .12, .24, 0x2a2a2c); m.caixa(-.28, 1.42, 0, .4, .14, .22, 0xc0281c); m.caixa(.28, 1.42, 0, .4, .14, .22, 0x2f6fc0); m.caixa(0, .5, 0, 1.7, .18, 2, 0x2f4a70); });
  parado('onibus', 2.5, 10.5, 3.1, m => { giro(m, () => casco(m, [{ z: -5.25, y0: .5, y1: 2.9, w: 1.2 }, { z: -5.0, y0: .4, y1: 3.05, w: 1.25 }, { z: 5.0, y0: .4, y1: 3.05, w: 1.25 }, { z: 5.25, y0: .5, y1: 2.9, w: 1.2 }], 0xe8e0cc)); for (const s of [-1, 1]) { m.caixa(s * 1.252, .75, 0, .02, .5, 10, 0xc8502c, { base: true }); for (let i = 0; i < 7; i++) m.caixa(s * 1.255, 1.55, -4 + i * 1.32, .02, .9, 1.12, V, { base: true }); } m.caixa(0, 1.35, 5.26, 2.2, 1.25, .02, V, { base: true }); m.caixa(0, 2.66, 5.27, 1.5, .24, .02, 0x24282a, { base: true }); luzes(m, 5.26, .8, .9); luzes(m, -5.26, .9, .9, true); for (const z of [3.3, -3.2]) for (const s of [-1, 1]) roda(m, s * 1.1, .48, z, .48, .3); });
  parado('caminhao', 2.4, 8, 3.2, m => { giro(m, () => casco(m, [{ z: -4, y0: .6, y1: 1.5, w: 1.05 }, { z: -3.9, y0: .5, y1: 1.7, w: 1.12, c: V }, { z: -3.5, y0: .5, y1: 2.5, w: 1.14, wt: 1 }, { z: -2.2, y0: .5, y1: 2.6, w: 1.14, wt: 1 }], 0x3f6f8a)); m.caixa(1.15, 1.6, 3.0, .02, .7, .8, V, { base: true }); m.caixa(-1.15, 1.6, 3.0, .02, .7, .8, V, { base: true }); m.caixa(0, .7, -1, 1, .3, 6, 0x2c2c30, { base: true }); m.caixa(0, 1, -1.1, 2.4, 2.2, 5.8, 0xd8d2c0, { base: true }); m.caixa(0, 1.7, -1.1, 2.42, .5, 5.82, 0xb8503a, { base: true, sem: 'C' }); luzes(m, 4.02, .8, .8); for (const z of [2.9, -1.6, -2.9]) for (const s of [-1, 1]) roda(m, s * 1, .48, z, .48, .32); });
  parado('trator', 1.9, 3.4, 2.4, m => { const c = 0xb03a28; m.caixa(0, .7, .8, .8, .7, 1.7, c, { base: true }); m.caixa(0, .6, -.5, .9, .5, 1.1, c, { base: true }); m.caixa(0, 1.1, -.55, .5, .1, .5, 0x26262a); m.caixa(0, 1.2, -.8, .5, .5, .08, 0x26262a); m.caixa(.2, 1.4, 1.2, .08, .8, .08, 0x3a3a3c); for (const s of [-1, 1]) { roda(m, s * .8, .8, -.7, .8, .4); roda(m, s * .6, .42, 1.2, .42, .26); m.caixa(s * .5, 1.1, -1, .06, 1.3, .06, 0x3a3a3c); } m.caixa(0, 2.4, -.7, 1.3, .08, 1.2, c, { base: true }); });
  parado('blindado', 2.5, 5.4, 2.6, m => { const c = 0x6a7048; giro(m, () => casco(m, [{ z: -2.7, y0: .8, y1: 1.3, w: 1.0 }, { z: -1.7, y0: .55, y1: 1.6, w: 1.2, c: 0x2c3a38 }, { z: -1.1, y0: .55, y1: 2.15, w: 1.22, wt: 1 }, { z: 2.4, y0: .55, y1: 2.2, w: 1.22, wt: 1 }, { z: 2.7, y0: .7, y1: 2, w: 1.1, wt: 1 }], c)); m.loft([{ y: 2.2, rx: .6 }, { y: 2.55, rx: .5 }], 8, { cor: 0x5c623e }); m.empurra().mover(0, 2.42, .4).girarX(Math.PI / 2).cilindro(0, 0, 0, .05, .05, 1.6, 6, 0x2c2e2a).solta(); luzes(m, 2.72, 1, .7); for (const z of [1.7, -.1, -1.8]) for (const s of [-1, 1]) roda(m, s * 1.12, .55, z, .55, .36); });
})();

/* ---------- itens: o eixo do cabo é z, com a ponta para +z ---------- */
(() => {
  const it = (n, f) => { ITENS3D[n] = modela(f); };
  const M = TINTA.madeira, F = 0x9ea4a6, FE = 0x565c60, P = 0x232427;
  const ao = (m, f) => { m.empurra().girarX(Math.PI / 2); f(); m.solta(); };   // desenha em pé e deita para +z
  it('faca', m => { m.caixa(0, -.018, -.05, .03, .036, .13, 0x3a2a20, { base: true }); m.caixa(0, -.022, .02, .045, .044, .02, FE, { base: true }); m.caixa(0, -.018, .13, .008, .04, .2, 0xc9ced0, { base: true }); m.caixa(0, -.008, .245, .007, .024, .05, 0xc9ced0, { base: true }); });
  it('facao', m => { m.caixa(0, -.02, -.06, .035, .042, .15, 0x4a3222, { base: true }); m.caixa(0, -.026, .02, .05, .05, .02, FE, { base: true }); m.caixa(0, -.026, .24, .009, .056, .42, 0xbfc5c8, { base: true }); m.caixa(0, -.03, .49, .009, .072, .12, 0xbfc5c8, { base: true }); });
  it('taco', m => ao(m, () => m.loft([{ y: -.12, rx: .026 }, { y: -.09, rx: .018, c: 0x2a2a2e }, { y: .18, rx: .019 }, { y: .5, rx: .034 }, { y: .72, rx: .038 }, { y: .76, rx: .025 }], 8, { cor: 0xb98a54 })));
  it('taco_pregos', m => { ao(m, () => { m.loft([{ y: -.12, rx: .026 }, { y: -.09, rx: .018, c: 0x2a2a2e }, { y: .18, rx: .019 }, { y: .5, rx: .034 }, { y: .72, rx: .038 }, { y: .76, rx: .025 }], 8, { cor: 0x9a7044 }); for (let i = 0; i < 10; i++) { m.empurra().mover(0, .42 + i * .03, 0).girarY(i * 2.1).girarZ(-1.4).caixa(0, .02, 0, .008, .075, .008, 0xc9ced0).solta(); } }); });
  it('machado', m => { m.caixa(0, -.018, .24, .032, .038, .78, M, { base: true }); m.caixa(0, -.05, .56, .036, .08, .1, FE, { base: true }); m.quad(.016, -.2, .5, .016, -.2, .66, .016, -.04, .62, .016, -.04, .53, 0xc4cacc); m.quad(-.016, -.2, .66, -.016, -.2, .5, -.016, -.04, .53, -.016, -.04, .62, 0xc4cacc); m.quad(.016, -.2, .66, -.016, -.2, .66, -.016, -.04, .62, .016, -.04, .62, F); m.quad(-.016, -.2, .5, .016, -.2, .5, .016, -.04, .53, -.016, -.04, .53, F); m.quad(-.016, -.2, .66, .016, -.2, .66, .016, -.2, .5, -.016, -.2, .5, 0xe0e4e4); });
  it('pe_de_cabra', m => { m.caixa(0, -.016, .2, .032, .032, .68, 0xb03a28, { base: true }); m.empurra().mover(0, 0, .54).girarX(-.9).caixa(0, -.014, .05, .034, .03, .13, 0xb03a28, { base: true }).solta(); m.empurra().mover(0, 0, -.14).girarX(.3).caixa(0, -.012, -.05, .04, .02, .1, 0x8a2e20, { base: true }).solta(); });
  it('lanca', m => { m.caixa(0, -.016, .45, .032, .032, 1.5, 0x9a7448, { base: true }); m.caixa(0, -.02, 1.27, .012, .045, .26, 0xc4cacc, { base: true }); m.caixa(0, -.024, 1.14, .046, .05, .06, 0xc8b88a, { base: true }); });
  it('pistola', m => { m.caixa(0, .01, .09, .034, .046, .22, P, { base: true }); m.caixa(0, -.01, .08, .03, .022, .19, 0x34363a, { base: true }); m.empurra().girarX(.22).caixa(0, -.12, -.01, .032, .13, .055, 0x2c2622, { base: true }).solta(); m.caixa(0, -.045, .05, .012, .01, .06, P, { base: true }); m.caixa(0, .056, .185, .008, .012, .012, 0xd8d2c4); });
  it('revolver', m => { m.empurra().mover(0, .035, .06).girarX(Math.PI / 2).cilindro(0, 0, 0, .014, .013, .2, 6, F).solta(); m.empurra().mover(0, .022, .01).girarX(Math.PI / 2).cilindro(0, 0, 0, .03, .03, .06, 7, FE).solta(); m.caixa(0, -.005, .02, .026, .05, .12, F, { base: true }); m.empurra().girarX(.35).caixa(0, -.12, -.02, .03, .12, .05, 0x6a4028, { base: true }).solta(); m.caixa(0, .046, .25, .006, .014, .014, 0xd8d2c4); });
  it('escopeta', m => { m.empurra().mover(0, .03, .1).girarX(Math.PI / 2).cilindro(0, 0, 0, .017, .016, .62, 7, P).solta(); m.empurra().mover(0, -.004, .12).girarX(Math.PI / 2).cilindro(0, 0, 0, .015, .015, .46, 6, FE).solta(); m.caixa(0, -.02, .02, .044, .07, .22, 0x33353a, { base: true }); m.caixa(0, -.026, .36, .046, .05, .17, M, { base: true }); m.empurra().mover(0, -.01, -.09).girarX(.18).caixa(0, -.05, -.15, .04, .085, .32, M, { base: true }).solta(); });
  it('rifle', m => { m.empurra().mover(0, .022, .14).girarX(Math.PI / 2).cilindro(0, 0, 0, .012, .01, .66, 6, P).solta(); m.caixa(0, -.018, .06, .04, .056, .3, 0x33353a, { base: true }); m.caixa(0, -.026, .3, .042, .04, .32, M, { base: true }); m.empurra().mover(0, -.012, -.08).girarX(.16).caixa(0, -.05, -.16, .038, .08, .34, M, { base: true }).solta(); m.empurra().mover(0, .068, -.02).girarX(Math.PI / 2).cilindro(0, 0, 0, .02, .02, .22, 8, P).solta(); m.caixa(.03, .01, .0, .04, .012, .012, F, { base: true }); });
  it('fuzil', m => { m.caixa(0, -.016, .04, .044, .07, .34, 0x2f3236, { base: true }); m.caixa(0, -.012, .32, .046, .052, .24, 0x3a3e38, { base: true }); m.empurra().mover(0, .016, .42).girarX(Math.PI / 2).cilindro(0, 0, 0, .011, .011, .28, 6, P).solta(); m.empurra().mover(0, -.02, .1).girarX(-.2).caixa(0, -.17, 0, .028, .17, .06, P, { base: true }).solta(); m.empurra().girarX(.25).caixa(0, -.13, -.05, .032, .12, .045, P, { base: true }).solta(); m.caixa(0, -.03, -.24, .038, .1, .22, 0x2f3236, { base: true }); m.caixa(0, .054, .06, .02, .03, .16, P); m.caixa(0, .04, .43, .01, .05, .015, P); });
  it('molotov', m => ao(m, () => { m.loft([{ y: -.12, rx: .042 }, { y: .04, rx: .042 }, { y: .1, rx: .016 }, { y: .17, rx: .016 }], 8, { cor: 0x5f7a3a }); m.loft([{ y: .16, rx: .018 }, { y: .25, rx: .03 }], 5, { cor: 0xe0d6c0 }); }));
  it('granada', m => ao(m, () => { m.loft([{ y: -.05, rx: .026 }, { y: -.02, rx: .042 }, { y: .03, rx: .042 }, { y: .06, rx: .026 }], 8, { cor: 0x56603a }); m.cilindro(0, .06, 0, .016, .016, .03, 6, FE); m.caixa(.028, .0, 0, .01, .09, .018, F); }));
  it('sinalizador', m => ao(m, () => { m.cilindro(0, -.1, 0, .02, .02, .2, 7, 0xc8402c); m.cilindro(0, .1, 0, .021, .021, .04, 7, 0xe6e0d2); }));
  it('lanterna', m => ao(m, () => { m.cilindro(0, -.1, 0, .02, .02, .16, 7, P); m.loft([{ y: .06, rx: .022 }, { y: .12, rx: .034, ct: 0xfff0c0 }], 8, { cor: 0x34363a }); }));
  /* itens que ficam em pé */
  const lata = (c, c2) => m => { m.cilindro(0, 0, 0, .075, .075, .19, 10, 0xb9bcb8); m.cilindro(0, .025, 0, .078, .078, .14, 10, c, { topo: false, base: false }); m.cilindro(0, .07, 0, .0795, .0795, .05, 10, c2, { topo: false, base: false }); };
  it('enlatado', lata(0xc8402c, 0xf0e2b8)); it('feijao', lata(0x4a6a3a, 0xf0e2b8)); it('milho_lata', lata(0xe0b030, 0x3f6f4a)); it('sardinha', m => { m.loft([{ y: 0, rx: .13, rz: .08 }, { y: .05, rx: .13, rz: .08 }], 8, { cor: 0xc49a3a, q: .7 }); m.caixa(0, .05, 0, .16, .004, .09, 0x3f78a0); });
  it('biscoito', m => { m.empurra().mover(0, .06, -.13).girarX(Math.PI / 2).loft([{ y: 0, rx: .03 }, { y: .02, rx: .06 }, { y: .24, rx: .06 }, { y: .26, rx: .03 }], 8, { cor: 0xe08a2c }).solta(); m.caixa(0, .115, 0, .06, .006, .12, 0xf0e6cc); });
  it('barra', m => { m.caixa(0, 0, 0, .07, .03, .2, 0x7a3f8a); m.caixa(0, .03, 0, .05, .004, .1, 0xf0e2b8); });
  it('fruta', m => { m.r = criaSorteio(3); m.bolha(0, .09, 0, .1, .095, .1, 0xe09a2c, { seg: 7, an: 4, irr: .04 }); m.caixa(0, .17, 0, .015, .04, .015, 0x5a4030); m.caixa(.04, .19, 0, .07, .008, .035, 0x5f8a3a, { base: true }); });
  it('carne_crua', m => { m.r = criaSorteio(4); m.bolha(0, .06, 0, .15, .06, .1, 0xc05048, { seg: 7, an: 3, irr: .12 }); m.bolha(.02, .09, 0, .07, .035, .05, 0xe6b8a8, { seg: 5, an: 2 }); });
  it('carne_assada', m => { m.r = criaSorteio(4); m.bolha(0, .06, 0, .15, .06, .1, 0x7a4426, { seg: 7, an: 3, irr: .12 }); m.caixa(-.03, .11, 0, .012, .01, .12, 0x3a2216); m.caixa(.04, .11, 0, .012, .01, .12, 0x3a2216); });
  it('pao', m => { m.r = criaSorteio(5); m.bolha(0, .055, 0, .085, .06, .16, 0xd09a50, { seg: 7, an: 4, irr: .06 }); m.caixa(0, .11, 0, .02, .008, .2, 0xe8c890); });
  it('agua', m => { m.loft([{ y: 0, rx: .055 }, { y: .17, rx: .056 }, { y: .22, rx: .022 }, { y: .25, rx: .022 }], 8, { cor: 0x7fb6cc }); m.cilindro(0, .07, 0, .058, .058, .07, 8, 0xeef2f0, { topo: false, base: false }); m.cilindro(0, .25, 0, .025, .025, .025, 7, 0x3f78b0); });
  it('agua_suja', m => { m.loft([{ y: 0, rx: .055 }, { y: .17, rx: .056 }, { y: .22, rx: .022 }, { y: .25, rx: .022 }], 8, { cor: 0x8a7f50 }); m.cilindro(0, .25, 0, .025, .025, .025, 7, 0x5a5a4a); });
  it('refrigerante', m => { m.loft([{ y: 0, rx: .045 }, { y: .015, rx: .055 }, { y: .155, rx: .055 }, { y: .175, rx: .044, ct: 0xc4c8c8 }], 10, { cor: 0xb8322a }); m.cilindro(0, .06, 0, .0565, .0565, .04, 10, 0xf0e6cc, { topo: false, base: false }); });
  it('coco', m => { m.r = criaSorteio(6); m.bolha(0, .11, 0, .11, .12, .11, 0x6f9a44, { seg: 8, an: 4, irr: .04 }); m.caixa(0, .215, 0, .07, .015, .07, 0xf0ead8); m.caixa(.02, .22, 0, .01, .1, .01, 0xc8402c); });
  it('bandagem', m => { m.empurra().mover(0, .07, -.05).girarX(Math.PI / 2).loft([{ y: 0, rx: .07, ct: 0xd8d0bc }, { y: .1, rx: .07, ct: 0xd8d0bc }], 9, { cor: 0xf0eade }).solta(); m.caixa(.07, .002, .02, .1, .012, .1, 0xf0eade); });
  it('kit_medico', m => { m.caixa(0, 0, 0, .3, .19, .14, 0xc23a2c); m.caixa(0, .19, 0, .1, .025, .03, 0x3a3a3c); m.caixa(0, .04, .072, .04, .11, .004, 0xf4f0e4); m.caixa(0, .075, .072, .11, .04, .004, 0xf4f0e4); });
  it('antibiotico', m => { m.cilindro(0, 0, 0, .045, .045, .12, 8, 0xe08a30); m.cilindro(0, .03, 0, .047, .047, .06, 8, 0xf4f0e4, { topo: false, base: false }); m.cilindro(0, .12, 0, .05, .05, .035, 8, 0xf4f0e4); });
  it('analgesico', m => { m.caixa(0, 0, 0, .15, .05, .09, 0x3f8aa0); m.caixa(0, .05, 0, .11, .004, .05, 0xf4f0e4); });
  it('municao_pistola', m => { m.caixa(0, 0, 0, .15, .08, .1, 0xb8322a); m.caixa(0, .08, 0, .15, .012, .1, 0xd8c890); for (let i = 0; i < 3; i++) m.cilindro(-.045 + i * .045, .09, 0, .013, .009, .04, 6, 0xd0a040); });
  it('municao_escopeta', m => { m.caixa(0, 0, 0, .17, .09, .11, 0x2f5a46); for (let i = 0; i < 3; i++) { m.cilindro(-.05 + i * .05, .09, 0, .02, .02, .055, 7, 0xc8402c); m.cilindro(-.05 + i * .05, .085, 0, .021, .021, .015, 7, 0xd0a040); } });
  it('municao_rifle', m => { m.caixa(0, 0, 0, .17, .08, .12, 0x6a6a40); m.caixa(0, .08, 0, .17, .01, .12, 0xd8c890); for (let i = 0; i < 3; i++) m.cilindro(-.05 + i * .05, .085, 0, .012, .005, .075, 6, 0xd0a040); });
  it('madeira', m => { m.r = criaSorteio(7); for (let i = 0; i < 3; i++) m.caixa(-.09 + i * .09, (i % 2) * .035, 0, .08, .035, .46, corClara(0xb58a56, .88 + m.r() * .25), { base: true }); });
  it('metal', m => { m.caixa(0, 0, 0, .26, .012, .2, 0x9aa0a2); m.empurra().mover(.02, .014, .02).girarY(.5).caixa(0, 0, 0, .22, .012, .16, 0x868c8e).solta(); m.caixa(-.04, .026, 0, .04, .05, .22, 0x74797c); });
  it('pregos', m => { m.caixa(0, 0, 0, .13, .06, .1, 0xb58f5e, { c: { py: 0x4a3a2a } }); for (let i = 0; i < 6; i++) m.empurra().mover(-.04 + (i % 3) * .04, .06, -.02 + Math.floor(i / 3) * .04).girarZ((i - 2.5) * .25).caixa(0, 0, 0, .008, .05, .008, 0xc4c8c8).solta(); });
  it('pano', m => { m.caixa(0, 0, 0, .22, .03, .17, 0xc9b9a0); m.caixa(.01, .03, .005, .2, .028, .15, 0xb8503a); m.caixa(0, .058, 0, .19, .026, .15, 0xd8ccb4); });
  it('fita', m => { m.loft([{ y: 0, rx: .085 }, { y: .055, rx: .085 }], 11, { cor: 0x9aa0a2 }); m.loft([{ y: .056, rx: .05 }, { y: .058, rx: .05 }], 9, { cor: 0x5a4030 }); });
  it('gasolina', m => { m.caixa(0, 0, 0, .3, .36, .15, 0xc23a2c); m.caixa(0, .36, 0, .16, .04, .04, 0x9a2e22); m.cilindro(.1, .36, 0, .026, .022, .08, 7, 0x2a2a2c); m.empurra().mover(0, .18, .077).girarZ(.78).caixa(0, -.12, 0, .03, .24, .006, 0x9a2e22).girarZ(-1.56).caixa(0, -.12, 0, .03, .24, .006, 0x9a2e22).solta(); });
  it('polvora', m => { m.cilindro(0, 0, 0, .07, .07, .15, 9, 0x3a3e42); m.cilindro(0, .04, 0, .072, .072, .07, 9, 0xe0a030, { topo: false, base: false }); m.cilindro(0, .15, 0, .05, .05, .03, 8, 0x26282a); });
  it('garrafa', m => m.loft([{ y: 0, rx: .042 }, { y: .16, rx: .042 }, { y: .22, rx: .016 }, { y: .29, rx: .016 }], 8, { cor: 0x5f7a3a }));
  it('sementes', m => { m.caixa(0, 0, 0, .12, .16, .03, 0xe6dcc0); m.caixa(0, .03, .016, .09, .09, .003, 0x6f9a44); m.caixa(0, .05, .018, .03, .05, .003, 0xe08a2c); });
  it('legume', m => { m.r = criaSorteio(8); m.bolha(0, .07, 0, .055, .07, .055, 0xe07a2c, { seg: 7, an: 4, irr: .05 }); for (let i = 0; i < 4; i++) m.empurra().mover(0, .13, 0).girarY(i * 1.6).girarZ(.4).caixa(0, 0, 0, .02, .1, .01, 0x5f8a3a).solta(); });
  it('racao', m => { m.caixa(0, 0, 0, .2, .28, .09, 0xc8762c); m.caixa(0, .06, .046, .15, .15, .004, 0xf0e6cc); m.caixa(0, .1, .049, .07, .03, .004, 0x7a4a2a); });
  it('mochila', m => { m.loft([{ y: 0, rx: .16, rz: .1 }, { y: .3, rx: .17, rz: .11 }, { y: .4, rx: .11, rz: .08 }], 8, { cor: 0x5a6a3e, q: .6 }); m.caixa(0, .06, .1, .2, .16, .07, 0x4a5a34); m.caixa(0, .3, .02, .3, .05, .2, 0x3f4a2e); });
  it('mochila_grande', m => { m.loft([{ y: 0, rx: .2, rz: .13 }, { y: .42, rx: .2, rz: .14 }, { y: .54, rx: .13, rz: .1 }], 8, { cor: 0x3f5a70, q: .6 }); m.caixa(0, .06, .13, .24, .2, .08, 0x34495c); m.empurra().mover(-.2, .6, 0).girarZ(-Math.PI / 2).loft([{ y: 0, rx: .07 }, { y: .4, rx: .07 }], 8, { cor: 0xb8503a }).solta(); });
  it('colete', m => { m.loft([{ y: 0, rx: .17, rz: .1 }, { y: .26, rx: .18, rz: .11 }, { y: .36, rx: .1, rz: .08 }], 8, { cor: 0x4a5250, q: .65 }); for (const x of [-.07, .07]) m.caixa(x, .05, .1, .1, .1, .04, 0x3c4341); });
  it('ferramentas', m => { m.caixa(0, 0, 0, .36, .16, .18, 0xc23a2c); m.caixa(0, .16, 0, .34, .05, .16, 0xa83024); m.caixa(0, .21, 0, .18, .03, .03, 0x2a2a2c); m.caixa(0, .1, .092, .06, .04, .01, 0xc9b04a); });
})();

/* ---------- partes do corpo. O encaixe de cada parte fica na origem ---------- */
const CORPO = {};
(() => {
  const p = (n, f) => { CORPO[n] = modela(m => { m.tremor = .02; f(m); }); };
  const S = TINTA.sangue, B = 0xffffff;
  /* zumbi: branco onde a cor da roupa ou da pele entra por instância */
  p('quadril', m => m.loft([{ y: -.1, rx: .14, rz: .1, f: .8 }, { y: .02, rx: .165, rz: .112 }, { y: .09, rx: .155, rz: .105 }], 8, { cor: B, q: .7 }));
  p('tronco', m => {
    m.loft([{ y: -.02, rx: .152, rz: .102, f: .78 }, { y: .14, rx: .17, rz: .112, f: .92 }, { y: .3, rx: .2, rz: .124 }, { y: .4, rx: .185, rz: .11 }, { y: .47, rx: .075, rz: .07, c: 0xb8b8b8 }], 8, { cor: B, q: .68 });
    m.quad(-.09, .1, .118, .05, .08, .119, .07, .24, .128, -.05, .28, .129, 0x6a1512, .9, 1); m.tri(.02, .03, .112, .1, .02, .11, .07, .2, .124, 0x7a1a14); m.quad(.12, .3, -.118, .02, .33, -.12, .0, .2, -.122, .1, .16, -.118, 0x5e1410);
  });
  p('cabeca', m => {
    m.cilindro(0, -.02, 0, .055, .052, .09, 7, 0xd0d0d0);
    m.loft([{ y: .05, rx: .062, rz: .078, z: .014, f: .85 }, { y: .1, rx: .098, rz: .112, z: .01 }, { y: .19, rx: .112, rz: .128 }, { y: .27, rx: .104, rz: .12 }, { y: .33, rx: .06, rz: .075 }], 9, { cor: B, q: .85 });
    m.quad(-.045, .068, .124, .045, .068, .124, .04, .118, .132, -.04, .118, .132, 0x3a0c0a); m.caixa(0, .108, .128, .06, .012, .01, 0xd8d0b0, { base: true });
    for (const s of [-1, 1]) { m.caixa(s * .046, .185, .112, .052, .04, .02, 0x2a2622, { base: true }); m.extra = 210; m.caixa(s * .046, .196, .126, .022, .018, .01, 0xffd88a, { base: true }); m.extra = 0; m.caixa(s * .115, .16, 0, .02, .06, .04, 0xd8d8d8, { base: true }); }
    m.quad(-.018, .14, .13, .018, .14, .13, .012, .19, .132, -.012, .19, .132, 0x4a3a34); m.tri(.03, .06, .118, .09, .07, .08, .05, .15, .124, S);
  });
  p('braco', m => m.loft([{ y: -.29, rx: .044, f: .85 }, { y: -.1, rx: .055 }, { y: .03, rx: .058 }], 7, { cor: B, q: .85 }));
  p('antebraco', m => { m.loft([{ y: -.24, rx: .034, f: .9 }, { y: -.08, rx: .045 }, { y: .02, rx: .043 }], 7, { cor: B, q: .9 }); m.loft([{ y: -.33, rx: .03, rz: .022 }, { y: -.27, rx: .046, rz: .028 }, { y: -.23, rx: .034, rz: .026 }], 6, { cor: 0xe8e8e8 }); for (const x of [-.026, 0, .026]) m.caixa(x, -.4, .01, .017, .09, .018, 0xd0d0d0, { base: true }); m.caixa(0, -.37, .012, .07, .06, .02, 0x7a2a22, { base: true }); });
  p('coxa', m => m.loft([{ y: -.44, rx: .062, f: .82 }, { y: -.2, rx: .078 }, { y: .04, rx: .088 }], 7, { cor: B, q: .85 }));
  p('canela', m => { m.loft([{ y: -.4, rx: .046, f: .8 }, { y: -.14, rx: .062 }, { y: .02, rx: .06 }], 7, { cor: B, q: .85 }); m.caixa(0, -.475, .045, .098, .085, .25, 0x4a423c, { base: true }); });
  p('cabeloCurto', m => { m.loft([{ y: .17, rx: .118, rz: .11, z: -.026, f: .8 }, { y: .25, rx: .118, rz: .128, z: -.012 }, { y: .33, rx: .086, rz: .1, z: -.004 }, { y: .365, rx: .04, rz: .05 }], 9, { cor: B, q: .88, base: false }); });
  p('cabeloLongo', m => { m.loft([{ y: -.06, rx: .1, rz: .05, z: -.088, f: .7 }, { y: .12, rx: .122, rz: .07, z: -.066 }, { y: .2, rx: .124, rz: .12, z: -.024 }, { y: .33, rx: .088, rz: .1, z: -.004 }, { y: .37, rx: .04, rz: .05 }], 9, { cor: B, q: .88 }); });
  p('chapeuPalha', m => { m.loft([{ y: .27, rx: .25, f: .8 }, { y: .285, rx: .25 }], 11, { cor: 0xd9b868 }); m.loft([{ y: .28, rx: .125 }, { y: .4, rx: .1 }], 9, { cor: 0xe0c078 }); m.cilindro(0, .285, 0, .128, .124, .03, 9, 0x7a3a2a, { topo: false, base: false }); });
  p('capacete', m => { m.loft([{ y: .16, rx: .146, rz: .16, z: -.012, f: .8 }, { y: .27, rx: .142, rz: .154, z: -.006 }, { y: .35, rx: .1, rz: .11 }, { y: .385, rx: .04, rz: .045 }], 9, { cor: 0x59613e, q: .9 }); m.caixa(0, .2, .14, .2, .02, .05, 0x4e5636, { base: true }); });

  /* sobrevivente */
  CORPO.jogador = o => {
    const r = {}, q = (n, f) => { r[n] = modela(m => { m.tremor = .015; f(m); }); }, pele = o.pele, pl2 = corClara(pele, .88);
    q('quadril', m => { m.loft([{ y: -.1, rx: .135, rz: .1, f: .85 }, { y: .02, rx: .163, rz: .112 }, { y: .075, rx: .158, rz: .108 }], 8, { cor: o.calca, q: .7 }); m.loft([{ y: .055, rx: .166, rz: .116 }, { y: .095, rx: .164, rz: .114 }], 8, { cor: 0x3a2a20, q: .7 }); m.caixa(0, .058, .112, .05, .036, .012, 0xc9a94a, { base: true }); m.caixa(.165, -.05, .02, .05, .13, .1, 0x4a3628, { base: true }); });
    q('tronco', m => {
      m.loft([{ y: -.02, rx: .154, rz: .106, f: .84 }, { y: .14, rx: .168, rz: .114, f: .95 }, { y: .3, rx: .198, rz: .126 }, { y: .4, rx: .186, rz: .112 }, { y: .475, rx: .078, rz: .074 }], 8, { cor: o.blusa, q: .68 });
      if (o.xadrez) for (let k = 0; k < 4; k++) m.loft([{ y: .05 + k * .1, rx: [.164, .182, .2, .193][k], rz: [.112, .12, .129, .12][k] }, { y: .075 + k * .1, rx: [.166, .186, .202, .188][k], rz: [.114, .122, .129, .117][k] }], 8, { cor: o.xadrez, q: .68, topo: false, base: false });
      m.quad(-.045, .02, .117, .045, .02, .117, .05, .43, .115, -.05, .43, .115, o.camiseta, .9, 1); m.loft([{ y: .43, rx: .1, rz: .092 }, { y: .5, rx: .088, rz: .084 }], 8, { cor: corClara(o.blusa, .86), topo: false });
      /* mochila, tiras e colchonete enrolado */
      m.empurra().mover(0, .02, -.2); m.loft([{ y: 0, rx: .15, rz: .08, f: .8 }, { y: .3, rx: .16, rz: .095 }, { y: .41, rx: .12, rz: .07 }], 8, { cor: o.mochila, q: .6 }); m.caixa(0, .05, -.095, .2, .17, .06, corClara(o.mochila, .82), { base: true }); m.caixa(0, .27, -.02, .31, .04, .2, corClara(o.mochila, .7), { base: true });
      m.empurra().mover(-.19, .47, 0).girarZ(-Math.PI / 2).loft([{ y: 0, rx: .062, ct: 0xd8c8a0 }, { y: .38, rx: .062, ct: 0xd8c8a0 }], 8, { cor: o.rolo }).solta(); m.solta();
      for (const s of [-1, 1]) { m.quad(s * .1 - .02, .1, .124, s * .1 + .02, .1, .124, s * .1 + .02, .4, .122, s * .1 - .02, .4, .122, corClara(o.mochila, .6)); m.caixa(s * .1, .405, 0, .042, .03, .22, corClara(o.mochila, .6), { base: true }); }
    });
    q('cabeca', m => {
      m.cilindro(0, -.03, 0, .054, .05, .1, 8, pl2);
      m.loft([{ y: .05, rx: .056, rz: .072, z: .018, f: .9 }, { y: .09, rx: .088, rz: .104, z: .012 }, { y: .18, rx: .106, rz: .122 }, { y: .27, rx: .102, rz: .118 }, { y: .33, rx: .06, rz: .075 }], 10, { cor: pele, q: .88 });
      for (const s of [-1, 1]) { m.caixa(s * .043, .182, .116, .036, .022, .012, 0xf2ece0, { base: true }); m.caixa(s * .043, .183, .121, .018, .02, .01, 0x33241c, { base: true }); m.caixa(s * .043, .213, .114, .046, .01, .016, o.cabelo, { base: true }); m.caixa(s * .108, .155, -.004, .02, .05, .036, pl2, { base: true }); }
      m.quad(-.016, .132, .13, .016, .132, .13, .009, .185, .126, -.009, .185, .126, pl2); m.caixa(0, .13, .126, .03, .022, .022, pl2, { base: true }); m.caixa(0, .098, .115, .046, .008, .006, 0x8a4a40, { base: true });
      if (o.barba) m.loft([{ y: .045, rx: .062, rz: .078, z: .02 }, { y: .1, rx: .092, rz: .108, z: .013 }, { y: .125, rx: .096, rz: .108, z: .008 }], 10, { cor: o.cabelo, q: .88, topo: false });
      const h = o.cabelo;
      if (o.penteado === 'bone') { m.loft([{ y: .2, rx: .113, rz: .125, z: -.004, f: .85 }, { y: .29, rx: .108, rz: .122 }, { y: .345, rx: .07, rz: .082 }, { y: .36, rx: .02, rz: .02 }], 10, { cor: o.chapeu, q: .9, base: false }); m.empurra().mover(0, .225, .1).girarX(.12).loft([{ y: 0, rx: .092, rz: .1, z: .03 }, { y: .012, rx: .09, rz: .096, z: .03 }], 9, { cor: corClara(o.chapeu, .85) }).solta(); m.loft([{ y: .12, rx: .108, rz: .07, z: -.05 }, { y: .21, rx: .112, rz: .1, z: -.026 }], 9, { cor: h, topo: false, base: false }); }
      else if (o.penteado === 'rabo') { m.loft([{ y: .17, rx: .112, rz: .1, z: -.03, f: .85 }, { y: .25, rx: .114, rz: .126, z: -.008 }, { y: .33, rx: .082, rz: .098, z: -.002 }, { y: .36, rx: .03, rz: .04 }], 10, { cor: h, q: .9, base: false }); m.loft([{ y: -.06, rx: .02, rz: .02, z: -.19 }, { y: .1, rx: .045, rz: .042, z: -.19 }, { y: .24, rx: .04, rz: .036, z: -.155 }, { y: .29, rx: .024, rz: .024, z: -.12 }], 7, { cor: h }); m.cilindro(0, .25, -.135, .03, .03, .03, 7, 0xc8402c); }
      else if (o.penteado === 'coque') { m.r = criaSorteio(4); m.loft([{ y: .15, rx: .112, rz: .098, z: -.034, f: .85 }, { y: .25, rx: .115, rz: .127, z: -.008 }, { y: .33, rx: .084, rz: .1, z: -.002 }, { y: .362, rx: .03, rz: .04 }], 10, { cor: h, q: .9, base: false }); m.bolha(0, .37, -.05, .062, .055, .062, h, { seg: 7, an: 4, irr: .1 }); m.loft([{ y: .22, rx: .117, rz: .13, z: -.004 }, { y: .25, rx: .117, rz: .13, z: -.004 }], 10, { cor: o.chapeu, q: .9, topo: false, base: false }); }
      else { m.loft([{ y: .16, rx: .112, rz: .1, z: -.03, f: .85 }, { y: .25, rx: .115, rz: .127, z: -.008 }, { y: .335, rx: .088, rz: .104, z: 0 }, { y: .372, rx: .04, rz: .05 }], 10, { cor: h, q: .9, base: false }); }
    });
    q('braco', m => m.loft([{ y: -.29, rx: .045, f: .88 }, { y: -.1, rx: .056 }, { y: .035, rx: .062 }], 8, { cor: o.blusa, q: .85 }));
    q('antebraco', m => { if (o.mangaCurta) m.loft([{ y: -.24, rx: .035, f: .92 }, { y: -.08, rx: .044 }, { y: .02, rx: .042 }], 8, { cor: pele, q: .9 }); else { m.loft([{ y: -.13, rx: .046, f: .92 }, { y: .02, rx: .047 }], 8, { cor: o.blusa, q: .88 }); m.loft([{ y: -.24, rx: .034 }, { y: -.12, rx: .04 }], 8, { cor: pele }); } m.loft([{ y: -.34, rx: .036, rz: .03 }, { y: -.285, rx: .044, rz: .034 }, { y: -.23, rx: .036, rz: .03 }], 7, { cor: 0x3f3a36 }); m.caixa(.0, -.31, .035, .03, .06, .025, pl2, { base: true }); m.loft([{ y: -.235, rx: .041 }, { y: -.205, rx: .041 }], 8, { cor: o.pulseira || 0x2a2a2c, topo: false, base: false }); });
    q('coxa', m => m.loft([{ y: -.44, rx: .062, f: .86 }, { y: -.2, rx: .078 }, { y: .04, rx: .09 }], 8, { cor: o.calca, q: .85 }));
    q('canela', m => { m.loft([{ y: -.4, rx: .052, f: .82 }, { y: -.16, rx: .062 }, { y: .02, rx: .061 }], 8, { cor: o.calca, q: .85 }); m.loft([{ y: -.4, rx: .058 }, { y: -.27, rx: .06 }], 8, { cor: o.bota, q: .85, topo: false }); m.caixa(0, -.455, .045, .1, .075, .255, o.bota, { base: true }); m.caixa(0, -.478, .046, .108, .03, .27, 0x2a2624, { base: true }); m.caixa(0, -.05, .056, .08, .09, .02, corClara(o.calca, .8), { base: true }); });
    return r;
  };
  /* cachorro caramelo */
  const K = 0xc98a48, K2 = 0xe2b078, K3 = 0x9a6430;
  p('cao_corpo', m => { m.empurra().girarX(Math.PI / 2); m.loft([{ y: -.3, rx: .085, rz: .1 }, { y: -.18, rx: .11, rz: .12 }, { y: .1, rx: .115, rz: .13, z: .01 }, { y: .24, rx: .11, rz: .13 }, { y: .34, rx: .07, rz: .08, z: -.03 }], 8, { cor: K }); m.solta(); m.caixa(0, -.13, .05, .1, .03, .36, K2, { base: true }); m.quad(-.06, -.06, .325, .06, -.06, .325, .05, .06, .34, -.05, .06, .34, K2); m.loft([{ y: .05, rx: .085, rz: .1, z: .3 }, { y: .085, rx: .085, rz: .1, z: .3 }], 8, { cor: 0xb8322a, topo: false, base: false }); });
  p('cao_cabeca', m => { m.empurra().girarX(Math.PI / 2 - .1); m.loft([{ y: -.06, rx: .075, rz: .075 }, { y: .02, rx: .092, rz: .09 }, { y: .1, rx: .078, rz: .075, z: .01 }, { y: .13, rx: .045, rz: .042, z: .03, c: K2 }, { y: .24, rx: .032, rz: .03, z: .036 }], 8, { cor: K }); m.solta(); m.caixa(0, -.005, .238, .034, .028, .02, 0x1e1a18, { base: true }); for (const s of [-1, 1]) { m.caixa(s * .046, .04, .085, .02, .024, .016, 0x1e1a18, { base: true }); m.empurra().mover(s * .07, .075, -.02).girarZ(-s * .5).loft([{ y: -.01, rx: .034, rz: .018 }, { y: .06, rx: .026, rz: .012 }, { y: .11, rx: .008, rz: .006, z: .02 }], 5, { cor: K3 }).solta(); } });
  p('cao_perna', m => { m.loft([{ y: -.34, rx: .026 }, { y: -.16, rx: .03 }, { y: .02, rx: .05, rz: .06 }], 6, { cor: K }); m.caixa(0, -.37, .015, .06, .04, .08, K2, { base: true }); });
  p('cao_rabo', m => m.loft([{ y: 0, rx: .03 }, { y: .14, rx: .028, z: -.03 }, { y: .28, rx: .012, z: .01, c: K2 }], 6, { cor: K }));
})();
