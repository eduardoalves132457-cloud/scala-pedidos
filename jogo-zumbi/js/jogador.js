'use strict';
/* O jogador: movimento, câmera, armas e o corpo (fome, sede, fôlego, ferimentos). */

const jog = {
  x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, giro: 0, noChao: true, abaixado: false, correndo: false, mirando: 0, lanterna: false,
  vida: 100, fome: 90, sede: 85, folego: 100, infec: 0, sangra: 0, vivo: true, causa: '',
  mao: null, antes: null, golpe: null, combo: 0, cool: 0, recarga: 0, recDur: 1, uso: null, quente: 0, esperaFolego: 0, empurrao: 0, invencivel: 0, ultimoGolpe: 9,
  dentro: null, carro: null, vasculha: false, calma: 99, corpo: null, M: {}, agua: 0, andado: 0, ruidoAtual: 0,
};
const SOCO = { id: 'soco', nome: 'Mãos', tipo: 'corpo', dano: 13, alc: 1.35, arco: .6, tempo: .4, folego: 4, emp: 1.1, golpes: ['soco', 'soco2'] };
const Cam = { obj: null, giro: 0, inc: -.1, dist: 3.4, y: 0, fov: 62, sobe: 0, volta: 0, expo: 1, luneta: 0, D: new THREE.Vector3(), P: new THREE.Vector3(), treme: 0 };

const Jogador = (() => {
  const v3 = new THREE.Vector3(), m4 = new THREE.Matrix4(); let passo = 0, respira = 0, coracao = 0;

  function monta(cena) { jog.corpo = new CorpoJogador(cena, EST.quem); Cam.obj = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .12, 1400); }

  /* o que melhorias e sobrevivente mudam */
  function recalcula() {
    const P = EST.melhorias, q = EST.quem, M = jog.M;
    M.folegoMax = P.folego ? 135 : 100; M.gasto = q === 'lia' ? .65 : 1; M.vel = q === 'lia' ? 1.07 : 1; M.vidaMax = P.couro ? 130 : 100; M.corpo = P.mao ? 1.3 : 1; M.fogo = q === 'davi' ? 1.2 : 1; M.disp = P.mira ? .6 : 1; M.cabeca = P.mira ? 1.25 : 1;
    M.ruido = P.leve ? .55 : 1; M.fome = P.estomago ? .68 : 1; M.cura = (q === 'rosa' ? 2 : 1) * (P.medico ? 1.4 : 1); M.rapido = P.rapido ? .62 : 1; M.obra = P.marceneiro ? 1.6 : 1; Bolsa.extra = P.carregador ? 12 : 0;
    jog.vida = Math.min(jog.vida, M.vidaMax); jog.folego = Math.min(jog.folego, M.folegoMax);
  }

  const arma = () => jog.mao ? ITENS[jog.mao] : SOCO;
  const direcao = (o = v3) => { const i = Cam.inc, c = Math.cos(i); return o.set(Math.sin(Cam.giro) * c, Math.sin(i), Math.cos(Cam.giro) * c); };

  /* ---------- trocar de item e usar ---------- */
  function empunha(id) {
    if (id && !Bolsa.tem(id)) return; if (id === jog.mao) return; if (jog.golpe && jog.golpe.t < .7) return;
    if (jog.mao) jog.antes = jog.mao; jog.mao = id; jog.recarga = 0; jog.cool = Math.max(jog.cool, .22); jog.uso = null; Som.toca(id && ITENS[id].tipo === 'fogo' ? 'ferrolho' : 'pano', { v: .7 }); UI.sujo = true;
  }
  function atalho(i) {
    const id = Bolsa.atalhos[i]; if (!id) return; if (!Bolsa.tem(id)) { UI.aviso('Acabou: ' + ITENS[id].nome.toLowerCase() + '.'); return; }
    const t = ITENS[id].tipo; if (t === 'corpo' || t === 'fogo' || t === 'arremesso') empunha(jog.mao === id ? null : id); else usa(id);
  }
  function gira(d) { const A = Bolsa.atalhos, L = [null]; for (const id of A) if (id && Bolsa.tem(id) && ['corpo', 'fogo', 'arremesso'].includes(ITENS[id].tipo)) L.push(id); if (L.length < 2) return; const i = Math.max(0, L.indexOf(jog.mao)); empunha(L[(i + d + L.length) % L.length]); }
  function usa(id) {
    const I = ITENS[id]; if (!I || !Bolsa.tem(id) || jog.uso || !jog.vivo) return false;
    if (I.tipo === 'equip') { if (id === 'lanterna') lanterna(); return true; }
    if (I.usa === 'conserta') { const a = Bolsa.armas[jog.mao]; if (!a) { UI.aviso('Coloque na mão a arma que quer consertar.'); return false; } const m = ITENS[jog.mao].dur; if (a.dur > m * .95) { UI.aviso(ITENS[jog.mao].nome + ' já está em bom estado.'); return false; } a.dur = Math.min(m, a.dur + (id === 'ferramentas' ? m : m * .4)); if (id === 'fita') Bolsa.tira('fita'); else if (Math.random() < .34) { Bolsa.tira('ferramentas'); UI.aviso('A caixa de ferramentas ficou vazia.'); } Som.toca('martelo'); UI.aviso(ITENS[jog.mao].nome + ' consertada.'.replace('a.', /^(Taco|Facão|Pé|Machado|Revólver|Rifle|Fuzil)/.test(ITENS[jog.mao].nome) ? 'o.' : 'a.')); return true; }
    if (!['comida', 'bebida', 'cura'].includes(I.tipo)) return false;
    if (I.tipo === 'cura') { if (I.vida && !I.infec && jog.vida >= jog.M.vidaMax - 1 && !jog.sangra && !I.folego) { UI.aviso('Você não está ferido.'); return false; } if (id === 'antibiotico' && jog.infec <= 0) { UI.aviso('Você não está infectado. Guarde para depois.'); return false; } }
    jog.uso = { id, t: 0, dur: (I.tempo || (I.tipo === 'comida' ? 1.3 : 1.1)) * (I.tipo === 'cura' ? jog.M.rapido : 1) }; jog.recarga = 0; Som.toca(I.tipo === 'comida' ? 'come' : I.tipo === 'bebida' ? 'bebe' : 'pano'); return true;
  }
  function terminaUso() {
    const id = jog.uso.id, I = ITENS[id]; jog.uso = null; if (!Bolsa.tira(id)) return; const M = jog.M;
    if (I.fome) jog.fome = limita(jog.fome + I.fome, 0, 100); if (I.sede) jog.sede = limita(jog.sede + I.sede, 0, 100); if (I.folego) jog.folego = Math.min(M.folegoMax, jog.folego + I.folego);
    if (I.vida) jog.vida = limita(jog.vida + I.vida * (I.tipo === 'cura' ? M.cura : 1), 1, M.vidaMax); if (I.estanca) jog.sangra = 0; if (I.infec) jog.infec = Math.max(0, jog.infec - I.infec);
    if (I.risco && !EST.melhorias.estomago && Math.random() < .5) { jog.infec = Math.min(100, jog.infec + I.risco); UI.aviso('Isso não caiu bem. Você pegou uma infecção.', 'ruim'); }
    if (id === 'agua' || id === 'agua_suja' || id === 'coco') Math.random() < .5 && Bolsa.poe('garrafa'); Metas.fez(I.tipo === 'cura' ? 'curou' : 'comeu'); UI.sujo = true;
  }
  function curaRapida() {
    if (jog.infec > 40 && Bolsa.tem('antibiotico')) return usa('antibiotico'); const falta = jog.M.vidaMax - jog.vida; if (falta < 2 && !jog.sangra) return UI.aviso('Você não está ferido.');
    for (const id of falta > 55 ? ['kit_medico', 'bandagem', 'analgesico'] : ['bandagem', 'analgesico', 'kit_medico']) if (Bolsa.tem(id)) return usa(id); UI.aviso('Nenhum remédio na mochila. Duas peças de pano viram uma bandagem.');
  }
  function lanterna() { if (!Bolsa.tem('lanterna')) return UI.aviso('Você ainda não tem lanterna.'); jog.lanterna = !jog.lanterna; Som.toca('clique'); }

  /* ---------- ferimentos ---------- */
  function fere(v, tipo, dx, dz, nome) {
    if (!jog.vivo || Jogo.criativo) return; if (jog.invencivel > 0) { if (v > 1.5 && tipo !== 'queda' && jog.rolo && !jog.rolo.boa) { jog.rolo.boa = true; jog.folego = Math.min(jog.M.folegoMax, jog.folego + 14); Jogo.congela(.13); Som.toca('ventoP', { r: .7 }); UI.pequeno('Escapou por pouco'); } return; } const forte = v, carro = jog.carro;
    /* dentro do carro fechado, fogo e gás não entram e a explosão chega fraca */
    if (carro && (tipo === 'fogo' || tipo === 'gas' || tipo === 'explosao')) { if (!carro.V.aberto && tipo !== 'explosao') return; v *= carro.V.aberto ? .8 : .35; }
    if (Bolsa.colete > 0 && (tipo === 'mordida' || tipo === 'explosao' || tipo === 'pedra')) { v *= .66; Bolsa.colete -= v; if (Bolsa.colete <= 0) { Bolsa.colete = 0; Bolsa.tira('colete'); UI.aviso('Seu colete se desfez.', 'ruim'); } }
    jog.vida -= v; jog.ultimoGolpe = 0; if (forte > 1.5) { jog.corpo.dor = 1; Efeitos.treme(Math.min(.8, .2 + forte * .02)); Som.toca('dor', { v: Math.min(1, .5 + forte * .03) }); UI.dano(dx === undefined ? null : Math.atan2(dx, dz), v); if (UI.aberto && tipo === 'mordida') UI.fecha(); if (navigator.vibrate && Ctl.toque) try { navigator.vibrate(forte > 12 ? 60 : 25); } catch (e) { } }
    if (tipo === 'mordida') { Efeitos.sangue(jog.x, jog.y + 1.25, jog.z, -(dx || 0) * .6, -(dz || 0) * .6, 5, .6, jog.y); if (!jog.sangra && Math.random() < .17) { jog.sangra = 1; UI.aviso('Você está sangrando. Use uma bandagem.', 'ruim'); } if (Math.random() < .1) { const novo = jog.infec <= 0; jog.infec = Math.min(100, jog.infec + 14); if (novo) UI.aviso('A mordida infeccionou. Procure antibiótico.', 'ruim'); } }
    if (jog.vida <= 0) { jog.vida = 0; jog.vivo = false; jog.causa = nome || { mordida: 'Um zumbi', fome: 'A fome', sede: 'A sede', infeccao: 'A infecção', sangue: 'O sangramento', explosao: 'Uma explosão', fogo: 'O fogo', queda: 'A queda', gas: 'O gás', batida: 'A batida', acido: 'O ácido', pedra: 'Uma pedrada' }[tipo] || 'O mundo'; jog.golpe = null; jog.uso = null; Jogo.morreu(); }
  }

  /* ---------- armas ---------- */
  function golpeia() {
    const A = arma(); if (jog.golpe || jog.cool > 0 || jog.uso || jog.carro) return; const cansado = jog.folego < A.folego * .6;
    if (Ctl.toque) { const z = Zumbis.maisPerto(jog.x, jog.z, A.alc + 1.3, Cam.giro, 2); if (z) Cam.giro = amorteceAngulo(Cam.giro, Math.atan2(z.x - jog.x, z.z - jog.z), 1, .9); }
    jog.combo = jog.combo && jog.ultimoAtaque < 1 ? (jog.combo + 1) % A.golpes.length : 0; jog.ultimoAtaque = 0; jog.golpe = { tipo: A.golpes[jog.combo % A.golpes.length], t: 0, dur: A.tempo * (cansado ? 1.5 : 1), feito: false, A }; jog.combo = jog.combo || A.golpes.length; jog.folego = Math.max(0, jog.folego - A.folego * jog.M.gasto); jog.esperaFolego = .8; Som.toca('vento', { v: A.dano > 40 ? 1.2 : .9, r: A.duas ? .8 : 1.15, em: A.tempo * .22 });
  }
  function acerta(g) {
    const A = g.A, D = direcao(), ox = jog.x, oy = jog.y + (jog.abaixado ? .85 : 1.25), oz = jog.z, L = [], alc = A.alc;
    for (const z of Zumbis.lista) { if (z.morto) continue; const dx = z.x - ox, dz = z.z - oz, d = Math.hypot(dx, dz) - z.raio; if (d > alc || Math.abs(z.y - jog.y) > 1.5) continue; const an = Math.abs(difAngulo(Cam.giro, Math.atan2(dx, dz))); if (an > A.arco + .32 / Math.max(.5, d) && d > .25) continue; if (!Mundo.visao(ox, oy, oz, z.x, z.y + 1, z.z)) continue; L.push([d + an * .6, z]); }
    L.sort((a, b) => a[0] - b[0]); const max = A.arco > .8 ? 3 : 1; let bateu = false;
    for (const [, z] of L.slice(0, max)) {
      const furt = !z.alerta && !z.especial, forca = A.dano * jog.M.corpo * (jog.folego < 2 ? .7 : 1) * (furt ? (A.furtivo || jog.abaixado ? 9 : 2) : 1) * acaso(.9, 1.12), dx = z.x - ox, dz = z.z - oz, d = Math.hypot(dx, dz) || 1, cab = !furt && g.tipo !== 'soco' && D.y > -.25 && Math.random() < .3;
      const morreu = Zumbis.fere(z, forca * (cab ? 1.6 : 1), { dx: dx / d, dz: dz / d, emp: A.emp, cabeca: cab || furt && A.corta, arma: A.id, y: z.y + (z.rasteja || z.caido ? .3 : z.tipo === 'cao' ? .5 : cab ? 1.6 : 1.2) * z.esc, corta: A.corta, derruba: A.derruba || (A.duas && A.dano > 55 ? .4 : A.duas ? .12 : 0), parte: cab || furt ? null : D.y < -.34 ? umDe(['pernaE', 'pernaD']) : A.corta && Math.random() < .35 ? umDe(['bracoE', 'bracoD']) : null }); bateu = true; UI.acerto(morreu, cab); Som.toca(A.corta ? 'corte' : cab || morreu ? 'osso' : 'carne', { x: z.x, z: z.z }); if (furt && morreu) { UI.pequeno('Sem barulho'); Metas.fez('furtivo'); }
    }
    if (bateu) { Jogo.congela(A.dano > 45 ? .075 : .05); Efeitos.treme(A.dano > 45 ? .3 : .16); if (A.dur && Bolsa.gastaArma(jog.mao, 1)) quebrou(A); return; }
    /* nada vivo na frente: árvore, móvel, parede ou obra */
    const r = Mundo.raio(ox, oy, oz, D.x, D.y, D.z, alc + .25, 0); if (!r.col) return; const c = r.col, x = ox + D.x * r.d, y = oy + D.y * r.d, z = oz + D.z * r.d; Efeitos.treme(.1); Efeitos.lasca(x, y, z, -D.x, -D.z, c.arvore ? 0x9a7448 : c.metal ? 0xb0b4b6 : 0xc0a888, 5); Som.toca(c.metal || c.objeto && c.objeto.carro ? 'lata' : 'madeira', { x, z }); Zumbis.barulho(x, z, 14 * jog.M.ruido);
    if (c.arvore && A.lenha) Acoes.cortaArvore(c, x, y, z); if (c.obra && c.obra.tipo !== 'espinhos') Obras.fere(c.obra, 0); if (c.veiculo) { if (A.dano > 30) Frota.fere(c.veiculo, A.dano * .12); } else Fisica.pancada(c, A.dano * jog.M.corpo * (A.duas ? 1.6 : 1), D.x, D.z, x, y, z);
    if (A.dur && c.arvore && A.lenha && Bolsa.gastaArma(jog.mao, .5)) quebrou(A);
  }
  function quebrou(A) { Som.toca('quebra', { v: .6 }); UI.aviso(A.nome + ' quebrou.', 'ruim'); const n = Bolsa.atalhos.find(id => id && Bolsa.tem(id) && EH_ARMA(id)); jog.mao = null; if (n) empunha(n); UI.sujo = true; }
  function empurra() {
    if (jog.golpe || jog.empurrao > 0 || jog.carro || jog.uso) return; if (jog.folego < 8) return; jog.folego -= 13 * jog.M.gasto; jog.esperaFolego = .9; jog.empurrao = .55; jog.golpe = { tipo: 'empurra', t: 0, dur: .46, feito: false, A: { empurra: true } }; Som.toca('vento', { r: .7 });
  }
  function acertaEmpurrao() { let n = 0; for (const z of Zumbis.lista) { if (z.morto) continue; const dx = z.x - jog.x, dz = z.z - jog.z, d = Math.hypot(dx, dz); if (d > 1.9 + z.raio || Math.abs(difAngulo(Cam.giro, Math.atan2(dx, dz))) > 1.05) continue; Zumbis.empurra(z, dx / (d || 1), dz / (d || 1), z.grande ? 1.2 : 5.4, z.grande ? .25 : 1.15); n++; } if (n) { Som.toca('carne', { v: .8, r: .8 }); Efeitos.treme(.2); Jogo.congela(.04); } else { const D = direcao(), oy = jog.y + 1, r = Mundo.raio(jog.x, oy, jog.z, Math.sin(Cam.giro), 0, Math.cos(Cam.giro), 1.7, 0); if (r.col && !r.col.veiculo) Fisica.pancada(r.col, 26 * jog.M.corpo, Math.sin(Cam.giro), Math.cos(Cam.giro), jog.x + D.x * r.d, oy, jog.z + D.z * r.d); } }

  /* ---------- rolar no chão: escapa da mordida ---------- */
  function rola(forca) {
    if (jog.rolo || !jog.vivo || jog.carro || jog.vasculha) return false; if (!forca && (!jog.noChao || jog.folego < 9 || jog.agua > .5)) return false; const C = Ctl, g = Cam.giro, s = Math.sin(g), c = Math.cos(g), l = Math.hypot(C.mx, C.mz), v = Math.hypot(jog.vx, jog.vz); let dx = -s, dz = -c;
    if (!forca && l > .2) { dx = (-c * C.mx + s * C.mz) / l; dz = (s * C.mx + c * C.mz) / l; } else if (v > .8) { dx = jog.vx / v; dz = jog.vz / v; }
    jog.rolo = { t: 0, dur: forca ? .8 : .58, dx, dz, v: forca ? Math.max(5, v * .85) : 7.6 * jog.M.vel }; jog.golpe = jog.uso = null; jog.preso = 0; jog.invencivel = Math.max(jog.invencivel, forca ? .2 : .42); if (!forca) { jog.folego = Math.max(0, jog.folego - 15 * jog.M.gasto); jog.esperaFolego = .7; } Som.toca('rola', { v: .9 }); Zumbis.barulho(jog.x, jog.z, 8 * jog.M.ruido); if (!jog.dentro && Ceu.est.chuva < .3) Efeitos.poeira(jog.x, jog.y, jog.z, 4, 0xb89a74, 1); return true;
  }
  /* agarra por trás quem ainda não viu você e derruba sem barulho */
  function finaliza(z) { if (jog.golpe || jog.carro || z.morto) return; jog.uso = null; jog.golpe = { tipo: 'agarra', t: 0, dur: .85, feito: false, A: { agarra: z } }; z.agarrado = 1; jog.giro = Math.atan2(z.x - jog.x, z.z - jog.z); Som.toca('pano'); }
  function terminaAgarra(z) { if (z.morto) return; z.agarrado = 0; const A = arma(), faca = A.corta && A.tipo === 'corpo', l = Math.hypot(z.x - jog.x, z.z - jog.z) || 1; Zumbis.fere(z, 9999, { dx: (jog.x - z.x) / l * .3, dz: (jog.z - z.z) / l * .3, emp: .2, arma: 'agarra', y: z.y + 1.45 * z.esc, corta: faca, leve: !faca, quieto: true }); Som.toca(faca ? 'corte' : 'pescoco', { v: .7 }); UI.pequeno('Sem barulho'); Metas.fez('furtivo'); Prog.ganha(4); if (faca && A.dur && Bolsa.gastaArma(jog.mao, .5)) quebrou(A); }

  /* motosserra: enquanto segura, corta quem estiver na frente. O "dur" dela é o tanque */
  let corteT = 0, corteS = 0, serraB = 0, faisca = 0;
  function motosserra(dt, A, quer) {
    const e = Bolsa.armas[jog.mao], on = quer && e && e.dur > 0 && jog.folego > 1; if (quer && !on && Ctl.apertou('ataca')) { Som.toca('vazio'); if (e && e.dur <= 0) UI.aviso(Bolsa.tem('gasolina') ? 'Sem gasolina na motosserra. Recarregue.' : 'A motosserra precisa de um galão de gasolina.'); }
    if (on && !(jog.serra > .05)) Som.toca('partida', { v: .7, r: 2.1 }); jog.serra = amortece(jog.serra || 0, on ? 1 : 0, on ? 11 : 7, dt); if (jog.serra < .01) jog.serra = 0; corteS -= dt; let cortando = corteS > 0;
    if (on) {
      e.dur = Math.max(0, e.dur - dt * 6); jog.fogoT = 1; jog.folego = Math.max(0, jog.folego - dt * 3 * jog.M.gasto); serraB -= dt; if (serraB <= 0) { serraB = .6; Zumbis.barulho(jog.x, jog.z, 52, true); } corteT -= dt; Efeitos.treme(.05); if (Math.random() < dt * 5) Efeitos.fumaca(jog.x + Math.sin(jog.giro) * .4, jog.y + 1.05, jog.z + Math.cos(jog.giro) * .4, .16, 0x5a5a5a, .5);
      if (corteT <= 0 && jog.serra > .5) {
        corteT = .085; const D = direcao(), ox = jog.x, oy = jog.y + 1.15, oz = jog.z; let n = 0; for (const z of Zumbis.lista) { if (z.morto || n > 2) continue; const dx = z.x - ox, dz = z.z - oz, d = Math.hypot(dx, dz) || 1; if (d - z.raio > A.alc || Math.abs(z.y - jog.y) > 1.4 || Math.abs(difAngulo(Cam.giro, Math.atan2(dx, dz))) > A.arco + .3 / Math.max(.5, d)) continue; n++; const baixo = z.rasteja || z.caido || z.tipo === 'cao'; Zumbis.fere(z, A.dano * jog.M.corpo * acaso(.85, 1.15), { dx: dx / d, dz: dz / d, emp: .12, arma: 'motosserra', corta: true, cabeca: Math.random() < .12, y: z.y + (baixo ? .35 : acaso(.8, 1.4)) * z.esc, parte: Math.random() < .5 ? umDe(['bracoE', 'bracoD', 'pernaE', 'pernaD']) : null }); }
        if (n) { cortando = true; corteS = .16; Efeitos.treme(.16); } else { const r = Mundo.raio(ox, oy, oz, D.x, D.y, D.z, A.alc, 0); if (r.col) { const c = r.col, x = ox + D.x * r.d, y = oy + D.y * r.d, z = oz + D.z * r.d, metal = c.metal || c.veiculo; corteS = .16; Efeitos.treme(.12); if (metal) Efeitos.faisca(x, y, z, 4); else Efeitos.lasca(x, y, z, -D.x, -D.z, c.arvore ? 0xc8a468 : 0xc0a888, 3); if (c.arvore && (faisca += .085) > .42) { faisca = 0; Acoes.cortaArvore(c, x, y, z); } if (c.veiculo) Frota.fere(c.veiculo, 3); else if (!c.obra) Fisica.pancada(c, A.dano * .8, D.x, D.z, x, y, z); } }
      }
    }
    Som.laco('serra', jog.serra * (cortando ? .35 : .8), .8 + jog.serra * .25); Som.laco('serraCorta', on && cortando ? .85 : 0, acaso(.94, 1.04));
  }
  const largaSerra = () => { if (jog.serra) { jog.serra = 0; Som.laco('serra', 0); Som.laco('serraCorta', 0); } };

  function recarrega() {
    const A = arma(), e = Bolsa.armas[jog.mao]; if (A.serra && e) { if (e.dur > A.dur * .85) return; if (!Bolsa.tira('gasolina')) return UI.aviso('Sem galão de gasolina.'); e.dur = A.dur; Som.toca('bebe', { r: .6 }); UI.aviso('Motosserra abastecida.'); UI.sujo = true; return; } if (A.tipo !== 'fogo' || !e || jog.recarga > 0 || e.carga >= A.pente || jog.uso) return; if (!Bolsa.tem(A.muni)) { if (jog.semMuni !== jog.mao || Math.random() < .3) UI.aviso('Sem ' + ITENS[A.muni].nome.toLowerCase() + '.'); jog.semMuni = jog.mao; return; }
    jog.recarga = jog.recDur = A.recarga * jog.M.rapido; if (A.muni === 'municao_escopeta') { const n = Math.min(A.pente - e.carga, Bolsa.conta(A.muni), 5); for (let i = 0; i < n; i++) Som.toca('cartucho', { em: jog.recDur * (.14 + i * .6 / n), r: acaso(.95, 1.06) }); } else Som.toca('pente', { em: jog.recDur * .25 }); Som.toca('ferrolho', { em: jog.recDur * .78 });
  }
  function fimRecarga() { const A = arma(), e = Bolsa.armas[jog.mao]; if (!e) return; const n = Math.min(A.pente - e.carga, Bolsa.conta(A.muni)); if (n > 0) { Bolsa.tira(A.muni, n); e.carga += n; } UI.sujo = true; }
  function dispara() {
    const A = arma(), e = Bolsa.armas[jog.mao]; if (jog.cool > 0 || jog.recarga > 0 || jog.uso || !e) return; if (e.carga <= 0) { Som.toca('vazio'); jog.cool = .3; recarrega(); return; }
    e.carga--; jog.cool = A.cad; jog.corpo.rec = 1; const mir = jog.mirando > .55, mov = Math.hypot(jog.vx, jog.vz) / 5, D = direcao().clone(), P = Cam.P, M = jog.M;
    const sp = ((mir ? A.disp * (1 + mov * 1.5) : (Ctl.toque ? (A.disp + A.dispQ) / 2 : A.dispQ) * (1 + mov * .5)) + jog.quente * (A.auto ? .011 : .007)) * M.disp * (jog.abaixado ? .8 : 1); jog.quente = Math.min(2.2, jog.quente + (A.auto ? .28 : .5));
    const ini = Cam.luneta > .5 ? 0 : Math.max(0, (jog.x - P.x) * D.x + (jog.y + 1.4 - P.y) * D.y + (jog.z - P.z) * D.z + .25), ox = P.x + D.x * ini, oy = P.y + D.y * ini, oz = P.z + D.z * ini, rx = -Math.cos(Cam.giro), rz = Math.sin(Cam.giro), ux = -D.y * Math.sin(Cam.giro), uy = Math.cos(Cam.inc), uz = -D.y * Math.cos(Cam.giro), ponta = jog.corpo.ponta(A.comp, v3).clone(), n = A.balins || 1, acertos = new Map();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * sp, sx = Math.cos(a) * q, sy = Math.sin(a) * q; let dx = D.x + rx * sx + ux * sy, dy = D.y + uy * sy, dz = D.z + rz * sx + uz * sy; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
      const w = Mundo.raio(ox, oy, oz, dx, dy, dz, 150, 0); let fim = w.d; const col = w.col, chao = w.chao, H = Zumbis.raio(ox, oy, oz, dx, dy, dz, fim, A.fura || 1);
      for (const h of H) { const queda = A.balins ? suave(26, 6, h.d) * .85 + .15 : 1, k = acertos.get(h.z) || { d: 0, cab: false, x: 0, y: 0, zz: 0 }; k.d += A.dano * queda * M.fogo * (h.cabeca ? (A.balins ? 1.7 : 2.7) * M.cabeca : 1); k.cab = k.cab || h.cabeca; k.parte = h.parte || k.parte; k.n = (k.n || 0) + 1; k.perto = h.d - ini * 0; k.x = ox + dx * h.d; k.y = oy + dy * h.d; k.zz = oz + dz * h.d; k.dx = dx; k.dz = dz; acertos.set(h.z, k); }
      if (H.length >= (A.fura || 1)) fim = H[H.length - 1].d; else if (col || chao) { const x = ox + dx * fim, y = oy + dy * fim, z = oz + dz * fim; if (chao) Efeitos.poeira(x, y, z, 3, 0xa88a64, .8); else { Efeitos.lasca(x, y, z, -dx, -dz, col.arvore ? 0x9a7448 : col.metal || col.objeto && col.objeto.carro ? 0xc8ccd0 : 0xc8b8a0, A.balins ? 2 : 5); if (i === 0) Som.toca(Math.random() < .25 ? 'ricochete' : col.metal || col.objeto && col.objeto.carro ? 'lata' : 'pedra', { x, z, v: .7 }); if (col.metal || col.objeto && col.objeto.carro) Efeitos.faisca(x, y, z, 4); if (col.veiculo) Frota.fere(col.veiculo, A.dano * .55); else Fisica.pancada(col, A.dano, dx, dz, x, y, z); } }
      if (A.muni === 'flecha' && Math.random() < .72) { const k = Math.max(0, fim - .3), x = ox + dx * k, z = oz + dz * k; Acoes.larga('flecha', 1, x, Mundo.piso(x, z, oy + dy * k + .3), z); }
      if (i < 5) Efeitos.traco(ponta.x, ponta.y, ponta.z, ox + dx * fim, oy + dy * fim, oz + dz * fim);
    }
    for (const [z, k] of acertos) { const furt = !z.alerta && k.cab, morreu = Zumbis.fere(z, k.d * (furt ? 1.6 : 1), { dx: k.dx, dz: k.dz, emp: A.emp, cabeca: k.cab, arma: A.id, y: k.y, x: k.x, z: k.zz, tiro: true, forca: k.d, parte: k.cab ? null : k.parte, derruba: A.balins && k.n > 3 && z.dist < 9 ? .75 : A.dano > 80 ? .3 : 0, sobe: A.balins && k.n > 4 ? 1.6 : 0 }); if (morreu && (k.cab || A.balins)) Jogo.congela(.045); UI.acerto(morreu, k.cab); Som.toca(k.cab ? 'osso' : 'carne', { x: z.x, z: z.z, v: .7 }); Som.toca(k.cab ? 'acertoCabeca' : 'acerto', { v: morreu ? 1 : .7 }); }
    EST.conta.tiros++; m4.copy(jog.corpo.itemMalha.matrix); const E = m4.elements; E[12] = ponta.x; E[13] = ponta.y; E[14] = ponta.z; const mudo = (A.id === 'pistola' || A.id === 'submetralhadora') && Bolsa.tem('silenciador') ? Bolsa.armas.silenciador : null; if (!A.quieta) Efeitos.clarao(m4, mudo ? .35 : A.longa ? 1.35 : 1); if (A.id !== 'revolver' && !A.quieta) { const f = acaso(1.6, 2.6); Fisica.capsula(ponta.x - D.x * A.comp, ponta.y, ponta.z - D.z * A.comp, rx * f + jog.vx * .7 + acaso(-.3, .3), acaso(1.6, 2.6), rz * f + jog.vz * .7 + acaso(-.3, .3), A.muni === 'municao_escopeta'); } Som.toca(mudo ? 'abafado' : A.som, { v: jog.dentro ? 1.1 : 1 }); Zumbis.barulho(jog.x, jog.z, A.ruido * (mudo ? .26 : 1) * (jog.dentro ? .8 : 1), !(mudo || A.quieta)); if (mudo && (mudo.dur -= 1) <= 0) { Bolsa.tira('silenciador'); UI.aviso('O silenciador entupiu.', 'ruim'); }
    Cam.sobe += A.rec * (mir ? .8 : 1.1); Cam.volta += A.rec * .55; Cam.giro += acaso(-.35, .35) * A.rec; Efeitos.treme(A.rec * 5); if (Bolsa.gastaArma(jog.mao, 1)) quebrou(A); else if (e.carga <= 0) jog.cool = Math.max(jog.cool, .25);
  }

  /* ---------- cada quadro ---------- */
  const O = { x: 0, z: 0, ignora: null }, PISOS = ['passoMato', 'passo', 'passoTerra', 'passoTerra', 'passoPiso', 'passoAgua'];
  function anda(dt) {
    const M = jog.M, A = arma(), C = Ctl, l = Math.hypot(C.mx, C.mz), m = Math.min(1, l), g = Cam.giro, s = Math.sin(g), c = Math.cos(g); let ix = 0, iz = 0; if (l > .05) { ix = (-c * C.mx + s * C.mz) / l * m; iz = (s * C.mx + c * C.mz) / l * m; }
    const frente = C.mz > .3 || C.toque; if (jog.vasculha || jog.golpe && jog.golpe.A.agarra) { ix = iz = 0; }
    const querCorrer = C.corre && l > .4 && frente && !jog.abaixado && jog.mirando < .3 && !jog.uso && !jog.golpe && jog.agua < .7; jog.correndo = querCorrer && (jog.correndo ? jog.folego > 0 : jog.folego > 14);
    let v = jog.abaixado ? 1.95 : jog.correndo ? 6.7 : 4.3; if (jog.mirando > .3) v = Math.min(v, 2.3); if (jog.uso || jog.recarga > 0 && !jog.correndo) v *= .68; if (jog.golpe) v *= .55; if (jog.serra > .3) v *= .66; if (jog.folego < 1 && !jog.correndo) v *= .86; v *= M.vel * (1 - limita(jog.agua, 0, 1) * .5) * (jog.vida < 25 ? .9 : 1) * (Bolsa.peso() > Bolsa.cap() ? .7 : 1) * (jog.preso > 0 ? .4 : 1);
    const k = jog.noChao ? (l > .05 ? 11 : 13) : 2.2, R = jog.rolo; if (R) { R.t += dt / R.dur; const f = R.v * (1 - suave(.5, 1, R.t) * .7); jog.vx = R.dx * f; jog.vz = R.dz * f; jog.correndo = false; if (R.t >= 1) jog.rolo = null; } else { jog.vx = amortece(jog.vx, ix * v, k, dt); jog.vz = amortece(jog.vz, iz * v, k, dt); }
    /* para onde o corpo olha */
    const encara = !R && (jog.mirando > .1 || jog.golpe && !jog.golpe.A.agarra || (A.tipo === 'fogo' && jog.fogoT > 0) || jog.uso); const alvo = R ? Math.atan2(R.dx, R.dz) : encara ? g : l > .05 && !jog.vasculha ? Math.atan2(jog.vx, jog.vz) : jog.giro; jog.giro = amorteceAngulo(jog.giro, alvo, R ? 40 : encara ? 18 : 10, dt);
    /* pulo e gravidade */
    if (C.apertou('rola') && !R) rola(); else if (C.apertou('pula') && l > .3 && (C.mz < .35 * l || jog.mirando > .3) && !R && jog.noChao) rola(); else if (C.apertou('pula') && jog.noChao && !R && !jog.vasculha && jog.folego > 6) { if (jog.abaixado) jog.abaixado = false; else { jog.vy = 5.5; jog.noChao = false; jog.folego -= 7 * M.gasto; jog.esperaFolego = .6; Som.toca('passo', { v: 1.2 }); } }
    const ax = jog.x, az = jog.z, d = Math.hypot(jog.vx, jog.vz) * dt, n = Math.max(1, Math.ceil(d / .22)); let piso = jog.y;
    for (let i = 0; i < n; i++) {
      const px = jog.x, pz = jog.z; O.x = jog.x + jog.vx * dt / n; O.z = jog.z + jog.vz * dt / n; piso = Mundo.resolve(O, .34, jog.y, jog.abaixado ? 1.1 : 1.7);
      if (Mundo.profundidade(O.x, O.z) > 1.2 && piso < Mundo.nivelAgua - .9) { O.x = px; O.z = pz; piso = Mundo.piso(px, pz, jog.y); } jog.x = O.x; jog.z = O.z;
    }
    const w = dt > 0 ? Math.hypot(jog.x - ax, jog.z - az) / dt : 0; if (w < Math.hypot(jog.vx, jog.vz) * .6) { jog.vx = amortece(jog.vx, (jog.x - ax) / dt, 12, dt); jog.vz = amortece(jog.vz, (jog.z - az) / dt, 12, dt); }
    if (jog.noChao) { if (jog.y - piso > .5) { jog.noChao = false; jog.vy = 0; } else jog.y = amortece(jog.y, piso, 18, dt); }
    if (!jog.noChao) { jog.vy -= 15 * dt; jog.y += jog.vy * dt; if (jog.y <= piso && jog.vy <= 0) { if (jog.vy < -10.5) fere((-jog.vy - 10) * 9, 'queda'); jog.y = piso; jog.noChao = true; jog.vy = 0; Som.toca('passo', { v: 1.6 }); Efeitos.poeira(jog.x, jog.y, jog.z, 3); } }
    jog.andado += d; EST.conta.metros += Math.hypot(jog.x - ax, jog.z - az); jog.agua = Math.max(0, Math.min(1.6, Mundo.nivelAgua - jog.y)); if (Mundo.profundidade(jog.x, jog.z) < -.1) jog.agua = 0;
    /* passos: um som e um barulho a cada pisada */
    const f = Math.floor(jog.corpo.fase / Math.PI), vel = Math.hypot(jog.vx, jog.vz); jog.ruidoAtual = amortece(jog.ruidoAtual, vel < .4 ? 0 : jog.abaixado ? 2.2 : jog.correndo ? 17 : jog.mirando > .3 ? 5 : 9.5, 6, dt);
    if (f !== passo) { passo = f; if (jog.noChao && vel > .6) { const r = (jog.abaixado ? 2 : jog.correndo ? 17 : jog.mirando > .3 ? 4.5 : 9.5) * M.ruido; Som.toca(jog.agua > .08 ? 'passoAgua' : jog.dentro ? 'passoPiso' : PISOS[Mundo.superficie(jog.x, jog.z, jog.y)], { v: jog.abaixado ? .3 : jog.correndo ? 1.4 : .8 }); Zumbis.barulho(jog.x, jog.z, r, false, true); if (jog.agua > .08) Efeitos.respingo(jog.x, Mundo.nivelAgua, jog.z, 5); else if (jog.correndo && !jog.dentro && Ceu.est.chuva < .3) Efeitos.poeira(jog.x, jog.y, jog.z, 1, 0xb89a74, .7); } }
  }
  function corpoVivo(dt) {
    const M = jog.M; jog.fome = Math.max(0, jog.fome - dt * .083 * M.fome * (jog.correndo ? 1.6 : 1)); jog.sede = Math.max(0, jog.sede - dt * .125 * M.fome * (jog.correndo ? 1.7 : 1)); jog.ultimoGolpe += dt; jog.preso = Math.max(0, (jog.preso || 0) - dt);
    if (jog.correndo) { jog.folego = Math.max(0, jog.folego - dt * 11.5 * M.gasto); jog.esperaFolego = .9; } else { jog.esperaFolego -= dt; if (jog.esperaFolego <= 0) jog.folego = Math.min(M.folegoMax, jog.folego + dt * (Math.hypot(jog.vx, jog.vz) < .5 ? 27 : 19) * (jog.fome < 15 || jog.sede < 15 ? .6 : 1) * (jog.infec > 60 ? .7 : 1)); }
    if (jog.fome > 45 && jog.sede > 45 && jog.vida < M.vidaMax && jog.ultimoGolpe > 6 && jog.infec < 40 && !jog.sangra) jog.vida = Math.min(M.vidaMax, jog.vida + dt * .55);
    if (jog.fome <= 0) fere(dt * .55, 'fome'); if (jog.sede <= 0) fere(dt * .75, 'sede'); if (jog.sangra > 0) { fere(dt * .65, 'sangue'); if (EST.melhorias.medico) jog.sangra -= dt / 14; if (Math.random() < dt * 1.3) Efeitos.marca(jog.x + acaso(-.2, .2), jog.y, jog.z + acaso(-.2, .2), acaso(.05, .12)); }
    if (jog.infec > 0) { jog.infec = Math.min(100, jog.infec + dt * .09); if (jog.infec >= 100) fere(dt * 1.1, 'infeccao'); }
    if (jog.folego < 22) { respira -= dt; if (respira <= 0) { Som.toca('folego'); respira = .85; } } if (jog.vida < 28) { coracao -= dt; if (coracao <= 0) { Som.toca('coracao', { v: .8 }); coracao = .95; } }
  }

  function atualiza(dt) {
    const C = Ctl; jog.cool = Math.max(0, jog.cool - dt); jog.quente = Math.max(0, jog.quente - dt * 1.7); jog.empurrao = Math.max(0, jog.empurrao - dt); jog.invencivel = Math.max(0, jog.invencivel - dt); jog.ultimoAtaque = (jog.ultimoAtaque || 0) + dt; jog.fogoT = Math.max(0, (jog.fogoT || 0) - dt);
    if (!jog.vivo) { largaSerra(); pose(dt); return; }
    /* olhar */
    const zoom = Cam.luneta > .5 ? .3 : 1 - jog.mirando * .35; Cam.giro += C.olhaX * zoom; Cam.inc = limita(Cam.inc + C.olhaY * zoom, -1.15, 1.05);
    const p = Cam.sobe * (1 - Math.exp(-28 * dt)); Cam.sobe -= p; Cam.inc = Math.min(1.05, Cam.inc + p); const q = Cam.volta * (1 - Math.exp(-6 * dt)); if (Cam.sobe < .004) { Cam.volta -= q; Cam.inc -= q; }
    if (jog.mao && !Bolsa.tem(jog.mao)) { const a = jog.antes; jog.mao = null; if (a && Bolsa.tem(a)) jog.mao = a; UI.sujo = true; }
    const A = arma(), b = Mundo.predioEm(jog.x, jog.z); jog.dentro = b; corpoVivo(dt); if (!jog.vivo) return;
    if (jog.carro) { largaSerra(); noCarro(dt, A); return; }

    if (C.apertou('abaixa')) { jog.abaixado = !jog.abaixado; Som.toca('pano', { v: .4 }); } if (jog.correndo) jog.abaixado = false; if (C.apertou('lanterna')) lanterna(); if (C.apertou('cura')) curaRapida(); if (C.apertou('prox')) gira(1); if (C.apertou('ant')) gira(-1); for (let i = 0; i < 6; i++) if (C.apertou('at' + (i + 1))) atalho(i);
    const construindo = Obras.modo, pode = !construindo && !jog.vasculha && !jog.rolo; const mira = C.mira && pode && !jog.uso && !(jog.golpe && !jog.golpe.A.empurra) && A !== SOCO; jog.mirando = amortece(jog.mirando, mira ? 1 : 0, mira ? 15 : 11, dt); if (jog.mirando < .002) jog.mirando = 0;
    if (pode) {
      if (C.apertou('empurra')) empurra(); if (C.apertou('recarrega')) recarrega();
      if (A.serra) motosserra(dt, A, C.ataca && !jog.uso && !jog.golpe); else if (C.ataca || C.apertou('ataca')) { jog.fogoT = 1.2; if (A.tipo === 'corpo') golpeia(); else if (A.tipo === 'fogo') { if (A.auto || C.apertou('ataca') || C.ataqueToque) dispara(); } else if (A.tipo === 'arremesso' && C.apertou('ataca') && !jog.golpe && jog.cool <= 0) { jog.golpe = { tipo: 'arremessa', t: 0, dur: .52, feito: false, A: { joga: jog.mao } }; Som.toca('vento', { r: .8 }); } }
    }
    if (!A.serra || !pode) largaSerra();
    if (jog.recarga > 0) { jog.recarga -= dt; if (jog.recarga <= 0) { jog.recarga = 0; fimRecarga(); } }
    if (jog.uso) { jog.uso.t += dt; if (jog.uso.t >= jog.uso.dur) terminaUso(); }
    if (jog.golpe) { const g = jog.golpe; g.t += dt / g.dur; if (g.t > .4 && !g.feito) { g.feito = true; if (g.A.empurra) acertaEmpurrao(); else if (g.A.agarra) terminaAgarra(g.A.agarra); else if (g.A.joga) Acoes.joga(g.A.joga); else acerta(g); } if (g.t >= 1) jog.golpe = null; }
    if (C.toque && (C.ataca || jog.mirando > .4) && A.tipo === 'fogo') ajudaMira(dt);
    anda(dt); pose(dt);
  }
  /* dirigindo: a mão livre atira com arma curta pela janela */
  function noCarro(dt, A) {
    const C = Ctl, curta = A.tipo === 'fogo' && !A.longa, quer = curta && (C.mira || C.ataca) && jog.carro.vida > 0; jog.mirando = amortece(jog.mirando, quer ? 1 : 0, 11, dt); if (jog.mirando < .002) jog.mirando = 0; if (quer) jog.carro.semOlhar = 0;
    for (let i = 0; i < 6; i++) if (C.apertou('at' + (i + 1))) atalho(i); if (C.apertou('prox')) gira(1); if (C.apertou('ant')) gira(-1); if (C.apertou('cura')) curaRapida();
    if (curta) { if (C.apertou('recarrega')) recarrega(); if (jog.mirando > .4 && (A.auto && C.ataca || C.apertou('ataca') || C.ataqueToque)) dispara(); if (C.toque && jog.mirando > .4) ajudaMira(dt); }
    if (jog.recarga > 0) { jog.recarga -= dt; if (jog.recarga <= 0) { jog.recarga = 0; fimRecarga(); } } if (jog.uso) { jog.uso.t += dt; if (jog.uso.t >= jog.uso.dur) terminaUso(); }
    Frota.dirige(dt); pose(dt);
  }
  /* no toque, a mira desliza sozinha para o zumbi mais perto do centro */
  function ajudaMira(dt) { const D = direcao(), P = Cam.P; let m = null, md = .2; for (const z of Zumbis.lista) { if (z.morto || z.dist > 45) continue; const dx = z.x - P.x, dy = z.y + 1.42 * z.esc - P.y, dz = z.z - P.z, L = Math.hypot(dx, dy, dz), a = Math.acos(limita((dx * D.x + dy * D.y + dz * D.z) / L, -1, 1)) + z.dist * .002; if (a < md && Mundo.visao(jog.x, jog.y + 1.4, jog.z, z.x, z.y + 1.4, z.z)) { md = a; m = [Math.atan2(dx, dz), Math.asin(dy / L)]; } } if (m) { const k = 1 - Math.exp(-9 * dt); Cam.giro += difAngulo(Cam.giro, m[0]) * k; Cam.inc += (m[1] - Cam.inc) * k; } }

  const E = {};
  function pose(dt) {
    const A = arma(), c = jog.carro; E.x = jog.x; E.y = jog.y; E.z = jog.z; E.giro = jog.giro; E.giroMira = Cam.giro; E.inclina = Cam.inc; E.vx = c ? 0 : jog.vx; E.vz = c ? 0 : jog.vz; E.noAr = !jog.noChao; E.mira = jog.mirando > .08 || A.tipo === 'fogo' && jog.fogoT > 0 && !jog.correndo; E.abaixado = jog.abaixado; E.correndo = jog.correndo; E.arma = jog.mao ? A : null; E.golpe = jog.golpe; E.serra = jog.serra; E.vivo = jog.vivo; E.vasculha = jog.vasculha; E.itemMao = jog.uso ? jog.uso.id : jog.mao;
    E.uso = jog.uso ? limita(jog.uso.t / jog.uso.dur, .01, .99) : 0; E.usoTipo = jog.uso ? ITENS[jog.uso.id].tipo : ''; E.recarga = jog.recarga > 0 ? jog.recarga / jog.recDur : 0; E.dirigindo = !!c; E.rolo = jog.rolo ? limita(jog.rolo.t, .001, .999) : 0; E.incX = E.incZ = 0; if (c) { const p = Frota.assento(c, v3), m = jog.mirando > .1; E.x = p.x; E.y = p.y; E.z = p.z; E.giro = c.giro; E.giroMira = m ? Cam.giro : c.giro + limita(difAngulo(c.giro, Cam.giro), -1, 1); if (!m) E.inclina = 0; E.incX = c.incX; E.incZ = c.incZ; E.moto = !!c.V.duas; E.maos = Frota.maos(c); E.mira = m; E.correndo = false; }
    if (dt > 0) jog.corpo.atualiza(dt, E); jog.corpo.grupo.visible = Cam.dist > .62 && Cam.luneta < .5;
    /* luz da lanterna sai do ombro e acompanha o olhar */
    const L = Efeitos.lanterna, on = jog.lanterna && jog.vivo && !c; L.intensity = on ? mistura(7, 26, Ceu.est.escuro) * (jog.dentro ? .55 : 1) : 0; if (on) { const d = direcao(); L.position.set(jog.x - Math.cos(Cam.giro) * .22 + d.x * .35, jog.y + (jog.abaixado ? .95 : 1.42), jog.z + Math.sin(Cam.giro) * .22 + d.z * .35); L.target.position.set(L.position.x + d.x * 8, L.position.y + d.y * 8, L.position.z + d.z * 8); }
  }

  /* ---------- câmera ---------- */
  function camera(dt) {
    const c = Cam.obj, m = jog.mirando, A = arma(), car = jog.carro, ret = c.aspect < .9, lun = A.zoom && m > .8 && !jog.recarga; Cam.luneta = amortece(Cam.luneta, lun ? 1 : 0, 26, dt); const L = Cam.luneta > .5;
    /* no carro a câmera recua conforme o tamanho e fica um pouco para trás quando ele arranca */
    let D = mistura(jog.dentro ? 2.5 : 3.5, jog.dentro ? 1.3 : 1.65, m), lado = mistura(ret ? .34 : .48, .56, m), al = mistura(1.56, 1.06, jog.corpo.ab) + m * .06 - jog.corpo.rolo * .5;
    if (car) { const V = car.V, vel = Math.hypot(car.vx, car.vz), ac = dt > 0 ? limita((vel - (Cam.velA || 0)) / dt, -14, 9) : 0; Cam.velA = vel; Cam.puxa = amortece(Cam.puxa || 0, ac * .07, 2.6, dt); D = (V.d * .92 + 3.7 + vel * .035 + Cam.puxa) * (1 - m * .38) * (ret ? 1.12 : 1); lado = m * V.w * .42; al = V.h * .5 + 1.2 + m * .25; } if (!jog.vivo) { D = 4.6; lado = 0; al = .9; Cam.inc = amortece(Cam.inc, -.62, 1.4, dt); Cam.giro += dt * .12; }
    Cam.y = Math.abs(Cam.y - jog.y) > 3 ? jog.y : amortece(Cam.y, jog.y, 15, dt); const g = Cam.giro, i = limita(Cam.inc, -1.2, 1.1), ci = Math.cos(i), dx = Math.sin(g) * ci, dy = Math.sin(i), dz = Math.cos(g) * ci, rx = -Math.cos(g), rz = Math.sin(g), px = jog.x, py = Cam.y + al, pz = jog.z;
    if (L) { Cam.dist = .01; Cam.P.set(px + dx * .1 + rx * .1, py + .02, pz + dz * .1 + rz * .1); }
    else {
      let l = lado; if (l > .02) { const r = Mundo.raio(px, py, pz, rx, 0, rz, l + .3, 1); l = limita(r.d - .26, 0, l); } const ox = px + rx * l, oz = pz + rz * l; let livre = D; for (const [a, b] of [[0, 0], [.16, 0], [-.16, 0], [0, .14]]) { const r = Mundo.raio(ox + rx * a, py + b, oz + rz * a, -dx, -dy, -dz, D + .3, 1); livre = Math.min(livre, Math.max(.3, r.d - .24)); }
      Cam.dist = livre < Cam.dist ? amortece(Cam.dist, livre, 40, dt) : amortece(Cam.dist, livre, car ? 4 : 7, dt); if (Cam.dist > livre + .25) Cam.dist = livre + .1; Cam.P.set(ox - dx * Cam.dist, py - dy * Cam.dist, oz - dz * Cam.dist); const h = Mundo.altura(Cam.P.x, Cam.P.z) + .22; if (Cam.P.y < h) Cam.P.y = h;
    }
    let fov = ret ? 74 : 62; if (car) fov += limita(Math.abs(car.v) * .5, 0, 15) - m * 12; else if (L) fov = A.zoom; else fov = mistura(fov + jog.corpo.and * (jog.correndo ? 5 : 0), ret ? 58 : 47, m); Cam.fov = amortece(Cam.fov, fov, L ? 40 : 10, dt); c.fov = Cam.fov;
    const t = Efeitos.tremor, a = U.uTempo.value, s = t * t * .05 + t * .006; c.position.copy(Cam.P); Cam.D.set(dx, dy, dz); c.lookAt(Cam.P.x + dx, Cam.P.y + dy, Cam.P.z + dz); if (t > .001) { c.rotateX(Math.sin(a * 71) * s); c.rotateY(Math.sin(a * 83 + 1) * s); c.rotateZ(Math.sin(a * 59 + 2) * s * .8); } Cam.tomba = amortece(Cam.tomba || 0, car ? (car.V.duas ? car.incZ * .3 : car.incZ * .12) : 0, 7, dt); if (Math.abs(Cam.tomba) > .001) c.rotateZ(Cam.tomba); if (car) { const t2 = suave(24, 44, Math.abs(car.v)) * .0016 + (car.sup !== 1 ? Math.min(1, Math.abs(car.v) / 20) * .0022 : 0); if (t2 > 0 && Ajustes.tremor) { c.rotateX(Math.sin(a * 47) * t2); c.rotateY(Math.sin(a * 38 + 1) * t2 * .6); } } c.updateProjectionMatrix(); c.updateMatrixWorld();
    const claro = 1 - Ceu.est.escuro; Cam.expo = amortece(Cam.expo, jog.dentro ? mistura(1.34, 1.6, claro) : mistura(1.3, 1, claro) + claro * .42 * Math.max(suave(16.4, 18, Ceu.est.hora), suave(8, 6, Ceu.est.hora)), 1.8, dt);
  }
  /* o que está no centro da tela, para a cor da mira */
  function noAlvo() { const D = direcao(), P = Cam.P, A = arma(); if (A.tipo !== 'fogo') return false; const r = Mundo.raio(P.x, P.y, P.z, D.x, D.y, D.z, 90, 0); return Zumbis.raio(P.x, P.y, P.z, D.x, D.y, D.z, r.d, 1).length > 0; }

  return { monta, recalcula, arma, direcao, empunha, atalho, usa, curaRapida, lanterna, fere, recarrega, atualiza, camera, pose, noAlvo, rola, finaliza };
})();
