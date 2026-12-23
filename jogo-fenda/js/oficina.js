'use strict';
// Oficina: fabrica sons e músicas em segundo plano (Web Workers) para a luta não travar.
// Se o navegador não deixar criar ajudantes, faz aos pouquinhos na própria página, chamada por passo(ms).

// ---- som de fundo de cada arena: trechos que emendam no começo ----
const AMBIENTE = {
  ponte(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 620, q: .5, treme: [2.4, .4], a: .7 }); s.varios(0, d, 34, tt => s.tom({ t: tt, f: 4350, d: .2, at: .03, am: [36, 1], a: .06, pan: s.r(-1, 1) })); s.varios(.4, d - 1, 5, tt => INST.sininho(s, tt, NOTA(['A5', 'D6', 'E6', 'G5'][Math.floor(s.r(4))]), 1.4, .12), 1); },
  telhados(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 420, fm: 640, f1: 420, q: 1.2, treme: [.9, .6], a: .8 }); s.varios(0, d, 22, tt => s.tom({ t: tt, f: 4700, d: .16, at: .02, am: [42, 1], a: .04, pan: s.r(-1, 1) })); [.2, 4.6].forEach(t => INST.taiko(s, t, 0, 0, .1)); s.varios(1, d - 2, 3, tt => GS.papel(s, tt, .6, .08), 1); },
  conves(s, d) { for (let i = 0; i < 3; i++) s.ruido({ t: i * d / 3, d: d / 3 + .8, at: 1.3, tipo: 'lp', f: 420, fm: 1700, f1: 380, a: .7, pan: i * .5 - .5 }); s.varios(.3, d - 1, 9, tt => s.ruido({ t: tt, d: s.r(.15, .5), at: .05, tipo: 'bp', f: s.r(210, 360), q: 9, a: .5, est: 0, pan: s.r(-.7, .7) }), 1); s.varios(1, d - 2, 3, tt => s.tom({ t: tt, f: 1650, f1: 1150, d: .3, at: .05, vib: [9, .05], a: .05, pan: s.r(-1, 1) }), 1); },
  queda(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'lp', f: 900, cor: 'r', treme: [7, .3], a: 1.3 }); s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'hp', f: 2600, treme: [11, .4], a: .16 }); },
  necropole(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 300, fm: 520, f1: 300, q: 3, treme: [.7, .5], a: .9 }); s.tom({ d, at: .01, s: 1, so: .01, f: 65.4, det: [-6, 7], a: .3 }); s.varios(.5, d - 2, 4, tt => INST.coralU(s, tt, NOTA(['C4', 'Eb4', 'G3'][Math.floor(s.r(3))]), 1.6, .1), .5); s.varios(0, d - 1, 5, tt => INST.sininho(s, tt, s.r(2200, 4200), 1.2, .04), 1); },
  observatorio(s, d) { s.tom({ d, at: .01, s: 1, so: .01, f: 98, det: [-4, 5], a: .22 }); s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'lp', f: 420, a: .4 }); for (let i = 0; i < d; i++) { INST.bloco(s, i, i % 2 ? 1100 : 1400, .05, .16); } s.varios(.4, d - 1, 5, tt => s.modos({ t: tt, f: s.r(260, 520), d: .7, rz: MAT.metal, a: .07, pan: s.r(-.8, .8) }), 1); },
  caminhante(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 520, fm: 900, f1: 520, q: 1.1, treme: [1.3, .6], a: .9 }); [.6, 4.6].forEach(t => { s.tom({ t, f: 52, f1: 30, d: 1.1, a: 1 }); GS.pedrinhas(s, t + .1, .8, 9, .2, 160, 500); }); s.varios(1, d - 2, 3, tt => s.tom({ t: tt, f: 2050, f1: 1500, d: .35, at: .04, vib: [24, .04], a: .035, pan: s.r(-1, 1) }), 1); },
  forja(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'lp', f: 420, cor: 'r', treme: [14, .5], a: 1.2 }); GS.crepita(s, 0, d - .1, 60, .16); [.5, 1.1, 1.7, 5, 5.6].forEach(t => INST.bigorna(s, t, 1500, 0, .12)); s.varios(2, d - 4, 2, tt => GS.vapor(s, tt, .9, .12), .5); },
  terraco(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 800, q: .5, treme: [1.1, .5], a: .35 }); s.varios(.2, d - 1, 15, tt => { const f = s.r(2600, 4200); for (let i = 0; i < 3; i++) s.tom({ t: tt + i * .09, f, f1: f * s.r(.8, 1.3), d: .07, at: .01, a: .06, pan: s.r(-1, 1) }); }, 1); s.varios(0, d - 1, 9, tt => s.voz({ t: tt, d: s.r(.2, .5), f0: [[0, s.r(260, 420)], [1, s.r(240, 460)]], v: [[0, 'e'], [1, 'a']], esc: 1.25, lp: 900, a: .05, pan: s.r(-1, 1) }), 1); },
  olimpica(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 720, fm: 1000, f1: 720, q: .6, treme: [5, .35], a: .9 }); s.varios(0, d - .8, 34, tt => s.voz({ t: tt, d: s.r(.3, .7), f0: [[0, s.r(180, 420)], [.4, s.r(240, 480)], [1, s.r(170, 380)]], v: [[0, 'e'], [1, 'a']], esc: s.r(.95, 1.25), lp: 1900, at: .1, so: .2, a: .05, pan: s.r(-1, 1) }), 1); s.varios(0, d - .2, 70, tt => s.ruido({ t: tt, d: .02, tipo: 'bp', f: s.r(1100, 1900), a: .1, est: 0, pan: s.r(-1, 1) }), 1); },
  mercado(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 560, q: .6, treme: [6, .4], a: .5 }); s.varios(0, d - .6, 30, tt => s.voz({ t: tt, d: s.r(.2, .45), f0: [[0, s.r(120, 300)], [1, s.r(110, 280)]], v: [[0, ['a', 'e', 'o'][Math.floor(s.r(3))]], [1, 'i']], lp: 1500, at: .04, so: .1, a: .06, pan: s.r(-1, 1) }), 1); s.varios(.3, d - 1, 6, tt => INST.sininho(s, tt, s.r(1700, 2900), .6, .06), 1); s.varios(0, d - 1, 5, tt => GS.papel(s, tt, .4, .05), 1); },
  ruina(s, d) { s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'hp', f: 5200, am: [21, .7], a: .1 }); s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 640, q: .7, treme: [1, .5], a: .4 }); s.varios(.2, d - 1, 9, tt => { const f = s.r(1300, 2900); s.tom({ t: tt, f, f1: f * s.r(.7, 1.4), d: s.r(.12, .3), at: .02, vib: [s.r(8, 26), .06], a: .07, pan: s.r(-1, 1) }); }, 1); GS.bolhas(s, 0, d - .2, 12, 500, 1100, .1); },
  fenda(s, d) { s.tom({ d, at: .01, s: 1, so: .01, f: 55, det: [-14, 0, 13], o: 'saw', lp: [260], a: .7 }); s.ruido({ d, at: .01, s: 1, so: .01, tipo: 'bp', f: 420, fm: 900, f1: 420, q: 3, treme: [1.6, .7], a: .7 }); GS.sussurro(s, .5, d - 1.5, .05, .9); s.varios(0, d - .5, 9, tt => s.modos({ t: tt, f: s.r(1800, 5200), d: .5, rz: MAT.vidro, a: .05, pan: s.r(-1, 1) }), 1); }
};
function fazAmbiente(id) { const d = 8, x = 1.6, s = new Faixa(d + x, id.length * 77 + id.charCodeAt(1)); AMBIENTE[id](s, d + x); const n = Math.round(d * TX), m = Math.round(x * TX); for (const b of [s.E, s.D]) for (let i = 0; i < m; i++) { const k = i / m; b[i] = b[i] * Math.sqrt(k) + (b[n + i] || 0) * Math.sqrt(1 - k); } s.E = s.E.slice(0, n); s.D = s.D.slice(0, n); s.n = n; const g = .055 / Math.max(.004, s.forca()); for (const b of [s.E, s.D]) for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * g); return s; }

// ---- o ajudante recebe o próprio código das receitas como texto ----
function _fonte(v) {
  if (typeof v === 'function') return String(v); if (Array.isArray(v)) return '[' + v.map(_fonte).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).map(k => { const s = _fonte(v[k]); return typeof v[k] === 'function' && new RegExp('^' + k + '\\s*\\(').test(s) ? s : JSON.stringify(k) + ':' + s; }).join(',') + '}';
  return v === undefined ? 'undefined' : JSON.stringify(v);
}
function fonteOficina() {
  const vozes = LUTADORES.map(f => ({ id: f.id, mundo: f.mundo, voz: f.voz, ap: { corpo: f.ap && f.ap.corpo }, esp: f.esp.map(g => ({ k: g.k, el: g.el, forma: g.forma, dur: g.dur, q: g.q, hits: g.hits, int: g.int })), sup: { el: f.sup.el } }));
  const C = { TAU, lim, mist, suave, semente, _ln001, TX, PASSO, VOGAL, MAT, _NOMES, _HZ: {}, NOTA, Faixa, INST, GS, ELS, KSOM, FSOM, SONS, Q, _nasce, _baque, _acorde, _repete, SUPSOM, VINHETA, GRITO, fazGrito, LUTADORES: vozes, _acha, _semTxt, fabricaSom, _SEMI, _TIPOS_AC, lePasso, leAcorde, _hz, MUSICAS, leFaixa, fazMusica, AMBIENTE, fazAmbiente, fabricaTudo };
  let t = "'use strict';\n"; for (const k in C) { const s = _fonte(C[k]); t += /^(function\*?\s|class\s)/.test(s) && s.replace(/^(function\*?|class)\s*/, '').startsWith(k) ? s + '\n' : `const ${k} = ${s};\n`; }
  return t + "onmessage = e => { const { id, nome } = e.data; try { const r = fabricaTudo(nome); postMessage({ id, E: r.E, D: r.D, volta: r.volta }, r.D ? [r.E.buffer, r.D.buffer] : [r.E.buffer]); } catch (x) { postMessage({ id, erro: String(x && x.stack || x) }); } };\npostMessage({ pronto: 1 });\n";
}
// qualquer som do jogo, em um ou dois lados: 'musica:mar', 'amb:ponte' ou os nomes de fabricaSom
function fabricaTudo(nome) {
  let r, volta = false; if (nome.startsWith('musica:')) { const g = fazMusica(nome.slice(7)); let x; while (!(x = g.next()).done); r = x.value; volta = r.volta; } else if (nome.startsWith('amb:')) { r = fazAmbiente(nome.slice(4)); volta = true; } else r = fabricaSom(nome);
  const n = r.n, E = r.E.length === n ? r.E : r.E.slice(0, n), D = r.D.length === n ? r.D : r.D.slice(0, n); let dif = 0; for (let i = 0; i < n; i += 3) { const x = Math.abs(E[i] - D[i]); if (x > dif) dif = x; } return { E, D: dif < .004 ? null : D, volta };
}

class Oficina {
  constructor() { this.fila = []; this.pedidos = new Map(); this.trab = []; this.modo = 'espera'; this.num = 0; this.erros = []; }
  comeca() {
    if (this.modo !== 'espera' || this.trab.length) return;
    try {
      const url = URL.createObjectURL(new Blob([fonteOficina()], { type: 'text/javascript' })), q = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) >> 1));
      for (let i = 0; i < q; i++) { const t = { w: new Worker(url), faz: null, ok: false }; t.w.onmessage = e => this.chegou(t, e.data); t.w.onerror = e => { this.erros.push(String(e && e.message)); this.falhou(); }; this.trab.push(t); }
      setTimeout(() => { if (this.modo === 'espera') this.falhou(); }, 5000);
    } catch (e) { this.erros.push(String(e)); this.falhou(); }
  }
  falhou() { if (this.modo === 'aos poucos') return; this.modo = 'aos poucos'; for (const t of this.trab) { try { t.w.terminate(); } catch (e) { /* já parou */ } if (t.faz) this.fila.unshift(t.faz); } this.trab = []; }
  chegou(t, m) { if (m.pronto) { t.ok = true; this.modo = 'ajudantes'; } else { const p = t.faz; t.faz = null; if (p) this.entrega(p, m); } this.anda(); }
  entrega(p, m) { this.pedidos.delete(p.nome); if (m.erro) { this.erros.push(p.nome + ' ' + m.erro); p.nao(new Error(m.erro)); } else p.sim(m); }
  // pri: menor sai primeiro. Devolve uma promessa de {E, D, volta}
  pede(nome, pri = 5) {
    let p = this.pedidos.get(nome); if (p) { if (pri < p.pri) { p.pri = pri; this.ordena(); } return p.promessa; }
    p = { nome, pri, n: this.num++, longo: nome.startsWith('musica:') }; p.promessa = new Promise((s, n) => { p.sim = s; p.nao = n; }); p.promessa.catch(() => {}); this.pedidos.set(nome, p); this.fila.push(p); this.ordena(); this.anda(); return p.promessa;
  }
  ordena() { this.fila.sort((a, b) => a.pri - b.pri || a.n - b.n); }
  // esquece o que ainda não começou e não serve mais
  desiste(fica) { this.fila = this.fila.filter(p => { if (fica(p.nome)) return true; this.pedidos.delete(p.nome); p.nao(new Error('desistiu')); return false; }); }
  anda() {
    if (this.modo !== 'ajudantes') return; for (const t of this.trab) { if (!t.ok || t.faz || !this.fila.length) continue; const ocupadoComMusica = this.trab.some(o => o.faz && o.faz.longo); let i = 0; if (ocupadoComMusica && this.trab.length > 1) { i = this.fila.findIndex(p => !p.longo); if (i < 0) continue; } t.faz = this.fila.splice(i, 1)[0]; t.w.postMessage({ id: t.faz.n, nome: t.faz.nome }); }
  }
  passo(ms) { // sem ajudantes: trabalha até ms milissegundos por quadro
    if (this.modo !== 'aos poucos') return; const fim = performance.now() + ms;
    while (performance.now() < fim) { if (!this.atual) { const p = this.fila.shift(); if (!p) return; this.atual = p; p.gera = p.longo ? fazMusica(p.nome.slice(7)) : null; }
      const p = this.atual; try { if (p.gera) { const x = p.gera.next(); if (x.done) { this.atual = null; this.entrega(p, { E: x.value.E, D: x.value.D, volta: x.value.volta }); } } else { this.atual = null; this.entrega(p, fabricaTudo(p.nome)); } } catch (e) { this.atual = null; this.entrega(p, { erro: String(e) }); } }
  }
}
