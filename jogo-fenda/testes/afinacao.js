'use strict';
// Mede a afinação de cada instrumento melódico em várias alturas (em centésimos de semitom).
const carrega = require('./carrega.js'), { avalia, contexto } = carrega(['base', 'sintese', 'instrumentos']); let ruins = 0;
const L = 'marimba koto shamisen viola cravo harpa guitarra baixo baixoS tuba shaku pife sanfona rabeca cordas metais trompa berrante orgao coral coralU quadrada solo serraS belisca estrelinha tubular sininho'.split(' ');
for (const ins of L) { const R = []; for (const f of /baixo|tuba|guitarra/.test(ins) ? [55, 73.42, 98, 146.83] : /pife|estrelinha|sininho/.test(ins) ? [440, 587.33, 880, 1174.66] : [146.83, 293.66, 440, 587.33, 880]) { contexto._i = ins; contexto._f = f; const s = avalia('(() => { const s = new Faixa(1, 3); INST[_i](s, 0, _f, .8, 1); return s; })()'), TX = 44100, x = new Float64Array(s.n); for (let i = 0; i < s.n; i++) x[i] = s.E[i] + s.D[i];
  // procura o parcial mais perto do esperado (fundamental ou oitava) por Goertzel fino
  const i0 = Math.round(.12 * TX), n = Math.round(.45 * TX), pot = q => { let c = 0, d = 0; const w = 2 * Math.PI * q / TX; for (let i = 0; i < n; i++) { const h = .5 - .5 * Math.cos(2 * Math.PI * i / n), v = (x[i0 + i] || 0) * h; c += v * Math.cos(w * i); d += v * Math.sin(w * i); } return c * c + d * d; };
  let melhor = null; for (const h of [1, 2]) { let bc = 0, bp = -1; for (let c = -60; c <= 60; c += 4) { const p = pot(f * h * Math.pow(2, c / 1200)); if (p > bp) { bp = p; bc = c; } } const c0 = bc; for (let c = c0 - 4; c <= c0 + 4; c++) { const p = pot(f * h * Math.pow(2, c / 1200)); if (p > bp) { bp = p; bc = c; } } if (!melhor || bp > melhor.p) melhor = { p: bp, c: bc, h }; } R.push(melhor.c); }
  const pior = Math.max(...R.map(Math.abs)); if (pior > 14) ruins++; console.log(ins.padEnd(12), R.map(c => String(c).padStart(4)).join(' '), pior > 14 ? '  <- desafinado' : ''); }
process.exit(ruins ? 1 : 0);
