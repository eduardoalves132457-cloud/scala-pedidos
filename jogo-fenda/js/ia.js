'use strict';
// Adversário controlado pelo computador. Ele só aperta botões, como uma pessoa: enxerga a luta com atraso
// (o tempo de reação da dificuldade) e escolhe o que fazer pela distância, pela energia e pelo que o rival está fazendo.

const DIFICULDADES = [
  { id: 'facil', nome: 'Fácil', n: .1 }, { id: 'normal', nome: 'Normal', n: .38 },
  { id: 'dificil', nome: 'Difícil', n: .68 }, { id: 'mestre', nome: 'Mestre', n: .95 }
];

// Distância [mínima, máxima] em que cada especial costuma funcionar
function faixaGolpe(g) {
  switch (g.k) {
    case 'tiro': return g.arco ? [140, 520] : [150, 760]; case 'feixe': return [110, Math.min(700, g.alc * .85)]; case 'cone': return [40, g.alc * .8];
    case 'investida': case 'eco': return [90, g.dist * .92]; case 'sobe': return [0, 105]; case 'chao': return [70, 60 + g.q * g.passo * .9];
    case 'armadilha': return g.onde === 'alvo' ? [0, 760] : [60, g.dist + g.raio * .7]; case 'area': return g.frente ? [30, g.frente + g.raio * .75] : [0, g.raio * .92];
    case 'teleporte': return [150, 900]; case 'gancho': return [110, g.alc * .88]; case 'agarra': return [0, 112]; case 'contra': return [0, 190];
    case 'aura': return [230, 900]; case 'invoca': return [170, 760]; case 'chuva': return g.segue ? [120, 900] : [120, 120 + g.q * 105]; case 'muro': return [130, 460];
    case 'recuo': return [0, 420]; case 'onda': return [120, 760]; case 'mergulho': return [80, 380]; case 'balanco': return [110, 460]; case 'rajada': return [0, g.alc * .95 + (g.avanca || 0) * 12];
    case 'puxao': return [90, g.alc * .8]; case 'giro': return [0, g.raio + (g.avanca || 0) * g.dur * .5]; case 'orbita': return [110, 700]; case 'voo': return [140, 640];
    case 'portal': return [130, 900]; case 'rebobina': return [0, 900]; case 'dados': return [150, 620]; case 'encanta': return [90, g.alc * .8]; case 'marca': return [0, 900];
  }
  return [0, 400];
}

class IA {
  constructor(l, lado, n = .5, semear = 7) { this.l = l; this.lado = lado; this.n = n; this.rnd = semente(semear * 131 + lado * 17 + 5); this.zera(); }
  zera() { this.t = 0; this.hist = []; this.fila = []; this.pensa = 20; this.plano = null; this.rota = 0; this.defT = 0; this.visto = null; this.fDef = null; }
  aperta(b) { return this.t % 3 === 0 ? 1 : 0; }
  entrada() {
    const l = this.l, f = l.f[this.lado], o = f.outro, n = this.n, r = this.rnd, e = { e: 0, d: 0, c: 0, b: 0, L: 0, F: 0, S1: 0, S2: 0, S3: 0, U: 0, G: 0 };
    this.t++; if (f !== this.fDef) { this.fDef = f; this.fila = []; this.plano = null; }
    const atraso = Math.round(mist(28, 7, n)); this.hist.push({ am: l.ameaca(f) ? (o.golpe || l.projeteis.find(p => p.f === o) || l.cinema || l.zonas.find(z => z.f === o) || 1) : null, est: o.estado, y: o.y, vy: o.vy }); if (this.hist.length > atraso) this.hist.shift();
    if (l.fase !== 'luta') return e;
    const v = this.hist[0], dx = o.x - f.x, d = Math.abs(dx), lado = dx > 0 ? 1 : -1, frente = lado > 0 ? 'd' : 'e', tras = lado > 0 ? 'e' : 'd', q = this.t % 3 === 0;

    // apanhando: usa a Substituição quando vale a pena
    if (f.estado === 'dano' || f.estado === 'voa') { this.fila.length = 0; if (f.energia >= 50 && f.recarga <= 0 && o.combo >= 3 && r() < mist(0, .05, n) * (f.vida < f.vidaMax * .4 ? 2 : 1)) e.G = q ? 1 : 0; return e; }
    if (f.estado === 'caido') { if (r() < n) e.c = q ? 1 : 0; return e; }

    // supremo do rival vindo: tenta defender
    if (l.cinema && l.cinema.f === o) { if (this.visto !== l.cinema) { this.visto = l.cinema; this.defT = r() < mist(.06, .62, n) ? 130 : 0; } if (this.defT > 0) { this.defT--; e.G = 1; } return e; }

    // continua o golpe que está dando
    if (f.estado === 'ataque' && f.golpe) return this.emenda(f, o, e, d, frente, q);
    if (f.estado === 'especial') { if (f.golpe && f.golpe.g.mira && f.golpe.mirando) return e; if (f.acertou === 1 && f.furia >= 100 && r() < n * .2) e.U = q ? 1 : 0; return e; }

    if (this.fila.length) { const s = this.fila[0]; if (--s.t <= 0) this.fila.shift(); for (const k in s.e) { if (k === 'frente') e[frente] = 1; else if (k === 'tras') e[tras] = 1; else e[k] = s.e[k]; } return e; }

    // defesa: decide uma vez por ameaça
    if (v && v.am && v.am !== this.visto) {
      this.visto = v.am; const x = r();
      if (x < mist(.08, .84, n)) { const contra = f.def.esp.findIndex(g => g.k === 'contra' && f.energia >= g.c); if (contra >= 0 && r() < n * .3 && d < 260) { e['S' + (contra + 1)] = 1; return e; } if (r() < n * .16 && d < 200) this.fila.push({ t: 1, e: { G: 1 } }, { t: 2, e: { G: 1, [r() < .6 ? 'frente' : 'tras']: 1 } }); else this.defT = 16 + Math.floor(r() * 16); }
    }
    if (this.defT > 0) { this.defT--; e.G = 1; if (this.defT > 4 && !l.ameaca(f)) this.defT = 3; return e; }

    // no ar
    if (f.y < 0) {
      if (o.y < -40 && d < 170) { e.L = q ? 1 : 0; if (f.arAt >= 2) { e.L = 0; e.F = q ? 1 : 0; } }
      else if (f.vy > 2 && d < 150 && f.y > -190 && r() < mist(.08, .5, n)) { if (r() < .55) e.F = 1; else e.L = 1; } else if (d > 90) e[frente] = 1; return e;
    }

    // supremo
    if (f.furia >= 100) { const aberto = ['quebrado', 'atordoa', 'gelo', 'pousa'].includes(o.estado) || (['ataque', 'especial'].includes(v ? v.est : '') && o.golpe && o.golpe.t > o.golpe.I); if ((aberto && r() < mist(.03, .3, n)) || r() < mist(.006, .003, n)) { e.U = q ? 1 : 0; return e; } }

    // antiaéreo
    if (v && v.y < -90 && v.vy > 0 && d < 170 && r() < mist(.01, .16, n)) { e.b = 1; e.F = 1; return e; }

    if (--this.pensa > 0) return this.segue(f, o, e, d, frente, tras);
    this.pensa = Math.round(mist(34, 7, n) + r() * mist(40, 12, n)); this.escolhe(f, o, d, r, n); return this.segue(f, o, e, d, frente, tras);
  }
  escolhe(f, o, d, r, n) {
    const l = this.l, agr = mist(.42, .9, n), abatido = o.estado === 'caido' || o.estado === 'levanta';
    // especiais possíveis nesta distância
    if (!f.st.silencio && r() < mist(.26, .62, n)) {
      const op = []; f.def.esp.forEach((g, i) => { if (f.energia < g.c) return; const x = faixaGolpe(g); if (d < x[0] || d > x[1]) return; let p = 1; if (g.k === 'aura' || g.k === 'orbita') { if (f.buffs.length || l.zonas.some(z => z.orb && z.f === f)) return; p = .7; } if (g.k === 'rebobina') { let mv = 0; for (let j = 2; j < f.hist.length; j += 3) mv = Math.max(mv, f.hist[j]); if (mv - f.vida < 130) return; p = 2.5; } if (g.k === 'contra') p = o.estado === 'ataque' ? 2 : .22; if (g.k === 'invoca' && g.acao === 'torre') { if (l.invocados.some(z => z.f === f)) return; } if (g.k === 'muro') p = .35; if (g.k === 'agarra') p = 1.3; if (g.k === 'sobe') p = o.y < -40 ? 2 : .25; if (abatido && !['armadilha', 'aura', 'invoca', 'orbita', 'marca'].includes(g.k)) p *= .2; op.push([i, p]); });
      let s = op.reduce((a, b) => a + b[1], 0) * r(); for (const [i, p] of op) if ((s -= p) <= 0) { this.fila = [{ t: 1, e: { ['S' + (i + 1)]: 1 } }, { t: 3, e: {} }]; this.plano = null; return; }
    }
    if (f.energia < 26 && d > 380 && f.furia < 100 && r() < .6) { this.plano = 'carrega'; this.pensa = 40 + Math.floor(r() * 40); return; }
    const alc = f.alcance + o.larg;
    if (d < alc + 24 && !abatido && r() < agr) {
      this.rota = r() < mist(.1, .9, n) ? 1 + Math.floor(r() * 4) : 0; const x = r();
      if ((o.estado === 'defende' || o.estado === 'bloqueio') && x < mist(.08, .42, n)) { this.fila = [{ t: 1, e: { G: 1 } }, { t: 1, e: { G: 1, L: 1 } }, { t: 3, e: {} }]; return; }
      this.fila = [{ t: 1, e: x < .16 ? { F: 1 } : x < .3 ? { b: 1, L: 1 } : { L: 1 } }, { t: 1, e: {} }]; return;
    }
    const x = r();
    if (d > 520 && x < .3) { this.fila = [{ t: 2, e: { frente: 1 } }, { t: 2, e: {} }, { t: 2, e: { frente: 1 } }, { t: 10, e: {} }]; return; }
    if (d < 380 && d > 150 && x < mist(.12, .22, n)) { this.fila = [{ t: 3, e: { c: 1, frente: 1 } }, { t: 8, e: { frente: 1 } }]; return; }
    this.plano = abatido ? (x < .5 ? 'espera' : 'chega') : x < agr ? 'chega' : x < agr + .1 ? 'recua' : 'espera';
  }
  segue(f, o, e, d, frente, tras) {
    const perto = Math.min(f.golpes.L1.cx.x1 * .95, f.alcance * .72) + o.larg * .6;
    if (this.plano === 'chega') { if (d > perto) e[frente] = 1; } else if (this.plano === 'recua') { if (Math.abs(f.x) < MEIA_ARENA - 90) e[tras] = 1; } else if (this.plano === 'carrega') { if (f.energia < 92 && d > 260 && f.furia < 100) e.U = 1; else this.plano = 'chega'; }
    return e;
  }
  // Emendas depois que o golpe acerta (ou é defendido)
  emenda(f, o, e, d, frente, q) {
    const g = f.golpe, n = this.n; if (g.chave === 'pega' || !q) return e; if (!f.acertou || g.t < g.I) { if (this.rota && !f.acertou && g.t > g.I + g.A + 2 && this.rnd() < .1) e.L = 1; return e; }
    if (f.acertou === 1 && f.furia >= 100 && this.rnd() < mist(.02, .3, n)) { e.U = 1; return e; }
    if (g.ar) { if (f.arAt < 3 && o.estado === 'voa') { if (f.arAt >= 2) e.F = 1; else e.L = 1; } return e; }
    if (!this.rota) { if (this.rnd() < .35) e.L = 1; return e; }
    if (g.chave === 'FB') { if (f.acertou === 1) e.c = 1; return e; }
    if (f.acertou === 2 && this.rnd() < .5) return e;
    const op = f.def.esp.map((s, i) => [s, i]).filter(([s]) => f.energia >= s.c && !f.st.silencio && ['tiro', 'feixe', 'cone', 'investida', 'chao', 'area', 'rajada', 'giro', 'gancho', 'eco', 'sobe', 'portal', 'puxao', 'mergulho', 'recuo', 'agarra'].includes(s.k));
    const esp = () => { if (!op.length) return 0; e['S' + (op[Math.floor(this.rnd() * op.length)][1] + 1)] = 1; return 1; };
    if (g.chave === 'F') { if (this.rota !== 1) esp(); return e; }
    if (g.chave === 'L2' && this.rota === 2) { e.b = 1; e.F = 1; return e; }
    if (g.chave === 'L2' && this.rota === 3 && esp()) return e;
    if (g.chave === 'L3' && this.rota === 4) { if (!esp()) { e.b = 1; e.F = 1; } return e; }
    e.L = 1; return e;
  }
}
