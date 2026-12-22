'use strict';
/* Todo o som do jogo é calculado aqui, sem nenhum arquivo de áudio.
   Cada efeito vira um pedaço de áudio na primeira vez que toca e depois é reaproveitado. */

const Som = (() => {
  const SR = 24000; let ctx = null, geral, efeitos, musica, abafa, ligado = false;
  const buf = new Map(), lacos = {}, ouvido = { x: 0, z: 0, giro: 0 };

  /* ---------- peças de síntese ---------- */
  const rd = () => Math.random() * 2 - 1;
  const gera = (dur, fn) => { const n = Math.floor(dur * SR), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = fn(i / SR, i); return a; };
  class Filtro { constructor(q = .7) { this.q = q; this.b = 0; this.m = 0; this.a = 0; } p(x, f) { const g = 2 * Math.sin(Math.PI * Math.min(f, SR / 6.5) / SR); this.b += g * this.m; this.a = x - this.b - this.q * this.m; this.m += g * this.a; return this; } }   // b = grave, m = médio, a = agudo
  const env = (t, at, k) => t < at ? t / at : Math.exp(-(t - at) * k);
  const satura = x => Math.tanh(x);
  const normaliza = (a, pico) => { let m = 0; for (const v of a) { const q = Math.abs(v); if (q > m) m = q; } const g = m > 0 ? pico / m : 0, n = a.length, f = Math.min(300, n >> 2); for (let i = 0; i < n; i++) a[i] *= g * (i > n - f ? (n - i) / f : 1); return a; };

  const tiro = (dur, corpo, brilho, cauda, grave) => () => { const f1 = new Filtro(.9), f2 = new Filtro(.6), f3 = new Filtro(.7); let ph = 0; return gera(dur, t => { const n = rd(); ph += TAU * (grave * Math.exp(-t * 26) + 38) / SR; const est = f1.p(n, brilho * Math.exp(-t * 22) + 500).b * Math.exp(-t * corpo) * 2.6, bum = Math.sin(ph) * Math.exp(-t * 17) * 1.5, rabo = f2.p(n, 900 * Math.exp(-t * 3) + 160).b * Math.exp(-t * cauda) * .5, eco = t > .11 ? f3.p(rd(), 620).b * Math.exp(-(t - .11) * cauda * .8) * .28 : 0; return satura((est + bum + rabo + eco) * 1.7); }); };
  /* voz de zumbi: pulso rouco passando por três ressonâncias */
  const voz = (dur, f0, f1, forms, rouco, env2) => () => { const A = forms.map(() => new Filtro(.16)), s = acaso(.93, 1.08); let ph = 0, j = 0; return gera(dur, t => { const u = t / dur; j = j * .995 + rd() * .05; const f = mistura(f0, f1, u) * s * (1 + j * .5 + Math.sin(t * 31) * .03); ph = (ph + f / SR) % 1; const g = (1 - 2 * ph) * (ph < .5 ? 1 : .6) + rd() * rouco; let o = 0; for (let k = 0; k < A.length; k++) { const [a, b, v] = forms[k]; o += A[k].p(g, mistura(a, b, u) * s).m * v; } return satura(o * 1.5) * env2(u); }); };
  const corda = (f, dur, brilho = .5) => () => { const N = Math.round(SR / f), l = new Float32Array(N); let p = 0, u = 0; for (let i = 0; i < N; i++) l[i] = rd() * (i < N * .5 ? 1 : .55); const k = Math.pow(.001, 1 / (dur * f)); return gera(dur, () => { const v = l[p], q = l[(p + 1) % N]; const w = (v * (.5 + brilho * .5) + q * (.5 - brilho * .5)) * k; l[p] = w; p = (p + 1) % N; u = u * .3 + v * .7; return u; }); };
  const baque = (dur, f, queda, ruido, corte) => () => { const F = new Filtro(.8); let ph = 0; return gera(dur, t => { ph += TAU * (f * Math.exp(-t * 14) + f * .4) / SR; return satura(Math.sin(ph) * Math.exp(-t * queda) * 1.3 + F.p(rd(), corte).b * Math.exp(-t * queda * 1.5) * ruido); }); };
  const chiado = (dur, f, q, e) => () => { const F = new Filtro(q); return gera(dur, t => { const u = t / dur; return F.p(rd(), typeof f === 'function' ? f(u) : f).m * e(u, t); }); };
  const soma = (...fs) => () => { const p = fs.map(([f, atraso, v]) => [f(), Math.floor(atraso * SR), v]), n = Math.max(...p.map(q => q[0].length + q[1])), a = new Float32Array(n); for (const [b, o, v] of p) for (let i = 0; i < b.length; i++) a[i + o] += b[i] * v; return a; };
  const sino = (f, dur, k) => () => gera(dur, t => (Math.sin(TAU * f * t) + .4 * Math.sin(TAU * f * 2.01 * t) * Math.exp(-t * 5) + .2 * Math.sin(TAU * f * 3.98 * t) * Math.exp(-t * 9)) * env(t, .004, k));
  const metal = (dur, fs, k) => () => gera(dur, t => { let s = 0; for (const f of fs) s += Math.sin(TAU * f * t + f) * Math.exp(-t * k * (1 + f / 3000)); return s / fs.length + rd() * Math.exp(-t * 90) * .7; });
  const ar = u => Math.sin(Math.PI * Math.pow(u, .6));

  /* nome: [quantas versões, volume, fábrica] */
  const S = {
    pistola: [2, .85, tiro(.7, 34, 5200, 9, 150)], revolver: [2, .95, tiro(.9, 26, 4600, 7, 130)], escopeta: [2, 1, tiro(1.2, 17, 3600, 5, 105)], rifle: [2, 1, tiro(1.5, 21, 5600, 3.8, 120)], fuzil: [3, .8, tiro(.55, 36, 4800, 11, 140)],
    vazio: [1, .35, metal(.08, [2100, 3300], 60)], pente: [1, .4, soma([metal(.12, [900, 1700, 2600], 40), 0, 1], [chiado(.1, 1600, .6, u => 1 - u), .02, .4])], ferrolho: [1, .45, soma([metal(.1, [1300, 2300, 3100], 44), 0, .8], [metal(.12, [800, 1500, 2700], 38), .11, 1])], cartucho: [2, .35, metal(.09, [700, 1250], 40)],
    vento: [3, .32, chiado(.26, u => 500 + 1900 * Math.sin(Math.PI * u), .35, ar)], carne: [3, .75, soma([baque(.22, 95, 20, .9, 1500), 0, 1], [chiado(.16, u => 900 - 500 * u, .5, u => Math.exp(-u * 5)), .015, .8])], corte: [2, .6, soma([chiado(.14, u => 3400 - 2400 * u, .35, u => Math.exp(-u * 4)), 0, .9], [baque(.18, 90, 24, .7, 1200), .02, .8])], osso: [2, .75, soma([baque(.16, 120, 26, .8, 2200), 0, 1], [metal(.06, [420, 760, 1130], 70), .008, .8])],
    madeira: [3, .7, soma([baque(.2, 150, 24, .7, 1700), 0, 1], [metal(.09, [310, 540, 830], 46), 0, .5])], lata: [2, .6, metal(.4, [430, 870, 1310, 2050, 2940], 13)], pedra: [2, .5, chiado(.12, 1900, .6, u => Math.exp(-u * 6))], quebra: [2, .95, soma([baque(.4, 110, 10, 1, 1500), 0, 1], [chiado(.5, u => 2100 - 1500 * u, .7, (u, t) => Math.exp(-u * 4) * (Math.sin(t * 190) > .2 ? 1 : .25)), .02, 1])],
    vidro: [2, .75, () => { const a = gera(.8, t => rd() * Math.exp(-t * 60) * .8); for (let k = 0; k < 26; k++) { const t0 = Math.pow(Math.random(), 2) * .4, f = acaso(2300, 6200), v = acaso(.1, .4), i0 = Math.floor(t0 * SR); for (let i = 0; i < SR * .12 && i + i0 < a.length; i++) a[i + i0] += Math.sin(TAU * f * i / SR) * Math.exp(-i / SR * 44) * v; } return a; }],
    passo: [4, .2, soma([baque(.1, 80, 42, .9, 700), 0, .7], [chiado(.09, 1300, .8, u => Math.exp(-u * 5)), .012, .5])], passoPiso: [4, .24, soma([baque(.09, 130, 46, .7, 1200), 0, 1], [metal(.04, [390, 620], 80), 0, .25])], passoAgua: [3, .3, chiado(.28, u => 500 + 1300 * u, .5, u => ar(u) * (1 - u))],
    gemido1: [2, .5, voz(1.7, 74, 60, [[520, 420, 1], [920, 760, .6], [2300, 2100, .2]], .22, u => Math.sin(Math.PI * Math.pow(u, .55)))], gemido2: [2, .5, voz(1.3, 92, 66, [[380, 560, 1], [800, 1050, .6], [2400, 2200, .2]], .3, u => Math.sin(Math.PI * Math.pow(u, .7)))], gemido3: [2, .46, voz(2.2, 60, 72, [[450, 330, 1], [760, 640, .5], [2000, 1900, .16]], .4, u => Math.sin(Math.PI * u) * (.7 + .3 * Math.sin(u * 40)))],
    ataque: [3, .72, voz(.62, 128, 88, [[640, 480, 1], [1150, 900, .8], [2500, 2200, .4]], .5, u => Math.min(1, u * 9) * Math.pow(1 - u, .8))], viu: [2, .7, voz(.95, 98, 150, [[420, 760, 1], [900, 1280, .8], [2400, 2700, .4]], .42, u => Math.min(1, u * 6) * Math.pow(1 - u, .55))], morre: [3, .6, voz(1, 120, 48, [[620, 300, 1], [1050, 640, .7], [2300, 1500, .25]], .55, u => Math.min(1, u * 12) * Math.pow(1 - u, 1.2))],
    grito: [2, 1, voz(1.9, 430, 610, [[1050, 1350, 1], [2100, 2600, 1], [3400, 3300, .5]], .38, u => Math.min(1, u * 5) * Math.pow(1 - u, .4) * (.75 + .25 * Math.sin(u * 150)))], rugido: [2, 1, voz(1.5, 62, 44, [[330, 260, 1.2], [640, 520, .8], [1500, 1200, .3]], .6, u => Math.min(1, u * 7) * Math.pow(1 - u, .6))],
    dor: [3, .55, voz(.34, 190, 140, [[700, 560, 1], [1180, 1000, .7], [2600, 2400, .2]], .16, u => Math.min(1, u * 12) * (1 - u))], folego: [2, .2, chiado(.7, u => 700 + 900 * Math.sin(Math.PI * u), .5, ar)], come: [1, .4, () => { const F = new Filtro(.6); return gera(.95, t => F.p(rd(), 1300).m * Math.pow(Math.max(0, Math.sin(t * 17)), 6)); }], bebe: [1, .4, () => { let ph = 0; return gera(1, t => { const k = (t * 3.4) % 1; ph += TAU * (260 + 260 * k) / SR; return Math.sin(ph) * Math.exp(-k * 7) * Math.min(1, k * 30); }); }], pano: [2, .35, chiado(.42, u => 1500 + 900 * Math.sin(u * 14), .7, ar)],
    abre: [2, .5, soma([metal(.08, [900, 1500], 50), 0, .5], [() => { let ph = 0; const F = new Filtro(.3); return gera(.5, t => { ph = (ph + (150 + 90 * Math.sin(t * 9)) / SR) % 1; return F.p(ph < .1 ? 1 : 0, 900).m * ar(t / .5); }); }, .05, .6])], fecha: [2, .6, soma([baque(.2, 120, 22, .8, 1100), 0, 1], [metal(.08, [800, 1400], 50), .02, .4])], bate: [3, .9, soma([baque(.34, 88, 13, .9, 900), 0, 1.2], [metal(.14, [230, 410, 690], 26), 0, .5])], bateFerro: [3, .8, soma([metal(.6, [180, 340, 610, 980, 1500], 9), 0, 1], [baque(.2, 80, 18, .6, 800), 0, .8])], rolo: [1, .6, () => { const F = new Filtro(.5); return gera(.7, t => F.p(rd(), 1700).m * (.4 + .6 * Math.pow(Math.abs(Math.sin(t * 60)), 4)) * ar(t / .7)); }],
    martelo: [3, .6, soma([metal(.12, [620, 1240, 2100], 30), 0, .9], [baque(.12, 170, 30, .7, 1800), 0, 1])], pega: [2, .34, soma([chiado(.12, 2000, .7, ar), 0, .6], [sino(520, .16, 26), .03, .5])], vasculha: [3, .3, chiado(.34, u => 900 + 1300 * Math.random() * .4 + 500 * u, .7, u => ar(u) * (.4 + .6 * Math.random()))], clique: [1, .22, sino(760, .07, 60)], fecho: [1, .3, chiado(.22, u => 1500 + 2600 * u, .3, ar)],
    meta: [1, .4, soma([corda(329.6, 1.6, .6), 0, .8], [corda(415.3, 1.6, .6), .09, .8], [corda(493.9, 1.9, .6), .18, .9])], nivel: [1, .5, soma([corda(329.6, 1.8, .7), 0, .8], [corda(493.9, 1.8, .7), .1, .8], [corda(659.3, 2, .7), .2, .9], [corda(830.6, 2.2, .7), .3, .8])], alerta: [1, .5, soma([baque(.7, 70, 5, .3, 300), 0, 1], [baque(.7, 70, 5, .3, 300), .34, 1])],
    explode: [2, 1, tiro(2.4, 7, 2400, 2.1, 84)], fogoPega: [1, .7, chiado(.8, u => 400 + 1500 * Math.sqrt(u), .7, u => ar(u))], estouro: [2, .7, soma([baque(.4, 60, 9, 1.4, 900), 0, 1], [chiado(.5, u => 1300 - 900 * u, .5, u => Math.exp(-u * 4)), 0, 1])], sinal: [1, .5, chiado(.9, 3400, .5, u => Math.min(1, u * 8) * (1 - u * .6))],
    batida: [2, .95, soma([metal(.7, [160, 290, 520, 910, 1700], 8), 0, .9], [baque(.4, 75, 11, 1, 1300), 0, 1.1])], pneu: [1, .4, () => { let ph = 0; const F = new Filtro(.3); return gera(.7, t => { ph = (ph + (690 + 60 * Math.sin(t * 40)) / SR) % 1; return F.p((ph - .5) + rd() * .6, 1500).m * ar(t / .7); }); }], partida: [1, .6, () => { let ph = 0; const F = new Filtro(.6); return gera(1.1, t => { const g = t < .62 ? 1 : 0; ph = (ph + (g ? 17 : 46) / SR) % 1; return F.p((ph < .35 ? 1 : -.4) + rd() * .3, g ? 620 : 380).b * (g ? .8 : Math.min(1, (t - .62) * 14)); }); }], buzina: [1, .55, () => gera(.6, t => satura((Math.sin(TAU * 392 * t) + Math.sin(TAU * 494 * t) + .5 * Math.sin(TAU * 784 * t)) * 1.2) * Math.min(1, t * 60) * Math.min(1, (.6 - t) * 30))],
    latido: [3, .62, voz(.2, 330, 230, [[720, 540, 1], [1450, 1150, .9], [2700, 2400, .4]], .3, u => Math.min(1, u * 14) * Math.pow(1 - u, .8))], rosna: [1, .4, voz(.9, 88, 80, [[420, 400, 1], [1100, 1000, .5]], .6, ar)], chora: [1, .4, voz(.5, 620, 480, [[900, 700, 1], [1900, 1600, .5]], .05, ar)],
    trovao: [3, .8, () => { const F = new Filtro(.8), n = acasoInt(2, 4), ps = Array.from({ length: n }, () => acaso(.1, 1.6)); return gera(4.2, t => { let e = Math.exp(-t * .9) * .5; for (const p of ps) if (t > p) e += Math.exp(-(t - p) * 3) * .7; return satura(F.p(rd(), 150 + 200 * Math.exp(-t * 1.4)).b * e * 5) * Math.min(1, t * 9); }); }],
    coruja: [1, .2, () => gera(1.5, t => { const k = t < .28 ? t / .28 : t > .45 && t < 1.3 ? (t - .45) / .85 : -1; return k < 0 ? 0 : Math.sin(TAU * (390 - 20 * k) * t) * Math.sin(Math.PI * k) * .8; })], cigarra: [1, .1, () => gera(3, t => Math.sin(TAU * 4700 * t) * Math.pow(.5 + .5 * Math.sin(TAU * 64 * t), 3) * Math.min(1, t * .9) * Math.min(1, (3 - t) * .8))],
    passaro: [6, .13, () => { const n = acasoInt(2, 5), base = acaso(2300, 4100), d = acaso(.07, .15), v = acaso(-900, 900); let ph = 0; return gera(n * d * 1.5, t => { const k = (t / (d * 1.5)) % 1, i = Math.floor(t / (d * 1.5)); if (k > .66) return 0; const u = k / .66; ph += TAU * (base + v * u + (i % 2) * 260) / SR; return Math.sin(ph) * Math.sin(Math.PI * u); }); }], galo: [1, .3, voz(1.5, 520, 430, [[1000, 860, 1], [2000, 1700, .8], [3000, 2700, .4]], .06, u => (u < .12 ? u / .12 : u < .2 ? .3 : Math.sin(Math.PI * (u - .1) / .9)))],
    aviao: [1, .6, () => { let p1 = 0, p2 = 0; const F = new Filtro(.7); return gera(9, t => { const u = t / 9, d = 1 + .12 * (1 - 2 * u); p1 = (p1 + 74 * d / SR) % 1; p2 = (p2 + 77.5 * d / SR) % 1; return F.p(p1 + p2 - 1 + rd() * .3, 420).b * Math.pow(Math.sin(Math.PI * u), 2); }); }],
    tambor: [2, .7, baque(.5, 74, 8, .35, 420)], chocalho: [2, .16, chiado(.09, 3600, .5, u => Math.exp(-u * 4))], coracao: [1, .8, soma([baque(.2, 58, 20, .1, 200), 0, 1], [baque(.2, 50, 20, .1, 200), .16, .7])],
    /* laços contínuos */
    chuva: [1, .5, () => { const F = new Filtro(.9), G = new Filtro(.5); return gera(3, () => F.p(rd(), 2600).a * .12 + G.p(rd(), 1200).m * .35 + (Math.random() < .004 ? rd() * .7 : 0)); }], brisa: [1, .5, () => { const F = new Filtro(.6); return gera(6, t => F.p(rd(), 380 + 200 * Math.sin(TAU * t / 6) + 90 * Math.sin(TAU * t / 2)).b * (.7 + .3 * Math.sin(TAU * t / 3))); }], grilos: [1, .16, () => gera(2, t => { let s = 0; for (const [f, r, o] of [[4300, 3, 0], [4720, 2.5, .3], [3900, 3.5, .6]]) { const k = (t * r + o) % 1; if (k < .45) s += Math.sin(TAU * f * t) * Math.pow(Math.max(0, Math.sin(k / .45 * Math.PI * 3)), 2); } return s * .4; })],
    fogo: [1, .5, () => { const F = new Filtro(.7); let e = 0; return gera(2.5, () => { if (Math.random() < .0016) e = 1; e *= .994; return F.p(rd(), 420).b * .7 + rd() * e * .5; }); }], motor: [1, .5, () => { let ph = 0; const F = new Filtro(.6); return gera(1, t => { ph = (ph + 50 / SR) % 1; const q = (ph * 2) % 1; return satura(F.p((q < .3 ? 1.4 : -.4) + (ph < .15 ? .7 : 0) + rd() * .18, 480).b * 1.5); }); }],
  };

  function pega(nome) {
    let l = buf.get(nome); if (l) return l; const d = S[nome]; if (!d) return null; l = []; const laco = nome in LACO;
    for (let k = 0; k < d[0]; k++) { let a = d[2](); if (laco) { const f = Math.floor(SR * .25), n = a.length - f, b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = i < f ? a[i] * Math.sqrt(i / f) + a[n + i] * Math.sqrt(1 - i / f) : a[i]; let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) b[i] *= .9 / (m || 1); a = b; } else normaliza(a, .95); const B = ctx.createBuffer(1, a.length, SR); B.copyToChannel(a, 0); l.push(B); }
    buf.set(nome, l); return l;
  }
  const LACO = { chuva: 1, brisa: 1, grilos: 1, fogo: 1, motor: 1 };

  /* ---------- ligar e tocar ---------- */
  function liga() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => { }); return; }
    try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); } catch (e) { return; }
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .18; comp.connect(ctx.destination);
    geral = ctx.createGain(); geral.connect(comp); abafa = ctx.createBiquadFilter(); abafa.type = 'lowpass'; abafa.frequency.value = 16000; abafa.connect(geral); efeitos = ctx.createGain(); efeitos.connect(abafa); musica = ctx.createGain(); musica.connect(geral); volumes(); ligado = true;
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    /* prepara os sons mais comuns aos poucos, para não engasgar no primeiro tiro */
    const L = ['passo', 'passoPiso', 'vento', 'carne', 'gemido1', 'gemido2', 'viu', 'ataque', 'morre', 'vasculha', 'pega', 'abre', 'fecha', 'pistola', 'dor', 'madeira', 'bate', 'osso', 'corte', 'gemido3', 'passaro', 'tambor', 'chocalho']; const passo = () => { const n = L.shift(); if (n && ctx) { pega(n); setTimeout(passo, 60); } }; setTimeout(passo, 200);
  }
  function volumes() { if (!geral) return; geral.gain.value = Ajustes.volume; musica.gain.value = Ajustes.musica * .8; }

  /* x e z: de onde vem o som; sem eles, toca no centro */
  function toca(nome, o = {}) {
    if (!ligado || ctx.state !== 'running') return; const d = S[nome]; if (!d) return; let v = d[1] * (o.v === undefined ? 1 : o.v), pan = 0, corte = 0;
    if (o.x !== undefined) { const dx = o.x - ouvido.x, dz = o.z - ouvido.z, D = Math.sqrt(dx * dx + dz * dz), al = o.al || 34; if (D > al * 3.2) return; v *= 1 / (1 + Math.pow(D / (al * .3), 1.5)); if (v < .006) return; const lat = -(dx * Math.cos(ouvido.giro) - dz * Math.sin(ouvido.giro)); pan = limita(lat / (D + 2.5), -.85, .85); corte = D > 9 ? 15000 * Math.exp(-D / (al * 1.1)) + 700 : 0; }
    const L = pega(nome); if (!L) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = L[Math.floor(Math.random() * L.length)]; s.playbackRate.value = (o.r || 1) * (o.fixo ? 1 : acaso(.94, 1.06)); g.gain.value = v; let no = s;
    if (corte) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; no.connect(f); no = f; } no.connect(g); no = g; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; no.connect(p); no = p; }
    no.connect(o.musica ? musica : efeitos); s.start(ctx.currentTime + (o.em || 0)); return s;
  }
  /* mantém um laço tocando com este volume e velocidade; volume zero desliga */
  function laco(nome, v, r = 1) {
    if (!ligado) return; let l = lacos[nome]; if (!l) { if (v < .01 || ctx.state !== 'running') return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = pega(nome)[0]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(efeitos); s.start(); l = lacos[nome] = { s, g }; }
    const t = ctx.currentTime; l.g.gain.setTargetAtTime(v * S[nome][1], t, .12); l.s.playbackRate.setTargetAtTime(r, t, .08); l.zero = v < .01 ? (l.zero || 0) + 1 : 0; if (l.zero > 240) { l.s.stop(); delete lacos[nome]; }
  }

  /* ---------- música: viola de dedo de dia, grave e tensa de noite, tambor quando perseguem você ---------- */
  const ESC = [0, 2, 4, 5, 7, 9, 10], nota = (g, o = 0) => { const k = ((g % 7) + 7) % 7; return 164.81 * Math.pow(2, (ESC[k] + 12 * (Math.floor(g / 7) + o)) / 12); };
  const FRASES = [[0, 2, 4, 7, 4, 2], [4, 3, 2, 0, 2, -1, 0], [0, 4, 7, 9, 7, 6, 4], [7, 6, 4, 2, 4, 0], [-3, 0, 2, 4, 2, 0, -1, 0], [2, 4, 5, 4, 2, 0]];
  const MF = { prox: 2, compasso: 0, tensao: 0 };
  function pinca(f, t, v) { const chave = 'v' + Math.round(f); if (!S[chave]) S[chave] = [1, .5, corda(f, 2.6, .55)]; const a = toca(chave, { v, em: Math.max(0, t), musica: true, fixo: true }); return a; }
  function almofada(fs, t, dur, v, tipo = 'triangle') { const T = ctx.currentTime + t; for (const f of fs) { const o = ctx.createOscillator(), g = ctx.createGain(), q = ctx.createBiquadFilter(); o.type = tipo; o.frequency.value = f; o.detune.value = acaso(-7, 7); q.type = 'lowpass'; q.frequency.value = tipo === 'sawtooth' ? 320 : 900; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + dur * .4); g.gain.linearRampToValueAtTime(0, T + dur); o.connect(q); q.connect(g); g.connect(musica); o.start(T); o.stop(T + dur + .1); } }
  function tocaMusica(dt, s) {
    MF.tensao = amortece(MF.tensao, s.perigo, s.perigo > MF.tensao ? 1.6 : .35, dt); MF.prox -= dt; if (MF.prox > .12) return;
    const b = .33;
    if (MF.tensao > .14 && !s.titulo) {   // perseguição: dois compassos de tambor por vez
      const f = MF.tensao, r = b * mistura(1.08, .82, f); for (let i = 0; i < 8; i++) { const t = .1 + i * r; if (i % 4 === 0 || (i === 3 && f > .35) || (i === 6 && f > .55)) toca('tambor', { v: .5 + f * .5, em: t, musica: true, r: i % 4 ? 1.3 : 1 }); if (f > .3) toca('chocalho', { v: (i % 2 ? .6 : 1) * f, em: t, musica: true }); }
      almofada([82.4, i2(MF.compasso) ? 87.3 : 77.8], .1, r * 8, .045 + f * .05, 'sawtooth'); if (f > .5 && MF.compasso % 2) almofada([659, 698], .1, r * 6, .012 * f); MF.prox = r * 8; MF.compasso++; return;
    }
    if (s.noite && !s.titulo) { almofada([[82.4, 123.5, 155.6], [77.8, 116.5, 164.8], [73.4, 110, 146.8], [82.4, 130.8, 155.6]][MF.compasso++ % 4], .1, 9, .034); if (Math.random() < .4) pinca(nota(umDe([0, 2, 5, 6]), 1), acaso(2, 5), .2); MF.prox = acaso(7, 13); return; }
    /* dia: uma frase de viola e um silêncio */
    const p = s.titulo ? FRASES[MF.compasso % FRASES.length] : umDe(FRASES), v = s.titulo ? .55 : .36; let t = .12;
    if (s.titulo || Math.random() < .7) { pinca(nota(p[0] - 7), t, v * .8); if (s.titulo) almofada([82.4, 123.5, 164.8], .1, 7, .03); } for (const g of p) { pinca(nota(g), t, v * acaso(.75, 1)); if (Math.random() < .28) pinca(nota(g + 2), t + .02, v * .5); t += b * umDe([1, 1, 1, 2]) * (s.titulo ? 1.25 : 1.1); } pinca(nota(p[p.length - 1] - 3), t - b * .3, v * .45);
    MF.compasso++; MF.prox = t + (s.titulo ? acaso(1.2, 2.6) : acaso(14, 34));
  }
  const i2 = n => n % 2 === 0;

  /* ---------- ambiente ---------- */
  let ave = 4;
  function atualiza(dt, s) {   // s: { x, z, giro, noite, escuro, chuva, dentro, perigo, titulo, fogo, mata, pausado }
    if (!ligado || ctx.state !== 'running') return; ouvido.x = s.x; ouvido.z = s.z; ouvido.giro = s.giro;
    const fora = s.dentro ? .45 : 1, vento = Ceu.est.vento; laco('chuva', s.pausado ? 0 : s.chuva * .8 * fora); laco('brisa', s.pausado ? 0 : (.12 + vento * 1.6) * fora * .5); laco('grilos', s.pausado ? 0 : suave(.6, 1, s.escuro) * (1 - s.chuva) * .5 * fora * (1 - Math.min(1, s.perigo) * .6)); laco('fogo', s.pausado ? 0 : s.fogo * .7);
    if (s.pausado) return; ave -= dt; if (ave <= 0) { const a = acaso(0, TAU), d = acaso(14, 40), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (s.chuva < .3) { if (s.escuro < .4) { toca('passaro', { x, z, v: fora }); if (Ceu.est.hora > 10 && Ceu.est.hora < 17 && Math.random() < .1) toca('cigarra', { x, z, v: fora }); } else if (s.escuro > .8 && Math.random() < .3) toca('coruja', { x, z, al: 60, v: fora }); } ave = s.escuro < .4 ? acaso(1.2, 6) : acaso(6, 16); }
    tocaMusica(dt, s);
  }
  function zeraMusica() { MF.tensao = 0; MF.prox = .4; MF.compasso = 0; }
  function surdo(v) { if (abafa) abafa.frequency.setTargetAtTime(v ? 700 : 16000, ctx.currentTime, .1); }
  function para() { for (const k in lacos) laco(k, 0); }
  const suspende = s => { if (!ctx) return; if (s) ctx.suspend().catch(() => { }); else ctx.resume().catch(() => { }); };
  return { liga, toca, laco, atualiza, volumes, zeraMusica, surdo, para, suspende, get ligado() { return ligado; }, _S: S, _gera: nome => S[nome][2](), SR };
})();
