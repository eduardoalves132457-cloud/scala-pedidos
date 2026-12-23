'use strict';
// O jogo: guarda as opções, cuida dos modos (torneio, luta rápida, dois jogadores, equipe, sobrevivência, treino) e do laço principal.

const CHAVE = 'fenda-torneio';
const PADRAO = () => ({ vol: { geral: .9, efeitos: 1, vozes: .9, musica: .7, narrador: !/iPhone|iPad|iPod/.test(navigator.userAgent) }, dif: 1, rounds: 2, tempo: 99, calmo: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), esquema: 'wasd', liberado: false, campeoes: {}, recorde: 0, torneio: null, ultimo: 'isao' });
const QUADRO_MS = 1000 / 60;

class Jogo {
  constructor(salvo) {
    const base = PADRAO(), d = this.d = Object.assign(base, salvo); d.vol = Object.assign(PADRAO().vol, salvo && salvo.vol); if (d.torneio && (!lutadorDe(d.torneio.id) || !Array.isArray(d.torneio.rivais))) d.torneio = null; if (!lutadorDe(d.ultimo)) d.ultimo = 'isao';
    this.canvas = document.getElementById('cena'); this.palco = document.getElementById('palco'); this.elToque = document.getElementById('toque'); this.btPausa = document.getElementById('pausar');
    this.som = new Som({ vol: d.vol }); this.ctl = new Controles(); this.ctl.esquema = d.esquema; this.ctl.menu = (c, r) => this.telas.cmd(c, r); this.ctl.pausar = () => this.pausa(); this.telas = new Telas(this); this.q = 1; this.ant = 0; this.acum = 0; this.luta = null; this.cfg = null; this.pausado = false; this.lentos = 0; this.piso = 0; this.medias = [];
    this.btPausa.addEventListener('click', () => this.pausa()); const acorda = () => this.som.liga(); for (const n of ['pointerdown', 'pointerup', 'keydown', 'click', 'touchend']) addEventListener(n, acorda, { capture: true, passive: true });
    addEventListener('resize', () => this.redimensiona()); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.luta && !this.pausado) this.pausa(); this.som.pausa(true); } else this.som.pausa(false); });
  }
  guarda() { try { localStorage.setItem(CHAVE, JSON.stringify(this.d)); } catch (e) { /* sem gravação neste navegador */ } }
  soToque() { return (this.ctl.usouToque || (window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches)) && this.ctl.usou !== 'teclado' && this.ctl.usou !== 'controle' || (window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches && !this.ctl.pads().length); }
  telaCheia() { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen({ navigationUI: 'hide' })).catch(() => avisaTela('O navegador não deixou abrir em tela cheia.')); }
  capa() { this.para(); this.telas.abre('capa'); }

  // ---------- modos ----------
  escolheModo(m) {
    const T = this.telas, D = this.d, capa = () => this.capa(), base = () => ({ vitorias: D.rounds, tempo: D.tempo, n: DIFICULDADES[D.dif].n }); this.som.ui('uiOk');
    if (m === 'torneio') { if (D.torneio) return this.programa(); T.abre('album', { titulo: 'Quem vai ao torneio?', volta: capa, aoEscolher: f => { this.novoTorneio(f); this.programa(); } }); return; }
    if (m === 'rapida') { const vai = () => T.abre('album', { titulo: 'Escolha seu lutador', volta: capa, aoEscolher: a => { const rival = () => T.abre('album', { titulo: 'Contra quem?', volta: vai, id: this.sorteia([a.id]).id, aoEscolher: b => { D.ultimo = a.id; this.guarda(); T.abre('locais', { contra: 1, rounds: 1, tempo: 1, volta: rival, aoEscolher: ar => this.carrega(Object.assign(base(), { modo: m, a, b, arena: ar })) }); } }); rival(); } }); vai(); return; }
    if (m === 'dois') { if (this.soToque() && !this.ctl.pads().length) { avisaTela('Conecte um controle ou teclado para jogar em dois.'); this.som.ui('uiErro'); return; } const vai = () => T.abre('album', { titulo: 'Jogador 1, escolha', volta: capa, aoEscolher: a => { const seg = () => T.abre('album', { titulo: 'Jogador 2, escolha', volta: vai, aoEscolher: b => T.abre('locais', { rounds: 1, tempo: 1, volta: seg, aoEscolher: ar => this.carrega(Object.assign(base(), { modo: m, a, b, arena: ar, dois: true })) }) }); seg(); } }); vai(); return; }
    if (m === 'equipe') { const vai = () => T.abre('album', { titulo: 'Escolha três', quantos: 3, volta: capa, aoEscolher: L => { const R = []; while (R.length < 3) R.push(this.sorteia([...L, ...R].map(f => f.id))); T.abre('locais', { contra: 1, tempo: 1, volta: vai, aoEscolher: ar => this.carrega(Object.assign(base(), { modo: m, a: L[0], b: R[0], arena: ar, vitorias: 3, equipes: [L, R] })) }); } }); vai(); return; }
    if (m === 'sobrevive') { T.abre('album', { titulo: 'Quem aguenta mais?', volta: capa, aoEscolher: a => { const fila = this.filaRivais(a.id); this.carrega({ modo: m, a, b: fila[0], arena: escolhe(ORDEM_ARENAS), vitorias: 1e6, tempo: 99, n: Math.max(.12, DIFICULDADES[D.dif].n - .2), fila, venceu: 0 }); } }); return; }
    if (m === 'treino') { const vai = () => T.abre('album', { titulo: 'Quem vai treinar?', volta: capa, aoEscolher: a => { const rival = () => T.abre('album', { titulo: 'Quem apanha?', volta: vai, id: this.sorteia([a.id]).id, aoEscolher: b => { D.ultimo = a.id; this.carrega({ modo: m, a, b, arena: arenasDoMundo(a.mundo)[0], treino: true, vitorias: 1, tempo: 0, n: DIFICULDADES[D.dif].n, boneco: 'parado' }); } }); rival(); } }); vai(); }
  }
  sorteia(fora = []) { return escolhe(LUTADORES.filter(f => !fora.includes(f.id) && (f.id !== 'ninguem' || this.d.liberado))); }
  filaRivais(eu) { return LUTADORES.filter(f => f.id !== eu && f.id !== 'ninguem').map(f => [Math.random(), f]).sort((a, b) => a[0] - b[0]).map(q => q[1]).concat(lutadorDe('ninguem')); }

  // ---------- torneio ----------
  novoTorneio(f) { const mundos = MUNDOS_ORDEM.filter(m => m !== f.mundo).map(m => [Math.random(), m]).sort((a, b) => a[0] - b[0]).map(q => q[1]); if (MUNDOS_ORDEM.includes(f.mundo)) mundos.push(f.mundo); this.d.torneio = { id: f.id, i: 0, rivais: mundos.map(m => escolhe(LUTADORES.filter(q => q.mundo === m && q.id !== f.id)).id) }; this.guarda(); }
  programa() { this.para(); this.telas.abre('programa', { lutar: () => this.lutaTorneio() }); }
  lutaTorneio() {
    const D = this.d, tn = D.torneio, a = lutadorDe(tn.id), chefe = tn.i >= 6, b = chefe ? lutadorDe('ninguem') : lutadorDe(tn.rivais[tn.i]), n = lim(DIFICULDADES[D.dif].n + (tn.i - 2) * .05 + (chefe ? .06 : 0), .04, 1);
    this.carrega({ modo: 'torneio', torneio: true, a, b, arena: chefe ? 'fenda' : escolhe(arenasDoMundo(b.mundo)), vitorias: D.rounds, tempo: 99, n, titulo: chefe ? 'Final' : `Luta ${tn.i + 1}`, sub: chefe ? 'contra Ninguém' : MUNDOS[b.mundo].nome });
  }

  // ---------- começar uma luta ----------
  carrega(cfg) {
    this.para(); this.cfg = cfg; const T = this.telas, som = this.som, defs = cfg.equipes ? [...cfg.equipes[0], ...cfg.equipes[1]] : cfg.fila ? [cfg.a, cfg.b, cfg.fila[1]] : [cfg.a, cfg.b], mus = ARENAS[cfg.arena].mundo; T.abre('versus', cfg); som.paraMusica(.5); som.toca('vs', { bus: 'ui' }); const t0 = performance.now(), eu = this.vez = {}; let feito = false; const carga = som.prepara(defs, cfg.arena, mus);
    setTimeout(() => { if (this.vez !== eu) return; this.redimensiona(); const S = lim(this.canvas.width / 1250, .5, 1.25); this.arenaPronta = this.arenaPronta && this.arenaPronta.id === cfg.arena && Math.abs(this.arenaPronta.S - S) < .12 ? this.arenaPronta : new Arena(cfg.arena, S); feito = true; }, 120);
    this.espera = () => { if (this.vez !== eu) return; const t = performance.now() - t0, p = carga.total ? carga.prontos() / carga.total : 1; if (T.atual && T.atual.progresso) T.atual.progresso(Math.min(1, .1 + .9 * Math.min(p, t / 1500))); if (feito && ((p >= 1 && t > 1900) || t > 14000)) { this.espera = null; this.comecaLuta(); } };
  }
  comecaLuta() {
    const cfg = this.cfg, D = this.d, T = this.telas, l = this.luta = new Luta({ a: cfg.a, b: cfg.b, vitorias: cfg.vitorias, tempo: cfg.tempo, treino: cfg.treino, semente: Math.floor(Math.random() * 1e9), entreRounds: cfg.equipes || cfg.fila ? q => this.entreRounds(q) : null }); this.pausado = false; this.som.zera();
    if (cfg.equipes) cfg.vagas = cfg.equipes.map(L => L.map(def => ({ def, mundo: def.mundo, fora: false }))); this.placar = new Placar(null, { equipes: cfg.vagas, titulo: cfg.titulo, sub: cfg.sub, textoRound: cfg.equipes || cfg.fila ? q => this.textoRound(q) : null }); this.cena = new Cena(this.canvas, l, this.arenaPronta, { som: this.som, calmo: D.calmo, placar: this.placar }); this.placar.cena = this.cena; this.som.V = this.cena.V;
    this.ia = cfg.dois ? [null, null] : [null, new IA(l, 1, cfg.n, Math.floor(Math.random() * 1e6))]; if (cfg.demo) this.ia[0] = new IA(l, 0, cfg.n, 5); this.marcaHumanos(); this.conta = { dano: [0, 0], combo: [0, 0], quadros: 0 }; this.poeTeclas(); T.fechaTudo(); this.ctl.pres.clear(); this.ctl.jogo = true; this.mostraToque(); this.btPausa.hidden = false; this.redimensiona(); this.som.musica(ARENAS[cfg.arena].mundo); this.som.ambiente(cfg.arena); this.acum = 0; if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  marcaHumanos() { this.luta.f.forEach((f, i) => { f.humano = this.cfg.dois || i === 0; }); }
  nomesTeclas(i) { const C = this.ctl; if (this.cfg && this.cfg.dois) { const P = C.pads().length; return (i ? P >= 1 : P >= 2) ? PAD_ROT : (i ? TECLADOS.p2 : TECLADOS.wasd).rot; } if (this.soToque()) return ['Leve', 'Forte', '1', '2', '3', 'Supremo', 'Guarda']; return C.usou === 'controle' ? PAD_ROT : TECLADOS[C.esquema].rot; }
  poeTeclas() { if (this.placar) this.placar.op.teclas = this.soToque() ? null : [this.nomesTeclas(0), this.cfg.dois ? this.nomesTeclas(1) : null]; }
  mostraToque() { const sim = !!this.luta && this.soToque() && !this.cfg.dois; if (sim && !this.ctl.toque) this.ctl.toque = new Toque(this.elToque); this.elToque.hidden = !sim; document.body.classList.toggle('com-toque', sim); if (this.ctl.toque) { this.ctl.toque.est = {}; this.ctl.toque.solta(); } }
  recomeca() { const c = this.cfg; if (c.equipes) { c.a = c.equipes[0][0]; c.b = c.equipes[1][0]; } if (c.fila) { c.fila = this.filaRivais(c.a.id); c.b = c.fila[0]; c.venceu = 0; } this.som.abafa(false); this.carrega(c); }
  para() { this.vez = null; this.espera = null; this.luta = this.cena = this.placar = null; this.pausado = false; this.ctl.jogo = false; this.elToque.hidden = true; this.btPausa.hidden = true; this.som.abafa(false); this.som.ambiente(null); this.som.zera(); this.som.cala(); }
  saiDaLuta() { if (this.cfg.torneio) this.programa(); else this.capa(); }
  pausa() { if (!this.luta || this.pausado || this.luta.fase === 'fim') return; this.pausado = true; this.ctl.jogo = false; this.elToque.hidden = true; this.btPausa.hidden = true; if (this.ctl.toque) this.ctl.toque.solta(); this.som.abafa(true); this.som.ui('uiOk'); this.telas.abre('pausa'); }
  continua() { if (!this.luta) return; this.telas.fechaTudo(); this.pausado = false; this.som.abafa(false); this.ctl.pres.clear(); this.ctl.jogo = true; this.btPausa.hidden = false; this.poeTeclas(); this.mostraToque(); this.redimensiona(); this.ant = 0; this.acum = 0; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }

  // ---------- equipe e sobrevivência: quem entra depois do nocaute ----------
  entreRounds(l) {
    const c = this.cfg, v = l.vencedor, vidas = l.f.map(f => f.vidaMax); if (v >= 0) vidas[v] = Math.min(l.f[v].vidaMax, l.f[v].vida + l.f[v].vidaMax * (c.fila ? .22 : .16)); const entra = (lado, def) => { const n = l.troca(lado, def); this.cena.troca(lado); this.placar.troca(lado); this.som.pend[lado] = this.som.atual[lado] = null; this.som.cheia[lado] = false; vidas[lado] = n.vidaMax; };
    if (c.fila) { if (v !== 0) return false; c.venceu++; c.b = c.fila[c.venceu % c.fila.length]; entra(1, c.b); this.ia[1].n = Math.min(.97, c.n + c.venceu * .055); this.som.prepara([c.a, c.b, c.fila[(c.venceu + 1) % c.fila.length]], c.arena, ARENAS[c.arena].mundo); }
    else for (const lado of [0, 1]) if (v !== lado) { const q = c.vagas[lado], i = q.findIndex(x => !x.fora); if (i >= 0) q[i].fora = true; const p = q.find(x => !x.fora); if (p) entra(lado, p.def); } this.marcaHumanos(); return vidas;
  }
  textoRound(l) { const c = this.cfg; return c.fila ? { txt: `Rival ${c.venceu + 1}`, sub: l.f[1].def.nome } : { txt: l.round === 1 ? 'Três contra três' : 'Próximo!', sub: `${l.f[0].def.nome} contra ${l.f[1].def.nome}` }; }

  // ---------- fim da luta ----------
  acabou() {
    const l = this.luta, c = this.cfg, D = this.d, q = this.conta, g = l.ganhou, w = l.f[g], p = l.f[1 - g], T = this.telas, seg = Math.round(q.quadros / 60), som = this.som, numeros = [['de dano', String(Math.round(q.dano[c.dois ? g : 0]))], ['golpes seguidos', String(q.combo[c.dois ? g : 0])], ['de luta', `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`]];
    const dados = { f: w.def, trocado: w.trocado, titulo: `${w.def.nome} venceu`, frase: w.def.frase, numeros, volta: () => this.saiDaLuta() }, capa = ['Voltar à capa', () => this.capa()], outra = ['Trocar lutadores', () => this.escolheModo(c.modo)]; this.para(); this.cfg = c; if (c.dois || g === 0) som.musica('vitoria', { seco: 1 }); else som.musica('derrota', { seco: 1 });
    if (c.torneio) {
      const tn = D.torneio; if (g === 0) { tn.i++; if (tn.i > 6) { D.torneio = null; const estreia = !D.liberado; D.liberado = true; D.campeoes[c.a.id] = 1; this.guarda(); som.musica('campeao', { seco: 1 }); T.abre('fimluta', { f: c.a, ouro: 1, titulo: `${c.a.nome} venceu o torneio`, texto: finalDe(c.a), frase: null, botoes: [['Voltar à capa', () => this.capa()]], volta: () => this.capa() }); avisaTela(estreia ? 'Figurinha dourada! E Ninguém entrou no álbum.' : 'Figurinha dourada colada no álbum!'); return; } this.guarda(); dados.botoes = [['Próxima luta', () => this.programa()]]; } else dados.botoes = [['Tentar de novo', () => this.lutaTorneio()], ['Sair', () => this.programa()]];
    } else if (c.fila) { const n = c.venceu, novo = n > D.recorde; if (novo) { D.recorde = n; this.guarda(); } Object.assign(dados, { f: c.a, trocado: 0, triste: 1, frase: null, titulo: n === 0 ? 'Não foi desta vez' : n === 1 ? 'Um rival vencido' : `${n} rivais vencidos`, texto: novo ? 'É o seu novo recorde.' : `Seu recorde é ${D.recorde}. ${p ? w.def.nome : 'O último rival'} segurou você.` }); dados.botoes = [['Tentar de novo', () => this.recomeca()], outra, capa]; }
    else { if (c.equipes) dados.titulo = g === 0 ? 'Sua equipe venceu' : 'A equipe rival venceu'; dados.botoes = [['Revanche', () => this.recomeca()], outra, capa]; } T.abre('fimluta', dados);
  }

  // ---------- tamanho da tela ----------
  redimensiona() {
    const w = innerWidth, h = innerHeight, toque = !this.elToque.hidden, em_pe = toque && h > w, hc = em_pe ? Math.round(lim(h * .4, 210, 380)) : 0; this.palco.style.bottom = hc + 'px'; this.elToque.style.setProperty('--hc', hc + 'px'); const et = em_pe ? lim(Math.min((w - 162) / 222, (hc - 14) / 266), .7, 1.35) : lim(Math.min((w * .42) / 330, (h * .62) / 232), .6, 1.12); this.elToque.style.setProperty('--et', et.toFixed(3));
    const H = h - hc, dpr = Math.min(window.devicePixelRatio || 1, 2), teto = this.soToque() ? 1.05e6 : 2.1e6, k = Math.min(dpr, Math.sqrt(teto / Math.max(1, w * H))) * this.q, W2 = Math.max(320, Math.round(w * k)), H2 = Math.max(240, Math.round(H * k)); if (this.canvas.width !== W2 || this.canvas.height !== H2) { this.canvas.width = W2; this.canvas.height = H2; if (this.cena) { this.cena.medeTela(); this.cena.camera(1); if (this.pausado) { this.cena.desenha(); this.placar.desenha(); } } }
    if (this.cena) { const q = this.cena.retratoTela ? w / 640 : Math.min(H / 720, w / 1080); this.btPausa.style.top = `calc(env(safe-area-inset-top, 0px) + ${Math.round(112 * q + 4)}px)`; }
  }
  // desenha mais devagar que a tela? baixa a resolução; se não adiantar, volta atrás
  adapta(dt) {
    if (dt > 120) return; const M = this.medias; M.push(dt); if (M.length < 50) return; const m = M.slice().sort((a, b) => a - b)[25]; M.length = 0; if (this.prova) { if (m > this.prova.m * .93) { this.q = this.prova.q; this.travado = (this.travado || 0) + 1; this.redimensiona(); } this.prova = null; return; } if (m > 21 && this.q > .5 && (this.travado || 0) < 2) { this.prova = { m, q: this.q }; this.q = Math.max(.5, this.q * .8); this.redimensiona(); }
  }

  // ---------- laço principal ----------
  entradas() {
    const l = this.luta, c = this.cfg, C = this.ctl, e = [this.ia[0] ? this.ia[0].entrada() : C.le(0, { dois: c.dois }), null]; if (c.dois) e[1] = C.le(1, { dois: true }); else if (c.treino && c.boneco !== 'luta') { const t = l.t % 90; e[1] = Object.assign({}, VAZIO, c.boneco === 'defende' ? { G: 1 } : c.boneco === 'pula' ? { c: t < 4 ? 1 : 0 } : null); } else e[1] = this.ia[1].entrada(); return e;
  }
  passo() {
    const l = this.luta, c = this.cfg, e = this.entradas(); if (c.treino && !l.cinema) { const f = l.f[0]; if (l.t > 200) f.furia = 100; f.energia = Math.max(f.energia, 60); } l.passo(e[0], e[1]); for (const v of l.eventos) { const d = v.d; if (v.n === 'acerto' && d.v && d.dano) this.conta.dano[1 - d.v.lado] += d.dano; else if (v.n === 'combo') this.conta.combo[d.a.lado] = Math.max(this.conta.combo[d.a.lado], d.n); } if (l.fase === 'luta') this.conta.quadros++;
    this.som.passoLuta(l); this.cena.passo(); this.placar.passo(); if (this.ctl.toque && !this.elToque.hidden) this.ctl.toque.atualiza(l.f[0]); return l.fase !== 'fim';
  }
  quadro(t) {
    requestAnimationFrame(q => this.quadro(q)); let dt = this.ant ? t - this.ant : QUADRO_MS; this.ant = t; if (dt < 0 || dt > 250) dt = QUADRO_MS; if (Math.abs(dt - QUADRO_MS) < 2.6) dt = QUADRO_MS; this.ctl.quadro(); this.telas.quadro(); if (this.espera) this.espera(); this.som.passo(this.luta ? 3 : this.espera ? 26 : 9); const l = this.luta; if (!l || this.pausado) return;
    this.adapta(dt); this.acum += dt * (l.lento && l.tf < 64 ? .42 : 1); let n = 0; while (this.acum >= QUADRO_MS - .01 && n < 4) { this.acum -= QUADRO_MS; n++; if (!this.passo()) { this.acabou(); return; } } if (n === 4) this.acum = 0; if (n) { this.cena.desenha(); this.placar.desenha(); }
  }
}
const finalDe = f => (typeof FINAIS !== 'undefined' && FINAIS[f.id]) || 'A Fenda se fechou atrás de quem venceu. Do outro lado, os seis mundos pararam para olhar.';

// ---------- partida ----------
let jogo = null;
(function () {
  let salvo = null; try { salvo = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { salvo = null; } const quente = window.claude && window.claude.hot;
  const inicia = dados => { if (jogo) return; jogo = new Jogo(salvo || (dados && dados.fenda) || {}); if (quente && quente.snapshot) quente.snapshot(() => ({ fenda: jogo.d })); const vai = () => { jogo.som.comeca(); jogo.som.garante('musica:menu', 3); jogo.capa(); requestAnimationFrame(t => jogo.quadro(t)); }; if (document.fonts && document.fonts.load) Promise.race([Promise.all(['40px "Dela Gothic One"', '900 40px "Sofia Sans Extra Condensed"', '700 40px "Sofia Sans Extra Condensed"', '600 18px "Sofia Sans Condensed"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]).then(vai, vai); else vai(); };
  if (quente && quente.ready) quente.ready(inicia); else inicia(quente && quente.data);
})();
