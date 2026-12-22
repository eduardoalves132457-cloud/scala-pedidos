'use strict';
/* Modelos 3D feitos por código. Todos nascem em (0,0,0), apoiados no chão, com a frente para +z. */

const TINTA = {
  terra: 0x9a5535, poeira: 0xb07a4e, asfalto: 0x55545a, calcada: 0xa8a196, meiofio: 0xcfc9ba, faixa: 0xe8dfc8, faixaAmarela: 0xd9a92e,
  capim: 0x7f8f45, capimSeco: 0xa79a52, capimVivo: 0x628240, mata: 0x55683a, areia: 0xc9b387,
  tronco: 0x6b4f3a, troncoClaro: 0x9c8468, folha: 0x4f7a3a, folhaEscura: 0x3b6236, folhaClara: 0x7d9a45, amarelo: 0xf0b91c, roxo: 0xb45aa6, seco: 0x7b6a58,
  telha: 0xb8573a, telhaVelha: 0x8f4a36, concreto: 0x9c978c, ferro: 0x5d6266, ferrugem: 0x8a4b2e, madeira: 0x8d6540, madeiraEscura: 0x5e4129, madeiraClara: 0xb58b58,
  vidro: 0x2c3f47, pneu: 0x26262a, preto: 0x1c1c20, branco: 0xe9e4d6, osso: 0xe8dcc0, sangue: 0x7a1712,
};

const MODELOS = {};   // natureza e objetos do cenário
const MOVEIS = {};    // {md, w, d, h, guarda}
const VEICULOS = {};
const ITENS3D = {};   // o que aparece na mão, no chão e nos ícones da mochila

/* face dupla para folhas finas; vento diferente em cada ponta */
function folha(m, a, b, c, cor, fa, fb, fc, va, vb, vc) {
  const p = v => { const k = m.n; m.cor[(k - 3) * 4 + 3] = v[0]; m.cor[(k - 2) * 4 + 3] = v[1]; m.cor[(k - 1) * 4 + 3] = v[2]; };
  m.tri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], cor, fa, fb, fc); p([va, vb, vc]);
  m.tri(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2], cor, fa * .86, fc * .86, fb * .86); p([va, vc, vb]);
}

/* ---------- natureza ---------- */
(() => {
  const arvore = (sem, h, copa, corCopa, corTronco, o = {}) => modela(m => {
    const r = criaSorteio(sem); m.r = r;
    const tx = r.entre(-.35, .35), tz = r.entre(-.35, .35), esp = o.esp || .2, hc = h * (o.alto || .62);
    m.loft([{ y: -.4, rx: esp * 1.45, f: .6 }, { y: .35, rx: esp, f: .8, x: tx * .1, z: tz * .1 }, { y: hc * .6, rx: esp * .72, x: tx * .6, z: tz * .6 }, { y: hc * 1.12, rx: esp * .36, x: tx, z: tz }], 6, { cor: corTronco });
    m.extra = 78;
    const n = o.bolhas || 4;
    m.bolha(tx, hc + copa * .42, tz, copa, copa * .74, copa, corCopa, { seg: 7, an: 4, irr: .2, f0: .55, f1: 1.18 });
    for (let i = 0; i < n - 1; i++) {
      const a = r() * TAU + i * TAU / (n - 1), d = copa * r.entre(.62, .85), s = copa * r.entre(.5, .68);
      m.bolha(tx + Math.cos(a) * d, hc + copa * r.entre(.05, .5), tz + Math.sin(a) * d, s, s * .76, s, corClara(corCopa, r.entre(.9, 1.1)), { seg: 6, an: 3, irr: .2, f0: .55, f1: 1.12 });
    }
  });
  MODELOS.arvores = [arvore(11, 5.6, 1.9, TINTA.folha, TINTA.tronco), arvore(12, 6.8, 2.2, TINTA.folhaEscura, TINTA.tronco, { bolhas: 5 }), arvore(13, 4.8, 1.7, TINTA.folhaClara, TINTA.troncoClaro), arvore(14, 7.6, 2.5, 0x4a6e38, TINTA.tronco, { bolhas: 5, esp: .27 })];
  MODELOS.mangueira = arvore(15, 7.4, 3.2, 0x37592f, 0x5a4333, { bolhas: 6, esp: .4, alto: .5 });
  MODELOS.ipes = [arvore(21, 6.4, 1.95, TINTA.amarelo, 0x5f4a3b, { bolhas: 5 }), arvore(22, 6.8, 2.0, TINTA.roxo, 0x5f4a3b, { bolhas: 5 })];
  MODELOS.eucalipto = [31, 32].map(s => modela(m => {
    const r = criaSorteio(s); m.r = r; const h = r.entre(11, 14), tx = r.entre(-.5, .5);
    m.loft([{ y: -.4, rx: .22, f: .7 }, { y: h * .4, rx: .15, x: tx * .3 }, { y: h * .86, rx: .07, x: tx }], 6, { cor: 0xbfae94 });
    m.extra = 100;
    for (let i = 0; i < 4; i++) { const a = r() * TAU, y = h * (.56 + i * .13), s = 1.75 - i * .22; m.bolha(tx * .8 + Math.cos(a) * .6, y, Math.sin(a) * .6, s, s * .85, s, 0x66835a, { seg: 6, an: 3, irr: .28, f0: .6 }); }
  }));
  MODELOS.coqueiro = [41, 42].map(s => modela(m => {
    const r = criaSorteio(s), h = r.entre(6.2, 8), tx = r.entre(.5, 1.3); m.r = r;
    m.loft([{ y: -.3, rx: .24, f: .7 }, { y: .4, rx: .17, x: 0 }, { y: h * .4, rx: .13, x: tx * .22 }, { y: h * .75, rx: .115, x: tx * .62 }, { y: h, rx: .1, x: tx }], 6, { cor: 0x8c7558 });
    m.extra = 0; m.bolha(tx, h - .1, 0, .3, .26, .3, 0x6d7a34, { seg: 6, an: 3 });
    const N = 10;
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU + r() * .3, L = r.entre(2.2, 2.9), sobe = r.entre(.1, .75), c = Math.cos(a), s = Math.sin(a), px = -s, pz = c;
      let ant = null;
      for (let k = 0; k <= 4; k++) {
        const t = k / 4, d = L * t, y = h + sobe * t * 1.6 - 2.3 * t * t, w = (.12 + .4 * Math.sin(Math.min(1, t * 1.25) * Math.PI * .8)) * (k === 4 ? .1 : 1);
        const p = { c: [tx + c * d, y, s * d], e: [tx + c * d + px * w, y - w * .55, s * d + pz * w], d: [tx + c * d - px * w, y - w * .55, s * d - pz * w], v: 20 + 90 * t };
        if (ant) {
          const cor = i % 3 ? 0x5c8238 : 0x73913f, f = .85 + t * .25;
          folha(m, ant.c, ant.e, p.e, cor, f, f * .8, f * .8, ant.v, ant.v, p.v); folha(m, ant.c, p.e, p.c, cor, f, f * .8, f, ant.v, p.v, p.v);
          folha(m, ant.c, p.d, ant.d, cor, f, f * .75, f * .75, ant.v, p.v, ant.v); folha(m, ant.c, p.c, p.d, cor, f, f, f * .75, ant.v, p.v, p.v);
        }
        ant = p;
      }
    }
  }));
  MODELOS.araucaria = modela(m => {
    const r = criaSorteio(51), h = 11; m.r = r;
    m.loft([{ y: -.4, rx: .34, f: .7 }, { y: h * .5, rx: .24 }, { y: h, rx: .14 }], 6, { cor: 0x6a5040 });
    m.extra = 45;
    for (let k = 0; k < 3; k++) {
      const y = h - k * .95, n = 6, L = 2.5 + k * .35;
      for (let i = 0; i < n; i++) { const a = i / n * TAU + k * .5, c = Math.cos(a), s = Math.sin(a); m.bolha(c * L, y + .55, s * L, .85, .4, .85, 0x3f6339, { seg: 6, an: 3, irr: .2 }); m.empurra().mover(0, y - .1, 0).girarY(-a).girarZ(.2).caixa(L / 2, 0, 0, L, .1, .1, 0x6a5040).solta(); }
    }
    m.bolha(0, h + .5, 0, 1.2, .55, 1.2, 0x486c3d, { seg: 7, an: 3 });
  });
  MODELOS.seca = [61, 62].map(s => modela(m => {
    const r = criaSorteio(s), h = r.entre(4, 5.4); m.r = r;
    m.loft([{ y: -.3, rx: .26, f: .7 }, { y: h * .5, rx: .15, x: .1 }, { y: h, rx: .04, x: .3 }], 5, { cor: TINTA.seco });
    for (let i = 0; i < 6; i++) { const y = h * r.entre(.4, .85), a = r() * TAU, L = r.entre(.8, 1.9); m.empurra().mover(.1, y, 0).girarY(a).girarZ(r.entre(-.95, -.45)).loft([{ y: 0, rx: .06 }, { y: L, rx: .015 }], 4, { cor: TINTA.seco }).solta(); }
  }));
  MODELOS.arbustos = [71, 72, 73].map((s, i) => modela(m => {
    const r = criaSorteio(s); m.r = r; m.extra = 45; const c = [0x5f7f3c, 0x748a3e, 0x4c6e38][i];
    m.bolha(0, .38, 0, .75, .5, .7, c, { seg: 6, an: 3, irr: .25 }); m.bolha(.5, .28, .3, .45, .36, .45, corClara(c, 1.12), { seg: 5, an: 3, irr: .25 });
    if (i === 1) for (let k = 0; k < 7; k++) { const a = r() * TAU, d = r() * .6; m.caixa(Math.cos(a) * d, .62 + r() * .2, Math.sin(a) * d, .09, .09, .09, 0xe2483c); }
  }));
  MODELOS.bananeira = modela(m => {
    const r = criaSorteio(81); m.r = r;
    for (let k = 0; k < 3; k++) {
      const x = [0, .7, -.5][k], z = [0, .4, .6][k], h = [2.2, 1.6, 1.3][k];
      m.extra = 0; m.loft([{ y: -.1, rx: .14, f: .8, x, z }, { y: h, rx: .07, x, z }], 6, { cor: 0x8a9a4a });
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + k, L = r.entre(1.3, 1.8), c = Math.cos(a), s = Math.sin(a), px = -s * .28, pz = c * .28; let ant = null;
        for (let q = 0; q <= 3; q++) { const t = q / 3, d = L * t, y = h + .75 * t * 1.7 - 1.25 * t * t, w = [.25, 1, .9, .12][q], p = [[x + c * d + px * w, y, z + s * d + pz * w], [x + c * d - px * w, y, z + s * d - pz * w], 20 + 80 * t]; if (ant) { const cr = 0x6b9440, f = .85 + t * .3; folha(m, ant[0], p[0], p[1], cr, f, f, f, ant[2], p[2], p[2]); folha(m, ant[0], p[1], ant[1], cr, f * .92, f * .92, f * .92, ant[2], p[2], ant[2]); } ant = p; }
      }
    }
  });
  MODELOS.capins = [91, 92, 93, 94].map((s, i) => modela(m => {
    const r = criaSorteio(s), cor = [0x8a9a48, 0xa69c50, 0x6f8a40, 0xb0a45c][i];
    for (let k = 0; k < 4; k++) { const a = r() * TAU, d = r() * .22, x = Math.cos(a) * d, z = Math.sin(a) * d, h = r.entre(.28, .62), b = a + 1.2, w = .055; folha(m, [x - Math.cos(b) * w, -.05, z - Math.sin(b) * w], [x + Math.cos(b) * w, -.05, z + Math.sin(b) * w], [x + Math.cos(a) * .16, h, z + Math.sin(a) * .16], cor, .74, .74, 1.25, 0, 0, 105); }
    for (let i = 0; i < m.n; i++) { m.nor[i * 4] = 0; m.nor[i * 4 + 1] = 127; m.nor[i * 4 + 2] = 0; }
  }));
  MODELOS.flor = modela(m => { const r = criaSorteio(95); for (let k = 0; k < 4; k++) { const a = r() * TAU, d = r() * .3, x = Math.cos(a) * d, z = Math.sin(a) * d, h = r.entre(.2, .38); folha(m, [x - .02, 0, z], [x + .02, 0, z], [x, h, z], 0x6f8a40, .7, .7, 1, 0, 0, 60); m.caixa(x, h, z, .07, .05, .07, 0xffffff); } });
  MODELOS.pedras = [101, 102, 103].map((s, i) => modela(m => { m.r = criaSorteio(s); m.bolha(0, .16 + i * .1, 0, .5 + i * .35, .34 + i * .24, .42 + i * .3, [0x8d8578, 0x7d776d, 0x94897a][i], { seg: 6, an: 3, irr: .24, f0: .55 }); }));
  MODELOS.milho = [111, 112].map(s => modela(m => {
    const r = criaSorteio(s), h = r.entre(1.7, 2.2); m.extra = 40;
    m.loft([{ y: -.05, rx: .03, f: .7 }, { y: h, rx: .015 }], 3, { cor: 0xa09a4c, topo: false, base: false });
    for (let i = 0; i < 5; i++) { const y = h * (.2 + i * .16), a = i * 2.4 + r(), c = Math.cos(a), sn = Math.sin(a); folha(m, [0, y, 0], [c * .34 - sn * .05, y + .24, sn * .34 + c * .05], [c * .66, y + .02, sn * .66], i > 2 ? 0x9aa04a : 0xb3a254, .8, 1, 1, 20, 70, 100); }
    m.extra = 90; m.caixa(0, h - .02, 0, .05, .24, .05, 0xc9a552);
  }));
  /* versões simples para ver de longe */
  const longe = (h, r, cor, tr) => modela(m => { m.r = criaSorteio(7); m.bolha(0, h, 0, r, r * .85, r, cor, { seg: 4, an: 2, irr: .1, f0: .6 }); if (tr) m.loft([{ y: 0, rx: .2 }, { y: h - r * .5, rx: .12 }], 3, { cor: TINTA.tronco, topo: false, base: false }); });
  MODELOS.longe = { arvore: longe(4.6, 2.3, 0xffffff, true), alta: longe(9.6, 1.9, 0xffffff, true), palma: longe(7, 1.7, 0xffffff, true), baixa: longe(1.2, 1.1, 0xffffff, false) };
})();

/* ---------- objetos do cenário ---------- */
(() => {
  const M = MODELOS;
  M.poste = modela(m => {
    m.loft([{ y: -.2, rx: .15 }, { y: 7.6, rx: .1 }], 6, { cor: 0xa09a8e });
    m.caixa(0, 6.9, 0, 1.9, .12, .12, 0x7a5c40, { base: true }); for (const x of [-.85, -.4, .4, .85]) m.caixa(x, 7.02, 0, .07, .16, .07, 0xd8d2c4);
  });
  M.transformador = modela(m => { m.cilindro(.36, 5.5, 0, .24, .24, .8, 8, 0x8e9496); m.caixa(.36, 6.3, 0, .1, .18, .1, 0xc9c2b2); });
  M.luminaria = modela(m => { m.empurra().mover(0, 6.3, .1).girarX(-.35).caixa(0, 0, .75, .07, .07, 1.5, 0x8a8c88, { base: true }).solta(); m.caixa(0, 6.78, 1.5, .22, .1, .5, 0x9a9c98, { base: true }); m.extra = 255; m.caixa(0, 6.74, 1.5, .17, .04, .42, 0xffdc9a, { base: true }); m.extra = 0; });
  M.luminariaApagada = modela(m => { m.empurra().mover(0, 6.3, .1).girarX(-.35).caixa(0, 0, .75, .07, .07, 1.5, 0x8a8c88, { base: true }).solta(); m.caixa(0, 6.74, 1.5, .22, .14, .5, 0x8a8c88, { base: true }); });
  M.orelhao = modela(m => {
    m.cilindro(0, 0, -.05, .06, .05, 1.2, 6, 0x9aa0a0);
    const seg = 9, an = 4, R = .52, P = (i, k) => { const t = -.35 * Math.PI + i / seg * 1.7 * Math.PI + Math.PI * .5 + Math.PI, f = k / an, y = 1.05 + f * 1.05, e = Math.sqrt(Math.max(0, 1 - Math.pow(f * 1.0, 3) * .98)); return [Math.cos(t) * R * e, y, Math.sin(t) * R * e]; };
    for (let k = 0; k < an; k++) for (let i = 0; i < seg; i++) { const a = P(i, k), b = P(i, k + 1), c = P(i + 1, k + 1), d = P(i + 1, k); m.quad(...a, ...b, ...c, ...d, 0x2f7fb0, .85, 1.05); m.quad(...d, ...c, ...b, ...a, 0xe0e4dc, .6, .75); }
    m.caixa(0, 1.15, -.36, .26, .4, .12, 0x3a3f44);
  });
  M.banco = modela(m => { for (const x of [-.7, .7]) m.caixa(x, 0, 0, .12, .42, .42, 0x9a948a); m.caixa(0, .42, 0, 1.8, .07, .46, 0xb0a99c, { base: true }); m.caixa(0, .62, -.2, 1.8, .34, .06, 0xb0a99c, { base: true }); });
  M.lixeira = modela(m => { m.cilindro(0, 0, 0, .24, .29, .8, 8, 0x3f6f58, { topo: false }); m.cilindro(0, .8, 0, .31, .2, .12, 8, 0x35604c); });
  M.sacos = modela(m => { m.r = criaSorteio(4); m.bolha(0, .22, 0, .36, .3, .34, 0x25262b, { seg: 6, an: 3 }); m.bolha(.5, .18, .2, .3, .24, .3, 0x2c2e36, { seg: 6, an: 3 }); m.bolha(.15, .2, .52, .3, .26, .28, 0x394258, { seg: 6, an: 3 }); });
  M.cacamba = modela(m => { m.loft([{ y: .15, rx: 1.15, rz: .62 }, { y: 1.25, rx: 1.6, rz: .82 }], 4, { cor: 0xc79a2c, ang: Math.PI / 4, topo: false }); m.caixa(0, .85, 0, 2, .1, 1, 0x6b5a48); });
  M.tambor = modela(m => { m.cilindro(0, 0, 0, .29, .29, .88, 9, 0xffffff); m.cilindro(0, .28, 0, .305, .305, .05, 9, 0xd8d8d8, { topo: false, base: false }); m.cilindro(0, .58, 0, .305, .305, .05, 9, 0xd8d8d8, { topo: false, base: false }); });
  M.pneus = modela(m => { for (let k = 0; k < 3; k++) m.cilindro(k * .04, k * .2, 0, .34, .34, .19, 9, TINTA.pneu); });
  M.caixote = modela(m => { m.caixa(0, 0, 0, .8, .74, .8, TINTA.madeiraClara); for (const s of [-1, 1]) { m.caixa(0, .04, s * .41, .84, .1, .04, TINTA.madeira); m.caixa(0, .6, s * .41, .84, .1, .04, TINTA.madeira); m.caixa(s * .41, .04, 0, .04, .1, .84, TINTA.madeira); m.caixa(s * .41, .6, 0, .04, .1, .84, TINTA.madeira); } });
  M.sacosAreia = modela(m => { m.r = criaSorteio(6); for (let k = 0; k < 3; k++) for (let i = 0; i < 5 - (k % 2); i++) m.bolha(-1 + i * .5 + (k % 2) * .25, .12 + k * .22, 0, .3, .15, .22, corClara(0xb7a47c, .9 + m.r() * .2), { seg: 6, an: 3, irr: .08 }); });
  M.arame = modela(m => { for (let i = 0; i < 9; i++) { const a = i * .7; m.empurra().mover(-1 + i * .25, .42, 0).girarX(a).caixa(0, -.4, 0, .02, .8, .02, 0x8b8f90).girarX(1.57).caixa(0, -.4, 0, .02, .8, .02, 0x8b8f90).solta(); } for (const x of [-1.1, 1.1]) { m.empurra().mover(x, 0, 0).girarX(.5).caixa(0, 0, 0, .06, .95, .06, TINTA.ferrugem).girarX(-1).caixa(0, 0, 0, .06, .95, .06, TINTA.ferrugem).solta(); } });
  M.cavalete = modela(m => { m.caixa(0, .72, 0, 1.7, .22, .05, 0xe9e4d6, { base: true }); for (let i = 0; i < 4; i++) m.caixa(-.64 + i * .43, .72, .03, .2, .22, .03, 0xc8402c); for (const x of [-.7, .7]) { m.empurra().mover(x, 0, 0).girarX(.2).caixa(0, 0, 0, .07, .95, .07, TINTA.madeira).girarX(-.4).caixa(0, 0, 0, .07, .95, .07, TINTA.madeira).solta(); } });
  M.cone = modela(m => { m.caixa(0, 0, 0, .4, .05, .4, 0x2b2b2e); m.cilindro(0, .05, 0, .15, .03, .62, 8, 0xe06a2a); m.cilindro(0, .3, 0, .102, .075, .12, 8, 0xeee6d6, { topo: false, base: false }); });
  M.fardo = modela(m => { m.empurra().mover(0, .6, -.6).girarX(Math.PI / 2).loft([{ y: 0, rx: .6, f: .9 }, { y: 1.2, rx: .6 }], 10, { cor: 0xc9a552 }).solta(); });
  M.toras = modela(m => { const L = 3.6; for (const [x, y] of [[-.55, .24], [0, .24], [.55, .24], [-.28, .68], [.28, .68], [0, 1.12]]) m.empurra().mover(x, y, -L / 2).girarX(Math.PI / 2).loft([{ y: 0, rx: .26, ct: 0xc79f6c }, { y: L, rx: .25, ct: 0xc79f6c }], 7, { cor: 0x74563c }).solta(); });
  M.tabuas = modela(m => { m.r = criaSorteio(8); for (let k = 0; k < 5; k++) for (let i = 0; i < 4; i++) m.caixa(-.48 + i * .32, k * .11, (m.r() - .5) * .2, .29, .09, 2.6, corClara(0xc09a64, .85 + m.r() * .3)); });
  M.barracaCamping = modela(m => { const c = 0xffffff; m.quad(-1.1, 0, 1.4, 0, 1.35, 1.4, 0, 1.35, -1.4, -1.1, 0, -1.4, c, .8, 1); m.quad(1.1, 0, -1.4, 0, 1.35, -1.4, 0, 1.35, 1.4, 1.1, 0, 1.4, c, .75, .95); m.tri(1.1, 0, -1.4, -1.1, 0, -1.4, 0, 1.35, -1.4, c, .7); m.tri(-1.1, 0, 1.38, -.25, 0, 1.38, 0, 1.35, 1.38, c, .7); m.tri(.25, 0, 1.38, 1.1, 0, 1.38, 0, 1.35, 1.38, c, .7); m.quad(-1, .02, 1.3, 1, .02, 1.3, 1, .02, -1.3, -1, .02, -1.3, 0x4a4440); m.quad(1.09, 0, -1.4, 0, 1.34, -1.4, 0, 1.34, 1.4, 1.09, 0, 1.4, 0x3a3632, .5, .5); m.quad(-1.09, 0, 1.4, 0, 1.34, 1.4, 0, 1.34, -1.4, -1.09, 0, -1.4, 0x3a3632, .5, .5); });
  M.barracaMilitar = modela(m => { const c = 0x6a7048, W = 2.6, L = 3.6, H = 2, T = 3.1; m.quad(-W, 0, -L, -W, 0, L, -W, H, L, -W, H, -L, c, .8, 1); m.quad(W, 0, L, W, 0, -L, W, H, -L, W, H, L, c, .8, 1); m.quad(-W - .1, H, L + .1, 0, T, L + .1, 0, T, -L - .1, -W - .1, H, -L - .1, c, .95, 1.1); m.quad(W + .1, H, -L - .1, 0, T, -L - .1, 0, T, L + .1, W + .1, H, L + .1, c, .9, 1.05); m.quad(W, 0, -L, -W, 0, -L, -W, H, -L, W, H, -L, c, .75, .9); m.tri(W, H, -L, -W, H, -L, 0, T, -L, c, .9); m.tri(-W, H, L, W, H, L, 0, T, L, c, .9); m.quad(-W, 0, L, -.8, 0, L, -.8, H, L, -W, H, L, c, .75, .9); m.quad(.8, 0, L, W, 0, L, W, H, L, .8, H, L, c, .75, .9); });
  M.caixaDagua = modela(m => { m.loft([{ y: 0, rx: .52 }, { y: .75, rx: .7 }], 10, { cor: 0x3d7fb8 }); m.loft([{ y: .75, rx: .74 }, { y: .92, rx: .5 }], 10, { cor: 0x3573a8 }); });
  M.parabolica = modela(m => { m.cilindro(0, 0, 0, .04, .04, .9, 5, 0x8a8c88); m.empurra().mover(0, .95, 0).girarX(.9).loft([{ y: 0, rx: .12 }, { y: .1, rx: .5 }, { y: .26, rx: .82 }], 10, { cor: 0xc9c9c2, topo: false }).loft([{ y: .27, rx: .8 }, { y: .12, rx: .48 }, { y: .03, rx: .05 }], 10, { cor: 0xa9aaa4, topo: false, base: false }).caixa(0, .1, 0, .03, .75, .03, 0x8a8c88).solta(); });
  M.cruz = modela(m => { m.caixa(0, 0, 0, .1, 1.05, .1, 0xd8d2c4); m.caixa(0, .66, 0, .6, .1, .1, 0xd8d2c4, { base: true }); });
  M.tumulo = modela(m => { m.caixa(0, 0, 0, .95, .42, 2, 0xb9b3a6); m.caixa(0, .42, 0, .8, .08, 1.85, 0xd0cabc); m.caixa(0, 0, -1.05, .9, 1.1, .16, 0xc4beb0); m.caixa(0, 1.1, -1.05, .09, .5, .09, 0xdedacb); m.caixa(0, 1.32, -1.05, .36, .09, .09, 0xdedacb, { base: true }); });
  M.trave = modela(m => { for (const x of [-2.6, 2.6]) m.caixa(x, 0, 0, .1, 2.1, .1, 0xe8e2d2); m.caixa(0, 2.1, 0, 5.3, .1, .1, 0xe8e2d2, { base: true }); for (const x of [-2.6, 2.6]) m.empurra().mover(x, 2.1, 0).girarX(-2.55).caixa(0, 0, 0, .05, 2.5, .05, 0xb8b2a4).solta(); });
  M.poco = modela(m => { m.loft([{ y: 0, rx: .8 }, { y: .8, rx: .74 }], 9, { cor: 0x9c8f7e, topo: false }); m.loft([{ y: .8, rx: .6 }, { y: .3, rx: .6 }], 9, { cor: 0x3a3a38, topo: false, base: false }); m.quad(-.5, .35, .5, .5, .35, .5, .5, .35, -.5, -.5, .35, -.5, 0x2f5560); for (const x of [-.75, .75]) m.caixa(x, .7, 0, .1, 1.3, .1, TINTA.madeira); m.empurra().mover(0, 1.95, 0).girarX(.65).caixa(0, 0, .35, 1.9, .06, .85, TINTA.telha, { base: true }).girarX(-1.3).caixa(0, 0, -.35, 1.9, .06, .85, TINTA.telha, { base: true }).solta(); m.empurra().mover(-.75, 1.5, 0).girarZ(-Math.PI / 2).loft([{ y: 0, rx: .07 }, { y: 1.5, rx: .07 }], 6, { cor: TINTA.madeiraClara }).solta(); });
  M.varal = modela(m => { for (const x of [-1.8, 1.8]) m.caixa(x, 0, 0, .07, 1.8, .07, TINTA.madeira); m.caixa(0, 1.7, 0, 3.6, .015, .015, 0xd8d8d0); const c = [0xe2e0d4, 0xb84a3a, 0x3f78a0, 0xe0b040]; for (let i = 0; i < 4; i++) { m.extra = 30; m.caixa(-1.3 + i * .85, 1.05 - (i % 2) * .2, 0, .55, .65 + (i % 2) * .2, .02, c[i], { base: true }); } m.extra = 0; });
  M.fogueira = modela(m => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; m.empurra().mover(Math.cos(a) * .48, 0, Math.sin(a) * .48).girarY(a).caixa(0, -.03, 0, .2, .19, .24, i % 2 ? 0x7d776d : 0x928a7c).solta(); } for (let i = 0; i < 5; i++) { m.empurra().mover(0, .05, 0).girarY(i * TAU / 5).girarZ(.55).caixa(.25, -.05, 0, .55, .09, .09, i % 2 ? 0x4a3526 : 0x33261e).solta(); } m.extra = 255; m.bolha(0, .1, 0, .2, .1, .2, 0xff7a2a, { seg: 5, an: 2 }); m.extra = 0; });
  M.placaRua = modela(m => { m.cilindro(0, 0, 0, .035, .035, 2.5, 5, 0x9aa0a0); });
  M.portico = modela(m => { for (const x of [-6.2, 6.2]) { m.caixa(x, 0, 0, .9, 5.6, .9, 0xe6dcc4); m.caixa(x, 0, 0, 1.2, .6, 1.2, 0x8f4a36); } m.caixa(0, 5.6, 0, 14.4, 1.3, .9, 0xe6dcc4, { base: true }); m.caixa(0, 6.9, 0, 14.9, .22, 1.3, TINTA.telha, { base: true }); });
  M.torreRadio = modela(m => {
    const H = 46, L = y => 1.7 * (1 - y / H) + .22; let ant = null;
    for (let k = 0; k <= 13; k++) { const y = H * k / 13, w = L(y), c = Math.floor(k / 2) % 2 ? 0xe6e0d2 : 0xc8442e; if (ant) for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = ant.w, q = w, e = .07; m.quad(x * p - e, ant.y, z * p + e, x * p + e, ant.y, z * p + e, x * q + e, y, z * q + e, x * q - e, y, z * q + e, c); m.quad(x * p + e, ant.y, z * p - e, x * p - e, ant.y, z * p - e, x * q - e, y, z * q - e, x * q + e, y, z * q - e, c); m.quad(x * p + e, ant.y, z * p + e, x * p + e, ant.y, z * p - e, x * q + e, y, z * q - e, x * q + e, y, z * q + e, c); m.quad(x * p - e, ant.y, z * p - e, x * p - e, ant.y, z * p + e, x * q - e, y, z * q + e, x * q - e, y, z * q - e, c); }
      if (ant) for (let s = 0; s < 4; s++) { const a = [[-1, -1], [1, -1], [1, 1], [-1, 1]][s], b = [[1, -1], [1, 1], [-1, 1], [-1, -1]][s], p = ant.w, q = w, e = .04; m.quad(a[0] * p, ant.y - e, a[1] * p, b[0] * q, y - e, b[1] * q, b[0] * q, y + e, b[1] * q, a[0] * p, ant.y + e, a[1] * p, c); m.quad(b[0] * q, y - e, b[1] * q, a[0] * p, ant.y - e, a[1] * p, a[0] * p, ant.y + e, a[1] * p, b[0] * q, y + e, b[1] * q, c); }
      ant = { y, w }; }
    m.cilindro(0, H, 0, .06, .03, 5, 5, 0xc8442e); m.extra = 255; m.caixa(0, H + 5, 0, .5, .5, .5, 0xff3322); m.extra = 0;
    for (const y of [30, 36]) m.empurra().mover(.7, y, .7).girarX(1.3).loft([{ y: 0, rx: .3 }, { y: .4, rx: 1 }], 9, { cor: 0xd8d4c8 }).solta();
  });
  M.silo = modela(m => { m.cilindro(0, 0, 0, 3.2, 3.2, 11, 14, 0xb9bcb8, { f0: .8 }); for (let y = 1; y < 11; y += 1.4) m.cilindro(0, y, 0, 3.26, 3.26, .12, 14, 0x9da09c, { topo: false, base: false }); m.loft([{ y: 11, rx: 3.4, f: .9 }, { y: 13.4, rx: .4 }], 14, { cor: 0xa7aaa6 }); m.caixa(3.3, 0, 0, .1, 11.5, .5, 0x7d807c); });
  M.chamine = modela(m => { m.loft([{ y: 0, rx: 2.1, f: .75 }, { y: 1.4, rx: 1.7 }, { y: 17, rx: 1.25 }, { y: 30, rx: 1.0 }], 10, { cor: 0xa35a40 }); for (const y of [8, 16, 24, 28.6]) m.cilindro(0, y, 0, 1.7 - y * .021, 1.7 - y * .021, .5, 10, 0xd8c8ae, { topo: false, base: false }); });
  M.moinho = modela(m => { for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.empurra().mover(x * .95, 0, z * .95).girarX(-z * .1).girarZ(x * .1).caixa(0, 0, 0, .1, 9.2, .1, 0x9a9c98).solta(); for (const y of [2.6, 5.2, 7.6]) { const w = 1.9 - y * .2; for (const s of [-1, 1]) { m.caixa(0, y, s * w / 2, w, .07, .07, 0x9a9c98, { base: true }); m.caixa(s * w / 2, y, 0, .07, .07, w, 0x9a9c98, { base: true }); } } m.caixa(0, 9.1, 0, .3, .3, .7, 0x8a8c88, { base: true }); for (let i = 0; i < 10; i++) m.empurra().mover(0, 9.25, .4).girarZ(i * TAU / 10).empurra().girarY(.4).caixa(0, .25, 0, .34, 1.2, .02, i % 2 ? 0xd8d4c8 : 0xc8442e, { base: true }).solta().solta(); m.caixa(0, 8.95, -1.1, .04, .6, 1.1, 0xc8442e, { base: true }); });
  M.cruzeiro = modela(m => { m.caixa(0, 0, 0, 3, .5, 3, 0xb9b3a6); m.caixa(0, .5, 0, 2, .5, 2, 0xc9c3b4); m.caixa(0, 1, 0, .45, 7, .45, 0xe6e0d0); m.caixa(0, 5.6, 0, 3.6, .45, .45, 0xe6e0d0, { base: true }); });
  M.coreto = modela(m => { m.loft([{ y: 0, rx: 3.4 }, { y: .7, rx: 3.4 }], 8, { cor: 0xd8cdb4 }); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i / 8 * TAU; m.caixa(Math.cos(a) * 3, .7, Math.sin(a) * 3, .14, 2.7, .14, 0xf0ebde); } m.loft([{ y: 3.4, rx: 3.9, f: .85 }, { y: 4.5, rx: 1.9 }, { y: 5.5, rx: .2 }], 8, { cor: 0x3f7f80 }); m.caixa(0, 5.4, 0, .08, .7, .08, 0xf0ebde); });
  M.fonte = modela(m => { m.loft([{ y: 0, rx: 2.2 }, { y: .55, rx: 2.2 }], 10, { cor: 0xc4bca8, topo: false }); m.loft([{ y: .55, rx: 1.95 }, { y: .2, rx: 1.95 }], 10, { cor: 0x9a9384, topo: false, base: false }); m.loft([{ y: .3, rx: 1.96 }, { y: .31, rx: 1.96 }], 10, { cor: 0x3f6f6c }); m.loft([{ y: .2, rx: .35 }, { y: 1.3, rx: .2 }, { y: 1.5, rx: .8 }, { y: 1.62, rx: .85 }], 8, { cor: 0xc4bca8 }); });
  M.bombaCombustivel = modela(m => { m.caixa(0, 0, 0, .7, .15, .5, 0xb8b2a4); m.caixa(0, .15, 0, .58, 1.5, .4, 0xe6e0d2, { c: { pz: 0xe6e0d2 } }); m.caixa(0, 1.65, 0, .66, .3, .46, 0x2f8a5a); m.caixa(0, 1.05, .21, .4, .35, .03, 0x22302c); m.caixa(.33, .7, 0, .08, .35, .1, 0x2a2a2e); });
  M.pontoOnibus = modela(m => { for (const x of [-1.7, 1.7]) m.caixa(x, 0, -.6, .12, 2.4, .12, 0x3f6f80); m.caixa(0, 2.4, 0, 4, .12, 1.7, 0x3f6f80, { base: true }); m.caixa(0, .45, -.45, 3, .08, .4, 0xb0a99c, { base: true }); m.caixa(0, .9, -.64, 3.3, 1.3, .04, 0x8fb0b4, { base: true }); });
  M.guarita = modela(m => { for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) m.caixa(x, 0, z, .2, 5.2, .2, TINTA.madeiraEscura); m.caixa(0, 3.6, 0, 3.2, .16, 3.2, TINTA.madeira, { base: true }); for (const s of [-1, 1]) { m.caixa(0, 3.76, s * 1.5, 3.2, .95, .1, 0x7b7a50, { base: true }); m.caixa(s * 1.5, 3.76, 0, .1, .95, 3.2, 0x7b7a50, { base: true }); } m.loft([{ y: 5.6, rx: 2.5, f: .9 }, { y: 6.5, rx: .1 }], 4, { cor: 0x5c6040, ang: Math.PI / 4 }); for (let y = .4; y < 3.6; y += .45) m.caixa(0, y, 1.72, .5, .06, .06, TINTA.madeiraClara); });
  M.container = modela(m => { m.tremor = .06; const W = 2.4, H = 2.5, L = 6; for (let i = 0; i < 12; i++) { const z = -L / 2 + (i + .5) * .5, d = i % 2 ? .04 : 0; for (const s of [-1, 1]) m.caixa(s * (W / 2 - d), 0, z, .08, H, .5, 0xffffff, { c: {} }); } m.caixa(0, H - .02, 0, W, .08, L, 0xe8e8e8); m.caixa(0, 0, -L / 2 + .04, W, H, .08, 0xf4f4f4); m.caixa(0, 0, L / 2 - .04, W, H, .08, 0xf4f4f4); for (const x of [-.8, -.3, .3, .8]) m.caixa(x, .15, L / 2 + .03, .05, H - .3, .05, 0xb8b8b8); });
  M.vagao = modela(m => { const L = 11; m.caixa(0, .95, 0, 2.7, .25, L, 0x3a3a3e, { base: true }); m.caixa(0, 1.2, 0, 2.7, 2.6, L, 0xffffff); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) m.caixa(s * 1.36, 1.2, -L / 2 + .6 + i * 1.22, .08, 2.6, .1, 0xd8d8d8); m.caixa(0, 3.8, 0, 2.9, .12, L + .2, 0xcfcfcf, { base: true }); for (const s of [-1, 1]) m.caixa(s * 1.4, 1.3, 0, .06, 2.3, 2.2, 0xc4c4c4); for (const z of [-L / 2 + 1.6, L / 2 - 1.6]) for (const dz of [-.65, .65]) for (const s of [-1, 1]) m.empurra().mover(s * .8, .45, z + dz).girarZ(Math.PI / 2).cilindro(0, -.07, 0, .45, .45, .14, 9, 0x4a4744).solta(); });
  M.corpo = [1, 2, 3].map(k => modela(m => {
    const r = criaSorteio(k * 31), p = [0x6f8f9f, 0xa85a48, 0x8a8a6a][k - 1], q = [0x3f4654, 0x4a4038, 0x5a6270][k - 1], pele = 0x9aa081;
    for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, u = (i + 1) / 9 * TAU, R = j => .72 + .3 * acasoDe(k, j % 9), f = R(i), g = R(i + 1); m.tri(0, .012, 0, Math.cos(u) * g, .012, Math.sin(u) * g, Math.cos(t) * f, .012, Math.sin(t) * f, 0x5a1512); } m.empurra().mover(0, .13, 0).girarX(-Math.PI / 2);
    m.loft([{ y: -.05, rx: .17, rz: .11 }, { y: .3, rx: .2, rz: .12 }, { y: .5, rx: .12, rz: .09 }], 6, { cor: p, q: .7 }); m.loft([{ y: .54, rx: .09, rz: .1 }, { y: .68, rx: .11, rz: .12 }, { y: .8, rx: .06, rz: .07 }], 6, { cor: pele });
    for (const s of [-1, 1]) { m.empurra().mover(s * .1, -.05, 0).girarZ(s * r.entre(.05, .4)).loft([{ y: -.85, rx: .055 }, { y: 0, rx: .085 }], 5, { cor: q }).solta(); m.empurra().mover(s * .22, .42, 0).girarZ(s * r.entre(.4, 2.2)).loft([{ y: -.58, rx: .035, c: pele }, { y: -.25, rx: .05, c: p }, { y: 0, rx: .055 }], 5, { cor: p }).solta(); }
    m.solta();
  }));
  M.caixaSuprimento = modela(m => { m.caixa(0, 0, 0, 1.5, .95, 1.1, 0x66704a, { base: true }); m.caixa(0, .95, 0, 1.56, .14, 1.16, 0x57603f, { base: true }); for (const x of [-.5, .5]) m.caixa(x, -.01, 0, .1, 1.12, 1.18, 0x3d4230); m.caixa(0, .4, .56, .5, .34, .02, 0xe8e2d2); m.caixa(0, .46, .575, .1, .22, .01, 0xc8402c); m.caixa(0, .52, .575, .24, .1, .01, 0xc8402c, { base: true }); });
  M.paraquedas = modela(m => { m.loft([{ y: 0, rx: 2.9, f: .85 }, { y: 1.1, rx: 2.4 }, { y: 1.9, rx: 1.3 }, { y: 2.2, rx: .3 }], 10, { cor: 0xe07a30, base: false }); m.loft([{ y: 2.1, rx: .3 }, { y: 1.8, rx: 1.25 }, { y: 1, rx: 2.35 }, { y: -.02, rx: 2.88 }].reverse().map(a => a), 10, { cor: 0xa85a28, base: false, topo: false }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.quad(Math.cos(a) * 2.8, 0, Math.sin(a) * 2.8, Math.cos(a) * 2.8 + .03, 0, Math.sin(a) * 2.8, .03, -3.4, 0, 0, -3.4, 0, 0xd8d2c4); m.quad(0, -3.4, 0, .03, -3.4, 0, Math.cos(a) * 2.8 + .03, 0, Math.sin(a) * 2.8, Math.cos(a) * 2.8, 0, Math.sin(a) * 2.8, 0xd8d2c4); } });
})();
