'use strict';
/* Prédios: planta (cômodos, portas, janelas, móveis) e a construção da malha com os colisores.
   A planta nasce da semente do prédio, então é sempre a mesma quando o jogador volta. */

const CASA = {
  fora: [0xe8dcc0, 0x9cc4bc, 0xe6b98a, 0xdcc870, 0xd99a8a, 0xa9bfd0, 0xe6e2d6, 0xb9c49a, 0xe0a868],
  barra: [0x8f4a36, 0x3f6f80, 0x6a7a4a, 0x7a5a48, 0x4a5a78, 0x9a6a3a],
  porta: [0x3f6f80, 0x7a4a2e, 0x4a6a48, 0x9a3a2a, 0x5a4a6a, 0x8a6a3a],
  dentro: [0xd8d0b8, 0xb8c8c0, 0xd8bca0, 0xc8c0d0, 0xd0c890],
};
const LUZ_DENTRO = .8, PISO_ALT = .12;

/* letreiros: um único desenho com todos os textos, usado como textura */
const Placas = (() => {
  const L = [
    ['PADARIA AURORA', 0xf0e2b8, 0x9a3a2a], ['FARMÁCIA POPULAR', 0xf4f0e4, 0xb8322a], ['MERCADO BOM DIA', 0xe0b030, 0x7a2018], ['BAR DO TONHO', 0x2f6f4a, 0xf4ecc8],
    ['PIZZARIA', 0xa82e22, 0xf6eccb], ['AÇOUGUE BOI GORDO', 0xf4f0e4, 0xa82e22], ['LANCHONETE', 0xe08a2c, 0x4a1c10], ['FERRAGENS', 0x3a4a54, 0xf0d890],
    ['PAPELARIA', 0x3f78a0, 0xf4f0e4], ['LOTÉRICA', 0x3a5a90, 0xf0d060], ['AGROPECUÁRIA', 0x5a7a3a, 0xf4ecc8], ['MODAS CIDA', 0xc890b0, 0x5a1c40],
    ['OFICINA', 0x2a2c30, 0xe07a2c], ['DELEGACIA', 0x3a4450, 0xf0ece0], ['HOSPITAL MUNICIPAL', 0xf4f2ea, 0x2f6a80], ['ESCOLA MUNICIPAL', 0xf0e6c8, 0x2f5a90],
    ['POSTO TREVO', 0x2f8a5a, 0xf4f0d8], ['CONVENIÊNCIA', 0xf4f0e4, 0x2f8a5a], ['ESTAÇÃO', 0x7a3a2a, 0xf0e2c0], ['SERRARIA', 0x6a4a30, 0xf0dcb0],
    ['USINA AURORA', 0xd8cdb4, 0x6a2c20], ['FAZENDA BOA VISTA', 0x7a4a2e, 0xf4e4bc], ['BEM-VINDO A SANTA AURORA', 0xe6dcc4, 0x7a3a28], ['BARBEARIA', 0xf4f0e4, 0x3a5a90],
    ['EXÉRCITO: PARE', 0x59613e, 0xf0e6c0], ['REPRESA  →', 0x2f6a4a, 0xf4f4ec], ['SANTA AURORA  ↑', 0x2f6a4a, 0xf4f4ec], ['SEM SAÍDA', 0xd8a82e, 0x241c10],
    ['!MORTOS AÍ DENTRO', 0, 0xb8281c], ['!ELES OUVEM', 0, 0x241f1c], ['!VOLTO LOGO, MÃE', 0, 0x2f4a80], ['!SÓ SAIA DE DIA', 0, 0xb8281c],
    ['!TEM ÁGUA NO POÇO', 0, 0x2f4a80], ['!NÃO ABRA', 0, 0x241f1c], ['!FAÇA SILÊNCIO', 0, 0xb8281c], ['!AINDA ESTAMOS VIVOS', 0, 0x2f6a4a],
  ];
  const COL = 4, LIN = 9, LC = 512, AC = 112; let textura;
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  function desenha() {
    const c = document.createElement('canvas'); c.width = COL * LC; c.height = LIN * AC; const x = c.getContext('2d');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    L.forEach(([t, f, l], i) => {
      const px = (i % COL) * LC, py = Math.floor(i / COL) * AC, pix = t[0] === '!'; x.save(); x.beginPath(); x.rect(px, py, LC, AC); x.clip();
      if (!pix) {
        x.fillStyle = hex(f); x.fillRect(px, py, LC, AC); x.strokeStyle = hex(l); x.lineWidth = 5; x.strokeRect(px + 9, py + 9, LC - 18, AC - 18);
        const r = criaSorteio(i * 77 + 3); for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(60,40,25,${r() * .16})`; const w = r() * 40; x.fillRect(px + r() * LC, py + r() * AC, w, r() * 26); }
      }
      const txt = pix ? t.slice(1) : t; let tam = pix ? 74 : 70; x.fillStyle = hex(l);
      do { x.font = `${pix ? 400 : 900} ${tam}px "Londrina Solid", "Arial Narrow", sans-serif`; tam -= 2; } while (x.measureText(txt).width > LC - 56 && tam > 20);
      if (pix) { x.translate(px + LC / 2, py + AC / 2); x.rotate((acasoDe(i, 5) - .5) * .06); x.fillText(txt, 0, 4); for (let k = 0; k < 7; k++) x.fillRect((acasoDe(i, k) - .5) * 380, 16, 3, 10 + acasoDe(i, k, 2) * 30); } else x.fillText(txt, px + LC / 2, py + AC / 2 + 5);
      x.restore();
    });
    textura = new THREE.CanvasTexture(c); textura.colorSpace = THREE.SRGBColorSpace; textura.anisotropy = 4; return textura;
  }
  const acha = t => { const i = L.findIndex(l => l[0] === t || l[0] === '!' + t); return i < 0 ? 0 : i; };
  const PIXOS = L.map((l, i) => l[0][0] === '!' ? i : -1).filter(i => i >= 0);
  const uv = i => { const u = (i % COL) / COL, v = 1 - (Math.floor(i / COL) + 1) / LIN, e = .002; return [u + e, v + e, u + 1 / COL - e, v + 1 / LIN - e]; };
  /* junta as placas de um pedaço do mundo numa malha só: {x,y,z,giro,w,h,i} */
  function malha(lista) {
    const n = lista.length, pos = new Float32Array(n * 18), nor = new Int8Array(n * 24), uvs = new Float32Array(n * 12), cor = new Uint8Array(n * 24).fill(255);
    for (let i = 0; i < n * 6; i++) cor[i * 4 + 3] = 0;
    lista.forEach((p, k) => {
      const c = Math.cos(p.giro), s = Math.sin(p.giro), w = p.w / 2, h = p.h / 2, [u0, v0, u1, v1] = uv(p.i), P = [[-w, -h, u0, v0], [w, -h, u1, v0], [w, h, u1, v1], [-w, -h, u0, v0], [w, h, u1, v1], [-w, h, u0, v1]];
      P.forEach((q, j) => { const a = (k * 6 + j) * 3, b = (k * 6 + j) * 4, d = (k * 6 + j) * 2; pos[a] = p.x + q[0] * c; pos[a + 1] = p.y + q[1]; pos[a + 2] = p.z - q[0] * s; nor[b] = s * 127; nor[b + 2] = c * 127; uvs[d] = q[2]; uvs[d + 1] = q[3]; });
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setAttribute('color', new THREE.BufferAttribute(cor, 4, true)); g.computeBoundingSphere(); return g;
  }
  return { desenha, acha, malha, PIXOS };
})();

/* ---------- planta ---------- */
const Planta = (() => {
  const EXT = .1, INT = .07;
  function comeca(b) {
    const W = b.w / 2, D = b.d / 2;
    return {
      paredes: [
        { eixo: 'x', fixo: D, a: -W, b: W, ext: 1, ab: [], lado: 'F' }, { eixo: 'x', fixo: -D, a: -W, b: W, ext: -1, ab: [], lado: 'T' },
        { eixo: 'z', fixo: W, a: -D, b: D, ext: 1, ab: [], lado: 'D' }, { eixo: 'z', fixo: -W, a: -D, b: D, ext: -1, ab: [], lado: 'E' }],
      comodos: [], moveis: [], ocup: [], zumbis: [], soltos: [],
    };
  }
  const area = c => (c.x1 - c.x0) * (c.z1 - c.z0);
  /* corta o retângulo em cômodos, sempre no lado mais comprido */
  function divide(P, R, n, min, r) {
    const cs = [R];
    while (cs.length < n) {
      cs.sort((a, b) => area(b) - area(a)); const c = cs.find(q => Math.max(q.x1 - q.x0, q.z1 - q.z0) > min * 2 + .2); if (!c) break;
      const lx = c.x1 - c.x0, lz = c.z1 - c.z0, emX = lx > lz, t = r.entre(.4, .6), L = emX ? lx : lz, corte = Math.round(limita(L * t, min, L - min) * 10) / 10;
      cs.splice(cs.indexOf(c), 1);
      if (emX) { const x = c.x0 + corte; cs.push({ x0: c.x0, x1: x, z0: c.z0, z1: c.z1 }, { x0: x, x1: c.x1, z0: c.z0, z1: c.z1 }); P.paredes.push({ eixo: 'z', fixo: x, a: c.z0, b: c.z1, ext: 0, ab: [] }); }
      else { const z = c.z0 + corte; cs.push({ x0: c.x0, x1: c.x1, z0: c.z0, z1: z }, { x0: c.x0, x1: c.x1, z0: z, z1: c.z1 }); P.paredes.push({ eixo: 'x', fixo: z, a: c.x0, b: c.x1, ext: 0, ab: [] }); }
    }
    P.comodos.push(...cs); return cs;
  }
  const vizinhos = (A, B) => {
    const e = .02;
    if (Math.abs(A.x1 - B.x0) < e || Math.abs(B.x1 - A.x0) < e) { const f = Math.abs(A.x1 - B.x0) < e ? A.x1 : A.x0, a = Math.max(A.z0, B.z0), b = Math.min(A.z1, B.z1); if (b - a > 1.45) return { eixo: 'z', fixo: f, a, b }; }
    if (Math.abs(A.z1 - B.z0) < e || Math.abs(B.z1 - A.z0) < e) { const f = Math.abs(A.z1 - B.z0) < e ? A.z1 : A.z0, a = Math.max(A.x0, B.x0), b = Math.min(A.x1, B.x1); if (b - a > 1.45) return { eixo: 'x', fixo: f, a, b }; }
    return null;
  };
  /* liga todos os cômodos com vãos, em ordem sorteada, e abre um ou outro a mais */
  function liga(P, r, extra = .2) {
    const cs = P.comodos, pai = cs.map((_, i) => i), raiz = i => pai[i] === i ? i : (pai[i] = raiz(pai[i])), pares = [];
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) { const v = vizinhos(cs[i], cs[j]); if (v) pares.push([r(), i, j, v]); }
    pares.sort((a, b) => a[0] - b[0]);
    for (const [, i, j, v] of pares) {
      const a = raiz(i), b = raiz(j); if (a === b && !r.chance(extra)) continue; pai[a] = b;
      const par = P.paredes.find(q => !q.ext && q.eixo === v.eixo && Math.abs(q.fixo - v.fixo) < .03 && q.a <= v.a + .03 && q.b >= v.b - .03); if (!par) continue;
      const m = r.entre(v.a + .72, v.b - .72); abre(P, par, m, 1.15, 0, 2.15, 'vao');
    }
  }
  function abre(P, par, p, w, y0, y1, t, o) {
    const v = Object.assign({ p, w, y0, y1, t }, o); par.ab.push(v);
    if (y0 < .5) { const f = 1.05, l = w / 2 + .18; P.ocup.push(par.eixo === 'x' ? { x0: p - l, x1: p + l, z0: par.fixo - f, z1: par.fixo + f, h: 9 } : { x0: par.fixo - f, x1: par.fixo + f, z0: p - l, z1: p + l, h: 9 }); }
    else P.ocup.push(par.eixo === 'x' ? { x0: p - w / 2, x1: p + w / 2, z0: par.fixo - .5, z1: par.fixo + .5, h: y0, janela: true } : { x0: par.fixo - .5, x1: par.fixo + .5, z0: p - w / 2, z1: p + w / 2, h: y0, janela: true });
    return v;
  }
  const paredeDe = (P, lado) => P.paredes.find(q => q.lado === lado);
  function janelas(P, o = {}) {
    for (const c of P.comodos) for (const q of P.paredes) {
      if (!q.ext || (o.lados && !o.lados.includes(q.lado))) continue;
      const toca = q.eixo === 'x' ? (Math.abs(q.fixo - c.z1) < .02 || Math.abs(q.fixo - c.z0) < .02) : (Math.abs(q.fixo - c.x1) < .02 || Math.abs(q.fixo - c.x0) < .02); if (!toca) continue;
      let ps = [[q.eixo === 'x' ? c.x0 : c.z0, q.eixo === 'x' ? c.x1 : c.z1]];
      for (const v of q.ab) ps = ps.flatMap(([a, b]) => v.p + v.w / 2 + .3 <= a || v.p - v.w / 2 - .3 >= b ? [[a, b]] : [[a, v.p - v.w / 2 - .3], [v.p + v.w / 2 + .3, b]]).filter(([a, b]) => b - a > 1.7);
      for (const [a, b] of ps) { const L = b - a, n = L > 5.4 ? 2 : 1; for (let i = 0; i < n; i++) { const p = a + L * (i + .5) / n, ban = c.tipo === 'banheiro'; abre(P, q, p, ban ? .7 : 1.25, ban ? 1.5 : 1, 2.1, 'janela'); } }
    }
  }
  const bate = (a, b, f = .04) => a.x0 < b.x1 + f && a.x1 > b.x0 - f && a.z0 < b.z1 + f && a.z1 > b.z0 - f;
  function cabe(P, q, h) { return !P.ocup.some(o => bate(q, o) && !(o.janela && h <= o.h + .05)); }
  /* encosta um móvel numa parede do cômodo */
  function encosta(P, c, nome, r, o = {}) {
    const M = MOVEIS[nome];
    for (let t = 0; t < (o.vezes || 16); t++) {
      const l = o.lado !== undefined ? o.lado : r.inteiro(0, 3), deitado = l > 1, comp = deitado ? c.z1 - c.z0 : c.x1 - c.x0, f = .14; if (comp < M.w + .3) continue;
      const u = r.entre(M.w / 2 + .16, comp - M.w / 2 - .16); let x, z, giro;
      if (l === 0) { x = c.x0 + u; z = c.z0 + M.d / 2 + f; giro = 0; } else if (l === 1) { x = c.x0 + u; z = c.z1 - M.d / 2 - f; giro = Math.PI; }
      else if (l === 2) { x = c.x0 + M.d / 2 + f; z = c.z0 + u; giro = Math.PI / 2; } else { x = c.x1 - M.d / 2 - f; z = c.z0 + u; giro = -Math.PI / 2; }
      if (poe(P, c, nome, x, z, giro, o)) return true;
    }
    return false;
  }
  function poe(P, c, nome, x, z, giro, o = {}) {
    const M = MOVEIS[nome], dt = Math.abs(Math.sin(giro)) > .7, w = (dt ? M.d : M.w) / 2, d = (dt ? M.w : M.d) / 2, q = { x0: x - w, x1: x + w, z0: z - d, z1: z + d, h: M.h };
    if (c && (q.x0 < c.x0 + .1 || q.x1 > c.x1 - .1 || q.z0 < c.z0 + .1 || q.z1 > c.z1 - .1)) return false;
    if (!o.forca && !cabe(P, q, M.h)) return false;
    P.ocup.push(q); P.moveis.push({ n: nome, x, z, giro }); return true;
  }
  const meio = c => [(c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2];
  function mobilia(P, c, r) {
    const E = (...ns) => { for (const n of ns) encosta(P, c, n, r); }, [mx, mz] = meio(c), g = r.chance(.5) ? 0 : Math.PI / 2;
    switch (c.tipo) {
      case 'sala': E('sofa', 'raque', 'estante'); if (area(c) > 15) { if (poe(P, c, 'mesa', mx, mz, g)) { poe(P, c, 'cadeira', mx + Math.cos(g) * .95, mz - Math.sin(g) * .95, g - Math.PI / 2); } } if (r.chance(.4)) E('comoda'); break;
      case 'quarto': E(r.chance(.6) ? 'cama' : 'camaSolteiro', 'guardaRoupa', 'criado'); if (r.chance(.4)) E('comoda'); break;
      case 'cozinha': E('geladeira', 'pia', 'fogao'); if (r.chance(.6)) E('armarioAlto'); if (area(c) > 11) poe(P, c, 'mesa', mx, mz, g); break;
      case 'banheiro': E('vaso', 'lavatorio'); break;
      case 'deposito': E('caixas', 'caixas', 'armarioAco'); break;
      case 'escritorio': E('escrivaninha', 'estante', 'armarioAco'); if (r.chance(.5)) E('escrivaninha'); break;
      case 'armas': E('armeiro', 'armeiro', 'armarioAco', 'caixaMilitar'); break;
      case 'cela': E('camaSolteiro', 'vaso'); break;
      case 'enfermaria': E('maca', 'maca', 'armarioRemedio', 'criado'); break;
      case 'remedios': E('armarioRemedio', 'armarioRemedio', 'armarioRemedio', 'escrivaninha'); break;
      case 'dormitorio': E('beliche', 'beliche', 'armarioAco'); break;
    }
    if (area(c) > 6) P.zumbis.push(meio(c));
  }

  const TIPOS = {
    casa(b, r) {
      const P = comeca(b), W = b.w / 2, D = b.d / 2, n = b.w * b.d > 84 ? 5 : b.w * b.d > 62 ? 4 : 3;
      const cs = divide(P, { x0: -W, x1: W, z0: -D, z1: D }, b.comodos || n, 2.3, r), F = paredeDe(P, 'F'), T = paredeDe(P, 'T');
      const frente = cs.filter(c => Math.abs(c.z1 - D) < .02).sort((a, b2) => area(b2) - area(a))[0]; frente.tipo = 'sala';
      const resto = cs.filter(c => c !== frente).sort((a, b2) => area(a) - area(b2)); ['banheiro', 'cozinha', 'quarto', 'quarto', 'quarto'].forEach((t, i) => { if (resto[i]) resto[i].tipo = cs.length < 4 && i === 0 ? 'cozinha' : cs.length < 4 ? 'quarto' : t; });
      abre(P, F, r.entre(frente.x0 + .95, frente.x1 - .95), 1.1, 0, 2.15, 'porta');
      const tras = cs.filter(c => Math.abs(c.z0 + D) < .02 && c.tipo !== 'banheiro'), pt = tras.find(c => c.tipo === 'cozinha') || tras[0];
      if (pt && r.chance(.62)) abre(P, T, r.entre(pt.x0 + .9, pt.x1 - .9), 1.1, 0, 2.15, 'porta');
      liga(P, r); janelas(P); for (const c of cs) mobilia(P, c, r); return P;
    },
    comercio(b, r) {
      const P = comeca(b), W = b.w / 2, D = b.d / 2, F = paredeDe(P, 'F'), fundo = b.semFundo ? 0 : Math.min(3, b.d * .28), zc = -D + fundo;
      const loja = { x0: -W, x1: W, z0: zc, z1: D, tipo: 'loja' }; P.comodos.push(loja);
      if (fundo) { P.paredes.push({ eixo: 'x', fixo: zc, a: -W, b: W, ext: 0, ab: [] }); P.comodos.push({ x0: -W, x1: W, z0: -D, z1: zc, tipo: 'deposito' }); abre(P, P.paredes[4], r.entre(-W + 1, W - 1), 1.15, 0, 2.15, 'vao'); }
      const larg = Math.min(2.5, b.w * .34), px = r.chance(.5) ? -b.w * .22 : b.w * .22; abre(P, F, px, larg, 0, 2.5, 'enrolar');
      abre(P, F, -px, Math.min(2.6, b.w * .32), .9, 2.4, 'vitrine');
      if (fundo && r.chance(.65)) abre(P, paredeDe(P, 'T'), r.entre(-W + 1, W - 1), 1.1, 0, 2.15, 'porta');
      const c = loja, [mx, mz] = meio(c), E = (...ns) => { for (const n of ns) encosta(P, c, n, r); }, fila = (nome, passo, giro = Math.PI / 2) => { const M = MOVEIS[nome]; for (let x = c.x0 + 1.5; x < c.x1 - 1.2; x += passo) for (let z = c.z0 + M.w / 2 + 1.2; z < c.z1 - M.w / 2 - 1.3; z += M.w + .02) poe(P, c, nome, x, z, giro); };
      const meioCheio = (nomes, passo, p) => { for (let x = c.x0 + 2.4; x < c.x1 - 2.2; x += passo) for (let z = c.z0 + 2.6; z < c.z1 - 2.6; z += passo) if (r.chance(p)) poe(P, c, r.um(nomes), x + r.entre(-.3, .3), z + r.entre(-.3, .3), r.um([0, Math.PI / 2])); };
      switch (b.ramo) {
        case 'padaria': E('balcao', 'freezer', 'prateleira'); poe(P, c, 'mesaBar', mx - 1, mz, 0); poe(P, c, 'mesaBar', mx + 1.4, mz + .6, 0); break;
        case 'farmacia': E('armarioRemedio', 'armarioRemedio', 'armarioRemedio', 'balcao'); poe(P, c, 'prateleira', mx, mz, 0); break;
        case 'bar': E('balcao', 'freezer', 'freezer'); if (b.w > 8) poe(P, c, 'sinuca', mx, mz, 0); poe(P, c, 'mesaBar', c.x0 + 1.4, c.z1 - 2, 0); poe(P, c, 'mesaBar', c.x1 - 1.4, mz, 0); break;
        case 'pizzaria': E('forno', 'balcao', 'freezer'); for (let i = 0; i < 4; i++) poe(P, c, 'mesaBar', c.x0 + 1.4 + (i % 2) * 2.2, mz + (i > 1 ? 1.4 : -.4), 0); break;
        case 'mercado': fila('prateleira', 2.5); E('balcao', 'balcao', 'freezer', 'freezer', 'caixas'); break;
        case 'ferragens': E('bancada', 'prateleira', 'caixas', 'armarioAco', 'balcao'); break;
        case 'oficina': E('bancada', 'bancada', 'armarioAco', 'caixas', 'armarioAco'); break;
        case 'agro': E('fardoRacao', 'fardoRacao', 'caixas', 'balcao', 'prateleira'); break;
        case 'roupas': E('guardaRoupa', 'guardaRoupa', 'comoda', 'balcao'); break;
        case 'galpao': E('bancada', 'armarioAco', 'caixas', 'caixas'); meioCheio(['paletes', 'estanteAco', 'maquina', 'caixas', 'paletes'], 3.6, .62); break;
        case 'celeiro': E('fardoRacao', 'fardoRacao', 'bancada', 'caixas'); meioCheio(['feno', 'feno', 'feno', 'paletes'], 2.4, .5); break;
        case 'quartel': E('armeiro', 'caixaMilitar', 'caixaMilitar', 'escrivaninha', 'armarioAco', 'beliche'); poe(P, c, 'mesa', mx - 1.4, mz, 0); poe(P, c, 'mesa', mx, mz, 0); poe(P, c, 'caixaMilitar', mx + 2.6, mz + .4, .2); break;
        case 'estacao': E('balcao', 'estante', 'armarioAco', 'prateleira'); for (const z of [-1, .5]) for (const x of [-4.5, -1.6, 1.6, 4.5]) poe(P, c, 'bancoIgreja', x, mz + z, Math.PI); break;
        default: E('balcao', 'estante', 'prateleira', 'estante');
      }
      if (P.comodos[1]) mobilia(P, P.comodos[1], r);
      janelas(P, { lados: b.semFundo ? 'DE' : 'T' }); P.zumbis.push([mx, mz + 1], [mx + 2, mz - 1]); return P;
    },
    delegacia(b, r) {
      const P = comeca(b), W = b.w / 2, D = b.d / 2, zc = .4, x1 = -W + b.w * .36, x2 = -W + b.w * .68;
      const cs = [{ x0: -W, x1: W, z0: zc, z1: D, tipo: 'recepcao' }, { x0: -W, x1: x1, z0: -D, z1: zc, tipo: 'armas' }, { x0: x1, x1: x2, z0: -D, z1: zc, tipo: 'escritorio' }, { x0: x2, x1: W, z0: -D, z1: zc, tipo: 'cela' }]; P.comodos.push(...cs);
      P.paredes.push({ eixo: 'x', fixo: zc, a: -W, b: W, ext: 0, ab: [] }, { eixo: 'z', fixo: x1, a: -D, b: zc, ext: 0, ab: [] }, { eixo: 'z', fixo: x2, a: -D, b: zc, ext: 0, ab: [] });
      abre(P, paredeDe(P, 'F'), 0, 1.6, 0, 2.3, 'porta'); abre(P, P.paredes[4], (x1 + x2) / 2, 1.15, 0, 2.15, 'vao'); abre(P, P.paredes[4], (x2 + W) / 2, 1.15, 0, 2.15, 'vao'); abre(P, P.paredes[5], -D / 2, 1.1, 0, 2.15, 'porta', { ferro: true }); abre(P, paredeDe(P, 'T'), (x1 + x2) / 2, 1.1, 0, 2.15, 'porta');
      janelas(P); encosta(P, cs[0], 'balcao', r); encosta(P, cs[0], 'escrivaninha', r); encosta(P, cs[0], 'armarioAco', r); for (const c of cs) mobilia(P, c, r); P.zumbis.push([-2, 3], [3, 3]); return P;
    },
    corredor(b, r) {   // hospital: corredor no meio, salas dos dois lados, recepção na frente
      const P = comeca(b), W = b.w / 2, D = b.d / 2, m = 1.5, n = Math.round(b.w / 5.8), L = b.w / n;
      P.comodos.push({ x0: -W, x1: W, z0: -m, z1: m, tipo: 'corredor' }); P.paredes.push({ eixo: 'x', fixo: m, a: -W, b: W, ext: 0, ab: [] }, { eixo: 'x', fixo: -m, a: -W, b: W, ext: 0, ab: [] });
      const cen = Math.floor(n / 2);
      for (let i = 0; i < n; i++) for (const s of [1, -1]) {
        const x0 = -W + i * L, x1 = x0 + L, rec = s > 0 && i === cen, c = s > 0 ? { x0, x1, z0: m, z1: D } : { x0, x1, z0: -D, z1: -m }; c.tipo = rec ? 'recepcao' : r.um(b.salas || ['enfermaria', 'enfermaria', 'remedios', 'escritorio', 'deposito']); P.comodos.push(c);
        if (i) P.paredes.push({ eixo: 'z', fixo: x0, a: c.z0, b: c.z1, ext: 0, ab: [] });
        abre(P, P.paredes[s > 0 ? 4 : 5], (x0 + x1) / 2 + r.entre(-.8, .8), rec ? 2.2 : 1.2, 0, 2.2, 'vao');
        if (rec) { abre(P, paredeDe(P, 'F'), (x0 + x1) / 2, 2, 0, 2.4, 'porta', { ferro: true }); }
      }
      abre(P, paredeDe(P, 'D'), 0, 1.2, 0, 2.2, 'porta', { ferro: true }); abre(P, paredeDe(P, 'E'), 0, 1.2, 0, 2.2, 'porta', { ferro: true });
      janelas(P); for (const c of P.comodos) { if (c.tipo === 'recepcao') { encosta(P, c, 'balcao', r); encosta(P, c, 'cadeira', r); encosta(P, c, 'cadeira', r); } else if (c.tipo === 'aula') { encosta(P, c, 'lousa', r, { lado: 2 }); for (let x = c.x0 + 2; x < c.x1 - .6; x += 1.15) for (let z = c.z0 + 1.3; z < c.z1 - .9; z += 1.1) if (r.chance(.8)) poe(P, c, 'carteira', x, z, -Math.PI / 2 + r.entre(-.1, .1)); encosta(P, c, 'estante', r); } mobilia(P, c, r); }
      P.zumbis.push([-W * .6, 0], [W * .5, 0], [0, 0]); return P;
    },
    igreja(b, r) {
      const P = comeca(b), D = b.d / 2, c = { x0: -b.w / 2, x1: b.w / 2, z0: -D, z1: D, tipo: 'nave' }; P.comodos.push(c);
      abre(P, paredeDe(P, 'F'), 0, 2, 0, 2.7, 'porta'); abre(P, paredeDe(P, 'D'), -D + 2, 1.1, 0, 2.15, 'porta');
      poe(P, c, 'altar', 0, -D + 2.4, 0); for (let z = -D + 6; z < D - 3.4; z += 1.35) for (const s of [-1, 1]) poe(P, c, 'bancoIgreja', s * 2.35, z, Math.PI);
      encosta(P, c, 'armarioAlto', r, { lado: 0 }); for (const l of ['D', 'E']) for (let z = -D + 5; z < D - 3; z += 4) abre(P, paredeDe(P, l), z, .9, 1.7, 4.4, 'vitral'); P.zumbis.push([0, 4], [0, -4], [1, 8]); return P;
    },
    cabana(b, r) { const P = comeca(b), W = b.w / 2, D = b.d / 2, c = { x0: -W, x1: W, z0: -D, z1: D, tipo: 'unico' }; P.comodos.push(c); abre(P, paredeDe(P, 'F'), r.entre(-W + 1, W - 1), 1.1, 0, 2.1, 'porta'); janelas(P); for (const n of ['camaSolteiro', 'fogao', 'armarioAlto', 'comoda', 'mesa', 'bancada']) encosta(P, c, n, r); P.zumbis.push([0, 0]); return P; },
  };
  return { de(b) { if (!b.planta) { b.planta = (TIPOS[b.planta0] || TIPOS.casa)(b, criaSorteio(b.sem)); } return b.planta; } };
})();

/* ---------- telhado ---------- */
function fazTelhado(M, w, d, y, alt, tipo, cor, corOitao, beiral = .55) {
  const vira = d > w; M.empurra(); if (vira) { M.girarY(Math.PI / 2);[w, d] = [d, w]; }
  const W = w / 2 + beiral, D = d / 2 + beiral, q = tipo === 'quatro' ? Math.min(w, d) / 2 : 0, cx = w / 2 - q + (q ? 0 : beiral), y0 = y - .1, n = Math.max(4, Math.round(D / .62));
  const agua = (A, B, C, E) => { for (let k = 0; k < n; k++) { const t = k / n, u = (k + 1) / n, f = (k % 2 ? .9 : 1.05) * (.9 + .12 * t), p = (a, b, s) => [mistura(a[0], b[0], s), mistura(a[1], b[1], s), mistura(a[2], b[2], s)], a = p(A, E, t), b = p(B, C, t), c = p(B, C, u), e = p(A, E, u); M.quad(...a, ...b, ...c, ...e, cor, f, f * 1.02); } M.quad(A[0], A[1] - .09, A[2], E[0], E[1] - .09, E[2], C[0], C[1] - .09, C[2], B[0], B[1] - .09, B[2], 0x6a4a38, .55, .5); M.quad(A[0], A[1] - .09, A[2], B[0], B[1] - .09, B[2], ...B, ...A, corClara(cor, .8)); };
  agua([-W, y0, D], [W, y0, D], [cx, y0 + alt, 0], [-cx, y0 + alt, 0]); agua([W, y0, -D], [-W, y0, -D], [-cx, y0 + alt, 0], [cx, y0 + alt, 0]);
  if (q) { agua([W, y0, D], [W, y0, -D], [cx, y0 + alt, 0], [cx, y0 + alt, 0]); agua([-W, y0, -D], [-W, y0, D], [-cx, y0 + alt, 0], [-cx, y0 + alt, 0]); }
  else for (const s of [-1, 1]) { const x = s * w / 2, z = d / 2, h = alt * (z / D); if (s > 0) M.tri(x, y, z, x, y, -z, x, y + h, 0, corOitao, .98, .98, 1); else M.tri(x, y, -z, x, y, z, x, y + h, 0, corOitao, .98, .98, 1); }
  M.caixa(0, y0 + alt - .06, 0, cx * 2 + .1, .13, .26, corClara(cor, .85), { base: true }); M.solta();
}

/* ---------- construção: escreve na malha M e devolve colisores, portas, recipientes ---------- */
function constroiPredio(b, M, S) {
  const P = Planta.de(b), c = Math.cos(b.giro), s = Math.sin(b.giro), H = b.h, mundo = (x, z) => [b.x + x * c + z * s, b.z - x * s + z * c];
  const col = (x, z, w, d, y0, y1, o) => { const [X, Z] = mundo(x, z); S.colisor(Object.assign({ x: X, z: Z, hw: w / 2, hd: d / 2, c, s, y0: b.y + y0, y1: b.y + y1 }, o)); };
  M.empurra().mover(b.x, b.y, b.z).girarY(b.giro); M.extra = 3;
  const fora = b.fora, barra = b.barra, dentro = corClara(b.dentro, LUZ_DENTRO), BA = .95, W = b.w / 2, D = b.d / 2;
  for (const q of P.paredes) {
    const esp = q.ext ? .2 : .13, emX = q.eixo === 'x', A = q.ext && !emX ? q.a + .1 : q.a, B = q.ext && !emX ? q.b - .1 : q.b;
    const trecho = (a, bb, y0, y1) => {
      if (bb - a < .03 || y1 - y0 < .03) return; const L = bb - a, m = (a + bb) / 2, solta = y1 >= H - .01;
      const peca = (ya, yb, cor) => { const o = { ao: ya < .1 ? .8 : 1, base: ya > .1 && ya > y0 - .01, sem: solta && yb >= H - .01 && b.telhado !== 'laje' ? 'C' : '', c: { ny: dentro, py: q.ext ? cor : dentro } }; if (emX) { o.c.pz = q.ext > 0 ? cor : dentro; o.c.nz = q.ext < 0 ? cor : dentro; o.c.px = o.c.nx = q.ext ? cor : dentro; M.caixa(m, ya, q.fixo, L, yb - ya, esp, cor, o); } else { o.c.px = q.ext > 0 ? cor : dentro; o.c.nx = q.ext < 0 ? cor : dentro; o.c.pz = o.c.nz = q.ext ? cor : dentro; M.caixa(q.fixo, ya, m, esp, yb - ya, L, cor, o); } };
      if (q.ext && y0 < BA && y1 > BA + .1) { peca(y0, BA, barra); peca(BA, y1, fora); } else peca(y0, y1, q.ext && y0 < BA - .05 ? barra : fora);
      if (emX) col(m, q.fixo, L, esp, y0, y1); else col(q.fixo, m, esp, L, y0, y1);
    };
    let ini = A;
    for (const v of q.ab.slice().sort((x, y) => x.p - y.p)) {
      const v0 = v.p - v.w / 2, v1 = v.p + v.w / 2; trecho(ini, v0, 0, H); trecho(v0 - .005, v1 + .005, 0, v.y0); trecho(v0 - .005, v1 + .005, v.y1, H); ini = v1;
      const px = emX ? v.p : q.fixo, pz = emX ? q.fixo : v.p, gl = emX ? (q.ext < 0 ? Math.PI : 0) : (q.ext < 0 ? -Math.PI / 2 : Math.PI / 2);
      if (v.t === 'porta' || v.t === 'enrolar') { const [X, Z] = mundo(px, pz); S.porta({ id: b.id + ':p' + S.portas.length, x: X, y: b.y + PISO_ALT * .5, z: Z, giro: b.giro + (emX ? 0 : Math.PI / 2), w: v.w, h: v.y1 - .06, enrolar: v.t === 'enrolar', ferro: !!v.ferro, cor: b.porta, predio: b, aberta: acasoDe(b.sem, S.portas.length, 9) < (v.t === 'enrolar' ? .5 : .28) }); }
      if (v.y0 > .5) {   // janela com grade, vitrine ou vitral
        const h = v.y1 - v.y0, cx = emX ? v.p : q.fixo, cz = emX ? q.fixo : v.p; M.empurra().mover(cx, v.y0, cz).girarY(gl);
        M.caixa(0, -.05, .04, v.w + .16, .07, .28, 0xcfc8b4, { base: true });
        if (v.t === 'janela') { const nb = Math.round(v.w / .24); for (let i = 1; i < nb; i++) M.caixa(-v.w / 2 + i * v.w / nb, 0, .06, .025, h, .025, 0x3a3c3e, { sem: 'C' }); M.caixa(0, h * .5, .06, v.w, .03, .025, 0x3a3c3e, { base: true }); if (acasoDe(b.sem, Math.round(v.p * 10), 4) < .75 && v.w > 1) for (const l of [-1, 1]) { M.caixa(l * (v.w / 2 + .3), 0, .13, .56, h, .045, b.porta, { base: true }); for (let i = 1; i < 5; i++) M.caixa(l * (v.w / 2 + .3), h * i / 5, .157, .46, .025, .012, corClara(b.porta, .7)); } }
        else if (v.t === 'vitral') { for (let i = 0; i < 4; i++) M.caixa((i % 2 ? .22 : -.22), h * (i > 1 ? .5 : 0), 0, .42, h * .48, .03, [0x7a3a8a, 0x3f78a0, 0xc8902c, 0x3f8a5a][i], { base: true }); }
        else { M.caixa(0, h - .32, .02, v.w, .32, .06, 0x8a8f90, { base: true }); for (const x of [-v.w / 2 + .03, 0, v.w / 2 - .03]) M.caixa(x, 0, .02, .05, h, .05, 0x5a5e60); }
        M.solta(); if (emX) col(v.p, q.fixo, v.w, .12, v.y0, v.y1, { grade: true }); else col(q.fixo, v.p, .12, v.w, v.y0, v.y1, { grade: true });
      }
    }
    trecho(ini, B, 0, H);
  }
  /* piso, teto e telhado */
  M.luz = LUZ_DENTRO;
  for (const k of P.comodos) {
    const cr = { banheiro: 0xc8d4d0, cozinha: 0xd8ccb0, quarto: 0xa87a50, sala: 0xb0845a, loja: 0xb8b0a0, corredor: 0xb8c0b8, nave: 0xa85a42 }[k.tipo] || 0xb0a896, nx = Math.max(1, Math.round((k.x1 - k.x0) / 1.6)), nz = Math.max(1, Math.round((k.z1 - k.z0) / 1.6)), dx = (k.x1 - k.x0) / nx, dz = (k.z1 - k.z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = k.x0 + i * dx, z = k.z0 + j * dz; M.quad(x, PISO_ALT, z + dz, x + dx, PISO_ALT, z + dz, x + dx, PISO_ALT, z, x, PISO_ALT, z, cr, (i + j) % 2 ? .97 : 1.03); }
  }
  M.quad(-W, H - .02, -D, W, H - .02, -D, W, H - .02, D, -W, H - .02, D, 0xd0c8b4, 1.2);
  M.luz = 1; col(0, 0, b.w, b.d, -.3, PISO_ALT, { piso: true });
  { const f = b.fundo || .5; M.caixa(0, -f, 0, b.w + .3, f + PISO_ALT - .02, b.d + .3, 0x9a9384, { ao: .7 }); }
  if (b.telhado === 'laje') {
    M.caixa(0, H - .02, 0, b.w, .16, b.d, 0x9a958a, { sem: 'FTDE' }); const p = b.platibanda || .55;
    M.caixa(0, H, D - .1, b.w, p, .2, fora); M.caixa(0, H, -D + .1, b.w, .4, .2, fora); M.caixa(W - .1, H, 0, .2, .4, b.d - .4, fora); M.caixa(-W + .1, H, 0, .2, .4, b.d - .4, fora);
    M.caixa(0, H + p, D - .1, b.w + .1, .07, .3, barra, { base: true });
    if (acasoDe(b.sem, 3) < .6) M.carimba(MODELOS.caixaDagua, W * .4, H + .14, -D * .35, 0, .95); if (acasoDe(b.sem, 4) < .4) M.carimba(MODELOS.parabolica, -W * .45, H + .14, 0, acasoDe(b.sem, 5) * 6);
    col(0, 0, b.w, b.d, H, H + .3, { teto: true });
  } else {
    fazTelhado(M, b.w, b.d, H, b.alt, b.telhado, b.telha, fora);
    if (acasoDe(b.sem, 4) < .3 && b.planta0 === 'casa') M.carimba(MODELOS.parabolica, W * .5, H + b.alt * .55, D * .1, acasoDe(b.sem, 5) * 6);
    col(0, 0, b.w + .8, b.d + .8, H, H + b.alt * .55, { teto: true });
  }
  if (b.varanda) { const v = 2.1; M.caixa(0, H - .32, D + v / 2, b.w * .8, .1, v + .3, b.telha, { base: true }); for (const x of [-b.w * .38, b.w * .38]) { M.caixa(x, 0, D + v - .1, .16, H - .32, .16, 0xe6e0d0); col(x, D + v - .1, .2, .2, 0, H); } M.caixa(0, -.4, D + v / 2 + .1, b.w * .8, .4 + PISO_ALT, v, 0xa89a88, { ao: .7 }); col(0, D + v / 2 + .1, b.w * .8, v, -.3, PISO_ALT, { piso: true }); }
  /* sobrado: andar de cima fechado, só visual */
  if (b.placa !== undefined) { const [X, Z] = mundo(0, D + .04), h = Math.min(1.15, (b.platibanda || .8) - .06), y = b.telhado === 'laje' ? H + (b.platibanda || .55) / 2 : H - .5; S.placas.push({ x: X, y: b.y + y, z: Z, giro: b.giro, w: Math.min(b.w * .86, h * 5.6), h, i: b.placa }); }
  if (acasoDe(b.sem, 8) < .3 && b.planta0 !== 'igreja') { const l = acasoDe(b.sem, 81) < .5 ? 1 : -1, [X, Z] = mundo(l * (W + .115), acasoDe(b.sem, 82) * 2 - 1); S.placas.push({ x: X, y: b.y + 1.5, z: Z, giro: b.giro + l * Math.PI / 2, w: 3.4, h: .74, i: Placas.PIXOS[Math.floor(acasoDe(b.sem, 83) * Placas.PIXOS.length)] }); }
  /* móveis */
  M.luz = LUZ_DENTRO * 1.12; let nr = 0;
  for (const m of P.moveis) {
    const F = MOVEIS[m.n]; M.carimba(F.md, m.x, PISO_ALT, m.z, m.giro);
    const [X, Z] = mundo(m.x, m.z), g = b.giro + m.giro; S.colisor({ x: X, z: Z, hw: F.w / 2 - .03, hd: F.d / 2 - .03, c: Math.cos(g), s: Math.sin(g), y0: b.y + (m.n === 'lousa' ? .8 : 0), y1: b.y + PISO_ALT + F.h, movel: true });
    if (F.guarda) S.interativos.push({ tipo: 'saque', id: b.id + ':r' + nr++, x: X, y: b.y + Math.min(F.h, 1.1), z: Z, tabela: F.guarda, nome: NOME_MOVEL[m.n] || NOME_MOVEL_EXTRA[m.n] || 'Móvel', fx: Math.sin(g), fz: Math.cos(g), prof: F.d / 2, nivel: b.nivel || 1 });
  }
  M.luz = 1; M.extra = 0; M.solta();
  for (const z of P.zumbis) { const [X, Z] = mundo(z[0], z[1]); S.moradores.push([X, Z, b]); }
}
const NOME_MOVEL = {
  guardaRoupa: 'Guarda-roupa', comoda: 'Cômoda', geladeira: 'Geladeira', fogao: 'Fogão', pia: 'Armário da pia', armarioAlto: 'Armário', estante: 'Estante', criado: 'Criado-mudo', lavatorio: 'Armário do banheiro', prateleira: 'Prateleira', balcao: 'Balcão', freezer: 'Freezer', armarioRemedio: 'Armário de remédios', escrivaninha: 'Escrivaninha', armarioAco: 'Armário de aço', armeiro: 'Armeiro', altar: 'Altar', bancada: 'Bancada', caixas: 'Caixas', paletes: 'Carga', forno: 'Forno a lenha', fardoRacao: 'Sacos de ração', caixaMilitar: 'Caixa do exército',
};
