'use strict';
// Placar da luta, desenhado por cima da cena com cara de cartaz lambe-lambe: tiras de papel, tinta preta e cor fluorescente.

const TINTA = '#14100d', PAPEL = '#fffdf2', FLUOR = { amarelo: '#ffe81a', rosa: '#ff3d86', verde: '#1fd37e', azul: '#19b9e8', laranja: '#ff8a1f' };
// tira de papel rasgado nas pontas, com degradê de duas tintas
function tiraPapel(c, x, y, w, h, c1, c2, s = 1, dentes = 7) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h * .03); for (let i = 1; i <= dentes; i++) c.lineTo(x + w + (ruido(i * 3.1, s) - .5) * h * .22, y + h * i / dentes); c.lineTo(x, y + h); for (let i = dentes - 1; i > 0; i--) c.lineTo(x + (ruido(i * 2.7, s + 9) - .5) * h * .22, y + h * i / dentes); c.closePath();
  if (c2) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; } else c.fillStyle = c1; c.fill();
}
// texto de cartaz: chapa colorida fora de registro por baixo e tinta por cima; devolve a largura usada
function textoCartaz(c, s, x, y, tam, o = {}) {
  c.font = `${o.peso || ''} ${tam}px ${o.f || FONTE_T}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; let w = c.measureText(s).width, k = o.max && w > o.max ? o.max / w : 1; c.save(); c.translate(x, y); c.scale(k, 1);
  if (o.borda) { c.lineWidth = o.borda; c.strokeStyle = o.corBorda || TINTA; c.strokeText(s, 0, 0); } if (o.chapa) { c.fillStyle = o.chapa; c.fillText(s, tam * .045, tam * .05); } c.fillStyle = o.cor || TINTA; c.fillText(s, 0, 0); c.restore(); return w * k;
}

class Placar {
  // op: {teclas: [[..5 nomes]|null, ...], equipes: [[defs], [defs]], legenda}
  constructor(cena, op = {}) { this.cena = cena; this.op = op; this.t = 0; this.msg = []; this.notas = [[], []]; this.combo = [null, null]; this.placa = [null, null]; this.treme = [0, 0]; this.energiaV = [50, 50]; this.furiaV = [0, 0]; this.negou = [0, 0]; this.estrelaT = [0, 0]; this.medida = 0; }
  troca(lado) { this.placa[lado] = null; this.energiaV[lado] = 50; this.combo[lado] = null; }
  avisa(txt, o = {}) { this.msg = this.msg.filter(m => o.junto && m.junto); this.msg.push(Object.assign({ txt, t: 0, d: 70, tipo: 'tira', cor: FLUOR.amarelo, cor2: FLUOR.rosa }, o)); }
  nota(lado, txt, cor = FLUOR.amarelo) { const L = this.notas[lado]; if (L.length && L[L.length - 1].txt === txt && L[L.length - 1].t < 24) { L[L.length - 1].t = 4; return; } L.push({ txt, t: 0, cor }); if (L.length > 3) L.shift(); }
  evento(n, d, l) { const fn = AVISOS[n]; if (fn) fn(this, d, l); }
  passo() {
    this.t++; const l = this.cena.l; for (const m of this.msg) m.t++; this.msg = this.msg.filter(m => m.t < m.d); for (const L of this.notas) { for (const n of L) n.t++; while (L.length && L[0].t > 80) L.shift(); }
    for (let i = 0; i < 2; i++) { const f = l.f[i], k = this.combo[i]; this.energiaV[i] += (f.energia - this.energiaV[i]) * .3; this.furiaV[i] += (f.furia - this.furiaV[i]) * .25; if (this.treme[i] > 0) this.treme[i]--; if (this.negou[i] > 0) this.negou[i]--; if (this.estrelaT[i] > 0) this.estrelaT[i]--; if (k) { k.t++; k.q *= .8; if (k.fim && k.t > k.fim) this.combo[i] = null; } }
  }
  // figurinha + nome, feitos uma vez por tamanho
  fazPlaca(lado, q) {
    const f = this.cena.l.f[lado], M = MUNDOS[f.def.mundo], k = tela(Math.ceil(330 * q), Math.ceil(112 * q)), c = k.getContext('2d'); c.scale(q, q); if (lado) { c.translate(330, 0); c.scale(-1, 1); } c.save(); c.translate(52, 56); c.rotate(-.06); caixa(c, -42, -46, 84, 92, 5); c.fillStyle = 'rgba(12,6,18,.45)'; c.save(); c.translate(4, 5); c.fill(); c.restore(); c.fillStyle = PAPEL; caixa(c, -42, -46, 84, 92, 5); c.fill();
    const r = tela(148, 164), rc = r.getContext('2d'), g = rc.createLinearGradient(0, 0, 0, 164); g.addColorStop(0, M.cor); g.addColorStop(1, M.fundo); rc.fillStyle = g; rc.fillRect(0, 0, 148, 164); desenhaRetrato(rc, f.def, 148, 164, { zoom: 1.12, cx: .5, cy: .5, trocado: f.trocado }); if (lado) { c.scale(-1, 1); c.save(); c.scale(-1, 1); c.drawImage(r, -37, -41, 74, 82); c.restore(); } else c.drawImage(r, -37, -41, 74, 82); c.restore();
    if (lado) { c.scale(-1, 1); } const x = lado ? -106 : 106; c.save(); c.translate(x, 80); textoCartaz(c, f.def.nome, 0, 0, 29, { al: lado ? 'right' : 'left', cor: '#ffffff', borda: 9, max: 222 }); c.restore(); return this.placa[lado] = { k, q, id: f.def.id };
  }
  desenha() {
    const C = this.cena, c = C.c, W = C.W, H = C.H, ret = C.retratoTela, q = ret ? W / 640 : Math.min(H / 720, W / 1080), w = W / q, h = H / q, l = C.l; this.q = q; c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const some = l.cinema && l.cinema.fase === 'corte' ? lim(1 - l.cinema.t / 8, 0, 1) : l.cinema ? lim((l.cinema.t - (l.cinema.D || 150) + 20) / 14, 0, 1) : l.fase === 'entrada' && l.primeiro ? lim((l.tf - 112) / 16, 0, 1) : 1;
    if (some > 0) { c.save(); c.translate(0, -(1 - some) * 150); this.barras(c, w, h, ret, l, q); c.restore(); } if (l.fase === 'entrada' && l.primeiro) this.apresenta(c, w, h, l);
    if (some > 0) for (let i = 0; i < 2; i++) { this.desenhaCombo(c, i, w, h, ret); this.desenhaNotas(c, i, w, h, ret); } if (this.op.teclas && !ret && some > 0 && (l.fase === 'luta' || l.fase === 'pronto')) this.legenda(c, w, h, l); for (const m of this.msg) this.mensagem(c, m, w, h); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  }
  barras(c, w, h, ret, l, q) {
    const meio = w / 2, r = ret ? 44 : 50, larg = Math.min(500, meio - r - (ret ? 12 : 26)), y = ret ? 14 : 20, alt = ret ? 24 : 27, inc = 12;
    for (let i = 0; i < 2; i++) {
      const f = l.f[i], s = i ? 1 : -1, p = f.vida / f.vidaMax, pv = lim(f.vidaVista / f.vidaMax, 0, 1), tr = this.treme[i] ? Math.sin(this.treme[i] * 2.4) * this.treme[i] * .5 : 0; c.save(); c.translate(meio + s * (r - 8), y + tr); if (!i) c.scale(-1, 1); // x cresce do relógio para fora
      const barra = (x0, x1, y0, a, cor) => { c.beginPath(); c.moveTo(x0 + inc * (y0 / alt), y0); c.lineTo(x1 + inc * (y0 / alt), y0); c.lineTo(x1 + inc * ((y0 + a) / alt), y0 + a); c.lineTo(x0 + inc * ((y0 + a) / alt), y0 + a); c.closePath(); c.fillStyle = cor; c.fill(); };
      barra(-4, larg + 6, -5, alt + 10, TINTA); barra(0, larg, 0, alt, '#54303c'); if (pv > p) barra(larg * p, larg * pv, 0, alt, '#ffffff'); const baixo = p < .26; if (p > 0) { barra(0, larg * p, 0, alt, baixo ? (this.t % 26 < 13 ? FLUOR.rosa : '#ff7aa9') : p < .5 ? FLUOR.laranja : FLUOR.amarelo); c.globalAlpha = .5; barra(0, larg * p, 0, alt * .26, '#ffffff'); c.globalAlpha = 1; } 
      // guarda: só aparece quando foi gasta
      if (f.guarda < 99) { const g = f.guarda / 100; barra(0, larg * .5, alt + 7, 5, TINTA); barra(0, larg * .5 * g, alt + 7, 5, g < .35 ? FLUOR.rosa : '#ffffff'); }
      // energia e fúria
      const ye = alt + 16, le = larg * .56, e = this.energiaV[i] / 100, u = this.furiaV[i] / 100, cheio = f.furia >= 100; barra(-2, le + 3, ye - 2, 13, TINTA); barra(0, le, ye, 9, '#1c3b48'); barra(0, le * e, ye, 9, this.negou[i] % 6 > 2 ? FLUOR.rosa : FLUOR.azul); c.globalAlpha = .9; for (const g of f.def.esp) { const x = le * g.c / 100; barra(x - 1.2, x + 1.2, ye, 9, f.energia >= g.c ? '#ffffff' : '#7fb4c4'); } c.globalAlpha = 1;
      barra(-2, le + 3, ye + 14, 13, TINTA); barra(0, le, ye + 16, 9, '#4a1c33'); barra(0, le * u, ye + 16, 9, cheio ? (this.t % 16 < 8 ? '#ffffff' : FLUOR.rosa) : FLUOR.rosa);
      // vitórias em estrelas
      if (!l.treino) for (let k = 0; k < (l.meta > 5 ? 0 : l.meta); k++) { const x = 16 + k * 26, ganhou = l.vitorias[i] > k, z = ganhou && k === l.vitorias[i] - 1 ? 1 + this.estrelaT[i] * .06 : 1; estrela(c, x, ye + 42, 12 * z, 5.6 * z, 5, -Math.PI / 2 + .1); c.fillStyle = ganhou ? FLUOR.amarelo : 'rgba(255,253,242,.42)'; c.fill(); c.lineWidth = 3; c.strokeStyle = TINTA; c.stroke(); } c.restore();
      if (l.meta > 5 && !i) { c.save(); c.translate(meio - r - 10, y + alt + 58); textoCartaz(c, l.vitorias[0] === 1 ? '1 vencido' : `${l.vitorias[0]} vencidos`, 0, 0, 27, { f: FONTE_C, peso: 900, al: 'right', cor: FLUOR.amarelo, borda: 7 }); c.restore(); }
      if (cheio) { c.save(); c.translate(meio + s * (r + le + 34), y + ye + 13); c.rotate(-s * .04); const z = 1 + Math.sin(this.t * .22) * .05; c.scale(z, z); textoCartaz(c, 'Supremo!', 0, 0, 23, { cor: FLUOR.amarelo, borda: 7, chapa: FLUOR.rosa }); c.restore(); }
      // figurinha com o nome
      let P = this.placa[i]; if (!P || Math.abs(P.q - q * (ret ? .72 : .9)) > .02 || P.id !== f.def.id) P = this.fazPlaca(i, q * (ret ? .72 : .9)); const pw = P.k.width / q, ph = P.k.height / q; c.drawImage(P.k, i ? w - pw - 4 : 4, ret ? y + 74 : y + alt - 2, pw, ph);
      const E = this.op.equipes && this.op.equipes[i]; if (E && E.length > 1) this.reservas(c, E, f, i, w, y + (ret ? 74 : alt) + ph + 4, l);
    }
    // relógio
    c.save(); c.translate(meio, y + 25); const s = l.tempo === Infinity || l.treino ? null : Math.max(0, Math.ceil(l.tempo / 60)), aperto = s !== null && s <= 10 && l.fase === 'luta', z = aperto ? 1 + .12 * (l.tempo % 60) / 60 : 1; c.scale(z, z); estrela(c, 2, 3, r + 7, r - 3, 15, this.t * .004); c.fillStyle = 'rgba(12,6,18,.5)'; c.fill(); estrela(c, 0, 0, r + 7, r - 3, 15, this.t * .004); c.fillStyle = aperto ? FLUOR.rosa : FLUOR.amarelo; c.fill(); c.lineWidth = 5; c.strokeStyle = TINTA; c.stroke(); if (s === null) { c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(12, -17, 27, -13, 27, 0); c.bezierCurveTo(27, 13, 12, 17, 0, 0); c.bezierCurveTo(-12, -17, -27, -13, -27, 0); c.bezierCurveTo(-27, 13, -12, 17, 0, 0); c.stroke(); } else textoCartaz(c, String(s), 0, 2, 40, { max: 64 }); c.restore();
  }
  reservas(c, E, f, lado, w, y, l) { E.forEach((d, k) => { const x = lado ? w - 24 - k * 34 : 24 + k * 34, M = MUNDOS[d.mundo], fora = d.fora; c.save(); c.translate(x, y + 10); bola(c, 0, 0, d.def.id === f.def.id && !fora ? 14 : 11); c.fillStyle = fora ? '#5b5358' : M.cor; c.fill(); c.lineWidth = 3.5; c.strokeStyle = TINTA; c.stroke(); if (fora) { c.beginPath(); c.moveTo(-6, -6); c.lineTo(6, 6); c.moveTo(6, -6); c.lineTo(-6, 6); c.stroke(); } else { c.save(); c.scale(.8, .8); simboloMundo(c, d.mundo, 9, 0); c.restore(); } c.restore(); }); }
  desenhaCombo(c, i, w, h, ret) {
    const k = this.combo[i]; if (!k || k.n < 2) return; const a = k.fim ? lim((k.fim - k.t) / 14, 0, 1) : 1, x = i ? w - (ret ? 90 : 128) : (ret ? 90 : 128), y = ret ? 262 : 236, z = 1 + k.q * .55; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(i ? .05 : -.05); c.save(); c.scale(z, z); textoCartaz(c, String(k.n), 0, 0, k.n > 9 ? 78 : 88, { cor: FLUOR.amarelo, borda: 17, chapa: FLUOR.rosa }); c.restore(); textoCartaz(c, 'golpes seguidos', 0, 56, 28, { f: FONTE_C, peso: 900, cor: '#ffffff', borda: 8 }); if (k.dano) textoCartaz(c, `${Math.round(k.dano)} de dano`, 0, 84, 23, { f: FONTE_C, peso: 700, cor: '#ffffff', borda: 7 }); c.restore();
  }
  desenhaNotas(c, i, w, h, ret) { const L = this.notas[i]; let y = ret ? 352 : 352; for (let k = L.length - 1; k >= 0; k--) { const n = L[k], e = Math.min(1, n.t / 5), a = lim((80 - n.t) / 14, 0, 1); c.save(); c.globalAlpha = a; c.font = `900 27px ${FONTE_C}`; const lw = c.measureText(n.txt).width + 30, x = i ? w - lw * e : lw * (e - 1); tiraPapel(c, x, y, lw, 34, n.cor, null, k + 3, 4); textoCartaz(c, n.txt, x + lw / 2, y + 18, 27, { f: FONTE_C, peso: 900 }); c.restore(); y += 40; } }
  legenda(c, w, h, l) {
    for (let i = 0; i < 2; i++) { const T = this.op.teclas[i]; if (!T) continue; const f = l.f[i], L = f.def.esp.map((g, k) => [T[2 + k], g.n, f.energia >= g.c && !f.st.silencio]); L.push([T[5], f.furia >= 100 ? f.def.sup.n : 'Carregar energia', f.furia >= 100 || f.energia < 100, f.furia >= 100]); let y = h - 24 - (L.length - 1) * 27; c.textBaseline = 'middle';
      for (const [t, n, ok, sup] of L) { c.globalAlpha = ok ? .96 : .5; c.font = `900 20px ${FONTE_C}`; const lt = Math.max(26, c.measureText(t).width + 14), x = i ? w - 16 - lt : 16; caixa(c, x, y - 12, lt, 24, 5); c.fillStyle = sup ? FLUOR.rosa : ok ? FLUOR.amarelo : '#cfc7b8'; c.fill(); c.lineWidth = 3; c.strokeStyle = TINTA; c.stroke(); c.fillStyle = TINTA; c.textAlign = 'center'; c.fillText(t, x + lt / 2, y + 1); textoCartaz(c, n, i ? x - 9 : x + lt + 9, y + 1, 21, { f: FONTE_C, peso: 700, al: i ? 'right' : 'left', cor: sup ? FLUOR.amarelo : '#ffffff', borda: 5, max: 250 }); y += 27; } c.globalAlpha = 1; }
  }
  // cartão de apresentação de cada lutador na entrada
  apresenta(c, w, h, l) {
    const u = l.tf, i = u < 62 ? 0 : 1, t = i ? u - 62 : u; if (u > 124) return; const f = l.f[i], M = MUNDOS[f.def.mundo], e = t < 10 ? saiRapido(t / 10) : t > 52 ? 1 - entraRapido((t - 52) / 10) : 1, W = Math.min(w * .96, 860), x = i ? w - W * e + 30 : -30 - W * (1 - e), y = h * .66; c.save(); c.translate(0, y); c.rotate(i ? .025 : -.025);
    tiraPapel(c, x, 0, W, 112, M.cor, M.cor2 === '#ffffff' ? M.fundo : mescla(M.cor, M.fundo, .5), 4 + i); tiraPapel(c, x + (i ? 40 : -10), 100, W * .72, 42, PAPEL, null, 7 + i, 4); const tx = i ? x + W - 60 : x + 60; textoCartaz(c, f.def.nome, tx, 58, 78, { al: i ? 'right' : 'left', cor: '#ffffff', borda: 14, max: W - 120 }); textoCartaz(c, f.def.titulo, i ? x + W * .72 + 14 : tx, 122, 29, { f: FONTE_C, peso: 700, al: i ? 'right' : 'left', max: W * .62 }); c.restore();
  }
  mensagem(c, m, w, h) {
    const e = m.t < 7 ? saiRapido(m.t / 7) : 1, s = m.t > m.d - 9 ? (m.d - m.t) / 9 : 1, y = h * (m.y || .42), tam = m.tam || 118; c.save(); c.globalAlpha = lim(s, 0, 1);
    if (m.tipo === 'estrela') { const z = (m.t < 8 ? 2.4 - 1.4 * saiRapido(m.t / 8) : 1 + (1 - s) * .5); c.translate(w / 2, y); c.scale(z, z); c.rotate(-.05); estrela(c, 6, 9, Math.min(w * .44, 330), Math.min(w * .3, 226), 17, m.t * .006); c.fillStyle = 'rgba(12,6,18,.45)'; c.fill(); estrela(c, 0, 0, Math.min(w * .44, 330), Math.min(w * .3, 226), 17, m.t * .006); const g = c.createLinearGradient(0, -220, 0, 220); g.addColorStop(0, m.cor); g.addColorStop(1, m.cor2); c.fillStyle = g; c.fill(); c.lineWidth = 9; c.strokeStyle = TINTA; c.stroke(); textoCartaz(c, m.txt, 0, 4, tam, { max: Math.min(w * .6, 460), chapa: 'rgba(255,255,255,.75)' }); }
    else { const bh = tam * 1.32 + (m.sub ? 44 : 0), dx = (1 - e) * -w * 1.1; c.translate(dx, y); c.translate(w / 2, 0); c.rotate(-.045); c.translate(-w / 2, 0); c.save(); c.translate(8, 12); tiraPapel(c, -30, -bh / 2, w + 60, bh, 'rgba(12,6,18,.4)', null, 5); c.restore(); tiraPapel(c, -30, -bh / 2, w + 60, bh, m.cor, m.cor2, 5); c.fillStyle = TINTA; c.fillRect(-40, -bh / 2 + 9, w + 80, 5); c.fillRect(-40, bh / 2 - 14, w + 80, 5); textoCartaz(c, m.txt, w / 2, m.sub ? -18 : 3, tam, { max: w * .9, chapa: 'rgba(255,255,255,.7)' }); if (m.sub) textoCartaz(c, m.sub, w / 2, tam * .52 + 6, 36, { f: FONTE_C, peso: 900, max: w * .86 }); }
    c.restore();
  }
}
const AVISOS = {
  round(p, d, l) { const final = d.n > 1 && d.n >= l.meta * 2 - 1; p.combo = [null, null]; const T = p.op.textoRound && p.op.textoRound(l); if (T) { p.avisa(T.txt, { d: 62, cor: FLUOR.amarelo, cor2: FLUOR.verde, sub: T.sub }); return; } if (l.treino) p.avisa('Treino livre', { d: 60, cor: FLUOR.verde, cor2: FLUOR.amarelo }); else p.avisa(p.op.titulo && d.n === 1 ? p.op.titulo : final ? 'Round final' : 'Round ' + d.n, { d: 62, cor: FLUOR.amarelo, cor2: final ? FLUOR.rosa : FLUOR.verde, sub: d.n === 1 && p.op.sub ? p.op.sub : '' }); },
  lutem(p) { p.avisa('Lutem!', { tipo: 'estrela', d: 44, tam: 104 }); }, tempo(p) { p.avisa('Tempo!', { d: 66, cor: PAPEL, cor2: FLUOR.amarelo }); }, empate(p) { p.avisa('Empate!', { d: 150, cor: PAPEL, cor2: FLUOR.azul }); },
  ko(p, d) { p.avisa(d.perfeito ? 'Perfeito!' : d.sup ? 'Nocaute supremo!' : 'Nocaute!', { d: 104, tam: 138, cor: FLUOR.rosa, cor2: FLUOR.amarelo }); }, vitoria(p, d) { p.estrelaT[d.f.lado] = 24; const M = MUNDOS[d.f.def.mundo]; p.avisa(d.f.def.nome + ' venceu', { d: 160, y: .74, tam: 74, cor: mescla(M.cor, '#ffffff', .35), cor2: PAPEL, sub: d.perfeito ? 'sem levar um arranhão' : '' }); },
  acerto(p, d) { if (d.v && d.dano > 0) p.treme[d.v.lado] = Math.min(12, 4 + d.dano / 30); if (d.critico && d.a) p.nota(d.a.lado, 'Crítico!', FLUOR.laranja); }, combo(p, d) { const i = d.a.lado, k = p.combo[i]; if (!k || k.fim) p.combo[i] = { n: d.n, dano: d.dano, t: 0, q: 1 }; else { k.n = d.n; k.dano = d.dano; k.t = 0; k.q = 1; } }, fimCombo(p, d) { const k = p.combo[d.a.lado]; if (k && !k.fim) { k.fim = 52; k.t = 0; k.n = d.n; k.dano = d.dano; if (d.n >= 12) p.nota(d.a.lado, 'Que sequência!', FLUOR.verde); } },
  negado(p, d) { p.negou[d.f.lado] = 24; p.nota(d.f.lado, d.silencio ? 'Especiais bloqueados' : 'Falta energia', '#ffffff'); }, quebra(p, d) { p.nota(d.f.lado, 'Guarda quebrada!', FLUOR.rosa); }, contra(p, d) { p.nota(d.f.lado, 'Contra-ataque!', FLUOR.verde); }, substitui(p, d) { p.nota(d.f.lado, 'Substituição!', FLUOR.azul); }, reflete(p, d) { }, gasta(p, d) { p.negou[d.f.lado] = 18; }, aposta(p, d) { p.nota(d.f.lado, d.ganhou ? 'Ganhou a aposta!' : 'Perdeu a aposta', d.ganhou ? FLUOR.verde : '#ffffff'); }, choque(p) { }, supremo(p) { p.msg = []; }
};
