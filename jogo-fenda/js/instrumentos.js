'use strict';
// Instrumentos (usados na música e nos golpes) e gestos de som reaproveitados pelos efeitos.
// Todo instrumento é fn(s, t, f, d, a): faixa, instante, frequência, duração e volume.

const INST = {
  // ---- percussão ----
  bumbo(s, t, f, d, a) { s.tom({ t, f: 168, f1: 47, cv: .35, d: .3, a: .95 * a }); s.ruido({ t, d: .012, tipo: 'lp', f: 5200, a: .4 * a, est: 0 }); },
  bumbao(s, t, f, d, a) { s.tom({ t, f: 120, f1: 36, cv: .4, d: .55, a: .95 * a }); s.ruido({ t, d: .03, tipo: 'lp', f: 2600, a: .4 * a, est: 0 }); },
  caixa(s, t, f, d, a) { s.tom({ t, f: 236, f1: 176, d: .13, o: 'tri', a: .5 * a }); s.ruido({ t, d: .21, tipo: 'hp', f: 1500, a: .52 * a }); s.ruido({ t, d: .09, tipo: 'bp', f: 3600, q: .8, a: .4 * a, est: 0 }); },
  marcha(s, t, f, d, a) { s.tom({ t, f: 290, f1: 230, d: .07, o: 'tri', a: .4 * a }); s.ruido({ t, d: .12, tipo: 'bp', f: 4200, q: .7, a: .6 * a }); },
  chimbal(s, t, f, d, a) { s.ruido({ t, d: .055, tipo: 'hp', f: 7600, a: .34 * a }); },
  chimbalA(s, t, f, d, a) { s.ruido({ t, d: .3, tipo: 'hp', f: 6900, a: .32 * a }); },
  prato(s, t, f, d, a) { s.ruido({ t, d: 1.7, tipo: 'hp', f: 4300, f1: 6800, a: .42 * a }); s.modos({ t, f: 2900, d: 1.3, rz: [1, 1.34, 1.71, 2.13, 2.57, 3.01], a: .1 * a, ab: .2, pan: .3 }); },
  palma(s, t, f, d, a) { for (const q of [0, .011, .021]) s.ruido({ t: t + q, d: .02, tipo: 'bp', f: 1500, q: 1.1, a: .7 * a }); s.ruido({ t: t + .03, d: .15, tipo: 'bp', f: 1350, q: .9, a: .5 * a }); },
  taiko(s, t, f, d, a) { s.tom({ t, f: 104, f1: 58, cv: .4, d: .6, a: .9 * a }); s.modos({ t, f: 92, d: .32, rz: [1, 1.59, 2.14, 2.65], a: .4 * a }); s.ruido({ t, d: .05, tipo: 'lp', f: 1700, a: .6 * a, est: 0 }); },
  shime(s, t, f, d, a) { s.tom({ t, f: 420, f1: 330, d: .1, o: 'tri', a: .5 * a }); s.ruido({ t, d: .045, tipo: 'bp', f: 2300, q: .9, a: .5 * a, est: 0 }); },
  zabumba(s, t, f, d, a) { s.tom({ t, f: 96, f1: 52, cv: .5, d: .42, a: .95 * a }); s.ruido({ t, d: .03, tipo: 'lp', f: 900, a: .5 * a, est: 0 }); },
  bacalhau(s, t, f, d, a) { s.tom({ t, f: 360, f1: 300, d: .05, o: 'tri', a: .32 * a }); s.ruido({ t, d: .05, tipo: 'bp', f: 2500, q: .8, a: .55 * a, est: 0 }); },
  trianguloA(s, t, f, d, a) { s.modos({ t, f: 4150, d: .55, rz: [1, 1.51, 2.17, 2.83], a: .22 * a, ab: .3, pan: .35 }); },
  triangulo(s, t, f, d, a) { s.modos({ t, f: 4150, d: .06, rz: [1, 1.51, 2.17, 2.83], a: .24 * a, ab: .2, pan: .35 }); },
  agogo(s, t, f, d, a) { s.modos({ t, f: f || 860, d: .26, rz: [1, 1.51, 2.36, 3.4], a: .34 * a, pan: -.4 }); },
  tambor(s, t, f, d, a) { s.tom({ t, f: (f || 150) * 1.2, f1: f || 150, cv: .4, d: .3, a: .7 * a }); s.ruido({ t, d: .03, tipo: 'lp', f: 2200, a: .35 * a, est: 0 }); },
  chocalho(s, t, f, d, a) { s.ruido({ t, d: .07, at: .022, tipo: 'hp', f: 5600, a: .28 * a, pan: -.2 }); },
  pandeiro(s, t, f, d, a) { s.ruido({ t, d: .1, tipo: 'bp', f: 7800, q: 1.6, a: .3 * a }); s.modos({ t, f: 5200, d: .1, rz: [1, 1.21, 1.47, 1.69], a: .1 * a, pan: .2 }); },
  estala(s, t, f, d, a) { s.modos({ t, f: 1750, d: .07, rz: [1, 1.7], a: .4 * a }); s.ruido({ t, d: .02, tipo: 'bp', f: 2600, a: .4 * a, est: 0 }); },
  bloco(s, t, f, d, a) { s.modos({ t, f: f || 920, d: .1, rz: MAT.madeira, a: .5 * a }); },
  bigorna(s, t, f, d, a) { s.modos({ t, f: f || 1240, d: .85, rz: MAT.metal, a: .36 * a, ab: .5 }); s.ruido({ t, d: .012, tipo: 'hp', f: 3000, a: .5 * a, est: 0 }); },
  gongo(s, t, f, d, a) { s.modos({ t, f: f || 98, d: d || 3, at: .012, rz: [1, 1.36, 1.72, 2.04, 2.55, 3.1, 3.9, 4.7], a: .8 * a, ab: .55 }); s.ruido({ t, d: 1.5, at: .16, tipo: 'bp', f: 1700, f1: 700, q: .8, a: .14 * a }); },
  sinao(s, t, f, d, a) { s.modos({ t, f, d: d || 2.6, at: .003, rz: MAT.sinao, g: [.5, 1, .55, .6, .62, .4, .36, .24, .16], ab: .62, a: .9 * a }); },
  sininho(s, t, f, d, a) { s.modos({ t, f, d: d || .9, rz: MAT.sininho, a: .45 * a, ab: .8 }); },
  tubular(s, t, f, d, a) { s.modos({ t, f, d: d || 2, rz: [1, 2.01, 2.99, 4.17, 5.43, 6.79], g: [.7, 1, .7, .5, .3, .2], ab: .4, a: .6 * a }); },
  marimba(s, t, f, d, a) { s.modos({ t, f, d: d || .5, rz: [1, 3.93, 9.2], g: [1, .3, .1], a: .7 * a, ab: 1 }); },
  // ---- cordas ----
  koto(s, t, f, d, a) { s.corda({ t, f, d: Math.max(.5, d * 1.6), br: .72, pos: .12, a: .7 * a, ab: .1 }); },
  shamisen(s, t, f, d, a) { s.corda({ t, f, d: Math.max(.3, d * 1.1), br: 1, pos: .07, a: .75 * a, lon: .6 }); s.ruido({ t, d: .025, tipo: 'bp', f: 1700, q: .8, a: .42 * a, est: 0 }); },
  viola(s, t, f, d, a) { s.corda({ t, f, d: Math.max(.5, d * 1.5), br: .85, pos: .16, a: .55 * a, pan: -.25 }); s.corda({ t: t + .006, f: f * 2.003, d: Math.max(.4, d), br: .9, pos: .14, a: .3 * a, pan: -.1 }); },
  cravo(s, t, f, d, a) { s.corda({ t, f, d: Math.max(.5, d * 1.4), br: 1, pos: .05, a: .5 * a }); s.corda({ t, f: f * 2.002, d: Math.max(.4, d), br: 1, pos: .06, a: .26 * a }); s.ruido({ t, d: .008, tipo: 'hp', f: 3400, a: .2 * a, est: 0 }); },
  harpa(s, t, f, d, a) { s.corda({ t, f, d: Math.max(1, d * 2), br: .42, pos: .3, a: .75 * a }); },
  baixo(s, t, f, d, a) { s.tom({ t, f, d, at: .006, s: .75, de: .12, so: .05, o: 'saw', lp: [1500, 420, .9], a: .52 * a }); s.tom({ t, f, d, at: .006, s: .85, so: .05, a: .5 * a }); s.ruido({ t, d: .012, tipo: 'bp', f: 1800, a: .16 * a, est: 0 }); },
  baixoS(s, t, f, d, a) { s.tom({ t, f, d, at: .004, s: .8, de: .08, so: .03, o: 'quad', du: .32, lp: [2400, 500, 1.6], a: .42 * a }); s.tom({ t, f: f / 2 < 32 ? f : f / 2, d, at: .004, s: .9, so: .03, a: .42 * a }); },
  tuba(s, t, f, d, a) { s.tom({ t, f, d, at: .02, s: .8, de: .1, so: .06, o: 'saw', lp: [420, 520, .8, 900], a: .7 * a }); s.tom({ t, f, d, at: .02, s: .9, so: .06, a: .5 * a }); },
  // ---- sopro e fole ----
  shaku(s, t, f, d, a) { s.tom({ t, f: f * .985, f1: f, cv: .1, d, at: .045, s: .85, so: Math.min(.16, d * .4), vib: [5.2, .009, .3], a: .5 * a }); s.tom({ t, f: f * 2, d, at: .06, s: .7, so: .1, vib: [5.2, .009, .3], a: .1 * a }); s.ruido({ t, d, at: .02, s: .5, de: .08, so: .1, tipo: 'bp', f: f * 1.01, q: 7, a: .55 * a, est: 0 }); s.ruido({ t, d: .06, tipo: 'bp', f: f * 2.4, q: 1.4, a: .2 * a, est: 0 }); },
  pife(s, t, f, d, a) { s.tom({ t, f, d, at: .022, s: .9, so: .05, vib: [6, .006, .25], a: .42 * a }); s.tom({ t, f: f * 2, d, at: .03, s: .8, so: .05, a: .16 * a }); s.ruido({ t, d, at: .012, s: .3, de: .05, so: .05, tipo: 'bp', f: f * 1.5, q: 2, a: .2 * a, est: 0 }); },
  sanfona(s, t, f, d, a) { s.tom({ t, f, d, at: .028, s: .88, de: .08, so: Math.min(.07, d * .4), o: 'quad', du: .3, det: [-10, 0, 11], larg: .5, lp: [3400, 3000, .7], am: [5.6, .12], a: .42 * a }); s.tom({ t, f: f * 2, d, at: .035, s: .8, so: .05, o: 'saw', det: [-6, 7], lp: [4200, 3600], a: .13 * a }); },
  rabeca(s, t, f, d, a) { s.tom({ t, f, d, at: .035, s: .88, so: Math.min(.09, d * .4), o: 'saw', det: [-5, 6], vib: [5.8, .007, .2], lp: [3000, 3600, 1.1], hp: 260, a: .42 * a }); },
  cordas(s, t, f, d, a) { s.tom({ t, f, d, at: .11, s: .9, so: Math.min(.32, d * .4), o: 'saw', det: [-13, -5, 4, 12], larg: .85, vib: [5, .003, .4], lp: [1900, 2500, .7], hp: 140, a: .5 * a }); },
  metais(s, t, f, d, a) { s.tom({ t, f: f * .99, f1: f, cv: .08, d, at: .03, s: .78, de: .1, so: Math.min(.08, d * .4), o: 'saw', det: [-7, 0, 7], larg: .4, lp: [700, 1700, .9, 3400], sat: 1.4, a: .5 * a }); },
  trompa(s, t, f, d, a) { s.tom({ t, f, d, at: .06, s: .88, so: Math.min(.2, d * .4), o: 'saw', det: [-4, 5], lp: [620, 900, .8, 1350], vib: [4.6, .004, .4], a: .62 * a }); },
  berrante(s, t, f, d, a) { s.tom({ t, f: f * .88, f1: f, cv: .06, d, at: .09, s: .9, so: .2, o: 'saw', det: [-7, 8], lp: [480, 900, 1.6, 1500], vib: [5, .012, .5], sat: 2, a: .6 * a }); s.ruido({ t, d, at: .1, s: .6, so: .2, tipo: 'bp', f: f * 4, q: 2, a: .12 * a }); },
  orgao(s, t, f, d, a) { for (const [q, g] of [[.5, .5], [1, 1], [2, .75], [3, .34], [4, .4], [6, .16], [8, .2]]) s.tom({ t, f: f * q, d, at: .014, s: 1, so: .06, det: q > 1 ? [-3, 4] : undefined, a: .2 * g * a }); s.ruido({ t, d: .02, tipo: 'bp', f: 2600, a: .05 * a, est: 0 }); },
  coral(s, t, f, d, a) { for (const [c, p, e] of [[.994, -.7, 1.02], [1, 0, .98], [1.007, .7, 1.05]]) s.voz({ t: t + (p + .7) * .014, d, f0: [[0, f * c * .985], [.08, f * c], [1, f * c]], v: [[0, f > 300 ? 'a' : 'o'], [1, f > 300 ? 'a' : 'O']], vib: [5.1 + p * .5, .011], sopro: .2, esc: (f > 300 ? 1.14 : .94) * e, at: Math.min(.12, d * .3), s: .9, so: Math.min(.25, d * .4), a: .34 * a, pan: p, lp: 5200 }); },
  coralU(s, t, f, d, a) { for (const [c, p] of [[.995, -.7], [1.006, .7]]) s.voz({ t, d, f0: [[0, f * c]], v: [[0, 'u'], [.5, 'o'], [1, 'u']], vib: [4.7, .012], sopro: .25, esc: 1.05, at: Math.min(.2, d * .4), s: .9, so: Math.min(.3, d * .4), a: .42 * a, pan: p, lp: 4200 }); },
  // ---- eletrônicos ----
  quadrada(s, t, f, d, a) { s.tom({ t, f, d, at: .004, s: .72, de: .06, so: .03, o: 'quad', du: .25, vib: [6, .006, .22], a: .3 * a }); },
  solo(s, t, f, d, a) { s.tom({ t, f: f * .97, f1: f, cv: .05, d, at: .006, s: .82, so: .05, o: 'saw', det: [-9, 0, 9], larg: .45, vib: [5.8, .008, .25], lp: [3800, 5200, .9], a: .44 * a }); },
  serraS(s, t, f, d, a) { s.tom({ t, f, d, at: .01, s: .8, so: Math.min(.1, d * .4), o: 'saw', det: [-16, -8, 0, 8, 16], larg: .9, lp: [2600, 4200, .7], hp: 180, a: .5 * a }); },
  belisca(s, t, f, d, a) { s.tom({ t, f, d: Math.max(.16, d), o: 'saw', det: [-7, 7], larg: .6, lp: [5200, 480, 1.4], a: .5 * a }); },
  estrelinha(s, t, f, d, a) { s.tom({ t, f, d: Math.max(.3, d * 1.6), fm: [3.01, 1.6, 3], a: .3 * a }); s.tom({ t, f: f * 2, d: Math.max(.2, d), a: .12 * a }); },
  torcida(s, t, f, d, a) { for (let i = 0; i < 6; i++) s.voz({ t: t + s.r(.03), d: d || .24, f0: [[0, s.r(190, 320)], [.3, s.r(260, 400)], [1, s.r(170, 260)]], v: [[0, 'e'], [1, 'i']], esc: s.r(.92, 1.2), rouco: .25, a: .2 * a, pan: s.r(-.9, .9) }); }
};
// guitarra com distorção de verdade precisa soar junta: fabrica o acorde à parte e satura
INST.guitarra = (s, t, f, d, a, mudo) => { const q = new Faixa(d + .06, Math.round(f)); for (const [r, p] of [[1, 0], [1.4983, .004], [2, .009]]) q.corda({ t: p, f: f * r, d: d + .05, lon: mudo ? .35 : 5, br: mudo ? .5 : .95, pos: .14, a: .5 }); q.cada((b, l) => { for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * (mudo ? 7 : 11) + .12) - .119; s._filtra(b, 'hp', 95); s._filtra(b, 'lp', mudo ? 1900 : 3900 + l * 300, mudo ? 900 : 3300, .8); const n = b.length, k = Math.round(.03 * TX), v = Math.round(d * TX); for (let i = 0; i < n; i++) b[i] *= i < v - k ? 1 : Math.max(0, (v - i) / k); }); const g = mudo ? .42 : .34, i0 = Math.round(t * TX), at = l => l ? Math.round(.009 * TX) : 0; for (let i = 0; i < q.n; i++) { if (i0 + i < s.n) s.E[i0 + i] += q.E[i] * g * a; if (i0 + i + at(1) < s.n) s.D[i0 + i + at(1)] += q.D[i] * g * a; } };
INST.guitarraM = (s, t, f, d, a) => INST.guitarra(s, t, f, Math.min(d, .16), a, 1);

// ---- gestos: pedaços de som que muitos golpes usam ----
const GS = {
  soco(s, t, k = 1, f = 150) { s.tom({ t, f: f * 1.15, f1: f * .28, cv: .5, d: .15 + .11 * k, a: .85 * k }); s.ruido({ t, d: .04, tipo: 'lp', f: 5200, f1: 1200, a: .6 * k, est: 0 }); s.ruido({ t, d: .13, tipo: 'bp', f: 460, q: .9, a: .5 * k, est: 0 }); },
  sub(s, t, k = 1, f = 84, d = .5) { s.tom({ t, f, f1: f * .36, cv: .55, d, a: .9 * k, at: .004 }); },
  sopro(s, t, d, f, fm, f1, a = .5, q = 1.2, at = .4) { s.ruido({ t, d, at: d * at, tipo: 'bp', f, fm, f1, q, a, lon: 1.5 }); },
  estilha(s, t, d, n, f0, f1, mat, a, dd = .18) { s.varios(t, d, n, (tt, i, k) => s.modos({ t: tt, f: s.r(f0, f1), d: dd * s.r(.5, 1.4), rz: MAT[mat], a: a * (1 - k * .7) * s.r(.5, 1), pan: s.r(-.8, .8) }), 1, 1.7); },
  bolhas(s, t, d, n, f0, f1, a) { s.varios(t, d, n, tt => { const f = s.r(f0, f1); s.tom({ t: tt, f, f1: f * s.r(1.4, 2.1), d: s.r(.03, .08), a: a * s.r(.4, 1), pan: s.r(-.7, .7), at: .004 }); }); },
  crepita(s, t, d, n, a) { s.varios(t, d, n, tt => s.ruido({ t: tt, d: s.r(.006, .024), tipo: 'hp', f: s.r(1500, 4800), a: a * s.r(.3, 1), pan: s.r(-.7, .7), est: 0 })); },
  pedrinhas(s, t, d, n, a, f0 = 300, f1 = 1100) { s.varios(t, d, n, (tt, i, k) => { s.modos({ t: tt, f: s.r(f0, f1), d: .06, rz: MAT.pedra, a: a * (1 - k * .6) * s.r(.4, 1), pan: s.r(-.8, .8) }); s.ruido({ t: tt, d: .03, tipo: 'bp', f: s.r(900, 2200), a: a * .5 * (1 - k * .6), pan: s.r(-.8, .8), est: 0 }); }, 1, 1.4); },
  explode(s, t, k = 1, dur = .95) { GS.sub(s, t, k, 98, .62); s.ruido({ t, d: .07, tipo: 'lp', f: 8000, f1: 2600, a: .75 * k }); s.ruido({ t, d: dur, tipo: 'lp', f: 3900, f1: 130, cor: 'm', a: 1.3 * k, sat: 1.7 }); s.ruido({ t: t + .015, d: dur * .55, tipo: 'bp', f: 950, f1: 260, q: .7, a: .6 * k }); GS.crepita(s, t + .07, dur * .7, 20, .26 * k); },
  zap(s, t, d, a = .5, f = 110) { s.tom({ t, f, d, o: 'saw', solto: 1.2, treme: [70, .9], a: a * .8, hp: 260, s: .9, so: d * .4 }); s.tom({ t, f: f * 17, f1: f * 8, d, o: 'quad', solto: 1.5, treme: [95, 1], a: a * .26, s: .8, so: d * .5, hp: 900 }); s.ruido({ t, d, tipo: 'hp', f: 3300, treme: [120, 1], a: a * .5, s: .8, so: d * .5 }); },
  shing(s, t, k = 1, f = 2500) { s.ruido({ t, d: .22, at: .035, tipo: 'bp', f: f * .8, f1: f * 2.5, q: 2, a: .7 * k }); s.modos({ t: t + .012, f, d: .55, rz: MAT.lamina, a: .2 * k, ab: .3 }); },
  corte(s, t, k = 1) { s.ruido({ t, d: .1, tipo: 'bp', f: 5600, f1: 1500, q: 1, a: 1 * k }); s.ruido({ t: t + .012, d: .17, tipo: 'lp', f: 2400, f1: 480, a: .5 * k }); s.modos({ t, f: 2050, d: .22, rz: MAT.lamina, a: .22 * k }); },
  chicote(s, t, k = 1) { s.ruido({ t, d: .035, tipo: 'hp', f: 2600, a: 1.2 * k, est: 0 }); s.ruido({ t: t + .004, d: .09, tipo: 'bp', f: 1500, q: 1.1, a: .6 * k }); s.tom({ t, f: 2200, f1: 420, d: .05, a: .3 * k }); },
  mola(s, t, d, f, f1, a = .5) { s.tom({ t, f, f1, d, a, vib: [26, .09], fm: [1.5, .7, 2], at: .003 }); },
  arpejo(s, t, notas, int, d, a, ins = 'sininho') { notas.forEach((n, i) => INST[ins](s, t + i * int, typeof n === 'string' ? NOTA(n) : n, d, a * (1 - i / notas.length * .3))); },
  tosse(s, t, a) { s.ruido({ t, d: .07, tipo: 'bp', f: 900, a, est: 0 }); },
  corrente(s, t, d, n, a, f0 = 1700, f1 = 3300) { s.varios(t, d, n, tt => s.modos({ t: tt, f: s.r(f0, f1), d: .09, rz: MAT.metal, a: a * s.r(.4, 1), pan: s.r(-.6, .6) }), .8); },
  sussurro(s, t, d, a, esc = 1) { s.varios(t, d, Math.round(d * 9), (tt, i) => { const v = ['a', 'e', 'i', 'o', 'u', 'E'][Math.floor(s.r(6))]; s.voz({ t: tt, d: .13, f0: [[0, 90]], v: [[0, v], [1, ['a', 'i', 'u'][i % 3]]], sopro: 2.4, a, esc: esc * s.r(.95, 1.2), pan: s.r(-.9, .9), hp: 700, at: .03 }); }); },
  papel(s, t, d, a) { s.ruido({ t, d, tipo: 'bp', f: 3600, f1: 5200, q: .8, treme: [46, 1], a, at: .01 }); s.ruido({ t, d: d * .8, tipo: 'hp', f: 6500, treme: [80, 1], a: a * .5 }); },
  vapor(s, t, d, a, f = 3800) { s.ruido({ t, d, at: .012, s: .7, de: .1, so: d * .6, tipo: 'bp', f, f1: f * .62, q: .7, a }); s.ruido({ t, d: d * .5, tipo: 'hp', f: 7000, a: a * .4 }); },
  serra(s, t, d, a, f = 150) { s.tom({ t, f: f * .7, f1: f, cv: .3, d, o: 'saw', at: .04, s: .9, so: d * .3, det: [-14, 11], lp: [2600, 4600, 1.2], am: [62, .5], a: a * .7 }); s.ruido({ t, d, at: .05, s: .9, so: d * .3, tipo: 'bp', f: 5200, f1: 6400, q: 2.4, am: [88, .7], a: a * .6 }); },
  galope(s, t, d, n, a) { s.varios(t, d, n, (tt, i) => { const g = [1, .6, .8][i % 3]; s.tom({ t: tt, f: 130, f1: 62, d: .09, a: a * g }); s.ruido({ t: tt, d: .05, tipo: 'bp', f: 640, a: a * .6 * g, est: 0 }); }, 0); }
};
