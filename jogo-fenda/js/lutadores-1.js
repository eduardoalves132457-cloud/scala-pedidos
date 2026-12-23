'use strict';
// Os seis mundos e os lutadores de Vale Nanquim e Mar Partido.
// Golpes: n nome | d descrição | k tipo (ver golpes.js) | el elemento | g gesto | c custo de energia | dn dano

const MUNDOS = {
  nanquim: { nome: 'Vale Nanquim', sub: 'Ninjas que lutam com tinta, névoa, sinos e sombras', cor: '#1f8f86', cor2: '#d8402f', fundo: '#0f4f52', sigla: 'NQ' },
  mar: { nome: 'Mar Partido', sub: 'Corsários com relíquias pescadas do abismo', cor: '#1498c8', cor2: '#ff7a4d', fundo: '#0d5f8a', sigla: 'MP' },
  eclipse: { nome: 'Ordem do Eclipse', sub: 'Espadachins que empunham a luz de estrelas mortas', cor: '#5a55d6', cor2: '#ffd36b', fundo: '#2c2a7c', sigla: 'EC' },
  basalto: { nome: 'Fronteira de Basalto', sub: 'Caçadores de montanhas que andam', cor: '#c8682a', cor2: '#7fd0e0', fundo: '#7c3a17', sigla: 'FB' },
  zenite: { nome: 'Academia Zênite', sub: 'Alunos com talentos que ninguém explica', cor: '#ee3f86', cor2: '#38e0d0', fundo: '#a01f63', sigla: 'AZ' },
  horizonte: { nome: 'Guilda do Horizonte', sub: 'Viajantes que transformaram o ofício em arma', cor: '#2f9e4f', cor2: '#ffc23a', fundo: '#1c6334', sigla: 'GH' },
  fenda: { nome: 'A Fenda', sub: 'O espaço entre os mundos', cor: '#7a2fd0', cor2: '#ffffff', fundo: '#1b0f33', sigla: 'FD' }
};
const LUTADORES = [];
const lutador = o => { LUTADORES.push(o); };

// ==================== VALE NANQUIM ====================
lutador({
  id: 'isao', nome: 'Isao', titulo: 'O Pincel Vivo', mundo: 'nanquim', estilo: 'haste', arma: 'pincel', corArma: ['#7a3b2a', '#e0b04a', '#17202c'],
  bio: 'Copista expulso do templo por pintar coisas que saíam andando do papel.', frase: 'Borrou? Então é arte.',
  st: { vida: 1010, forca: 1.03, vel: 1.02, def: 1 }, voz: { t: 150, f: 1.02 },
  ap: { corpo: 'atletico', pele: '#eec097', cor: '#1c2530', topo: 'espetado', franja: 'pontuda', tras: 'curto', cabeloPonta: '#2fb3a3', olho: 'aguda', corOlho: '#1fae9c', detalhes: ['tinta'],
    roupa: { tronco: 'gi', cor: '#f4ecda', gola: '#d8402f', manga: 'curta', corPunho: '#17202c', luva: 'faixa', corLuva: '#17202c', calca: 'larga', corCalca: '#22303e', barra: '#1fae9c', pe: 'sandalia', corPe: '#8a4a2c', cinto: { t: 'faixa', c: '#d8402f' }, lenco: { c: '#17202c', n: 9 } } },
  esp: [
    { n: 'Traço Cortante', d: 'Uma pincelada de tinta atravessa a arena.', k: 'tiro', forma: 'ondaTinta', el: 'tinta', g: 'corte', c: 18, dn: 88, v: 13, r: 40, fura: 1 },
    { n: 'Poça Faminta', d: 'A tinta abre uma poça sob o adversário e o segura.', k: 'armadilha', forma: 'poca', el: 'tinta', g: 'chao', c: 24, dn: 80, onde: 'alvo', raio: 78, dur: 90, st: 'preso', std: 55 },
    { n: 'Traço Ascendente', d: 'Risca o ar de baixo para cima e lança o rival.', k: 'sobe', el: 'tinta', g: 'corteSobe', c: 20, dn: 100, hits: 3 }],
  sup: { n: 'Dragão de Um Traço Só', d: 'Pinta um dragão que atravessa a tela devorando tudo.', k: 'uGigante', forma: 'dragaoTinta', mov: 'cruza', el: 'tinta', dn: 330, hits: 9, fundo: { c: ['#f6eedb', '#d9cdb0'], m: 'pincelada', cor: '#17202c' } }
});
lutador({
  id: 'moya', nome: 'Moya', titulo: 'Névoa Cortante', mundo: 'nanquim', estilo: 'duplas', arma: 'kama', corArma: ['#4b4460', '#b9a6d9'], arma2: 'kama',
  bio: 'Ninguém no vale lembra do rosto dela. Ela também não faz questão.', frase: 'Você nem me viu chegar. Nem vai me ver sair.',
  st: { vida: 960, forca: .99, vel: 1.16, def: .98 }, voz: { t: 245, f: 1.16 },
  ap: { corpo: 'feminino', pele: '#f3d3bf', cor: '#cfc6e6', topo: 'liso', franja: 'lateral', tras: 'chanel', olho: 'dama', corOlho: '#8a63d2', dama: 1, mascara: { t: 'pano', c: ['#4b4460'] },
    roupa: { tronco: 'tunica', cor: '#8d84ad', detalhe: '#4b4460', gola: '#ece7f7', manga: 'justa', corManga: '#4b4460', luva: 'faixa', corLuva: '#ece7f7', calca: 'bufante', corCalca: '#4b4460', corCanela: '#ece7f7', pe: 'sandalia', corPe: '#2f2a3e', cinto: { t: 'faixa', c: '#ece7f7' }, capa: { c: '#c9c2df', forma: 'rasgada', n: 7, passo: 17, leve: 1.5 } } },
  esp: [
    { n: 'Corte Sem Dono', d: 'Some na névoa e corta pelas costas.', k: 'teleporte', para: 'costas', el: 'nevoa', g: 'corteDuplo', c: 24, dn: 95, hits: 2 },
    { n: 'Foices Errantes', d: 'As duas foices voam e voltam para a mão.', k: 'tiro', forma: 'kamaVoa', el: 'nevoa', g: 'arremessa', c: 18, dn: 84, v: 14, r: 26, q: 2, int: 7, volta: 26, fura: 3 },
    { n: 'Véu Branco', d: 'Fica quase invisível, mais rápida, e o próximo golpe dói mais.', k: 'aura', el: 'nevoa', g: 'invoca', c: 26, dur: 210, efeito: { invisivel: 1, vel: 1.25, proximo: 1.5 } }],
  sup: { n: 'Manhã Sem Sol', d: 'A névoa cobre tudo. Só dá para ouvir os cortes.', k: 'uCorte', el: 'nevoa', dn: 320, hits: 12, fundo: { c: ['#8d84ad', '#d9d3ea'], m: 'nevoa', cor: '#ffffff' } }
});
lutador({
  id: 'bonsho', nome: 'Bonsho', titulo: 'O Sino Andante', mundo: 'nanquim', estilo: 'pesada', arma: 'sino', corArma: ['#a8803a', '#5a3222'],
  bio: 'Carrega nas costas o sino do templo que ele mesmo derrubou.', frase: 'Escute. Ainda está tocando.',
  st: { vida: 1080, forca: 1.06, vel: .82, def: 1.04 }, voz: { t: 88, f: .84 },
  ap: { corpo: 'gigante', pele: '#b87c50', cor: '#241a16', topo: 'careca', franja: 'nenhuma', tras: 'nenhum', olho: 'miuda', corOlho: '#6b4a1e', sobrancelha: 5, rostoLargo: 1, barba: { t: 'cavanhaque', c: '#241a16' }, detalhes: ['brincos'], corDetalhe: '#e0b04a',
    roupa: { tronco: 'nu', detalhe: '#6d7a35', cor: '#8a9a44', manga: 'sem', luva: 'faixa', corLuva: '#e9dcc0', calca: 'larga', corCalca: '#6d7a35', barra: '#e0b04a', pe: 'sandalia', corPe: '#4a2c1c', cinto: { t: 'corda', c: '#e9dcc0' }, emblema: { t: 'colar', c: '#c9822e', r: 11, u: .12, v: .25 } } },
  esp: [
    { n: 'Badalada', d: 'O som do sino empurra tudo em volta.', k: 'area', el: 'som', g: 'martela', c: 20, dn: 92, raio: 165, forma: 'anelSom', empurra: 15 },
    { n: 'Bronze Rolante', d: 'Entra no sino e rola por cima do adversário.', k: 'investida', forma: 'sinoRola', el: 'som', g: 'rola', c: 24, dn: 105, dist: 470, v: 12, arm: 1, hits: 3 },
    { n: 'Eco de Bronze', d: 'Ergue o sino: devolve o golpe e reflete projéteis.', k: 'contra', el: 'som', g: 'defende', c: 18, dn: 120, janela: 46, reflete: 1 }],
  sup: { n: 'Cento e Oito Badaladas', d: 'Um sino gigante cai do céu e prende o rival dentro do som.', k: 'uGigante', forma: 'sinoGigante', mov: 'cai', el: 'som', dn: 345, hits: 8, fundo: { c: ['#5a3a16', '#d79a3a'], m: 'aneis', cor: '#ffe2a0' } }
});
lutador({
  id: 'yoi', nome: 'Yoi', titulo: 'Lanterna Fria', mundo: 'nanquim', estilo: 'haste', arma: 'lanterna', corArma: ['#3a2c34', '#4fe0ff', '#d8402f'],
  bio: 'Guia os perdidos de volta para casa. Nem sempre pela porta certa.', frase: 'Pode dormir. Eu deixo a luz acesa.',
  st: { vida: 910, forca: .85, vel: .98, def: .98 }, voz: { t: 190, f: 1.08 },
  ap: { corpo: 'esguio', pele: '#f4ddcf', cor: '#23345e', topo: 'liso', franja: 'reta', fio: 'longo', olho: 'calma', corOlho: '#3fb8e8', chapeu: { t: 'kasa', c: ['#d9b46a', '#d8402f'] },
    roupa: { tronco: 'gi', cor: '#f2f5fb', gola: '#23345e', manga: 'larga', corPunho: '#4fc4e8', calca: 'larga', corCalca: '#23345e', pe: 'sandalia', corPe: '#4a2c34', cinto: { t: 'faixa', c: '#4fc4e8' } } },
  esp: [
    { n: 'Fogo-Guia', d: 'Três chamas azuis perseguem o adversário.', k: 'tiro', forma: 'fogoFatuo', el: 'fatuo', g: 'ergue', c: 20, dn: 90, v: 6.5, r: 22, q: 3, int: 9, esp: 34, teleg: .055, dura: 150 },
    { n: 'Lanterna Presa', d: 'Pendura uma lanterna que cospe chamas sozinha.', k: 'invoca', forma: 'lanternaTorre', acao: 'torre', el: 'fatuo', g: 'chao', c: 28, dn: 110, dur: 300, cad: 52 },
    { n: 'Sopro de Azul', d: 'Sopra uma chama gelada bem de perto.', k: 'cone', el: 'fatuo', g: 'sopra', c: 18, dn: 100, alc: 220, dur: 34, hits: 5, st: 'queima', std: 90 }],
  sup: { n: 'Procissão dos Cem Lumes', d: 'Cem espíritos com lanternas atravessam a arena.', k: 'uGigante', forma: 'procissao', mov: 'cruza', el: 'fatuo', dn: 325, hits: 10, fundo: { c: ['#071a36', '#1f5f86'], m: 'lumes', cor: '#6fe8ff' } }
});
lutador({
  id: 'iroha', nome: 'Iroha', titulo: 'Pipa de Guerra', mundo: 'nanquim', estilo: 'chute', arma: 'nenhuma',
  bio: 'A menor batedora do vale. Enxerga tudo porque mora lá em cima.', frase: 'Cortei e aparei!',
  st: { vida: 950, forca: .99, vel: 1.18, def: .97 }, voz: { t: 330, f: 1.32 },
  ap: { corpo: 'crianca', pele: '#e9b184', cor: '#c22e6d', topo: 'bagunca', franja: 'curta', tras: 'curto', olho: 'grande', corOlho: '#e08a1e', detalhes: ['rubor'], enfeites: [{ t: 'testeira', c: ['#ffd23a', '#2f7fd6'] }],
    roupa: { tronco: 'gi', cor: '#2f7fd6', gola: '#ffd23a', manga: 'curta', corPunho: '#ffd23a', luva: 'faixa', corLuva: '#fff4dc', calca: 'short', corCalca: '#ffd23a', pe: 'sandalia', corPe: '#c22e6d', cinto: { t: 'faixa', c: '#c22e6d' }, costas: { t: 'pipa', c: ['#ffd23a', '#e8403f', '#2f7fd6'] } } },
  esp: [
    { n: 'Linha Afiada', d: 'Estica a linha da pipa e corta de longe, num instante.', k: 'feixe', forma: 'linha', el: 'vento', g: 'corte', c: 18, dn: 78, w: 12, dur: 10, hits: 1, alc: 760 },
    { n: 'Subir no Vento', d: 'Pega carona na pipa e desce num chute.', k: 'mergulho', el: 'vento', g: 'mergulha', c: 20, dn: 98, alt: 15, raio: 80 },
    { n: 'Rabiola', d: 'A cauda da pipa enrola o adversário e puxa.', k: 'gancho', forma: 'rabiola', el: 'vento', g: 'arremessa', c: 20, dn: 70, alc: 480, v: 24 }],
  sup: { n: 'Céu de Agosto', d: 'Uma revoada de pipas mergulha sobre a arena.', k: 'uChuva', forma: 'pipaCai', el: 'vento', dn: 310, q: 22, fundo: { c: ['#2f9fe0', '#bfe9ff'], m: 'pipas', cor: '#ffd23a' } }
});
lutador({
  id: 'otowa', nome: 'Otowa', titulo: 'Três Cordas do Trovão', mundo: 'nanquim', estilo: 'pesada', arma: 'shamisen', corArma: ['#5a2340', '#ffd23a'],
  bio: 'Toca em casamentos, enterros e tempestades. Cobra igual.', frase: 'Peça outra. Essa foi curta.',
  st: { vida: 1030, forca: 1.16, vel: .97, def: .99 }, voz: { t: 215, f: 1.1 }, postura: { n: [40, 20], a: 141, f: [10, 56], d: 0 },
  ap: { corpo: 'feminino', escala: 1.03, pele: '#f2cba6', cor: '#17141f', topo: 'liso', franja: 'caida', fio: 'rabo', corLaco: '#ffd23a', cabeloPonta: '#ffd23a', olho: 'dama', corOlho: '#e0a81e', dama: 1, detalhes: ['batom'], corDetalhe: '#8e2a6a',
    roupa: { tronco: 'gi', cor: '#5b2c86', gola: '#ffd23a', manga: 'larga', mangaN: 'sem', corPunho: '#ffd23a', luva: 'faixa', corLuva: '#17141f', saia: { c: '#5b2c86', l: .78, barra: '#ffd23a', rodada: .1 }, calca: 'saia', pe: 'sandalia', corPe: '#17141f', cinto: { t: 'faixa', c: '#17141f' } } },
  esp: [
    { n: 'Primeira Corda', d: 'Um acorde vira raio e corre em linha reta.', k: 'feixe', forma: 'raio', el: 'raio', g: 'toca', c: 20, dn: 86, w: 34, dur: 12, hits: 2, alc: 620, st: 'atordoa', std: 14 },
    { n: 'Segunda Corda', d: 'O trovão cai três vezes atrás do adversário.', k: 'chuva', forma: 'raioCai', el: 'raio', g: 'toca', c: 26, dn: 105, q: 3, int: 16, segue: 1 },
    { n: 'Terceira Corda', d: 'Uma redoma elétrica explode em volta dela.', k: 'area', el: 'raio', g: 'toca', c: 20, dn: 95, raio: 135, hits: 3, empurra: 11, forma: 'domoRaio' }],
  sup: { n: 'Concerto para Tempestade', d: 'O solo final. O céu acompanha na percussão.', k: 'uChuva', forma: 'raioCai', el: 'raio', dn: 330, q: 16, segue: 1, final: 1, fundo: { c: ['#1c0f38', '#5b2c86'], m: 'notas', cor: '#ffe86b' } }
});
lutador({
  id: 'sasao', nome: 'Sasao', titulo: 'Floresta Repentina', mundo: 'nanquim', estilo: 'haste', arma: 'bambu', corArma: ['#5fa03e', '#8fd05a', '#e8dcc4'],
  bio: 'Planta um bambu para cada luta que perdeu. São quatro.', frase: 'Raiz funda, vento nenhum.',
  st: { vida: 1000, forca: 1, vel: 1, def: 1.01 }, voz: { t: 128, f: .98 },
  ap: { corpo: 'esguio', escala: 1.06, pele: '#d99f6c', cor: '#3f6b2c', topo: 'tras', franja: 'rala', tras: 'nuca', olho: 'calma', corOlho: '#8a6a1e',
    roupa: { tronco: 'gi', cor: '#cfe0a0', gola: '#3f6b2c', manga: 'sem', luva: 'bracelete', corLuva: '#8a5a2c', calca: 'bufante', corCalca: '#7a5230', corCanela: '#e8dcc4', pe: 'sandalia', corPe: '#8a5a2c', cinto: { t: 'corda', c: '#e8dcc4' }, ombro: { t: 'placa', c: '#5fa03e' } } },
  esp: [
    { n: 'Broto Veloz', d: 'Bambus rasgam o chão em fila até o adversário.', k: 'chao', forma: 'bambuBrota', el: 'bambu', g: 'chao', c: 20, dn: 92, q: 7, passo: 74, int: 4, alt: 130 },
    { n: 'Vara Elástica', d: 'Salta com a vara e desce com tudo.', k: 'mergulho', el: 'bambu', g: 'martela', c: 18, dn: 96, alt: 14, raio: 90 },
    { n: 'Cerca Viva', d: 'Ergue uma parede de bambu que barra tudo.', k: 'muro', forma: 'cercaBambu', el: 'bambu', g: 'ergue', c: 22, dn: 70, dist: 110, dur: 240 }],
  sup: { n: 'Mil Brotos Depois da Chuva', d: 'A arena inteira vira floresta de uma vez.', k: 'uChao', forma: 'bambuBrota', el: 'bambu', dn: 325, q: 26, alt: 330, fundo: { c: ['#12331c', '#5fa03e'], m: 'folhas', cor: '#c8f08a' } }
});
lutador({
  id: 'mayu', nome: 'Mayu', titulo: 'Pó de Mariposa', mundo: 'nanquim', estilo: 'magia', arma: 'leque', corArma: ['#efe3cc', '#a77fc4', '#5fc48a'],
  bio: 'Boticária noturna. O remédio e o veneno saem do mesmo vidro.', frase: 'Durma bem. Volto quando a lua voltar.',
  st: { vida: 970, forca: 1.03, vel: 1.02, def: .98 }, voz: { t: 260, f: 1.18 }, postura: { a: -40 },
  ap: { corpo: 'feminino', pele: '#f6dfd0', cor: '#efe3cc', topo: 'volume', franja: 'curta', tras: 'armado', olho: 'grande', corOlho: '#5fc48a', dama: 1, detalhes: ['rubor'], enfeites: [{ t: 'antenas', c: ['#7a5640'] }],
    roupa: { tronco: 'vestido', cor: '#a77fc4', detalhe: '#efe3cc', manga: 'justa', corManga: '#7a5fa0', luva: null, saia: { c: '#a77fc4', l: .55, barra: '#efe3cc', rodada: .3 }, calca: 'saia', meia: '#5c4470', pe: 'bota', corPe: '#7a5640', golaPelo: '#fbf4e6', capa: { c: '#cdb58f', forma: 'asa', n: 7, passo: 22, leve: 1.8, larg: 5, olhos: ['#7a5640', '#5fc48a'], barra: '#efe3cc' } } },
  esp: [
    { n: 'Pó do Sono', d: 'Uma nuvem que envenena e deixa lento.', k: 'armadilha', forma: 'nuvemPo', el: 'po', g: 'sopra', c: 22, dn: 85, onde: 'frente', dist: 230, raio: 120, dur: 200, st: 'veneno', std: 120, lento: 1 },
    { n: 'Revoada', d: 'Um enxame de mariposas segue o rival.', k: 'tiro', forma: 'mariposa', el: 'po', g: 'conjura', c: 20, dn: 92, v: 7, r: 18, q: 6, int: 5, esp: 60, teleg: .06, dura: 140 },
    { n: 'Bater de Asas', d: 'Recua no ar e sopra um vendaval de pó.', k: 'recuo', el: 'po', g: 'duasMaos', c: 18, dn: 80, forma: 'rajadaPo', v: 12, r: 44 }],
  sup: { n: 'Lua das Mariposas', d: 'Uma mariposa do tamanho da lua abre as asas.', k: 'uGigante', forma: 'mariposaLua', mov: 'paira', el: 'po', dn: 320, hits: 10, fundo: { c: ['#241b45', '#6c5aa6'], m: 'poeira', cor: '#e8ffd0' } }
});
lutador({
  id: 'enra', nome: 'Enra', titulo: 'Máscara de Brasa', mundo: 'nanquim', estilo: 'punho', arma: 'nenhuma',
  bio: 'A máscara prometeu força. Só esqueceu de dizer de quem.', frase: 'Quem riu fui eu ou foi ela?',
  st: { vida: 1020, forca: 1.06, vel: 1, def: .99 }, voz: { t: 104, f: .92 },
  ap: { corpo: 'forte', pele: '#c98a5e', cor: '#5a1218', topo: 'tras', franja: 'rala', tras: 'curto', fio: 'juba', cabeloPonta: '#ff7a1e', olho: 'felina', corOlho: '#ff9a1e', sobrancelha: 4, mascara: { t: 'oni', c: ['#c5281e'] }, bracoEspecial: { t: 'brasa', c: ['#4a2620', '#ff7a1e', '#2a1614', '#c98a5e'], lado: 'N' },
    roupa: { tronco: 'nu', cor: '#4a1a1a', manga: 'sem', luva: 'faixa', corLuva: '#e9dcc0', calca: 'larga', corCalca: '#3a1a22', barra: '#ff7a1e', pe: 'descalco', cinto: { t: 'corda', c: '#efe0c0' } } },
  esp: [
    { n: 'Punho Tição', d: 'Avança e estoura um soco em chamas.', k: 'investida', el: 'fogo', g: 'socoForte', c: 20, dn: 105, dist: 330, v: 19, hits: 1, explode: 80 },
    { n: 'Baforada', d: 'Cospe fogo pela boca da máscara.', k: 'cone', el: 'fogo', g: 'sopra', c: 22, dn: 108, alc: 270, dur: 40, hits: 6, st: 'queima', std: 90 },
    { n: 'Cinza no Vento', d: 'Vira fumaça e cai chutando de cima.', k: 'teleporte', para: 'cima', el: 'fogo', g: 'mergulha', c: 24, dn: 100, hits: 1 }],
  sup: { n: 'A Máscara Ri', d: 'A máscara cresce até tapar o céu e esmurra com mãos de fogo.', k: 'uGigante', forma: 'onifogo', mov: 'soca', el: 'fogo', dn: 345, hits: 9, fundo: { c: ['#2a0608', '#c5281e'], m: 'fagulhas', cor: '#ffb03a' } }
});
lutador({
  id: 'obaku', nome: 'Obaku', titulo: 'A Sombra da Garça', mundo: 'nanquim', estilo: 'velho', arma: 'bengala', corArma: ['#3a2c2a', '#d9d2c0', '#d8402f'],
  bio: 'Tem noventa e um anos. A sombra dele, bem menos.', frase: 'Devagar, menino. A sombra chega antes.',
  st: { vida: 920, forca: .94, vel: .9, def: .98 }, voz: { t: 118, f: 1.04, velho: 1 },
  ap: { corpo: 'velhinho', pele: '#dba882', cor: '#eef0f2', topo: 'careca', franja: 'nenhuma', tras: 'nuca', olho: 'fechada', sobrancelha: 5.5, corSob: '#eef0f2', barba: { t: 'longa', c: '#eef0f2' }, detalhes: ['rugas'],
    roupa: { tronco: 'gi', cor: '#4a4f66', gola: '#d9d2c0', manga: 'larga', corPunho: '#2a2c3e', saia: { c: '#4a4f66', l: .8, barra: '#2a2c3e', rodada: .1 }, calca: 'larga', corCalca: '#2a2c3e', pe: 'sandalia', corPe: '#5a3a2a', cinto: { t: 'faixa', c: '#2a2c3e' } } },
  esp: [
    { n: 'Bico Comprido', d: 'A sombra vira garça e bica de longe, rente ao chão.', k: 'chao', forma: 'bicoGarca', el: 'sombra', g: 'chao', c: 18, dn: 88, q: 4, passo: 118, int: 4, alt: 95 },
    { n: 'Sombra Trocada', d: 'Troca de lugar com a sombra do rival e bate por trás.', k: 'teleporte', para: 'costas', el: 'sombra', g: 'conjura', c: 24, dn: 90, hits: 1, st: 'lento', std: 110 },
    { n: 'Passo do Velho', d: 'Parece que cochilou. Se levar golpe, já está do outro lado.', k: 'contra', el: 'sombra', g: 'defende', c: 16, dn: 125, janela: 54, some: 1 }],
  sup: { n: 'A Garça Abre as Asas', d: 'A sombra se levanta, enorme, e escolhe onde bicar.', k: 'uGigante', forma: 'garcaSombra', mov: 'bica', el: 'sombra', dn: 335, hits: 7, fundo: { c: ['#e9e2cf', '#9a93a8'], m: 'penas', cor: '#1b1626' } }
});

// ==================== MAR PARTIDO ====================
lutador({
  id: 'caetana', nome: 'Caetana', titulo: 'Capitã da Maré-Alta', mundo: 'mar', estilo: 'espada', arma: 'cutelo', corArma: ['#5a2f1e', '#f2c14a', '#4fd0e8'],
  bio: 'Assina os mapas com a própria espada. O mar obedece, quase sempre.', frase: 'Mais uma para o diário de bordo.',
  st: { vida: 1000, forca: 1.01, vel: 1.03, def: 1 }, voz: { t: 208, f: 1.08 },
  ap: { corpo: 'feminino', pele: '#8a5a3a', cor: '#2a1512', topo: 'volume', franja: 'curta', tras: 'armado', olho: 'dama', corOlho: '#2fb8d8', dama: 1, detalhes: ['brincos'], corDetalhe: '#f2c14a', enfeites: [{ t: 'pluma', c: ['#ff7a4d'] }],
    roupa: { tronco: 'casaco', cor: '#127a92', interno: '#fff6e4', gola: '#f2c14a', detalhe: '#f2c14a', manga: 'longa', corPunho: '#f2c14a', luva: 'luvaCurta', corLuva: '#5a2f1e', calca: 'justa', corCalca: '#fff0d8', pe: 'botao', corPe: '#4a2618', debrum: '#f2c14a', saia: { c: '#127a92', l: .62, aberta: 1, barra: '#f2c14a' }, cinto: { t: 'faixa', c: '#e0483a' }, ombro: { t: 'epaulete', c: '#f2c14a' } } },
  esp: [
    { n: 'Onda de Proa', d: 'Um corte levanta uma onda que corre pelo chão.', k: 'onda', forma: 'ondaMar', el: 'agua', g: 'corteSobe', c: 18, dn: 90, v: 9.5, alt: 120, hits: 2 },
    { n: 'Redemoinho', d: 'Uma tromba d’água levanta o adversário.', k: 'armadilha', forma: 'tromba', el: 'agua', g: 'ergue', c: 24, dn: 96, onde: 'alvo', raio: 58, dur: 46, hits: 4, lanca: 12 },
    { n: 'Abordagem!', d: 'Surfa numa onda e atravessa cortando.', k: 'investida', forma: 'surfe', el: 'agua', g: 'estoca', c: 20, dn: 98, dist: 430, v: 17, hits: 2, atravessa: 1 }],
  sup: { n: 'A Maré Cobra a Conta', d: 'O mar inteiro entra na arena.', k: 'uGigante', forma: 'tsunami', mov: 'cruza', el: 'agua', dn: 330, hits: 8, fundo: { c: ['#063a5e', '#1fa8c9'], m: 'bolhas', cor: '#d8fbff' } }
});
lutador({
  id: 'barnabe', nome: 'Barnabé', titulo: 'Braço de Âncora', mundo: 'mar', estilo: 'pesada', arma: 'ancora', corArma: ['#56657a', '#8a4a2a'],
  bio: 'Já segurou um navio em plena tempestade. Com uma mão só, diz ele.', frase: 'Afundou bonito, hein?',
  st: { vida: 1090, forca: 1.1, vel: .8, def: 1.04 }, voz: { t: 82, f: .82 },
  ap: { corpo: 'gigante', pele: '#e3a378', cor: '#c8551e', topo: 'careca', franja: 'nenhuma', tras: 'nenhum', olho: 'miuda', corOlho: '#3a7a4a', sobrancelha: 5, rostoLargo: 1, barba: { t: 'tranca', c: '#c8551e' }, detalhes: ['cicatriz'], chapeu: { t: 'bandana', c: ['#d8323a', '#fff0d8'] }, tatuagem: '#2b5a7a',
    roupa: { tronco: 'listrada', cor: '#fdf6e6', detalhe: '#27435e', manga: 'sem', luva: 'bracelete', corLuva: '#6a3d24', calca: 'bermuda', corCalca: '#27435e', pe: 'bota', corPe: '#4a2a1a', cinto: { t: 'cinto', c: '#6a3d24' } } },
  esp: [
    { n: 'Lançar Ferro!', d: 'Arremessa a âncora e arrasta o rival para perto.', k: 'gancho', forma: 'ancoraVoa', el: 'ferro', g: 'arremessa', c: 20, dn: 90, alc: 520, v: 19 },
    { n: 'Fundear', d: 'Crava a âncora e racha o chão.', k: 'chao', forma: 'lascaChao', el: 'ferro', g: 'martela', c: 20, dn: 105, q: 5, passo: 78, int: 3, alt: 90 },
    { n: 'Casco Duro', d: 'Endurece: leva menos dano e não recua.', k: 'aura', el: 'ferro', g: 'poder', c: 26, dur: 270, efeito: { defesa: 1.5, firme: 1 } }],
  sup: { n: 'Porto Final', d: 'A maior âncora do mundo solta a corrente.', k: 'uGigante', forma: 'ancoraGigante', mov: 'cai', el: 'ferro', dn: 350, hits: 5, fundo: { c: ['#0a2438', '#33607a'], m: 'correntes', cor: '#9fc4d8' } }
});
lutador({
  id: 'polvora', nome: 'Dona Pólvora', titulo: 'A Canhoneira', mundo: 'mar', estilo: 'arma', arma: 'bacamarte', corArma: ['#7a3f22', '#8b5a3a', '#f2c14a'],
  bio: 'Quarenta anos de convés e nenhum tímpano inteiro.', frase: 'QUÊ? FALA MAIS ALTO, QUE EU GANHEI!',
  st: { vida: 980, forca: .91, vel: .88, def: 1.01 }, voz: { t: 178, f: .98, velho: 1 },
  ap: { corpo: 'redondo', escala: .95, pele: '#d69a72', cor: '#a8a4ae', topo: 'cachos', franja: 'rala', tras: 'nuca', olho: 'velha', corOlho: '#5a3a1e', dama: 1, detalhes: ['rugas'], enfeites: [{ t: 'oculosTesta', c: ['#7a3f22', '#ff9a3a'] }],
    roupa: { tronco: 'jaqueta', cor: '#b83224', interno: '#2a2430', gola: '#f2c14a', manga: 'dobrada', luva: 'luva', corLuva: '#3a2a26', calca: 'calca', corCalca: '#4a3a36', pe: 'botao', corPe: '#2f2220', debrum: '#f2c14a', cinto: { t: 'cinto', c: '#6a3d24', bolsas: 1 }, costas: { t: 'cilindro', c: ['#8b5a3a', '#f2c14a', '#2a2430'] } } },
  esp: [
    { n: 'Bala de Estimação', d: 'Uma bala de canhão que quica e explode.', k: 'tiro', forma: 'balaCanhao', el: 'polvora', g: 'atira', c: 18, dn: 94, v: 11, vy: -7, arco: .42, quica: 2, r: 22, explode: 85 },
    { n: 'Barril Rolante', d: 'Um barril aceso rola até explodir.', k: 'invoca', forma: 'barril', acao: 'rola', el: 'polvora', g: 'chao', c: 22, dn: 110, v: 6, dur: 130, explode: 115 },
    { n: 'Recuo Calculado', d: 'Atira para a frente e usa o tranco para fugir.', k: 'recuo', el: 'polvora', g: 'atira', c: 18, dn: 86, forma: 'chumbo', v: 17, r: 34 }],
  sup: { n: 'Salva de Vinte e Um Tiros', d: 'Vinte e um canhões, uma ordem só.', k: 'uChuva', forma: 'balaCai', el: 'polvora', dn: 335, q: 21, explode: 80, fundo: { c: ['#3a1410', '#d8562a'], m: 'fumaca', cor: '#ffcf7a' } }
});
lutador({
  id: 'bento', nome: 'Bento Pinça', titulo: 'Aperto de Caranguejo', mundo: 'mar', estilo: 'garra', arma: 'nenhuma',
  bio: 'Perdeu a mão numa aposta com um caranguejo. Ganhou a revanche.', frase: 'Quer um aperto de mão?',
  st: { vida: 970, forca: .83, vel: .92, def: 1.03 }, voz: { t: 112, f: .9 },
  ap: { corpo: 'forte', pele: '#d08c5c', cor: '#e8a02a', topo: 'moicano', franja: 'nenhuma', tras: 'nenhum', olho: 'aguda', corOlho: '#2a6a8a', sobrancelha: 3.6, barba: { t: 'sombra', c: '#8a5a1a' }, bracoEspecial: { t: 'pinca', c: ['#e0492e', '#ffd9b0'], lado: 'N' },
    roupa: { tronco: 'colete', cor: '#1d6f7a', detalhe: '#ffd9b0', manga: 'sem', luva: 'faixa', corLuva: '#f0e2c4', calca: 'bermuda', corCalca: '#e0b45a', pe: 'sandalia', corPe: '#5a3322', cinto: { t: 'corda', c: '#f0e2c4' }, ombro: { t: 'concha', c: '#e0492e' } } },
  esp: [
    { n: 'Tesourada', d: 'Agarra com a pinça. Não dá para defender.', k: 'agarra', el: 'casco', g: 'agarra', c: 22, dn: 135, alc: 120 },
    { n: 'Andar de Lado', d: 'Escapa de lado e devolve com as costas da pinça.', k: 'investida', el: 'casco', g: 'giraCorpo', c: 18, dn: 88, dist: 300, v: 16, hits: 2, inv: 14, atravessa: 1 },
    { n: 'Espuma Fervente', d: 'Bolhas lentas que queimam e atrapalham.', k: 'tiro', forma: 'bolha', el: 'agua', g: 'sopra', c: 18, dn: 84, v: 4.6, r: 26, q: 5, int: 7, esp: 40, dura: 150, flutua: 1 }],
  sup: { n: 'Prazer em Conhecer', d: 'Uma pinça colossal sai do chão e fecha.', k: 'uGigante', forma: 'pincaGigante', mov: 'fecha', el: 'casco', dn: 345, hits: 6, fundo: { c: ['#6a1a14', '#f08a4a'], m: 'bolhas', cor: '#ffe0b0' } }
});
lutador({
  id: 'coralina', nome: 'Coralina', titulo: 'Jardim de Espinhos', mundo: 'mar', estilo: 'garra', arma: 'nenhuma',
  bio: 'Naufragou menina. O recife adotou.', frase: 'Agora você também é parte do recife.',
  st: { vida: 980, forca: .98, vel: .98, def: 1.02 }, voz: { t: 235, f: 1.12 },
  ap: { corpo: 'feminino', pele: '#8fd8c8', cor: '#ff7d8e', topo: 'baixo', franja: 'lateral', fio: 'ondas', olho: 'dama', corOlho: '#ff5d78', dama: 1, detalhes: ['coral'], corDetalhe: '#ff7d8e', semOrelha: 1, enfeites: [{ t: 'coroaCoral', c: ['#ff5d78'] }], bracoEspecial: { t: 'coral', c: ['#ff7d8e'], lado: 'N' },
    roupa: { tronco: 'corset', cor: '#1f6f78', detalhe: '#ffe6b0', manga: 'sem', luva: 'bracelete', corLuva: '#ffe6b0', saia: { c: '#2a8a8e', l: .5, barra: '#ffb6a0', rodada: .34 }, calca: 'saia', pe: 'descalco', cinto: { t: 'faixa', c: '#ffb6a0' }, ombro: { t: 'concha', c: '#ffb6a0' } } },
  esp: [
    { n: 'Estilhaço de Coral', d: 'Cinco lascas em leque.', k: 'tiro', forma: 'lascaCoral', el: 'coral', g: 'conjura', c: 18, dn: 90, v: 13, r: 16, q: 5, leque: 46 },
    { n: 'Recife', d: 'Espinhos de coral brotam do chão.', k: 'chao', forma: 'coralBrota', el: 'coral', g: 'chao', c: 22, dn: 96, q: 5, passo: 84, int: 5, alt: 120 },
    { n: 'Casca Nova', d: 'Regenera vida e fere quem encostar.', k: 'aura', el: 'coral', g: 'poder', c: 30, dur: 240, efeito: { regen: .42, espinho: .35 } }],
  sup: { n: 'Recife Vivo', d: 'O fundo do mar cresce até a superfície.', k: 'uChao', forma: 'coralBrota', el: 'coral', dn: 320, q: 24, alt: 290, fundo: { c: ['#0c4a5a', '#ff9a8a'], m: 'bolhas', cor: '#ffe0d0' } }
});
lutador({
  id: 'nina', nome: 'Nina Cordame', titulo: 'Acrobata do Mastro', mundo: 'mar', estilo: 'chute', arma: 'gancho', corArma: ['#6a3d24', '#e9d3a0'],
  bio: 'Nunca pisou no convés. Diz que o chão enjoa.', frase: 'Nó de marinheiro ninguém desata.',
  st: { vida: 1030, forca: 1.21, vel: 1.15, def: .98 }, voz: { t: 265, f: 1.18 }, postura: { a: -20, a2: -40 },
  ap: { corpo: 'moca', escala: 1.06, pele: '#c98a5a', cor: '#1d2433', topo: 'bagunca', franja: 'lateral', tras: 'curto', cabeloPonta: '#ffffff', olho: 'felina', corOlho: '#e0a02a', dama: 1, enfeites: [{ t: 'testeira', c: ['#e0483a'] }],
    roupa: { tronco: 'listrada', cor: '#ffffff', detalhe: '#2f6fc0', manga: 'curta', luva: 'faixa', corLuva: '#e9d3a0', calca: 'bermuda', corCalca: '#1d2433', pe: 'descalco', cinto: { t: 'corda', c: '#e9d3a0' }, lenco: { c: '#e0483a', n: 7 } } },
  esp: [
    { n: 'Gancho de Abordagem', d: 'Lança o gancho e voa até o rival com um chute.', k: 'gancho', forma: 'ganchoVoa', puxa: 'eu', el: 'corda', g: 'arremessa', c: 18, dn: 92, alc: 620, v: 26 },
    { n: 'Balanço do Mastro', d: 'Balança numa corda e chuta de ponta a ponta.', k: 'balanco', el: 'corda', g: 'chuteVoa', c: 22, dn: 104, hits: 2 },
    { n: 'Nó Cego', d: 'Um laço que prende o adversário no lugar.', k: 'tiro', forma: 'laco', el: 'corda', g: 'arremessa', c: 22, dn: 50, v: 15, r: 30, st: 'preso', std: 70 }],
  sup: { n: 'Todas as Velas!', d: 'Cordas de todo lado, chutes de todo lado.', k: 'uRajada', el: 'corda', dn: 330, hits: 14, fundo: { c: ['#1c6fa8', '#ffe2a8'], m: 'velas', cor: '#ffffff' } }
});
lutador({
  id: 'escafandro', nome: 'Escafandro', titulo: 'O Que Subiu do Fundo', mundo: 'mar', estilo: 'arma', arma: 'arpao', corArma: ['#4a5a66', '#c98f3a'],
  bio: 'O traje voltou à superfície sozinho. Ninguém teve coragem de abrir.', frase: '...blub.',
  st: { vida: 1000, forca: .88, vel: .78, def: 1.06 }, voz: { t: 74, f: .8, agua: 1 },
  ap: { corpo: 'gigante', escala: .97, medidas: { lp: 33, lc: 31, lq: 29, ombro: 25, tronco: 88 }, pele: '#4a5a66', cor: '#4a5a66', topo: 'careca', franja: 'nenhuma', tras: 'nenhum', chapeu: { t: 'escafandro', c: ['#c98f3a', '#8a5f26', '#6fffd8'] },
    roupa: { tronco: 'mergulho', cor: '#7c6a4a', detalhe: '#c98f3a', manga: 'longa', corManga: '#7c6a4a', corPunho: '#c98f3a', luva: 'luva', corLuva: '#5a4632', calca: 'mergulho', corCalca: '#7c6a4a', pe: 'chumbo', corPe: '#4a5a66', cinto: { t: 'cinto', c: '#4a3626', fivela: '#c98f3a', bolsas: 1 } } },
  esp: [
    { n: 'Arpão de Profundidade', d: 'Um arpão pesado que atravessa tudo.', k: 'tiro', forma: 'arpaoVoa', el: 'abismo', g: 'atira', c: 20, dn: 104, v: 20, r: 18, fura: 2 },
    { n: 'Pressão Abissal', d: 'O peso do oceano esmaga uma área.', k: 'armadilha', forma: 'pressao', el: 'abismo', g: 'ergue', c: 24, dn: 98, onde: 'alvo', raio: 105, dur: 80, hits: 4, st: 'lento', std: 100 },
    { n: 'Isca de Luz', d: 'Uma luzinha atrai o rival. O resto do peixe vem depois.', k: 'invoca', forma: 'peixeIsca', acao: 'isca', el: 'abismo', g: 'conjura', c: 26, dn: 118, dur: 120 }],
  sup: { n: 'Onze Mil Metros', d: 'Escurece. Alguma coisa muito grande abre a boca.', k: 'uGigante', forma: 'leviata', mov: 'morde', el: 'abismo', dn: 350, hits: 5, fundo: { c: ['#01060d', '#06303a'], m: 'bolhas', cor: '#6fffd8' } }
});
lutador({
  id: 'moreia', nome: 'Moreia', titulo: 'Chicote Elétrico', mundo: 'mar', estilo: 'corrente', arma: 'chicote', corArma: ['#2a2430', '#6a9a2a', '#f2e04a', '#d8ff5a'],
  bio: 'O chicote está vivo. E tem ciúme.', frase: 'Sentiu o choque de realidade?',
  st: { vida: 970, forca: .99, vel: 1.04, def: .99 }, voz: { t: 200, f: 1.06 },
  ap: { corpo: 'feminino', escala: 1.05, pele: '#e8c39a', cor: '#1f4a34', topo: 'tras', franja: 'nenhuma', fio: 'longo', olho: 'felina', corOlho: '#d8e02a', dama: 1, detalhes: ['riscos'], corDetalhe: '#6a9a2a',
    roupa: { tronco: 'corset', cor: '#23262e', interno: '#6a9a2a', detalhe: '#f2e04a', manga: 'justa', corManga: '#23262e', luva: 'luva', corLuva: '#6a9a2a', calca: 'justa', corCalca: '#23262e', listraCalca: '#f2e04a', pe: 'botao', corPe: '#3a5a1e', debrum: '#f2e04a', cinto: { t: 'cinto', c: '#6a9a2a', fivela: '#f2e04a' }, saia: { c: '#3a5a1e', l: .55, aberta: 1, barra: '#f2e04a' } } },
  esp: [
    { n: 'Bote', d: 'O chicote alcança longe e dá choque.', k: 'feixe', forma: 'chicotada', el: 'eletrico', g: 'chicoteia', c: 18, dn: 88, w: 26, dur: 9, hits: 1, alc: 400, st: 'atordoa', std: 22 },
    { n: 'Corrente Contínua', d: 'Uma descarga corre rente ao chão.', k: 'onda', forma: 'choqueChao', el: 'eletrico', g: 'chao', c: 18, dn: 86, v: 13, alt: 60, hits: 3 },
    { n: 'Enrolar', d: 'Enrola, puxa e joga para trás.', k: 'gancho', forma: 'enguia', joga: 1, el: 'eletrico', g: 'chicoteia', c: 22, dn: 100, alc: 380, v: 24 }],
  sup: { n: 'Mil Volts de Água Salgada', d: 'Moreias gigantes saltam da água e apertam o laço.', k: 'uGigante', forma: 'moreias', mov: 'cerca', el: 'eletrico', dn: 330, hits: 10, fundo: { c: ['#071d1a', '#2f6a2a'], m: 'raios', cor: '#e8ff6a' } }
});
lutador({
  id: 'baltazar', nome: 'Comodoro Baltazar', titulo: 'O Navio Que Não Afundou', mundo: 'mar', estilo: 'espada', arma: 'florete', corArma: ['#3a2f4a', '#e8d9a0', '#bff4ea'],
  bio: 'Morreu com o navio. Os dois se recusaram a admitir.', frase: 'A etiqueta exige que o derrotado agradeça.',
  st: { vida: 960, forca: 1, vel: 1.04, def: .99 }, voz: { t: 140, f: 1, eco: 1 }, postura: { f: [-20, 46] },
  ap: { corpo: 'esguio', escala: 1.05, pele: '#cfe8e2', cor: '#f2f4f0', topo: 'cachos', franja: 'nenhuma', tras: 'curto', fio: 'raboBaixo', corLaco: '#2a3f7a', olho: 'calma', corOlho: '#3fd8b8', detalhes: ['monoculo'], barba: { t: 'bigode', c: '#f2f4f0' }, chapeu: { t: 'bicorne', c: ['#24305e', '#e8d9a0', '#3fd8b8'] },
    roupa: { tronco: 'casaco', cor: '#24305e', interno: '#eaf6f0', gola: '#3fd8b8', detalhe: '#e8d9a0', manga: 'longa', corPunho: '#e8d9a0', luva: 'luvaCurta', corLuva: '#ffffff', calca: 'justa', corCalca: '#eaf6f0', pe: 'botao', corPe: '#1d2036', debrum: '#e8d9a0', saia: { c: '#24305e', l: .72, aberta: 1, barra: '#3fd8b8' }, cinto: { t: 'faixa', c: '#e8d9a0' }, ombro: { t: 'epaulete', c: '#e8d9a0', dois: 1 } } },
  esp: [
    { n: 'Tripulação Fantasma', d: 'Um marujo espectral avança com o cutelo.', k: 'invoca', forma: 'marujo', acao: 'corre', el: 'espectro', g: 'conjura', c: 20, dn: 94, v: 9, dur: 90 },
    { n: 'Estocada de Etiqueta', d: 'Sete estocadas educadíssimas.', k: 'rajada', el: 'espectro', g: 'estoca', c: 20, dn: 104, hits: 7, alc: 150 },
    { n: 'Bandeira Falsa', d: 'Desaparece como fantasma e volta atrás do rival.', k: 'teleporte', para: 'costas', el: 'espectro', g: 'estoca', c: 24, dn: 88, hits: 1 }],
  sup: { n: 'O Navio Que Não Afundou', d: 'O navio fantasma passa por cima, com todos os canhões.', k: 'uGigante', forma: 'navioFantasma', mov: 'cruza', el: 'espectro', dn: 340, hits: 9, fundo: { c: ['#0b1e33', '#2f7a78'], m: 'nevoa', cor: '#bff4ea' } }
});
lutador({
  id: 'eolia', nome: 'Eólia', titulo: 'O Saco dos Ventos', mundo: 'mar', estilo: 'magia', arma: 'nenhuma',
  bio: 'Vende brisa engarrafada. O furacão é brinde.', frase: 'Fecha a janela que eu espirrei!',
  st: { vida: 1060, forca: 1.1, vel: .92, def: 1.01 }, voz: { t: 225, f: 1.04 },
  ap: { corpo: 'redondo', escala: .97, pele: '#f2b78e', cor: '#bfe4f7', topo: 'volume', franja: 'curta', tras: 'armado', olho: 'grande', corOlho: '#2f8fd8', dama: 1, detalhes: ['rubor', 'sardas'],
    roupa: { tronco: 'vestido', cor: '#3f8fd0', detalhe: '#ffd76a', manga: 'dobrada', corManga: '#fff6e4', luva: null, saia: { c: '#3f8fd0', l: .62, barra: '#ffd76a', rodada: .3 }, calca: 'saia', meia: '#fff6e4', pe: 'bota', corPe: '#8a4a2a', cinto: { t: 'faixa', c: '#ffd76a' }, costas: { t: 'saco', c: ['#d9a86a', '#e0604a', '#5fae8a'] }, lenco: { c: '#ff8a5a', n: 6 } } },
  esp: [
    { n: 'Vento Norte', d: 'Um tornado pequeno anda pela arena.', k: 'onda', forma: 'tornado', el: 'vento', g: 'duasMaos', c: 20, dn: 92, v: 6.5, alt: 170, hits: 4, lanca: 9 },
    { n: 'Aspirar', d: 'O saco engole o ar, os projéteis e quem estiver perto.', k: 'puxao', el: 'vento', g: 'duasMaos', c: 18, dn: 88, dur: 50, alc: 420, forca: 7 },
    { n: 'Pé de Vento', d: 'Um tornado sobe com ela e leva o rival junto.', k: 'sobe', forma: 'tornadoPe', el: 'vento', g: 'ergue', c: 20, dn: 96, hits: 4 }],
  sup: { n: 'Abrir o Saco', d: 'Todos os ventos do mundo saem ao mesmo tempo.', k: 'uGigante', forma: 'furacao', mov: 'engole', el: 'vento', dn: 325, hits: 12, fundo: { c: ['#23486e', '#a9d8ea'], m: 'riscosVento', cor: '#ffffff' } }
});
