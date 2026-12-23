'use strict';
/* Junta tudo: a partida (EST), metas, melhorias, salvamento e o laço principal. */

const MELHORIAS = {
  folego: ['Pulmão de ferro', 'Fôlego máximo sobe de 100 para 135.'], couro: ['Casca grossa', 'Vida máxima sobe de 100 para 130.'], mao: ['Mão pesada', 'Golpes de perto causam 30% mais dano.'], mira: ['Olho bom', 'Tiros mais certeiros e 25% mais dano na cabeça.'],
  leve: ['Pé leve', 'Você faz quase metade do barulho.'], carregador: ['Costas largas', 'Carrega 12 kg a mais.'], estomago: ['Estômago forte', 'Fome e sede demoram mais. Comida ruim não faz mal.'], faro: ['Bom faro', 'Encontra mais coisas ao vasculhar.'],
  rapido: ['Mão rápida', 'Recarrega, vasculha e faz curativo 38% mais rápido.'], marceneiro: ['Marceneiro', 'Suas construções aguentam 60% mais.'], medico: ['Curandeiro', 'Remédio cura 40% mais e sangramento para sozinho.'], friza: ['Sangue frio', 'Cada zumbi derrubado devolve fôlego.'],
};
const novoEst = quem => ({ quem, melhorias: {}, conta: { zumbis: 0, mao: 0, tiro: 0, fogo: 0, cabeca: 0, tiros: 0, metros: 0, saques: 0, ondas: 0 }, povo: {}, saques: {}, abertos: 0, arvores: {}, noites: 0, nivel: 1, xp: 0, pontos: 0, oferta: null, feitos: {}, meta: 0, visto: new Uint8Array(2500), lugares: {}, lugar: '', antigo: 0, marca: null, noite: null, reforcoT: 0, tempo: 0, radio: 0, dormiu: 0 });
let EST = novoEst('davi');

const Prog = {
  falta: () => 55 + EST.nivel * 40,
  ganha(n) {
    EST.xp += n; while (EST.xp >= this.falta()) {
      EST.xp -= this.falta(); EST.nivel++; Som.toca('nivel');
      if (Object.keys(EST.melhorias).length + EST.pontos < Object.keys(MELHORIAS).length) { EST.pontos++; UI.aviso(`Nível ${EST.nivel}. Escolha uma melhoria ${Ctl.toque ? 'na mochila' : 'com a tecla P'}.`); } else { jog.vida = jog.M.vidaMax; UI.aviso(`Nível ${EST.nivel}. Você se recuperou por completo.`); }
    }
  },
  ofertas() { if (!EST.oferta || !EST.oferta.length) { const L = Object.keys(MELHORIAS).filter(k => !EST.melhorias[k]), o = []; while (L.length && o.length < 3) o.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); EST.oferta = o; } return EST.oferta; },
  escolhe(k) { if (EST.pontos < 1 || EST.melhorias[k]) return; EST.pontos--; EST.melhorias[k] = 1; EST.oferta = null; Jogador.recalcula(); Som.toca('meta'); UI.aviso(MELHORIAS[k][0] + '.'); UI.sujo = true; },
};

/* metas em ordem: ensinam o jogo e depois apontam para onde ir */
const METAS = [
  ['vasculhou', 3, 'Vasculhe a conveniência do posto', () => Ctl.toque ? 'Chegue nas prateleiras e segure o botão.' : 'Chegue nas prateleiras e segure E.', 15],
  ['matou', 1, 'Derrube um zumbi', () => Ctl.toque ? 'Toque em Atacar. Empurrar abre espaço.' : 'Clique para atacar. Q empurra.', 15],
  ['comeu', 1, 'Coma ou beba alguma coisa', () => Ctl.toque ? 'Abra a mochila e toque no item.' : 'Abra a mochila com I e escolha o item.', 15],
  ['caramelo', 1, 'Dê comida ao cachorro do posto', () => 'Ele fica do outro lado da estrada e avisa quando vem zumbi.', 20],
  ['madeira', 4, 'Junte 4 madeiras', () => 'Bata em árvores com machado ou facão, ou procure em galpões.', 20],
  ['reforcou', 2, 'Ponha tábuas em portas de uma casa', () => Ctl.toque ? 'Perto da porta, toque em Pôr tábuas.' : 'Perto da porta, aperte B. Gasta 1 madeira e 2 pregos.', 25],
  ['noite', 1, 'Aguente até o amanhecer', () => 'Eles vêm em ondas depois das 19h. Fique dentro de casa.', 40],
  ['dirigiu', 1, 'Dirija um carro', () => 'Os pontos azuis do mapa são carros. Leve gasolina.', 25],
  ['construiu', 2, 'Construa sua base', () => Ctl.toque ? 'Mochila, depois Construir.' : 'Aperte B longe de portas.', 25],
  ['caixa', 1, 'Abra uma caixa de suprimentos', () => 'O avião passa a cada dois dias. Siga a fumaça laranja.', 40],
  ['radio', 1, 'Chame um avião na Torre de Rádio', () => 'Fica no alto de um morro. O ponto aparece no mapa ao chegar perto.', 50],
  ['ninho', 1, 'Destrua um ninho', () => 'Os pontos rosados do mapa. Fogo e explosão resolvem rápido.', 60],
  ['heli', 1, 'Vasculhe o helicóptero que caiu', () => 'Ele cai de dia, a cada três dias mais ou menos. Siga a fumaça preta.', 50],
  ['colosso', 1, 'Derrube o colosso', () => 'Ele vem na lua de sangue, a cada cinco noites.', 120],
];
const Metas = {
  atual() { const m = METAS[EST.meta]; if (m) return { id: m[0], n: m[1], txt: m[2], dica: m[3](), xp: m[4] }; const n = EST.noites + 1; return { id: 'noite', n, txt: `Sobreviva à noite ${n}`, dica: n % 5 === 0 ? 'Hoje tem lua de sangue: eles vêm em dobro.' : 'Reforce a base e junte munição.', xp: 30 }; },
  fez(id, x) { if (!EST.feitos) return; EST.feitos[id] = (EST.feitos[id] || 0) + 1; this.confere(); },
  confere() { for (let i = 0; i < 12; i++) { const m = METAS[EST.meta]; if (!m || (EST.feitos[m[0]] || 0) < m[1]) return; EST.meta++; Som.toca('meta', { em: .3 }); UI.aviso('Meta cumprida: ' + m[2].toLowerCase() + '.'); UI.sujo = true; Prog.ganha(m[4]); } },
};

const Jogo = (() => {
  let R, cena, estado = 'carga', ult = 0, cong = 0, salvaT = 0, olhoT = 0, eraNoite = false, escala = 1, fps = 60, medeT = 0, medeN = 0, ruins = 0, bons = 0, sono = null, banco = null, idBanco = null, bancoT = 0, bancoOcupado = false, tit = 0;
  const espera = ms => new Promise(r => setTimeout(r, ms)), quadroLivre = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));

  /* ---------- qualidade ---------- */
  const ORDEM = ['batata', 'leve', 'media', 'alta', 'ultra']; let nivelQ = 'media';
  function escolheQ() { const n = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4; const g = Guarda.le('auto'); return Ajustes.qualidade !== 'auto' ? Ajustes.qualidade : g && QUALIDADES[g.q] && Date.now() - g.t < 2.6e8 ? g.q : TOQUE ? (n >= 6 && m >= 4 ? 'media' : 'leve') : n >= 8 && m >= 8 ? 'alta' : 'media'; }
  function qualidade(n) { nivelQ = n || escolheQ(); Q = QUALIDADES[nivelQ]; escala = 1; Ceu.aplicaQualidade(Q); Efeitos.aplicaQualidade(Q); Relva.aplicaQualidade(Q); Sombras.aplicaQualidade(Q); for (const m of MATERIAIS) m.needsUpdate = true; tamanho(); }
  function tamanho() { if (!R) return; const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, Q.dpr, Math.sqrt(Q.mp * 1e6 / (w * h))) * escala; R.setPixelRatio(d); R.setSize(w, h, false); if (Cam.obj) { Cam.obj.aspect = w / h; Cam.obj.updateProjectionMatrix(); } }
  function mede(real) {   // baixa a resolução, e só depois a qualidade, se o aparelho não acompanha
    medeT += real; medeN++; if (medeT < 2) return; fps = Math.round(medeN / medeT); medeT = medeN = 0; if (Ajustes.qualidade !== 'auto' || estado !== 'jogando' || UI.aberto || document.hidden) return; if (fps < 36) { bons = 0; if ((ruins += fps < 22 ? 2 : 1) >= 2) { ruins = 0; if (escala > .72) { escala -= .14; tamanho(); } else if (nivelQ !== 'batata') { qualidade(ORDEM[ORDEM.indexOf(nivelQ) - 1]); Guarda.grava('auto', { q: nivelQ, t: Date.now() }); } } } else { ruins = 0; if (fps > 56 && escala < 1 && ++bons > 6) { bons = 0; escala = Math.min(1, escala + .14); tamanho(); } }
  }

  /* ---------- salvar ---------- */
  function foto() { const e = { ...EST, visto: Array.from(EST.visto).join('') }; return { v: 1, mapa: 2, quando: Date.now(), quem: EST.quem, noites: EST.noites, est: e, ceu: { dia: Ceu.est.dia, hora: +Ceu.est.hora.toFixed(3), clima: Ceu.est.clima }, jog: ['x', 'y', 'z', 'giro', 'vida', 'fome', 'sede', 'folego', 'infec', 'sangra', 'mao', 'antes', 'lanterna'].reduce((o, k) => (o[k] = typeof jog[k] === 'number' ? +jog[k].toFixed(2) : jog[k], o), {}), bolsa: { q: Bolsa.q, armas: Bolsa.armas, atalhos: Bolsa.atalhos, colete: Bolsa.colete }, obras: Obras.guarda(), portas: Mundo.estado.portas, carros: Frota.guarda(), fora: Object.keys(Mundo.estado.fora).filter(k => Mundo.estado.fora[k] === 1), cao: Caramelo.guarda(), caixas: Caixas.guarda() }; }
  function guardaPortas() { for (const d of Mundo.portas.values()) if (d.aberta || d.quebrada || d.barr || d.hp < d.hpMax) Mundo.estado.portas[d.id] = { hp: Math.round(d.hp), hpMax: d.hpMax, barr: d.barr, quebrada: d.quebrada, aberta: d.aberta, lado: d.lado }; else delete Mundo.estado.portas[d.id]; }
  function salva(ja) { if (!jog.vivo || estado === 'titulo' || estado === 'carga') return; guardaPortas(); const f = foto(); Guarda.grava('partida', f); naNuvem({ partida: f, recorde: recorde() }, ja); }
  const salvo = () => { const s = Guarda.le('partida'); return s && s.v === 1 && SOBREVIVENTES[s.quem] ? s : null; }, recorde = () => Guarda.le('recorde') || { dias: 0, zumbis: 0 };
  /* cópia na conta de quem joga, quando a página está publicada no claude.ai. Sem isso, vale só o aparelho */
  let fila = null; async function naNuvem(d, ja) { if (!banco) return; fila = d; if (bancoOcupado || !ja && performance.now() - bancoT < 60000) return; bancoOcupado = true; try { while (fila) { const x = fila; fila = null; bancoT = performance.now(); await banco.doc(idBanco).set({ dados: JSON.stringify(x), quando: Date.now() }); } } catch (e) { } bancoOcupado = false; }
  async function abreNuvem() {
    try {
      const c = window.claude; if (!c || !c.use) return; const [db, u] = await Promise.race([Promise.all([c.use('db'), c.use('user')]), espera(70000).then(() => [])]); if (!db || !u) return; const id = await u.id(); if (!id) return;
      const onde = `data/users/${id}/jogo`, vazio = s => !s.exists && s.metadata && s.metadata.fromCache; let s = await db.doc(onde).get(); if (vazio(s)) { await espera(4000); s = await db.doc(onde).get(); if (vazio(s)) return; }
      const d = s.exists ? s.data() : null; if (d && d.dados) { const n = JSON.parse(d.dados), loc = salvo(), r = recorde(); if (n.recorde && n.recorde.dias > r.dias) Guarda.grava('recorde', n.recorde); if (n.partida && estado !== 'jogando' && (!loc || n.partida.quando > loc.quando) && !(Guarda.le('morte') > n.partida.quando)) Guarda.grava('partida', n.partida); }
      idBanco = onde; banco = db;   // só passa a gravar depois de ler: um aparelho sem resposta não pode apagar o que outro salvou
      if (estado === 'titulo' && $('escolha').hidden && $('menu').hidden) UI.inicio();
    } catch (e) { }
  }

  /* ---------- começar, continuar, terminar ---------- */
  function limpaTudo() { Zumbis.limpa(); Hordas.limpa(); Acoes.limpa(); Obras.limpa(); Frota.limpa(); Fisica.limpa(); Caixas.limpa(); Eventos.limpa(); Efeitos.limpa(); Nav.zera(); Ctl.zera(); Ctl.miraToque = false; cong = 0; sono = null; }
  /* partida salva antes dos bairros novos: o que ficou dentro de um prédio que não existia sai para o lado, e o que estava no chão acompanha o chão */
  function mudaDeMapa(s) {
    const tira = (o, m) => { const b = Mundo.predioNo(o.x, o.z, m); if (!b || !b.novo) return false; for (let r = 1; r < 40; r += 1) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r; if (Mundo.predioNo(x, z, m) || Mundo.profundidade(x, z) > -.5) continue; o.x = x; o.z = z; return true; } return false; };
    for (const o of s.obras || []) { const x = o.x, z = o.z, livre = !Mundo.predioNo(x, z, .2); if (tira(o, 1)) o.y = Mundo.altura(o.x, o.z); else if (livre) o.y += Mundo.altura(x, z) - Mundo.alturaVelha(x, z); }
    for (const c of s.carros || []) tira(c, 2.6); for (const c of s.caixas || []) tira(c, 1.2); if (s.cao) tira(s.cao, .6); if (s.est && s.est.ev && s.est.ev.heli) tira(s.est.ev.heli, 5); if (s.jog) tira(s.jog, .8); s.mapa = 1;
  }
  async function arma(s, quem) {
    if (s && !s.mapa) try { mudaDeMapa(s); } catch (e) { }
    limpaTudo(); EST = s ? Object.assign(novoEst(s.quem), s.est) : novoEst(quem); if (!s) EST.antigo = recorde().dias; if (typeof EST.visto === 'string') EST.visto = Uint8Array.from(EST.visto, Number); Mundo.soltaTudo(); Mundo.estado.portas = s ? s.portas || {} : {}; Mundo.estado.fora = {}; for (const k of s && s.fora || []) Mundo.estado.fora[k] = 1;
    Bolsa.zera(); Object.assign(jog, { x: MAPA.inicio.x, z: MAPA.inicio.z, y: 0, giro: 0, vx: 0, vy: 0, vz: 0, noChao: true, abaixado: false, correndo: false, mirando: 0, lanterna: false, vida: 100, fome: 82, sede: 76, folego: 100, infec: 0, sangra: 0, vivo: true, causa: '', mao: null, antes: null, golpe: null, combo: 0, cool: 0, recarga: 0, uso: null, quente: 0, empurrao: 0, invencivel: 0, ultimoGolpe: 9, dentro: null, carro: null, vasculha: false, calma: 99, preso: 0, agua: 0, andado: 0, fogoT: 0, rolo: null });
    if (s) { Object.assign(jog, s.jog); Bolsa.q = s.bolsa.q; Bolsa.armas = s.bolsa.armas; Bolsa.atalhos = s.bolsa.atalhos; Bolsa.colete = s.bolsa.colete || 0; } else { Bolsa.poe('lanterna'); Bolsa.poe('agua'); Bolsa.poe('barra'); Bolsa.poe('biscoito'); if (quem === 'rosa') Bolsa.poe('bandagem', 3); }
    const E = Ceu.est; E.dia = s ? s.ceu.dia : 1; E.hora = s ? s.ceu.hora : 8; E.sangue = 0; E.correndo = true; Ceu.mudaClima(s ? s.ceu.clima : 'limpo'); Object.assign(E, { chuva: 0, nuvens: .28, vis: 1 }); eraNoite = Ceu.noite(); jog.corpo.veste(EST.quem); jog.corpo.giroQ = jog.giro; Object.assign(Cam, { giro: jog.giro, inc: -.12, sobe: 0, volta: 0, luneta: 0, dist: 3 });
    Mundo.atualiza(jog.x, jog.z, 'tudo'); let n = 0; for (const p of Mundo.faltaLonge()) { Mundo.fazLonge(p); if (++n % 6 === 0) await quadroLivre(); } if (!s || s.mapa === 1) jog.y = Mundo.piso(jog.x, jog.z, Mundo.altura(jog.x, jog.z) + .4); Cam.y = jog.y;
    if (s) for (const o of s.obras || []) Obras.poe(o); Frota.inicia(s && s.carros); Caramelo.inicia(s && s.cao); Caixas.inicia(s && s.caixas); Eventos.inicia(); Jogador.recalcula(); Nav.jaTudo(); UI.sujo = true;
  }
  async function entra(s, quem) {
    if (estado === 'abrindo') return; estado = 'abrindo'; $('escuro').classList.add('on'); await espera(420); UI.some(); await arma(s, quem); $('hud').hidden = false; modo(); salvaT = 0; estado = 'jogando'; Cam.fov = 62; $('escuro').classList.remove('on'); Ctl.prende();
    if (!s) { UI.faixa('Posto Trevo', 'São 8 da manhã. Você tem até as 19h para achar comida, uma arma e um abrigo.'); salva(true); } else UI.faixa('Dia ' + (EST.noites + 1), 'São ' + horaTexto(Ceu.est.hora) + '.');
  }
  function morreu() {
    estado = 'morto'; Som.toca('morre', { v: 1, r: .9 }); Som.zeraMusica && Som.zeraMusica(); if (UI.aberto) UI.fecha(); Ctl.soltaMouse(); Ctl.zera(); if (Obras.modo) Obras.escolhe(null); const r = recorde(), d = EST.noites + 1, novo = d > r.dias || d === r.dias && EST.conta.zumbis > r.zumbis, n = novo ? { dias: d, zumbis: EST.conta.zumbis, quem: EST.quem } : r; Guarda.grava('recorde', n); Guarda.grava('morte', Date.now()); Guarda.apaga('partida'); naNuvem({ partida: null, recorde: n }, true);
    const antigo = EST.antigo || 0, frase = d > 1 && d > antigo ? antigo > 0 ? ' É o seu novo recorde.' : ' É o seu primeiro recorde.' : n.dias > d ? ` O recorde continua em ${plural(n.dias, 'dia', 'dias')}.` : d > 1 ? ' Você igualou o seu recorde.' : ''; setTimeout(() => { if (estado === 'morto') UI.morreu(frase); }, 2600);
  }
  const pausa = () => { if (estado !== 'jogando') return; if (UI.aberto) UI.fecha(); estado = 'pausa'; Ctl.soltaMouse(); Ctl.zera(); if (Ctl.soltaToques) Ctl.soltaToques(); Som.motor(null); for (const l of ['derrapa', 'rodagem', 'cascalho', 'ventania', 'serra', 'serraCorta']) Som.laco(l, 0); salva(); $('hud').hidden = $('toque').hidden = true; UI.pausa(); }, continua = () => { if (estado !== 'pausa') return; $('menu').hidden = true; $('hud').hidden = false; estado = 'jogando'; Ctl.zera(); modo(); Ctl.prende(); };
  async function sai() { salva(true); await titulo(); }

  /* ---------- tela inicial: fogueira no fim da tarde ---------- */
  async function titulo(primeira) {
    estado = 'abrindo'; if (!primeira) { $('escuro').classList.add('on'); await espera(420); } $('hud').hidden = true; $('toque').hidden = true; UI.some(); const r = recorde(); await arma(null, r.quem && SOBREVIVENTES[r.quem] ? r.quem : umDe(Object.keys(SOBREVIVENTES))); Ceu.est.correndo = false; Ceu.est.hora = 18.25; Ceu.est.nuvens = .5; jog.x = MAPA.inicio.x - 8; jog.z = MAPA.inicio.z + 9; jog.y = Mundo.altura(jog.x, jog.z); jog.giro = -.6; jog.mao = null; tit = 0;
    const fx = jog.x - .75, fz = jog.z + 1.35; Obras.poe({ tipo: 'fogueira', x: fx, y: Mundo.altura(fx, fz), z: fz, giro: .4, vida: 100, t: 9999 }); Caramelo.c.amigo = true; Caramelo.c.x = jog.x + 1.1; Caramelo.c.z = jog.z + .9; estado = 'titulo'; UI.inicio(); $('escuro').classList.remove('on');
  }
  function passoTitulo(dt) {
    tit += dt; const c = Cam.obj, a = -.35 + Math.sin(tit * .07) * .16, ret = c.aspect < .9, r = ret ? 7.5 : 6.2, fx = jog.x + (ret ? 0 : -1.7), px = jog.x + Math.sin(a) * r, pz = jog.z + Math.cos(a) * r, py = Math.max(Mundo.altura(px, pz) + .8, jog.y + 1.25); jog.giro = -.45; jog.vx = jog.vz = 0; jog.vivo = true; Jogador.pose(dt); jog.corpo.grupo.visible = true;
    c.position.set(px, py, pz); c.lookAt(fx, jog.y + (ret ? .1 : 1.55), jog.z); c.fov = ret ? 60 : 46; c.updateProjectionMatrix(); c.updateMatrixWorld(); Cam.D.set(-Math.sin(a), 0, -Math.cos(a)); Cam.expo = 1.12; Obras.atualiza(dt); Caramelo.atualiza(dt); Relva.atualiza(jog.x, jog.z); Sombras.atualiza(dt, jog.x, jog.y, jog.z); Ceu.atualiza(dt, jog.x, jog.y, jog.z, c.position); Mundo.desenhaPortas(dt); Efeitos.lanterna.intensity = 0; Efeitos.atualiza(dt, c, R.domElement.height, jog.x, jog.y, jog.z); Som.atualiza(dt, { x: jog.x, z: jog.z, giro: a + Math.PI, noite: false, escuro: .5, chuva: 0, dentro: false, perigo: 0, titulo: true, fogo: .8 });
  }

  /* ---------- dormir ---------- */
  function dorme(cama) {
    const h = Acoes.agoraH(), N = EST.noite, k = Ceu.est.hora < 12 ? Ceu.est.hora + 24 : Ceu.est.hora; for (const z of Zumbis.lista) if (!z.morto && (z.dist < 14 || z.alerta && z.dist < 50)) return UI.aviso('Não dá para dormir com zumbi por perto.', 'ruim'); if (Hordas.fila || Ceu.noite() && N && N.i < N.h.length && N.h[N.i] - k < .7) return UI.aviso('Eles estão chegando. Agora não.', 'ruim'); if (EST.dormiu && h - EST.dormiu < 9) return UI.aviso('Você ainda não está com sono.');
    sono = { ate: h + 6, t: 0 }; EST.dormiu = h + 6; estado = 'dormindo'; jog.lanterna = false; Ctl.zera(); $('escuro').classList.add('on'); Som.toca('pano');
  }
  function acorda(t, ruim) { sono = null; estado = 'jogando'; EST.dormiu = Acoes.agoraH(); $('escuro').classList.remove('on'); UI.aviso(t, ruim); jog.folego = jog.M.folegoMax; Mundo.atualiza(jog.x, jog.z); salva(); }
  function dormindo(real) {
    sono.t += real; if (sono.t < .55) return; const dh = real * 1.7, E = Ceu.est; E.hora += dh; if (E.hora >= 24) { E.hora -= 24; E.dia++; } Obras.atualiza(dh / Ceu.ritmo()); jog.fome = Math.max(1, jog.fome - dh * 3); jog.sede = Math.max(1, jog.sede - dh * 4); if (jog.fome > 5 && jog.sede > 5) jog.vida = Math.min(jog.M.vidaMax, jog.vida + dh * 9); jog.infec = Math.max(0, jog.infec - dh * 2.5); confereAurora(); const N = EST.noite, k = E.hora < 12 ? E.hora + 24 : E.hora;
    if (E.hora >= 19 && (!N || N.dia !== E.dia)) return acorda('Você acordou com um barulho lá fora.', 'ruim'); if (Ceu.noite() && N && N.i < N.h.length && N.h[N.i] - k < .25) return acorda('Você acordou com gemidos por perto.', 'ruim'); if (Acoes.agoraH() >= sono.ate) acorda('Você acordou às ' + horaTexto(E.hora) + ', descansado.');
  }
  function confereAurora() {
    const n = Ceu.noite(); if (eraNoite && !n) { EST.noites++; Hordas.amanheceu(); for (const k in EST.povo) { EST.povo[k] = Math.min(1, EST.povo[k] + .4); if (EST.povo[k] >= 1) delete EST.povo[k]; } const h = Acoes.agoraH(); for (const k in EST.saques) if (h - EST.saques[k].h > 73) delete EST.saques[k]; UI.faixa('Dia ' + (EST.noites + 1), EST.noites === 1 ? 'Você passou pela primeira noite.' : plural(EST.noites, 'noite', 'noites') + ' nas costas. A próxima vem pior.'); Som.toca('galo'); Prog.ganha(25 + EST.noites * 8); Metas.fez('noite'); const r = recorde(); if (EST.noites + 1 > r.dias) { Guarda.grava('recorde', { dias: EST.noites + 1, zumbis: EST.conta.zumbis, quem: EST.quem }); if (r.dias > 1) UI.aviso('Novo recorde: ' + (EST.noites + 1) + ' dias.'); } salva(true); } eraNoite = n;
  }

  /* ---------- o que se vê e se descobre ---------- */
  function descobre() {
    const i0 = Math.floor((jog.x + 800) / 32), j0 = Math.floor((jog.z + 800) / 32), r = Ceu.noite() ? 1 : 2; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && i0 + i >= 0 && j0 + j >= 0 && i0 + i < 50 && j0 + j < 50) EST.visto[(j0 + j) * 50 + i0 + i] = 1;
    let m = null, md = 1e9; for (const l of MAPA.lugares) { const d = dist(jog.x, jog.z, l.x, l.z); if (d < l.r0 + 14 && d < md) { md = d; m = l; } } EST.lugar = m ? m.nome : ''; if (m && !EST.lugares[m.nome]) { EST.lugares[m.nome] = 1; if (EST.tempo > 6) { UI.faixa(m.nome, 'Lugar descoberto'); Prog.ganha(12); } }
    const w = Bolsa.conta('madeira'); if (w > (EST.feitos.madeira || 0)) { EST.feitos.madeira = w; Metas.confere(); } if (EST.marca && dist(jog.x, jog.z, ...EST.marca) < 14) { EST.marca = null; UI.aviso('Você chegou ao destino marcado.'); }
  }

  /* ---------- laço ---------- */
  function simula(dt) {
    EST.tempo += dt; Jogador.atualiza(dt); Nav.atualiza(dt); Zumbis.atualiza(dt); if (jog.vivo) Hordas.atualiza(dt); Obras.atualiza(dt); Acoes.atualiza(dt); Frota.atualiza(dt); Fisica.atualiza(dt); Caramelo.atualiza(dt); Caixas.atualiza(dt); Eventos.atualiza(dt); if (Ctl.apertou('assobia') && !jog.carro) Caramelo.chama(); Ctl.fimDoQuadro();
  }
  function passo(real) {
    if (estado === 'pausa' || estado === 'abrindo') { Som.atualiza(real, { x: jog.x, z: jog.z, giro: Cam.giro, noite: Ceu.noite(), escuro: Ceu.est.escuro, chuva: 0, dentro: false, perigo: 0, pausado: true, fogo: 0 }); return; } if (estado === 'titulo') return passoTitulo(real); if (estado === 'dormindo') { dormindo(real); UI.atualiza(real); return; }
    let dt = Math.min(.1, real); if (UI.aberto) dt *= .15; if (cong > 0) { cong -= real; dt *= .05; } Ctl.le(real); const n = dt > .051 ? 2 : 1; for (let i = 0; i < n; i++) simula(dt / n);
    Mundo.atualiza(jog.x, jog.z); Mundo.desenhaPortas(dt); Ceu.atualiza(dt, jog.x, jog.y, jog.z, Cam.obj.position); if (jog.vivo) confereAurora(); Jogador.camera(dt); Relva.atualiza(jog.x, jog.z); Sombras.atualiza(dt, jog.x, jog.y, jog.z); Zumbis.desenha(dt, Cam.obj); Efeitos.atualiza(dt, Cam.obj, R.domElement.height, jog.x, jog.y, jog.z);
    Som.atualiza(real, { x: jog.x, z: jog.z, giro: Cam.giro, noite: Ceu.noite(), escuro: Ceu.est.escuro, chuva: Ceu.est.chuva, dentro: !!jog.dentro, perigo: jog.vivo ? Zumbis.perigo : 0, titulo: false, fogo: limita(Acoes.fogoPerto, 0, 1) }); UI.atualiza(real); if ((olhoT -= real) <= 0) { olhoT = .5; if (jog.vivo) descobre(); } if ((salvaT += real) > 15 && jog.vivo) { salvaT = 0; if (Zumbis.perigo < .5) salva(); }
  }
  function desenha() { R.toneMappingExposure = Cam.expo; if (!Pos.desenha(R, cena, Cam.obj, Q.pos, 1 / 60)) { R.setRenderTarget(null); R.render(cena, Cam.obj); } }
  function quadro(t) { requestAnimationFrame(quadro); if (E.manual) return; const real = Math.min(.25, (t - ult) / 1000); ult = t; if (real <= 0 || estado === 'carga') return; mede(real); try { passo(real); } catch (e) { erro(e); } if (estado !== 'dormindo' && estado !== 'abrindo') desenha(); }
  let erros = 0; const erro = e => { if (erros++ < 5) console.error(e); };
  /* mostra os controles certos: toque ou teclado */
  function modo() { document.body.classList.toggle('toque', Ctl.toque); $('toque').hidden = !Ctl.toque || $('hud').hidden; UI.sujo = true; }

  /* foto do sobrevivente para a tela de escolha */
  const fotos = {}; function retrato(quem, cv) {
    const W = 360, H = 250, c = cv.getContext('2d'); if (!fotos[quem]) {
      const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, W / H, .1, 40), corpo = new CorpoJogador(s, quem), alvo = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), px = new Uint8Array(W * H * 4), im = c.createImageData(W, H), d = im.data, mao = { davi: 'pistola', rosa: 'kit_medico', tonho: 'pe_de_cabra', lia: 'taco' }[quem], A = ITENS[mao]; s.add(new THREE.HemisphereLight(0xe8f0f8, 0x9a8a70, 1.9)); const l = new THREE.DirectionalLight(0xfff0d8, 3); l.position.set(-2, 3, 4); s.add(l);
      const e = { x: 0, y: 0, z: 0, giro: .32, giroMira: .32, inclina: 0, vx: 0, vz: 0, noAr: false, mira: false, abaixado: false, correndo: false, arma: EH_ARMA(mao) ? A : null, golpe: null, vivo: true, vasculha: false, itemMao: mao, uso: 0, usoTipo: '', recarga: 0, dirigindo: false, volante: 0 }; for (let i = 0; i < 40; i++) corpo.atualiza(.05, e); cam.position.set(0, 1.42, 4.1); cam.lookAt(0, 1.28, 0); cam.updateMatrixWorld(); const nv = U.uNevoa.value.x, ca = R.getClearAlpha(), tm = R.toneMappingExposure; U.uNevoa.value.x = 1e-6; R.setClearColor(0, 0); R.setRenderTarget(alvo); R.clear(); R.render(s, cam); R.readRenderTargetPixels(alvo, 0, 0, W, H, px); R.setRenderTarget(null); R.setClearColor(0, ca); U.uNevoa.value.x = nv; R.toneMappingExposure = tm; alvo.dispose();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((H - 1 - y) * W + x) * 4, b = (y * W + x) * 4; for (let k = 0; k < 3; k++) d[b + k] = 255 * Math.pow(px[a + k] / 255, 1 / 2.2); d[b + 3] = px[a + 3]; } fotos[quem] = im;
    } c.putImageData(fotos[quem], 0, 0);
  }

  async function monta() {
    const barra = $('carga').querySelector('i'), P = async (v, t) => { barra.style.transform = `scaleX(${v})`; if (t) $('cargaT').textContent = t; await quadroLivre(); };
    try {
      await P(.05); try { await Promise.race([Promise.all(['900 40px "Londrina Solid"', '400 40px "Londrina Solid"', '700 20px "Barlow Semi Condensed"', '500 20px "Barlow Semi Condensed"'].map(f => document.fonts.load(f, 'Aç'))), espera(2500)]); } catch (e) { }
      try { R = new THREE.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('carga').querySelector('.barra').hidden = true; $('cargaT').textContent = 'Este aparelho não conseguiu abrir gráficos 3D. Tente em outro navegador ou atualize o atual.'; return; }
      R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; cena = new THREE.Scene(); nivelQ = escolheQ(); Q = QUALIDADES[nivelQ]; await P(.12, 'Abrindo as estradas');
      Ceu.monta(cena); Mundo.monta(cena); await P(.3, 'Levantando as casas'); Efeitos.monta(cena); Relva.monta(cena); Sombras.monta(cena); Jogador.monta(cena); Zumbis.monta(cena); Obras.monta(cena); Acoes.monta(cena); Fisica.monta(cena); Frota.monta(cena); Caramelo.monta(cena); Caixas.monta(cena); Eventos.monta(cena); qualidade(); Mundo.aoCarregar = p => { Zumbis.habita(p); Nav.sujar(); }; Mundo.aoSoltar = p => { for (const d of p.perto.portas) if (d.aberta || d.quebrada || d.barr || d.hp < d.hpMax) Mundo.estado.portas[d.id] = { hp: Math.round(d.hp), hpMax: d.hpMax, barr: d.barr, quebrada: d.quebrada, aberta: d.aberta, lado: d.lado }; Fisica.soltaPedaco(p); p.hab = null; }; await P(.45, 'Guardando comida nos armários');
      UI.monta(); UI.fazIcones(R); await P(.6, 'Desenhando o mapa'); UI.desenhaBase(); await P(.7, 'Acordando os mortos');
      Ctl.monta($('tela')); Ctl.ativo = () => estado === 'jogando' && !UI.aberto; Ctl.aoSoltarMouse = () => { if (estado === 'jogando' && !UI.aberto) pausa(); }; Ctl.aoUsarTeclado = () => { if (document.body.classList.contains('toque')) modo(); }; Ctl.aoTeclar = teclar; Ceu.est.aoRelampejar = () => Som.toca('trovao', { em: acaso(.3, 1.8) });
      addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !document.body.classList.contains('toque')) { Ctl.toque = true; modo(); } }, true); addEventListener('resize', tamanho); addEventListener('orientationchange', () => setTimeout(tamanho, 250)); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (estado === 'jogando') pausa(); else salva(true); Som.suspende(true); } else Som.suspende(false); }); addEventListener('pagehide', () => salva(true)); addEventListener('contextmenu', e => e.preventDefault()); try { const h = window.claude && window.claude.hot; if (h && h.snapshot) h.snapshot(() => { salva(true); return {}; }); } catch (e) { }
      $('tela').addEventListener('webglcontextlost', e => { e.preventDefault(); salva(true); location.reload(); }); await titulo(true); await P(1); modo(); passo(.016); desenha(); $('carga').style.opacity = 0; setTimeout(() => $('carga').hidden = true, 650); requestAnimationFrame(t => { ult = t; quadro(t); }); abreNuvem();
    } catch (e) { console.error(e); $('cargaT').textContent = 'O jogo não abriu: ' + e.message; }
  }
  function teclar(n) {
    if (estado === 'pausa') { if (n === 'pausa' && $('menu').querySelector('[data-p]')) continua(); return n === 'pausa'; } if (estado !== 'jogando' || !jog.vivo) return false; const T = { mochila: 1, constroi: 1, mapa: 1, melhorias: 1 };
    if (UI.aberto) { if (n === 'pausa' || n === 'usa' || n === UI.aberto || n === 'mochila' && UI.aberto === 'fabrica') UI.fecha(); else if (T[n]) UI.abre(n); return true; } if (n === 'pausa') { if (Obras.modo) Obras.escolhe(null); else pausa(); return true; }
    if (n === 'constroi') { if (Obras.modo) { Obras.escolhe(null); return true; } const a = Acoes.alvo; if (a && a.porta && a.porta.barr < 3 && Bolsa.pode({ madeira: 1, pregos: 2 })) { Acoes.reforca(a.porta); return true; } if (!jog.carro) UI.abre('constroi'); return true; } if (T[n]) { UI.abre(n); return true; } return false;
  }
  const E = { monta, morreu, congela(s) { cong = Math.max(cong, s); }, pausa, continua, sai, titulo, qualidade: () => qualidade(), dorme, retrato, salvo, recorde, salva, passo, desenha, nova: q => entra(null, q), carrega: s => entra(s), criativo: false, manual: false, get estado() { return estado; }, get fps() { return fps; }, get nivelQ() { return nivelQ; }, get R() { return R; }, get cena() { return cena; } };
  return E;
})();
Jogo.monta();
