'use strict';
// Lutadores da Academia Zênite, da Guilda do Horizonte e o Guardião da Fenda.

// ==================== ACADEMIA ZÊNITE ====================
lutador({
  id: 'ricochete', nome: 'Ricochete', titulo: 'Efeito Acumulado', mundo: 'zenite', estilo: 'chute', arma: 'nenhuma',
  bio: 'Nada para nele. Nem ele.', frase: 'Boing! Desculpa, saiu sem querer.',
  st: { vida: 990, forca: 1.06, vel: 1.17, def: .98 }, voz: { t: 238, f: 1.2 },
  ap: { corpo: 'jovem', escala: 1.1, pele: '#f4caa4', cor: '#7b4fd8', topo: 'espetado', franja: 'pontuda', tras: 'curto', cabeloPonta: '#ead9ff', olho: 'grande', corOlho: '#f0821e', enfeites: [{ t: 'oculosTesta', c: ['#23262e', '#ff7a3a'] }],
    roupa: { tronco: 'traje', cor: '#ffe14a', detalhe: '#ffffff', gola: '#23262e', manga: 'longa', corPunho: '#23262e', luva: 'luvaCurta', corLuva: '#23262e', calca: 'justa', corCalca: '#ffffff', listraCalca: '#ffe14a', joelheira: '#ff7a3a', pe: 'tenis', corPe: '#ff7a3a', detalhePe: '#23262e', corSola: '#ffffff', cinto: { t: 'faixa', c: '#23262e' }, emblema: { t: 'espiral', c: '#23262e', r: 12 } } },
  esp: [
    { n: 'Quique', d: 'Uma bola que fica maior e mais rápida a cada quicada.', k: 'tiro', forma: 'bolaImpacto', el: 'impacto', g: 'arremessa', c: 18, dn: 86, v: 11, vy: 6, arco: .3, r: 18, quica: 5, cresceQuique: 1.18, dura: 170 },
    { n: 'Mola', d: 'Encolhe, dispara para cima e cai nos dois pés.', k: 'mergulho', el: 'impacto', g: 'chuteVoa', c: 18, dn: 96, alt: 18, raio: 90 },
    { n: 'Cabeçada Elástica', d: 'Vai, bate, volta e bate de novo.', k: 'investida', el: 'impacto', g: 'investe', c: 20, dn: 100, dist: 420, v: 24, hits: 2, volta: 1 }],
  sup: { n: 'Infinito Ricochete', d: 'Bate nas paredes, no teto e em você. Repete.', k: 'uRajada', el: 'impacto', dn: 330, hits: 16, quica: 1, fundo: { c: ['#4a2aa8', '#ffe14a'], m: 'aneis', cor: '#ffffff' } }
});
lutador({
  id: 'prisma', nome: 'Prisma', titulo: 'Espectro Completo', mundo: 'zenite', estilo: 'magia', arma: 'nenhuma',
  bio: 'Nota dez em óptica. Nota três em não cegar os colegas.', frase: 'Sete cores e nenhuma piedade.',
  st: { vida: 920, forca: .94, vel: 1, def: .98 }, voz: { t: 268, f: 1.2 },
  ap: { corpo: 'feminino', pele: '#fdeee8', cor: '#dfe6ff', topo: 'cristal', franja: 'lateral', tras: 'curto', cabeloPonta: '#ff9ad0', olho: 'dama', corOlho: '#b06aff', dama: 1, detalhes: ['losango'], corDetalhe: '#7ae0ff',
    roupa: { tronco: 'traje', cor: '#ffffff', detalhe: '#3a2f5a', gola: '#ff9ad0', manga: 'longa', corManga: '#ffffff', corPunho: '#3a2f5a', luva: 'luva', corLuva: '#3a2f5a', calca: 'justa', corCalca: '#3a2f5a', pe: 'botao', corPe: '#ffffff', debrum: '#ff9ad0', saia: { c: '#ffffff', l: .5, aberta: 1, barra: '#7ae0ff' }, cinto: { t: 'faixa', c: '#7ae0ff' }, emblema: { t: 'triangulo', c: '#ff5aa8', r: 9 } } },
  esp: [
    { n: 'Feixe Branco', d: 'Luz inteira, em linha reta, sem desvio.', k: 'feixe', forma: 'luzBranca', el: 'prisma', g: 'palma', c: 22, dn: 102, w: 40, dur: 26, hits: 5, alc: 1100 },
    { n: 'Decomposição', d: 'A luz se abre em sete raios coloridos.', k: 'tiro', forma: 'raioCor', el: 'prisma', g: 'conjura', c: 20, dn: 94, v: 14, r: 13, q: 7, leque: 62 },
    { n: 'Refração', d: 'Aparece onde você não estava olhando e deixa um reflexo.', k: 'teleporte', para: 'costas', isca: 1, el: 'prisma', g: 'palma', c: 24, dn: 90, hits: 1 }],
  sup: { n: 'Espectro Completo', d: 'Sete feixes, sete ângulos, um alvo.', k: 'uFeixe', forma: 'sete', el: 'prisma', dn: 335, hits: 14, fundo: { c: ['#1a1238', '#6a4ac8'], m: 'prismas', cor: '#ffffff' } }
});
lutador({
  id: 'dobra', nome: 'Dobra', titulo: 'Atalho Entre Lugares', mundo: 'zenite', estilo: 'punho', arma: 'nenhuma',
  bio: 'Nunca chegou atrasado. Nunca usou uma porta.', frase: 'Você estava aqui. Aqui também.',
  st: { vida: 970, forca: 1.04, vel: 1.05, def: .99 }, voz: { t: 152, f: 1.02 },
  ap: { corpo: 'atletico', escala: 1.02, pele: '#cf9468', cor: '#1a2430', cabeloPonta: '#1fd0b8', topo: 'liso', franja: 'caida', tras: 'nuca', olho: 'aguda', corOlho: '#1fd0b8',
    roupa: { tronco: 'traje', cor: '#263442', detalhe: '#1fd0b8', gola: '#1fd0b8', manga: 'longa', corPunho: '#1fd0b8', luva: 'luva', corLuva: '#1fd0b8', calca: 'calca', corCalca: '#263442', listraCalca: '#1fd0b8', pe: 'botao', corPe: '#1fd0b8', cinto: { t: 'cinto', c: '#111a22', fivela: '#1fd0b8' }, emblema: { t: 'dobra', c: '#eafff8', r: 9 }, lenco: { c: '#1fd0b8', n: 8 } } },
  esp: [
    { n: 'Soco a Distância', d: 'Soca o portal daqui. O punho sai ao lado do rival.', k: 'portal', el: 'portal', g: 'socoForte', c: 20, dn: 96 },
    { n: 'Atalho', d: 'Entra num portal e cai do teto.', k: 'teleporte', para: 'cima', el: 'portal', g: 'mergulha', c: 22, dn: 98, hits: 1 },
    { n: 'Devolução', d: 'O portal engole o golpe e devolve ao remetente.', k: 'contra', el: 'portal', g: 'palma', c: 18, dn: 124, janela: 50, reflete: 1 }],
  sup: { n: 'Lugar Nenhum', d: 'O rival cai por portais sem fim, e em cada um tem um soco.', k: 'uRajada', forma: 'portais', el: 'portal', dn: 340, hits: 11, cai: 1, fundo: { c: ['#06161c', '#1a7a78'], m: 'portais', cor: '#7afff0' } }
});
lutador({
  id: 'pixel', nome: 'Pixel', titulo: 'Erro 60', mundo: 'zenite', estilo: 'magia', arma: 'nenhuma',
  bio: 'Só fala com quem sabe a senha do wi-fi.', frase: 'gg fácil. brincadeira. (não era)',
  st: { vida: 980, forca: 1.13, vel: 1.06, def: .98 }, voz: { t: 340, f: 1.34, robo: 1 },
  ap: { corpo: 'crianca', escala: 1.08, pele: '#e8b48c', cor: '#3a2a5a', cabeloPonta: '#38e0a0', topo: 'bagunca', franja: 'curta', tras: 'curto', olho: 'grande', mascara: { t: 'visor', c: ['#14121f', '#4dffb0'] }, chapeu: { t: 'fones', c: ['#ff4a8a', '#ffffff'] },
    roupa: { tronco: 'moletom', cor: '#5a4ad0', detalhe: '#ffffff', manga: 'longa', corPunho: '#38e0a0', luva: null, calca: 'short', corCalca: '#23203a', meia: '#ffffff', pe: 'tenis', corPe: '#ff4a8a', detalhePe: '#ffffff', corSola: '#38e0a0' } },
  esp: [
    { n: 'Tiro 8-Bits', d: 'Blocos coloridos em linha reta, bem rápido.', k: 'tiro', forma: 'bloco', el: 'pixel', g: 'palma', c: 16, dn: 86, v: 17, r: 14, q: 4, int: 5 },
    { n: 'Lag', d: 'A internet do rival cai. Ele trava no lugar.', k: 'armadilha', forma: 'lag', el: 'pixel', g: 'conjura', c: 26, dn: 62, onde: 'alvo', raio: 74, espera: 20, dur: 16, st: 'gelo', std: 56 },
    { n: 'Peça Que Faltava', d: 'Blocos grandes caem e encaixam em cima do rival.', k: 'chuva', forma: 'peca', el: 'pixel', g: 'ergue', c: 20, dn: 98, q: 4, int: 9, segue: 1 }],
  sup: { n: 'Erro Fatal', d: 'Janelas de erro cobrem tudo. Ninguém clicou em OK.', k: 'uDominio', forma: 'janelas', el: 'pixel', dn: 325, hits: 14, fundo: { c: ['#0a1a4a', '#2a5ae0'], m: 'pixels', cor: '#ffffff' } }
});
lutador({
  id: 'vitral', nome: 'Vitral', titulo: 'Rosácea Viva', mundo: 'zenite', estilo: 'espada', arma: 'espadaVidro', corArma: ['#3a2f4a', '#3a8af0', '#ff4a6a', '#ffd23a'],
  bio: 'Quebra fácil. O problema são os cacos.', frase: 'Cuidado onde pisa.',
  st: { vida: 940, forca: .93, vel: .97, def: 1.01 }, voz: { t: 144, f: 1.02, eco: 1 },
  ap: { corpo: 'esguio', escala: 1.1, pele: '#f0d4bc', cor: '#e8d49a', topo: 'liso', franja: 'dividida', fio: 'longo', olho: 'calma', corOlho: '#3a6ae0', chapeu: { t: 'rosacea', c: ['#ff4a6a', '#ffd23a', '#3ac87a', '#3a8af0', '#a45af0'] },
    roupa: { tronco: 'armadura', cor: '#efe9f8', detalhe: '#3a2f4a', manga: 'justa', corManga: '#3a2f4a', luva: 'manopla', corLuva: '#efe9f8', calca: 'justa', corCalca: '#3a2f4a', pe: 'armadura', corPe: '#efe9f8', cinto: { t: 'faixa', c: '#ff4a6a' }, ombro: { t: 'vidro', c: '#3a8af0', cores: ['#ff4a6a', '#ffd23a', '#3a8af0'], dois: 1 }, saia: { c: '#7a4ac8', l: .8, aberta: 1, barra: '#ffd23a' } } },
  esp: [
    { n: 'Cacos', d: 'Um leque de estilhaços coloridos.', k: 'tiro', forma: 'caco', el: 'vidro', g: 'corte', c: 18, dn: 92, v: 15, r: 14, q: 6, leque: 50 },
    { n: 'Rosácea', d: 'Um vitral aparece no caminho. Quem quebra se corta.', k: 'muro', forma: 'rosacea', el: 'vidro', g: 'ergue', c: 22, dn: 84, dist: 120, dur: 230, estilhaca: 1 },
    { n: 'Luz Colorida', d: 'Um facho desce sobre o rival e cura quem lançou.', k: 'armadilha', forma: 'facho', el: 'vidro', g: 'conjura', c: 26, dn: 94, onde: 'alvo', raio: 66, espera: 16, dur: 44, hits: 5, cura: .35 }],
  sup: { n: 'Catedral', d: 'Uma catedral inteira de vidro se ergue. E depois cai.', k: 'uDominio', forma: 'catedral', el: 'vidro', dn: 340, hits: 12, fundo: { c: ['#1a1040', '#c84a8a'], m: 'vitrais', cor: '#ffffff' } }
});
lutador({
  id: 'replay', nome: 'Replay', titulo: 'De Novo, De Novo', mundo: 'zenite', estilo: 'chute', arma: 'nenhuma',
  bio: 'Perdeu a primeira luta. Voltou três segundos e ganhou.', frase: 'Quer ver de novo? Eu quero.',
  st: { vida: 980, forca: 1.07, vel: 1.12, def: .98 }, voz: { t: 182, f: 1.1 },
  ap: { corpo: 'atletico', pele: '#b07850', cor: '#34204a', topo: 'topete', franja: 'nenhuma', tras: 'nuca', olho: 'aguda', corOlho: '#3ad0f0', chapeu: { t: 'fones', c: ['#ff3a4a', '#3ae0ff'] },
    roupa: { tronco: 'jaqueta', cor: '#ff3a4a', interno: '#ffffff', gola: '#3ae0ff', manga: 'longa', corPunho: '#3ae0ff', luva: 'faixa', corLuva: '#ffffff', calca: 'calca', corCalca: '#ff3a4a', listraCalca: '#3ae0ff', barra: '#3ae0ff', pe: 'tenis', corPe: '#ffffff', detalhePe: '#ff3a4a', corSola: '#3ae0ff', debrum: '#3ae0ff', emblema: { t: 'play', c: '#ff3a4a', r: 7, u: .36, v: .34 } } },
  esp: [
    { n: 'De Novo!', d: 'Chuta e deixa um eco que repete o chute sozinho.', k: 'eco', el: 'tempo', g: 'chuteVoa', c: 20, dn: 102, dist: 260, v: 20, atraso: 34 },
    { n: 'Voltar Três Segundos', d: 'Volta para onde estava e recupera parte da vida perdida.', k: 'rebobina', el: 'tempo', g: 'poder', c: 32, dn: 60, seg: 3, cura: .6 },
    { n: 'Avanço Rápido', d: 'Chutes em velocidade dupla.', k: 'rajada', el: 'tempo', g: 'chuteVoa', c: 20, dn: 102, hits: 8, alc: 140, avanca: 4 }],
  sup: { n: 'Melhores Momentos', d: 'Todos os golpes da luta passam de novo, juntos.', k: 'uRajada', forma: 'ecos', el: 'tempo', dn: 330, hits: 15, fundo: { c: ['#3a0a3a', '#2ab8d8'], m: 'listras', cor: '#ffffff' } }
});
lutador({
  id: 'piao', nome: 'Pião', titulo: 'Roda Mundo', mundo: 'zenite', estilo: 'punho', arma: 'nenhuma',
  bio: 'Tirou zero em geografia porque o mundo não parava de girar.', frase: 'Peraí... quem ganhou? Eu? Tô tonto.',
  st: { vida: 1040, forca: 1.01, vel: .96, def: 1.03 }, voz: { t: 250, f: 1.16 },
  ap: { corpo: 'redondo', escala: .92, pele: '#f2bc8e', cor: '#8a4a26', topo: 'topete', franja: 'curta', tras: 'nuca', olho: 'grande', corOlho: '#3a7a3a', detalhes: ['rubor', 'sardas'],
    roupa: { tronco: 'listrada', cor: '#e8402f', detalhe: '#ffd23a', manga: 'curta', corPunho: '#2f62c8', luva: 'faixa', corLuva: '#f3e6c8', calca: 'bermuda', corCalca: '#2f62c8', meia: '#ffffff', pe: 'tenis', corPe: '#e8402f', detalhePe: '#ffd23a', cinto: { t: 'corda', c: '#f3e6c8' }, emblema: { t: 'espiral', c: '#ffffff', r: 13, u: .5, v: .34 } } },
  esp: [
    { n: 'Rodopio', d: 'Gira e anda ao mesmo tempo. Projétil nenhum entra.', k: 'giro', el: 'giro', g: 'giraCorpo', c: 20, dn: 100, raio: 100, hits: 6, dur: 56, avanca: 8.5, reflete: 1 },
    { n: 'Fieira', d: 'Enrola o rival com a corda e puxa. Ele também gira.', k: 'gancho', forma: 'fieira', el: 'giro', g: 'arremessa', c: 20, dn: 88, alc: 460, v: 24, st: 'atordoa', std: 26 },
    { n: 'Carrapeta', d: 'Vira de ponta-cabeça e desce furando.', k: 'mergulho', el: 'giro', g: 'giraCorpo', c: 20, dn: 102, alt: 15, raio: 80, hits: 4 }],
  sup: { n: 'Roda Mundo', d: 'O pião do tamanho de uma praça passa por cima.', k: 'uGigante', forma: 'piaoGigante', mov: 'cruza', el: 'giro', dn: 335, hits: 11, fundo: { c: ['#1f4aa0', '#ff6a4a'], m: 'espirais', cor: '#ffe14a' } }
});
lutador({
  id: 'mimico', nome: 'Mímico', titulo: 'O Que Não Está Lá', mundo: 'zenite', estilo: 'punho', arma: 'nenhuma',
  bio: '...', frase: '(aplaude em silêncio)',
  st: { vida: 950, forca: .98, vel: 1.03, def: 1 }, voz: { t: 160, f: 1.05, mudo: 1 },
  ap: { corpo: 'esguio', escala: 1.03, pele: '#fbf6f2', cor: '#1b1722', topo: 'liso', franja: 'curta', tras: 'nuca', olho: 'grande', corOlho: '#2a2230', detalhes: ['mimica', 'batom', 'rubor'], corDetalhe: '#d8202f', chapeu: { t: 'boina', c: ['#d8202f'] },
    roupa: { tronco: 'listrada', cor: '#ffffff', detalhe: '#1b1722', manga: 'longa', corManga: '#ffffff', corPunho: '#1b1722', luva: 'luvaCurta', corLuva: '#ffffff', calca: 'calca', corCalca: '#1b1722', pe: 'sapato', corPe: '#d8202f', cinto: { t: 'faixa', c: '#d8202f' }, lenco: { c: '#d8202f', n: 6 } } },
  esp: [
    { n: 'Parede', d: 'Empurra uma parede que não existe. Ela discorda.', k: 'onda', forma: 'paredeInvisivel', el: 'mimica', g: 'duasMaos', c: 18, dn: 88, v: 8, alt: 190, hits: 1, empurra: 18, barra: 1 },
    { n: 'Martelo Que Não Existe', d: 'Ergue com esforço. Solta sem pena.', k: 'area', forma: 'marteloInvisivel', el: 'mimica', g: 'martela', c: 20, dn: 112, raio: 130, frente: 110, empurra: 8, lanca: 13 },
    { n: 'Puxa a Corda', d: 'Puxa uma corda invisível. O rival vem junto.', k: 'gancho', forma: 'cordaInvisivel', el: 'mimica', g: 'puxa', c: 18, dn: 84, alc: 520, v: 40 }],
  sup: { n: 'A Caixa', d: 'O rival está preso numa caixa. Ela está encolhendo.', k: 'uGigante', forma: 'caixaMimica', mov: 'aperta', el: 'mimica', dn: 335, hits: 8, fundo: { c: ['#17131f', '#8a1a28'], m: 'holofotes', cor: '#ffffff' } }
});
lutador({
  id: 'neon', nome: 'Neon', titulo: 'Letreiro Aceso', mundo: 'zenite', estilo: 'corrente', arma: 'chicote', corArma: ['#2a2540', '#ff3ad0', '#ffffff', '#ff3ad0'],
  bio: 'Estuda de dia. De noite, ilumina a avenida sozinha.', frase: 'Aberto 24 horas, meu bem.',
  st: { vida: 960, forca: 1, vel: 1.08, def: .98 }, voz: { t: 218, f: 1.12 },
  ap: { corpo: 'feminino', escala: 1.04, pele: '#a06a4e', cor: '#ff3ad0', cabeloPonta: '#3ae8ff', topo: 'raspado', franja: 'caida', tras: 'nenhum', fio: 'rabo', corLaco: '#3ae8ff', olho: 'dama', corOlho: '#3ae8ff', dama: 1, detalhes: ['brincos', 'batom'], corDetalhe: '#ff3ad0',
    roupa: { tronco: 'traje', cor: '#2a2540', detalhe: '#17132a', gola: '#3ae8ff', manga: 'longa', corManga: '#2a2540', corPunho: '#ff3ad0', luva: 'luvaCurta', corLuva: '#17132a', calca: 'justa', corCalca: '#2a2540', listraCalca: '#3ae8ff', pe: 'botao', corPe: '#17132a', debrum: '#ff3ad0', cinto: { t: 'cinto', c: '#ff3ad0', fivela: '#3ae8ff' }, emblema: { t: 'raio', c: '#3ae8ff', r: 10 } } },
  esp: [
    { n: 'Letreiro', d: 'Um letreiro aceso atravessa a rua.', k: 'tiro', forma: 'letreiro', el: 'neon', g: 'chicoteia', c: 18, dn: 90, v: 11, r: 34, fura: 1 },
    { n: 'Traço Luminoso', d: 'Risca o ar. O risco fica lá, queimando.', k: 'armadilha', forma: 'tracoNeon', el: 'neon', g: 'corte', c: 22, dn: 96, onde: 'frente', dist: 190, raio: 105, dur: 150, hits: 4 },
    { n: 'Apagão', d: 'A luz some. Quando volta, ela está atrás.', k: 'teleporte', para: 'costas', el: 'neon', g: 'chicoteia', c: 24, dn: 92, hits: 2 }],
  sup: { n: 'Avenida', d: 'Todos os letreiros da cidade caem na mesma esquina.', k: 'uChuva', forma: 'letreiroCai', el: 'neon', dn: 330, q: 18, final: 1, fundo: { c: ['#0d0820', '#5a1a7a'], m: 'cidade', cor: '#ff3ad0' } }
});
lutador({
  id: 'rojao', nome: 'Rojão', titulo: 'Festa no Céu', mundo: 'zenite', estilo: 'arma', arma: 'lancaRojao', corArma: ['#e0482a', '#ffd23a', '#2f62c8', '#2f9a4a'],
  bio: 'O diretor pediu para ela não trazer fogos. Ela trouxe em dobro.', frase: 'Tampa o ouvido! Ah, já foi.',
  st: { vida: 950, forca: .84, vel: .95, def: 1.01 }, voz: { t: 255, f: 1.12 },
  ap: { corpo: 'redondo', escala: .95, pele: '#dda070', cor: '#3f1f18', topo: 'liso', franja: 'curta', tras: 'nenhum', fio: 'marias', corLaco: '#ffd23a', olho: 'grande', corOlho: '#8a4a1e', dama: 1, detalhes: ['rubor', 'sardas'], enfeites: [{ t: 'faisca', c: [] }],
    roupa: { tronco: 'jaqueta', cor: '#e0482a', interno: '#fff2d8', gola: '#ffd23a', manga: 'dobrada', corPunho: '#2f62c8', luva: 'luvaCurta', corLuva: '#6a3a22', saia: { c: '#2f62c8', l: .5, barra: '#ffd23a', rodada: .3 }, calca: 'saia', meia: '#fff2d8', pe: 'bota', corPe: '#7a4426', cinto: { t: 'cinto', c: '#6a3a22', fivela: '#ffd23a', bolsas: 1 }, emblema: { t: 'losangos', c: '#ffffff', r: 9 } } },
  esp: [
    { n: 'Buscapé', d: 'Corre pelo chão feito doido e estoura no rival.', k: 'tiro', forma: 'buscape', el: 'fogos', g: 'atira', c: 18, dn: 90, v: 10, r: 16, q: 2, int: 10, teleg: .05, doido: 1, dura: 130, explode: 70 },
    { n: 'Girândola', d: 'Uma roda de fogos que gira e cospe faíscas.', k: 'invoca', forma: 'girandola', acao: 'torre', el: 'fogos', g: 'chao', c: 26, dn: 112, dur: 260, cad: 34 },
    { n: 'Rabo de Foguete', d: 'Segura num foguete e sobe com ele.', k: 'sobe', forma: 'foguete', el: 'fogos', g: 'ergue', c: 20, dn: 104, hits: 4, explode: 80 }],
  sup: { n: 'Meia-Noite de Festa', d: 'Cinco, quatro, três, dois...', k: 'uChuva', forma: 'fogosCai', el: 'fogos', dn: 335, q: 24, explode: 80, final: 1, fundo: { c: ['#0b1030', '#3a2a7a'], m: 'fogos', cor: '#ffe14a' } }
});

// ==================== GUILDA DO HORIZONTE ====================
lutador({
  id: 'teca', nome: 'Teca', titulo: 'Correio Expresso', mundo: 'horizonte', estilo: 'chute', arma: 'nenhuma',
  bio: 'Já entregou carta em vulcão, em submarino e em sonho.', frase: 'Assina aqui, por favor. Aqui, no chão.',
  st: { vida: 980, forca: 1.08, vel: 1.2, def: .97 }, voz: { t: 276, f: 1.2 },
  ap: { corpo: 'moca', escala: 1.08, pele: '#a06a44', cor: '#40231a', topo: 'cachos', franja: 'curta', tras: 'armado', olho: 'grande', corOlho: '#7a4a1e', dama: 1, detalhes: ['rubor'], chapeu: { t: 'quepe', c: ['#2f6ac8', '#ffd23a'] },
    roupa: { tronco: 'camiseta', cor: '#2f6ac8', detalhe: '#ffd23a', manga: 'curta', corPunho: '#ffd23a', luva: 'faixa', corLuva: '#ffffff', calca: 'short', corCalca: '#24427a', meia: '#ffffff', pe: 'tenis', corPe: '#e8482a', detalhePe: '#ffffff', corSola: '#ffd23a', cinto: { t: 'cinto', c: '#8a5a34' }, costas: { t: 'bolsa', c: ['#a86a3a', '#fff6e0'] }, emblema: { t: 'carta', c: '#fff6e0', r: 9, u: .26, v: .3 }, lenco: { c: '#ffd23a', n: 7 } } },
  esp: [
    { n: 'Carta Registrada', d: 'Três cartas que sabem o endereço.', k: 'tiro', forma: 'carta', el: 'papel', g: 'arremessa', c: 18, dn: 90, v: 10, r: 15, q: 3, int: 7, esp: 40, teleg: .07, dura: 130 },
    { n: 'Encomenda Frágil', d: 'Não chacoalhe. Tarde demais.', k: 'tiro', forma: 'pacote', el: 'papel', g: 'ergue', c: 20, dn: 100, v: 8.5, vy: -11, arco: .5, r: 22, explode: 105 },
    { n: 'Entrega Expressa', d: 'Uma corrida tão rápida que o chute chega antes.', k: 'investida', el: 'papel', g: 'chuteVoa', c: 18, dn: 96, dist: 520, v: 30, hits: 1, atravessa: 1 }],
  sup: { n: 'Extraviado Nunca', d: 'Uma tempestade de cartas e um carimbo gigante: ENTREGUE.', k: 'uChuva', forma: 'cartaCai', el: 'papel', dn: 325, q: 30, carimbo: 1, final: 1, fundo: { c: ['#1f4a9a', '#f0b83a'], m: 'cartas', cor: '#ffffff' } }
});
lutador({
  id: 'oriza', nome: 'Oriza', titulo: 'Cozinheira de Feras', mundo: 'horizonte', estilo: 'espada', arma: 'wok', corArma: ['#7a4a2c', '#4a5060', '#e0b04a'], arma2: 'facao', corArma2: ['#7a4a2c', '#e8eef6'],
  bio: 'Se tem casca, chifre ou veneno, ela tem a receita.', frase: 'Ponto da carne: desmaiado.',
  st: { vida: 1010, forca: .94, vel: .92, def: 1.03 }, voz: { t: 190, f: 1 }, postura: { n: [30, 38], f: [34, 46], a: -40, a2: -70 },
  ap: { corpo: 'fortona', escala: 1.04, pele: '#cf8c5e', cor: '#3a2220', topo: 'liso', franja: 'curta', tras: 'nuca', olho: 'dama', corOlho: '#5a8a2a', dama: 1, detalhes: ['rubor', 'brincos'], corDetalhe: '#ffd23a', chapeu: { t: 'bandana', c: ['#e8482a', '#fff6e0'] },
    roupa: { tronco: 'avental', cor: '#5a8a4a', detalhe: '#fbf6ea', manga: 'dobrada', luva: 'bracelete', corLuva: '#a86a3a', calca: 'calca', corCalca: '#5a4668', pe: 'sapato', corPe: '#8a4a2a', cinto: { t: 'cinto', c: '#8a4a2a', bolsas: 1 }, lenco: { c: '#e8482a', n: 5 } } },
  esp: [
    { n: 'Flambar', d: 'Uma chama alta sai da panela.', k: 'cone', el: 'tempero', g: 'corte', c: 20, dn: 106, alc: 250, dur: 32, hits: 5, st: 'queima', std: 80 },
    { n: 'Virar a Panqueca', d: 'Enfia a panela por baixo e joga o rival para cima.', k: 'sobe', el: 'tempero', g: 'corteSobe', c: 20, dn: 104, hits: 1, panqueca: 1 },
    { n: 'Caldo Forte', d: 'Uma colherada: recupera vida e bate mais forte.', k: 'aura', el: 'tempero', g: 'ergue', c: 30, dur: 200, efeito: { cura: 95, forca: 1.18 } }],
  sup: { n: 'Prato Principal', d: 'O rival entra na panela. Tampa. Fogo alto.', k: 'uGigante', forma: 'panelao', mov: 'cai', el: 'tempero', dn: 340, hits: 9, fundo: { c: ['#7a2a14', '#ffb03a'], m: 'vapor', cor: '#fff0c8' } }
});
lutador({
  id: 'anselmo', nome: 'Anselmo', titulo: 'O Relojoeiro', mundo: 'horizonte', estilo: 'duplas', arma: 'ponteiro', corArma: ['#5a3a2a', '#e8b84a', '#4a2f5a'], arma2: 'ponteiroCurto',
  bio: 'Atrasou o próprio enterro em trinta anos. E contando.', frase: 'Está na sua hora.',
  st: { vida: 920, forca: .92, vel: .98, def: .99 }, voz: { t: 138, f: 1.06, velho: 1 },
  ap: { corpo: 'esguio', escala: 1.03, pele: '#ecccb0', cor: '#e2ded6', topo: 'liso', franja: 'nenhuma', tras: 'nuca', olho: 'velha', corOlho: '#6a5a3a', detalhes: ['monoculo', 'rugas'], barba: { t: 'cavanhaque', c: '#e2ded6' }, chapeu: { t: 'cartola', c: ['#4a2f5a', '#e8b84a'] },
    roupa: { tronco: 'terno', cor: '#7a3050', interno: '#f7f0e2', gola: '#e8b84a', detalhe: '#e8b84a', manga: 'longa', corManga: '#f7f0e2', corPunho: '#e8b84a', luva: 'luvaCurta', corLuva: '#ffffff', calca: 'calca', corCalca: '#4a3f5a', pe: 'sapato', corPe: '#33262f', cinto: { t: 'faixa', c: '#4a2f5a' }, saia: { c: '#7a3050', l: .56, aberta: 1, barra: '#e8b84a' } } },
  esp: [
    { n: 'Engrenagem Solta', d: 'Rola pelo chão, bate na parede e volta.', k: 'tiro', forma: 'engrenagem', el: 'relogio', g: 'chao', c: 18, dn: 90, v: 10, r: 27, chao: 1, bate: 1, dura: 170, fura: 2 },
    { n: 'Ponteiro Parado', d: 'O tempo do rival para por um segundo.', k: 'tiro', forma: 'relogioVoa', el: 'relogio', g: 'conjura', c: 26, dn: 60, v: 10, r: 26, st: 'gelo', std: 62 },
    { n: 'Meia Volta', d: 'Gira os dois ponteiros em trinta segundos cravados.', k: 'giro', el: 'relogio', g: 'gira', c: 20, dn: 98, raio: 120, hits: 4, dur: 34 }],
  sup: { n: 'Doze em Ponto', d: 'Doze badaladas. Doze golpes. Nenhum atrasado.', k: 'uRajada', forma: 'relogioGigante', el: 'relogio', dn: 335, hits: 12, ritmo: 1, fundo: { c: ['#2a1a3a', '#c8904a'], m: 'relogios', cor: '#ffe9b0' } }
});
lutador({
  id: 'kalinda', nome: 'Kalinda', titulo: 'Encantadora de Serpentes', mundo: 'horizonte', estilo: 'magia', arma: 'flauta', corArma: ['#d8902e', '#7a4a2c', '#1fa8a0'],
  bio: 'O deserto dança quando ela toca. Quem está em cima dança também.', frase: 'Shhh. Elas estão ouvindo.',
  st: { vida: 950, forca: .99, vel: 1, def: .98 }, voz: { t: 232, f: 1.1 }, postura: { n: [30, 20], f: [24, 30], a: 60 },
  ap: { corpo: 'feminino', escala: 1.02, pele: '#c07c4a', cor: '#241a2c', topo: 'baixo', franja: 'nenhuma', fio: 'longo', olho: 'felina', corOlho: '#1fb85a', dama: 1, detalhes: ['brincos', 'losango'], corDetalhe: '#ffd23a', chapeu: { t: 'turbante', c: ['#1fa8a0', '#ffd23a'] }, mascara: { t: 'veu', c: ['#f0b04a'] },
    roupa: { tronco: 'corset', cor: '#e8a43a', detalhe: '#1fa8a0', manga: 'sem', luva: 'bracelete', corLuva: '#ffd23a', calca: 'bufante', corCalca: '#1fa8a0', pe: 'sandalia', corPe: '#c9822e', cinto: { t: 'faixa', c: '#c8452f' }, ombro: { t: 'concha', c: '#ffd23a' }, capa: { c: '#c8452f', forma: 'asa', n: 6, passo: 20, leve: 1.5, barra: '#ffd23a' } } },
  esp: [
    { n: 'Naja de Areia', d: 'Uma cobra de areia corre e dá o bote.', k: 'invoca', forma: 'naja', acao: 'corre', el: 'areia', g: 'toca', c: 20, dn: 94, v: 9, dur: 100, st: 'veneno', std: 110 },
    { n: 'Areia Movediça', d: 'O chão afunda e segura os pés.', k: 'armadilha', forma: 'movedica', el: 'areia', g: 'toca', c: 22, dn: 88, onde: 'alvo', raio: 112, dur: 190, hits: 4, st: 'lento', std: 40 },
    { n: 'Melodia Sinuosa', d: 'O rival anda até ela sem querer. Aí ela bate.', k: 'encanta', el: 'areia', g: 'toca', c: 24, dn: 96, alc: 560, dur: 54 }],
  sup: { n: 'Rainha das Dunas', d: 'A maior serpente do deserto acorda com fome.', k: 'uGigante', forma: 'serpente', mov: 'morde', el: 'areia', dn: 340, hits: 7, fundo: { c: ['#6a2a1a', '#f0b04a'], m: 'dunas', cor: '#ffe9b0' } }
});
lutador({
  id: 'jurema', nome: 'Jurema', titulo: 'A Botânica', mundo: 'horizonte', estilo: 'haste', arma: 'cajadoFlor', corArma: ['#7a4a2c', '#ff6a9a', '#ffd23a', '#5fb04a'],
  bio: 'Conversa com plantas. Elas andam reclamando de você.', frase: 'Rega três vezes por semana e repouso.',
  st: { vida: 970, forca: .95, vel: .97, def: 1.01 }, voz: { t: 210, f: 1.04 },
  ap: { corpo: 'feminino', pele: '#96623e', cor: '#4a9a42', topo: 'volume', franja: 'curta', tras: 'armado', fio: 'ondas', olho: 'calma', corOlho: '#6a4a1e', dama: 1, detalhes: ['oculos', 'rubor'], corOculos: '#ffd23a', enfeites: [{ t: 'flores', c: ['#ff7aa8', '#ffd23a'] }],
    roupa: { tronco: 'vestido', cor: '#f6ecd2', detalhe: '#5fb04a', manga: 'dobrada', corManga: '#f6ecd2', luva: null, saia: { c: '#6ab04e', l: .74, barra: '#f6ecd2', rodada: .26 }, calca: 'saia', pe: 'bota', corPe: '#8a5a34', cinto: { t: 'cinto', c: '#8a5a34', bolsas: 1 } } },
  esp: [
    { n: 'Semente Metralha', d: 'Cinco sementes, uma atrás da outra.', k: 'tiro', forma: 'semente', el: 'planta', g: 'conjura', c: 16, dn: 88, v: 15, r: 11, q: 5, int: 4 },
    { n: 'Planta Carnívora', d: 'Cresce num instante e morde quem passar perto.', k: 'invoca', forma: 'carnivora', acao: 'torre', el: 'planta', g: 'chao', c: 26, dn: 116, dur: 320, cad: 46, morde: 1 },
    { n: 'Cipó', d: 'Um cipó sai do cajado e traz o rival.', k: 'gancho', forma: 'cipo', el: 'planta', g: 'arremessa', c: 20, dn: 86, alc: 540, v: 24 }],
  sup: { n: 'Vitória-Régia', d: 'Uma flor do tamanho da arena se abre. E se fecha.', k: 'uGigante', forma: 'vitoriaRegia', mov: 'fecha', el: 'planta', dn: 330, hits: 9, fundo: { c: ['#0f4a3a', '#8ad05a'], m: 'folhas', cor: '#ffd6e6' } }
});
lutador({
  id: 'malaquias', nome: 'Malaquias', titulo: 'O Apostador', mundo: 'horizonte', estilo: 'espada', arma: 'bengalaDado', corArma: ['#3a2440', '#ffd23a'],
  bio: 'Perdeu a casa, o cavalo e a sombra. Ganhou os três de volta.', frase: 'A casa sempre ganha. Eu moro aqui.',
  st: { vida: 1010, forca: 1.1, vel: 1.04, def: .99 }, voz: { t: 156, f: 1.03 },
  ap: { corpo: 'esguio', escala: 1.06, pele: '#dca880', cor: '#33203a', topo: 'liso', franja: 'caida', tras: 'nuca', olho: 'felina', corOlho: '#e8b020', barba: { t: 'cavanhaque', c: '#33203a' }, chapeu: { t: 'dado', c: ['#5a2a86', '#ffd23a'] },
    roupa: { tronco: 'terno', cor: '#7a3ab0', interno: '#fff6e0', gola: '#ffd23a', detalhe: '#e8303f', manga: 'longa', corPunho: '#fff6e0', luva: 'luvaCurta', corLuva: '#ffffff', calca: 'calca', corCalca: '#5a2a86', listraCalca: '#ffd23a', pe: 'sapato', corPe: '#2a1a30', cinto: { t: 'cinto', c: '#2a1a30', fivela: '#ffd23a' }, saia: { c: '#7a3ab0', l: .58, aberta: 1, barra: '#ffd23a' } } },
  esp: [
    { n: 'Rolar os Dados', d: 'De um a seis. O seis é lindo. O um, nem tanto.', k: 'dados', forma: 'dado', el: 'sorte', g: 'arremessa', c: 18, dn: 100 },
    { n: 'Cara ou Coroa', d: 'Cara, explode. Coroa, enche a sua energia.', k: 'tiro', forma: 'moeda', el: 'sorte', g: 'conjura', c: 16, dn: 88, v: 12, vy: -6, arco: .3, r: 18, moeda: 1 },
    { n: 'Dobro ou Nada', d: 'O próximo golpe vale o dobro. Ou metade.', k: 'aura', el: 'sorte', g: 'poder', c: 16, dur: 300, efeito: { aposta: 1 } }],
  sup: { n: 'Roleta', d: 'A roda gira. Todos os números são seus.', k: 'uGigante', forma: 'roleta', mov: 'cai', el: 'sorte', dn: 340, hits: 7, fundo: { c: ['#3a0f2a', '#1f7a4a'], m: 'naipes', cor: '#ffd23a' } }
});
lutador({
  id: 'samira', nome: 'Samira', titulo: 'A Cartógrafa', mundo: 'horizonte', estilo: 'haste', arma: 'compasso', corArma: ['#c8452f', '#e8b84a', '#2f7a68'],
  bio: 'Se não está no mapa dela, é porque ela apagou.', frase: 'Aqui havia uma montanha. E aqui, você.',
  st: { vida: 990, forca: 1.05, vel: 1.01, def: 1 }, voz: { t: 214, f: 1.07 },
  ap: { corpo: 'feminino', escala: 1.04, pele: '#c8905e', cor: '#33201e', topo: 'nenhum', franja: 'nenhuma', tras: 'nenhum', olho: 'dama', corOlho: '#2f9a7a', dama: 1, detalhes: ['batom'], corDetalhe: '#b83a4a', chapeu: { t: 'lencoCabeca', c: ['#b83a5a', '#ffd23a'] },
    roupa: { tronco: 'casaco', cor: '#2f7a68', interno: '#f6ecd2', gola: '#ffd23a', detalhe: '#ffd23a', manga: 'longa', corPunho: '#ffd23a', luva: 'luvaCurta', corLuva: '#8a5a34', calca: 'calca', corCalca: '#a07a50', joelheira: '#8a5a34', pe: 'botao', corPe: '#5f3f28', saia: { c: '#2f7a68', l: .8, aberta: 1, barra: '#ffd23a' }, cinto: { t: 'cinto', c: '#5f3f28', fivela: '#ffd23a', bolsas: 1 }, costas: { t: 'mapa', c: ['#f6ecd2', '#b83a5a'] } } },
  esp: [
    { n: 'Traçar Relevo', d: 'Desenha uma montanha. Ela nasce embaixo do rival.', k: 'armadilha', forma: 'montanhaMapa', el: 'mapa', g: 'chao', c: 20, dn: 98, onde: 'alvo', raio: 80, espera: 14, dur: 22, hits: 1, lanca: 14 },
    { n: 'X Marca o Lugar', d: 'Marca um ponto. Use de novo para surgir nele batendo.', k: 'marca', forma: 'xis', el: 'mapa', g: 'chao', c: 18, dn: 104, raio: 115, dur: 420 },
    { n: 'Compasso', d: 'Crava a ponta e risca um círculo perfeito.', k: 'giro', forma: 'circulo', el: 'mapa', g: 'gira', c: 20, dn: 98, raio: 145, hits: 3, dur: 32 }],
  sup: { n: 'Redesenhar o Mundo', d: 'Dobra o mapa ao meio, com o rival dentro.', k: 'uGigante', forma: 'mapaDobra', mov: 'fecha', el: 'mapa', dn: 335, hits: 5, fundo: { c: ['#8a6a3a', '#f3e4bc'], m: 'mapas', cor: '#b83a5a' } }
});
lutador({
  id: 'ibere', nome: 'Iberê', titulo: 'Pele Viva', mundo: 'horizonte', estilo: 'garra', arma: 'nenhuma',
  bio: 'As tatuagens dele saem para passear. Voltam com fome.', frase: 'Ela gostou do seu cheiro.',
  st: { vida: 1020, forca: 1.1, vel: 1.1, def: .99 }, voz: { t: 118, f: .96 },
  ap: { corpo: 'atletico', escala: 1.05, pele: '#b06e46', cor: '#1f1a26', topo: 'liso', franja: 'nenhuma', tras: 'nenhum', fio: 'longo', olho: 'aguda', corOlho: '#e8a81e', detalhes: ['riscos'], corDetalhe: '#1f8a78', tatuagem: '#1f8a78',
    roupa: { tronco: 'nu', cor: '#6a7a42', manga: 'sem', luva: 'faixa', corLuva: '#efe2c8', calca: 'larga', corCalca: '#6a7a42', barra: '#efe2c8', pe: 'bota', corPe: '#5a3c28', cinto: { t: 'cinto', c: '#5a3c28', bolsas: 1 }, emblema: { t: 'colar', c: '#efe2c8', r: 10, u: .1, v: .3 }, lenco: { c: '#1f8a78', n: 6 } } },
  esp: [
    { n: 'Onça', d: 'Uma onça de luz salta com ele e rasga.', k: 'investida', forma: 'onca', el: 'fera', g: 'investe', c: 20, dn: 104, dist: 400, v: 24, hits: 3 },
    { n: 'Harpia', d: 'Asas se abrem e ele mergulha com garras.', k: 'mergulho', forma: 'harpia', el: 'fera', g: 'chuteVoa', c: 20, dn: 100, alt: 16, raio: 90 },
    { n: 'Sucuri', d: 'A serpente da pele se enrola no rival e aperta.', k: 'agarra', forma: 'sucuri', el: 'fera', g: 'agarra', c: 22, dn: 130, alc: 135, aperta: 5 }],
  sup: { n: 'Todas as Feras', d: 'A pele fica vazia. A arena, não.', k: 'uGigante', forma: 'feras', mov: 'cruza', el: 'fera', dn: 340, hits: 11, fundo: { c: ['#0f3a2e', '#e0a02a'], m: 'folhas', cor: '#7affd8' } }
});
lutador({
  id: 'filo', nome: 'Vó Filó', titulo: 'A Tricoteira', mundo: 'horizonte', estilo: 'duplas', arma: 'agulha', corArma: ['#e8d3a8', '#e85a86', '#e85a86'], arma2: 'agulha',
  bio: 'Tricota desde antes de existir linha.', frase: 'Põe um casaquinho. E um gelo nesse olho.',
  st: { vida: 920, forca: .86, vel: .94, def: 1 }, voz: { t: 245, f: 1.1, velho: 1 },
  ap: { corpo: 'velhinho', escala: 1.0, medidas: { curva: 18 }, pele: '#eec2a2', cor: '#ece8f0', topo: 'cachos', franja: 'curta', tras: 'nuca', olho: 'velha', corOlho: '#4a7ab0', dama: 1, detalhes: ['rugas', 'oculos', 'rubor'], corOculos: '#d8527a', enfeites: [{ t: 'agulhas', c: [] }],
    roupa: { tronco: 'vestido', cor: '#c8609a', detalhe: '#ffe6c0', manga: 'longa', corManga: '#c8609a', corPunho: '#ffe6c0', luva: null, saia: { c: '#c8609a', l: .84, barra: '#ffe6c0', rodada: .24 }, calca: 'saia', meia: '#ffffff', pe: 'sapato', corPe: '#7a4a6a', cinto: { t: 'faixa', c: '#5a9ad0' }, golaPelo: '#ffe6c0', capa: { c: '#5a9ad0', forma: 'asa', n: 5, passo: 16, barra: '#ffd23a' } } },
  esp: [
    { n: 'Novelo', d: 'Rola pelo chão e enrola os pés do rival.', k: 'tiro', forma: 'novelo', el: 'la', g: 'chao', c: 18, dn: 76, v: 9.5, r: 22, chao: 1, st: 'preso', std: 58 },
    { n: 'Ponto Cruz', d: 'Agulhadas em xis, muito mais rápidas do que parecem.', k: 'rajada', el: 'la', g: 'estoca', c: 18, dn: 102, hits: 8, alc: 135 },
    { n: 'Colcha de Retalhos', d: 'Uma colcha que segura pancada por ela.', k: 'aura', el: 'la', g: 'ergue', c: 26, dur: 360, efeito: { escudo: 150 } }],
  sup: { n: 'Hora de Dormir, Meu Filho', d: 'Uma colcha enorme cobre o rival. Cabe muita agulha embaixo.', k: 'uGigante', forma: 'colcha', mov: 'cai', el: 'la', dn: 330, hits: 10, fundo: { c: ['#3a3a7a', '#f0a0b8'], m: 'croche', cor: '#ffffff' } }
});
lutador({
  id: 'lazaro', nome: 'Lázaro', titulo: 'O Retratista', mundo: 'horizonte', estilo: 'arma', arma: 'camera', corArma: ['#8a5230', '#e8b84a'],
  bio: 'Fotografou o fim do mundo. Saiu tremida, vai ter que repetir.', frase: 'Não pisca. Ah, piscou.',
  st: { vida: 1000, forca: 1.16, vel: 1, def: .99 }, voz: { t: 130, f: 1.02 }, postura: { n: [40, 46], f: [36, 44], a: 0 },
  ap: { corpo: 'esguio', escala: 1.11, pele: '#e6ceb4', cor: '#33292e', topo: 'liso', franja: 'nenhuma', tras: 'nuca', olho: 'calma', corOlho: '#8a6a3a', sobrancelha: 3.6, barba: { t: 'bigode', c: '#33292e' }, chapeu: { t: 'coco', c: ['#3f3640', '#b8323f'] },
    roupa: { tronco: 'terno', cor: '#6a5a48', interno: '#f7f0e2', gola: '#b8323f', detalhe: '#b8323f', manga: 'longa', corPunho: '#f7f0e2', luva: 'luvaCurta', corLuva: '#3f3640', calca: 'calca', corCalca: '#4f4438', listraCalca: '#8a7a62', pe: 'sapato', corPe: '#2a2024', saia: { c: '#6a5a48', l: .6, aberta: 1, barra: '#b8323f' }, cinto: { t: 'faixa', c: '#b8323f' }, costas: { t: 'bolsa', c: ['#8a5230', '#e8b84a'] } } },
  esp: [
    { n: 'Olha o Passarinho!', d: 'Um clarão que cega, e um passarinho que bica.', k: 'cone', forma: 'clarao', el: 'flash', g: 'atira', c: 20, dn: 92, alc: 340, dur: 12, hits: 2, st: 'atordoa', std: 26 },
    { n: 'Moldura', d: 'Prende o rival dentro de um quadro.', k: 'tiro', forma: 'moldura', el: 'flash', g: 'atira', c: 24, dn: 66, v: 13, r: 32, st: 'gelo', std: 60 },
    { n: 'Negativo', d: 'Quem apanha é a foto. Ele aparece do outro lado.', k: 'contra', el: 'flash', g: 'defende', c: 18, dn: 122, janela: 52, some: 1 }],
  sup: { n: 'Última Foto', d: 'Uma pose para a eternidade. Depois o fogo no papel.', k: 'uGigante', forma: 'fotografia', mov: 'foto', el: 'flash', dn: 335, hits: 6, fundo: { c: ['#2a1f1a', '#c8a878'], m: 'fotos', cor: '#fff6e0' } }
});

// ==================== A FENDA ====================
lutador({
  id: 'ninguem', nome: 'Ninguém', titulo: 'O Guardião da Fenda', mundo: 'fenda', estilo: 'duplas', arma: 'rasgo', corArma: ['#7a2fd0', '#ffffff', '#38e0d0'], arma2: 'rasgo', chefe: 1,
  bio: 'Seis mundos passaram pela Fenda. Alguém precisava ficar segurando a porta.', frase: 'Eu era alguém. Agora sou a porta.',
  st: { vida: 1150, forca: 1.19, vel: 1.06, def: 1.03 }, voz: { t: 84, f: .92, eco: 1, coro: 1 },
  ap: { corpo: 'atletico', escala: 1.14, pele: '#2a1d4a', cor: '#1a1030', topo: 'nenhum', franja: 'nenhuma', tras: 'nenhum', semOrelha: 1, fio: 'juba', cabeloPonta: '#a45aff', olho: 'ponto', mascara: { t: 'vazia', c: ['#f4f2fc', '#a45aff'] },
    roupa: { tronco: 'traje', cor: '#2a1d4a', detalhe: '#17102e', gola: '#f4f2fc', manga: 'longa', corManga: '#2a1d4a', corPunho: '#a45aff', luva: 'luva', corLuva: '#17102e', calca: 'calca', corCalca: '#2a1d4a', listraCalca: '#a45aff', pe: 'botao', corPe: '#17102e', cinto: { t: 'faixa', c: '#f4f2fc' }, saia: { c: '#17102e', l: .8, aberta: 1, barra: '#a45aff' }, capa: { c: '#4a1f8a', forma: 'rasgada', n: 9, passo: 23, estrelas: '#ffffff' }, emblema: { t: 'anel', c: '#ffffff', r: 11 } } },
  esp: [
    { n: 'Rasgo', d: 'Abre um corte no espaço que corre pela arena.', k: 'tiro', forma: 'rasgo', el: 'fenda', g: 'corteDuplo', c: 18, dn: 104, v: 14, r: 40, fura: 2 },
    { n: 'Mãos de Lugar Nenhum', d: 'Mãos enormes saem de fendas em volta do rival.', k: 'chuva', forma: 'maoFenda', el: 'fenda', g: 'ergue', c: 24, dn: 116, q: 4, int: 11, segue: 1 },
    { n: 'Vazio', d: 'Puxa tudo para um ponto e fecha.', k: 'puxao', forma: 'vazio', el: 'fenda', g: 'conjura', c: 24, dn: 108, dur: 46, alc: 520, forca: 8, estoura: 1 }],
  sup: { n: 'Todos os Mundos', d: 'Os seis mundos passam por cima de você, um de cada vez.', k: 'uDominio', forma: 'seisMundos', el: 'fenda', dn: 365, hits: 18, fundo: { c: ['#07030f', '#4a1f8a'], m: 'fenda', cor: '#ffffff' } }
});
