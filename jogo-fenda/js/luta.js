'use strict';
// Motor da luta: 60 passos por segundo, sem nada de desenho aqui (por isso dá para testar no Node).
// Tudo que precisa aparecer ou fazer som sai como evento: l.ev('nome', dados).

const MEIA_ARENA = 780, GRAVIDADE = .95, VAZIO = Object.freeze({ e: 0, d: 0, c: 0, b: 0, L: 0, F: 0, S1: 0, S2: 0, S3: 0, U: 0, G: 0 });
const BOTOES = ['L', 'F', 'S1', 'S2', 'S3', 'U', 'G', 'c'];

// Golpes comuns: I preparo, A impacto, R volta, dn dano, hs atordoamento, px empurrão, ly lança, f força (1 leve, 2 médio, 3 forte)
const QUADROS = {
  L1: { I: 5, A: 3, R: 9, dn: 26, hs: 18, px: 5, f: 1 },
  L2: { I: 6, A: 3, R: 11, dn: 28, hs: 19, px: 5, f: 1 },
  L3: { I: 8, A: 4, R: 15, dn: 40, hs: 23, px: 7, f: 2 },
  F: { I: 13, A: 4, R: 19, dn: 74, hs: 28, px: 14, ly: -7.5, f: 3 },
  FB: { I: 9, A: 5, R: 21, dn: 58, hs: 40, px: 2.4, ly: -20, f: 3 },
  LB: { I: 6, A: 3, R: 11, dn: 26, hs: 17, px: 5, f: 1 },
  AL: { I: 5, A: 4, R: 9, dn: 30, hs: 20, px: 4, ly: -7, f: 1 },
  AF: { I: 8, A: 6, R: 13, dn: 58, hs: 28, px: 8, ly: 17, f: 3 }
};

class Lutador {
  constructor(l, def, lado, op = {}) {
    this.l = l; this.def = def; this.lado = lado; this.dir = lado ? -1 : 1; this.trocado = !!op.trocado;
    const ap = def.ap, K = this.K = Object.assign({}, CORPOS[ap.corpo || 'atletico'], ap.medidas || {}); K.esc *= ap.escala || 1;
    const S = montaEsqueleto(poseBase(def), K, ARMAS[def.arma || 'nenhuma']);
    this.alt = -(S.C[1] - K.R) * K.esc; this.larg = (K.lp + 12) * K.esc; this.peito = -S.noPeito(0, 22)[1] * K.esc;
    this.vidaMax = def.st.vida; this.vida = op.vida || this.vidaMax; this.vidaVista = this.vida;
    this.energia = op.energia == null ? 50 : op.energia; this.furia = op.furia || 0; this.guarda = 100;
    const E = ESTILOS[def.estilo];
    this.golpes = {};
    for (const k in QUADROS) {
      const q = QUADROS[k], M = MOV[E[k]], g = Object.assign({}, q, { M, cx: caixaGolpe(def, K, M), chave: k });
      g.I = Math.max(4, Math.round(q.I / E.v)); g.R = Math.round(q.R / E.v); g.dn = q.dn * E.d;
      if (k === 'FB') { g.cx.y1 = Math.max(g.cx.y1, -50); g.cx.x1 = Math.max(g.cx.x1, 112); }
      if (k === 'AF' || k === 'AL') { g.cx.y1 += 24; g.cx.y0 -= 14; }
      g.passo = lim((205 - g.cx.x1) * .85, 0, 84); // quem tem alcance curto entra mais no golpe
      this.golpes[k] = g;
    }
    this.alcance = this.golpes.L1.cx.x1 + this.golpes.L1.passo;
    this.nasce(op.x);
  }
  nasce(x) {
    this.x = x != null ? x : this.lado ? 230 : -230; this.y = 0; this.vx = this.vy = 0; this.dir = this.lado ? -1 : 1;
    this.estado = 'parado'; this.te = 0; this.golpe = null; this.inv = 0; this.arm = 0; this.contra = null; this.sofre = 0; this.jug = 0; this.pulos = 0; this.arAt = 0;
    this.combo = 0; this.comboDano = 0; this.st = {}; this.imune = {}; this.buffs = []; this.buf = {}; this.ent = VAZIO; this.ant = VAZIO; this.toque = [0, 0]; this.marca = null; this.hist = [];
    this.defende = false; this.guardaT = 0; this.recarga = 0; this.piscar = 0; this.empurra = 0; this.carregando = 0; this.agarradoPor = null; this.oculto = 0; this.cx = this.cy = 1;
  }
  get chaoOk() { return this.y >= 0; }
  get altura() { return (this.estado === 'agacha' || (this.golpe && this.golpe.chave === 'LB')) ? this.alt * .66 : this.estado === 'voa' ? this.alt * .7 : this.alt; }
  get livre() { return this.estado === 'parado' || this.estado === 'anda' || this.estado === 'agacha' || this.estado === 'corre' || this.estado === 'defende' || this.estado === 'carrega'; }
  tem(b) { return this.buffs.find(q => q.e[b]); }
  get forca() { let f = this.def.st.forca; for (const b of this.buffs) if (b.e.forca) f *= b.e.forca; return f; }
  get defesa() { let f = this.def.st.def; for (const b of this.buffs) if (b.e.defesa) f *= b.e.defesa; return f; }
  get vel() { let f = this.def.st.vel; for (const b of this.buffs) if (b.e.vel) f *= b.e.vel; if (this.st.lento) f *= .55; return f; }
  muda(e, t = 0) { this.estado = e; this.te = t; if (e !== 'ataque' && e !== 'especial') { this.golpe = null; this.contra = null; } }
  apertou(b, gasta = true) { if (this.buf[b] > 0) { if (gasta) this.buf[b] = 0; return true; } return false; }
  vira() { const o = this.outro; if (o && Math.abs(o.x - this.x) > 6) this.dir = o.x > this.x ? 1 : -1; }
  frente(e = this.ent) { return this.dir > 0 ? e.d : e.e; }
  tras(e = this.ent) { return this.dir > 0 ? e.e : e.d; }

  leEntrada(e) {
    this.ant = this.ent; this.ent = e;
    for (const b of BOTOES) { if (this.buf[b] > 0) this.buf[b]--; if (e[b] && !this.ant[b]) this.buf[b] = 9; }
    for (const [i, k] of [[0, 'e'], [1, 'd']]) if (e[k] && !this.ant[k]) { if (this.l.t - this.toque[i] < 16 && this.l.t > 16) { this.buf[k + '2'] = 8; this.toque[i] = -99; } else this.toque[i] = this.l.t; } else if (this.buf[k + '2'] > 0) this.buf[k + '2']--;
  }

  // ---------- um passo ----------
  passo() {
    const l = this.l, o = this.outro; this.te++;
    if (this.inv > 0) this.inv--; if (this.arm > 0) this.arm--; if (this.recarga > 0) this.recarga--; if (this.piscar > 0) this.piscar--; if (this.oculto > 0) this.oculto--;
    if (this.sofre <= 0 && o && o.combo && this.livre) { l.fimCombo(o); }
    this.vidaVista += (this.vida - this.vidaVista) * (this.sofre > 0 || this.estado === 'voa' ? 0 : .08);
    for (const s in this.imune) if (this.imune[s] > 0) this.imune[s]--;
    this.passoStatus();
    this.hist.push(this.x, this.y, this.vida); if (this.hist.length > 181 * 3) this.hist.splice(0, 3);
    if (l.fase === 'luta') { this.energia = Math.min(100, this.energia + .07); if (this.guardaT > 0) this.guardaT--; else this.guarda = Math.min(100, this.guarda + .28); }
    this.defende = false;
    const fn = this['e_' + this.estado]; if (fn) fn.call(this);
    // física
    if (this.empurra) { this.x += this.empurra; this.empurra *= .82; if (Math.abs(this.empurra) < .3) this.empurra = 0; }
    this.x += this.vx; this.y += this.vy;
    if (this.y < 0 && !this.semPeso) this.vy += GRAVIDADE * (this.gravidade || 1);
    if (this.y >= 0) { if (this.vy > 0 || this.y > 0) { const v = this.vy; this.y = 0; this.vy = 0; this.pousou(v); } this.y = 0; }
    const m = MEIA_ARENA - this.larg * .6;
    if (this.x < -m || this.x > m) {
      const p = this.x < 0 ? -m : m; this.x = p;
      if (this.estado === 'voa' && Math.abs(this.vx) > 12 && !this.bateu) { this.bateu = 1; this.vx *= -.45; this.vy = Math.min(this.vy, -8); l.ev('parede', { x: p, y: this.y - this.alt * .5, f: this }); l.parada = Math.max(l.parada, 5); }
      else if (this.estado === 'voa') this.vx *= -.3;
    }
    this.cx += (1 - this.cx) * .22; this.cy += (1 - this.cy) * .22;
  }
  passoStatus() {
    const l = this.l;
    for (const s in this.st) {
      this.st[s]--;
      if (s === 'queima' && this.st[s] % 10 === 0) l.tira(this, 2.6, 'queima'); if (s === 'veneno' && this.st[s] % 15 === 0) l.tira(this, 3, 'veneno');
      if (this.st[s] <= 0) { delete this.st[s]; if (s === 'gelo' || s === 'atordoa' || s === 'encanto') { this.imune[s] = 150; if (this.estado === s) this.muda('parado'); } if (s === 'preso') this.imune[s] = 120; }
    }
    for (let i = this.buffs.length - 1; i >= 0; i--) {
      const b = this.buffs[i]; b.t--;
      if (b.e.regen && this.vida > 0) this.vida = Math.min(this.vidaMax, this.vida + b.e.regen);
      if (b.t <= 0 || (b.e.escudo != null && b.escudo <= 0)) { this.buffs.splice(i, 1); l.ev('buffFim', { f: this, el: b.el }); }
    }
  }
  pousou(v) {
    const l = this.l; this.pulos = 0; this.arAt = 0; this.gravidade = 1;
    if (this.estado === 'pulo' || (this.estado === 'ataque' && this.golpe && this.golpe.ar)) { this.muda('pousa'); this.vx = 0; this.cy = .86; this.cx = 1.1; l.ev('pousa', { f: this, x: this.x }); }
    else if (this.estado === 'voa') {
      l.ev('queda', { f: this, x: this.x, forca: Math.min(3, Math.abs(v) / 8) });
      if (this.quicaChao && v > 7) { this.quicaChao = 0; this.vy = -v * .62; this.vx *= .6; this.y = -1; this.cy = .8; l.parada = Math.max(l.parada, 4); return; }
      if (v > 12 && !this.quicou) { this.quicou = 1; this.vy = -5.5; this.vx *= .5; this.y = -1; return; }
      this.muda('caido'); this.vx *= .3;
    }
  }

  // ---------- estados ----------
  e_parado() { this.vx *= .6; this.comanda(); }
  e_anda() { this.comanda(); }
  e_agacha() { this.vx *= .5; this.comanda(); }
  e_pousa() { this.vx *= .6; if (this.te >= 4) { this.muda('parado'); this.comanda(); } }
  e_defende() { this.vx *= .6; this.comanda(); }
  e_carrega() {
    this.vx *= .5; const l = this.l;
    if (!this.ent.U || l.fase !== 'luta') { this.muda('parado'); return; }
    this.energia = Math.min(100, this.energia + (this.te > 14 ? 1.05 : .3)); if (this.te % 6 === 0) l.ev('carrega', { f: this, t: this.te });
    if (this.ent.G || this.tras() || this.frente() || this.ent.c || this.apertou('L', false) || this.apertou('F', false)) { this.muda('parado'); this.comanda(); }
    if (this.energia >= 100 && this.te > 30) this.muda('parado');
  }
  e_corre() {
    this.vx = this.dirCorre * (this.te < 12 ? 14.5 : 14.5 * Math.pow(.86, this.te - 12)) * (.6 + .4 * this.vel);
    const o = this.outro; if (this.dirCorre === this.dir && Math.abs(o.x - this.x) < this.larg + o.larg + 14 && o.y > -80) { this.vx *= .2; if (this.te < 12) this.te = 12; }
    if (this.te > 4 && this.comanda(true)) return;
    if (this.te >= 19) { this.vira(); this.muda('parado'); }
  }
  e_esquiva() {
    const t = this.te; this.vx = this.dirCorre * (t < 14 ? 15 : 15 * Math.pow(.7, t - 14));
    if (t === 2) this.inv = Math.max(this.inv, 14);
    if (t >= 24) { this.vira(); this.muda('parado'); }
  }
  e_pulo() {
    const e = this.ent, a = (e.d ? 1 : 0) - (e.e ? 1 : 0); this.vx += (a * 6.4 * this.vel - this.vx) * .08;
    if (this.apertou('S1', false) || this.apertou('S2', false) || this.apertou('S3', false) || (this.buf.U > 0 && this.furia >= 100)) if (this.tentaEspecial()) return;
    if (this.arAt < 3 && this.apertou('F')) return this.ataca('AF');
    if (this.arAt < 2 && this.apertou('L')) return this.ataca('AL');
    if (this.te > 8 && this.pulos < 2 && this.apertou('c')) { this.pulos++; this.vy = -17.5; this.vx = a * 6.6 * this.vel; this.te = 0; this.vira(); this.l.ev('pulo', { f: this, duplo: 1 }); }
    if (this.te > 5 && this.pulos < 3 && (this.buf.e2 > 0 || this.buf.d2 > 0)) { const s = this.buf.e2 > 0 ? -1 : 1; this.buf.e2 = this.buf.d2 = 0; this.pulos = 3; this.vx = s * 15; this.vy = Math.min(this.vy, -3); this.l.ev('dash', { f: this, ar: 1, s }); }
  }
  e_bloqueio() {
    this.defende = true; if (--this.sofre <= 0) { this.muda('parado'); this.comanda(); }
  }
  e_dano() { this.vx *= .84; this.tentaEscapar(); if (--this.sofre <= 0 && this.y >= 0) { this.jug = 0; this.muda('parado'); } }
  e_voa() { this.vx *= .988; this.tentaEscapar(); if (this.sofre > 0) this.sofre--; }
  e_caido() {
    this.vx *= .7; this.inv = 2; if (this.vida <= 0) return;
    if (this.te > (this.te > 12 && (this.ent.c || this.ent.G) ? 13 : 30)) { this.muda('levanta'); this.jug = 0; this.bateu = this.quicou = 0; }
  }
  e_levanta() { this.vx = 0; this.inv = 3; if (this.te >= 15) { this.sofre = 0; this.inv = 12; this.vira(); this.muda('parado'); } }
  e_quebrado() { this.vx *= .8; if (this.te > 74) { this.guarda = 70; this.sofre = 0; this.muda('parado'); } }
  e_atordoa() { this.vx *= .8; if (!this.st.atordoa) this.muda('parado'); }
  e_gelo() { this.vx *= .8; if (!this.st.gelo) this.muda('parado'); }
  e_encanto() { const o = this.outro, d = o.x - this.x; this.dir = d > 0 ? 1 : -1; this.vx = Math.abs(d) > 96 ? Math.sign(d) * 5.6 : 0; if (!this.st.encanto) { this.vx = 0; this.muda('parado'); } }
  e_agarrado() { this.vx = this.vy = 0; if (!this.agarradoPor || this.te > 150) { this.agarradoPor = null; this.semPeso = 0; this.muda('parado'); } }
  e_vitoria() { this.vx *= .7; } e_derrota() { this.vx *= .7; } e_cinema() { } e_entrada() { this.vx *= .7; }

  tentaEscapar() {
    if (this.te > 3 && this.buf.G > 0 && this.energia >= 50 && this.recarga <= 0 && this.l.fase === 'luta' && !this.l.cinema && this.vida > 0) {
      const l = this.l, o = this.outro; this.buf.G = 0; this.energia -= 50; this.recarga = 330; l.ev('substitui', { f: this, x: this.x, y: this.y });
      let nx = o.x - o.dir * 130; if (Math.abs(nx) > MEIA_ARENA - 60) nx = o.x + o.dir * 200; this.x = lim(nx, -MEIA_ARENA + 50, MEIA_ARENA - 50); this.y = 0; this.vx = this.vy = 0; this.sofre = 0; this.jug = 0; this.inv = 26; this.bateu = this.quicou = 0; this.vira(); this.muda('parado'); l.fimCombo(o);
    }
  }

  // ---------- comandos quando está livre ----------
  comanda(correndo) {
    const l = this.l, e = this.ent, o = this.outro; if (l.fase !== 'luta') { if (this.estado !== 'parado') this.muda('parado'); this.vx *= .6; return false; }
    if (!correndo) this.vira();
    const presoNoChao = this.st.preso > 0;
    // supremo e especiais
    if (this.tentaEspecial()) return true;
    // arremesso
    if (e.G && this.apertou('L', false)) { this.buf.L = 0; if (Math.abs(o.x - this.x) < this.larg + o.larg + 46 && o.y > -30) { this.ataca('pega'); return true; } }
    // esquiva
    if (e.G && !presoNoChao && (this.apertou('G', false) || this.estado === 'defende') && ((e.d && !this.ant.d) || (e.e && !this.ant.e))) { this.buf.G = 0; this.dirCorre = e.d ? 1 : -1; this.muda('esquiva'); l.ev('esquiva', { f: this }); return true; }
    if (this.apertou('F')) { this.ataca(e.b ? 'FB' : 'F'); return true; }
    if (this.apertou('L')) { this.ataca(e.b ? 'LB' : 'L1'); return true; }
    if (!presoNoChao) {
      if (this.buf.e2 > 0 || this.buf.d2 > 0) { this.dirCorre = this.buf.d2 > 0 ? 1 : -1; this.buf.e2 = this.buf.d2 = 0; this.muda('corre'); l.ev('dash', { f: this, s: this.dirCorre }); return true; }
      if (e.c && this.apertou('c')) { this.pula(); return true; }
    }
    if (correndo) return false;
    if (e.U && this.furia < 100 && this.energia < 100 && !this.st.silencio) { if (this.estado !== 'carrega') { this.muda('carrega'); this.buf.U = 0; } return true; }
    if (e.G || (this.tras() && l.ameaca(this))) { if (this.estado !== 'defende') this.muda('defende'); this.defende = true; this.vx *= .5; return true; }
    if (e.b) { if (this.estado !== 'agacha') this.muda('agacha'); return true; }
    const a = (e.d ? 1 : 0) - (e.e ? 1 : 0);
    if (a && !presoNoChao) { if (this.estado !== 'anda') this.muda('anda'); this.vx = a * (a === this.dir ? 5.6 : 4.6) * this.vel; this.recuando = a !== this.dir; }
    else if (this.estado !== 'parado') { this.muda('parado'); }
    return false;
  }
  pula() {
    const e = this.ent, a = (e.d ? 1 : 0) - (e.e ? 1 : 0); this.vy = -20; this.y = -1; this.vx = (a * 6.8) * this.vel; this.pulos = 1; this.arAt = 0; this.muda('pulo'); this.cy = 1.12; this.cx = .9; this.l.ev('pulo', { f: this });
  }
  tentaEspecial() {
    const l = this.l, s = this.def;
    if (l.fase !== 'luta' || l.cinema) return false;
    if (this.furia >= 100 && this.apertou('U')) { l.supremo(this); return true; }
    if (this.st.silencio) { for (const k of ['S1', 'S2', 'S3']) if (this.apertou(k)) l.ev('negado', { f: this, silencio: 1 }); return false; }
    for (let i = 0; i < 3; i++) if (this.apertou('S' + (i + 1))) {
      const g = s.esp[i]; if (this.energia < g.c && !l.treino) { l.ev('negado', { f: this }); return false; }
      if (this.y < 0 && !NO_AR[g.k]) return false;
      this.energia = Math.max(0, this.energia - (l.treino ? 0 : g.c)); this.especial(g, i); return true;
    }
    return false;
  }
  ataca(k) {
    const l = this.l; if (this.estado !== 'ataque' || k === 'L1') this.vira();
    if (k === 'pega') { this.golpe = { chave: 'pega', M: MOV.pega, I: 6, A: 5, R: 20, t: 0 }; this.estado = 'ataque'; this.te = 0; l.ev('vento', { f: this, forca: 1 }); return; }
    const g = this.golpes[k]; this.golpe = Object.assign({ t: 0, feito: 0, ar: k[0] === 'A' }, g); this.estado = 'ataque'; this.te = 0; this.acertou = 0;
    if (this.golpe.ar) this.arAt++; else { this.vx = 0; const d = Math.abs(this.outro.x - this.x); if (k !== 'LB' && d > 110 && d < 330) { const base = k === 'F' ? 50 : 28, falta = d - g.cx.x1 - this.outro.larg + 16; this.empurra = this.dir * lim(falta / (1 - Math.pow(.82, g.I)), base, base + g.passo * 1.3) * .18; } }
  }
  e_ataque() {
    const g = this.golpe, l = this.l, o = this.outro, t = ++g.t; if (!g.ar) this.vx *= .7;
    if (g.chave === 'pega') return this.passoPega(g, t);
    if (t === Math.max(1, g.I - 3)) l.ev('vento', { f: this, forca: g.f, M: g.M });
    if (g.ar && t > 2) this.vx *= .97;
    if (t >= g.I && t < g.I + g.A && !g.feito) {
      const c = g.cx, x0 = this.x + this.dir * c.x0, x1 = this.x + this.dir * c.x1, y0 = this.y + c.y0, y1 = this.y + c.y1;
      const cx = { x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0, y1 };
      l.quebraCoisas(this, cx);
      if (l.toca(cx, o)) {
        g.feito = 1; const px = lim((Math.max(cx.x0, o.x - o.larg) + Math.min(cx.x1, o.x + o.larg)) / 2, -900, 900), py = lim((Math.max(y0, o.y - o.altura) + Math.min(y1, o.y)) / 2, o.y - o.altura, o.y - 10);
        const ar = o.y < -4 || o.estado === 'voa', h = { dn: g.dn, hs: g.hs, px: g.px, f: g.f, el: this.tem('forca') || this.tem('proximo') ? this.def.esp[0].el : 'impacto', x: px, y: py, comum: 1 };
        if (g.chave === 'FB') { h.ly = -20; h.px = 2.6; } else if (g.chave === 'F') { h.ly = ar ? -9 : -7.5; h.px = 14; } else if (g.chave === 'AF') { if (ar) { h.ly = 18; h.quica = 1; h.px = 7; } } else if (ar) { h.ly = g.ar ? -8.5 : -9; h.px = g.ar ? 2.4 : 4; }
        const r = l.acerta(this, o, h); this.acertou = r; if (r === 1 && g.ar) { this.vy = Math.min(this.vy, -5.5); this.vx *= .5; }
      }
    }
    // emendas
    if (this.acertou && t >= g.I) {
      if (this.tentaEspecial()) return;
      if (g.ar) { if (this.arAt < 3 && this.apertou('L')) return this.ataca('AL'); if (this.arAt < 4 && this.apertou('F')) return this.ataca('AF'); }
      else {
        if (g.chave === 'FB' && this.acertou === 1 && t > g.I + 2 && (this.ent.c || this.buf.c > 0)) { this.buf.c = 0; this.pula(); this.vy = -21.5; this.vx = this.dir * 3.2; return; }
        if (this.apertou('F')) { if (g.chave !== 'F' && g.chave !== 'FB') return this.ataca(this.ent.b ? 'FB' : 'F'); }
        else if (g.chave !== 'F' && g.chave !== 'FB' && this.apertou('L')) return this.ataca({ L1: 'L2', L2: 'L3', L3: 'F', LB: 'L2' }[g.chave]);
      }
    } else if (t >= g.I + g.A + 3 && !g.ar && { L1: 1, L2: 1, LB: 1 }[g.chave] && this.apertou('L')) return this.ataca({ L1: 'L2', L2: 'L3', LB: 'L2' }[g.chave]);
    if (t >= g.I + g.A + g.R) { if (this.y < 0) this.muda('pulo', 20); else { this.muda('parado'); this.comanda(); } }
  }
  passoPega(g, t) {
    const o = this.outro, l = this.l;
    if (!g.preso) {
      if (t >= g.I && t < g.I + g.A && Math.abs(o.x - this.x) < this.larg + o.larg + 52 && o.y > -30 && !o.inv && o.vida > 0 && !['voa', 'caido', 'levanta', 'agarrado'].includes(o.estado)) {
        if (o.estado === 'ataque' && o.golpe && o.golpe.chave === 'pega') { l.ev('bloqueio', { x: (this.x + o.x) / 2, y: -140, el: 'impacto' }); this.empurra = -this.dir * 12; o.empurra = this.dir * 12; this.muda('parado'); o.muda('parado'); return; }
        g.preso = t; o.muda('agarrado'); o.agarradoPor = this; o.dir = -this.dir; l.ev('agarrou', { f: this });
      } else if (t >= g.I + g.A + g.R) this.muda('parado');
      return;
    }
    const u = t - g.preso;
    if (u < 16) { o.x = this.x + this.dir * (this.larg + 34); o.y = -8 * suave(Math.min(1, u / 10)); }
    else if (u === 16) { this.golpe.joga = 1; }
    else if (u < 24) { const k = suave((u - 16) / 8), a = Math.PI * k; o.x = this.x + this.dir * Math.cos(a) * 80; o.y = -Math.sin(a) * 170 - 10; }
    else if (u === 24) { o.agarradoPor = null; const s = -this.dir; l.acerta(this, o, { dn: 92, hs: 30, px: 13, lx: s * 13, ly: -7, f: 3, el: 'impacto', x: o.x, y: o.y - 60, agarra: 1, dir: s }); }
    else if (u > 44) this.muda('parado');
  }

  especial(g, i) {
    const T = TIPOS[g.k], l = this.l; if (!(this.st.preso)) this.vira(); if (this.y >= 0) this.vx = 0;
    const M = GESTOS[g.g] || GESTOS.conjura, A = Math.round(T.A(g)), I = g.ini || T.I, R = g.volta === 1 ? T.R + 6 : T.R;
    this.estado = 'especial'; this.te = 0; this.golpe = { esp: 1, g, i, M, I, A, R, t: 0, T, d: {} }; this.acertou = 0; this.semPeso = 0;
    if (T.inicia) T.inicia(l, this, g, this.golpe.d); l.ev('especial', { f: this, g, i });
  }
  e_especial() {
    const G = this.golpe, g = G.g, l = this.l, t = ++G.t, u = t - G.I;
    if (this.y >= 0 && !G.d.move) this.vx *= .6;
    const r = G.T.passo(l, this, g, u, G.d, G);
    if (this.golpe !== G) return;
    if (r === 'espera') { G.t--; return; }
    // supremo pode emendar em especial que acertou
    if (this.acertou === 1 && this.furia >= 100 && this.buf.U > 0 && !l.cinema && l.fase === 'luta') { this.buf.U = 0; this.semPeso = 0; if (this.y < 0) this.y = 0; l.supremo(this); return; }
    if (r === 'fim' || (r !== 'segue' && t >= G.I + G.A + G.R)) { this.semPeso = 0; this.arm = 0; this.contra = null; if (this.y < 0) { this.muda('pulo', 20); this.arAt = 9; this.pulos = 3; } else { this.vira(); this.muda('parado'); } }
  }
}

// ==================== coisas soltas na arena ====================
class Projetil {
  constructor(l, f, g, o) {
    Object.assign(this, { l, f, g, x: 0, y: 0, vx: 0, vy: 0, r: g.r || 18, forma: g.forma, el: g.el, dn: g.dn, vida: g.dura || 130, fura: g.fura || 0, t: 0, cd: 0, ang: 0, esc: 1, n: 0, semente: l.rnd() }, o);
    this.r0 = this.r; this.x0 = this.x; this.quicas = this.g.quica || 0; this.sentido = Math.sign(this.vx) || f.dir;
  }
  passo() {
    const g = this.g, l = this.l, o = this.f.outro; this.t++; if (this.cd > 0) this.cd--;
    if (this.preso) { // grudado no alvo até explodir
      this.x = o.x + this.dx; this.y = o.y + this.dy; if (--this.preso <= 0) { l.explosao(this.f, this.x, this.y, g.explode || 80, this.dn * .65, this.el, {}); return false; } return true;
    }
    if (g.teleg && this.t > 8 && this.t < 100) { const a = Math.atan2(o.y - o.altura * .5 - this.y, o.x - this.x), v = Math.hypot(this.vx, this.vy), b = Math.atan2(this.vy, this.vx); let d = ((a - b + Math.PI * 3) % TAU) - Math.PI; const n = b + lim(d, -g.teleg, g.teleg); this.vx = Math.cos(n) * v; this.vy = Math.sin(n) * v; }
    if (g.doido) { this.vy += Math.sin(this.t * .5 + this.semente * 9) * 1.6; if (this.y > -14) { this.y = -14; this.vy = -Math.abs(this.vy) * .5; } }
    if (g.arco) this.vy += g.arco;
    if (g.flutua) this.vy += Math.sin(this.t * .1 + this.semente * 7) * .06;
    if (g.cresce) { this.esc = Math.min(g.cresce, 1 + this.t * .022); this.r = this.r0 * this.esc; }
    if (g.pulsa) { this.esc = 1.15 + Math.sin(this.t * .16) * .5; this.r = this.r0 * this.esc; }
    if (g.volta && g.volta !== 1) { if (this.t > g.volta * .55) { const alvo = this.f, a = Math.atan2(alvo.y - alvo.peito - this.y, alvo.x - this.x), k = Math.min(1, (this.t - g.volta * .55) / 16), v = g.v * 1.15; this.vx = mist(this.vx, Math.cos(a) * v, k * .3); this.vy = mist(this.vy, g.chao ? 0 : Math.sin(a) * v, k * .3); if (this.t > g.volta && Math.abs(alvo.x - this.x) < 46) return false; if (!this.virou && this.t > g.volta * .6) { this.virou = 1; this.cd = 0; this.fura = Math.max(this.fura, 1); } } }
    this.x += this.vx; this.y += this.vy; this.ang += this.vx * .02;
    // chão, paredes e teto
    const pe = -this.r * .8;
    if (this.y > pe && !g.chao) {
      if (this.quicas > 0 && this.vy > 0) { this.quicas--; this.y = pe; this.vy = -Math.abs(this.vy) * (g.cresceQuique ? .98 : .78); if (g.cresceQuique) { this.r = Math.min(60, this.r * g.cresceQuique); this.esc = this.r / this.r0; this.dn *= 1.1; this.vx *= 1.06; } l.ev('quique', { x: this.x, y: 0, el: this.el, forma: this.forma }); }
      else if (g.arco || g.doido || this.vy > 1) { if (g.explode) { l.explosao(this.f, this.x, -10, g.explode, this.dn, this.el, { ly: -9, grupo: this.grupo }); return false; } if (g.arco) { l.ev('some', { x: this.x, y: -6, el: this.el }); return false; } this.y = pe; this.vy = 0; }
    }
    if (g.chao) this.y = -this.r;
    if (Math.abs(this.x) > MEIA_ARENA + 20) { if (g.bate && !this.bateu) { this.bateu = 1; this.vx *= -1; this.cd = 0; this.fura = Math.max(this.fura, 1); l.ev('quique', { x: this.x, y: this.y, el: this.el }); } else if (g.quica && g.cresceQuique) { this.vx *= -1; this.x += this.vx; l.ev('quique', { x: this.x, y: this.y, el: this.el }); } else if (Math.abs(this.x) > MEIA_ARENA + 160) return false; }
    if (this.y < -900) return false;
    // choque com projétil do rival
    for (const p of l.projeteis) if (p.f !== this.f && !p.morto && !p.preso && !this.alt && !p.alt && Math.hypot(p.x - this.x, p.y - this.y) < p.r + this.r) { l.ev('choque', { x: (p.x + this.x) / 2, y: (p.y + this.y) / 2, el: this.el, el2: p.el }); if (p.fura > this.fura) return false; p.morto = p.fura <= this.fura; if (this.fura <= 0 || p.fura === this.fura) { this.morto = 1; return false; } this.fura--; }
    if (l.barra(this)) return false;
    // alvo
    if (this.cd <= 0 && this.toca(o)) {
      if (o.inv > 0 || o.estado === 'caido' || o.estado === 'levanta') return --this.vida > 0;
      if ((o.contra && o.contra.reflete) || o.refletindo) { l.reflete(this, o); return true; }
      if (g.gruda) { const r = l.acerta(this.f, o, { dn: this.dn * .35, hs: 16, px: 3, f: 1, el: this.el, x: this.x, y: this.y, esp: 1 }); if (r === 1) { this.preso = g.gruda; this.dx = (this.x - o.x) * .6; this.dy = this.y - o.y; return true; } l.explosao(this.f, this.x, this.y, g.explode, this.dn * .5, this.el, {}); return false; }
      if (g.explode) { l.explosao(this.f, this.x, this.y, g.explode, this.dn, this.el, { ly: this.g.lanca ? -this.g.lanca : -8, direto: 1, grupo: this.grupo }); return false; }
      const alto = this.alt || g.lanca, h = { dn: this.dn, hs: 24, px: g.empurra || (alto ? 6 : 7), f: this.dn > 60 ? 2 : 1, el: this.el, x: lim(this.x, o.x - o.larg, o.x + o.larg), y: this.alt ? o.y - o.altura * .5 : this.y, st: g.st, std: g.std, esp: 1, dir: Math.sign(this.vx) || this.f.dir, proj: 1 };
      if (g.lanca) h.ly = -g.lanca; else if (this.dn > 82) h.ly = -7;
      if (this.puxaJunto) h.px = Math.abs(this.vx) * .95;
      const r = l.acerta(this.f, o, h);
      if (g.moeda && r) { if (l.rnd() < .5) l.explosao(this.f, this.x, this.y, 110, this.dn * .7, this.el, { ly: -11 }); else { this.f.energia = Math.min(100, this.f.energia + 38); l.ev('cura', { f: this.f, energia: 1 }); } }
      if (r === 3) return true;
      if (this.fura-- <= 0) return false; this.cd = this.alt ? 9 : 14;
    }
    return --this.vida > 0;
  }
  toca(o) {
    if (this.alt) return Math.abs(o.x - this.x) < o.larg + (this.larg || 40) && o.y > -this.alt;
    const nx = lim(this.x, o.x - o.larg * .8, o.x + o.larg * .8), ny = lim(this.y, o.y - o.altura, o.y);
    return Math.hypot(this.x - nx, this.y - ny) < this.r;
  }
}

// Área que machuca: círculo (raio) ou coluna (larg, alt)
class Zona {
  constructor(l, f, o) {
    Object.assign(this, { l, f, x: 0, y: 0, raio: 80, dur: 12, espera: 0, hits: 1, dn: 80, el: 'impacto', t: 0, cd: 0, dados: {}, semente: l.rnd() }, o);
    this.int = this.int || Math.max(5, Math.floor(this.dur / Math.max(1, this.hits))); this.resta = this.hits;
  }
  get ativa() { return this.t >= this.espera && this.t < this.espera + this.dur; }
  passo() {
    const l = this.l, o = this.f.outro; this.t++; if (this.cd > 0) this.cd--;
    if (this.segue) { this.x = this.f.x + (this.off || 0) * this.f.dir; this.y = this.f.y; }
    if (this.t === this.espera + 1) l.ev('zona', { z: this });
    if (this.acende && !this.aceso) for (const z of l.zonas) if (z !== this && ELEM_QUENTE[z.el] && z.ativa && Math.abs(z.x - this.x) < this.raio + (z.raio || 60)) this.acendeu();
    if (this.ativa) {
      if (this.fn) this.fn(l, this, o);
      const g = this.grupo, livre = g ? !(g.cd > l.t) && g.n > 0 : this.cd <= 0 && this.resta > 0;
      if (livre && this.dn > 0 && this.toca(o) && !o.inv && o.estado !== 'caido' && o.estado !== 'levanta' && !o.agarradoPor) {
        const ultimo = g ? g.n === 1 : this.resta === 1;
        const h = { dn: this.dn, hs: this.hs || 22, px: this.empurra || 4, f: this.f3 || (this.dn > 70 ? 3 : this.dn > 34 ? 2 : 1), el: this.el, x: o.x, y: this.py || o.y - o.altura * .5, st: this.st, std: this.std, esp: 1, dir: this.dir || Math.sign(o.x - this.x) || this.f.dir, sem: this.sem, leve: this.hits > 2 };
        if (this.lanca && (ultimo || this.sempre)) h.ly = -this.lanca; else if (o.y < 0 && this.hits > 1) h.ly = -3;
        const r = l.acerta(this.f, o, h);
        if (r) { if (g) { g.n--; g.cd = l.t + (g.int || 8); } else { this.resta--; this.cd = this.int; } if (r === 1 && this.cura) { this.f.vida = Math.min(this.f.vidaMax, this.f.vida + this.dn * this.cura); l.ev('cura', { f: this.f }); } if (this.aoAcertar) this.aoAcertar(l, this, o, r); if (this.umaVez && r) this.t = Math.max(this.t, this.espera + this.dur - 26); }
      }
      if (this.lento && this.toca(o) && !o.inv) o.st.lento = Math.max(o.st.lento || 0, 12);
      if (this.absorve) for (const p of l.projeteis) if (p.f !== this.f && Math.hypot(p.x - this.x, p.y - this.y + this.f.alt * .4) < this.raio) { p.morto = 1; l.ev('absorve', { x: p.x, y: p.y, el: this.el }); this.f.energia = Math.min(100, this.f.energia + 6); }
    }
    return this.t < this.espera + this.dur + (this.sobra || 14);
  }
  acendeu() { this.aceso = 1; this.t = this.espera; this.dur = 90; this.hits = this.resta = 6; this.int = 13; this.dn = this.dnFogo || 20; this.st = 'queima'; this.std = 60; this.lento = 0; this.l.ev('explode', { x: this.x, y: 0, r: this.raio, el: 'fogo' }); }
  toca(o) {
    if (this.sempreToca) return true;
    if (this.alt) return Math.abs(o.x - this.x) < o.larg * .8 + (this.larg || 36) && o.y > -this.alt;
    if (this.rente) return Math.abs(o.x - this.x) < this.raio + o.larg * .4 && o.y > -34;
    const cy = this.y + (this.oy || 0), nx = lim(this.x, o.x - o.larg, o.x + o.larg), ny = lim(cy, o.y - o.altura, o.y);
    return Math.hypot(this.x - nx, cy - ny) < this.raio;
  }
}

// Ajudantes: torre, bicho que corre, isca, muro, eco
class Invocado {
  constructor(l, f, g, o) { Object.assign(this, { l, f, g, x: f.x, y: 0, vx: 0, dir: f.dir, t: 0, dur: g.dur || 120, forma: g.forma, el: g.el, acao: g.acao, dn: g.dn, pv: 2, bote: 0, semente: l.rnd(), larg: 34, alt: 90 }, o); }
  passo() {
    const l = this.l, f = this.f, o = f.outro, g = this.g; this.t++; if (this.bote > 0) this.bote--;
    if (this.t > this.dur || this.pv <= 0) { if (this.acao === 'rola' && g.explode) l.explosao(f, this.x, -30, g.explode, this.dn, this.el, { ly: -11 }); else l.ev('some', { x: this.x, y: -50, el: this.el }); return false; }
    const d = o.x - this.x;
    switch (this.acao) {
      case 'torre':
        this.dir = d > 0 ? 1 : -1;
        if (this.t > 24 && (this.t - 24) % g.cad === 0) {
          const n = Math.floor((g.dur - 24) / g.cad), dn = g.dn / n * 1.9;
          if (g.morde) { if (Math.abs(d) < 165 && o.y > -190) { this.bote = 16; l.acerta(f, o, { dn, hs: 20, px: 3, f: 2, el: this.el, x: o.x, y: o.y - 90, esp: 1, dir: this.dir }); } }
          else { this.bote = 10; const a = Math.atan2(o.y - o.altura * .5 + 110, d), v = 8.5; l.projeteis.push(new Projetil(l, f, { forma: 'centelha', el: g.el, r: 14, dn, dura: 110, teleg: .02 }, { x: this.x + this.dir * 20, y: -112, vx: Math.cos(a) * v, vy: Math.sin(a) * v })); l.ev('tiro', { x: this.x, y: -110, el: this.el, f }); }
        } break;
      case 'corre': case 'rola': {
        this.x += this.vx; if (this.salta) { this.y += this.vy; this.vy += .6; if (this.y >= 0) { this.y = 0; this.vy = -5; } }
        if (Math.abs(this.x) > MEIA_ARENA + 60) return false;
        if (Math.abs(d) < this.larg + o.larg && o.y > -this.alt && !o.inv && o.estado !== 'caido' && o.estado !== 'levanta') {
          if (g.explode) { l.explosao(f, this.x, -40, g.explode, this.dn, this.el, { ly: -10, direto: 1 }); return false; }
          const r = l.acerta(f, o, { dn: this.dn, hs: 26, px: 9, ly: this.dn > 50 ? -9 : 0, f: 2, el: this.el, x: this.x, y: o.y - o.altura * .45, st: g.st, std: g.std, esp: 1, dir: this.dir }); if (r) { if (this.passa) { this.dn = 0; this.g = Object.assign({}, g); if (this.dn === 0) this.acao = 'vai'; } else { l.ev('some', { x: this.x, y: -50, el: this.el }); return false; } }
        } break;
      }
      case 'vai': this.x += this.vx; if (Math.abs(this.x) > MEIA_ARENA + 90) return false; break;
      case 'isca':
        if (!this.fechou) { this.x += Math.sign(d) * Math.min(3.4, Math.abs(d) * .05); if ((this.t > 40 && Math.abs(d) < 70 && o.y > -160) || this.t > 96) { this.fechou = this.t; l.ev('zona', { z: this }); } }
        else { const u = this.t - this.fechou; if (u === 14) { if (Math.abs(d) < 125 && o.y > -230) l.acerta(f, o, { dn: this.dn, hs: 34, px: 3, ly: -13, f: 3, el: this.el, x: o.x, y: o.y - 100, esp: 1 }); l.ev('mordida', { x: this.x, el: this.el }); } if (u > 34) return false; } break;
      case 'muro': {
        if (this.t < 8) break; const m = this.larg + o.larg * .7, lado = Math.sign(o.x - this.x) || this.dir;
        if (Math.abs(d) < m && o.y > -this.alt) { if (!this.tocou && o.livre === false && Math.abs(o.vx) > 6) this.pv--; o.x = this.x + lado * m; if (!this.tocou) { this.tocou = 1; l.acerta(f, o, { dn: this.dn, hs: 24, px: 9, f: 2, el: this.el, x: this.x, y: -110, esp: 1, dir: lado }); } }
        break;
      }
      case 'eco': {
        const u = this.t; if (u >= this.espera && u < this.espera + 14) { this.x += this.dir * g.v; if (!this.fez && Math.abs(o.x - this.x) < o.larg + 80 && o.y > -170) { this.fez = 1; l.acerta(f, o, { dn: this.dn, hs: 28, px: 9, ly: -10, f: 2, el: this.el, x: o.x, y: o.y - o.altura * .55, esp: 1, dir: this.dir }); } } if (u > this.espera + 26) return false; break;
      }
    }
    return true;
  }
}

// ==================== a luta ====================
class Luta {
  // op: {a, b (definições), vitorias, tempo, semente, treino, vidas, ...}
  constructor(op) {
    this.op = op; this.rnd = semente(op.semente || 1); this.t = 0; this.eventos = []; this.projeteis = []; this.zonas = []; this.invocados = []; this.agenda = [];
    this.treino = !!op.treino; this.vitorias = [0, 0]; this.meta = op.vitorias || 2; this.round = 1; this.parada = 0; this.lento = 0; this.cinema = null; this.tempoMax = op.tempo === 0 ? Infinity : (op.tempo || 99) * 60;
    this.f = [new Lutador(this, op.a, 0, op.opA), new Lutador(this, op.b, 1, Object.assign({ trocado: op.a.id === op.b.id }, op.opB))];
    this.f[0].outro = this.f[1]; this.f[1].outro = this.f[0];
    this.comeca(true);
  }
  ev(n, d) { if (this.eventos.length < 400) this.eventos.push({ n, d }); }
  em(q, fn) { this.agenda.push({ t: this.t + q, fn }); }
  comeca(primeiro, vidas) {
    this.fase = 'entrada'; this.tf = 0; this.tempo = this.tempoMax; this.projeteis.length = this.zonas.length = this.invocados.length = this.agenda.length = 0; this.cinema = null; this.parada = 0; this.lento = 0;
    if (!primeiro) for (const f of this.f) { f.nasce(); f.vida = f.vidaVista = vidas ? vidas[f.lado] : f.vidaMax; f.energia = Math.max(50, f.energia); f.guarda = 100; f.furia = Math.min(f.furia, 100); }
    for (const f of this.f) f.muda('entrada'); this.primeiro = primeiro; this.ev('entrada', { primeiro });
  }
  // Troca de lutador (equipe e sobrevivência)
  troca(lado, def, op = {}) {
    const v = this.f[lado], n = new Lutador(this, def, lado, Object.assign({ trocado: def.id === this.f[1 - lado].def.id }, op)); this.f[lado] = n; n.outro = this.f[1 - lado]; n.outro.outro = n; n.combo = 0; v.outro = null; return n;
  }
  passo(e1, e2) {
    this.eventos.length = 0;
    if (this.parada > 0) { this.parada--; this.f[0].leEntrada(e1 || VAZIO); this.f[1].leEntrada(e2 || VAZIO); return; }
    this.t++; this.tf++;
    this.f[0].leEntrada(e1 || VAZIO); this.f[1].leEntrada(e2 || VAZIO);
    switch (this.fase) {
      case 'entrada': if (this.tf >= (this.primeiro ? 130 : 40)) { this.fase = 'pronto'; this.tf = 0; for (const f of this.f) if (f.estado === 'entrada') f.muda('parado'); this.ev('round', { n: this.round }); } break;
      case 'pronto': if (this.tf >= 66) { this.fase = 'luta'; this.tf = 0; this.ev('lutem', {}); } break;
      case 'luta': if (!this.cinema && !this.treino && this.tempo !== Infinity) { this.tempo--; if (this.tempo <= 600 && this.tempo % 60 === 0 && this.tempo > 0) this.ev('contagem', { s: this.tempo / 60 }); if (this.tempo <= 0) this.acabaTempo(); } break;
      case 'ko': if (this.tf >= 110) this.fechaRound(); break;
      case 'vitoria': if (this.tf >= 170) this.proximo(); break;
    }
    if (this.cinema) { this.passoCinema(); if (this.cinema && this.cinema.fase === 'corte') return; }
    for (let i = this.agenda.length - 1; i >= 0; i--) if (this.agenda[i] && this.agenda[i].t <= this.t) { const a = this.agenda.splice(i, 1)[0]; a.fn(); }
    for (const f of this.f) f.passo();
    this.separa();

    this.vivos('projeteis'); this.vivos('zonas'); this.vivos('invocados');
  }
  vivos(k) { const L = this[k], n = []; for (let i = 0; i < L.length; i++) if (!L[i].morto && L[i].passo() !== false && !L[i].morto) n.push(L[i]); for (let i = 0; i < n.length; i++) L[i] = n[i]; L.length = n.length; }
  separa() {
    const [a, b] = this.f, m = (a.larg + b.larg) * .82, fora = f => f.estado === 'caido' || f.estado === 'agarrado' || f.estado === 'esquiva' || f.atravessa || f.agarradoPor || f.oculto;
    if (fora(a) || fora(b) || this.cinema) return;
    if (Math.abs(a.y - b.y) > 130) return; let d = b.x - a.x; if (Math.abs(d) < m) { const s = d === 0 ? (a.dir) : Math.sign(d), q = (m - Math.abs(d)) / 2; a.x -= s * q; b.x += s * q; const lm = MEIA_ARENA - 24; for (const f of this.f) if (Math.abs(f.x) > lm) { const dif = f.x - lim(f.x, -lm, lm); f.x -= dif; f.outro.x -= dif; } }
  }
  // o rival está atacando perto? (para "segurar para trás" defender)
  ameaca(f) {
    const o = f.outro; if (this.cinema && this.cinema.f === o) return true;
    if ((o.estado === 'ataque' || o.estado === 'especial') && Math.abs(o.x - f.x) < 420) return true;
    for (const p of this.projeteis) if (p.f === o && Math.abs(p.x - f.x) < 230 && Math.sign(p.vx) === Math.sign(f.x - p.x)) return true;
    for (const z of this.zonas) if (z.f === o && Math.abs(z.x - f.x) < (z.raio || 60) + 130) return true;
    for (const i of this.invocados) if (i.f === o && Math.abs(i.x - f.x) < 230) return true; return false;
  }
  toca(c, o) { return o.vida > -1 && c.x0 < o.x + o.larg && c.x1 > o.x - o.larg && c.y0 < o.y && c.y1 > o.y - o.altura; }
  quebraCoisas(f, c) { for (const i of this.invocados) if (i.f !== f && !i.levou && c.x0 < i.x + i.larg && c.x1 > i.x - i.larg && c.y1 > -i.alt) { i.pv--; i.levou = 1; this.em(14, () => { i.levou = 0; }); this.ev('acerto', { x: i.x, y: -70, el: 'impacto', f: 1, dano: 0, dir: f.dir }); } }
  barra(p) { for (const i of this.invocados) if (i.acao === 'muro' && i.f !== p.f && Math.abs(i.x - p.x) < i.larg + p.r * .5 && p.y > -i.alt - 20) { i.pv -= p.dn > 60 ? 2 : 1; this.ev('choque', { x: p.x, y: p.y, el: p.el, el2: i.el }); return true; } for (const z of this.zonas) if (z.barra && z.f !== p.f && Math.hypot(z.x - p.x, p.y + 100) < z.raio) { this.ev('absorve', { x: p.x, y: p.y, el: z.el }); return true; } return false; }
  reflete(p, o) { p.f = o; p.vx = -p.vx * 1.15; p.vy = -p.vy * .5; p.t = 0; p.cd = 0; p.vida = Math.max(p.vida, 90); p.virou = 0; p.g = Object.assign({}, p.g, { volta: 0, st: null }); this.ev('reflete', { x: p.x, y: p.y, el: p.el }); if (o.contra) { o.golpe.d.deu = 1; } }
  explosao(f, x, y, r, dn, el, h) { this.zonas.push(new Zona(this, f, Object.assign({ x, y, raio: r, dur: 5, hits: 1, dn, el, lanca: 9, forma: 'explosao', empurra: 8, sobra: 22, f3: 3 }, h && h.ly ? { lanca: -h.ly } : null, h && h.grupo ? { grupo: h.grupo } : null, h && h.st ? { st: h.st, std: h.std } : null))); this.ev('explode', { x, y, r, el }); }
  aplica(v, st, n) {
    if (!st || v.vida <= 0) return; if (v.imune[st] > 0) return; if (st === 'preso' && v.y < -4) return;
    v.st[st] = Math.max(v.st[st] || 0, n || 60); this.ev('status', { f: v, st });
    if (st === 'gelo' || st === 'atordoa' || st === 'encanto') { if (v.y < 0) { return; } v.muda(st); v.vx = 0; v.empurra = 0; }
  }
  tira(v, n, motivo) { if (v.vida <= 0 || this.fase !== 'luta') return; v.vida = Math.max(1, v.vida - n); if (this.treino) v.vida = Math.max(v.vida, 1); this.ev('gasta', { f: v, n, motivo }); }

  // Devolve: 0 passou, 1 acertou, 2 defendeu, 3 devolvido
  acerta(a, v, h) {
    if (v.vida <= 0 && this.fase !== 'ko') return 0; if (v.inv > 0 && !h.cinema) return 0;
    if ((v.estado === 'caido' || v.estado === 'levanta') && !h.cinema) return 0;
    if (this.cinema && !h.cinema) return 0;
    const dir = h.dir || Math.sign(v.x - a.x) || a.dir, el = h.el || 'impacto';
    if (v.contra && !h.agarra && !h.cinema) { this.disparaContra(v, a, h); return 3; }
    let dn = h.dn * a.forca / v.defesa;
    const px = a.tem('proximo'); if (px && h.dn > 0 && !h.cinema) { dn *= px.e.proximo; a.buffs.splice(a.buffs.indexOf(px), 1); h.critico = 1; }
    const ap = a.tem('aposta'); if (ap && h.dn > 0 && !h.cinema) { const g = this.rnd() < .6; dn *= g ? 2 : .5; h.critico = g; a.buffs.splice(a.buffs.indexOf(ap), 1); this.ev('aposta', { f: a, ganhou: g }); }
    // defesa
    const defende = !h.agarra && !h.sem && !h.cinema && v.y >= 0 && (v.defende || v.estado === 'bloqueio' || (v.livre && (v.ent.G || v.tras()))) && !v.st.atordoa && !v.st.gelo;
    if (defende) {
      const chip = h.esp ? dn * .14 : 0; if (chip) this.tira(v, chip, 'defesa'); v.guarda -= dn * (h.esp ? .3 : .24) + (h.f || 1) * 1.6; v.guardaT = 50; v.dir = -dir;
      v.empurra = dir * (5 + (h.f || 1) * 2); if (Math.abs(v.x) > MEIA_ARENA - 90 && h.comum) a.empurra = -dir * 8; v.furia = Math.min(100, v.furia + 1.6); a.energia = Math.min(100, a.energia + 1.5);
      if (v.guarda <= 0) { v.guarda = 0; v.muda('quebrado'); v.sofre = 74; this.parada = 14; this.ev('quebra', { f: v, x: v.x, y: v.y - v.alt * .6 }); return 1; }
      v.estado = 'bloqueio'; v.te = 0; v.sofre = 10 + (h.f || 1) * 3; v.golpe = null; this.parada = Math.max(this.parada, h.leve ? 1 : 3 + (h.f || 1)); this.ev('bloqueio', { x: h.x, y: h.y, el, f: v, forca: h.f || 1 }); return 2;
    }
    // combo e proporção
    const emCombo = v.sofre > 0 || ['dano', 'voa', 'quebrado', 'agarrado', 'gelo', 'atordoa', 'encanto'].includes(v.estado); if (!emCombo) { a.combo = 0; a.comboDano = 0; }
    a.combo++; const esc = h.cinema ? 1 : Math.max(.32, Math.pow(.91, Math.max(0, a.combo - 2))); dn *= esc; if (v.estado === 'gelo') { delete v.st.gelo; v.imune.gelo = 150; } if (v.estado === 'atordoa') { delete v.st.atordoa; v.imune.atordoa = 120; } if (v.estado === 'encanto') { delete v.st.encanto; v.imune.encanto = 150; }
    const es = v.tem('escudo'); if (es && !h.cinema) { const q = Math.min(es.escudo, dn); es.escudo -= q; dn -= q; this.ev('escudo', { f: v, x: h.x, y: h.y }); }
    const esp = v.tem('espinho'); if (esp && h.comum && dn > 0) this.tira(a, dn * esp.e.espinho, 'espinho');
    if (dn > 0) { v.vida -= dn; a.comboDano += dn; }
    a.furia = Math.min(100, a.furia + (h.cinema ? 0 : dn * .058)); v.furia = Math.min(100, v.furia + dn * .075); if (!h.cinema) a.energia = Math.min(100, a.energia + (h.comum ? 4.2 : 1));
    if (this.treino && v.vida < v.vidaMax * .15 && !h.cinema) { v.vida = v.vidaMax; } else if (this.treino && v.vida < 1) v.vida = v.vidaMax;
    const morreu = v.vida <= 0; if (morreu) v.vida = 0;
    if (h.st && !morreu) this.aplica(v, h.st, h.std);
    const pesado = h.f || 1; this.parada = Math.max(this.parada, h.parada != null ? h.parada : h.leve ? 2 : h.proj ? 3 + pesado : [0, 4, 7, 10][pesado]);
    this.ev('acerto', { x: h.x, y: h.y, el, f: pesado, dano: dn, dir, critico: h.critico, a, v, esp: h.esp, morreu, cinema: h.cinema });
    if (a.combo > 1) this.ev('combo', { a, n: a.combo, dano: a.comboDano });
    if (morreu) { v.sofre = 60; v.muda('voa'); v.vx = (h.lx || dir * 9); v.vy = -12; v.y = Math.min(v.y, -2); v.semPeso = 0; v.agarradoPor = null; this.nocaute(v, a); return 1; }
    if (h.cinema) return 1;
    if ((v.arm > 0 || v.tem('firme')) && !h.agarra && pesado < 4 && v.estado !== 'voa') { v.piscar = 6; return 1; }
    if (['gelo', 'atordoa', 'encanto'].includes(v.estado)) return 1;
    v.jug += pesado; const ar = v.y < -3 || v.estado === 'voa', hs = Math.round((h.hs || 20) * Math.max(.5, 1 - a.combo * .035));
    v.semPeso = 0; v.agarradoPor = null; v.golpe = null; v.contra = null; v.dir = -dir; v.sofre = hs; v.arm = 0; v.cx = 1.12; v.cy = .92; v.ultDano = pesado; v.alto = h.y < v.y - v.altura * .55;
    if (h.ly || ar) {
      v.muda('voa'); v.sofre = hs; v.vx = h.lx != null ? h.lx : dir * (h.px || 4); v.vy = h.ly || -7; if (v.y > -2 && v.vy > 0) { v.vy = -6; } if (v.y >= 0) v.y = -1; v.bateu = v.quicou = 0; v.quicaChao = h.quica || 0;
      if (v.jug > 15) { v.inv = 60; v.jug = 0; }
    } else { v.muda('dano'); v.sofre = hs; v.empurra = dir * (h.px || 5) * 1.15; v.vx = 0; if (Math.abs(v.x) > MEIA_ARENA - 80 && h.comum) a.empurra = -dir * (h.px || 5); }
    return 1;
  }
  disparaContra(v, a, h) {
    const g = v.contra; v.contra = null; v.inv = 26; v.golpe.d.deu = 1; this.parada = 9; this.ev('contra', { f: v, a, el: g.el, x: h.x, y: h.y });
    if (h.proj && g.reflete) return; if (g.some) { let nx = a.x - a.dir * 110; if (Math.abs(nx) > MEIA_ARENA - 50) nx = a.x + a.dir * 120; v.x = nx; v.vira(); }
    this.em(5, () => { if (v.vida <= 0 || a.vida <= 0) return; if (g.estilhaca) this.zonas.push(new Zona(this, v, { x: v.x, y: 0, oy: -v.alt * .5, raio: 190, dur: 6, dn: g.dn, el: g.el, lanca: 11, empurra: 10, forma: 'estilhacos', f3: 3 })); else if (Math.abs(a.x - v.x) < 330) this.acerta(v, a, { dn: g.dn, hs: 34, px: 10, ly: -11, f: 3, el: g.el, x: a.x, y: a.y - a.altura * .55, esp: 1, sem: 1 }); });
  }
  fimCombo(a) { if (a.combo > 1) this.ev('fimCombo', { a, n: a.combo, dano: a.comboDano }); a.combo = 0; a.comboDano = 0; }

  // ---------- supremo ----------
  supremo(f) {
    const g = f.def.sup, o = f.outro; f.furia = 0; f.vira(); f.vx = f.vy = 0; f.muda('cinema'); f.inv = 9999; this.cinema = { f, o, g, t: 0, fase: 'corte', U: SUPREMOS[g.k], d: {}, x0: f.x, ox0: o.x };
    if (f.y < 0) { f.y = 0; } this.ev('supremo', { f, g }); f.agarradoPor = null; this.projeteis = this.projeteis.filter(p => p.f === f && 0);
  }
  passoCinema() {
    const c = this.cinema, f = c.f, o = c.o; c.t++;
    if (c.fase === 'corte') { if (c.t >= 74) { c.fase = 'vai'; c.t = 0; c.D = c.U.D(c.g); f.muda('cinema'); this.ev('supremoVai', { c }); } return; }
    if (c.fase === 'vai') {
      const T0 = c.U.T0 || 16; f.inv = 5;
      if (c.t === T0) {
        const esquivou = o.inv > 0 || o.oculto, defende = !esquivou && o.y >= 0 && (o.defende || o.estado === 'bloqueio' || (o.livre && (o.ent.G || o.tras()))) && o.estado !== 'quebrado';
        c.res = esquivou ? 'errou' : defende ? 'defendeu' : 'pegou'; c.k = defende ? .26 : 1;
        if (c.res === 'pegou') { o.agarradoPor = null; o.semPeso = 1; o.muda('cinema'); o.vx = o.vy = 0; o.golpe = null; o.contra = null; o.st = {}; this.invocados = this.invocados.filter(i => i.f !== o); }
        else if (c.res === 'defendeu') { o.muda('cinema'); o.vx = o.vy = 0; } this.ev('supremoRes', { c });
      }
      c.U.passo(this, c, f, o, c.t, c.t / c.D);
      if (this.cinema && c.t >= c.D) this.fimCinema();
    }
  }
  // Um dos golpes do supremo
  golpeCinema(c, parte, forte, y) {
    if (c.res === 'errou') return; const o = c.o, f = c.f; if (o.vida <= 0 && !forte) return;
    const dn = c.g.dn * parte * c.k, ultimo = forte === 2; this.parada = 0;
    const antes = o.vida; o.vida -= dn * f.forca / o.defesa * (f.combo > 3 ? .85 : 1); f.comboDano += antes - o.vida; f.combo++; o.furia = Math.min(100, o.furia + dn * .03);
    if (o.vida <= 0) { if (ultimo) o.vida = 0; else o.vida = 1; } if (this.treino && o.vida <= 1) o.vida = o.vidaMax;
    this.parada = ultimo ? 12 : 2; this.ev('acerto', { x: o.x + (this.rnd() - .5) * 40, y: y != null ? y : o.y - o.alt * (.35 + this.rnd() * .4), el: c.g.el, f: forte ? 3 : 2, dano: dn, dir: f.dir, a: f, v: o, esp: 1, cinema: 1, defendido: c.res === 'defendeu', morreu: o.vida <= 0 && ultimo }); this.ev('combo', { a: f, n: f.combo, dano: f.comboDano });
    if (ultimo) c.fim = 1;
  }
  fimCinema() {
    const c = this.cinema, f = c.f, o = c.o; if (!c) return; this.cinema = null; f.inv = 20; f.semPeso = 0; f.oculto = 0; f.muda(f.y < 0 ? 'pulo' : 'parado'); f.vira(); o.semPeso = 0; o.oculto = 0;
    this.ev('supremoFim', { c });
    if (c.res === 'errou') { if (o.estado === 'cinema') o.muda('parado'); return; }
    if (o.vida <= 0) { o.vida = 0; o.muda('voa'); o.sofre = 60; o.vx = f.dir * 10; o.vy = -14; o.y = Math.min(o.y, -2); this.nocaute(o, f, true); return; }
    if (c.res === 'defendeu') { o.muda('parado'); o.empurra = f.dir * 12; o.guarda = Math.max(5, o.guarda - 45); f.combo = 0; }
    else { o.muda('voa'); o.sofre = 30; o.jug = 20; o.vx = f.dir * 9; o.vy = -11; o.y = Math.min(o.y, -2); o.inv = 2; o.dir = -f.dir; }
  }

  // ---------- fim de round ----------
  nocaute(v, a, sup) { if (this.fase !== 'luta') return; this.fase = 'ko'; this.tf = 0; this.parada = 16; this.lento = 1; this.vencedor = a.lado; this.ev('ko', { v, a, sup, perfeito: a.vida >= a.vidaMax }); }
  acabaTempo() { const [a, b] = this.f, pa = a.vida / a.vidaMax, pb = b.vida / b.vidaMax; this.fase = 'ko'; this.tf = 40; this.vencedor = pa === pb ? -1 : pa > pb ? 0 : 1; this.porTempo = 1; for (const f of this.f) if (f.livre || f.golpe) f.muda('parado'); this.ev('tempo', {}); }
  fechaRound() {
    this.lento = 0; const v = this.vencedor; if (v >= 0) { this.vitorias[v]++; const w = this.f[v], p = this.f[1 - v]; if (w.y >= 0) { w.muda('vitoria'); w.inv = 999; } if (this.porTempo) p.muda('derrota'); this.ev('vitoria', { f: w, perfeito: w.vida >= w.vidaMax }); } else { this.vitorias[0]++; this.vitorias[1]++; for (const f of this.f) f.muda('derrota'); this.ev('empate', {}); }
    this.fase = 'vitoria'; this.tf = 0; this.porTempo = 0; this.projeteis.length = this.zonas.length = this.invocados.length = 0;
  }
  proximo() {
    const [a, b] = this.vitorias; if (a >= this.meta || b >= this.meta) { if (a === b) { this.vitorias[0]--; this.vitorias[1]--; this.round++; this.comeca(false); return; } this.fase = 'fim'; this.ganhou = a > b ? 0 : 1; this.ev('fim', { ganhou: this.ganhou }); return; }
    // equipe e sobrevivência: quem joga decide quem entra; false encerra
    let vidas = null; if (this.op.entreRounds) { vidas = this.op.entreRounds(this); if (vidas === false) { this.fase = 'fim'; this.ganhou = this.vencedor < 0 ? 1 : this.vencedor; this.ev('fim', { ganhou: this.ganhou }); return; } }
    this.round++; this.comeca(false, vidas);
  }
}
const ELEM_QUENTE = { fogo: 1, fornalha: 1, polvora: 1, bomba: 1, fogos: 1, rubro: 1, tempero: 1, vapor: 1, aco: 1, faisca: 1, raio: 1, eletrico: 1 };
