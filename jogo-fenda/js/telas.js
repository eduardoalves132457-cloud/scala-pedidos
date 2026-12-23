'use strict';
// Telas do jogo: capa, álbum de figurinhas, arenas, apresentação, programa do torneio, resultado, pausa e opções.
// Cada tela é uma função em TELAS que devolve {raiz, foco, volta, cmd, quadro, sai}.

const MUNDOS_ORDEM = ['nanquim', 'mar', 'eclipse', 'basalto', 'zenite', 'horizonte'];
const ABA = { nanquim: 'Nanquim', mar: 'Mar Partido', eclipse: 'Eclipse', basalto: 'Basalto', zenite: 'Zênite', horizonte: 'Horizonte', fenda: 'Fenda' };
const DE_ONDE = { nanquim: 'do Vale Nanquim', mar: 'do Mar Partido', eclipse: 'da Ordem do Eclipse', basalto: 'da Fronteira de Basalto', zenite: 'da Academia Zênite', horizonte: 'da Guilda do Horizonte', fenda: 'da Fenda' };
const lutadorDe = id => LUTADORES.find(f => f.id === id);
const numeroDe = id => LUTADORES.findIndex(f => f.id === id) + 1;
const densidade = () => Math.min(2, window.devicePixelRatio || 1);

// cria um elemento: faz('button', {class: 'bt', ao: aoClicar}, 'texto', outroElemento)
function faz(tag, at, ...filhos) {
  const e = document.createElement(tag); if (tag === 'button') e.type = 'button';
  for (const k in at) { const v = at[k]; if (v == null || v === false) continue; if (k === 'ao') e.addEventListener('click', v); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'estilo') { for (const p in v) e.style.setProperty(p, v[p]); } else e.setAttribute(k, v === true ? '' : v); }
  for (const f of filhos.flat(3)) if (f != null && f !== false) e.append(f); return e;
}
const botao = (txt, ao, classe = '') => faz('button', { class: 'bt ' + classe, ao }, txt);
const opcao = (txt, on, ao) => faz('button', { class: 'op', 'aria-pressed': on ? 'true' : 'false', ao }, txt);
// grupo de opções em que só uma vale
function grupo(nome, lista, valor, muda) {
  const g = faz('fieldset', { class: 'escolhas' }, faz('legend', {}, nome)); for (const [v, n] of lista) g.append(opcao(n, v === valor, e => { for (const b of g.querySelectorAll('.op')) b.setAttribute('aria-pressed', b === e.currentTarget ? 'true' : 'false'); muda(v); })); return g;
}
const nomeTecla = t => faz('kbd', {}, t);
const botaoVolta = (ao, txt = 'Voltar') => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M14 4 6 12l8 8M6 12h14'); s.append(p); return faz('button', { class: 'bt claro volta', 'aria-label': txt, ao }, s, faz('span', {}, txt)); };
function altoFalante() { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M3 9h4l6-5v16l-6-5H3zM16 8.2a5 5 0 0 1 0 7.6M18.6 5a9.4 9.4 0 0 1 0 14'); s.append(p); return s; }

// ---------- desenhos ----------
function emblema(id, px = 34) { const d = densidade(), k = tela(px * d, px * d), c = k.getContext('2d'); c.scale(d, d); c.translate(px / 2, px / 2); simboloMundo(c, id, px * .4, 30); return k; }
// figurinha: o rosto na frente do fundo do próprio supremo
const _figs = new Map();
function figurinha(def, w, h) {
  const chave = `${def.id}:${w}x${h}`; if (_figs.has(chave)) return _figs.get(chave); const k = tela(w, h), c = k.getContext('2d'), q = h / 560; c.save(); c.scale(q, q); fundoSupremo(c, w / q, 560, 96, def.sup.fundo, 1); c.restore(); desenhaRetrato(c, def, w, h, { zoom: 1.02, cx: .5, cy: .48 }); if (_figs.size > 90) _figs.delete(_figs.keys().next().value); _figs.set(chave, k); return k;
}
function copiaDe(k) { const n = tela(k.width, k.height); n.getContext('2d').drawImage(k, 0, 0); return n; }
function bonecoDe(def, trocado) { const b = new Boneco(trocado ? trocaCores(def.ap) : def.ap, def.arma, trocado ? trocaCores(def.corArma || []) : def.corArma, def.arma2); if (def.corArma2) b.corArma2 = trocado ? trocaCores(def.corArma2) : def.corArma2; b.t = 60; return b; }
const poseVitoria = def => pose(poseBase(def), def.vitoria || VITORIAS[def.estilo]);
const poseAtaque = def => { const g = GESTOS[def.esp[0].g] || GESTOS.poder; return pose(poseBase(def), g.at); };
// lutador inteiro recortado, com borda de papel, como colagem. alt = altura do desenho em pontos da tela
function recorte(def, alt, op = {}) {
  const e = alt / 300, w = Math.ceil(700 * e), h = Math.ceil(470 * e), k = tela(w, h), c = k.getContext('2d'), b = bonecoDe(def, op.trocado), P = Object.assign({}, op.pose || poseAtaque(def)), dir = op.dir || 1, px = 350, py = 425;
  for (let i = 0; i < 70; i++) b.passo(P, 0, 0, 1, op.vento === undefined ? .8 : op.vento); c.save(); c.scale(e, e); c.translate(px, py); c.scale(dir, 1); b.desenha(c); c.restore(); if (op.borda === 0) return Object.assign(k, { px: px * e, py: py * e });
  const s = tela(w, h), sc = s.getContext('2d'); sc.drawImage(k, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = op.papel || PAPEL; sc.fillRect(0, 0, w, h);
  const f = tela(w, h), fc = f.getContext('2d'), r = (op.borda || 7) * e, n = Math.ceil(lim(r * 1.5, 18, 56)); for (let i = 0; i < n; i++) fc.drawImage(s, Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r); fc.drawImage(k, 0, 0); return Object.assign(f, { px: px * e, py: py * e, hx: (px + b.S.C[0] * b.K.esc * dir) * e, hy: (py + b.S.C[1] * b.K.esc) * e });
}
// Lutador vivo dentro de um canvas: respira, comemora e faz o gesto do golpe
class Vitrine {
  constructor(canvas, op = {}) { this.k = canvas; this.op = op; this.t = 0; this.S = {}; }
  mostra(def, trocado) { if (this.def === def) return; this.def = def; this.b = bonecoDe(def, trocado); this.base = poseBase(def); this.P = misturaPose(this.base, this.base, 0, {}); this.alvo = poseVitoria(def); this.ate = this.t + 46; this.M = null; for (let i = 0; i < 40; i++) this.b.passo(this.P, 0, 0, 1, 0); }
  gesto(nome, giro) { this.M = GESTOS[nome] || GESTOS.poder; this.gt = 0; }
  mede() { const r = this.k.getBoundingClientRect(), d = densidade(), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (this.k.width !== w || this.k.height !== h) { this.k.width = w; this.k.height = h; this.fundo = null; } }
  quadro() {
    if (!this.def) return; this.t++; if (this.t % 2) return; this.mede(); const { k, def } = this, c = k.getContext('2d'), w = k.width, h = k.height, M = MUNDOS[def.mundo]; let A = this.t < this.ate ? this.alvo : this.base; if (this.M) { this.gt += 2; A = poseGolpe(this.base, this.M, this.gt, 16, 12, 18, this.S); if (this.gt > 46) this.M = null; }
    const P = misturaPose(this.P, A, this.M ? .7 : .2, this.P2 || (this.P2 = {})); this.P2 = this.P; this.P = P; P.e = A.e; P.m = A.m; const R = Object.assign({}, P); if (!this.M) { R.hy += Math.sin(this.t * .055) * 1.8; R.t += Math.sin(this.t * .055 + .8) * 1.2; } this.b.passo(R, 0, 0, 1, .3); this.b.passo(R, 0, 0, 1, .3);
    if (!this.fundo || this.fundo.id !== def.id) { const f = this.fundo = tela(w, h), g = f.getContext('2d'), q = h / 560; f.id = def.id; g.save(); g.scale(q, q); fundoSupremo(g, w / q, 560, 96, def.sup.fundo, 1); g.restore(); const s = g.createLinearGradient(0, h * .62, 0, h); s.addColorStop(0, alfa(M.fundo, 0)); s.addColorStop(1, alfa(M.fundo, .8)); g.fillStyle = s; g.fillRect(0, h * .62, w, h * .38); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.fundo, 0, 0); const e = Math.min(h / 292, w / 250); c.translate(w * .46, h * .965); elipse(c, 0, 0, 92 * e, 13 * e); c.fillStyle = 'rgba(12,6,24,.4)'; c.fill(); c.scale(e, e); this.b.desenha(c);
  }
}

// ---------- gerente das telas ----------
class Telas {
  constructor(j) { this.j = j; this.raiz = document.getElementById('telas'); this.pilha = []; this.t = 0; addEventListener('resize', () => { for (const t of this.pilha) if (t.mede) t.mede(); }); }
  get atual() { return this.pilha[this.pilha.length - 1]; }
  abre(nome, dados) { this.fechaTudo(); this.empilha(nome, dados); }
  empilha(nome, dados) {
    const a = this.atual; if (a) { a.raiz.inert = true; a.focado = document.activeElement; } const t = TELAS[nome](this.j, dados || {}, this); t.nome = nome; this.pilha.push(t); this.raiz.append(t.raiz); if (t.mede) t.mede(); if (t.depois) t.depois(); this.poeFoco(t);
  }
  poeFoco(t) { const f = t.foco && t.foco(); if (f) f.focus({ preventScroll: true }); }
  fecha() { const t = this.pilha.pop(); if (!t) return; if (t.sai) t.sai(); t.raiz.remove(); const a = this.atual; if (a) { a.raiz.inert = false; if (a.focado && a.raiz.contains(a.focado)) a.focado.focus({ preventScroll: true }); else this.poeFoco(a); } }
  fechaTudo() { while (this.pilha.length) { const t = this.pilha.pop(); if (t.sai) t.sai(); } this.raiz.replaceChildren(); }
  quadro() { this.t++; for (const t of this.pilha) if (t.quadro) t.quadro(); }
  volta() { const t = this.atual; if (!t || !t.volta) return; this.j.som.ui('uiVolta'); t.volta(); }
  cmd(c, repete) {
    const t = this.atual; if (!t || (t.cmd && t.cmd(c, repete))) return; if (c === 'volta') { this.volta(); return; } if (c === 'ok') { const a = document.activeElement; if (a && t.raiz.contains(a) && a.click) a.click(); else this.poeFoco(t); return; } if ('cbed'.includes(c)) this.anda(c);
  }
  // leva o foco para o vizinho mais próximo naquela direção
  anda(dir) {
    const T = this.atual, L = [...T.raiz.querySelectorAll('button, input')].filter(e => !e.disabled && e.offsetWidth > 0), a = document.activeElement; if (!L.includes(a)) { this.poeFoco(T); return; }
    if (a.type === 'range' && (dir === 'e' || dir === 'd')) { a.stepUp ? (dir === 'd' ? a.stepUp() : a.stepDown()) : 0; a.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const caixas = e => { const q = e.getBoundingClientRect(); return dir === 'd' ? [q.left, q.right, q.top, q.bottom] : dir === 'e' ? [-q.right, -q.left, q.top, q.bottom] : dir === 'b' ? [q.top, q.bottom, q.left, q.right] : [-q.bottom, -q.top, q.left, q.right]; }, r = caixas(a); let m = null, p = Infinity, v = null, pv = Infinity;
    for (const e of L) { if (e === a) continue; const q = caixas(e), lado = Math.max(0, q[2] - r[3], r[2] - q[3]), centro = Math.abs(q[2] - r[2]), frente = q[0] - r[0]; if (frente > 4 && q[1] - r[1] > 4) { const n = Math.max(0, q[0] - r[1]) + lado * 3 + centro * .35; if (n < p) { p = n; m = e; } } else if (frente < -4) { const n = frente + lado * 3 + centro * .35; if (n < pv) { pv = n; v = e; } } }
    const alvo = m || v; if (alvo) { alvo.focus(); this.j.som.ui('uiMove'); }
  }
}
// aviso rápido no pé da tela
let _avisoT = 0;
function avisaTela(txt) { const a = document.getElementById('aviso'); a.textContent = txt; a.classList.add('on'); clearTimeout(_avisoT); _avisoT = setTimeout(() => a.classList.remove('on'), 2600); }

const TELAS = {
  // ==================== capa ====================
  capa(j, d, T) {
    const arte = faz('div', { class: 'capa-arte', 'aria-hidden': 'true' }), M = j.modos, dado = j.d;
    const modo = (id, n, s, forte) => faz('button', { class: 'modo' + (forte ? ' forte' : ''), ao: () => j.escolheModo(id) }, faz('b', {}, n), faz('span', {}, s));
    const tn = dado.torneio, txt = faz('div', { class: 'capa-txt' }, faz('p', { class: 'l1' }, 'Torneio dos seis mundos'), faz('h1', { class: 'l2', 'aria-label': 'Fenda' }, faz('span', { class: 'corte', 'data-t': 'FENDA', 'aria-hidden': 'true' }, faz('span', {}, 'FENDA'))), faz('p', { class: 'l3' }, '60 lutadores, 13 arenas e Ninguém na final'));
    const primeiro = modo('torneio', tn ? 'Continuar torneio' : 'Torneio', tn ? `${lutadorDe(tn.id).nome} está na luta ${tn.i + 1} de 7` : 'Um rival de cada mundo. Depois, Ninguém.', 1);
    let menu, pe; const raiz = faz('section', { class: 'tela capa', 'aria-label': 'Capa' }, arte, txt, menu = faz('nav', { class: 'capa-menu', 'aria-label': 'Modos de jogo' }, primeiro, modo('rapida', 'Luta rápida', 'Você contra o computador'), modo('dois', 'Dois jogadores', j.soToque() ? 'Precisa de um controle' : 'No mesmo teclado ou com controle'), modo('equipe', 'Equipe', 'Três contra três'), modo('sobrevive', 'Sobrevivência', dado.recorde ? `Seu recorde: ${dado.recorde} seguidos` : 'Até onde você aguenta?')),
      // 'Compartilhar' só aparece quando o jogo está aberto como página do Claude, que é quem abre a janela de lá
      pe = faz('div', { class: 'capa-pe' + (document.fullscreenEnabled ? ' cheia' : '') }, botao('Treino', () => j.escolheModo('treino'), 'claro'), botao('Como jogar', () => { j.som.ui('uiOk'); T.empilha('como'); }, 'claro'), botao('Opções', () => { j.som.ui('uiOk'); T.empilha('opcoes'); }, 'claro'), document.fullscreenEnabled && botao('Tela cheia', () => j.telaCheia(), 'claro'), faz('claude-share', { hidden: true }, botao('Compartilhar', () => j.som.ui('uiOk'), 'claro'))));
    // o título fica do maior tamanho que deixa a capa inteira caber sem rolar
    const altTitulo = () => { const H = innerHeight, em_pe = innerWidth < H, v = (e, q) => parseFloat(getComputedStyle(e)[q]) || 0, sobra = raiz.clientHeight - v(raiz, 'paddingTop') - v(raiz, 'paddingBottom') - menu.offsetHeight - v(menu, 'marginTop') - pe.offsetHeight - v(pe, 'marginTop') - (em_pe ? 124 : 3); return Math.max(80, Math.min(H * (em_pe ? .24 : H < 520 ? .37 : .42), sobra)); };
    // cinco lutadores de mundos diferentes, colados um por um
    const fila = MUNDOS_ORDEM.map(m => [Math.random(), m]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(q => escolhe(LUTADORES.filter(f => f.mundo === q[1] && !_capaAnt.has(f.id)))); _capaAnt = new Set(fila.map(f => f.id)); let montada = 0;
    const monta = () => {
      arte.style.cssText = ''; if (innerWidth < innerHeight) { const y0 = txt.getBoundingClientRect().bottom, y1 = primeiro.getBoundingClientRect().top; arte.style.cssText = `top:${y0}px;height:${Math.max(90, y1 - y0 + 58)}px`; } // em pé, a turma cabe entre o título e os botões
      const r = arte.getBoundingClientRect(), H = r.height, W = r.width, em_pe = innerWidth < innerHeight; arte.replaceChildren(); const L = em_pe ? [[.33, .17, .64, 1], [.7, .15, .64, -1], [.15, .46, .78, 1], [.86, .45, .78, -1], [.5, .42, 1, 1]] : [[.46, .17, .56, 1], [.85, .15, .56, -1], [.38, .52, .6, 1], [.93, .5, .66, -1], [.65, .4, .92, 1]], u = em_pe ? Math.min(H * .94, W * .74) : Math.min(H * .78, W * .92), dn = densidade();
      fila.forEach((f, i) => { const [x, y, e, dir] = L[i], k = recorte(f, u * e * dn, { dir, borda: 8 }); k.style.cssText = `position:absolute;left:${W * x - k.hx / dn}px;top:${H * y - k.hy / dn}px;width:${k.width / dn}px;height:${k.height / dn}px;--g:${(i % 2 ? 3 : -3)}deg;animation-delay:${montada ? 0 : 80 + i * 95}ms`; k.className = montada ? '' : 'colado'; arte.append(k); }); montada = 1;
    };
    return { raiz, foco: () => primeiro, volta: null, mede() { justifica(txt, altTitulo); clearTimeout(this.q); this.q = setTimeout(monta, montada ? 160 : 0); }, depois() { j.som.musica('menu'); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => justifica(txt, altTitulo)); } };
  },

  // ==================== álbum: escolher lutador ====================
  // d: {titulo, quantos, aoEscolher(lista), volta, sorteia}
  album(j, d, T) {
    const n = d.quantos || 1, pegos = [], figs = {}; let mundo = null, sel = null, vivo = true, antes = null;
    const canvas = faz('canvas', { role: 'img' }), vit = new Vitrine(canvas), nome = faz('h3', {}), tit = faz('p', {}), bio = faz('p', { class: 'bio' }), med = faz('div', { class: 'medidas' }), pod = faz('ul', { class: 'poderes' }), ok = botao('Escolher', () => confirma());
    const abas = faz('div', { class: 'abas', role: 'tablist', 'aria-label': 'Mundos' }), pag = faz('div', { class: 'pagina', role: 'group', 'aria-label': 'Lutadores' }), vagas = n > 1 ? faz('div', { class: 'vagas', 'aria-label': 'Sua equipe' }, Array.from({ length: n }, () => faz('span', {}))) : null;
    const sorteio = botao('Sortear', () => { const L = LUTADORES.filter(f => !pegos.includes(f) && (f.id !== 'ninguem' || j.d.liberado)); mostraMundo((sel = escolhe(L)).mundo, sel.id); j.som.ui('cola'); confirma(); }, 'claro');
    const raiz = faz('section', { class: 'tela album', 'aria-label': d.titulo }, faz('header', { class: 'topo' + (n > 1 ? ' com-vagas' : '') }, d.volta && botaoVolta(() => T.volta()), faz('h2', {}, d.titulo), vagas, sorteio), faz('article', { class: 'ficha' }, faz('div', { class: 'ficha-foto' }, canvas), faz('div', { class: 'ficha-nome' }, nome, tit, bio), med, pod, ok), abas, pag);
    for (const m of [...MUNDOS_ORDEM, 'fenda']) { const a = faz('button', { class: 'aba', role: 'tab', 'aria-selected': 'false', 'aria-label': MUNDOS[m].nome, title: MUNDOS[m].nome, ao: () => { j.som.ui('uiMove'); mostraMundo(m); } }, emblema(m, 28), faz('span', {}, ABA[m])); a.m = m; abas.append(a); }
    function mostraMundo(m, id, foca) {
      const M = MUNDOS[m]; if (mundo !== m) { mundo = m; raiz.style.setProperty('--c1', M.cor); raiz.style.setProperty('--c2', M.cor2); raiz.style.setProperty('--c3', M.fundo); for (const a of abas.children) { const s = a.m === m; a.setAttribute('aria-selected', s ? 'true' : 'false'); if (s && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
        pag.replaceChildren(); const fila = []; for (const f of LUTADORES.filter(f => f.mundo === m)) { const tr = f.id === 'ninguem' && !j.d.liberado, b = figs[f.id] || (figs[f.id] = botaoFig(f)); b.classList.toggle('tranca', tr); b.classList.toggle('ouro', !!j.d.campeoes[f.id]); b.disabled = pegos.includes(f); pag.append(b); if (!b.pronta) fila.push([b, f]); } pag.append(faz('div', { class: 'selo-mundo' }, emblema(m, 54), faz('p', {}, M.nome)));
        const desenha = () => { if (!vivo || mundo !== m) return; for (let i = 0; i < 2 && fila.length; i++) { const [b, f] = fila.shift(), c = b.querySelector('canvas'), r = c.getBoundingClientRect(), dn = densidade(), k = figurinha(f, Math.max(60, Math.round(r.width * dn)), Math.max(60, Math.round(r.height * dn))); c.width = k.width; c.height = k.height; c.getContext('2d').drawImage(k, 0, 0); b.pronta = 1; const n = b.querySelector('b'); n.style.fontSize = ''; if (n.scrollWidth > n.clientWidth) n.style.fontSize = Math.max(12, parseFloat(getComputedStyle(n).fontSize) * n.clientWidth / n.scrollWidth * .98) + 'px'; } if (fila.length) requestAnimationFrame(desenha); }; requestAnimationFrame(desenha); }
      const f = id ? lutadorDe(id) : LUTADORES.find(q => q.mundo === m && !pegos.includes(q)); if (f) seleciona(f); if (foca && figs[f.id]) figs[f.id].focus({ preventScroll: true });
    }
    function botaoFig(f) {
      const b = faz('button', { class: 'fig', 'aria-pressed': 'false', 'aria-label': f.nome + ', ' + f.titulo, estilo: { '--g': ((numeroDe(f.id) * 37 % 7) - 3) * .42 + 'deg' } }, faz('canvas', { width: 60, height: 66, 'aria-hidden': 'true' }), faz('b', { class: f.nome.length > 14 ? 'longo' : null }, f.nome), faz('i', {}, String(numeroDe(f.id)))); let era = false;
      b.addEventListener('pointerdown', () => { era = sel === f; }); b.addEventListener('focus', () => { if (sel !== f) { seleciona(f); } }); b.addEventListener('click', e => { if (e.detail === 0 || era) { if (sel !== f) seleciona(f); confirma(); } else { seleciona(f); j.som.ui('cola'); } era = true; }); return b;
    }
    function seleciona(f) {
      sel = f; const tr = f.id === 'ninguem' && !j.d.liberado; for (const k in figs) figs[k].setAttribute('aria-pressed', k === f.id ? 'true' : 'false'); vit.mostra(f); canvas.setAttribute('aria-label', f.nome); canvas.style.filter = tr ? 'brightness(0)' : ''; nome.textContent = tr ? '?????' : f.nome; tit.textContent = tr ? 'Vença o torneio para colar esta figurinha.' : `${f.titulo}, ${DE_ONDE[f.mundo]}`; bio.textContent = tr ? '' : f.bio; ok.textContent = tr ? 'Ainda não' : 'Escolher ' + f.nome + (n > 1 ? ` (${pegos.length + 1} de ${n})` : ''); ok.disabled = tr;
      med.replaceChildren(...(tr ? [] : [['Vida', (f.st.vida - 870) / 260], ['Força', (f.st.forca - .76) / .44], ['Rapidez', (f.st.vel - .7) / .52], ['Defesa', (f.st.def - .94) / .13]].map(([q, v]) => faz('div', {}, q, faz('u', { role: 'img', 'aria-label': Math.round(lim(v, .08, 1) * 10) + ' de 10', estilo: { '--v': lim(v, .08, 1) * 100 + '%' } }))))); const S = f.sup;
      pod.replaceChildren(...(tr ? [] : [...f.esp, S].map((g, i) => faz('li', { class: i === 3 ? 'sup' : null }, faz('button', { class: 'ouvir', 'aria-label': `Ouvir ${g.n}`, ao: () => ouve(f, i) }, altoFalante(), faz('b', {}, g.n)), faz('small', {}, ' ' + g.d)))));
    }
    // toca o som do golpe e faz o gesto na vitrine
    function ouve(f, i) { j.som.liga(); const n = i === 3 ? 'sup:' + f.id : `esp:${f.id}:${i}`, v = `grito:${f.id}:${i === 3 ? 'supremo' : 'especial'}:0`; vit.gesto(i === 3 ? 'poder' : f.esp[i].g); if (antes) antes.para(.1); Promise.all([j.som.garante(n, 1), j.som.garante(v, 1)]).then(() => { if (!vivo) return; antes = j.som.toca(n, { fixo: 1, sala: .2, min: 0 }); j.som.toca(v, { bus: 'vozes', fixo: 1 }); }); }
    function confirma() {
      const f = sel; if (!f || (f.id === 'ninguem' && !j.d.liberado)) { j.som.ui('uiErro'); return; } pegos.push(f); j.som.ui('carimbo'); const v = `grito:${f.id}:desafio:0`; j.som.garante(v, 1).then(() => j.som.toca(v, { bus: 'vozes', fixo: 1 }));
      if (pegos.length < n) { const s = vagas.children[pegos.length - 1]; s.replaceChildren(copiaDe(figurinha(f, 88, 100))); if (figs[f.id]) figs[f.id].disabled = true; const L = LUTADORES.filter(q => q.mundo === f.mundo && !pegos.includes(q)); mostraMundo(f.mundo, (L[0] || LUTADORES[0]).id, true); return; } vivo = false; j.d.ultimo = pegos[0].id; d.aoEscolher(n > 1 ? pegos : pegos[0]);
    }
    mostraMundo((lutadorDe(d.id || j.d.ultimo) || LUTADORES[0]).mundo, (lutadorDe(d.id || j.d.ultimo) || LUTADORES[0]).id);
    return { raiz, foco: () => figs[sel.id], volta: d.volta, quadro: () => vit.quadro(), sai() { vivo = false; if (antes) antes.para(.1); }, mede() { for (const k in figs) figs[k].pronta = 0; const m = mundo; mundo = null; mostraMundo(m, sel && sel.id); },
      cmd(c) { if (c === 'ant' || c === 'prox') { const L = [...MUNDOS_ORDEM, 'fenda'], i = (L.indexOf(mundo) + (c === 'prox' ? 1 : L.length - 1)) % L.length; j.som.ui('uiMove'); mostraMundo(L[i], null, true); return true; } } };
  },

  // ==================== arenas ====================
  locais(j, d, T) {
    let sel = null; const D = j.d, L = faz('div', { class: 'postais' }), ok = botao('Lutar aqui', () => { j.som.ui('carimbo'); d.aoEscolher(sel === 'sorteio' ? escolhe(ORDEM_ARENAS) : sel); });
    const marca = id => { sel = id; for (const p of L.children) p.setAttribute('aria-pressed', p.id_ === id ? 'true' : 'false'); }; const cria = (id, n, s, desenho) => { let era = false; const b = faz('button', { class: 'postal', 'aria-pressed': 'false' }, desenho || faz('canvas', { width: 32, height: 18, 'aria-hidden': 'true' }), faz('b', {}, n), faz('span', {}, s)); b.id_ = id; b.addEventListener('pointerdown', () => { era = sel === id; }); b.addEventListener('focus', () => marca(id)); b.addEventListener('click', e => { if (e.detail === 0 || era) { marca(id); ok.click(); } else { marca(id); j.som.ui('uiOk'); } era = true; }); L.append(b); return b; };
    const sorte = tela(320, 180), sc = sorte.getContext('2d'); sc.fillStyle = FLUOR.amarelo; sc.fillRect(0, 0, 320, 180); MUNDOS_ORDEM.forEach((m, i) => { sc.fillStyle = MUNDOS[m].cor; sc.fillRect(i * 54, 0, 54, 180); }); textoCartaz(sc, '?', 160, 96, 150, { cor: '#ffffff', borda: 26 }); const b0 = cria('sorteio', 'Qualquer uma', 'O torneio escolhe', sorte);
    const fila = ORDEM_ARENAS.map(id => [cria(id, ARENAS[id].nome, MUNDOS[ARENAS[id].mundo].nome), id]); let vivo = true; const desenha = () => { if (!vivo || !fila.length) return; const [b, id] = fila.shift(), k = _minis.get(id) || miniaturaArena(id, 480, 270); _minis.set(id, k); b.querySelector('canvas').replaceWith(k); k.setAttribute('aria-hidden', 'true'); requestAnimationFrame(desenha); }; requestAnimationFrame(desenha);
    const raiz = faz('section', { class: 'tela locais grade-ponto', 'aria-label': 'Escolha a arena' }, faz('header', { class: 'topo' }, botaoVolta(() => T.volta()), faz('h2', {}, 'Escolha a arena')), L, faz('footer', { class: 'rodape' }, d.contra && grupo('Rival', DIFICULDADES.map((q, i) => [i, q.nome]), D.dif, v => { D.dif = v; j.guarda(); j.som.ui('uiOk'); }), d.rounds && grupo('Vitórias', [[1, '1'], [2, '2'], [3, '3']], D.rounds, v => { D.rounds = v; j.guarda(); j.som.ui('uiOk'); }), d.tempo && grupo('Tempo', [[60, '60'], [99, '99'], [0, 'Livre']], D.tempo, v => { D.tempo = v; j.guarda(); j.som.ui('uiOk'); }), ok));
    marca('sorteio'); return { raiz, foco: () => b0, volta: d.volta, sai() { vivo = false; } };
  },

  // ==================== apresentação: fulano contra beltrano ====================
  versus(j, d) {
    const ca = faz('canvas', { 'aria-hidden': 'true' }), cb = faz('canvas', { 'aria-hidden': 'true' }), cruz = tela(460, 460), i = faz('i', {}), estado = faz('span', {}, 'Afinando os golpes'), Ma = MUNDOS[d.a.mundo], Mb = MUNDOS[d.b.mundo], fundo = (M, g) => `linear-gradient(${g}deg, ${M.cor} 20%, ${M.fundo})`;
    const raiz = faz('section', { class: 'tela versus entra', 'aria-label': `${d.a.nome} contra ${d.b.nome}` }, faz('div', { class: 'lado a', estilo: { background: fundo(Ma, 160) } }, ca), faz('div', { class: 'lado b', estilo: { background: fundo(Mb, 200) } }, cb), faz('h2', { class: 'a' }, d.a.nome), faz('h2', { class: 'b' }, d.b.nome), cruz, faz('div', { class: 'pe' }, estado, faz('div', { role: 'progressbar', 'aria-label': 'Carregando' }, i), faz('span', {}, ARENAS[d.arena].nome))); cruz.className = 'cruz';
    const c = cruz.getContext('2d'); c.translate(230, 230); estrela(c, 8, 12, 218, 146, 15); c.fillStyle = 'rgba(12,6,18,.5)'; c.fill(); estrela(c, 0, 0, 218, 146, 15); const g = c.createLinearGradient(0, -200, 0, 200); g.addColorStop(0, FLUOR.amarelo); g.addColorStop(1, FLUOR.rosa); c.fillStyle = g; c.fill(); c.lineWidth = 13; c.strokeStyle = TINTA; c.stroke(); textoCartaz(c, 'VS', 0, 6, 150, { chapa: 'rgba(255,255,255,.75)' });
    const pinta = () => { for (const [k, f, l] of [[ca, d.a, 0], [cb, d.b, 1]]) { const r = k.getBoundingClientRect(), dn = densidade(), w = k.width = Math.max(2, Math.round((k.offsetWidth || r.width) * dn)), h = k.height = Math.max(2, Math.round((k.offsetHeight || r.height) * dn)), q = k.getContext('2d'), F = f.sup.fundo, s = h / 640; q.save(); q.scale(s, s); fundoSupremo(q, w / s, 640, 80 + l * 40, F, 1); q.restore(); q.fillStyle = alfa(MUNDOS[f.mundo].cor, .3); q.fillRect(0, 0, w, h); const em_pe = innerWidth < innerHeight, b = recorte(f, Math.min(h * 1.24, w * (em_pe ? 1.3 : 1.7)), { trocado: l && d.a.id === d.b.id, borda: 9 }); q.save(); if (l) { q.translate(w, 0); q.scale(-1, 1); } q.drawImage(b, w * (em_pe ? .42 : .47) - b.hx, h * (em_pe ? .42 : .37) - b.hy); q.restore(); } };
    return { raiz, foco: null, volta: null, mede: pinta, progresso(v) { i.style.width = Math.round(v * 100) + '%'; }, cmd() { return true; } };
  },

  // ==================== programa do torneio ====================
  programa(j, d, T) {
    const tn = j.d.torneio, eu = lutadorDe(tn.id), L = [...tn.rivais, 'ninguem'], arte = faz('canvas', { role: 'img', 'aria-label': eu.nome }), vit = new Vitrine(arte), ok = botao('Lutar contra ' + lutadorDe(L[tn.i]).nome, () => { j.som.ui('carimbo'); d.lutar(); });
    const raiz = faz('section', { class: 'tela programa', 'aria-label': 'Programa do torneio' }, faz('header', { class: 'topo' }, botaoVolta(() => T.volta(), 'Sair'), faz('h2', {}, 'Programa do torneio')), faz('ol', { class: 'lutas' }, L.map((id, i) => { const f = lutadorDe(id); return faz('li', { class: i < tn.i ? 'foi' : i === tn.i ? 'agora' : null, 'aria-current': i === tn.i ? 'step' : null }, emblema(f.mundo, 42), faz('b', {}, f.nome), faz('span', {}, i < tn.i ? 'Vencido' : MUNDOS[f.mundo].nome)); })), faz('div', { class: 'arte' }, arte), faz('footer', { class: 'rodape' }, botao('Desistir do torneio', () => { j.som.ui('uiVolta'); j.d.torneio = null; j.guarda(); j.capa(); }, 'claro'), ok));
    vit.mostra(eu); return { raiz, foco: () => ok, volta: () => j.capa(), quadro: () => vit.quadro(), depois() { j.som.musica('menu'); } };
  },

  // ==================== resultado ====================
  // d: {titulo, f, frase, texto, numeros: [[rótulo, valor]], botoes: [[texto, fn]], ouro}
  fimluta(j, d) {
    const arte = faz('div', { class: 'arte', 'aria-hidden': 'true' }), M = MUNDOS[d.f.mundo], bs = d.botoes.map(([t, fn], i) => botao(t, () => { j.som.ui('uiOk'); fn(); }, i ? 'claro' : ''));
    const raiz = faz('section', { class: 'tela fimluta grade-ponto' + (d.ouro ? ' campeao' : ''), estilo: { '--c1': M.cor }, 'aria-label': 'Resultado' }, arte, faz('div', { class: 'dados' }, faz('h2', {}, d.titulo), d.texto && faz('p', { class: 'texto' }, d.texto), d.frase && faz('blockquote', {}, `“${d.frase}”`), d.numeros && faz('dl', { class: 'numeros' }, d.numeros.map(([r, v]) => faz('div', {}, faz('dd', {}, v), faz('dt', {}, r)))), faz('div', { class: 'acoes' }, bs)));
    const pinta = () => { arte.style.height = ''; if (innerWidth < innerHeight) arte.style.height = Math.max(120, raiz.querySelector('.dados').getBoundingClientRect().top - 2) + 'px'; const r = arte.getBoundingClientRect(), dn = densidade(); arte.replaceChildren(); if (d.ouro) { const h = Math.min(r.height * .78, r.width * .98), w = h * .76, q = faz('div', { class: 'fig ouro grande', estilo: { width: w + 'px', height: h + 'px' } }, copiaDe(figurinha(d.f, Math.round(w * .92 * dn), Math.round(h * .84 * dn))), faz('b', {}, d.f.nome), faz('i', {}, String(numeroDe(d.f.id)))); arte.append(q); return; } const alt = Math.min(r.height * 1.02, r.width * 1.1), k = recorte(d.f, alt * dn, { pose: d.triste ? pose(poseBase(d.f), CORPO.tonto) : poseVitoria(d.f), trocado: d.trocado, borda: 9 }); k.style.cssText = `position:absolute;left:${r.width * .48 - k.px / dn}px;top:${r.height * .97 - k.py / dn}px;width:${k.width / dn}px;height:${k.height / dn}px`; arte.append(k); };
    return { raiz, foco: () => bs[0], volta: d.volta || null, mede: pinta };
  },

  // ==================== pausa ====================
  pausa(j, d, T) {
    const C = j.cfg, ok = botao('Continuar', () => j.continua()), raiz = faz('section', { class: 'tela sobre', role: 'dialog', 'aria-label': 'Pausa' }, faz('div', { class: 'folha estreita amarela' }, faz('h2', {}, 'Pausa'), ok, botao('Golpes', () => { j.som.ui('uiOk'); T.empilha('golpes'); }, 'claro'), C.treino && grupo('O rival', [['parado', 'Parado'], ['defende', 'Defende'], ['pula', 'Pula'], ['luta', 'Luta']], C.boneco, v => { C.boneco = v; j.som.ui('uiOk'); }), botao('Opções', () => { j.som.ui('uiOk'); T.empilha('opcoes'); }, 'claro'), !C.torneio && botao('Recomeçar', () => { j.som.ui('uiOk'); j.recomeca(); }, 'claro'), botao(C.torneio ? 'Sair e continuar depois' : 'Sair da luta', () => { j.som.ui('uiVolta'); j.saiDaLuta(); }, 'claro')));
    return { raiz, foco: () => ok, volta: () => j.continua() };
  },
  golpes(j, d, T) {
    const l = j.luta, quem = l.f.filter((f, i) => i === 0 || j.cfg.dois), ok = botao('Voltar', () => T.volta());
    const linhaGolpe = (g, tecla, custo) => faz('li', {}, nomeTecla(tecla), faz('div', {}, faz('b', {}, g.n), faz('p', {}, `${g.d} ${custo}`)));
    const ficha = (f, q) => { const N = j.nomesTeclas(q), G = f.def.esp.map((g, i) => linhaGolpe(g, N[2 + i], `Gasta ${g.c} de energia.`)); G.push(linhaGolpe(f.def.sup, N[5], 'Precisa da barra rosa cheia.')); return faz('div', {}, faz('h2', {}, f.def.nome), faz('ul', { class: 'golpes' }, G)); };
    const raiz = faz('section', { class: 'tela sobre', role: 'dialog', 'aria-label': 'Golpes' }, faz('div', { class: 'folha' }, faz('div', { class: 'duas' }, quem.map(ficha)), faz('div', { class: 'fecho' }, ok)));
    return { raiz, foco: () => ok, volta: () => T.fecha() };
  },
  opcoes(j, d, T) {
    const D = j.d, V = D.vol, ok = botao('Pronto', () => T.volta()), regua = (n, k) => { const v = faz('span', {}, String(Math.round(V[k] * 100))), r = faz('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(V[k] * 100), 'aria-label': n, oninput: e => { V[k] = e.target.value / 100; v.textContent = e.target.value; j.som.vol = V; j.som.volumes(); j.guarda(); if (k === 'efeitos' || k === 'geral') j.som.ui('uiOk'); if (k === 'vozes') { const g = `grito:${D.ultimo || 'isao'}:leve:0`; j.som.garante(g, 1).then(() => j.som.toca(g, { bus: 'vozes', min: .2 })); } } }); return faz('label', { class: 'regua' }, faz('b', {}, n), r, v); };
    const raiz = faz('section', { class: 'tela sobre', role: 'dialog', 'aria-label': 'Opções' }, faz('div', { class: 'folha' }, faz('h2', {}, 'Opções'), regua('Volume geral', 'geral'), regua('Golpes', 'efeitos'), regua('Vozes', 'vozes'), regua('Música', 'musica'), grupo('Narrador', [[true, 'Ligado'], [false, 'Desligado']], V.narrador, v => { V.narrador = v; j.som.vol = V; j.guarda(); j.som.ui('uiOk'); if (v) j.som.fala('Round 1'); else j.som.cala(); }), grupo('Clarões e tremores', [[false, 'Normais'], [true, 'Suaves']], D.calmo, v => { D.calmo = v; if (j.cena) j.cena.fx.calmo = v; j.guarda(); j.som.ui('uiOk'); }), grupo('Rival do computador', DIFICULDADES.map((q, i) => [i, q.nome]), D.dif, v => { D.dif = v; j.guarda(); j.som.ui('uiOk'); }), !j.soToque() && grupo('Teclado', [['wasd', 'WASD e J K'], ['setas', 'Setas e Z X']], D.esquema, v => { D.esquema = v; j.ctl.esquema = v; j.guarda(); j.som.ui('uiOk'); if (j.placar) j.poeTeclas(); }), faz('div', { class: 'fecho' }, ok)));
    return { raiz, foco: () => ok, volta: () => T.fecha() };
  },
  como(j, d, T) {
    const t = j.soToque(), N = t ? null : TECLADOS[j.d.esquema].rot, k = (...L) => faz('span', {}, L.map(nomeTecla)), par = (a, b) => faz('li', {}, a, faz('span', {}, b)), ok = botao('Entendi', () => T.volta());
    const L = t ? [['Direcional', 'Andar, pular (para cima) e abaixar'], ['Leve', 'Golpe rápido. Aperte várias vezes para emendar'], ['Forte', 'Golpe que derruba'], ['Amarelos', 'Os três golpes especiais. Gastam a barra azul'], ['Energia', 'Segure para encher a barra azul. Com a barra rosa cheia vira Supremo'], ['Guarda', 'Defende. Com um lado, esquiva. Com Leve, agarra']].map(([a, b]) => par(faz('b', {}, a), b))
      : [par(k(...TECLADOS[j.d.esquema].anda.split(' ')), 'Andar, pular e abaixar. Dois toques para o lado: correr'), par(k(N[0]), 'Golpe leve. Aperte várias vezes para emendar'), par(k(N[1]), 'Golpe forte. Com baixo, joga o rival para o alto'), par(k(N[2], N[3], N[4]), 'Os três golpes especiais. Gastam a barra azul'), par(k(N[5]), 'Segure para encher a barra azul. Com a barra rosa cheia, solta o supremo'), par(k(N[6]), 'Defende. Junto com um lado, esquiva. Junto com o leve, agarra'), par(k('Esc'), 'Pausa e lista de golpes')];
    const extra = [faz('p', {}, 'Apanhando sem parar? Aperte a guarda com pelo menos metade da barra azul e você troca de lugar com o golpe.'), faz('p', {}, 'Quem só defende perde a guarda. Agarre quem não sai da defesa.')], dois = !t && faz('div', {}, faz('b', { class: 'sub' }, 'Segundo jogador'), faz('p', {}, 'Setas para andar e teclado numérico: 1 leve, 2 forte, 4 5 6 especiais, 3 energia e supremo, 0 guarda. Controles de videogame também funcionam.'));
    return { raiz: faz('section', { class: 'tela sobre', role: 'dialog', 'aria-label': 'Como jogar' }, faz('div', { class: 'folha' }, faz('h2', {}, 'Como jogar'), faz('ul', { class: 'teclas' + (t ? ' dedo' : '') }, L), extra, dois, faz('div', { class: 'fecho' }, ok))), foco: () => ok, volta: () => T.fecha() };
  }
};
let _capaAnt = new Set(); const _minis = new Map();
// cartaz: cada linha ocupa a largura toda, como nos cartazes de rua
function justifica(raiz, altMax) {
  const W = raiz.clientWidth; if (!W) return; let H = 0; const L = [...raiz.children]; for (const e of L) { e.style.fontSize = '60px'; const w = e.getBoundingClientRect().width || 1; e.tam = 60 * W / w; H += e.tam * (e.classList.contains('l2') ? .98 : 1.02); } const q = Math.min(1, altMax() / H); for (const e of L) e.style.fontSize = e.tam * q + 'px';
}
