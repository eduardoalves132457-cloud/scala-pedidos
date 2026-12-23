'use strict';
// Controles: teclado (um ou dois jogadores), toque na tela e controle de videogame. Também dá os comandos dos menus.

const CMD = ['e', 'd', 'c', 'b', 'L', 'F', 'S1', 'S2', 'S3', 'U', 'G'];
const TECLADOS = {
  wasd: { nome: 'WASD + J K U I O L', t: { KeyA: 'e', KeyD: 'd', KeyW: 'c', KeyS: 'b', KeyJ: 'L', KeyK: 'F', KeyU: 'S1', KeyI: 'S2', KeyO: 'S3', KeyL: 'U', Space: 'G', KeyH: 'G' }, rot: ['J', 'K', 'U', 'I', 'O', 'L', 'Espaço'], anda: 'W A S D' },
  setas: { nome: 'Setas + Z X A S D C', t: { ArrowLeft: 'e', ArrowRight: 'd', ArrowUp: 'c', ArrowDown: 'b', KeyZ: 'L', KeyX: 'F', KeyA: 'S1', KeyS: 'S2', KeyD: 'S3', KeyC: 'U', Space: 'G', ShiftLeft: 'G' }, rot: ['Z', 'X', 'A', 'S', 'D', 'C', 'Espaço'], anda: 'Setas' },
  p2: { nome: 'Setas + teclado numérico', t: { ArrowLeft: 'e', ArrowRight: 'd', ArrowUp: 'c', ArrowDown: 'b', Numpad1: 'L', Numpad2: 'F', Numpad4: 'S1', Numpad5: 'S2', Numpad6: 'S3', Numpad3: 'U', Numpad0: 'G', Delete: 'L', End: 'F', Insert: 'S1', Home: 'S2', PageUp: 'S3', PageDown: 'U', ControlRight: 'G', ShiftRight: 'G' }, rot: ['1', '2', '4', '5', '6', '3', '0'], anda: 'Setas' }
};
const PAD_BOTAO = { 2: 'L', 3: 'F', 0: 'c', 1: 'G', 4: 'S1', 5: 'S2', 7: 'S3', 6: 'U', 12: 'c', 13: 'b', 14: 'e', 15: 'd' }, PAD_ROT = ['X', 'Y', 'LB', 'RB', 'RT', 'LT', 'B'];

class Controles {
  constructor() {
    this.pres = new Set(); this.jogo = false; this.esquema = 'wasd'; this.menu = () => {}; this.pausar = () => {}; this.toque = null; this.usouToque = false; this.usou = 'teclado'; this.padAnt = {}; this.repete = 0;
    addEventListener('keydown', e => this.tecla(e, 1)); addEventListener('keyup', e => this.tecla(e, 0)); addEventListener('blur', () => { this.pres.clear(); if (this.toque) this.toque.solta(); }); addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { this.usouToque = true; this.usou = 'toque'; } }, true);
  }
  tecla(e, baixo) {
    if (e.ctrlKey && e.code !== 'ControlRight' || e.metaKey || e.altKey) return; const campo = e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'button'; if (baixo) this.usou = 'teclado';
    if (this.jogo) { if (e.code === 'Escape' || e.code === 'KeyP') { if (baixo && !e.repeat) this.pausar(); e.preventDefault(); return; } if (/^(Arrow|Space|Page|Home|End|Numpad|Tab|Backspace|Delete|Insert)/.test(e.code)) e.preventDefault(); if (baixo) this.pres.add(e.code); else this.pres.delete(e.code); return; }
    if (!baixo) { this.pres.delete(e.code); return; } const m = { ArrowLeft: 'e', ArrowRight: 'd', ArrowUp: 'c', ArrowDown: 'b', KeyA: 'e', KeyD: 'd', KeyW: 'c', KeyS: 'b', Escape: 'volta', Backspace: 'volta', KeyK: 'volta', KeyQ: 'ant', KeyE: 'prox', PageUp: 'ant', PageDown: 'prox', KeyJ: 'ok', Enter: 'enter', Space: 'enter' }[e.code]; if (!m) return;
    if (campo) { if (m === 'volta' && e.code === 'Escape') this.menu('volta'); else if ((m === 'c' || m === 'b') && e.target.type === 'range') { e.preventDefault(); this.menu(m); } return; } if (m === 'enter') return; // o próprio botão em foco responde
    e.preventDefault(); this.menu(m, e.repeat);
  }
  // lê o que o jogador i está apertando. modo 'um' aceita os dois lados do teclado no mesmo jogador
  le(i, op = {}) {
    const o = {}; for (const k of CMD) o[k] = 0; const mapas = op.dois ? [i ? TECLADOS.p2 : TECLADOS.wasd] : i === 0 ? [TECLADOS[this.esquema]] : []; for (const m of mapas) for (const k in m.t) if (this.pres.has(k)) o[m.t[k]] = 1; const P = this.pads(), pad = op.dois ? (P.length > 1 ? P[i] : i === 1 ? P[0] : null) : i === 0 ? P[0] : null; if (pad) this.lePad(pad, o); if (this.toque && i === 0) this.toque.poe(o); if (o.e && o.d) o.e = o.d = 0; return o;
  }
  pads() { let L = []; try { L = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected && p.buttons.length > 9) : []; } catch (e) { L = []; } return L; }
  lePad(p, o) { for (const b in PAD_BOTAO) if (p.buttons[b] && (p.buttons[b].pressed || p.buttons[b].value > .4)) { o[PAD_BOTAO[b]] = 1; this.usou = 'controle'; } const [x, y] = p.axes; if (x < -.45) o.e = 1; if (x > .45) o.d = 1; if (y < -.6) o.c = 1; if (y > .55) o.b = 1; }
  // comandos do controle nos menus e pausa durante a luta; chamado a cada quadro
  quadro() {
    for (const p of this.pads()) { const A = this.padAnt[p.index] || (this.padAnt[p.index] = {}), v = { ok: p.buttons[0].pressed, volta: p.buttons[1].pressed, ant: p.buttons[4].pressed, prox: p.buttons[5].pressed, pausa: p.buttons[9].pressed, c: p.buttons[12] && p.buttons[12].pressed || p.axes[1] < -.6, b: p.buttons[13] && p.buttons[13].pressed || p.axes[1] > .6, e: p.buttons[14] && p.buttons[14].pressed || p.axes[0] < -.6, d: p.buttons[15] && p.buttons[15].pressed || p.axes[0] > .6 };
      for (const k in v) { if (!v[k]) { A[k] = 0; continue; } A[k] = (A[k] || 0) + 1; const novo = A[k] === 1, rep = 'cbed'.includes(k) && k.length === 1 && A[k] > 22 && A[k] % 7 === 0; if (k === 'pausa') { if (novo && this.jogo) this.pausar(); continue; } if (!this.jogo && (novo || rep)) { this.usou = 'controle'; this.menu(k, rep); } } }
  }
}

// Botões na tela para celular: direcional à esquerda (aparece onde o dedo toca) e sete botões à direita.
class Toque {
  constructor(raiz) {
    this.raiz = raiz; this.dir = { id: null, x: 0, y: 0, x0: 0, y0: 0 }; this.bt = new Map(); this.est = {}; raiz.innerHTML = `<div class="tq-dir" aria-hidden="true"><i class="tq-base"><b class="tq-pino"></b></i></div><div class="tq-bts">${[['G', 'Guarda'], ['S1', ''], ['S2', ''], ['S3', ''], ['L', 'Leve'], ['F', 'Forte'], ['U', 'Energia']].map(([k, n]) => `<button type="button" tabindex="-1" class="tq tq-${k}" data-k="${k}"><span>${n}</span></button>`).join('')}</div>`;
    this.elDir = raiz.querySelector('.tq-dir'); this.base = raiz.querySelector('.tq-base'); this.pino = raiz.querySelector('.tq-pino'); this.botoes = Object.fromEntries([...raiz.querySelectorAll('.tq')].map(b => [b.dataset.k, b]));
    const op = { passive: false }; this.elDir.addEventListener('pointerdown', e => { e.preventDefault(); if (this.dir.id !== null) return; const r = this.elDir.getBoundingClientRect(); this.dir.id = e.pointerId; this.dir.x0 = lim(e.clientX - r.left, 62, r.width - 62); this.dir.y0 = lim(e.clientY - r.top, 62, r.height - 62); this.dir.x = e.clientX - r.left - this.dir.x0; this.dir.y = e.clientY - r.top - this.dir.y0; try { this.elDir.setPointerCapture(e.pointerId); } catch (x) { /* sem captura */ } this.mostra(); }, op);
    this.elDir.addEventListener('pointermove', e => { if (e.pointerId !== this.dir.id) return; const r = this.elDir.getBoundingClientRect(); this.dir.x = e.clientX - r.left - this.dir.x0; this.dir.y = e.clientY - r.top - this.dir.y0; const d = Math.hypot(this.dir.x, this.dir.y); if (d > 74) { const k = (d - 74) / d; this.dir.x0 += this.dir.x * k; this.dir.y0 += this.dir.y * k; this.dir.x *= 1 - k; this.dir.y *= 1 - k; } this.mostra(); }, op);
    const fim = e => { if (e.pointerId === this.dir.id) { this.dir.id = null; this.dir.x = this.dir.y = 0; this.mostra(); } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) this.elDir.addEventListener(n, fim);
    // os botões aceitam arrastar de um para outro sem levantar o dedo
    const bts = raiz.querySelector('.tq-bts'); const sob = e => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest && el.closest('.tq'); return b ? b.dataset.k : null; }; bts.addEventListener('pointerdown', e => { e.preventDefault(); const b = e.target.closest('.tq'); if (!b) return; this.bt.set(e.pointerId, b.dataset.k); if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId); this.pinta(); if (navigator.vibrate) { try { navigator.vibrate(8); } catch (x) { /* sem vibração */ } } }, op);
    addEventListener('pointermove', e => { if (!this.bt.has(e.pointerId)) return; const k = sob(e); if (k && k !== this.bt.get(e.pointerId)) { this.bt.set(e.pointerId, k); this.pinta(); } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (this.bt.delete(e.pointerId)) this.pinta(); }); raiz.addEventListener('contextmenu', e => e.preventDefault()); raiz.addEventListener('touchstart', e => e.preventDefault(), op); this.mostra();
  }
  mostra() { const D = this.dir, on = D.id !== null; this.base.classList.toggle('on', on); if (on) { this.base.style.left = D.x0 + 'px'; this.base.style.top = D.y0 + 'px'; } else { this.base.style.left = ''; this.base.style.top = ''; } this.pino.style.transform = `translate(${lim(D.x, -46, 46)}px, ${lim(D.y, -46, 46)}px)`; }
  pinta() { const s = new Set(this.bt.values()); for (const k in this.botoes) this.botoes[k].classList.toggle('ap', s.has(k)); }
  solta() { this.bt.clear(); this.dir.id = null; this.dir.x = this.dir.y = 0; this.pinta(); this.mostra(); }
  poe(o) { for (const k of this.bt.values()) o[k] = 1; const { x, y, id } = this.dir; if (id === null) return; const d = Math.hypot(x, y); if (d < 17) return; const a = Math.atan2(y, x) / RAD; if (a > -62 && a < 62) o.d = 1; if (a > 118 || a < -118) o.e = 1; if (a < -34 && a > -146 && d > 26) o.c = 1; if (a > 36 && a < 144) o.b = 1; }
  // nomes dos golpes, energia suficiente e supremo pronto
  atualiza(f) { const E = this.est, p = (k, v, fn) => { if (E[k] !== v) { E[k] = v; fn(v); } }; f.def.esp.forEach((g, i) => { const b = this.botoes['S' + (i + 1)]; p('n' + i, f.def.id + i, () => { b.firstElementChild.textContent = g.n; b.setAttribute('aria-label', g.n); }); p('o' + i, f.energia >= g.c && !f.st.silencio, v => b.classList.toggle('sem', !v)); }); p('sup', f.furia >= 100, v => { this.botoes.U.classList.toggle('sup', v); this.botoes.U.firstElementChild.textContent = v ? 'Supremo' : 'Energia'; }); }
}
