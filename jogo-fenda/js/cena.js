'use strict';
// Cena: junta arena, lutadores, golpes, efeitos e câmera, e traduz os acontecimentos do motor em imagem e som.

const NOME_ST = { queima: 'Queimando', veneno: 'Envenenado', preso: 'Preso', lento: 'Lento', atordoa: 'Tonto', gelo: 'Congelado', encanto: 'Encantado', silencio: 'Sem especiais' };

class Cena {
  // op: {som, calmo, retratos}
  constructor(canvas, luta, arena, op = {}) {
    this.k = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.l = luta; this.som = op.som || null; this.fx = new Efeitos(); this.fx.calmo = !!op.calmo;
    this.at = luta.f.map(f => new Ator(f)); this.arena = arena; if (arena && arena.po) this.fx.chaoE = elem(arena.po);
    this.t = 0; this.cam = { x: 0, w: 1200, y: 0 }; this.V = { x0: 0, x1: 0, y0: 0, y1: 0, w: 0, h: 0 }; this.sup = 0; this.G = null; this.retrato = [null, null]; this.portais = []; this.fantasmas = []; this.aposta = 0; this.escuro = 0; this.placar = op.placar || null;
    this.medeTela(); this.camera(1); this.montaTelao();
  }
  medeTela() { this.W = this.k.width; this.H = this.k.height; this.retratoTela = this.W < this.H * 1.15; }
  troca(lado) { this.at[lado] = new Ator(this.l.f[lado]); this.retrato[lado] = null; this.montaTelao(); }
  montaTelao() { // telão da Arena Olímpica com os dois rostos
    if (!this.arena || this.arena.id !== 'olimpica') return; const k = tela(948, 330), c = k.getContext('2d'); this.l.f.forEach((f, i) => { const M = MUNDOS[f.def.mundo], x = i * 474; c.save(); c.beginPath(); if (i) { c.moveTo(510, 0); c.lineTo(948, 0); c.lineTo(948, 330); c.lineTo(438, 330); } else { c.moveTo(0, 0); c.lineTo(510, 0); c.lineTo(438, 330); c.lineTo(0, 330); } c.closePath(); c.clip(); c.fillStyle = i ? M.cor2 : M.cor; c.fillRect(0, 0, 948, 330); const r = tela(420, 330); desenhaRetrato(r.getContext('2d'), f.def, 420, 330, { zoom: 1.02, cx: .5, cy: .47, trocado: f.trocado }); if (i) { c.translate(948, 0); c.scale(-1, 1); } c.drawImage(r, 10, 0); c.restore(); });
    c.font = `56px ${FONTE_T}`; c.textAlign = 'center'; c.textBaseline = 'middle'; this.l.f.forEach((f, i) => { c.save(); c.translate(i ? 730 : 218, 292); const w = c.measureText(f.def.nome).width; c.scale(Math.min(1, 380 / w), 1); c.lineWidth = 13; c.lineJoin = 'round'; c.strokeStyle = '#120c28'; c.strokeText(f.def.nome, 0, 0); c.fillStyle = '#ffffff'; c.fillText(f.def.nome, 0, 0); c.restore(); }); this.arena.telao = k;
  }
  ator(f) { return this.at[f.lado]; }
  bustoDe(lado) { // retrato grande para a faixa do supremo, feito uma vez só
    const f = this.l.f[lado]; if (!this.retrato[lado]) { const k = this.retrato[lado] = tela(620, 560); desenhaRetrato(k.getContext('2d'), f.def, 620, 560, { zoom: .8, cx: .5, cy: .45, trocado: f.trocado, pose: { t: 8, n: [40, 30], f: [54, 6] } }); } return this.retrato[lado];
  }

  // ---------- um passo do motor já aconteceu: reagir ----------
  passo() {
    const l = this.l, fx = this.fx; this.t++; for (const e of l.eventos) { const fn = REAGE[e.n]; if (fn) fn(this, e.d, fx, l); if (this.som) this.som.evento(e.n, e.d, l); if (this.placar) this.placar.evento(e.n, e.d, l); }
    const parado = l.parada > 0 && !l.eventos.length; this.G = l.cinema && l.cinema.fase === 'vai' ? preparaSupremo(l, l.cinema, this.V) : null;
    if (!parado && !(l.cinema && l.cinema.fase === 'corte')) { for (const a of this.at) { a.passo(l, fx); this.rastros(a, l, fx); } if (this.G) passoSupremo(this.G, fx); }
    if (!parado || this.t % 3 === 0) fx.passo(); for (const p of this.portais) p.t++; this.portais = this.portais.filter(p => p.t < p.d);
    if (this.arena && this.arena.passo) this.arena.passo(this); this.sup += ((l.cinema && l.cinema.fase === 'vai' && l.cinema.t < l.cinema.D - 12 ? 1 : 0) - this.sup) * .2; this.escuro += ((l.cinema && l.cinema.fase === 'corte' ? 1 : 0) - this.escuro) * .3;
    this.camera(l.cinema ? .13 : .085);
  }
  // partículas contínuas de quem está lutando
  rastros(a, l, fx) {
    const f = a.f, t = a.t; if (f.oculto > 0) return; const alto = f.y - f.alt * (.2 + Math.random() * .7), px = f.x + (Math.random() - .5) * 46;
    if (f.st.queima && t % 4 === 0) fx.jorro(ELEM.fogo, px, alto, 1, { v: 1.5, sobe: 2, r: 12, d: 24, tp: 'chama' }); if (f.st.veneno && t % 7 === 0) fx.jorro(ELEM.veneno, px, alto, 1, { v: 1, sobe: 1, r: 11, d: 30, tp: 'bolha' });
    if (f.estado === 'corre' && t % 4 === 0) fx.poeira(f.x - f.dirCorre * 30, 1, -f.dirCorre, 1); if (f.estado === 'voa' && f.y < -30 && t % 4 === 0) fx.solta('fumo', f.x, f.y - 60, 0, 0, 13, 20, '#ffffff', { E: fx.chaoE || ELEM.vapor, g: 0 });
    for (const b of f.buffs) if (t % 6 === 0) { const E = elem(b.el || f.def.esp[0].el); fx.jorro(E, px, f.y - 10, 1, { v: 1, sobe: 3.4, r: 11, d: 34 }); }
    if (f.estado === 'especial' && f.golpe) { const G = f.golpe, g = G.g, u = G.t - G.I, E = elem(g.el); if (u < 0 && t % 2 === 0 && g.k !== 'contra') { const m = a.b.junta('MN'), q = Math.random() * TAU, r = 50 + Math.random() * 40; fx.solta('risco', m[0] + Math.cos(q) * r, m[1] + Math.sin(q) * r, -Math.cos(q) * 5, -Math.sin(q) * 5, 8, 12, E.c[1], { luz: E.luz ? 1 : 0, l: 2 }); }
      if (u >= 0 && u < (g.dur || G.A) + 4 && ['investida', 'giro', 'mergulho', 'sobe', 'rajada', 'voo'].includes(g.k) && t % 2 === 0) fx.jorro(E, f.x - f.dir * 24, f.y - f.alt * .45, 1, { v: 3, ang: f.dir > 0 ? Math.PI : 0, abre: 1.6, r: 15, raio: 34 });
      if (g.k === 'feixe' && u >= 0 && u < g.dur && t % 2 === 0) { const x = f.x + f.dir * (90 + Math.random() * g.alc * .9); fx.jorro(E, x, f.y - f.peito, 1, { v: 4, r: 11, d: 18 }); } if (g.k === 'cone' && u >= 0 && u < g.dur) fx.jorro(E, f.x + f.dir * 60, f.y - f.peito - 20, 1, { v: 15, ang: f.dir > 0 ? 0 : Math.PI, abre: .8, r: 14, d: 22 }); }
    if (f.estado === 'carrega' && t % 3 === 0) { const E = a.E, q = Math.random() * TAU; fx.solta('risco', f.x + Math.cos(q) * 120, f.y - 100 + Math.sin(q) * 120, -Math.cos(q) * 7, -Math.sin(q) * 7, 10, 15, E.c[1], { luz: 1, l: 2.4 }); if (t % 9 === 0) fx.anel(f.x, 0, 20, 130, E.c[1], 20, 7, { chao: 1 }); }
    if (l.fase === 'vitoria' && f.estado === 'vitoria' && t % 12 === 0) fx.jorro(a.E, f.x + (Math.random() - .5) * 220, -12, 1, { v: 1.4, sobe: 3, r: 13, d: 46 });
    if (l.t % 2 === 0) for (const p of l.projeteis) if (p.f === f && !p.preso && Math.random() < .5) fx.jorro(elem(p.el), p.x - Math.sign(p.vx) * p.r, p.alt ? -Math.random() * p.g.alt : p.y, 1, { v: 1.6, r: 10, d: 20 });
  }

  // ---------- câmera ----------
  camera(k) {
    const l = this.l, [a, b] = l.f, C = this.cam, asp = this.H / this.W, d = Math.abs(a.x - b.x), min = this.retratoTela ? 780 : 1000, max = this.retratoTela ? 1160 : 1500; let w = lim(d + (this.retratoTela ? 330 : 560), min, max), x = (a.x + b.x) / 2, y = 0; const topo = Math.min(a.y - a.alt, b.y - b.alt) - 90;
    if (l.fase === 'entrada' && l.primeiro) { const u = l.tf; if (u < 62) { x = a.x + 40; w = this.retratoTela ? 640 : 860; } else if (u < 124) { x = b.x - 40; w = this.retratoTela ? 640 : 860; } }
    if (l.fase === 'vitoria' && l.vencedor >= 0) { x = l.f[l.vencedor].x; w = this.retratoTela ? 640 : 880; }
    const c = l.cinema; if (c && c.fase === 'vai') { x = mist(c.ox0, c.x0, .12); w = this.retratoTela ? 1080 : 1420; if (c.g.forma === 'luneta' && c.t < 84) w = 1150; }
    const chao = this.retratoTela ? .84 : .85; let h = w * asp; if (-topo > h * chao) { const falta = -topo - h * chao; w = Math.min(max, w + falta * .7 / asp); h = w * asp; y = Math.max(0, -topo - h * chao); }
    const m = MEIA_ARENA + 170 - w / 2; x = m > 0 ? lim(x, -m, m) : 0; C.w += (w - C.w) * k; C.x += (x - C.x) * k * 1.15; C.y += (y - C.y) * k;
    const z = 1 - this.fx.zoom, V = this.V; V.w = C.w * z; V.h = V.w * asp; V.x0 = C.x - V.w / 2; V.x1 = V.x0 + V.w; V.y1 = V.h * (1 - chao) - C.y; V.y0 = V.y1 - V.h; V.esc = this.W / V.w; V.x = C.x;
  }

  // ---------- desenho ----------
  desenha() {
    const c = this.c, l = this.l, V = this.V, fx = this.fx, C = l.cinema, W = this.W, H = this.H, e = V.esc; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.lineCap = c.lineJoin = 'round';
    const mundo = () => c.setTransform(e, 0, 0, e, (-V.x0 + fx.tx) * e, (-V.y0 + fx.ty) * e), ch = -V.y0 * e;
    if (this.sup < .97 || !this.supF) { if (this.arena) this.arena.fundo(c, this); else { c.fillStyle = '#5d7488'; c.fillRect(0, 0, W, H); c.fillStyle = '#43586a'; c.fillRect(0, ch, W, H); } }
    if (C && C.fase === 'vai') this.supF = C.g.fundo; if (this.sup > .02 && this.supF) { const F = this.supF; c.setTransform(H / 720, 0, 0, H / 720, 0, 0); fundoSupremo(c, W * 720 / H, 720, this.t, F, Math.min(1, this.sup * 1.15)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, this.sup * 1.1); const y = ch + fx.ty * e, g = c.createLinearGradient(0, y, 0, H); const base = mescla(F.c[0], F.c[1], .4); g.addColorStop(0, mescla(base, F.cor, .3)); g.addColorStop(1, mescla(base, '#0c0716', .55)); c.fillStyle = g; c.fillRect(0, y - 6 * e, W, H - y + 10 * e); c.fillStyle = alfa(F.cor, .7); c.fillRect(0, y - 8 * e, W, 5 * e); c.globalAlpha = 1; } else if (!C) this.supF = null;
    mundo(); fx.tras(c); for (const f of l.f) this.sombraDe(c, f);
    for (const z of l.zonas) desenhaZona(c, z, 0); for (const p of this.portais) this.portal(c, p); if (this.G) desenhaSupremo(c, this.G, 0);
    for (const f of l.f) if (f.marca && f.marca.t > l.t) this.marca(c, f);
    for (const i of l.invocados) desenhaInvocado(c, i, this.at[i.f.lado]);
    const [A, B] = this.at, prim = A.f.estado === 'ataque' || A.f.estado === 'especial' || (C && C.f === A.f) ? [B, A] : [A, B]; for (const a of prim) desenhaEspecial(c, a.f, a, 0, l);
    for (const a of prim) { a.desenhaVultos(c); this.aura(c, a, 0); a.desenha(c, l); this.aura(c, a, 1); a.desenhaRastro(c); } for (const a of prim) desenhaEspecial(c, a.f, a, 1, l);
    for (const p of l.projeteis) desenhaProjetil(c, p); for (const z of l.zonas) desenhaZona(c, z, 1); if (this.G) desenhaSupremo(c, this.G, 1); fx.frente(c); fx.escreve(c, FONTE_T);
    if (this.arena && this.sup < .5) { this.arena.frente(c, this); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (C && C.fase === 'corte') { const q = H / 720; c.setTransform(q, 0, 0, q, 0, 0); faixaSupremo(c, W / q, 720, C.t, C.g, C.f.def, this.bustoDe(C.f.lado), C.f.lado); c.setTransform(1, 0, 0, 1, 0, 0); }
    if (l.lento) { const k = lim(1 - l.tf / 60, 0, 1); if (k > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .7); g.addColorStop(0, 'rgba(8,4,16,0)'); g.addColorStop(1, `rgba(8,4,16,${.6 * k})`); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    if (fx.clarao > .02) { c.fillStyle = alfa(fx.corClarao, Math.min(1, fx.clarao)); c.fillRect(0, 0, W, H); }
  }
  sombraDe(c, f) { if (f.oculto > 0) return; const k = lim(1 + f.y / 520, .3, 1), r = f.larg * 1.25 * k * (f.estado === 'caido' ? 2.4 : f.estado === 'voa' ? 1.6 : 1); c.globalAlpha = .34 * k * this.ator(f).alfa; elipse(c, f.x, 4, r, r * .2); c.fillStyle = '#0c0618'; c.fill(); c.globalAlpha = 1; }
  portal(c, p) { const k = p.t < 8 ? p.t / 8 : lim((p.d - p.t) / 10, 0, 1); c.save(); c.translate(p.x, p.y); portalD(c, p.r * k, p.t, elem(p.el)); c.restore(); }
  marca(c, f) { const E = elem(f.def.esp.find(g => g.k === 'marca') ? f.def.esp.find(g => g.k === 'marca').el : 'mapa'), k = .8 + .2 * Math.sin(this.t * .1); c.save(); c.translate(f.marca.x, 3); luzEm(c, 0, 0, 90, E.c[1], .5, 26); c.scale(1, .3); c.rotate(.785); for (const [cor, w] of [['#4a2f1a', 24], ['#d8403a', 14]]) { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(-46 * k, 0); c.lineTo(46 * k, 0); c.moveTo(0, -46 * k); c.lineTo(0, 46 * k); c.stroke(); } c.restore(); }
  // bênçãos e males em volta do corpo
  aura(c, a, frente) {
    const f = a.f, t = a.t, x = f.x, y = f.y, h = f.alt, st = f.st; if (f.oculto > 0) return; const e = f.K.esc;
    if (!frente) {
      if (f.furia >= 100 && f.vida > 0 && this.l.fase === 'luta' && !this.l.cinema) { luzEm(c, x, y - h * .5, h * .8, a.E.c[1], .3 + .12 * Math.sin(t * .2)); for (let i = 0; i < 5; i++) { const u = (t * .026 + i * .2) % 1, s = i % 2 ? 1 : -1; fuso(c, x + s * (30 + i * 7) * e, y - u * h * .9, x + s * (24 + i * 7) * e, y - u * h * .9 - 60, 4 * (1 - u), alfa(a.E.c[1], .8 * (1 - u))); } }
      for (const b of f.buffs) { const E = elem(b.el || f.def.esp[0].el); if (b.e.invisivel) continue; luzEm(c, x, y - h * .5, h * .72, E.c[1], .34 + .1 * Math.sin(t * .17)); } if (st.encanto) luzEm(c, x, y - h * .6, h * .7, '#ff8ad0', .5); if (f.estado === 'carrega') { const k = Math.min(1, f.te / 20); luzEm(c, x, y - h * .5, h * 1.1 * k, a.E.c[1], .6 + .15 * Math.sin(t * .6)); } return;
    }
    if (st.gelo) { c.save(); c.translate(x, y); c.globalAlpha = .62; poligono(c, [[-54 * e, 4], [-62 * e, -h * .5], [-34 * e, -h * 1.04], [10 * e, -h * 1.13], [48 * e, -h * .94], [63 * e, -h * .4], [52 * e, 4]]); pinta(c, '#9fe4ff', '#ffffff', 6); c.globalAlpha = .8; poligono(c, [[-34 * e, -h * 1.04], [10 * e, -h * 1.13], [-8 * e, -h * .6], [-62 * e, -h * .5]]); c.fillStyle = '#ffffff'; c.fill(); c.globalAlpha = 1; for (const q of [[-30, -.7], [26, -.3], [6, -.9]]) { estrela(c, q[0] * e, q[1] * h, 13 + 4 * Math.sin(t * .2 + q[0]), 3, 4); c.fillStyle = '#ffffff'; c.fill(); } c.restore(); }
    if (f.estado === 'atordoa' || f.estado === 'quebrado') for (let i = 0; i < 5; i++) { const g = t * .1 + i * 1.257, q = a.b.junta('C'); estrela(c, q[0] + Math.cos(g) * 46 * e, q[1] - 34 * e + Math.sin(g) * 13, 13, 6, 5, g); pinta(c, '#ffd23a', '#5a2a10', 3); }
    if (st.encanto && t % 26 < 24) for (let i = 0; i < 3; i++) { const u = ((t + i * 20) % 60) / 60; onomatopeia(c, '♥', x + Math.sin(u * 7 + i * 2) * 34, y - h * .8 - u * 90, 30 * (1 - u * .4), alfa('#ff6aa8', 1 - u), alfa('#4a0f30', 1 - u)); }
    if (st.preso) { c.save(); c.translate(x, y - 14); for (const [cor, w] of [['#2a1a20', 11], ['#c8a878', 6]]) { c.strokeStyle = cor; c.lineWidth = w; for (const q of [0, 12, 24]) { c.beginPath(); c.ellipse(0, -q, 46 * e, 10, 0, -.3, Math.PI + .3); c.stroke(); } } c.restore(); }
    if (st.lento) { const q = a.b.junta('C'); c.save(); c.translate(q[0] + 44 * e, q[1] - 40 * e); bola(c, 0, 0, 17); pinta(c, '#e8f4ff', '#1a3a6a', 4); linha(c, 0, 0, 0, -10, '#1a3a6a', 3); linha(c, 0, 0, Math.cos(t * .03) * 9, Math.sin(t * .03) * 9, '#1a3a6a', 3); c.restore(); }
    if (st.silencio) { const q = a.b.junta('C'); c.save(); c.translate(q[0], q[1] - 62 * e); c.scale(1 + .06 * Math.sin(t * .2), 1); caixa(c, -30, -17, 60, 34, 12); pinta(c, '#ffffff', '#2a1a30', 4); for (let i = 0; i < 3; i++) { bola(c, -14 + i * 14, 0, 4); c.fillStyle = '#2a1a30'; c.fill(); } linha(c, -34, 19, 34, -19, '#e03a4a', 7); c.restore(); }
    const es = f.tem('escudo'); if (es) { const k = es.escudo / es.e.escudo; c.save(); c.translate(x, y - h * .52); c.globalAlpha = .3 + .4 * k; elipse(c, 0, 0, h * .42, h * .62); c.fillStyle = alfa('#d8c09a', .28); c.fill(); c.strokeStyle = '#ffe0b0'; c.lineWidth = 5; c.stroke(); c.restore(); }
    if (f.tem('aposta')) { const q = a.b.junta('C'); c.save(); c.translate(q[0], q[1] - 78 * e); moedaD(c, 18, t); c.restore(); }
    if (f.defende && f.estado !== 'bloqueio' && f.guarda < 100) { c.save(); c.translate(x + f.dir * 46 * e, y - h * .5); c.scale(f.dir, 1); c.globalAlpha = .5; c.beginPath(); c.arc(-60, 0, 74, -.8, .8); c.strokeStyle = f.guarda < 35 ? '#ff6a5a' : '#9ad8ff'; c.lineWidth = 6; c.stroke(); c.restore(); }
  }
}

// ==================== o que cada acontecimento do motor provoca na tela ====================
const REAGE = {
  pulo(s, d, fx) { const f = d.f; if (d.duplo) { fx.anel(f.x, f.y, 10, 70, '#ffffff', 14, 6, { ach: .3 }); fx.poeira(f.x, 3, 0, .8); } else fx.poeira(f.x, 5, 0, 1); },
  pousa(s, d, fx) { fx.poeira(d.x, 6, 0, 1); }, queda(s, d, fx) { fx.poeira(d.x, 8, 0, 1 + d.forca * .5); fx.treme(4 + d.forca * 4); if (d.forca > 1.6) { fx.trinca(d.x, 130); fx.anel(d.x, 0, 20, 190, '#ffffff', 16, 8, { chao: 1 }); } },
  parede(s, d, fx) { fx.treme(15); fx.choque(d.x, d.y, 3, ELEM.terra, d.x < 0 ? 1 : -1, { esc: .8 }); fx.poeira(d.x, 8, d.x < 0 ? 1 : -1, 1.4); },
  dash(s, d, fx) { const f = d.f; if (d.ar) fx.anel(f.x, f.y - f.alt * .5, 10, 80, '#ffffff', 12, 6, { ach: 1 }); else fx.poeira(f.x - d.s * 20, 6, -d.s, 1.2); for (let i = 0; i < 5; i++) fx.solta('risco', f.x - d.s * 20, f.y - 30 - Math.random() * f.alt * .8, -d.s * 9, 0, 9, 12, '#ffffff', { luz: 1 }); },
  esquiva(s, d, fx) { fx.poeira(d.f.x, 5, -d.f.dirCorre, 1); fx.anel(d.f.x, d.f.y - d.f.alt * .5, 30, 90, '#bfe8ff', 12, 4); },
  carrega(s, d, fx) { if (d.t % 18 === 0) fx.poeira(d.f.x, 3, 0, 1.4); if (d.t > 14) fx.treme(1.5); },
  substitui(s, d, fx) { fx.jorro(ELEM.papel, d.x, d.y - 90, 18, { v: 9, r: 18, d: 46 }); fx.poeira(d.x, 9, 0, 1.6); for (let i = 0; i < 7; i++) fx.solta('fumo', d.x + (Math.random() - .5) * 60, d.y - 40 - Math.random() * 130, 0, -1, 30, 30, '#ffffff', { E: ELEM.vapor }); fx.texto(d.x, d.y - 250, 'ESCAPOU!', '#9ff0ff', { tam: 32 }); fx.anel(d.f.x, -100, 20, 120, '#9ff0ff', 16, 7); },
  negado(s, d, fx) { if (!d.f._neg || s.t - d.f._neg > 34) { d.f._neg = s.t; fx.texto(d.f.x, d.f.y - d.f.alt - 26, d.silencio ? 'SILENCIADO' : 'SEM ENERGIA', '#d8d2e4', { tam: 24, d: 34 }); } },
  agarrou(s, d, fx) { fx.anel(d.f.x + d.f.dir * 60, -120, 20, 90, '#ffffff', 12, 7); },
  bloqueio(s, d, fx) { const f = d.f; fx.bloqueio(d.x, d.y, f ? -f.dir : 1, ELEM.aco); if ((d.forca || 1) > 2) fx.treme(5); },
  quebra(s, d, fx) { fx.texto(d.x, d.y - 150, 'GUARDA QUEBRADA', '#ffb03a', { tam: 38, d: 64 }); fx.jorro(ELEM.vidro, d.x, d.y, 24, { v: 13, r: 17, tp: 'caco' }); fx.choque(d.x, d.y, 3, ELEM.aco, 1); fx.treme(16); fx.pisca('#9ad8ff', .4); },
  acerto(s, d, fx, l) {
    const E = elem(d.el), A = d.a && s.ator(d.a), V = d.v && s.ator(d.v); if (d.cinema) { fx.choque(d.x, d.y, d.f, E, d.dir, { esc: 1.15 }); fx.treme(d.f > 2 ? 24 : 9); if (d.f > 2) { fx.explode(d.x, d.y, 170, E); fx.pisca('#ffffff', .5); } if (V) { V.brilho = 1; } return; }
    fx.choque(d.x, d.y, d.f, E, d.dir, { esc: d.critico ? 1.35 : 1 }); if (V) { V.brilho = 1; V.bate(d.f * 3); } if (d.critico) { fx.texto(d.x, d.y - 60, 'CRÍTICO!', '#ffd23a', { tam: 36, g: -.1 }); fx.pisca('#ffe9a8', .25); } if (d.f > 2) fx.pisca('#ffffff', .12); if (d.esp && d.f > 1) fx.jorro(E, d.x, d.y, 6, { v: 11, r: 16 });
  },
  contra(s, d, fx) { fx.texto(d.f.x, d.f.y - d.f.alt - 40, 'CONTRA-ATAQUE!', '#9fffd8', { tam: 34, d: 56 }); fx.pisca('#ffffff', .35); fx.anel(d.x, d.y, 20, 190, elem(d.el).c[1], 18, 12); fx.choque(d.x, d.y, 2, elem(d.el), d.f.dir); fx.zoom = .06; },
  choque(s, d, fx) { fx.choque(d.x, d.y, 2, elem(d.el), 1); fx.jorro(elem(d.el2), d.x, d.y, 9, { v: 9 }); fx.anel(d.x, d.y, 10, 130, '#ffffff', 14, 8); fx.treme(7); },
  reflete(s, d, fx) { fx.anel(d.x, d.y, 10, 110, '#ffffff', 14, 9); fx.jorro(elem(d.el), d.x, d.y, 8, { v: 9 }); fx.pisca('#ffffff', .15); }, absorve(s, d, fx) { fx.jorro(elem(d.el), d.x, d.y, 8, { v: 5 }); fx.anel(d.x, d.y, 70, 10, elem(d.el).c[1], 14, 6); },
  some(s, d, fx) { fx.jorro(elem(d.el), d.x, d.y, 9, { v: 5, r: 14 }); }, explode(s, d, fx) { fx.explode(d.x, d.y, d.r * 1.05, elem(d.el)); },
  quique(s, d, fx) { fx.poeira(d.x, 3, 0, .8); fx.anel(d.x, d.y, 6, 60, elem(d.el).c[1], 11, 5, d.y > -4 ? { chao: 1 } : null); }, faisca(s, d, fx) { fx.jorro(ELEM.faisca, d.x, d.y, 6, { v: 9 }); },
  zona(s, d, fx) { const z = d.z, E = elem(z.el); if (z.cai || z.forma === 'raioCai') { fx.jorro(E, z.x, -20, 9, { v: 9, ang: -Math.PI / 2, abre: 2.2 }); fx.treme(6); fx.poeira(z.x, 4); } else if (z.tam) { fx.jorro(E, z.x, -14, 6, { v: 8, ang: -Math.PI / 2, abre: 1.6 }); fx.poeira(z.x, 3); fx.treme(3.5); } else if (z.raio && z.forma !== 'explosao' && z.dur < 20) { fx.jorro(E, z.x, z.y + (z.oy || 0), 12, { v: 10, raio: z.raio * .4 }); fx.treme(6); } },
  mordida(s, d, fx) { fx.treme(10); fx.jorro(elem(d.el), d.x, -110, 14, { v: 11 }); },
  especial(s, d, fx) { const f = d.f, E = elem(d.g.el); fx.anel(f.x, f.y - f.alt * .5, 120, 24, E.c[1], 13, 5); s.ator(f).E = E; },
  tiro(s, d, fx) { const f = d.f, E = elem(d.el); fx.jorro(E, d.x, d.y, 5, { v: 8, ang: f.dir > 0 ? 0 : Math.PI, abre: 1.1, d: 18 }); if (d.p && ['balaCanhao', 'chumbo', 'arpaoVapor', 'bala', 'granada'].includes(d.p.forma)) { fx.choque(d.x, d.y, 1, ELEM.polvora, f.dir, { esc: 1.2 }); for (let i = 0; i < 5; i++) fx.solta('fumo', d.x, d.y, f.dir * (3 + Math.random() * 6), -Math.random() * 2, 16, 26, '#ffffff', { E: ELEM.vapor }); fx.treme(5); } },
  feixe(s, d, fx) { fx.treme(9); fx.pisca(elem(d.g ? d.g.el : d.el).c[1], .16); }, cone(s, d, fx) { fx.treme(4); },
  investida(s, d, fx) { const f = d.f; fx.poeira(f.x, 8, -f.dir, 1.5); fx.anel(f.x, f.y - f.alt * .45, 20, 110, '#ffffff', 13, 7); }, sobe(s, d, fx) { fx.poeira(d.f.x, 7, 0, 1.4); }, onda(s, d, fx) { fx.treme(7); fx.poeira(d.f ? d.f.x : d.x, 6, 0, 1.3); }, area(s, d, fx) { fx.treme(9); },
  pisao(s, d, fx) { fx.poeira(d.x, d.forte ? 14 : 8, 0, d.forte ? 2 : 1.3); fx.anel(d.x, 0, 20, d.forte ? 300 : 180, elem(d.el).c[1], 18, 12, { chao: 1 }); fx.treme(d.forte ? 16 : 8); if (d.forte) fx.trinca(d.x, 170, elem(d.el).c[1]); }, esmaga(s, d, fx) { fx.poeira(d.x, 12, 0, 2); fx.treme(14); fx.trinca(d.x, 170); fx.jorro(elem(d.el), d.x, -30, 12, { v: 11, ang: -Math.PI / 2, abre: 2 }); },
  teleporte(s, d, fx) { some_(fx, d.x, d.y, elem(d.el), d.f); }, reaparece(s, d, fx) { some_(fx, d.x, d.y, elem(d.el), d.f); }, postura(s, d, fx) { fx.anel(d.f.x, d.f.y - 110, 130, 60, elem(d.el).c[1], 14, 6); },
  aura(s, d, fx) { const f = d.f, E = elem(d.el); fx.jorro(E, f.x, f.y - f.alt * .5, 22, { v: 8, sobe: 2, r: 16 }); fx.anel(f.x, 0, 30, 230, E.c[1], 24, 12, { chao: 1 }); fx.anel(f.x, f.y - f.alt * .5, 20, 160, E.c[0], 18, 9); fx.treme(6); if (d.g && d.g.n) fx.texto(f.x, f.y - f.alt - 40, d.g.n, E.c[1], { tam: 28, d: 60, lin: E.k }); },
  cura(s, d, fx) { const f = d.f; for (let i = 0; i < 9; i++) fx.solta('estrela', f.x + (Math.random() - .5) * 90, f.y - Math.random() * f.alt, 0, -2.4, 14, 40, d.energia ? '#ffd23a' : '#7dff9a', { luz: 1, g: 0 }); },
  invoca(s, d, fx) { fx.jorro(elem(d.el), d.x, -40, 12, { v: 7, r: 16 }); fx.poeira(d.x, 6); }, muro(s, d, fx) { fx.poeira(d.x, 10, 0, 1.4); fx.treme(6); }, armadilha(s, d, fx) { fx.poeira(d.x, 4); }, recuo(s, d, fx) { if (d.f) fx.poeira(d.f.x, 7, d.f.dir, 1.3); }, mergulha(s, d, fx) { if (d.f) fx.poeira(d.f.x, 7, 0, 1.3); },
  orbita(s, d, fx) { fx.anel(d.f.x, d.f.y - 110, 20, 150, elem(d.el).c[1], 18, 8); }, rebobina(s, d, fx) { const n = 9; for (let i = 0; i < n; i++) { const x = mist(d.x0, d.x1, i / n); fx.solta('quadrado', x, -40 - Math.random() * 160, 0, 0, 24, 24, i % 2 ? '#ff5a6a' : '#3ae0ff', { luz: 1, g: 0 }); } fx.pisca('#3ae0ff', .3); fx.texto(d.x1, -280, '◀◀', '#3ae0ff', { tam: 46 }); },
  portal(s, d, fx) { s.portais.push({ x: d.x0, y: d.f.y - d.f.peito, r: 56, t: 0, d: 40, el: d.el }); }, dado(s, d, fx) { const c = ['', '#d8d2e4', '#d8d2e4', '#ffffff', '#ffe08a', '#ffb03a', '#ff5a6a'][d.n]; fx.texto(d.f.x, d.f.y - d.f.alt - 34, d.n === 6 ? 'SEIS!' : String(d.n), c, { tam: 34 + d.n * 4, d: 60 }); },
  marca(s, d, fx) { fx.poeira(d.x, 4); fx.anel(d.x, 0, 10, 120, elem(d.el).c[1], 18, 8, { chao: 1 }); }, marcaCorte(s, d, fx) { fx.anel(d.o.x, d.o.y - 110, 90, 26, elem(d.el).c[1], 18, 6); },
  aposta(s, d, fx) { fx.texto(d.f.x, d.f.y - d.f.alt - 36, d.ganhou ? 'DOBROU!' : 'PERDEU...', d.ganhou ? '#ffd23a' : '#b8b0c8', { tam: 40, d: 60 }); if (d.ganhou) fx.jorro(ELEM.sorte, d.f.x, d.f.y - 130, 20, { v: 11 }); },
  status(s, d, fx) { const f = d.f; if (!f._st || s.t - f._st > 40) { f._st = s.t; fx.texto(f.x, f.y - f.alt - 22, NOME_ST[d.st] || '', { gelo: '#9fe4ff', queima: '#ff9a4a', veneno: '#b8f05a', atordoa: '#ffd23a', encanto: '#ff9ad0', lento: '#a8c8ff', preso: '#e8c89a', silencio: '#d8d2e4' }[d.st] || '#ffffff', { tam: 26, d: 46 }); } if (d.st === 'gelo') fx.jorro(ELEM.gelo, f.x, f.y - 110, 14, { v: 8 }); },
  escudo(s, d, fx) { fx.anel(d.x, d.y, 10, 70, '#ffe0b0', 12, 6); }, buffFim(s, d, fx) { fx.anel(d.f.x, d.f.y - 110, 80, 130, '#ffffff', 16, 3); },
  supremo(s, d, fx) { fx.limpa(); fx.pisca('#ffffff', .8); }, supremoVai(s, d, fx) { fx.limpa(); fx.pisca('#ffffff', .7); fx.poeira(d.c.f.x, 9, 0, 1.6); },
  supremoRes(s, d, fx) { const c = d.c; if (c.res === 'defendeu') { fx.texto(c.o.x, -300, 'DEFENDEU!', '#9ad8ff', { tam: 44, d: 60 }); } else if (c.res === 'errou') fx.texto(c.o.x, c.o.y - 280, 'ESCAPOU!', '#9ff0ff', { tam: 44, d: 60 }); }, supremoFim(s, d, fx) { fx.pisca('#ffffff', .45); fx.treme(12); }, disparo(s, d, fx) { fx.pisca('#ffffff', .5); fx.treme(16); }, corteCinema(s, d, fx) { fx.pisca('#ffffff', .35); }, nova(s, d, fx) { fx.pisca('#ffffff', 1); },
  ko(s, d, fx) { if (s.arena && s.arena.festa != null) s.arena.festa = 260; fx.pisca('#ffffff', .9); fx.treme(24); const v = d.v; fx.choque(v.x, v.y - 110, 3, ELEM.impacto, d.a.dir, { esc: 2 }); fx.anel(v.x, v.y - 110, 30, 520, '#ffffff', 34, 20); fx.zoom = .1; }
};
function some_(fx, x, y, E, f) { const h = f.alt; for (let i = 0; i < 10; i++) fx.solta(i % 2 ? 'fumo' : 'risco', x + (Math.random() - .5) * 60, y - Math.random() * h, (Math.random() - .5) * 4, -Math.random() * 3, 24, 26, E.c[1], { E, luz: i % 2 ? 0 : 1 }); fx.jorro(E, x, y - h * .5, 8, { v: 6 }); fx.anel(x, y - h * .5, 90, 14, E.c[1], 12, 5); }
