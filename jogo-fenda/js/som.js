'use strict';
// Som: mistura efeitos, vozes, música e ambiente, e traduz cada acontecimento da luta em som.

// de que é feita a arma: decide o som do golpe no ar e do acerto
const FEITA = {}; for (const [m, l] of Object.entries({ lamina: 'kama cutelo florete anelsol estrelas foice naginata montante serras espadaVidro ponteiro compasso agulha rasgo gancho', pesada: 'sino ancora martelo pilao pa wok chaveInglesa armilar', corda: 'chicote', leve: 'lanterna bambu leque bengala lancaVapor cajadoFlor bengalaDado pincel' })) for (const a of l.split(' ')) FEITA[a] = m;
const PRI_VOZ = { queda: 9, supremo: 8, vence: 7, dorForte: 6, especial: 5, forte: 4, dor: 3, desafio: 3, leve: 2, pulo: 1 };

class Som {
  constructor(op = {}) {
    this.vol = Object.assign({ geral: .9, efeitos: 1, vozes: .9, musica: .7, narrador: true }, op.vol); this.of = new Oficina(); this.ctx = null; this.buf = new Map(); this.cru = new Map(); this.ult = new Map(); this.tocando = []; this.mus = null; this.querMus = null; this.amb = null; this.querAmb = null; this.V = null; this.zera();
  }
  zera() { for (const h of [...(this.espera || [])]) h && h.para && h.para(.05); this.pend = [null, null]; this.atual = [null, null]; this.vozDe = [null, null]; this.cargaDe = [null, null]; this.cheia = [false, false]; this.espera = []; this.ultTiro = [0, 0]; }
  comeca() { this.of.comeca(); for (const n of ['uiMove', 'uiOk', 'uiVolta', 'uiErro', 'carimbo', 'cola', 'vs']) this.garante(n, 1); }
  // precisa ser chamada dentro de um toque ou tecla
  liga() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !this.pausado) this.ctx.resume().catch(() => {}); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; let c; try { c = this.ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { return; }
    const no = v => { const g = c.createGain(); g.gain.value = v; return g; }; this.mestre = no(1); const lim_ = c.createDynamicsCompressor(); lim_.threshold.value = -11; lim_.knee.value = 9; lim_.ratio.value = 10; lim_.attack.value = .002; lim_.release.value = .16; lim_.connect(this.mestre); const mac = c.createWaveShaper(), cu = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i - 512) / 512 * 2, a = Math.abs(x); cu[i] = a < .7 ? x : Math.sign(x) * (.7 + .28 * Math.tanh((a - .7) / .28)); } mac.curve = cu; const meio = no(.5); this.mestre.connect(meio); meio.connect(mac); mac.connect(c.destination); // nada passa do limite: em vez de estourar, arredonda
    this.bus = { efeitos: no(1), vozes: no(1), musica: no(1), ambiente: no(1), ui: no(1) }; this.abaixa = no(1); this.bus.musica.connect(this.abaixa); this.bus.ambiente.connect(this.abaixa); this.abaixa.connect(lim_); for (const b of ['efeitos', 'vozes', 'ui']) this.bus[b].connect(lim_);
    // sala: reverberação feita de ruído que some
    this.sala = no(1); const cv = c.createConvolver(), n = Math.round(c.sampleRate * 1.25), ir = c.createBuffer(2, n, c.sampleRate); for (let l = 0; l < 2; l++) { const b = ir.getChannelData(l); let y = 0; for (let i = 0; i < n; i++) { const k = i / n, x = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.6) * (i < 300 ? i / 300 : 1), q = .25 + .6 * k; y += (x - y) * (1 - q); b[i] = y; } } cv.buffer = ir; this.sala.connect(cv); const ms = no(.9); cv.connect(ms); ms.connect(lim_);
    this.volumes(); if (c.state !== 'running') c.resume().catch(() => {}); if (this.querMus) { const q = this.querMus; this.querMus = null; this.musica(q); } if (this.querAmb) { const q = this.querAmb; this.querAmb = null; this.ambiente(q); }
    if (this.vol.narrador && window.speechSynthesis) { try { speechSynthesis.getVoices(); } catch (e) { /* sem voz */ } }
  }
  volumes() { if (!this.ctx) return; const t = this.ctx.currentTime, p = (g, v) => g.gain.setTargetAtTime(v, t, .03), v = this.vol; p(this.mestre, v.geral * v.geral); const q = this.abafado ? 0 : 1; p(this.bus.efeitos, v.efeitos * q); p(this.bus.ui, v.efeitos * .9); p(this.bus.vozes, v.vozes * 1.1); p(this.bus.musica, v.musica * (q ? .95 : .4)); p(this.bus.ambiente, v.efeitos * .9 * q); }
  // menu de pausa: cala os golpes e deixa a música baixinha
  abafa(sim) { if (this.abafado === sim) return; this.abafado = sim; if (sim) { this.cala(); for (const h of this.tocando) if (!h.laco && h.bus !== 'ui') h.para(.08); } this.volumes(); }
  pausa(sim) { this.pausado = sim; if (!this.ctx) return; (sim ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); if (sim) this.cala(); }
  // ---- fabricação ----
  garante(nome, pri = 5) { if (this.buf.has(nome) || this.cru.has(nome)) return Promise.resolve(); return this.of.pede(nome, pri).then(r => { this.cru.set(nome, r); }).catch(() => {}); }
  pega(nome) {
    let b = this.buf.get(nome); if (b) return b; const r = this.cru.get(nome); if (!r || !this.ctx) return null; b = this.ctx.createBuffer(r.D ? 2 : 1, r.E.length, TX); b.getChannelData(0).set(r.E); if (r.D) b.getChannelData(1).set(r.D); b.volta = r.volta; this.cru.delete(nome); this.buf.set(nome, b); return b;
  }
  // prepara a luta: devolve {total, prontos()} para a tela de carregamento; essenciais vêm primeiro
  prepara(defs, arena, musica) {
    const L = sonsDaLuta(defs), fica = new Set([...L, 'amb:' + arena, 'musica:' + musica, 'musica:menu', 'musica:vitoria', 'musica:derrota']), esq = n => !fica.has(n) && !SONS[n]; for (const m of [this.buf, this.cru]) for (const n of [...m.keys()]) if (esq(n)) m.delete(n); this.of.desiste(n => !esq(n));
    const P = L.slice(0, 26 + defs.length * 6); let ok = 0; L.forEach((n, i) => { const p = this.garante(n, i < P.length ? 2 : 4); if (i < P.length) p.then(() => ok++); }); if (musica) this.garante('musica:' + musica, 3); if (arena) this.garante('amb:' + arena, 4); return { total: P.length, prontos: () => ok };
  }
  passo(ms = 5) { this.of.passo(ms); if (this.querMus && !this.mus) this.musica(this.querMus); if (this.querAmb && !this.amb) this.ambiente(this.querAmb); }
  // ---- tocar ----
  // o: v volume, x posição na arena, tom velocidade, bus, sala 0..1, at atraso, laco, min intervalo mínimo
  toca(nome, o = {}) {
    const c = this.ctx; if (!c || c.state !== 'running') return null; const b = this.pega(nome); if (!b) { this.garante(nome, 1); return null; } const agora = c.currentTime, u = this.ult.get(nome) || -9; if (agora - u < (o.min === undefined ? .035 : o.min)) return null; const perto = agora - u < .17; this.ult.set(nome, agora);
    this.tocando = this.tocando.filter(h => h.fim > agora); if (this.tocando.length > 26) { let q = this.tocando[0]; for (const h of this.tocando) if (h.v < q.v && !h.laco) q = h; q.para(.03); this.tocando.splice(this.tocando.indexOf(q), 1); }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = !!o.laco; s.playbackRate.value = (o.tom || 1) * (o.fixo ? 1 : .97 + Math.random() * .06) * (perto && !o.fixo ? .94 + Math.random() * .12 : 1); const v = (o.v === undefined ? 1 : o.v) * (perto ? .8 : 1); g.gain.value = v; s.connect(g); let saida = g;
    const pan = o.pan !== undefined ? o.pan : o.x !== undefined && this.V ? lim((o.x - (this.V.x || 0)) / Math.max(200, this.V.w * .5), -1, 1) * .7 : 0; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); saida = p; } saida.connect(this.bus[o.bus || 'efeitos']); if (o.sala !== 0 && (o.bus || 'efeitos') !== 'ui') { const e = c.createGain(); e.gain.value = o.sala === undefined ? .13 : o.sala; saida.connect(e); e.connect(this.sala); }
    const t0 = agora + (o.at || 0); s.start(t0); const h = { nome, v, bus: o.bus, laco: !!o.laco, fim: o.laco ? Infinity : t0 + b.duration / s.playbackRate.value, para: (t = .06) => { const q = c.currentTime; h.fim = Math.min(h.fim, q + t); g.gain.cancelScheduledValues(q); g.gain.setValueAtTime(g.gain.value, q); g.gain.linearRampToValueAtTime(0, q + t); try { s.stop(q + t + .02); } catch (e) { /* já parou */ } } }; s.onended = () => { h.fim = 0; }; this.tocando.push(h); return h;
  }
  ui(nome) { return this.toca(nome, { bus: 'ui', sala: 0, min: .02 }); }
  grito(f, tipo, o = {}) {
    if (o.chance !== undefined && Math.random() > o.chance) return; const L = f.lado, v = this.vozDe[L], p = PRI_VOZ[tipo], agora = this.ctx ? this.ctx.currentTime : 0; if (v && v.h.fim > agora && v.p > p) return; const n = GRITO[tipo].length, i = Math.floor(Math.random() * n), nome = `grito:${f.def.id}:${tipo}:${i}`; if (v && v.h.fim > agora) v.h.para(.04); const h = this.toca(nome, Object.assign({ bus: 'vozes', x: f.x, sala: .16, min: .1 }, o)); if (h) this.vozDe[L] = { h, p };
  }
  // ---- música e ambiente ----
  musica(nome, op = {}) {
    if (this.mus && this.mus.nome === nome && !op.denovo) { this.querMus = null; return; } this.querMus = nome; if (!nome) { this.paraMusica(); return; } if (!this.ctx) { this.garante('musica:' + nome, 3); return; } const b = this.pega('musica:' + nome); if (!b) { if (this.mus && op.corta !== false) this.paraMusica(.8, 1); this.garante('musica:' + nome, 3); return; }
    this.paraMusica(op.troca === undefined ? .7 : op.troca, 1); const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; s.buffer = b; s.loop = b.volta !== false; g.gain.setValueAtTime(op.seco ? 1 : 0, t); g.gain.linearRampToValueAtTime(1, t + .25); s.connect(g); g.connect(this.bus.musica); s.start(); this.mus = { nome, s, g }; this.querMus = null; const eu = this.mus; s.onended = () => { if (this.mus === eu) this.mus = null; }; if (op.depois) this.querDepois = op.depois;
  }
  paraMusica(t = .8, guarda) { if (!guarda) this.querMus = null; const m = this.mus; this.mus = null; if (!m || !this.ctx) return; const q = this.ctx.currentTime; m.g.gain.cancelScheduledValues(q); m.g.gain.setValueAtTime(m.g.gain.value, q); m.g.gain.linearRampToValueAtTime(0, q + t); try { m.s.stop(q + t + .05); } catch (e) { /* já parou */ } }
  ambiente(id) { if (this.amb && this.amb.id === id) return; if (this.amb) { this.amb.h.para(.8); this.amb = null; } this.querAmb = id; if (!id || !this.ctx) return; const h = this.toca('amb:' + id, { bus: 'ambiente', laco: 1, fixo: 1, sala: 0, pan: 0, min: 0 }); if (h) { this.amb = { id, h }; this.querAmb = null; } }
  duck(v, seg) { if (!this.ctx) return; const g = this.abaixa.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + .08); g.setValueAtTime(v, t + .08 + seg); g.linearRampToValueAtTime(1, t + .5 + seg); }
  // ---- voz do narrador (a do próprio aparelho, se houver uma em português) ----
  vozPt() { if (this._vz !== undefined) return this._vz; let L = []; try { L = speechSynthesis.getVoices(); } catch (e) { L = []; } if (!L.length) return null; const pt = L.filter(v => /^pt/i.test(v.lang)); this._vz = pt.find(v => /BR/i.test(v.lang) && /natural|google|francisca|antonio|luciana/i.test(v.name)) || pt.find(v => /BR/i.test(v.lang)) || pt[0] || null; return this._vz; }
  fala(txt, o = {}) { if (!this.vol.narrador || !window.speechSynthesis || !this.ctx || this.pausado) return; const z = this.vozPt(); if (!z) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.voice = z; u.lang = z.lang; u.rate = o.vel || 1.12; u.pitch = o.tom || .7; u.volume = lim(this.vol.geral * this.vol.vozes, 0, 1); speechSynthesis.speak(u); } catch (e) { /* sem voz */ } }
  cala() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* sem voz */ } }

  // ---- a luta ----
  passoLuta(l) {
    for (const f of l.f) { const L = f.lado, p = this.pend[L];
      if (p) { const G = f.golpe; if (f.estado !== 'especial' || !G || G.g !== p.g) this.pend[L] = null; else if (G.t >= G.I - 1) { this.pend[L] = null; this.atual[L] = this.toca(`esp:${f.def.id}:${p.i}`, { x: f.x, sala: .18, min: 0 }); this.ultTiro[L] = l.t; } }
      const a = this.atual[L]; if (a && ['dano', 'voa', 'caido', 'gelo', 'atordoa', 'agarrado', 'quebrado'].includes(f.estado)) { a.para(.09); this.atual[L] = null; }
      if (f.estado === 'carrega' && !l.cinema) { if (!this.cargaDe[L] && f.te > 6) this.cargaDe[L] = this.toca('carrega', { x: f.x, v: .8, fixo: 1, laco: 1 }); } else if (this.cargaDe[L]) { this.cargaDe[L].para(.12); this.cargaDe[L] = null; }
      if (f.furia >= 100 && !this.cheia[L]) { this.cheia[L] = true; if (l.fase === 'luta') this.toca('furia', { x: f.x, v: .7 }); } else if (f.furia < 100) this.cheia[L] = false; }
  }
  evento(n, d, l) { const fn = OUVE[n]; if (fn && this.ctx) fn(this, d, l); }
}
const _bate = (s, el, o) => s.toca('bate:' + el, Object.assign({ min: .05 }, o));
const _lanca = (s, el, o) => s.toca('lanca:' + el, Object.assign({ min: .06, v: .7 }, o));
const OUVE = {
  entrada(s, d, l) { if (!d.primeiro) return; s.grito(l.f[0], 'desafio', { at: .35 }); },
  round(s, d, l) { s.toca('sinoRound', { v: .8 }); s.fala(d.n > 1 && d.n >= l.meta * 2 - 1 ? 'Round final' : 'Round ' + d.n); }, lutem(s) { s.toca('lutem', { v: .8 }); s.fala('Lutem!', { vel: 1.2 }); },
  contagem(s, d) { s.toca('conta', { tom: d.s <= 3 ? 1.26 : 1, fixo: 1, bus: 'ui' }); }, tempo(s) { s.toca('tempo'); s.fala('Tempo esgotado'); }, empate(s) { s.fala('Empate'); },
  ko(s, d, l) { s.toca('ko', { x: d.v.x, sala: .3, fixo: 1 }); s.grito(d.v, 'queda', { at: .06 }); s.duck(.22, 1.7); s.toca('torcidaS', { v: .5, at: .7, sala: .3 }); setTimeout(() => s.fala(d.perfeito ? 'Perfeito!' : 'Nocaute!', { vel: 1 }), 420); },
  vitoria(s, d) { s.grito(d.f, 'vence', { at: .5 }); }, 
  pulo(s, d) { s.toca(d.duplo ? 'pulo2' : 'pulo', { x: d.f.x, v: .8 }); s.grito(d.f, 'pulo', { chance: .3 }); }, pousa(s, d) { s.toca('pousa', { x: d.x, tom: 1.15 - d.f.larg / 300 }); }, queda(s, d) { s.toca(d.forca > 1.7 ? 'quedaF' : 'queda', { x: d.x, v: .5 + d.forca * .2 }); },
  parede(s, d) { s.toca('parede', { x: d.x }); }, dash(s, d) { s.toca('dash', { x: d.f.x }); }, esquiva(s, d) { s.toca('esquiva', { x: d.f.x }); }, substitui(s, d) { s.toca('substitui', { x: d.x }); }, negado(s, d) { if (d.f.humano !== false) s.toca('negado', { v: .6, min: .3 }); },
  vento(s, d) { const f = d.f, m = FEITA[f.def.arma], g = d.forca || 1, nome = m === 'lamina' ? (g > 1 ? 'lamina2' : 'lamina1') : m === 'corda' ? 'chicote1' : m === 'pesada' && g > 1 ? 'pesado1' : g > 2 ? 'vento3' : Math.random() < .5 ? 'vento1' : 'vento2'; s.toca(nome, { x: f.x, tom: m === 'pesada' ? .8 : 1 }); s.grito(f, g > 1 ? 'forte' : 'leve', { chance: g > 1 ? .75 : .42 }); },
  agarrou(s, d) { s.toca('agarrou', { x: d.f.x }); s.grito(d.f, 'forte'); }, bloqueio(s, d) { s.toca(d.forca > 1 ? 'bloqueioF' : 'bloqueio', { x: d.x }); if (d.el && d.el !== 'impacto') _bate(s, d.el, { x: d.x, v: .25 }); }, quebra(s, d) { s.toca('quebra', { x: d.x }); s.grito(d.f, 'dorForte'); },
  acerto(s, d, l) {
    const v = d.v, a = d.a; if (d.cinema) { _bate(s, d.el, { x: d.x, v: .55, min: .11 }); s.toca('acertoMedio', { x: d.x, v: .5, min: .11 }); if (v) s.grito(v, 'dor', { chance: .3 }); return; }
    const f = d.f || 1; if (d.esp) { _bate(s, d.el, { x: d.x, v: f > 2 ? 1.05 : f > 1 ? .9 : .7 }); if (f > 1) s.toca(f > 2 ? 'acertoForte' : 'acertoMedio', { x: d.x, v: .6 }); }
    else { const m = a && FEITA[a.def.arma], nome = m === 'lamina' ? (f > 1 ? 'corte2' : 'corte1') : m === 'corda' ? 'corda1' : m === 'pesada' && f > 1 ? 'metal1' : f > 2 ? 'acertoForte' : f > 1 ? 'acertoMedio' : 'acertoLeve'; s.toca(nome, { x: d.x }); if (f > 2 && nome !== 'acertoForte') s.toca('acertoForte', { x: d.x, v: .7 }); if (d.el && d.el !== 'impacto') _bate(s, d.el, { x: d.x, v: .55 }); }
    if (d.critico) s.toca('critico', { x: d.x, v: .8 }); if (v && !d.morreu) s.grito(v, f > 2 || d.dano > 110 ? 'dorForte' : 'dor', { chance: f > 1 ? .9 : .5 });
  },
  fimCombo(s, d) { if (d.n >= 5) s.toca('torcidaS', { v: Math.min(.6, .15 + d.n * .04), min: 3, sala: .3 }); }, status(s, d) { const m = { gelo: 'gelou', preso: 'preso', atordoa: 'tonto' }[d.st]; if (m) s.toca(m, { x: d.f.x, min: .3 }); else if (d.st === 'queima' || d.st === 'veneno') _lanca(s, d.st, { x: d.f.x, v: .5, min: .4 }); else if (d.st === 'encanto') s.toca('tonto', { x: d.f.x, tom: 1.3, min: .3 }); },
  escudo(s, d) { s.toca('escudo', { x: d.x }); }, aposta(s, d) { s.toca(d.ganhou ? 'aposta1' : 'aposta0', { x: d.f.x }); }, buffFim(s, d) { s.toca('buffFim', { x: d.f.x }); }, contra(s, d) { s.toca('contra', { x: d.x }); _bate(s, d.el, { x: d.x, at: .05 }); s.grito(d.f, 'especial'); },
  choque(s, d) { s.toca('choque', { x: d.x }); _bate(s, d.el, { x: d.x, v: .4 }); }, reflete(s, d) { s.toca('reflete', { x: d.x }); }, absorve(s, d) { s.toca('reflete', { x: d.x, tom: .7 }); }, some(s, d) { s.toca('some', { x: d.x, v: .7 }); }, explode(s, d) { _bate(s, d.el, { x: d.x, v: 1.05, tom: d.r > 150 ? .82 : .92 }); if (d.r > 150) s.toca('acertoForte', { x: d.x, v: .7 }); }, quique(s, d) { s.toca('quique', { x: d.x }); }, mordida(s, d) { s.toca('mordida', { x: d.x }); }, faisca(s, d) { s.toca('choque', { x: d.x, v: .25, tom: 1.5, min: .2 }); },
  especial(s, d) { s.pend[d.f.lado] = { g: d.g, i: d.i }; s.grito(d.f, 'especial', { chance: .92 }); }, tiro(s, d, l) { const L = d.f.lado; if (s.pend[L]) return; if (l.t - s.ultTiro[L] > 3) { s.ultTiro[L] = l.t; _lanca(s, d.el, { x: d.x, v: .55 }); } },
  pisao(s, d) { s.toca(d.forte ? 'quedaF' : 'queda', { x: d.x, v: .8, min: .08 }); _bate(s, d.el, { x: d.x, v: .5, min: .09 }); }, marcaCorte(s, d) { s.toca('lamina2', { x: d.o ? d.o.x : 0 }); }, armadilha(s, d) { s.toca('pousa', { x: d.x }); }, esmaga(s, d) { s.toca('quedaF', { x: d.x }); _bate(s, d.el, { x: d.x }); }, teleporte(s, d) { s.toca('some', { x: d.x }); }, reaparece(s, d) { s.toca('some', { x: d.x, tom: 1.4 }); }, cura(s, d) { s.toca('cura', { x: d.f.x, tom: d.energia ? 1.2 : 1, min: .3 }); }, invoca(s, d) { s.toca('some', { x: d.x, tom: .8 }); }, recuo(s, d) { s.toca('dash', { x: d.f ? d.f.x : 0, tom: 1.15 }); }, dado(s, d) { s.toca('conta', { tom: .9 + d.n * .1, fixo: 1 }); },
  supremo(s, d, l) { const f = d.f; for (const a of s.atual) if (a) a.para(.08); s.atual = [null, null]; s.duck(.3, 1.2 + (f.def.id === 'ninguem' ? 4 : 2.9)); s.toca('vinheta:' + f.def.mundo, { fixo: 1, sala: .25 }); s.grito(f, 'especial', { at: .1 }); s.fala(d.g.n, { tom: lim(.35 + f.def.voz.t / 210, .3, 1.9), vel: 1.12 }); },
  supremoVai(s, d) { const f = d.c.f; if (!f) return; s.toca('sup:' + f.def.id, { fixo: 1, sala: .2, v: 1.05 }); s.grito(f, 'supremo'); }, corteCinema(s) { s.toca('corteCinema', { fixo: 1 }); }, supremoRes(s) { s.toca('acertoForte', { v: .8 }); },
  fim(s) { s.toca('torcidaS', { v: .7, sala: .35, min: 1 }); }
};
