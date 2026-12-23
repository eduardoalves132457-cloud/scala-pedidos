'use strict';
// Como cada tipo de especial funciona. u = quadros desde que o golpe "saiu" (negativo durante o preparo).
// I preparo | A duração | R volta | passo devolve: nada (segue o relógio), 'segue' (não termina ainda) ou 'fim'.

const NO_AR = { tiro: 1, teleporte: 1, mergulho: 1, investida: 1, gancho: 1, portal: 1, recuo: 1, aura: 1, voo: 1 };
const mao = (f, dx = 76) => [f.x + f.dir * dx * f.K.esc, f.y - f.peito];
const perto = (f, o, d) => Math.abs(o.x - f.x) < d;
const paira = f => { if (f.y < 0) { f.semPeso = 1; f.vx *= .8; f.vy *= .6; } };
function bateFrente(l, f, o, alc, h, y0 = -1.25, y1 = 0) {
  const a = f.x - f.dir * 14, b = f.x + f.dir * alc, c = { x0: Math.min(a, b), x1: Math.max(a, b), y0: f.y + f.alt * y0, y1: f.y + f.alt * y1 };
  l.quebraCoisas(f, c); if (!l.toca(c, o)) return 0;
  return l.acerta(f, o, Object.assign({ hs: 24, px: 6, f: 2, x: lim(o.x - f.dir * o.larg * .5, -900, 900), y: o.y - o.altura * .55, esp: 1, dir: f.dir }, h));
}
function solta(l, f, g, o) { const p = new Projetil(l, f, g, o); l.projeteis.push(p); l.ev('tiro', { x: p.x, y: p.y, el: p.el, f, p }); return p; }
const limX = x => lim(x, -MEIA_ARENA + 40, MEIA_ARENA - 40);

const TIPOS = {
  tiro: { I: 12, R: 18, A: g => g.leque ? 4 : ((g.q || 1) - 1) * (g.int || 6) + 4, passo(l, f, g, u) {
    paira(f); if (u < 0) return; const q = g.q || 1, dn = g.dn / (g.leque ? q * .6 : q) / ((g.fura || 0) + 1) * (g.fura ? 1.4 : 1), [x, y0] = mao(f);
    const nasce = (i, ang) => { const y = g.chao ? -(g.r || 18) : y0 + (g.esp ? ((i % 3) - 1) * g.esp : 0), v = g.v + (g.abre || 0) * i; let vx = f.dir * v, vy = g.vy || 0; if (ang) { vx = f.dir * Math.cos(ang) * v; vy = Math.sin(ang) * v; } if (f.y < -60 && !g.arco && !ang && !g.chao) vy = 3.4; solta(l, f, g, { x, y, vx, vy, dn, i }); };
    if (g.leque) { if (u === 0) for (let i = 0; i < q; i++) nasce(i, (mist(-g.leque / 2, g.leque / 2, i / (q - 1)) - (f.y < -60 ? -14 : 6)) * RAD); }
    else if (u % (g.int || 6) === 0 && u / (g.int || 6) < q) nasce(u / (g.int || 6), 0);
  } },
  feixe: { I: 13, R: 20, A: g => g.dur, inicia(l, f, g, d) { d.espera = g.mira || 0; }, passo(l, f, g, u, d, G) {
    if (u < 0) { if (d.espera > 0 && u === -2) { d.espera--; G.mirando = 1; return 'espera'; } return; } G.mirando = 0; const o = f.outro; if (u === 0) l.ev('feixe', { f, g });
    const n = g.hits, int = Math.max(3, Math.floor(g.dur / n)); d.n = d.n || 0; const a = f.x + f.dir * 30, b = f.x + f.dir * g.alc, y = f.y - f.peito, c = { x0: Math.min(a, b), x1: Math.max(a, b), y0: y - g.w / 2 - 6, y1: y + g.w / 2 + 6 };
    for (const p of l.projeteis) if (p.f !== f && p.x > c.x0 && p.x < c.x1 && p.y > c.y0 - p.r && p.y < c.y1 + p.r) { p.morto = 1; l.ev('choque', { x: p.x, y: p.y, el: g.el, el2: p.el }); }
    if (u % int === 0) l.quebraCoisas(f, c);
    if (d.n < n && u >= (d.prox || 0) && l.toca(c, o)) { d.n++; d.prox = u + int; const fim = d.n === n, r = l.acerta(f, o, { dn: g.dn / n, hs: 24, px: fim ? g.empurra || 9 : 3, ly: fim ? -8 : 0, f: n === 1 ? 3 : fim ? 3 : 1, leve: n > 2 && !fim, el: g.el, x: o.x - f.dir * o.larg * .5, y, st: fim ? g.st : null, std: g.std, esp: 1, dir: f.dir }); if (r) f.acertou = r; }
  } },
  cone: { I: 11, R: 16, A: g => g.dur, passo(l, f, g, u, d) {
    if (u < 0) return; if (u === 0) l.ev('cone', { f, g }); const int = Math.max(3, Math.floor(g.dur / g.hits)); d.n = d.n || 0;
    if (d.n < g.hits && u >= 2 && u >= (d.prox || 0)) { const o = f.outro, fim = d.n === g.hits - 1, r = bateFrente(l, f, o, g.alc * Math.min(1, .45 + u / 14), { dn: g.dn / g.hits, px: g.empurra || (fim ? 9 : 3), ly: fim && !g.st ? -8 : 0, leve: g.hits > 2 && !fim, el: g.el, st: fim || g.hits < 3 ? g.st : null, std: g.std, f: fim ? 2 : 1 }); if (r) { f.acertou = r; d.n++; d.prox = u + int; } }
    for (const p of l.projeteis) if (p.f !== f && !p.alt && Math.abs(p.x - f.x) < g.alc * .8 && Math.sign(p.x - f.x) === f.dir && p.fura < 1) { p.morto = 1; l.ev('choque', { x: p.x, y: p.y, el: g.el, el2: p.el }); }
  } },
  investida: { I: 10, R: 16, A: g => Math.ceil(g.dist / g.v) * (g.volta ? 2 : 1), inicia(l, f, g, d) { if (g.arm) f.arm = 90; if (g.inv) f.inv = Math.max(f.inv, 10 + g.inv); }, passo(l, f, g, u, d, G) {
    paira(f); if (u < 0) return; const o = f.outro, meio = Math.ceil(g.dist / g.v); d.move = 1; if (u === 0) { d.dir = f.dir; l.ev('investida', { f, g }); }
    if (d.para) { f.vx *= .55; f.atravessa = 0; return u - d.para > 13 ? 'fim' : 'segue'; }
    if (u >= G.A) { f.vx *= .6; f.atravessa = 0; f.refletindo = 0; return; }
    f.atravessa = g.atravessa || g.volta; f.refletindo = g.reflete;
    if (g.volta && u === meio) { d.dir = -d.dir; f.dir = d.dir; d.prox = 0; d.pass = 0; l.ev('quique', { x: f.x, y: f.y - f.peito, el: g.el }); }
    f.vx = d.dir * g.v; if (g.rastro && u % 3 === 0) l.zonas.push(new Zona(l, f, { x: f.x, y: 0, raio: 46, rente: 1, dur: 120, dn: 0, hits: 0, lento: 1, el: g.el, forma: g.rastro }));
    d.n = d.n || 0; if (d.n < g.hits && u >= (d.prox || 0) && Math.abs(o.x - f.x) < f.larg + o.larg + (g.forma ? 44 : 26) && o.y > f.y - 230 && o.y - o.altura < f.y) {
      const fim = d.n === g.hits - 1;
      if (g.atraso) { if (!o.inv && o.estado !== 'caido') { d.n++; const def = o.defende || o.estado === 'bloqueio'; l.ev('marcaCorte', { f, o, el: g.el, t: g.atraso }); l.em(g.atraso, () => { if (f.vida > 0) l.acerta(f, o, { dn: g.dn * (def ? .3 : 1), hs: 30, px: 6, ly: -10, f: 3, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1, dir: d.dir }); }); f.acertou = 1; } return; }
      const r = l.acerta(f, o, { dn: g.dn / g.hits, hs: 26, px: fim ? 11 : g.v * .9, ly: fim ? -9 : 0, f: fim ? 3 : 1, leve: g.hits > 2 && !fim, el: g.el, x: (f.x + o.x) / 2, y: o.y - o.altura * .5, st: fim ? g.st : null, std: g.std, esp: 1, dir: d.dir });
      if (r) { f.acertou = r; d.n++; d.prox = u + (g.volta ? 999 : 5); if (g.volta) d.prox = meio; if (g.explode && fim && r === 1) l.ev('explode', { x: o.x, y: o.y - 100, r: g.explode, el: g.el }); if (r === 2 && !g.atravessa && !g.volta) { d.para = u; f.empurra = -d.dir * 5; } else if (fim && !g.atravessa && !g.volta) d.para = u; }
      if (r === 3) d.para = u;
    }
    if (Math.abs(f.x) >= MEIA_ARENA - f.larg && !g.volta) d.para = d.para || u;
  } },
  sobe: { I: 6, R: 12, A: () => 26, inicia(l, f) { f.inv = Math.max(f.inv, 13); }, passo(l, f, g, u, d) {
    if (u < 0) return; const o = f.outro; d.move = 1;
    if (u === 0) { f.vy = -18.5; f.y = -1; f.vx = f.dir * 4.2; l.ev('sobe', { f, g }); }
    if (u > 0) f.vx *= .97; d.n = d.n || 0; const int = Math.max(3, Math.floor(16 / g.hits));
    if (u < 22 && d.n < g.hits && u >= (d.prox || 0) && Math.abs(o.x - f.x) < f.larg + o.larg + 42 && o.y - o.altura < f.y && o.y > f.y - f.alt - 70) {
      const fim = d.n === g.hits - 1, r = l.acerta(f, o, { dn: g.dn / g.hits, hs: 34, px: 3, ly: fim ? (g.panqueca ? -24 : -15) : Math.min(-6, f.vy * .96), f: fim ? 3 : 1, leve: g.hits > 2 && !fim, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1, dir: f.dir }); if (r) { f.acertou = r; d.n++; d.prox = u + int; if (fim && g.explode) l.ev('explode', { x: o.x, y: o.y - 100, r: g.explode, el: g.el }); }
    }
    if (u > 6 && f.y >= 0) { d.fim = d.fim || u; f.vx *= .5; return u - d.fim > 13 ? 'fim' : 'segue'; } return 'segue';
  } },
  chao: { I: 14, R: 15, A: g => (g.q - 1) * g.int + 6, inicia(l, f, g, d) { d.g = { n: 1, cd: 0 }; }, passo(l, f, g, u, d) {
    if (u < 0) return; if (u === 0) l.ev('pisao', { f, el: g.el, x: f.x + f.dir * 60 });
    if (u % g.int === 0 && u / g.int < g.q) { const i = u / g.int, x = f.x + f.dir * (84 + i * g.passo); if (Math.abs(x) < MEIA_ARENA + 40) l.zonas.push(new Zona(l, f, { x, alt: g.alt * 1.2, larg: g.passo * .5, dur: 9, dn: g.dn, grupo: d.g, el: g.el, forma: g.forma, lanca: 11, empurra: 4, sobra: 24, dir: f.dir, i, tam: g.alt })); }
  } },
  armadilha: { I: 13, R: 17, A: () => 4, passo(l, f, g, u) {
    if (u !== 0) return; const o = f.outro, F = g.forma, col = { tromba: 1, facho: 1, pressao: 1, mare: 1, lag: 1, montanhaMapa: 1 }[F], rente = { poca: 1, maosCova: 1, oleo: 1, urso: 1, movedica: 1 }[F], cor = { nuvemPo: -100, mauOlhado: -120, tracoNeon: -120 }[F] || 0;
    const x = limX(g.onde === 'alvo' ? o.x + o.vx * 7 : f.x + f.dir * g.dist), n = g.hits || 1;
    l.zonas.push(new Zona(l, f, { x, y: cor, raio: g.raio, alt: col ? 330 : 0, larg: g.raio * .8, rente, espera: g.espera || (F === 'urso' ? 26 : 22), dur: g.dur, hits: n, dn: g.dn / n * (F === 'urso' || n > 1 ? 1 : 1), el: g.el, forma: F, st: g.st, std: g.std, lento: g.lento, lanca: g.lanca || 0, umaVez: g.umaVez || (n === 1 && !g.lento), cura: g.cura, acende: g.acende, empurra: rente ? .5 : 3, sobra: 26, esmaga: g.esmaga, aoAcertar: g.esmaga ? (l, z, o, r) => { if (r === 1 && z.resta === 0) l.em(16, () => { if (o.estado === 'voa' && o.vida > 0) { o.vy = 24; o.quicaChao = 1; l.ev('esmaga', { x: o.x, el: z.el }); } }); } : null, int: Math.max(8, Math.floor(g.dur / n)) }));
    l.ev('armadilha', { x, el: g.el, f, forma: F });
  } },
  area: { I: 12, R: 17, A: g => (g.hits || 1) > 1 ? 18 : 7, passo(l, f, g, u, d) {
    if (u === 0) { const n = g.hits || 1; l.zonas.push(new Zona(l, f, { segue: g.frente ? 0 : 1, x: f.x + f.dir * (g.frente || 0), y: 0, oy: -f.alt * .45, raio: g.raio, dur: n > 1 ? 18 : 7, hits: n, int: 5, dn: g.dn / n, el: g.el, forma: g.forma || 'onda', empurra: g.empurra || 8, lanca: g.lanca || 9, absorve: g.absorve, sobra: 20, barra: g.absorve, aoAcertar: (l, z, o, r) => { f.acertou = r; } })); l.ev('area', { f, g, x: f.x + f.dir * (g.frente || 0) }); }
  } },
  teleporte: { I: 7, R: 15, A: () => 22, inicia(l, f, g, d) { d.t = 0; }, passo(l, f, g, u, d) {
    const o = f.outro; paira(f); if (u < 0) return;
    if (u === 0) { l.ev('teleporte', { f, el: g.el, x: f.x, y: f.y }); f.oculto = 9; f.inv = Math.max(f.inv, 15); if (g.isca) l.invocados.push(new Invocado(l, f, { dur: 46, el: g.el, forma: 'reflexo' }, { acao: 'reflexo', def: f.def, dirR: f.dir })); }
    if (u === 9) {
      const lado = Math.sign(o.x - f.x) || f.dir;
      if (g.para === 'cima') { f.x = limX(o.x - lado * 18); f.y = -340; f.semPeso = 0; f.vy = 6; f.vx = 0; } else { let nx = o.x + lado * (o.larg + f.larg + 26); if (Math.abs(nx) > MEIA_ARENA - 40) nx = o.x - lado * (o.larg + f.larg + 26); f.x = nx; f.y = 0; f.semPeso = 0; f.vy = 0; f.vira(); }
      f.dir = o.x > f.x ? 1 : o.x < f.x ? -1 : f.dir; l.ev('reaparece', { f, el: g.el, x: f.x, y: f.y });
    }
    if (g.para === 'cima') {
      if (u > 9) { f.semPeso = 0; f.vy = Math.max(f.vy, 17); d.move = 1; if (!d.n && Math.abs(o.x - f.x) < o.larg + 70 && o.y - o.altura < f.y + 20 && f.y < o.y + 10) { d.n = 1; const r = l.acerta(f, o, { dn: g.dn, hs: 30, px: 6, ly: o.y < -10 ? 14 : -8, quica: 1, f: 3, el: g.el, x: o.x, y: o.y - o.altura * .8, esp: 1, dir: f.dir }); if (r) f.acertou = r; } if (f.y >= 0) { d.ch = d.ch || u; if (d.ch === u) l.ev('pisao', { f, el: g.el, x: f.x }); return u - d.ch > 13 ? 'fim' : 'segue'; } return 'segue'; }
    } else { const n = g.hits || 1; d.n = d.n || 0; if (u >= 15 && d.n < n && (u - 15) % 5 === 0) { d.n++; const fim = d.n === n, r = bateFrente(l, f, o, 165 * f.K.esc, { dn: g.dn / n, ly: fim ? -8 : 0, px: fim ? 9 : 2, f: fim ? 3 : 1, el: g.el, st: fim ? g.st : null, std: g.std, hs: 28 }); if (r) f.acertou = r; } }
  } },
  gancho: { I: 11, R: 14, A: () => 60, passo(l, f, g, u, d) {
    paira(f); if (u < 0) return; const o = f.outro;
    if (u === 0) { d.l = 40; d.fase = 0; l.ev('gancho', { f, g }); }
    if (d.fase === 0) { d.l += g.v; const px = f.x + f.dir * d.l, y = f.y - f.peito; if (!o.inv && Math.abs(px - o.x) < o.larg + g.v * .6 && o.y - o.altura < y + 24 && o.y > y - 60 && o.estado !== 'caido') { const r = l.acerta(f, o, { dn: g.dn * .45, hs: 30, px: 0, f: 2, el: g.el, x: o.x - f.dir * 20, y, st: g.st, std: g.std, esp: 1, dir: f.dir }); f.acertou = r; d.fase = r === 1 && o.vida > 0 ? 1 : 2; d.u = u; if (r === 1 && o.vida > 0) { o.st.gelo = o.st.atordoa = 0; o.muda('agarrado'); o.agarradoPor = f; } } else if (d.l > g.alc || Math.abs(px) > MEIA_ARENA + 30) { d.fase = 2; d.u = u; } return 'segue'; }
    if (d.fase === 1) {
      const k = u - d.u, alvo = f.larg + o.larg + 14; if (k < 4) return 'segue';
      if (g.puxa === 'eu') { const dx = o.x - f.x; d.l = Math.abs(dx); f.semPeso = 1; f.y = Math.min(0, mist(f.y, -40, .3)); f.atravessa = 1; if (Math.abs(dx) > alvo + 20) f.x += Math.sign(dx) * Math.min(34, Math.abs(dx) - alvo); else d.chegou = 1; }
      else if (g.joga) { const q = lim((k - 4) / 13, 0, 1), a = Math.PI * suave(q); if (d.ox == null) d.ox = Math.abs(o.x - f.x); const R = mist(d.ox, 170, q); o.x = f.x + f.dir * Math.cos(a) * R; o.y = -Math.sin(a) * 240 - 4; d.l = R; if (q >= 1) d.chegou = 1; }
      else { const dx = o.x - f.x; d.l = Math.abs(dx); if (Math.abs(dx) > alvo + 8) { o.x -= Math.sign(dx) * Math.min(30, Math.abs(dx) - alvo); o.y = -18; } else d.chegou = 1; }
      if (d.chegou || k > 40) { o.agarradoPor = null; o.semPeso = 0; const s = g.joga ? -f.dir : f.dir; o.y = Math.min(o.y, -1); l.acerta(f, o, { dn: g.dn * .55, hs: 34, px: g.puxa === 'eu' ? 9 : g.joga ? 9 : 2.6, ly: g.joga ? -7 : g.puxa === 'eu' ? -9 : -11, f: 2, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1, agarra: 1, dir: s }); f.semPeso = 0; f.atravessa = 0; if (g.puxa === 'eu') f.vy = -4; d.fase = 3; d.u = u; } return 'segue';
    }
    d.l = Math.max(0, d.l - g.v * 1.6); return u - d.u > (d.fase === 3 ? 9 : 16) ? 'fim' : 'segue';
  } },
  agarra: { I: 9, R: 22, A: () => 6, passo(l, f, g, u, d) {
    if (u < 0) return; const o = f.outro;
    if (!d.pegou) { if (u === 0) { f.empurra = f.dir * 12; l.ev('vento', { f, forca: 3 }); } if (u < 7 && Math.abs(o.x - f.x) < f.larg + o.larg + g.alc * .55 && Math.sign(o.x - f.x) === f.dir && o.y > -60 && !o.inv && !['caido', 'levanta', 'agarrado'].includes(o.estado)) { if (o.contra) { l.disparaContra(o, f, { x: o.x, y: o.y - 100 }); return; } d.pegou = u + 1; o.muda('agarrado'); o.agarradoPor = f; o.dir = -f.dir; f.empurra = 0; f.acertou = 1; l.ev('agarrou', { f, g }); } return; }
    const k = u - d.pegou, n = g.aperta || 3, passo = Math.floor(30 / n); o.x = f.x + f.dir * (f.larg + o.larg + 18); o.y = -26 * suave(Math.min(1, k / 8)); f.vx = 0;
    if (k > 4 && k <= 4 + passo * n && (k - 4) % passo === 0) { l.acerta(f, o, { dn: g.dn * .5 / n, hs: 60, px: 0, f: 2, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1, agarra: 1, leve: 1 }); if (o.vida > 0) { o.muda('agarrado'); o.agarradoPor = f; o.empurra = 0; o.vx = o.vy = 0; } else return 'fim'; }
    if (k >= 40) { if (!d.jogou) { d.jogou = 1; o.agarradoPor = null; l.acerta(f, o, { dn: g.dn * .5, hs: 34, px: 15, ly: -9, f: 3, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1, agarra: 1, dir: f.dir }); } return k > 54 ? 'fim' : 'segue'; } return 'segue';
  } },
  contra: { I: 4, R: 13, A: g => g.janela, passo(l, f, g, u, d) {
    if (d.deu) { d.k = (d.k || 0) + 1; f.contra = null; return d.k > 24 ? 'fim' : 'segue'; }
    f.contra = u >= 0 && u < g.janela ? g : null; if (u === 0) l.ev('postura', { f, el: g.el });
  } },
  aura: { I: 13, R: 9, A: () => 6, passo(l, f, g, u) {
    paira(f); if (u !== 0) return; const e = g.efeito; for (let i = f.buffs.length - 1; i >= 0; i--) if (f.buffs[i].g === g) f.buffs.splice(i, 1);
    f.buffs.push({ e, t: g.dur, el: g.el, g, escudo: e.escudo }); if (e.cura) { f.vida = Math.min(f.vidaMax, f.vida + e.cura); l.ev('cura', { f }); } l.ev('aura', { f, el: g.el, g });
  } },
  invoca: { I: 15, R: 15, A: g => ((g.q || 1) - 1) * (g.int || 10) + 4, passo(l, f, g, u) {
    const int = g.int || 10, q = g.q || 1; if (u < 0 || u % int || u / int >= q) return;
    const torre = g.acao === 'torre', x = limX(f.x + f.dir * (torre ? 120 : 62)); if (torre) l.invocados = l.invocados.filter(i => !(i.f === f && i.acao === 'torre'));
    l.invocados.push(new Invocado(l, f, g, { x, vx: f.dir * (g.v || 0), dn: g.dn / (g.acao === 'torre' ? 1 : q), pv: torre ? 3 : 2, passa: g.acao === 'corre' && !g.explode, salta: g.forma === 'ovelha', y: 0, vy: g.forma === 'ovelha' ? -5 : 0, larg: { touro: 62, barril: 34, naja: 40 }[g.forma] || 34, alt: { touro: 130, marujo: 200, fantasma: 180, naja: 120 }[g.forma] || 90 })); l.ev('invoca', { x, el: g.el, f, forma: g.forma });
  } },
  chuva: { I: 13, R: 13, A: g => g.q * g.int + 4, passo(l, f, g, u) {
    if (u < 0 || u % g.int || u / g.int >= g.q) return; const i = u / g.int, o = f.outro, x = limX(g.segue ? o.x + o.vx * 9 + (i ? (l.rnd() - .5) * 90 : 0) : f.x + f.dir * (130 + i * 110));
    l.zonas.push(new Zona(l, f, { x, alt: 300, larg: 40, espera: 17, dur: 6, dn: g.dn / g.q * 1.25, el: g.el, forma: g.forma, st: g.st, std: g.std, lanca: i === g.q - 1 ? 10 : 0, empurra: 3, sobra: 22, i, cai: 1 }));
  } },
  muro: { I: 11, R: 13, A: () => 4, passo(l, f, g, u) {
    if (u !== 0) return; l.invocados = l.invocados.filter(i => !(i.f === f && i.acao === 'muro')); const x = limX(f.x + f.dir * g.dist), o = f.outro;
    l.invocados.push(new Invocado(l, f, g, { acao: 'muro', x, larg: 28, alt: 215, pv: 5, dn: g.dn })); if (Math.abs(o.x - x) < 60) o.empurra = Math.sign(o.x - f.x) * 9; l.ev('muro', { x, el: g.el, f });
  } },
  recuo: { I: 8, R: 14, A: () => 5, passo(l, f, g, u, d) {
    if (u < 0) return; d.move = 1; if (u === 0) { if (g.bate) { const r = bateFrente(l, f, f.outro, 130 * f.K.esc, { dn: g.dn * .45, el: g.el, px: 9, f: 2 }); if (r) f.acertou = r; } const [x, y] = mao(f); solta(l, f, { v: g.v, r: g.r, el: g.el, forma: g.forma, dura: 46 }, { x, y, vx: f.dir * g.v, vy: 0, dn: g.dn * (g.bate ? .55 : 1) }); f.vy = -9.5; f.y = -1; f.vx = -f.dir * 11.5; l.ev('recuo', { f, el: g.el }); }
    if (u > 4 && f.y >= 0) { f.vx *= .4; d.c = d.c || u; return u - d.c > 7 ? 'fim' : 'segue'; } return 'segue';
  } },
  onda: { I: 12, R: 16, A: () => 4, passo(l, f, g, u) {
    if (u !== 0) return; const n = g.hits || 1; solta(l, f, g, { x: f.x + f.dir * 66, y: 0, vx: f.dir * g.v, alt: g.alt, larg: 40, fura: n - 1, dn: g.dn / n, vida: g.dura || Math.ceil(980 / g.v), puxaJunto: n > 1, r: g.alt * .4 }); l.ev('onda', { f, g });
  } },
  mergulho: { I: 7, R: 9, A: () => 70, passo(l, f, g, u, d) {
    if (u < 0) return; const o = f.outro; d.move = 1;
    if (u === 0) { f.vy = -g.alt; f.y = Math.min(f.y, -1); const T = 2 * g.alt / GRAVIDADE * .62; f.vx = lim((o.x + o.vx * 6 - f.x) / T, -15, 15) * (g.longe ? 1.1 : 1); f.semPeso = 0; f.inv = Math.max(f.inv, 15); l.ev('sobe', { f, g }); }
    if (!d.desce && f.vy > -3) { d.desce = u; f.vy = 21; const longe = (o.x - f.x) * f.dir; f.vx = g.longe ? f.dir * (longe > 0 ? lim(longe / 11, 5, 14) : 12) : lim((o.x - f.x) / 11, -10, 10); l.ev('mergulha', { f, el: g.el }); }
    d.n = d.n || 0; const N = g.hits || 1; if (d.desce && u >= (d.prox || 0) && d.n < N && f.y < 0 && Math.abs(o.x - f.x) < f.larg + o.larg + 34 && o.y - o.altura < f.y + 10 && o.y > f.y - f.alt) { d.n++; d.prox = u + 3; const r = l.acerta(f, o, { dn: g.dn * .5 / N, hs: 26, px: 4, ly: o.y < -8 ? 14 : 0, quica: 1, f: 2, leve: N > 2, el: g.el, x: o.x, y: o.y - o.altura * .8, esp: 1, dir: f.dir }); if (r) f.acertou = r; }
    if (u > 5 && f.y >= 0) { if (!d.ch) { d.ch = u; f.vx = 0; f.cy = .8; l.zonas.push(new Zona(l, f, { x: f.x, y: 0, oy: -30, raio: g.raio * 1.2, dur: 5, dn: g.dn * (d.n ? .55 : .85), el: g.el, forma: 'pancada', lanca: 10, empurra: 7, sobra: 20, f3: 3 })); l.ev('pisao', { f, el: g.el, x: f.x, forte: 1 }); } return u - d.ch > (f.acertou ? 6 : 11) ? 'fim' : 'segue'; } return 'segue';
  } },
  balanco: { I: 9, R: 11, A: () => 38, passo(l, f, g, u, d) {
    if (u < 0) return; const o = f.outro; d.move = 1; f.semPeso = 1; f.vx = f.vy = 0; if (u === 0) { d.x0 = f.x; d.x1 = limX(f.x + f.dir * Math.max(420, Math.abs(o.x - f.x) + 210)); d.dir = f.dir; f.inv = Math.max(f.inv, 14); l.ev('gancho', { f, g }); }
    if (u >= 38) { f.semPeso = 0; if (!d.s) { d.s = 1; f.vy = -4; f.vx = d.dir * 4; } if (f.y >= 0) return 'fim'; return 'segue'; }
    const k = suave(u / 38); f.x = mist(d.x0, d.x1, k); f.y = -170 * Math.pow(Math.abs(Math.cos(Math.PI * k)), .8) * Math.min(1, u / 8) - 6; f.atravessa = 1; d.n = d.n || 0;
    if (d.n < g.hits && u >= (d.prox || 0) && Math.abs(o.x - f.x) < f.larg + o.larg + 52 && o.y > f.y - 210) { d.n++; d.prox = u + 8; const r = l.acerta(f, o, { dn: g.dn / g.hits, hs: 28, px: 10, ly: d.n === g.hits ? -10 : 0, f: 2, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1, dir: d.dir }); if (r) f.acertou = r; } return 'segue';
  } },
  rajada: { I: 8, R: 14, A: g => g.hits * (g.int || 5), passo(l, f, g, u, d) {
    if (u < 0) return; const int = g.int || 5; if (g.avanca) { d.move = 1; f.vx = f.dir * g.avanca; } if (u % int || u / int >= g.hits) return; const i = u / int, fim = i === g.hits - 1, o = f.outro; l.ev('vento', { f, forca: fim ? 3 : 1, el: g.el, i });
    const r = bateFrente(l, f, o, g.alc * f.K.esc + 20, { dn: g.dn / g.hits, px: fim ? 12 : 2.4, ly: fim ? -8 : 0, f: fim || g.hits < 4 ? 3 : 1, leve: g.hits > 3 && !fim, el: g.el, hs: 26, y: o.y - o.altura * (.35 + (i * .37 % .5)) }); if (r) { f.acertou = r; if (g.forma !== 'x' && l.rnd() < .2) l.ev('faisca', { x: o.x, y: o.y - 100, el: g.el }); } if (int > 9) l.ev('pisao', { f, el: g.el, x: f.x + f.dir * 100 });
  } },
  puxao: { I: 9, R: 13, A: g => g.dur, passo(l, f, g, u, d) {
    if (u < 0) return; const o = f.outro, vazio = g.forma === 'vazio'; if (u === 0) { l.ev('puxao', { f, g }); d.cx = f.x + f.dir * (vazio ? 190 : 70); }
    const dx = d.cx - o.x; if (Math.abs(dx) < g.alc && !o.inv && o.estado !== 'caido') { const k = g.forca * (1 - Math.abs(dx) / g.alc * .5) * (o.defende ? .4 : 1); if (Math.abs(dx) > k) o.x += Math.sign(dx) * k; if (o.y < 0) o.y += (-90 - o.y) * .03; }
    for (const p of l.projeteis) if (p.f !== f && Math.abs(p.x - d.cx) < g.alc) { p.vx += (d.cx - p.x) * .012; p.vy += (-f.peito - p.y) * .02; if (Math.abs(p.x - d.cx) < 60) { p.morto = 1; f.energia = Math.min(100, f.energia + 6); l.ev('absorve', { x: p.x, y: p.y, el: g.el }); } }
    if (u === g.dur - 1) { if (Math.abs(o.x - d.cx) < (g.estoura ? 165 : 130)) { const r = l.acerta(f, o, { dn: g.dn, hs: 32, px: g.estoura ? 9 : 11, ly: -10, f: 3, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1, dir: vazio ? undefined : f.dir }); if (r) f.acertou = r; } l.ev('explode', { x: d.cx, y: -110, r: g.estoura ? 150 : 100, el: g.el }); }
  } },
  giro: { I: 7, R: 13, A: g => g.dur, passo(l, f, g, u, d) {
    if (u < 0) { return; } const o = f.outro, int = Math.max(4, Math.floor(g.dur / g.hits)); f.refletindo = g.reflete && u < g.dur; d.move = 1; if (u === 0) l.ev('giro', { f, g }); f.vx = u < g.dur ? f.dir * (g.avanca || 0) : f.vx * .6; d.n = d.n || 0;
    if (u < g.dur && u >= (d.prox || 0) && Math.hypot(o.x - f.x, 0) < g.raio * f.K.esc + o.larg && o.y > -190) { d.n++; d.prox = u + int; const fim = u + int >= g.dur, r = l.acerta(f, o, { dn: g.dn / g.hits, hs: 24, px: fim ? 10 : (g.avanca || 0) * .9 + 1, ly: fim ? -9 : 0, f: fim ? 3 : 1, leve: g.hits > 3 && !fim, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1 }); if (r) f.acertou = r; if (u % 10 < int) l.ev('vento', { f, forca: 1, el: g.el }); }
    if (u >= g.dur) f.refletindo = 0;
  } },
  orbita: { I: 13, R: 11, A: () => 4, passo(l, f, g, u) {
    if (u !== 0) return; l.zonas = l.zonas.filter(z => !(z.f === f && z.orb)); l.zonas.push(new Zona(l, f, { segue: 1, orb: g.q, g, oy: -f.peito * .9, raio: g.raio * 1.05, dur: g.dur, hits: 5, int: 30, dn: g.dn / 3, el: g.el, forma: g.forma, empurra: 5, sobra: 10, resta2: g.q, fn(l, z) { for (const p of l.projeteis) if (p.f !== f && !p.alt && Math.hypot(p.x - z.x, p.y + f.peito) < z.raio && z.resta2-- > 0) { p.morto = 1; l.ev('choque', { x: p.x, y: p.y, el: z.el, el2: p.el }); } if (f.estado === 'voa' || f.estado === 'caido') z.t = 9999; } })); l.ev('orbita', { f, el: g.el });
  } },
  eco: { I: 9, R: 15, A: g => Math.ceil(g.dist / g.v), passo(l, f, g, u, d, G) {
    if (u === 0) l.invocados.push(new Invocado(l, f, { dur: 200, el: g.el, v: g.v, forma: 'eco' }, { acao: 'eco', x: f.x, espera: g.atraso, dn: g.dn * .55, def: f.def, G: { M: G.M } }));
    return TIPOS.investida.passo(l, f, { dist: g.dist, v: g.v, hits: 1, el: g.el, dn: g.dn * .55 }, u, d, G);
  } },
  rebobina: { I: 9, R: 13, A: () => 12, passo(l, f, g, u, d) {
    if (u === 0) { d.x = f.hist[0] != null ? f.hist[0] : f.x; d.v = 0; for (let i = 2; i < f.hist.length; i += 3) d.v = Math.max(d.v, f.hist[i]); f.oculto = 9; f.inv = Math.max(f.inv, 20); l.ev('rebobina', { f, x0: f.x, x1: d.x }); }
    if (u === 9) { f.x = limX(d.x); if (d.v > f.vida) f.vida = Math.min(f.vidaMax, f.vida + (d.v - f.vida) * g.cura); f.vira(); l.ev('cura', { f }); f.st = {}; l.zonas.push(new Zona(l, f, { x: f.x, y: 0, oy: -90, raio: 135, dur: 6, dn: g.dn, el: g.el, forma: 'onda', lanca: 9, empurra: 9 })); }
  } },
  portal: { I: 11, R: 13, A: () => 24, passo(l, f, g, u, d) {
    paira(f); const o = f.outro; if (u === 0) { d.x = limX(o.x + o.vx * 8); d.s = l.rnd() < .5 ? 1 : -1; l.ev('portal', { f, x: d.x - d.s * 96, y: o.y - 120, x0: f.x + f.dir * 96, s: d.s, el: g.el }); d.y = o.y - 120; l.zonas.push(new Zona(l, f, { x: d.x, y: d.y, raio: 66, espera: 13, dur: 6, dn: g.dn, el: g.el, forma: 'punhoPortal', s: d.s, dir: d.s, lanca: 8, empurra: 9, sobra: 16, f3: 3, aoAcertar: (l, z, o, r) => { f.acertou = r; } })); }
  } },
  dados: { I: 12, R: 12, A: () => 14, passo(l, f, g, u, d) {
    if (u === 0) { d.n = 1 + Math.floor(l.rnd() * 6); l.ev('dado', { f, n: d.n }); }
    if (u === 10) { const n = d.n, [x, y] = mao(f); solta(l, f, { v: 13, arco: .32, el: g.el, forma: 'dado', dura: 110, explode: n > 3 ? 50 + n * 14 : 0, lanca: n > 4 ? 7 + n : 0, st: n === 4 ? 'atordoa' : null, std: 30, quica: n < 4 ? 1 : 0 }, { x, y, vx: f.dir * 13, vy: -5, r: 15 + n * 4, dn: g.dn * [.35, .6, .85, 1.02, 1.25, 1.85][n - 1], n }); }
  } },
  encanta: { I: 13, R: 11, A: g => g.dur + 8, passo(l, f, g, u, d) {
    if (u < 0) return; const o = f.outro; if (u === 0) l.ev('encanta', { f, g });
    if (!d.ok) { if (u > 2 && u < 16 && Math.abs(o.x - f.x) < g.alc * u / 12 && o.y > -10 && !o.inv && !['caido', 'levanta', 'agarrado'].includes(o.estado)) { if (o.contra) { l.disparaContra(o, f, { x: o.x, y: -100, proj: 1 }); return 'fim'; } const def = o.defende || o.estado === 'bloqueio' || (o.livre && (o.ent.G || o.tras())); if (def || o.imune.encanto > 0) { l.acerta(f, o, { dn: 10, hs: 10, px: 3, f: 1, el: g.el, x: o.x, y: o.y - 130, esp: 1 }); d.ok = -1; } else { l.aplica(o, 'encanto', g.dur); d.ok = 1; f.acertou = 1; } } if (u > 22) return 'fim'; return; }
    if (d.ok < 0) return u > 26 ? 'fim' : undefined;
    if (!d.bateu && (Math.abs(o.x - f.x) < f.larg + o.larg + 34 || u >= g.dur)) { d.bateu = u; if (Math.abs(o.x - f.x) < 200) l.acerta(f, o, { dn: g.dn, hs: 34, px: 10, ly: -12, f: 3, el: g.el, x: o.x, y: o.y - o.altura * .5, esp: 1, sem: 1, dir: f.dir }); } if (d.bateu && u > d.bateu + 12) return 'fim';
  } },
  marca: { I: 7, R: 11, A: () => 14, passo(l, f, g, u, d) {
    const o = f.outro; if (u === 0) { if (f.marca && f.marca.t > l.t) { d.vai = f.marca; f.marca = null; f.oculto = 7; f.inv = Math.max(f.inv, 16); l.ev('teleporte', { f, el: g.el, x: f.x, y: f.y }); } else { const x = limX(o.x); f.marca = { x, t: l.t + g.dur }; f.energia = Math.min(100, f.energia + g.c * .5); l.ev('marca', { f, x, el: g.el }); } }
    if (d.vai && u === 7) { f.x = d.vai.x; f.y = 0; f.vira(); l.ev('reaparece', { f, el: g.el, x: f.x, y: 0 }); l.zonas.push(new Zona(l, f, { x: f.x, y: 0, oy: -80, raio: g.raio, dur: 6, dn: g.dn, el: g.el, forma: 'pancada', lanca: 14, empurra: 5, f3: 3, aoAcertar: (l, z, o, r) => { f.acertou = r; } })); l.ev('pisao', { f, el: g.el, x: f.x, forte: 1 }); }
  } },
  voo: { I: 8, R: 12, A: () => 62, passo(l, f, g, u, d) {
    if (u < 0) return; const o = f.outro; d.move = 1; f.vx = f.vy = 0; if (u === 0) { d.x0 = f.x; d.x1 = limX(o.x + f.dir * 240); d.dir = f.dir; f.inv = Math.max(f.inv, 46); l.ev('sobe', { f, g }); }
    if (u >= 60) { f.semPeso = 0; if (f.y >= 0) return 'fim'; return 'segue'; } f.semPeso = 1; f.atravessa = 1; const k = u / 60; f.x = mist(d.x0, d.x1, suave(k)); f.y = -g.alt * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2) * (k > .82 ? 1 - (k - .82) * 2 : 1) - 2;
    if (u >= 20 && u < 20 + g.q * 9 && (u - 20) % 9 === 0) solta(l, f, { v: 5, arco: .5, el: g.el, forma: g.forma, explode: 82, r: 15, dura: 100 }, { x: f.x, y: f.y - 20, vx: lim((o.x + o.vx * 14 - f.x) / 24, -8, 8), vy: 2, dn: g.dn / g.q * 1.15 }); return 'segue';
  } }
};

// ==================== supremos ====================
// D duração total; T0 instante em que o rival precisa ter defendido ou esquivado.
function distribui(l, c, t, a, b, n) { // n golpes entre a e b, o último mais forte
  if (n === 1) { if (t === b) l.golpeCinema(c, 1, 2); return; }
  for (let i = 0; i < n; i++) if (t === Math.round(a + (b - a) * i / (n - 1))) { if (i === n - 1) l.golpeCinema(c, .36, 2); else l.golpeCinema(c, .64 / (n - 1), 0); }
}
const gestoC = (f, n, I, A, R) => { f.cg = { M: GESTOS[n], t: 0, I, A, R }; };
const segura = (c, o, x, y, k = .16) => { if (c.res === 'pegou') { o.x += (limX(x) - o.x) * k; o.y += (y - o.y) * k; if (o.y > 0) o.y = 0; } };
const SUPREMOS = {
  uGigante: { T0: 30, D: g => ({ cruza: 150, cai: 150, paira: 170, soca: 160, bica: 165, fecha: 150, morde: 150, cerca: 160, engole: 175, sobe: 145, aperta: 165, foto: 165 })[g.mov] || 150, passo(l, c, f, o, t) {
    const m = c.g.mov, n = c.g.hits; if (t === 1) gestoC(f, { cai: 'ergue', sobe: 'chao', fecha: 'duasMaos', foto: 'atira', aperta: 'duasMaos' }[m] || 'ergue', 14, c.D - 40, 24);
    const alto = { cruza: -70, cai: 0, paira: -110, soca: -40, bica: -20, fecha: -60, morde: -80, cerca: -90, engole: -170, sobe: -210, aperta: -20, foto: 0 }[m];
    const x = { cruza: c.ox0 + f.dir * Math.max(0, t - 50) * 1.6 }[m] || c.ox0;
    if (t > 30) segura(c, o, x + Math.sin(t * .5) * 5, m === 'cai' && t < 60 ? 0 : alto + Math.sin(t * .35) * 12);
    if (m === 'bica' || m === 'soca') distribui(l, c, t, 42, 136, n); else if (m === 'cai') distribui(l, c, t, 52, 128, n); else if (m === 'sobe') distribui(l, c, t, 46, 118, n); else if (m === 'fecha' || m === 'morde') distribui(l, c, t, 60, 124, n); else if (m === 'foto') distribui(l, c, t, 70, 140, n); else distribui(l, c, t, 46, c.D - 22, n);
  } },
  uCorte: { T0: 26, D: g => g.hits === 1 ? 150 : 158, passo(l, c, f, o, t) {
    const um = c.g.hits === 1; if (t === 1) gestoC(f, 'estoca', 22, 40, 30); if (t < 22) { f.x += (c.x0 - f.dir * 26 - f.x) * .1; }
    else if (t < 32) { const alvo = limX(c.ox0 + f.dir * 190); f.x += (alvo - f.x) * .5; if (t === 24) l.ev('corteCinema', { c }); } if (t === 40) { gestoC(f, 'poder', 16, 60, 24); }
    if (um) { segura(c, o, c.ox0, 0); if (t === 96) l.golpeCinema(c, 1, 2); }
    else { if (t > 30 && t < 130) { f.oculto = 3; segura(c, o, c.ox0, -60 + Math.sin(t * .3) * 10); } distribui(l, c, t, 40, 132, c.g.hits); if (t === 131) { f.x = limX(c.ox0 + f.dir * 170); } }
    if (t === c.D - 16) f.vira();
  } },
  uChuva: { T0: 34, D: () => 176, passo(l, c, f, o, t) { if (t === 1) gestoC(f, 'ergue', 14, 126, 26); if (t > 34) segura(c, o, c.ox0, -22 + Math.sin(t * .4) * 10); distribui(l, c, t, 42, 148, Math.min(13, Math.round(c.g.q * .55))); } },
  uChao: { T0: 28, D: () => 156, passo(l, c, f, o, t) { if (t === 1) gestoC(f, 'chao', 16, 104, 26); if (t > 30) segura(c, o, c.ox0, -120 - Math.sin(t * .2) * 40, .1); distribui(l, c, t, 32, 128, 10); } },
  uRajada: { T0: 20, D: g => g.ritmo ? 190 : 164, passo(l, c, f, o, t) {
    const n = c.g.hits, a = 24, b = c.D - 34; if (t === 1) { gestoC(f, f.def.esp[0].k === 'investida' ? f.def.esp[0].g : 'investe', 8, 8, 6); }
    if (t < 18) { f.x += (c.ox0 - f.dir * 90 - f.x) * .18; } const passo = (b - a) / (n - 1), i = Math.floor((t - a) / passo);
    if (t >= a && t < b) { if (c.i !== i) { c.i = i; const s = i % 2 ? 1 : -1; if (c.res !== 'errou') { f.x = limX(o.x - s * (92 + l.rnd() * 30)); f.y = i % 3 === 2 ? -120 - l.rnd() * 90 : i % 3 === 1 ? -40 : 0; f.dir = s; } c.gi = (c.gi || 0) + 1; const L = ['L1', 'L2', 'L3', 'F', 'AF']; const M = f.golpes[L[c.gi % L.length]].M; f.cg = { M, t: 0, I: 2, A: Math.max(4, passo - 4), R: 4 }; l.ev('vento', { f, forca: 2, el: c.g.el }); } f.semPeso = 1; segura(c, o, c.ox0, -90 - Math.sin(t * .13) * 60, .2); }
    if (t === Math.round(b) - 8) { f.dir = f.lado === 0 ? 1 : -1; f.dir = Math.sign(o.x - c.x0) || f.dir; f.x = limX(o.x - f.dir * 120); f.y = 0; f.semPeso = 0; gestoC(f, GESTOS[f.def.esp[1].g] ? 'socoForte' : 'socoForte', 7, 14, 18); if (f.def.arma && f.def.arma !== 'nenhuma') gestoC(f, 'corte', 7, 14, 18); }
    distribui(l, c, t, a, Math.round(b), n);
  } },
  uFeixe: { T0: 36, D: g => g.hits === 1 ? 160 : 168, passo(l, c, f, o, t) {
    const um = c.g.hits === 1; if (t === 1) gestoC(f, f.def.estilo === 'arma' ? 'atira' : 'duasMaos', um ? 70 : 32, um ? 40 : 96, 24); if (um) { segura(c, o, c.ox0, 0); if (t === 84) l.golpeCinema(c, 1, 2); if (t === 72) l.ev('disparo', { c }); return; }
    if (t > 36) segura(c, o, c.ox0 + f.dir * (t - 36) * .8, -40 + Math.sin(t * .5) * 6); if (t === 34) l.ev('disparo', { c }); distribui(l, c, t, 38, 142, c.g.hits);
  } },
  uNova: { T0: 44, D: () => 158, passo(l, c, f, o, t) { if (t === 1) gestoC(f, 'poder', 42, 70, 26); if (t < 44) { const d = o.x - f.x; if (Math.abs(d) > 170) o.x -= Math.sign(d) * 6; } if (t === 44) l.ev('nova', { c }); if (t > 44) segura(c, o, f.x + Math.sign(o.x - f.x || f.dir) * 240, -110 + Math.sin(t * .4) * 14, .07); distribui(l, c, t, 46, 128, c.g.hits); } },
  uDominio: { T0: 38, D: g => g.forma === 'seisMundos' ? 236 : 178, passo(l, c, f, o, t) { if (t === 1) gestoC(f, 'invoca', 18, c.D - 60, 26); if (t > 38) segura(c, o, c.ox0, -70 + Math.sin(t * .22) * 34, .12); distribui(l, c, t, 44, c.D - 26, c.g.hits); } }
};
