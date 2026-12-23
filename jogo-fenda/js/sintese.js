'use strict';
// Síntese: fabrica cada som do jogo amostra por amostra, sem nenhum arquivo de áudio.
// Não depende do navegador (dá para testar fora dele). Tempos em segundos, frequências em Hz, a = volume, pan de -1 a 1.

const TX = 44100, PASSO = 32;
const _ln001 = Math.log(.001);
// vogais: frequência e força de cada ressonância da garganta
const VOGAL = {
  a: [[820, 1], [1250, .62], [2650, .32], [3500, .2], [4600, .1]], A: [[640, 1], [1150, .55], [2500, .26], [3400, .16], [4500, .08]],
  e: [[430, 1], [1950, .5], [2600, .34], [3500, .2], [4600, .09]], E: [[590, 1], [1780, .56], [2550, .34], [3500, .2], [4600, .1]],
  i: [[300, 1], [2280, .42], [3050, .36], [3700, .2], [4700, .08]], o: [[430, 1], [830, .56], [2450, .16], [3300, .1], [4400, .05]],
  O: [[600, 1], [940, .66], [2500, .2], [3350, .13], [4500, .06]], u: [[330, 1], [720, .4], [2350, .1], [3250, .07], [4300, .03]],
  m: [[260, 1], [1050, .12], [2200, .08], [3200, .04], [4300, .02]]
};

class Faixa {
  constructor(d, s = 1) { this.n = Math.ceil(d * TX); this.dur = d; this.E = new Float32Array(this.n); this.D = new Float32Array(this.n); this._s = (Math.imul(s + 11, 2654435761) >>> 0) || 7; }
  r(a = 1, b) { let s = this._s; s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; this._s = s; const q = s / 4294967296; return b === undefined ? q * a : a + (b - a) * q; }
  // soma um trecho mono na posição e no lado pedidos
  _poe(b, t, a, pan = 0) { const i0 = Math.max(0, Math.round(t * TX)), n = Math.min(b.length, this.n - i0), g = (pan + 1) * Math.PI / 4, l = Math.cos(g) * 1.414 * a, r = Math.sin(g) * 1.414 * a, E = this.E, D = this.D; for (let i = 0; i < n; i++) { E[i0 + i] += b[i] * l; D[i0 + i] += b[i] * r; } }
  // volume ao longo do tempo: percussivo (padrão), sustentado (s, de, so) ou crescente (cr)
  _env(o, n) {
    const e = new Float32Array(n), at = Math.max(8, Math.round((o.at === undefined ? .002 : o.at) * TX));
    if (o.cr) { const c = Math.min(n >> 1, Math.round((o.so || .012) * TX)), m = n - c; for (let i = 0; i < m; i++) e[i] = Math.pow(i / m, o.cr); for (let i = m; i < n; i++) e[i] = 1 - (i - m) / c; }
    else if (o.s === undefined) { const m = Math.max(1, n - at), k = Math.exp(_ln001 / (m * (o.lon || 1))), f = Math.min(n >> 2, 400); let v = 1; for (let i = 0; i < n; i++) { if (i < at) e[i] = i / at; else { e[i] = v; v *= k; } } for (let i = 0; i < f; i++) e[n - 1 - i] *= i / f; }
    else { const de = Math.round((o.de || .05) * TX), so = Math.min(n - 1, Math.round((o.so || .08) * TX)), fim = n - so; for (let i = 0; i < n; i++) { let v = i < at ? i / at : i < at + de ? 1 + (o.s - 1) * (i - at) / de : o.s; if (i > fim) v *= .5 + .5 * Math.cos(Math.PI * (i - fim) / so); e[i] = v; } }
    if (o.am) { const [h, p, h1] = o.am; let g = 0; for (let i = 0; i < n; i++) { g += TAU * (h1 ? h + (h1 - h) * i / n : h) / TX; e[i] *= 1 - p * (.5 + .5 * Math.sin(g)); } }
    if (o.treme) { const [h, p] = o.treme; let v = 1, alvo = 1, m = Math.max(8, Math.round(TX / h)); for (let i = 0; i < n; i++) { if (i % m === 0) alvo = 1 - p * this.r(); v += (alvo - v) * (6 / m); e[i] *= v; } }
    return e;
  }
  // filtro que passa grave (lp), faixa (bp) ou agudo (hp), com corte que caminha de f a f1 (e f2 no meio, se houver)
  _filtra(b, tipo, f, f1 = f, q = .7, fm) {
    const n = b.length; let z1 = 0, z2 = 0, g, k = 1 / q, a1, a2, a3; const m = tipo === 'lp' ? 0 : tipo === 'bp' ? 1 : 2, F = p => fm ? (p < .5 ? f * Math.pow(fm / f, p * 2) : fm * Math.pow(f1 / fm, p * 2 - 1)) : f * Math.pow(f1 / f, p);
    for (let i = 0; i < n; i += PASSO) { g = Math.tan(Math.PI * Math.min(.46, F(i / n) / TX)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; const fim = Math.min(n, i + PASSO); for (let j = i; j < fim; j++) { const x = b[j], v3 = x - z2, v1 = a1 * z1 + a2 * v3, v2 = z2 + a2 * z1 + a3 * v3; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2; b[j] = m === 0 ? v2 : m === 1 ? v1 * k : x - k * v1 - v2; } }
    return b;
  }
  _limite(t, d) { return Math.max(0, Math.min(Math.round(d * TX), this.n - Math.round(t * TX))); }

  // onda afinada: o sin|tri|saw|quad, f até f1, det = vozes desafinadas (cents), vib [hz, prof], fm [razão, força, queda]
  tom(o) {
    const t = o.t || 0, n = this._limite(t, o.d || .3); if (n < 16) return this; const e = this._env(o, n), f0 = o.f, rz = (o.f1 || f0) / f0, cv = o.cv || 1, tipo = o.o || 'sin', det = o.det || [0], a = (o.a === undefined ? .5 : o.a) / Math.sqrt(det.length), larg = o.larg === undefined ? .5 : o.larg;
    det.forEach((c, vi) => {
      const b = new Float32Array(n), dc = Math.pow(2, c / 1200); let p = det.length > 1 ? this.r() : 0, pm = 0; const du = o.du || .5;
      for (let i = 0; i < n; i += PASSO) {
        const k = i / n, tt = i / TX; let f = f0 * dc * (rz === 1 ? 1 : Math.pow(rz, cv === 1 ? k : Math.pow(k, cv))); if (o.passos) f = f0 * dc * o.passos[Math.min(o.passos.length - 1, Math.floor(k * o.passos.length))]; if (o.vib) f *= 1 + o.vib[1] * Math.sin(TAU * o.vib[0] * tt + vi) * Math.min(1, tt / (o.vib[2] || .001)); if (o.solto) f *= 1 + o.solto * (this.r() - .5);
        const w = f / TX, ix = o.fm ? o.fm[1] * Math.exp(-k * (o.fm[2] || 0)) : 0, wm = o.fm ? w * o.fm[0] : 0, fim = Math.min(n, i + PASSO);
        for (let j = i; j < fim; j++) {
          p += w; if (p >= 1) p -= 1; let y;
          if (tipo === 'sin') { if (ix) { pm += wm; if (pm >= 1) pm -= Math.floor(pm); y = Math.sin(TAU * p + ix * Math.sin(TAU * pm)); } else y = Math.sin(TAU * p); }
          else if (tipo === 'tri') y = 4 * Math.abs(p - .5) - 1;
          else if (tipo === 'saw') { y = 2 * p - 1; if (p < w) { const q = p / w; y -= q + q - q * q - 1; } else if (p > 1 - w) { const q = (p - 1) / w; y -= q * q + q + q + 1; } }
          else { y = p < du ? 1 : -1; if (p < w) { const q = p / w; y += q + q - q * q - 1; } else if (p > 1 - w) { const q = (p - 1) / w; y += q * q + q + q + 1; } let p2 = p - du; if (p2 < 0) p2 += 1; if (p2 < w) { const q = p2 / w; y -= q + q - q * q - 1; } else if (p2 > 1 - w) { const q = (p2 - 1) / w; y -= q * q + q + q + 1; } }
          b[j] = y;
        }
      }
      if (o.lp) this._filtra(b, 'lp', o.lp[0], o.lp[1] || o.lp[0], o.lp[2] || .7, o.lp[3]); if (o.hp) this._filtra(b, 'hp', o.hp); if (o.sat) { const g = o.sat, m = Math.tanh(g); for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * g) / m; }
      for (let i = 0; i < n; i++) b[i] *= e[i]; this._poe(b, t, a, (o.pan || 0) + (det.length > 1 ? (vi / (det.length - 1) * 2 - 1) * larg : 0));
    }); return this;
  }
  // chiado: cor b (branco), r (rosa), m (marrom); tipo lp|bp|hp com corte de f a f1; est = os dois lados diferentes
  ruido(o) {
    const t = o.t || 0, n = this._limite(t, o.d || .3); if (n < 16) return this; const e = this._env(o, n), lados = o.est === 0 ? [[o.pan || 0, 1]] : [[-.75, .8], [.75, .8]];
    for (const [pan, g] of lados) {
      const b = new Float32Array(n); let s = (this.r() * 4294967295) >>> 0 || 3; const cor = o.cor || 'b';
      if (cor === 'b') for (let i = 0; i < n; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; b[i] = s / 2147483648; }
      else if (cor === 'r') { let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < n; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; const w = s / 2147483648; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; b[i] = (b0 + b1 + b2 + w * .1848) * .32; } }
      else { let v = 0; for (let i = 0; i < n; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; v = (v + .03 * (s / 2147483648)) / 1.03; b[i] = v * 5.4; } }
      if (o.tipo || o.f) this._filtra(b, o.tipo || 'lp', o.f || 2000, o.f1 || o.f || 2000, o.q || .7, o.fm); if (o.sat) { const k = o.sat, m = Math.tanh(k); for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * k) / m; }
      for (let i = 0; i < n; i++) b[i] *= e[i]; this._poe(b, t, (o.a === undefined ? .5 : o.a) * g, lim(pan + (o.pan || 0) * (o.est === 0 ? 0 : 1), -1, 1));
    } return this;
  }
  // corpo que ressoa quando leva pancada: sino, vidro, metal, madeira (razões, quedas e forças de cada modo)
  modos(o) {
    const t = o.t || 0, d = o.d || 1, a = o.a === undefined ? .5 : o.a, R = o.rz || [1, 2.76, 5.4, 8.93], n = this._limite(t, d); if (n < 16) return this; const b = new Float32Array(n), at = Math.max(4, Math.round((o.at || .0008) * TX));
    R.forEach((q, i) => { const f = o.f * q; if (f > 18500) return; const w = TAU * f / TX, dd = d * (o.q ? o.q[i] === undefined ? .3 : o.q[i] : Math.pow(q / R[0], -(o.ab === undefined ? .7 : o.ab))), r = Math.exp(_ln001 / (Math.max(.01, dd) * TX)), g = o.g ? o.g[i] === undefined ? .3 : o.g[i] : 1 / (1 + i * .6), c = 2 * Math.cos(w) * r, r2 = r * r; let y1 = -Math.sin(w) * g / r, y2 = -Math.sin(2 * w) * g / r2; for (let j = 0; j < n; j++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; b[j] += y; } });
    for (let i = 0; i < at && i < n; i++) b[i] *= i / at; const f = Math.min(n >> 2, 500); for (let i = 0; i < f; i++) b[n - 1 - i] *= i / f; if (o.am) { const [h, p, h1] = o.am; let g = 0; for (let i = 0; i < n; i++) { g += TAU * (h1 ? h + (h1 - h) * i / n : h) / TX; b[i] *= 1 - p * (.5 + .5 * Math.sin(g)); } }
    this._poe(b, t, a / Math.sqrt(R.length) * 1.3, o.pan || 0); return this;
  }
  // corda beliscada (Karplus-Strong): br = brilho 0..1, dist = distorção
  corda(o) {
    const t = o.t || 0, d = o.d || 1, n = this._limite(t, d); if (n < 16) return this; const b = new Float32Array(n), per = TX / o.f, N = Math.max(2, Math.floor(per - .5)), fr = per - .5 - N, L = new Float32Array(N + 1), br = o.br === undefined ? .6 : o.br; let v = 0; const pos = Math.max(1, Math.floor(N * (o.pos || .18)));
    const X = new Float32Array(N); for (let i = 0; i < N; i++) { const w = this.r(-1, 1); v += (w - v) * (.15 + .85 * br); X[i] = v; } for (let i = 0; i < N; i++) L[i] = X[i] - X[(i + pos) % N]; const g = Math.pow(.001, 1 / (o.f * d * (o.lon || .9))), m = .5 * (1 - (o.ab || 0)); let p = 0, u = 0, ap = 0, ax = 0; const ca = (1 - fr) / (1 + fr);
    for (let i = 0; i < n; i++) { const x = L[p]; b[i] = x; const y = g * ((1 - m) * x + m * u); u = x; const z = ca * y + ax - ca * ap; ax = y; ap = z; L[p] = z; p = (p + 1) % N; }
    if (o.dist) { const k = o.dist, mm = Math.tanh(k); for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * k) / mm; } if (o.lp) this._filtra(b, 'lp', o.lp[0], o.lp[1] || o.lp[0], o.lp[2] || .7); const e = Math.min(n >> 2, 700); for (let i = 0; i < e; i++) b[n - 1 - i] *= i / e; for (let i = 0; i < 24 && i < n; i++) b[i] *= i / 24; if (o.s !== undefined || o.am || o.treme) { const q = this._env(Object.assign({ s: 1, at: .001 }, o), n); for (let i = 0; i < n; i++) b[i] *= q[i]; }
    this._poe(b, t, (o.a === undefined ? .5 : o.a) * 1.2, o.pan || 0); return this;
  }
  // garganta: f0 = pontos [tempo 0..1, Hz], v = pontos [tempo 0..1, vogal], sopro 0..1, rouco 0..1, esc = tamanho da garganta
  voz(o) {
    const t = o.t || 0, d = o.d || .4, n = this._limite(t, d); if (n < 64) return this; const e = this._env(Object.assign({ at: .012, s: .8, de: .08, so: Math.min(.12, d * .4) }, o), n), esc = o.esc || 1, V = o.v || [[0, 'a']], P = o.f0 || [[0, 150]], src = new Float32Array(n);
    const em = (L, k, f) => { let i = 0; while (i < L.length - 1 && L[i + 1][0] <= k) i++; const A = L[i], B = L[Math.min(L.length - 1, i + 1)], q = B[0] > A[0] ? lim((k - A[0]) / (B[0] - A[0]), 0, 1) : 0; return f(A[1], B[1], q * q * (3 - 2 * q)); };
    let p = 0, ant = 0, jit = 1, sub = 1; const rouco = o.rouco || 0, sopro = o.sopro === undefined ? .12 : o.sopro;
    for (let i = 0; i < n; i += PASSO) { const k = i / n; let f = em(P, k, (a, b, q) => a * Math.pow(b / a, q)); if (o.vib) f *= 1 + o.vib[1] * Math.sin(TAU * o.vib[0] * i / TX) * Math.min(1, k * 4); const w = f / TX, fim = Math.min(n, i + PASSO); for (let j = i; j < fim; j++) { p += w * jit; if (p >= 1) { p -= 1; jit = 1 + (this.r() - .5) * (.02 + rouco * .16); sub = 1 - rouco * .55 * this.r(); } let y; if (o.robo) y = p < .35 ? 1 : -.54; else { y = p < .42 ? .5 - .5 * Math.cos(Math.PI * p / .42) : p < .6 ? Math.cos(Math.PI / 2 * (p - .42) / .18) : 0; } const s = (y - ant) * (o.robo ? 1.2 : 9) * sub; ant = y; src[j] = s * (1 - sopro * .5) + (this.r() - .5) * sopro * (.35 + y) * 1.6; } }
    const out = new Float32Array(n);
    for (let q = 0; q < 5; q++) { let z1 = 0, z2 = 0; for (let i = 0; i < n; i += PASSO) { const k = i / n, fq = Math.min(TX * .45, em(V, k, (a, b, u) => mist(VOGAL[a][q][0], VOGAL[b][q][0], u)) * esc), g0 = em(V, k, (a, b, u) => mist(VOGAL[a][q][1], VOGAL[b][q][1], u)), g = Math.tan(Math.PI * fq / TX), kk = 1 / (o.nasal ? 5 : [7, 9, 11, 12, 12][q]), a1 = 1 / (1 + g * (g + kk)), a2 = g * a1, a3 = g * a2, fim = Math.min(n, i + PASSO); for (let j = i; j < fim; j++) { const v3 = src[j] - z2, v1 = a1 * z1 + a2 * v3, v2 = z2 + a2 * z1 + a3 * v3; z1 = 2 * v1 - z1; z2 = 2 * v2 - z2; out[j] += v1 * g0 * (q % 2 ? -1 : 1); } } }
    const sat = 1.2 + rouco * 3; for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * sat) * e[i]; if (o.lp) this._filtra(out, 'lp', o.lp); if (o.hp) this._filtra(out, 'hp', o.hp); this._poe(out, t, o.a === undefined ? .6 : o.a, o.pan || 0); return this;
  }
  // repete fn(instante, i, k) n vezes entre t e t+d; irregular quando sol > 0
  varios(t, d, n, fn, sol = 1, curva = 1) { for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0; fn(t + d * lim(Math.pow(k, curva) + (sol ? (this.r() - .5) * sol / n : 0), 0, 1), i, k); } return this; }

  // ----- acabamento (na faixa toda, ou a partir de t) -----
  cada(fn) { fn(this.E, 0); fn(this.D, 1); return this; }
  sat(k) { const m = Math.tanh(k); return this.cada(b => { for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * k) / m; }); }
  filtro(tipo, f, f1, q, fm) { return this.cada(b => this._filtra(b, tipo, f, f1, q, fm)); }
  bits(q, seg) { return this.cada(b => { let v = 0; for (let i = 0; i < b.length; i++) { if (i % seg === 0) v = Math.round(b[i] * q) / q; b[i] = v; } }); }
  trem(h, p) { return this.cada((b, l) => { for (let i = 0; i < b.length; i++) b[i] *= 1 - p * (.5 + .5 * Math.sin(TAU * h * i / TX + l * 1.4)); }); }
  eco(t, fb, m, cruz) { const N = Math.round(t * TX), E = this.E, D = this.D, a = new Float32Array(this.n), b = new Float32Array(this.n); for (let i = N; i < this.n; i++) { a[i] = E[i - N] + (cruz ? b[i - N] : a[i - N]) * fb; b[i] = (cruz ? 0 : D[i - N]) + (cruz ? a[i - N] : b[i - N]) * fb; } for (let i = 0; i < this.n; i++) { E[i] += a[i] * m; D[i] += b[i] * m; } return this; }
  // sala simples (quatro ecos com realimentação + dois passa-tudo por lado)
  sala(tam = 1, m = .25, esc = .4) { const orig = [this.E.slice(), this.D.slice()]; this.cada((b, l) => { const o = orig[l], out = new Float32Array(this.n); for (const ms of [29.7, 37.1, 41.1, 43.7, 50.3, 56.9]) { const N = Math.round((ms + l * 1.9) * tam * TX / 1000), g = Math.pow(.001, ms * tam / 1000 / (1.1 * tam)), L = new Float32Array(N); let p = 0, u = 0; for (let i = 0; i < b.length; i++) { const y = L[p]; u += (y - u) * (1 - esc); L[p] = o[i] + u * g; out[i] += y; p++; if (p === N) p = 0; } } for (const ms of [5, 1.7]) { const N = Math.round((ms + l * .3) * TX / 1000), L = new Float32Array(N); let p = 0; for (let i = 0; i < b.length; i++) { const y = L[p], x = out[i], v = x + y * .7; L[p] = v; out[i] = y - .7 * v; p = (p + 1) % N; } } for (let i = 0; i < b.length; i++) b[i] += out[i] * m * .28; }); return this; }
  inverte() { return this.cada(b => b.reverse()); }
  roda(h, p = .8) { const E = this.E, D = this.D; for (let i = 0; i < this.n; i++) { const g = Math.sin(TAU * h * i / TX) * p, m = (E[i] + D[i]) * .5; E[i] = E[i] * (1 - p) + m * (1 - g); D[i] = D[i] * (1 - p) + m * (1 + g); } return this; }
  junta(o, t, a = 1) { const i0 = Math.round(t * TX), n = Math.min(o.n, this.n - i0); for (let i = 0; i < n; i++) { this.E[i0 + i] += o.E[i] * a; this.D[i0 + i] += o.D[i] * a; } return this; }
  // tira o desvio, corta o silêncio do fim, iguala o volume percebido e amacia o pico
  forca() { // volume percebido no trecho mais forte: graves contam menos, como no ouvido e na caixinha do celular
    const J = 2205, E = this.E, D = this.D, k = .965; let forte = 0, h1 = 0, h2 = 0, s = 0, xa = 0, ya = 0;
    for (let i = 0; i < this.n; i++) { const m = (E[i] + D[i]) * .5; h1 = m - xa + k * h1; xa = m; h2 = m * .35 + h1 * .9; s += h2 * h2; if (i % J === J - 1 || i === this.n - 1) { ya = ya * .5 + s * .5; forte = Math.max(forte, ya / J); s = 0; } }
    return Math.sqrt(forte);
  }
  fim(alvo = .2, pico = .92) {
    this.cada(b => { let x1 = 0, y1 = 0; for (let i = 0; i < b.length; i++) { const x = b[i], y = x - x1 + .9965 * y1; x1 = x; y1 = y; b[i] = y; } });
    const E = this.E, D = this.D, forte = this.forca();
    const g = alvo / Math.max(1e-6, forte); let mx = 0; for (let i = 0; i < this.n; i++) mx = Math.max(mx, Math.abs(E[i]), Math.abs(D[i])); const gg = Math.min(g, pico * 2.6 / Math.max(1e-6, mx)), c = pico;
    let u = 0; for (let i = 0; i < this.n; i++) { for (const b of [E, D]) { const x = b[i] * gg, ax = Math.abs(x); b[i] = ax < c * .6 ? x : Math.sign(x) * (c * .6 + c * .4 * Math.tanh((ax - c * .6) / (c * .4))); } if (Math.abs(E[i]) > .0006 || Math.abs(D[i]) > .0006) u = i; }
    const n = Math.min(this.n, u + 400); this.E = E.slice(0, n); this.D = D.slice(0, n); this.n = n; const f = Math.min(n >> 2, 380); for (let i = 0; i < f; i++) { this.E[n - 1 - i] *= i / f; this.D[n - 1 - i] *= i / f; } this.ganho = gg; return this;
  }
}
// razões de ressonância de cada material
const MAT = {
  metal: [1, 1.83, 2.67, 3.91, 5.2, 7.1], lamina: [1, 2.32, 3.95, 5.71, 8.2], sinao: [.5, 1, 1.19, 1.5, 2, 2.52, 3.01, 4.1, 5.3], sininho: [1, 2.76, 5.4, 8.93], vidro: [1, 1.72, 2.61, 3.58, 4.9], madeira: [1, 2.57, 4.95], bambu: [1, 2.8, 5.2, 7.4],
  moeda: [1, 1.53, 2.33, 3.18, 4.4], pedra: [1, 1.47, 2.09, 2.71], panela: [1, 1.58, 2.24, 2.92, 4.1], placa: [1, 1.41, 1.93, 2.55, 3.37, 4.2, 5.6]
};
const _NOMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, _HZ = {}; // nome da nota ('D4', 'F#5', 'Bb3') em Hz
function NOTA(s) { if (_HZ[s]) return _HZ[s]; const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); if (!m) throw Error('nota ' + s); return _HZ[s] = 440 * Math.pow(2, (_NOMES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1) - 69) / 12); }
