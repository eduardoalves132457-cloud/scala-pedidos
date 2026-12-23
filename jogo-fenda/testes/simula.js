'use strict';
// Faz lutas entre computadores, sem desenhar nada, para achar erros e medir o equilíbrio.
// uso: node testes/simula.js [voltas] [nível 0..1] [tudo] [primeira volta]   (a primeira volta permite rodar partes diferentes ao mesmo tempo)
const carrega = require('./carrega');
const { avalia } = carrega(carrega.LUTA);
const voltas = +process.argv[2] || 1, nivel = process.argv[3] ? +process.argv[3] : .6, v0 = +process.argv[5] || 0;
avalia(`
function simula(a, b, semente, nivel) {
  const l = new Luta({ a, b, semente, vitorias: 1 }), i1 = new IA(l, 0, nivel, semente), i2 = new IA(l, 1, nivel, semente + 3);
  const u = { esp: {}, acertos: {}, t: 0, sup: 0, supRes: {}, tempo: 0, maiorCombo: 0, ev: {} };
  let parado = 0;
  while (l.fase !== 'vitoria' && u.t < 60 * 140) {
    l.passo(i1.entrada(), i2.entrada()); u.t++;
    for (const e of l.eventos) {
      u.ev[e.n] = (u.ev[e.n] || 0) + 1;
      if (e.n === 'especial') { const k = e.d.f.def.id + ':' + e.d.i; u.esp[k] = (u.esp[k] || 0) + 1; e.d.f._ult = k; }
      if (e.n === 'acerto' && e.d.esp && e.d.a && !e.d.cinema && e.d.dano > 0) { const k = e.d.a._ult; if (k) u.acertos[k] = (u.acertos[k] || 0) + e.d.dano; }
      if (e.n === 'supremoRes') { u.sup++; u.supRes[e.d.c.res] = (u.supRes[e.d.c.res] || 0) + 1; }
      if (e.n === 'combo') u.maiorCombo = Math.max(u.maiorCombo, e.d.n);
      if (e.n === 'tempo') u.tempo = 1;
    }
    for (const f of l.f) { if (!isFinite(f.x) || !isFinite(f.y) || !isFinite(f.vida)) throw Error('NaN em ' + f.def.id + ' estado ' + f.estado); if (Math.abs(f.x) > 1000 || f.y > 1) throw Error('fora da arena ' + f.def.id + ' ' + f.x + ',' + f.y); }
  }
  u.fim = l.fase; u.venc = l.vencedor; u.vidas = l.f.map(f => f.vida / f.vidaMax); u.estados = l.f.map(f => f.estado); return u;
}
`);
const ids = avalia('LUTADORES.map(q => q.id)');
const vit = {}, jogos = {}, esp = {}, dano = {}; let erros = 0, t = 0, n = 0, tempo = 0, sup = 0, supRes = {}, maior = 0; const falhas = {}; const ev = {};
const ini = Date.now();
for (let v = v0; v < v0 + voltas; v++) for (let i = 0; i < ids.length; i++) {
  const j = (i + 1 + (v * 7 + i * 3 + v) % (ids.length - 1)) % ids.length; if (i === j) continue;
  const a = ids[i], b = ids[j];
  try {
    const u = avalia(`simula(LUTADORES[${i}], LUTADORES[${j}], ${v * 1000 + i + 1}, ${nivel})`);
    if (u.fim !== 'vitoria') { falhas['não terminou: ' + u.estados] = (falhas['não terminou: ' + u.estados] || 0) + 1; }
    n++; t += u.t; tempo += u.tempo; sup += u.sup; maior = Math.max(maior, u.maiorCombo); for (const k in u.supRes) supRes[k] = (supRes[k] || 0) + u.supRes[k];
    jogos[a] = (jogos[a] || 0) + 1; jogos[b] = (jogos[b] || 0) + 1; if (u.venc >= 0) { const w = u.venc ? b : a; vit[w] = (vit[w] || 0) + 1; }
    for (const k in u.esp) esp[k] = (esp[k] || 0) + u.esp[k]; for (const k in u.acertos) dano[k] = (dano[k] || 0) + u.acertos[k]; for (const k in u.ev) ev[k] = (ev[k] || 0) + u.ev[k];
  } catch (e) { erros++; const m = e.message + ' | ' + (e.stack || '').split('\n').slice(1, 4).map(s => s.trim()).join(' < '); falhas[m] = (falhas[m] || 0) + 1; if (Object.keys(falhas).length < 12) console.log('ERRO', a, 'x', b, m); }
}
console.log(`${n} lutas, ${erros} com erro, ${(Date.now() - ini) / 1000 | 0}s | média ${(t / n / 60).toFixed(1)}s por round, ${tempo} por tempo, supremos ${(sup / n).toFixed(2)}/luta`, supRes, 'maior combo', maior);
console.log('eventos/luta', Object.fromEntries(Object.entries(ev).map(([k, x]) => [k, +(x / n).toFixed(1)])));
console.log('falhas', falhas);
if (process.argv[4]) {
  const r = ids.map(i => [i, (vit[i] || 0) / (jogos[i] || 1), jogos[i]]).sort((a, b) => b[1] - a[1]); console.log(r.map(x => `${x[0]} ${(x[1] * 100).toFixed(0)}%`).join('  '));
  const q = avalia('LUTADORES.flatMap(d => d.esp.map((g, i) => [d.id + ":" + i, g.k, g.n, g.dn]))').map(([k, tp, nm, dn]) => [k, tp, nm, dn, esp[k] || 0, (dano[k] || 0) / (esp[k] || 1)]);
  const porTipo = {}; for (const [k, tp, , dn, u, d] of q) { const z = porTipo[tp] = porTipo[tp] || { usos: 0, d: 0, dn: 0, n: 0 }; z.usos += u; z.d += d * u; z.dn += dn * u; z.n++; }
  console.log(Object.entries(porTipo).map(([k, z]) => `${k}: ${z.usos} usos, rende ${(z.d / Math.max(1, z.usos)).toFixed(0)} de ${(z.dn / Math.max(1, z.usos)).toFixed(0)}`).join('\n'));
  if (process.argv[4] === 'tudo') console.log(q.map(x => `${x[0]} ${x[1]} "${x[2]}" usos ${x[4]} rende ${x[5].toFixed(0)}/${x[3]}`).join('\n'));
}
process.exitCode = erros ? 1 : 0;
