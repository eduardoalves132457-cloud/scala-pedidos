'use strict';
// Fabrica todos os sons do jogo e confere: sem erro, sem amostra inválida, sem estouro, sem silêncio, começo e fim limpos.
// uso: node testes/sons.js [parte] [partes] [pasta para gravar .wav]
const fs = require('fs'), path = require('path'), carrega = require('./carrega.js');
const { avalia, contexto } = carrega(carrega.DADOS.concat(['elementos', 'golpes', 'sintese', 'instrumentos', 'sons', 'sons-2']));
const parte = +process.argv[2] || 0, partes = +process.argv[3] || 1, pasta = process.argv[4], filtro = process.argv[5] && new RegExp(process.argv[5]);
const nomes = avalia(`(() => { const L = new Set(Object.keys(SONS)); for (const k in ELEM) { L.add('lanca:' + k); L.add('bate:' + k); } for (const m in VINHETA) L.add('vinheta:' + m); for (const f of LUTADORES) { for (let i = 0; i < 3; i++) L.add('esp:' + f.id + ':' + i); L.add('sup:' + f.id); for (const t in GRITO) for (let i = 0; i < GRITO[t].length; i++) L.add('grito:' + f.id + ':' + t + ':' + i); } return [...L]; })()`);
function wav(s) { const n = s.n, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(44100, 24); b.writeUInt32LE(176400, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s.E[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s.D[i])) * 32767), 46 + i * 4); } return b; }
let ruins = 0, feitos = 0, lentos = [], total = 0;
nomes.forEach((nome, i) => {
  if (i % partes !== parte || (filtro && !filtro.test(nome))) return; const t0 = performance.now(); let s; try { contexto._nome = nome; s = avalia('fabricaSom(_nome)'); } catch (e) { console.log('ERRO', nome, e.message, String(e.stack).split('\n')[1]); ruins++; return; }
  const ms = performance.now() - t0; total += ms; feitos++; if (ms > 160) lentos.push(nome + ' ' + Math.round(ms) + 'ms'); let mx = 0, nan = 0, q = 0, dc = 0; for (const b of [s.E, s.D]) for (let j = 0; j < b.length; j++) { const x = b[j]; if (x !== x) nan++; mx = Math.max(mx, Math.abs(x)); q += x * x; dc += x; } const rms = Math.sqrt(q / (2 * s.n));
  const P = []; if (nan) P.push('NaN ' + nan); if (mx > .99) P.push('estoura ' + mx.toFixed(2)); if (mx < .04) P.push('quase mudo ' + mx.toFixed(3)); if (Math.abs(dc / (2 * s.n)) > .01) P.push('desvio'); if (Math.abs(s.E[s.n - 1]) > .01) P.push('fim com estalo'); if (Math.abs(s.E[0]) > .25) P.push('começo seco ' + s.E[0].toFixed(2)); if (s.n < 1500) P.push('curto demais ' + s.n); if (P.length) { ruins++; console.log(nome, P.join(', ')); }
  if (pasta) fs.writeFileSync(path.join(pasta, nome.replace(/:/g, '_') + '.wav'), wav(s));
});
console.log(`parte ${parte + 1}/${partes}: ${feitos} sons, ${ruins} com problema, ${(total / feitos).toFixed(0)} ms por som` + (lentos.length ? '; lentos: ' + lentos.slice(0, 8).join(', ') : ''));
process.exit(ruins ? 1 : 0);
