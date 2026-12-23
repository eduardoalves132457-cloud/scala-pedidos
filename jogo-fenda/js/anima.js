'use strict';
// Ator: transforma o que o motor diz (estado, tempo, golpe) em pose, rastro de golpe e vultos.

const _alvo = {}, _mov = {};
const _polar = (p, o) => [Math.atan2(p[1] - o[1], p[0] - o[0]), Math.hypot(p[0] - o[0], p[1] - o[1])], _volta = a => a - TAU * Math.round(a / TAU);
class Ator {
  constructor(f) {
    this.f = f; const d = f.def, tr = f.trocado; this.b = new Boneco(tr ? trocaCores(d.ap) : d.ap, d.arma, tr ? trocaCores(d.corArma || []) : d.corArma, d.arma2);
    if (d.corArma2) this.b.corArma2 = tr ? trocaCores(d.corArma2) : d.corArma2;
    this.base = poseBase(d); this.P = misturaPose(this.base, this.base, 0, {}); this.de = misturaPose(this.base, this.base, 0, {}); this.S = {}; this.chave = ''; this.tt = 0; this.fase = 0; this.rastro = []; this.vultos = []; this.brilho = 0; this.corBrilho = '#ffffff'; this.sacode = 0; this.sx = 0; this.t = Math.floor(Math.random() * 90); this.E = elem(d.esp[0].el); this.dano = 0; this.gira = 0; this.alfa = 1;
    for (let i = 0; i < 24; i++) this.b.passo(this.P, f.x, f.y, f.dir, 0);
  }
  // pose que o estado pede
  alvo(l) {
    const f = this.f, B = this.base, t = f.te, s = f.estado; this.dur = 5; this.estica = 0; this.g = 0; this.v = 1; this.M = null;
    const anda = (alvo, passo, alt, fase, volta) => { const a = fase, m = Object.assign(_mov, alvo); m.p = [Math.cos(a) * passo + (alvo === B ? 0 : 0), -Math.max(0, Math.sin(a)) * alt, Math.sin(a) > 0 ? 24 * Math.sin(a) * volta : 0]; m.q = [-Math.cos(a) * passo, -Math.max(0, -Math.sin(a)) * alt, Math.sin(a) < 0 ? -24 * Math.sin(a) * volta : 0]; m.hy = alvo.hy + Math.abs(Math.cos(a)) * 4 - 2; return m; };
    switch (s) {
      case 'ataque': {
        const g = f.golpe; if (!g) return B; this.dur = 3; this.M = g.M;
        if (g.chave === 'pega') { if (!g.preso) return poseGolpe(B, MOV.pega, g.t, g.I, g.A, g.R, this.S); const u = g.t - g.preso; if (u < 14) return pose(B, MOV.pega.at); this.M = MOV.joga; return poseGolpe(B, MOV.joga, u - 14, 5, 12, 16, this.S); }
        if (g.M.estica) this.estica = g.t < g.I * .62 ? .12 : g.t < g.I + g.A ? g.M.estica : Math.max(.1, g.M.estica * (1 - (g.t - g.I - g.A) / 7)); return poseGolpe(B, g.M, g.t, g.I, g.A + (g.M.fim ? 1 : 2), g.R, this.S);
      }
      case 'especial': return this.especial(f.golpe, B);
      case 'cinema': return this.cinema(l, B);
      case 'anda': this.fase += f.vx * f.dir * .036 / Math.max(.75, this.b.K.coxa / 54); return anda(B, 32, 17, -this.fase + 0, 1);
      case 'corre': { if (f.dirCorre !== f.dir) { this.dur = 3; return pose(B, CORPO.recua); } this.fase += .42; const R = this._corre || (this._corre = pose(B, CORPO.corre)); return anda(R, 60, 46, -this.fase, 1.6); }
      case 'agacha': return this._ag || (this._ag = pose(B, CORPO.agacha));
      case 'pousa': return this._po || (this._po = pose(B, CORPO.pousa));
      case 'defende': case 'bloqueio': { const m = this._gu || (this._gu = pose(B, CORPO.guarda)); this.dur = 3; if (s === 'bloqueio' && f.sofre > 5) { const r = Object.assign(_mov, m); r.hx = m.hx - 6; r.t = m.t - 8; r.p = [m.p[0] - 6, 0, 0]; r.q = m.q; return r; } return m; }
      case 'pulo': {
        if (f.pulos === 2 && t < 20) { this.g = suave(t / 20) * 360; return this._topo || (this._topo = pose(B, CORPO.topo)); }
        const A = this._so || (this._so = pose(B, CORPO.sobe)), T = this._topo || (this._topo = pose(B, CORPO.topo)), D = this._de || (this._de = pose(B, CORPO.desce)), k = f.vy; return k < -4 ? misturaPose(A, T, lim((k + 20) / 16, 0, 1), this.S) : misturaPose(T, D, lim((k + 4) / 16, 0, 1), this.S);
      }
      case 'esquiva': this.dur = 3; return this._es || (this._es = pose(B, CORPO.esquiva));
      case 'dano': this.dur = 2; return f.ultDano > 2 ? this._df || (this._df = pose(B, CORPO.danoForte)) : f.alto ? this._da || (this._da = pose(B, CORPO.danoAlto)) : this._db || (this._db = pose(B, CORPO.danoBaixo));
      case 'voa': { this.dur = 4; const m = Object.assign(_mov, this._vo || (this._vo = pose(B, CORPO.voa))); m.g = f.vy < 0 ? -48 - Math.min(24, -f.vy) : -70 - Math.min(24, f.vy * 1.6); if (f.vida <= 0) m.g -= 6; return m; }
      case 'caido': this.dur = 5; return this._ca || (this._ca = pose(B, CORPO.deitado));
      case 'levanta': this.dur = 10; return this._le || (this._le = pose(B, CORPO.levanta));
      case 'quebrado': case 'atordoa': case 'derrota': { const m = Object.assign(_mov, this._to || (this._to = pose(B, CORPO.tonto))); this.dur = 6; m.t = 12 + Math.sin(this.t * .09) * 9; m.hx = Math.sin(this.t * .09 + .6) * 7; return m; }
      case 'encanto': { this.fase += .14; const m = this._to || (this._to = pose(B, CORPO.tonto)); return anda(m, 20, 12, -this.fase, 1); }
      case 'gelo': this.congela = 1; return this.P;
      case 'agarrado': return this._gr || (this._gr = pose(B, CORPO.agarrado));
      case 'carrega': { const m = Object.assign(_mov, this._cr || (this._cr = pose(B, CORPO.carrega))); m.hx = Math.sin(this.t * 1.7) * 1.4; return m; }
      case 'vitoria': this.dur = 14; return this._vi || (this._vi = pose(B, f.def.vitoria || VITORIAS[f.def.estilo]));
      case 'entrada': if (l.primeiro && l.tf < 62) { this.dur = 1; return this._vi || (this._vi = pose(B, f.def.vitoria || VITORIAS[f.def.estilo])); } this.dur = 14;
    }
    // parado: respira
    const m = Object.assign(_mov, B), r = this.t * (f.def.estilo === 'chute' ? .12 : .065), q = Math.sin(r); m.n = [B.n[0], B.n[1] + Math.sin(r + .8) * 2.4]; m.f = [B.f[0], B.f[1] + Math.sin(r + .5) * 2.4]; m.t = B.t + Math.sin(r + .4) * 1.3; m.hy = B.hy + q * 2; if (f.def.estilo === 'chute') m.hy -= Math.abs(Math.sin(r)) * 5; if (s === 'parado') this.dur = 9; return m;
  }
  especial(G, B) {
    if (!G) return B; const M = G.M, g = G.g, u = G.t - G.I; this.M = M; this.dur = 3;
    if (M.estica) this.estica = u < -3 ? .12 : u < G.A ? 1 : Math.max(.1, 1 - (u - G.A) / 7);
    if (M.giro) { if (u >= -2 && u < (g.dur || G.A) + 2) { const a = Math.cos(u * M.giro); this.v = Math.abs(a) < .22 ? .22 * (a < 0 ? -1 : 1) : a; this.gira = 1; if (g.k === 'mergulho' && this.f.y < -20) this.g = 180; } }
    if (g.k === 'mergulho' && !M.giro && u > 0 && !G.d.desce) { const T = this._topo || (this._topo = pose(B, CORPO.topo)); this.g = suave(Math.min(1, u / 16)) * 360; return T; }
    if (g.k === 'investida' && (g.forma === 'sinoRola' || g.forma === 'pedraRola') && u >= 0 && u < G.A && !G.d.para) this.dentro = 1; // vai dentro do sino ou da pedra
    if (g.k === 'recuo' && u > 6 && this.f.y < 0) return this._so || (this._so = pose(B, CORPO.sobe));
    if (g.k === 'teleporte' && u >= 0 && u < 15) return pose(B, M.ini); if (g.k === 'teleporte') return poseGolpe(B, M, u - 9, 6, 6, G.R, this.S);
    if (g.k === 'contra' && G.d.deu) { const X = GESTOS[this.f.def.arma && this.f.def.arma !== 'nenhuma' ? 'corte' : 'socoForte']; this.M = X; return poseGolpe(B, X, G.d.k || 0, 6, 8, 12, this.S); }
    if (g.k === 'gancho') { if (G.d.fase === 1 || G.d.fase === 3) { const X = GESTOS[g.joga ? 'ergue' : 'puxa']; return poseGolpe(B, X, (G.d.fase === 3 ? 12 : 0) + Math.min(12, G.t - G.I - (G.d.u || 0)), 5, 8, 10, this.S); } return poseGolpe(B, M, Math.min(G.t, G.I + 3), G.I, 6, G.R, this.S); }
    if (g.k === 'agarra' && G.d.pegou) { const k = u - G.d.pegou, m = Object.assign(_mov, pose(B, M.at)); if (k > 38) return poseGolpe(B, GESTOS.puxa, k - 30, 4, 10, 14, this.S); m.t += Math.sin(k * .9) * 3; return m; }
    if (g.k === 'voo') return u < 60 ? this._vv || (this._vv = pose(B, { hy: -100, t: 60, w: 4, k: -30, n: [40, 30], f: [44, 20], p: [-70, -46, 70], q: [-58, -40, 70], a: 60 })) : pose(B, CORPO.desce);
    if (g.k === 'balanco' && u >= 0 && u < 40) { this.g = mist(-46, 46, suave(lim(u / 38, 0, 1))); return this._ba || (this._ba = pose(B, { hy: -96, t: -8, n: [16, -72], f: [26, -66], p: [40, -30, -20], q: [56, -44, -30], a: 100, e: 1 })); }
    if (g.k === 'rajada') { const int = g.int || 5, i = Math.floor(Math.max(0, u) / int), E = ESTILOS[this.f.def.estilo], L = [E.L1, E.L2, E.L3, E.F]; if (u < 0) return poseGolpe(B, M, G.t, G.I, 4, 8, this.S); if (u < G.A) { const X = int > 9 || i === g.hits - 1 ? M : MOV[L[i % 3]]; this.M = X; if (X.estica) this.estica = X.estica; return poseGolpe(B, X, (u % int) + Math.max(1, 5 - int * .6), Math.min(4, int * .5), Math.max(2, int * .6), 5, this.S); } }
    return poseGolpe(B, M, G.t, G.I, Math.max(4, Math.min(G.A, 90)) + (M.fim ? 0 : 2), G.R, this.S);
  }
  cinema(l, B) {
    const f = this.f, c = l && l.cinema; this.dur = 4; if (!c) return B;
    if (c.f === f) { const q = f.cg; if (c.fase === 'corte' || !q) return pose(B, GESTOS.poder.ini); if (l.t !== this._ct) { q.t++; this._ct = l.t; } this.M = q.M; this.dur = 2; if (q.M.estica) this.estica = q.t < q.I * .6 ? .1 : q.t < q.I + q.A ? q.M.estica : .2; return poseGolpe(B, q.M, q.t, q.I, q.A, q.R, this.S); }
    if (c.fase === 'corte' || c.t < (c.U.T0 || 16)) return this.P; if (c.res === 'defendeu') return this._gu || (this._gu = pose(B, CORPO.guarda));
    if (f.y < -14) { const m = Object.assign(_mov, this._vo || (this._vo = pose(B, CORPO.voa))); m.g = -40 + Math.sin(c.t * .16) * 34; return m; } return this._df || (this._df = pose(B, CORPO.danoForte));
  }

  passo(l, fx) {
    const f = this.f; this.t++; this.congela = 0; this.gira = 0; this.dentro = 0;
    const ch = f.estado + (f.golpe ? f.golpe.chave || f.golpe.i : '') + (f.estado === 'ataque' && f.golpe && f.golpe.preso ? (f.golpe.t - f.golpe.preso < 14 ? 'p' : 'j') : '') + (f.estado === 'dano' ? f.te < 2 : '');
    if (ch !== this.chave) { this.chave = ch; this.tt = 0; misturaPose(this.P, this.P, 0, this.de); this.de.v = 1; if (!/voa|caido|levanta/.test(ch)) this.de.g = this.de.g < -200 || this.de.g > 200 ? 0 : this.de.g; }
    const A = this.alvo(l); if (!this.congela) { this.tt++; const k = this.tt >= this.dur ? 1 : suave(this.tt / this.dur); misturaPose(this.de, A, k, this.P); if (this.g) this.P.g = this.g; if (this.v !== 1) this.P.v = this.v; }
    this.b.estica += (this.estica - this.b.estica) * (this.estica ? .7 : .4); this.b.garra = f.estado === 'ataque' || f.estado === 'especial' ? .62 : .32;
    this.b.passo(this.P, f.x, f.y, f.dir, f.vento || 0);
    if (this.brilho > 0) this.brilho *= .84; if (this.dano > 0) this.dano--;
    // rastro do membro ou da arma que bate
    const G = f.golpe, M = this.M; let marca = null;
    if (M && M.bate && f.oculto <= 0) {
      const t = f.estado === 'cinema' ? f.cg.t - f.cg.I : G ? G.t - G.I : -9, aberto = this.gira || (t >= -3 && t <= (G && !G.esp ? G.A : 5) + 1) || (G && G.g && G.g.k === 'rajada' && t > -2 && t < G.A);
      if (aberto) marca = M.bate === 'a' ? this.b.pontasArma('N') : M.bate === 'a2' ? this.b.pontasArma('F') : (() => { const q = { n: ['EN', 'MN'], f: ['EF', 'MF'], p: ['KN', 'AN'], q: ['KF', 'AF'] }[M.bate], a = this.b.junta(q[0]), b = this.b.junta(q[1]); const k = .45, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [[mist(a[0], b[0], k), mist(a[1], b[1], k)], [b[0] + dx / d * 12, b[1] + dy / d * 12]]; })();
      if (marca) marca.push(this.b.junta({ a: 'SN', a2: 'SF', n: 'SN', f: 'SF', p: 'QN', q: 'QF' }[M.bate] || 'SN'));
    }
    this.rastro.push(marca); if (this.rastro.length > 9) this.rastro.shift();
    // vultos em movimentos rápidos
    const rapido = f.estado === 'corre' || f.estado === 'esquiva' || (f.estado === 'especial' && Math.abs(f.vx) > 10) || (f.estado === 'cinema' && l.cinema && l.cinema.f === f && l.cinema.g.k === 'uRajada' && l.cinema.fase === 'vai');
    if (rapido && this.t % 3 === 0 && f.oculto <= 0 && !this.dentro) this.vultos.push({ x: f.x, y: f.y, dir: f.dir, P: misturaPose(this.P, this.P, 0, {}), t: 0 }); for (const v of this.vultos) v.t++; while (this.vultos.length && this.vultos[0].t > 14) this.vultos.shift();
    this.alfa += ((f.tem && f.tem('invisivel') ? .16 : 1) - this.alfa) * .12;
  }
  bate(n) { this.sacode = n; }

  // vulto: silhueta colorida da pose guardada
  desenhaVultos(c) {
    const f = this.f, S = this.b.S; for (const v of this.vultos) { const k = v.t / 14; this.silhueta(c, v.x, v.y, v.dir, v.P, this.E.c[1], .42 * (1 - k)); } this.b.S = S;
  }
  silhueta(c, x, y, dir, P, cor, a) {
    const K = this.b.K, S = montaEsqueleto(P, K, this.b.arma); c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(dir * K.esc * (P.v || 1), K.esc); if (P.g) { c.translate(S.H[0], S.H[1]); c.rotate(P.g * RAD); c.translate(-S.H[0], -S.H[1]); } c.strokeStyle = c.fillStyle = cor; c.lineCap = c.lineJoin = 'round';
    const l = (p, w) => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.lineWidth = w; c.stroke(); };
    l([S.QF, S.KF, S.AF], K.gp[1] * 1.9); l([S.QN, S.KN, S.AN], K.gp[1] * 1.9); l([S.N, S.W, S.H], K.lp * 1.7); l([S.SF, S.EF, S.MF], K.gb[1] * 1.9); l([S.SN, S.EN, S.MN], K.gb[1] * 1.9); bola(c, S.C[0], S.C[1], K.R * 1.12); c.fill(); c.restore();
  }
  // meia-lua que acompanha a arma, o punho ou o pé: une as marcas de cada quadro por arcos em volta do ombro ou do quadril
  desenhaRastro(c) {
    const R = this.rastro, n = R.length, E = this.f.golpe && this.f.golpe.esp ? elem(this.f.golpe.g.el) : this.f.tem && (this.f.tem('forca') || this.f.tem('proximo')) ? this.E : null, cor = E ? E.c[1] : '#ffffff', cor2 = E ? E.c[0] : '#ffffff';
    for (let i = 0; i < n; i++) {
      if (!R[i]) continue; let f = i; while (f + 1 < n && R[f + 1]) f++; if (f === i) continue; const P = [];
      for (let q = i; q < f; q++) { const A = R[q], B = R[q + 1], pa = _polar(A[1], A[2]), pb = _polar(B[1], B[2]), ba = _polar(A[0], A[2]), bb = _polar(B[0], B[2]), d1 = _volta(pb[0] - pa[0]), d2 = _volta(bb[0] - ba[0]); for (let s = q === i ? 0 : 1; s <= 12; s++) { const k = s / 12, ox = mist(A[2][0], B[2][0], k), oy = mist(A[2][1], B[2][1], k), g = pa[0] + d1 * k, r = mist(pa[1], pb[1], k), h = ba[0] + d2 * k, w = mist(ba[1], bb[1], k); P.push([ox + Math.cos(g) * r, oy + Math.sin(g) * r, ox + Math.cos(h) * w, oy + Math.sin(h) * w]); } }
      const fim = (f + 1) / n, m = P.length - 1; for (const [q, larg, a] of [[cor, 1, .5], [cor2, .56, .92]]) { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let s = 1; s <= m; s++) c.lineTo(P[s][0], P[s][1]); for (let s = m; s >= 0; s--) { const k = larg * Math.pow(s / m, .8) * fim; c.lineTo(mist(P[s][0], P[s][2], k), mist(P[s][1], P[s][3], k)); } c.closePath(); c.fillStyle = alfa(q, a * Math.min(1, fim * 1.3 - .2)); c.fill(); } i = f;
    }
  }
  desenha(c, l) {
    const f = this.f; if (f.oculto > 0 || this.dentro) return; let sx = 0; if (l && l.parada > 0 && (f.estado === 'dano' || f.estado === 'voa' || f.estado === 'bloqueio' || f.estado === 'quebrado')) sx = (l.parada % 2 ? 1 : -1) * Math.min(6, l.parada * .9);
    c.save(); c.translate(f.x + sx, f.y); c.scale(f.dir * f.cx, f.cy); if (this.alfa < .98) c.globalAlpha = this.alfa; this.b.desenha(c, f.vida <= 0 && f.estado === 'caido' ? { e: 4 } : f.piscaOlho ? { e: 4 } : {}); c.restore();
  }
}
