'use strict';
/* Tudo que se acha, se come, se veste e se fabrica, e a mochila do jogador. */

/* tipo: corpo (arma branca), fogo, arremesso, comida, bebida, cura, municao, material, equip.
   Só existe uma arma de cada tipo na mochila: achar outra igual devolve a resistência dela. */
const ITENS = {
  faca: { nome: 'Faca', tipo: 'corpo', dano: 25, alc: 1.45, arco: .6, tempo: .42, folego: 5, dur: 95, emp: .6, golpes: ['estoca', 'direita'], furtivo: true, corta: true, peso: .4, txt: 'Rápida e silenciosa. Pelas costas, mata na hora.' },
  facao: { nome: 'Facão', tipo: 'corpo', dano: 40, alc: 1.75, arco: 1, tempo: .54, folego: 8, dur: 150, emp: 1, golpes: ['direita', 'esquerda'], corta: true, peso: 1, txt: 'Corta bem e pega mais de um de cada vez.' },
  taco: { nome: 'Taco', tipo: 'corpo', dano: 34, alc: 1.95, arco: 1.05, tempo: .64, folego: 9, dur: 110, emp: 2.6, duas: true, descanso: 'ombro', golpes: ['direita', 'esquerda'], peso: 1.6, txt: 'Empurra os zumbis para longe a cada pancada.' },
  taco_pregos: { nome: 'Taco com pregos', tipo: 'corpo', dano: 50, alc: 1.95, arco: 1.05, tempo: .66, folego: 10, dur: 105, emp: 2.4, duas: true, descanso: 'ombro', golpes: ['direita', 'esquerda'], corta: true, peso: 1.9, txt: 'O mesmo taco, com opinião.' },
  pe_de_cabra: { nome: 'Pé de cabra', tipo: 'corpo', dano: 37, alc: 1.7, arco: .85, tempo: .58, folego: 8, dur: 420, emp: 1.6, golpes: ['direita', 'cima'], abre: true, peso: 1.8, txt: 'Quase não gasta e vasculha tudo mais rápido.' },
  machado: { nome: 'Machado', tipo: 'corpo', dano: 68, alc: 1.95, arco: .7, tempo: .84, folego: 13, dur: 190, emp: 2, duas: true, descanso: 'ombro', golpes: ['cima', 'direita'], corta: true, lenha: true, peso: 2.4, txt: 'Pesado e forte. Também tira madeira das árvores.' },
  lanca: { nome: 'Lança', tipo: 'corpo', dano: 46, alc: 2.75, arco: .34, tempo: .6, folego: 8, dur: 90, emp: 1.8, duas: true, descanso: 'lanca', golpes: ['estoca'], furtivo: true, corta: true, peso: 1.7, txt: 'Mantém os zumbis à distância.' },

  marreta: { nome: 'Marreta', tipo: 'corpo', dano: 96, alc: 1.95, arco: .85, tempo: 1.02, folego: 17, dur: 340, emp: 4.6, duas: true, descanso: 'ombro', golpes: ['cima', 'direita'], derruba: .9, peso: 4, txt: 'Lenta. Quem leva uma voa longe ou não levanta.' },
  motosserra: { nome: 'Motosserra', tipo: 'corpo', dano: 21, alc: 1.7, arco: .6, tempo: .5, folego: 2, dur: 420, emp: .2, duas: true, descanso: 'serra', golpes: ['estoca'], serra: true, corta: true, lenha: true, peso: 5, txt: 'Segure para cortar. Bebe gasolina e acorda a vizinhança. Recarregar usa um galão.' },

  pistola: { nome: 'Pistola', tipo: 'fogo', dano: 34, cad: .19, pente: 12, recarga: 1.3, disp: .011, dispQ: .04, rec: .02, muni: 'municao_pistola', som: 'pistola', ruido: 48, comp: .22, dur: 400, emp: .8, peso: 1, txt: 'Leve e certeira. O tiro chama atenção.' },
  revolver: { nome: 'Revólver', tipo: 'fogo', dano: 64, cad: .44, pente: 6, recarga: 1.9, disp: .009, dispQ: .036, rec: .045, muni: 'municao_pistola', som: 'revolver', ruido: 56, comp: .24, dur: 500, emp: 1.8, peso: 1.2, txt: 'Seis tiros fortes com munição de pistola.' },
  escopeta: { nome: 'Escopeta', tipo: 'fogo', longa: true, dano: 19, balins: 9, cad: .82, pente: 6, recarga: 2.3, disp: .055, dispQ: .072, rec: .07, muni: 'municao_escopeta', som: 'escopeta', ruido: 66, comp: .66, dur: 320, emp: 3.4, peso: 3.2, txt: 'De perto, limpa o corredor.' },
  rifle: { nome: 'Rifle de caça', tipo: 'fogo', longa: true, dano: 135, cad: 1.1, pente: 5, recarga: 2.2, disp: .0015, dispQ: .05, rec: .06, zoom: 20, fura: 2, muni: 'municao_rifle', som: 'rifle', ruido: 80, comp: .8, dur: 300, emp: 2.5, peso: 3.4, txt: 'Um tiro, um zumbi. Às vezes dois.' },
  fuzil: { nome: 'Fuzil', tipo: 'fogo', longa: true, dano: 38, cad: .1, auto: true, pente: 30, recarga: 2.1, disp: .017, dispQ: .046, rec: .014, muni: 'municao_rifle', som: 'fuzil', ruido: 68, comp: .68, dur: 700, emp: .9, peso: 3.6, txt: 'Do exército. Segura o gatilho e come munição.' },

  submetralhadora: { nome: 'Submetralhadora', tipo: 'fogo', dano: 25, cad: .078, auto: true, pente: 32, recarga: 1.7, disp: .02, dispQ: .044, rec: .011, muni: 'municao_pistola', som: 'metralha', ruido: 52, comp: .36, dur: 700, emp: .55, peso: 2.3, txt: 'Curta o bastante para usar pela janela do carro.' },
  besta: { nome: 'Besta', tipo: 'fogo', longa: true, dano: 135, cad: .5, pente: 1, recarga: 1.25, disp: .003, dispQ: .03, rec: .012, muni: 'flecha', som: 'besta', ruido: 6, comp: .5, dur: 260, emp: 2.4, quieta: true, peso: 2.6, txt: 'Quase muda. Dá para catar a flecha de volta.' },

  molotov: { nome: 'Molotov', tipo: 'arremesso', raio: 3.4, peso: .6, txt: 'Põe fogo no chão por dez segundos.' },
  granada: { nome: 'Granada', tipo: 'arremesso', raio: 7, dano: 260, peso: .5, txt: 'Explode três segundos depois.' },
  sinalizador: { nome: 'Sinalizador', tipo: 'arremesso', peso: .2, txt: 'Luz e chiado: os zumbis vão até ele e esquecem você.' },
  despertador: { nome: 'Bomba despertador', tipo: 'arremesso', raio: 6.5, dano: 250, peso: .7, txt: 'Toca, junta os zumbis em volta e explode.' },
  garrafa: { nome: 'Garrafa vazia', tipo: 'arremesso', peso: .2, txt: 'O barulho do vidro distrai. Também vira molotov.' },

  enlatado: { nome: 'Carne enlatada', tipo: 'comida', fome: 34, peso: .4 },
  feijao: { nome: 'Feijão em lata', tipo: 'comida', fome: 30, peso: .4 },
  milho_lata: { nome: 'Milho em lata', tipo: 'comida', fome: 24, sede: 4, peso: .4 },
  sardinha: { nome: 'Sardinha', tipo: 'comida', fome: 22, peso: .2 },
  biscoito: { nome: 'Biscoito', tipo: 'comida', fome: 16, sede: -4, peso: .2 },
  barra: { nome: 'Barra de cereal', tipo: 'comida', fome: 14, folego: 40, peso: .1 },
  fruta: { nome: 'Manga', tipo: 'comida', fome: 12, sede: 10, vida: 4, peso: .2 },
  pao: { nome: 'Pão', tipo: 'comida', fome: 18, peso: .2 },
  legume: { nome: 'Cenoura', tipo: 'comida', fome: 15, sede: 4, vida: 3, peso: .2 },
  carne_crua: { nome: 'Carne crua', tipo: 'comida', fome: 16, risco: 24, peso: .5, txt: 'Melhor assar antes numa fogueira.' },
  carne_assada: { nome: 'Carne assada', tipo: 'comida', fome: 46, vida: 8, peso: .4 },
  racao: { nome: 'Ração de cachorro', tipo: 'comida', fome: 14, vida: -2, peso: .6, txt: 'Tem um caramelo por aí que vai gostar disto.' },
  agua: { nome: 'Água', tipo: 'bebida', sede: 42, peso: .5 },
  agua_suja: { nome: 'Água suja', tipo: 'bebida', sede: 30, risco: 22, peso: .5, txt: 'Ferva numa fogueira antes de beber.' },
  refrigerante: { nome: 'Refrigerante', tipo: 'bebida', sede: 24, fome: 6, folego: 60, peso: .4 },
  coco: { nome: 'Coco gelado', tipo: 'bebida', sede: 34, fome: 8, vida: 4, peso: .8 },

  bandagem: { nome: 'Bandagem', tipo: 'cura', vida: 24, estanca: true, tempo: 1.7, peso: .1, txt: 'Recupera um pouco de vida e para o sangramento.' },
  kit_medico: { nome: 'Kit médico', tipo: 'cura', vida: 80, estanca: true, infec: 25, tempo: 3, peso: .9, txt: 'Recupera quase toda a vida.' },
  antibiotico: { nome: 'Antibiótico', tipo: 'cura', infec: 100, tempo: 1.4, peso: .1, txt: 'O único remédio contra a infecção das mordidas.' },
  analgesico: { nome: 'Analgésico', tipo: 'cura', vida: 12, folego: 100, tempo: 1.2, peso: .1, txt: 'Alivia a dor e devolve o fôlego.' },

  municao_pistola: { nome: 'Munição de pistola', tipo: 'municao', peso: .012 },
  municao_escopeta: { nome: 'Cartuchos', tipo: 'municao', peso: .04 },
  municao_rifle: { nome: 'Munição de rifle', tipo: 'municao', peso: .02 },
  flecha: { nome: 'Flecha', tipo: 'municao', peso: .05 },

  madeira: { nome: 'Madeira', tipo: 'material', peso: .8 }, metal: { nome: 'Metal', tipo: 'material', peso: .7 }, pregos: { nome: 'Pregos', tipo: 'material', peso: .01 }, pano: { nome: 'Pano', tipo: 'material', peso: .1 },
  fita: { nome: 'Fita adesiva', tipo: 'material', peso: .1, txt: 'Conserta a arma que está na mão.', usa: 'conserta' }, gasolina: { nome: 'Galão de gasolina', tipo: 'material', peso: 3.6, txt: 'Dez litros. Serve no carro e no molotov.' }, polvora: { nome: 'Pólvora', tipo: 'material', peso: .2 }, sementes: { nome: 'Sementes', tipo: 'material', peso: .05, txt: 'Plante num canteiro.' },
  ferramentas: { nome: 'Caixa de ferramentas', tipo: 'material', peso: 2.2, txt: 'Conserta carros e deixa qualquer arma como nova.', usa: 'conserta' },

  lanterna: { nome: 'Lanterna', tipo: 'equip', peso: .3, txt: 'Acende e apaga com a tecla F.' },
  silenciador: { nome: 'Silenciador', tipo: 'equip', peso: .3, dur: 160, txt: 'Abafa a pistola e a submetralhadora enquanto durar.' },
  mochila: { nome: 'Mochila escolar', tipo: 'equip', carga: 10, peso: 0, txt: 'Cabem mais 10 kg.' },
  mochila_grande: { nome: 'Mochila de trilha', tipo: 'equip', carga: 22, peso: 0, txt: 'Cabem mais 22 kg.' },
  colete: { nome: 'Colete', tipo: 'equip', peso: 2.5, dur: 220, txt: 'Segura um terço do dano até gastar.' },
};
for (const k in ITENS) ITENS[k].id = k;
const TIPOS = { corpo: 'Armas brancas', fogo: 'Armas de fogo', arremesso: 'De jogar', cura: 'Remédios', comida: 'Comida', bebida: 'Bebida', municao: 'Munição', material: 'Materiais', equip: 'Equipamento' };
const EH_ARMA = id => ITENS[id].tipo === 'corpo' || ITENS[id].tipo === 'fogo';

/* saque: "quantos sorteios | item*chance*quantidade@nível mínimo" */
const SAQUE = {};
for (const [k, n, lista] of [
  ['roupa', '1-3', 'pano*10*1-3 fita*2 mochila*1.2 barra*1 analgesico*1 garrafa*1 mochila_grande*.4@2 colete*.25@2 municao_pistola*.8*3-8'],
  ['cozinha', '1-3', 'enlatado*7 feijao*8 milho_lata*6 sardinha*5 biscoito*6 pao*3 agua*9 refrigerante*4 faca*2.4 garrafa*5*1-2 fruta*4*1-2 pano*2 coco*1'],
  ['estante', '1-2', 'pano*4*1-2 fita*3 pregos*3*4-10 garrafa*4 barra*3 analgesico*2 lanterna*.6 sementes*2.5 municao_pistola*1.6*3-9 bandagem*2 polvora*.8 sinalizador*.8'],
  ['remedio', '1-2', 'bandagem*8*1-2 analgesico*6 antibiotico*3 pano*4 agua*1 kit_medico*.8'],
  ['mercado', '2-4', 'enlatado*8 feijao*9 milho_lata*8 sardinha*6 biscoito*7 barra*6 agua*10*1-2 refrigerante*7 fruta*3*1-3 pano*2 garrafa*3*1-2 racao*3 coco*2 fita*1.4'],
  ['balcao', '1-3', 'barra*6 refrigerante*5 agua*5 fita*3 municao_pistola*2*4-10 pistola*.35 taco*1.2 biscoito*4 bandagem*2 sinalizador*1 analgesico*2'],
  ['farmacia', '2-3', 'bandagem*9*1-3 antibiotico*5 analgesico*8 kit_medico*2.4 agua*2 pano*3*1-2'],
  ['escritorio', '1-2', 'fita*5 pano*2 barra*3 agua*3 garrafa*2 municao_pistola*2*4-10 analgesico*2 pistola*.4@2 revolver*.4@2 sinalizador*1'],
  ['aco', '1-3', 'municao_pistola*5*6-16 pistola*1.2 pano*3 fita*2 bandagem*3 lanterna*1 colete*.6 taco*1.5 barra*2 municao_escopeta*1.4*3-7 facao*1 silenciador*.5@2 submetralhadora*.35@2'],
  ['armas', '2-3', 'municao_pistola*9*10-24 municao_escopeta*7*5-12 municao_rifle*4*5-12 pistola*3 revolver*2.6 escopeta*2.4 rifle*1.4 colete*1.8 granada*.8 facao*2 polvora*3*1-2 fuzil*.35@3 submetralhadora*1.3@2 besta*.9 flecha*2.6*4-8 silenciador*1.2'],
  ['ferramentas', '1-3', 'pregos*9*8-20 fita*5 metal*7*1-3 pe_de_cabra*2 machado*1.8 ferramentas*2.4 madeira*5*1-3 gasolina*2 lanterna*1 polvora*1.4 facao*1.3 marreta*1.3 motosserra*.6'],
  ['deposito', '2-3', 'madeira*7*2-4 metal*7*1-3 pregos*6*6-16 gasolina*3 fita*3 pano*4*1-3 garrafa*3*1-3 racao*1.5 enlatado*3 ferramentas*1 machado*.7 marreta*.8'],
  ['fazenda', '1-3', 'sementes*6 pregos*5*5-14 madeira*6*1-3 facao*2.4 machado*1.4 gasolina*2.6 fruta*4*1-3 legume*4*1-3 racao*2 polvora*1.6 escopeta*.6 municao_escopeta*2.4*3-7 besta*.6 flecha*1.4*3-6 motosserra*.5'],
  ['militar', '2-4', 'municao_rifle*9*12-28 municao_pistola*5*10-20 fuzil*1.6 granada*3.4*1-2 colete*2.6 kit_medico*3 enlatado*4*1-2 agua*4 mochila_grande*1.2 sinalizador*3 rifle*.8 polvora*2 submetralhadora*.9 silenciador*1'],
  ['veiculo', '1-2', 'gasolina*4 fita*3 pano*3 agua*4 refrigerante*3 barra*3 metal*5*1-2 taco*1 pe_de_cabra*1.2 ferramentas*1 municao_pistola*1.5*3-8 bandagem*2 mochila*.8 sinalizador*1.6'],
  ['lixo', '1-2', 'garrafa*8*1-2 pano*6 metal*5 agua_suja*3 biscoito*1.4 fita*1.4 pregos*2*3-7 racao*.8'],
  ['corpo', '1-2', 'pano*5 municao_pistola*3*3-9 bandagem*2.4 barra*2.4 faca*1.4 agua*2 fita*1.4 pistola*.35 antibiotico*.8 analgesico*1.6 lanterna*.6'],
  ['barraca', '1-3', 'enlatado*4 agua*5 pano*5*1-2 mochila*1.4 mochila_grande*.7 lanterna*1.2 facao*1.2 fita*2 sinalizador*1.6 barra*4 bandagem*3 municao_rifle*1.4*3-7 besta*.8 flecha*1.8*3-6'],
  ['pesca', '1-2', 'sardinha*8*1-2 carne_crua*6 pano*2 garrafa*3 faca*1.6 fita*1.6 agua_suja*2 lanca*.8'],
  ['lenha', '1-2', 'madeira*10*3-5 pregos*1*4-8 machado*.5 motosserra*.45'],
  ['horta', '1-2', 'legume*10*2-4 sementes*5 fruta*3*1-2'],
  ['caixa', '6-7', 'municao_rifle*8*18-36 municao_pistola*8*16-32 municao_escopeta*7*8-16 kit_medico*6 antibiotico*5 granada*5*2-3 fuzil*3 rifle*2.4 escopeta*2.4 colete*4 enlatado*4*2-3 agua*4*2-3 mochila_grande*2 ferramentas*3 sinalizador*3*1-2 polvora*3*2-3 submetralhadora*2.4 besta*1.2 flecha*2*8-14 motosserra*1 despertador*3*1-2 silenciador*1.6'],
]) { const [a, b] = n.split('-').map(Number); SAQUE[k] = { a, b, l: lista.split(' ').map(t => { const [r, nv] = t.split('@'), [id, p, q] = r.split('*'), [q0, q1] = (q || '1').split('-').map(Number); if (!ITENS[id]) throw Error('item ' + id); return { id, p: +p, q0, q1: q1 || q0, nv: +nv || 1 }; }) }; }

function sorteiaSaque(tabela, nivel, sorte = 0) {
  const T = SAQUE[tabela] || SAQUE.lixo, out = {}, n = acasoInt(T.a, T.b) + (nivel > 1 && Math.random() < .3 * (nivel - 1) ? 1 : 0) + (Math.random() < sorte ? 1 : 0);
  for (let i = 0; i < n; i++) {
    let s = 0; for (const e of T.l) if (e.nv <= nivel) s += e.p * (EH_ARMA(e.id) ? 1 + (nivel - 1) * .35 : 1); let r = Math.random() * s;
    for (const e of T.l) if (e.nv <= nivel) { r -= e.p * (EH_ARMA(e.id) ? 1 + (nivel - 1) * .35 : 1); if (r <= 0) { if (out[e.id] && EH_ARMA(e.id)) { out.metal = (out.metal || 0) + 1; } else out[e.id] = (out[e.id] || 0) + acasoInt(e.q0, e.q1); break; } }
  }
  return out;
}

/* fogo: só perto de uma fogueira acesa */
const RECEITAS = [
  { d: 'bandagem', n: 1, c: { pano: 2 } },
  { d: 'taco_pregos', n: 1, c: { taco: 1, pregos: 8 } },
  { d: 'lanca', n: 1, c: { madeira: 2, faca: 1, fita: 1 } },
  { d: 'molotov', n: 2, c: { garrafa: 2, pano: 2, gasolina: 1 } },
  { d: 'municao_pistola', n: 12, c: { polvora: 1, metal: 1 } },
  { d: 'municao_escopeta', n: 6, c: { polvora: 1, metal: 1 } },
  { d: 'municao_rifle', n: 8, c: { polvora: 1, metal: 2 } },
  { d: 'granada', n: 1, c: { polvora: 2, metal: 1, fita: 1 } },
  { d: 'despertador', n: 1, c: { polvora: 1, pregos: 10, metal: 1, fita: 1 } },
  { d: 'flecha', n: 5, c: { madeira: 1, metal: 1 } },
  { d: 'besta', n: 1, c: { madeira: 3, metal: 3, pano: 2, fita: 2 } },
  { d: 'marreta', n: 1, c: { madeira: 2, metal: 5, fita: 1 } },
  { d: 'silenciador', n: 1, c: { metal: 3, pano: 2, fita: 2 } },
  { d: 'kit_medico', n: 1, c: { bandagem: 2, analgesico: 1, fita: 1 } },
  { d: 'pregos', n: 10, c: { metal: 1 } },
  { d: 'mochila', n: 1, c: { pano: 6, fita: 2 } },
  { d: 'carne_assada', n: 1, c: { carne_crua: 1 }, fogo: true },
  { d: 'agua', n: 1, c: { agua_suja: 1 }, fogo: true },
];

/* o que se constrói no mundo. w, h e d são o tamanho; vida é quanto aguenta */
const OBRAS = {
  parede: { nome: 'Parede de madeira', c: { madeira: 4, pregos: 4 }, w: 2, h: 2.3, d: .16, vida: 500, txt: 'Fecha uma passagem.' },
  espinhos: { nome: 'Estacas', c: { madeira: 3 }, w: 1.8, h: .9, d: .9, vida: 240, txt: 'Machuca e atrasa quem passa por cima.' },
  portao: { nome: 'Portão', c: { madeira: 4, pregos: 4, metal: 1 }, w: 1.6, h: 2.3, d: .14, vida: 460, txt: 'Abre só para você.' },
  chapa: { nome: 'Parede de metal', c: { metal: 5, madeira: 2, pregos: 6 }, w: 2, h: 2.3, d: .14, vida: 1250, txt: 'Aguenta muito mais pancada.' },
  fogueira: { nome: 'Fogueira', c: { madeira: 2 }, w: .9, h: .35, d: .9, vida: 120, txt: 'Assa carne, ferve água e ilumina. Dura uma noite.' },
  bau: { nome: 'Baú', c: { madeira: 4, pregos: 4 }, w: 1.1, h: .7, d: .6, vida: 300, txt: 'Guarda o que não cabe na mochila.' },
  cama: { nome: 'Cama', c: { madeira: 3, pano: 4 }, w: 1, h: .5, d: 2, vida: 160, txt: 'Dormir passa o tempo e recupera a vida.' },
  coletor: { nome: 'Coletor de chuva', c: { metal: 2, pano: 2 }, w: 1, h: 1.2, d: 1, vida: 160, txt: 'Junta água limpa quando chove e um pouco no sereno.' },
  canteiro: { nome: 'Canteiro', c: { madeira: 2, sementes: 1 }, w: 1.6, h: .3, d: 1.2, vida: 120, txt: 'Dá cenouras depois de um dia e meio.' },
};

/* ---------- mochila ---------- */
const Bolsa = {
  q: {},          // item: quantidade
  armas: {},      // arma: { dur, carga }
  atalhos: [null, null, null, null, null, null],
  colete: 0, extra: 0,
  zera() { this.q = {}; this.armas = {}; this.atalhos = [null, null, null, null, null, null]; this.colete = 0; this.extra = 0; },
  tem(id, n = 1) { return (this.q[id] || 0) >= n; },
  conta(id) { return this.q[id] || 0; },
  peso() { let p = 0; for (const id in this.q) p += ITENS[id].peso * this.q[id]; return p; },
  cap() { return 22 + this.extra + (Bolsa.q.mochila_grande ? 22 : Bolsa.q.mochila ? 10 : 0); },
  cabem(id) { const p = ITENS[id].peso; return p <= 0 ? 999 : Math.max(0, Math.floor((this.cap() - this.peso()) / p + 1e-6)); },
  /* guarda até n e devolve quantos entraram */
  poe(id, n = 1, dur) {
    const I = ITENS[id];
    if (EH_ARMA(id)) { const a = this.armas[id]; if (a) { a.dur = Math.min(I.dur, a.dur + I.dur * .6); if (I.tipo === 'fogo') this.poe(I.muni, acasoInt(2, 6)); this.mudou = true; return 1; } if (!this.cabem(id)) return 0; this.q[id] = 1; this.armas[id] = { dur: dur || Math.round(I.dur * acaso(.65, 1)), carga: I.tipo === 'fogo' ? acasoInt(Math.ceil(I.pente * .4), I.pente) : 0 }; this.atalho(id); this.mudou = true; return 1; }
    if (I.tipo === 'equip') { if (id === 'colete') { this.colete = Math.max(this.colete, I.dur); if (this.q[id]) return 1; } if (id === 'silenciador') { this.armas[id] = { dur: I.dur, carga: 0 }; if (this.q[id]) return 1; } if (this.q[id]) return id === 'lanterna' || I.carga ? 1 : 0; this.q[id] = 1; this.mudou = true; return 1; }
    n = Math.min(n, this.cabem(id)); if (n <= 0) return 0; this.q[id] = (this.q[id] || 0) + n; if (I.tipo === 'arremesso' && id !== 'garrafa' || I.tipo === 'cura' && id !== 'analgesico') this.atalho(id); this.mudou = true; return n;
  },
  tira(id, n = 1) {
    if (!this.tem(id, n)) return false; this.q[id] -= n; if (this.q[id] <= 0) { delete this.q[id]; delete this.armas[id]; if (id === 'colete') this.colete = 0; if (EH_ARMA(id)) for (let i = 0; i < 6; i++) if (this.atalhos[i] === id) this.atalhos[i] = null; } this.mudou = true; return true;
  },
  /* primeiro espaço livre: 1 e 2 para brancas, 3 e 4 para fogo, 5 para jogar, 6 para curar */
  atalho(id) {
    const A = this.atalhos; if (A.includes(id)) return; const t = ITENS[id].tipo, pref = t === 'corpo' ? [0, 1] : t === 'fogo' ? [1, 2, 3] : t === 'arremesso' ? [4, 3] : [5];
    for (const i of pref) if (!A[i]) { A[i] = id; return; }
    for (const i of pref) if (A[i] && !this.q[A[i]]) { A[i] = id; return; }
  },
  poeAtalho(id, i) { const A = this.atalhos, j = A.indexOf(id); if (j >= 0) A[j] = A[i]; A[i] = id; this.mudou = true; },
  pode(custo) { for (const k in custo) if (!this.tem(k, custo[k])) return false; return true; },
  gasta(custo) { if (!this.pode(custo)) return false; for (const k in custo) this.tira(k, custo[k]); return true; },
  gastaArma(id, v) { const a = this.armas[id]; if (!a || ITENS[id].serra) return false; a.dur -= v; if (a.dur > 0) return false; const c = a.carga, m = ITENS[id].muni; this.tira(id); if (c && m) this.poe(m, c); return true; },
  mudou: true,
};
