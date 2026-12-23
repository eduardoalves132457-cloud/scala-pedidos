'use strict';
// Lutadores da Ordem do Eclipse e da Fronteira de Basalto.

// As sete espadinhas da Maia, em leque atrás das costas.
function espadasIrmas(c, S, t) {
  const cores = ['#8fb8ff', '#b9d2ff', '#dfeaff', '#ffffff', '#dfeaff', '#b9d2ff', '#8fb8ff'];
  for (let i = 0; i < 7; i++) {
    const a = -2.75 + i * .33, r = 74 + Math.sin(t * .05 + i * .9) * 4, x = S.N[0] - 8 + Math.cos(a) * r, y = S.N[1] + 6 + Math.sin(a) * r;
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.moveTo(-12, -4.5); c.lineTo(18, -3.4); c.lineTo(30, 0); c.lineTo(18, 3.4); c.lineTo(-12, 4.5); c.closePath(); pinta(c, cores[i], '#16204a', 4.4);
    c.fillStyle = 'rgba(40,70,170,.35)'; c.fillRect(-12, 0, 32, 3.6);
    caixa(c, -15, -8, 5, 16, 2); pinta(c, '#ffd36b', '#16204a', 2.6); caixa(c, -25, -2.6, 10, 5.2, 2); pinta(c, '#3a5ac8', '#16204a', 2.6);
    c.restore();
  }
}

// ==================== ORDEM DO ECLIPSE ====================
lutador({
  id: 'alcor', nome: 'Alcor', titulo: 'O Último Eclipse', mundo: 'eclipse', estilo: 'espada', arma: 'anelsol', corArma: ['#2c2946', '#ffd36b'],
  bio: 'Só desembainha a espada por inteiro uma vez a cada cem anos.', frase: 'Fechei os olhos. Você também.',
  st: { vida: 980, forca: 1.06, vel: 1.02, def: .98 }, voz: { t: 122, f: .97 },
  ap: { corpo: 'atletico', escala: 1.04, pele: '#7a4d34', cor: '#f4f1e8', cabeloPonta: '#15121f', topo: 'tras', franja: 'lateral', tras: 'nuca', olho: 'calma', corOlho: '#ffc93a', corSob: '#d8d2c4',
    roupa: { tronco: 'casaco', cor: '#1d1b33', interno: '#f4f1e8', gola: '#ffd36b', detalhe: '#ffd36b', manga: 'longa', corPunho: '#ffd36b', golaAlta: '#2c2946', luva: 'luvaCurta', corLuva: '#f4f1e8', calca: 'calca', corCalca: '#34325a', pe: 'botao', corPe: '#15131f', debrum: '#ffd36b', saia: { c: '#1d1b33', l: .84, aberta: 1, barra: '#ffd36b' }, cinto: { t: 'faixa', c: '#ffd36b' } } },
  esp: [
    { n: 'Anel de Diamante', d: 'Um anel de luz negra que cresce enquanto avança.', k: 'tiro', forma: 'anelSol', el: 'eclipse', g: 'corte', c: 20, dn: 92, v: 9.5, r: 24, cresce: 1.9, fura: 2 },
    { n: 'Primeiro Contato', d: 'Atravessa o rival. O corte só chega depois.', k: 'investida', el: 'eclipse', g: 'estoca', c: 22, dn: 104, dist: 440, v: 26, hits: 1, atravessa: 1, atraso: 22 },
    { n: 'Penumbra', d: 'Uma esfera de sombra que fere e engole projéteis.', k: 'area', forma: 'penumbra', el: 'eclipse', g: 'poder', c: 22, dn: 90, raio: 150, hits: 3, empurra: 9, absorve: 1 }],
  sup: { n: 'Totalidade', d: 'O dia apaga. Um corte só, em silêncio.', k: 'uCorte', el: 'eclipse', dn: 350, hits: 1, fundo: { c: ['#05040c', '#3a2a12'], m: 'eclipse', cor: '#ffd36b' } }
});
lutador({
  id: 'mira', nome: 'Mira', titulo: 'Estrela Variável', mundo: 'eclipse', estilo: 'duplas', arma: 'estrelas', corArma: ['#23223c', '#ffd36b', '#ff5a8a'], arma2: 'estrelas',
  bio: 'Tem dias em que brilha pouco. Hoje não é um deles.', frase: 'Pisquei e você caiu!',
  st: { vida: 910, forca: .97, vel: 1.14, def: .95 }, voz: { t: 290, f: 1.24 },
  ap: { corpo: 'moca', escala: 1.08, pele: '#f7cfae', cor: '#ff8fb4', cabeloPonta: '#ffd36b', topo: 'bagunca', franja: 'pontuda', tras: 'chanel', olho: 'grande', corOlho: '#f0662a', dama: 1, detalhes: ['estrelinha', 'rubor'], corDetalhe: '#ffd36b',
    roupa: { tronco: 'jaqueta', cor: '#fff7ea', interno: '#23223c', gola: '#ff8a3a', manga: 'dobrada', corPunho: '#ff8a3a', luva: 'luvaCurta', corLuva: '#23223c', calca: 'short', corCalca: '#23223c', meia: '#fff7ea', pe: 'bota', corPe: '#ff8a3a', debrum: '#ff8a3a', cinto: { t: 'cinto', c: '#ff5a8a', fivela: '#ffd36b' }, lenco: { c: '#ff8a3a', n: 8 } } },
  esp: [
    { n: 'Pulso', d: 'Uma estrela que cresce e encolhe: dói mais quando está cheia.', k: 'tiro', forma: 'estrelaPulsa', el: 'estrela', g: 'arremessa', c: 18, dn: 88, v: 8.5, r: 26, pulsa: 1, teleg: .018 },
    { n: 'Máximo Brilho', d: 'Brilha com tudo: mais força e mais velocidade.', k: 'aura', el: 'estrela', g: 'poder', c: 28, dur: 280, efeito: { forca: 1.28, vel: 1.18 } },
    { n: 'Dança Binária', d: 'Gira com as duas lâminas em volta de si.', k: 'giro', el: 'estrela', g: 'gira', c: 20, dn: 98, raio: 105, hits: 5, dur: 40, avanca: 5 }],
  sup: { n: 'Nova Recorrente', d: 'Corta de todos os lados e explode. De novo.', k: 'uRajada', el: 'estrela', dn: 325, hits: 13, explode: 1, fundo: { c: ['#2a1a4a', '#ff7a5a'], m: 'estrelas', cor: '#ffe28a' } }
});
lutador({
  id: 'algol', nome: 'Algol', titulo: 'O Olho Que Pisca', mundo: 'eclipse', estilo: 'pesada', arma: 'foice', corArma: ['#4a3558', '#d8cdec', '#ff3a4a'],
  bio: 'Debaixo do capuz há uma noite inteira e um único olho.', frase: 'Eu vi. Eu sempre vejo.',
  st: { vida: 990, forca: 1.08, vel: .92, def: .99 }, voz: { t: 92, f: .88, eco: 1 },
  ap: { corpo: 'esguio', escala: 1.12, pele: '#33204a', cor: '#33204a', topo: 'nenhum', franja: 'nenhuma', tras: 'nenhum', semOrelha: 1, chapeu: { t: 'capuz', c: ['#5a328c'] }, mascara: { t: 'sombria', c: ['#ff3a4a'] },
    roupa: { tronco: 'tunica', cor: '#5a328c', detalhe: '#2b1746', gola: '#e8d9b0', manga: 'larga', corPunho: '#e8d9b0', luva: 'faixa', corLuva: '#e8d9b0', saia: { c: '#5a328c', l: .96, barra: '#e8d9b0', rodada: .16 }, calca: 'saia', pe: 'bota', corPe: '#2b1746', cinto: { t: 'corda', c: '#e8d9b0' }, capa: { c: '#2b1746', forma: 'rasgada', n: 8, passo: 20 }, emblema: { t: 'colar', c: '#e8d9b0', r: 10, u: .12, v: .25 } } },
  esp: [
    { n: 'Ceifa Lenta', d: 'Uma foice de luz enorme e sem pressa.', k: 'tiro', forma: 'ceifa', el: 'maldicao', g: 'corte', c: 20, dn: 104, v: 5.2, r: 52, fura: 3, dura: 170 },
    { n: 'Mau-Olhado', d: 'Um olho se abre sobre o rival e tira os especiais dele.', k: 'armadilha', forma: 'mauOlhado', el: 'maldicao', g: 'conjura', c: 24, dn: 88, onde: 'alvo', raio: 90, espera: 44, dur: 18, st: 'silencio', std: 200 },
    { n: 'Piscar', d: 'Pisca. Já está atrás de você, com a foice baixa.', k: 'teleporte', para: 'costas', el: 'maldicao', g: 'corteSobe', c: 24, dn: 96, hits: 1 }],
  sup: { n: 'Noventa e Três Olhos', d: 'O céu inteiro abre os olhos e olha para uma pessoa só.', k: 'uFeixe', forma: 'olhos', el: 'maldicao', dn: 340, hits: 12, fundo: { c: ['#12061f', '#5a1a3a'], m: 'olhos', cor: '#ff5a5a' } }
});
lutador({
  id: 'vega', nome: 'Vega', titulo: 'Véu de Aurora', mundo: 'eclipse', estilo: 'haste', arma: 'naginata', corArma: ['#e6ecf8', '#a47aff', '#5fe0b4'],
  bio: 'Dança na neve para que a noite tenha cor.', frase: 'Foi bonito. Doeu, mas foi bonito.',
  st: { vida: 960, forca: 1, vel: 1.05, def: 1 }, voz: { t: 228, f: 1.12 },
  ap: { corpo: 'feminino', escala: 1.06, pele: '#f8e4d6', cor: '#35b58a', cabeloPonta: '#a47aff', topo: 'liso', franja: 'dividida', fio: 'longo', fioMais: 2, fioLeve: 1.3, olho: 'dama', corOlho: '#7a5aff', dama: 1, detalhes: ['losango'], corDetalhe: '#5fe0b4',
    roupa: { tronco: 'corset', cor: '#f4f7ff', interno: '#cfe8f2', detalhe: '#a47aff', manga: 'sem', luva: 'luva', corLuva: '#8fe8c8', saia: { c: '#f4f7ff', l: .82, barra: '#5fe0b4', rodada: .22 }, calca: 'saia', pe: 'botao', corPe: '#c3d0ee', cinto: { t: 'faixa', c: '#a47aff' }, ombro: { t: 'placa', c: '#cfdcf6' }, capa: { c: '#8fe8c8', forma: 'rasgada', n: 7, passo: 22, leve: 1.6, barra: '#a47aff' } } },
  esp: [
    { n: 'Cortina Boreal', d: 'Uma cortina de luz caminha devagar, cortando sem parar.', k: 'onda', forma: 'cortina', el: 'aurora', g: 'corte', c: 20, dn: 96, v: 4.6, alt: 210, hits: 5, dura: 130 },
    { n: 'Arco Polar', d: 'Sobe num arco de luz e leva o rival junto.', k: 'sobe', el: 'aurora', g: 'corteSobe', c: 20, dn: 100, hits: 4 },
    { n: 'Dança das Fitas', d: 'Fitas de aurora giram em volta dela.', k: 'orbita', forma: 'fita', el: 'aurora', g: 'giraCorpo', c: 24, dn: 104, q: 3, raio: 120, dur: 170 }],
  sup: { n: 'Águia Boreal', d: 'A aurora abre as asas e mergulha.', k: 'uGigante', forma: 'aguiaAurora', mov: 'cruza', el: 'aurora', dn: 330, hits: 9, fundo: { c: ['#081a3a', '#1f8a7a'], m: 'cortinas', cor: '#b6ffe2' } }
});
lutador({
  id: 'antares', nome: 'Antares', titulo: 'Coração Escarlate', mundo: 'eclipse', estilo: 'pesada', arma: 'montante', corArma: ['#3a2a30', '#4a4360', '#ff9a3a', '#ff5a2a'],
  bio: 'Tem uma estrela velha no peito. Ela está quase, quase explodindo.', frase: 'Ainda não foi hoje. Você teve sorte.',
  st: { vida: 1160, forca: 1.17, vel: .84, def: 1.06 }, voz: { t: 78, f: .83 },
  ap: { corpo: 'gigante', escala: .99, pele: '#cf8358', cor: '#c21f2f', cabeloPonta: '#ff9a3a', topo: 'tras', franja: 'rala', tras: 'armado', fio: 'juba', olho: 'aguda', corOlho: '#ff6a2a', sobrancelha: 5, rostoLargo: 1, barba: { t: 'cheia', c: '#a81a2a' },
    roupa: { tronco: 'nu', cor: '#2c2438', manga: 'sem', luva: 'manopla', corLuva: '#4a4360', calca: 'armadura', corCalca: '#352c46', pe: 'armadura', corPe: '#4a4360', cinto: { t: 'faixa', c: '#c21f2f' }, ombro: { t: 'placa', c: '#4a4360' }, emblema: { t: 'estrela', c: '#ff7a2a', r: 15, u: .3, v: .18 }, capa: { c: '#8a1424', forma: 'rasgada', n: 7, passo: 24 } } },
  esp: [
    { n: 'Erupção', d: 'Crava a espada e colunas de fogo correm pelo chão.', k: 'chao', forma: 'colunaFogo', el: 'rubro', g: 'martela', c: 22, dn: 104, q: 5, passo: 92, int: 5, alt: 170 },
    { n: 'Gigante Vermelha', d: 'O peito acende: bate mais forte e não recua.', k: 'aura', el: 'rubro', g: 'poder', c: 28, dur: 270, efeito: { forca: 1.35, firme: 1 } },
    { n: 'Queda Escarlate', d: 'Salta e cai com o peso de uma estrela.', k: 'mergulho', el: 'rubro', g: 'martela', c: 22, dn: 112, alt: 15, raio: 120 }],
  sup: { n: 'Supernova', d: 'O coração finalmente explode.', k: 'uNova', el: 'rubro', dn: 355, hits: 6, fundo: { c: ['#2a0410', '#ff5a2a'], m: 'fagulhas', cor: '#ffe0a0' } }
});
lutador({
  id: 'izar', nome: 'Izar', titulo: 'Cauda de Cometa', mundo: 'eclipse', estilo: 'espada', arma: 'florete', corArma: ['#2a3f8a', '#dfe9f7', '#9fe8ff'],
  bio: 'Passa uma vez só. Quem piscar espera setenta e seis anos.', frase: 'Rápido demais? Eu fui devagar.',
  st: { vida: 890, forca: .96, vel: 1.2, def: .93 }, voz: { t: 172, f: 1.12 }, postura: { f: [-16, 40] },
  ap: { corpo: 'jovem', escala: 1.08, pele: '#f6e0d4', cor: '#a8dcf6', topo: 'liso', franja: 'lateral', fio: 'rabo', corLaco: '#2a3f8a', cabeloPonta: '#ffffff', olho: 'aguda', corOlho: '#2a8ad8',
    roupa: { tronco: 'jaqueta', cor: '#ffffff', interno: '#dbe7fb', gola: '#2a3f8a', manga: 'longa', corPunho: '#2a3f8a', luva: 'luvaCurta', corLuva: '#2a3f8a', calca: 'justa', corCalca: '#e4ecfb', listraCalca: '#2a3f8a', pe: 'botao', corPe: '#2a3f8a', debrum: '#7fd0f2', cinto: { t: 'faixa', c: '#7fd0f2' }, ombro: { t: 'epaulete', c: '#7fd0f2' }, lenco: { c: '#7fd0f2', n: 8 } } },
  esp: [
    { n: 'Periélio', d: 'Três cometas em sequência.', k: 'tiro', forma: 'cometa', el: 'gelo', g: 'estoca', c: 18, dn: 90, v: 15, r: 18, q: 3, int: 6 },
    { n: 'Cauda de Gelo', d: 'Dispara e deixa um rastro que congela os pés.', k: 'investida', el: 'gelo', g: 'estoca', c: 20, dn: 96, dist: 460, v: 28, hits: 2, atravessa: 1, rastro: 'geloChao', st: 'lento', std: 110 },
    { n: 'Núcleo Gelado', d: 'Uma esfera lenta que congela quem encostar.', k: 'tiro', forma: 'nucleo', el: 'gelo', g: 'conjura', c: 26, dn: 70, v: 4.4, r: 30, dura: 160, st: 'gelo', std: 58 }],
  sup: { n: 'Passagem do Cometa', d: 'Ele voltou antes da hora. Só por você.', k: 'uGigante', forma: 'cometao', mov: 'cruza', el: 'gelo', dn: 325, hits: 8, fundo: { c: ['#06122e', '#2a7ac8'], m: 'neve', cor: '#e8fbff' } }
});
lutador({
  id: 'maia', nome: 'Maia', titulo: 'As Sete Irmãs', mundo: 'eclipse', estilo: 'magia', arma: 'nenhuma',
  bio: 'Não segura nenhuma espada. São elas que a seguram.', frase: 'Elas gostaram de você. Que pena.',
  st: { vida: 880, forca: .95, vel: .98, def: .96 }, voz: { t: 275, f: 1.22 }, postura: { n: [20, 50], f: [36, 44], hy: -106 },
  ap: { corpo: 'moca', escala: 1.0, pele: '#f8e4d8', cor: '#22306e', topo: 'liso', franja: 'reta', tras: 'chanel', fio: 'medio', olho: 'fechada', dama: 1, detalhes: ['losango', 'rubor'], corDetalhe: '#5f8fff', flutuaTras: espadasIrmas,
    roupa: { tronco: 'gi', cor: '#eef3ff', gola: '#3a5ac8', manga: 'larga', corPunho: '#3a5ac8', saia: { c: '#eef3ff', l: .93, barra: '#3a5ac8', rodada: .24 }, calca: 'saia', pe: 'sapato', corPe: '#22306e', cinto: { t: 'faixa', c: '#3a5ac8' } } },
  esp: [
    { n: 'Irmãs, Avante', d: 'Três irmãs voam na direção do adversário.', k: 'tiro', forma: 'irma', el: 'luzAzul', g: 'conjura', c: 18, dn: 90, v: 16, r: 14, q: 3, int: 7, esp: 40, teleg: .03 },
    { n: 'Roda das Irmãs', d: 'As espadas giram em volta dela e cortam quem chega.', k: 'orbita', forma: 'irma', el: 'luzAzul', g: 'conjura', c: 24, dn: 108, q: 5, raio: 105, dur: 210 },
    { n: 'Chuva de Irmãs', d: 'Cinco lâminas caem do céu, uma a uma.', k: 'chuva', forma: 'irmaCai', el: 'luzAzul', g: 'ergue', c: 22, dn: 100, q: 5, int: 8, segue: 1 }],
  sup: { n: 'Sete Vozes', d: 'As sete cantam juntas. Cada nota é um corte.', k: 'uChuva', forma: 'irmaCai', el: 'luzAzul', dn: 330, q: 28, segue: 1, final: 1, fundo: { c: ['#0c1440', '#4f7ae8'], m: 'estrelas', cor: '#dfeaff' } }
});
lutador({
  id: 'hadar', nome: 'Hadar', titulo: 'Muralha de Meteoros', mundo: 'eclipse', estilo: 'pesada', arma: 'martelo', corArma: ['#5a4a3a', '#7a8096', '#e8b84a'], arma2: 'escudo', corArma2: ['#7a8096', '#e8b84a', '#4a4f64'],
  bio: 'Um dia choveu pedra. Todo mundo correu. Hadar vestiu.', frase: 'Pode bater. Eu espero.',
  st: { vida: 1200, forca: 1.1, vel: .78, def: 1.16 }, voz: { t: 96, f: .88 }, postura: { n: [-22, 50], a: 150, f: [40, 34], a2: 0, d: 0 },
  ap: { corpo: 'forte', escala: 1.07, pele: '#8a5a3c', cor: '#2a2226', topo: 'raspado', franja: 'nenhuma', tras: 'nenhum', olho: 'aguda', corOlho: '#e8b84a', chapeu: { t: 'elmo', c: ['#7a8096', '#e8b84a', '#ffd98a'] },
    roupa: { tronco: 'armadura', cor: '#7a8096', detalhe: '#e8b84a', manga: 'armadura', corManga: '#6a7088', luva: 'manopla', corLuva: '#5a6078', calca: 'armadura', corCalca: '#5a6078', pe: 'armadura', corPe: '#6a7088', cinto: { t: 'cinto', c: '#e8b84a' }, ombro: { t: 'placa', c: '#8a90a8' }, capa: { c: '#3a4f9a', n: 6, passo: 24, barra: '#e8b84a' } } },
  esp: [
    { n: 'Meteoro de Bolso', d: 'Uma pedra do espaço, arremessada sem cerimônia.', k: 'tiro', forma: 'meteoro', el: 'meteoro', g: 'arremessa', c: 18, dn: 100, v: 10, vy: -9, arco: .46, r: 26, explode: 90 },
    { n: 'Avançar Muralha', d: 'Corre com o escudo na frente, sem parar para nada.', k: 'investida', forma: 'escudao', el: 'meteoro', g: 'investe', c: 20, dn: 96, dist: 420, v: 13, hits: 3, arm: 1, reflete: 1 },
    { n: 'Cratera', d: 'Uma martelada que levanta o chão em volta.', k: 'area', forma: 'cratera', el: 'meteoro', g: 'martela', c: 22, dn: 110, raio: 175, empurra: 12, lanca: 10 }],
  sup: { n: 'Chuva de Granito', d: 'O céu devolve todas as pedras de uma vez.', k: 'uChuva', forma: 'meteoroCai', el: 'meteoro', dn: 345, q: 20, explode: 90, fundo: { c: ['#1a1c3a', '#a8703a'], m: 'riscosFogo', cor: '#ffd98a' } }
});
lutador({
  id: 'zaniah', nome: 'Zaniah', titulo: 'O Planetário', mundo: 'eclipse', estilo: 'magia', arma: 'armilar', corArma: ['#ffd36b', '#4fb0ff', '#ff7a4d'],
  bio: 'Decorou a órbita de tudo. Inclusive a sua.', frase: 'A gravidade nunca perdeu uma luta.',
  st: { vida: 970, forca: 1.02, vel: .95, def: 1 }, voz: { t: 134, f: 1 }, postura: { n: [52, 52], f: [30, 44] },
  ap: { corpo: 'atletico', pele: '#9a6636', cor: '#f8f4ea', topo: 'cachos', franja: 'curta', tras: 'nuca', olho: 'calma', corOlho: '#ffd36b', detalhes: ['dourados', 'brincos'], corDetalhe: '#ffd36b', barba: { t: 'cavanhaque', c: '#f8f4ea' },
    roupa: { tronco: 'tunica', cor: '#26357a', detalhe: '#17204e', gola: '#ffd36b', manga: 'curta', corPunho: '#ffd36b', luva: 'bracelete', corLuva: '#ffd36b', calca: 'bufante', corCalca: '#f3efe4', pe: 'sandalia', corPe: '#a8702c', cinto: { t: 'faixa', c: '#ffd36b' }, capa: { c: '#17204e', forma: 'asa', n: 7, passo: 21, estrelas: '#ffe9a8' }, costas: { t: 'aneis', c: ['#ffd36b'] } } },
  esp: [
    { n: 'Órbita Baixa', d: 'Lança um planeta que dá a volta e retorna.', k: 'tiro', forma: 'planeta', el: 'gravidade', g: 'arremessa', c: 20, dn: 94, v: 13, r: 30, volta: 32, fura: 3 },
    { n: 'Maré Gravitacional', d: 'Tira o peso do rival e devolve tudo de uma vez.', k: 'armadilha', forma: 'mare', el: 'gravidade', g: 'ergue', c: 24, dn: 104, onde: 'alvo', raio: 90, dur: 50, hits: 2, lanca: 11, esmaga: 1 },
    { n: 'Alinhamento', d: 'Seis planetas em fila, um raio só.', k: 'feixe', forma: 'alinhamento', el: 'gravidade', g: 'conjura', c: 24, dn: 108, w: 46, dur: 30, hits: 5, alc: 900 }],
  sup: { n: 'Grande Conjunção', d: 'Dois planetas inteiros se encontram onde você está.', k: 'uGigante', forma: 'planetas', mov: 'fecha', el: 'gravidade', dn: 350, hits: 4, fundo: { c: ['#0a0f2e', '#7a4aa8'], m: 'orbitas', cor: '#ffe9a8' } }
});
lutador({
  id: 'kochab', nome: 'Kochab', titulo: 'O Coveiro das Estrelas', mundo: 'eclipse', estilo: 'haste', arma: 'pa', corArma: ['#7a5a3a', '#8e9ab4', '#9fe8c8'],
  bio: 'Toda estrela que apaga ganha uma cova, uma vela e uma piada ruim.', frase: 'Cavei com carinho.',
  st: { vida: 1020, forca: 1.03, vel: .9, def: 1.03 }, voz: { t: 100, f: .92, velho: 1 },
  ap: { corpo: 'esguio', escala: 1.14, pele: '#d3b39a', cor: '#8d8a92', topo: 'liso', franja: 'rala', tras: 'nuca', olho: 'calma', corOlho: '#58c8a0', sobrancelha: 4.4, detalhes: ['rugas'], barba: { t: 'cheia', c: '#a4a0a8' }, chapeu: { t: 'vela', c: ['#5a4634', '#2f6a5a'] },
    roupa: { tronco: 'casaco', cor: '#6a5240', interno: '#ded2bc', gola: '#3a2c22', detalhe: '#9fe8c8', manga: 'longa', corPunho: '#3a2c22', luva: 'luvaCurta', corLuva: '#4a3c30', calca: 'calca', corCalca: '#4a4454', pe: 'bota', corPe: '#33271f', saia: { c: '#6a5240', l: .86, aberta: 1, barra: '#3a2c22' }, cinto: { t: 'corda', c: '#cbb892' }, lenco: { c: '#2f6a5a', n: 6 } } },
  esp: [
    { n: 'Pá de Cal', d: 'Uma pazada de terra que cega e atrasa.', k: 'cone', forma: 'terra', el: 'alma', g: 'corteSobe', c: 16, dn: 82, alc: 210, dur: 16, hits: 2, st: 'lento', std: 130 },
    { n: 'Cova Rasa', d: 'Mãos saem do chão e seguram os pés do rival.', k: 'armadilha', forma: 'maosCova', el: 'alma', g: 'chao', c: 24, dn: 86, onde: 'alvo', raio: 84, dur: 80, st: 'preso', std: 62 },
    { n: 'Vizinho Inquieto', d: 'Um morador do cemitério sai para dar uma volta.', k: 'invoca', forma: 'fantasma', acao: 'corre', el: 'alma', g: 'chao', c: 20, dn: 96, v: 7, dur: 110 }],
  sup: { n: 'Descanse Entre os Astros', d: 'Uma lápide do tamanho de um prédio cai do céu.', k: 'uGigante', forma: 'lapide', mov: 'cai', el: 'alma', dn: 345, hits: 4, fundo: { c: ['#0c1a1e', '#3a6a5a'], m: 'velas', cor: '#bfffe0' } }
});

// ==================== FRONTEIRA DE BASALTO ====================
lutador({
  id: 'brisa', nome: 'Brisa', titulo: 'A Arpoadora', mundo: 'basalto', estilo: 'haste', arma: 'lancaVapor', corArma: ['#7a4a2c', '#d8742c', '#7fd0e0'],
  bio: 'Já escalou onze montanhas. Todas tentaram derrubá-la.', frase: 'Quanto maior, mais degrau.',
  st: { vida: 990, forca: 1.03, vel: 1.05, def: .99 }, voz: { t: 220, f: 1.08 },
  ap: { corpo: 'feminino', escala: 1.03, pele: '#f2c49e', cor: '#b04a20', topo: 'bagunca', franja: 'lateral', fio: 'tranca', corLaco: '#3aa0c8', olho: 'aguda', corOlho: '#3aa0c8', dama: 1, detalhes: ['sardas'], enfeites: [{ t: 'oculosTesta', c: ['#4a3226', '#7fd0e0'] }],
    roupa: { tronco: 'jaqueta', cor: '#9a6238', interno: '#f4e8d0', gola: '#f4ecd8', manga: 'longa', corPunho: '#f4ecd8', luva: 'luva', corLuva: '#4a3226', calca: 'calca', corCalca: '#4a5a70', joelheira: '#9a6238', pe: 'botao', corPe: '#4a3226', cinto: { t: 'cinto', c: '#4a3226', bolsas: 1 }, costas: { t: 'tanque', c: ['#d8742c', '#e8c25a'] }, lenco: { c: '#3aa0c8', n: 9 } } },
  esp: [
    { n: 'Arpão a Vapor', d: 'Crava no alvo. Um segundo depois, explode.', k: 'tiro', forma: 'arpaoVapor', el: 'vapor', g: 'arremessa', c: 20, dn: 100, v: 18, r: 16, gruda: 38, explode: 80 },
    { n: 'Pressão Máxima', d: 'Solta a caldeira nas costas e investe com a lança.', k: 'investida', el: 'vapor', g: 'estoca', c: 20, dn: 98, dist: 480, v: 23, hits: 3 },
    { n: 'Válvula Aberta', d: 'Libera o vapor de uma vez e empurra todo mundo.', k: 'area', forma: 'vaporada', el: 'vapor', g: 'poder', c: 18, dn: 84, raio: 150, hits: 3, empurra: 14 }],
  sup: { n: 'Derrubar Montanha', d: 'Sobe pela montanha cortando e termina no topo.', k: 'uRajada', el: 'vapor', dn: 330, hits: 12, explode: 1, fundo: { c: ['#7a3a1a', '#9fd8e8'], m: 'montanhas', cor: '#ffffff' } }
});
lutador({
  id: 'gorran', nome: 'Gorran', titulo: 'Martelo-Pilão', mundo: 'basalto', estilo: 'pesada', arma: 'pilao', corArma: ['#7a4a2c', '#6b7486', '#f0b02a'],
  bio: 'Construiu metade da fronteira. Derrubou a outra metade.', frase: 'Obra entregue.',
  st: { vida: 1210, forca: 1.18, vel: .77, def: 1.1 }, voz: { t: 76, f: .8 },
  ap: { corpo: 'gigante', escala: 1.02, pele: '#8f5e40', cor: '#1f1815', topo: 'raspado', franja: 'nenhuma', tras: 'nenhum', olho: 'miuda', corOlho: '#5a7a3a', sobrancelha: 5.4, rostoLargo: 1, barba: { t: 'cheia', c: '#1f1815' }, chapeu: { t: 'capacete', c: ['#f0b02a', '#ffffff'] },
    roupa: { tronco: 'avental', cor: '#d8c8a4', detalhe: '#8a4a26', manga: 'sem', luva: 'luva', corLuva: '#e08a2a', calca: 'calca', corCalca: '#4a5160', pe: 'bota', corPe: '#3a2a20', cinto: { t: 'cinto', c: '#3a2a20', bolsas: 1 } } },
  esp: [
    { n: 'Bate-Estaca', d: 'Três pancadas no mesmo lugar, cada uma mais funda.', k: 'rajada', el: 'rocha', g: 'martela', c: 22, dn: 118, hits: 3, alc: 150, int: 13 },
    { n: 'Racha-Chão', d: 'O pilão abre uma rachadura que corre pela arena.', k: 'chao', forma: 'rachaPedra', el: 'rocha', g: 'martela', c: 20, dn: 98, q: 7, passo: 80, int: 3, alt: 80 },
    { n: 'Arremesso de Entulho', d: 'Pega o que sobrou da obra e joga.', k: 'tiro', forma: 'entulho', el: 'rocha', g: 'arremessa', c: 18, dn: 96, v: 9.5, vy: -10, arco: .5, r: 30, q: 2, int: 12 }],
  sup: { n: 'Obra Completa', d: 'Um martelo do tamanho de uma torre desce sobre a arena.', k: 'uGigante', forma: 'pilaoGigante', mov: 'cai', el: 'rocha', dn: 355, hits: 3, fundo: { c: ['#3a2416', '#d88a3a'], m: 'engrenagens', cor: '#ffe0a0' } }
});
lutador({
  id: 'ilka', nome: 'Ilka', titulo: 'Asa-Delta', mundo: 'basalto', estilo: 'chute', arma: 'nenhuma',
  bio: 'Reprovou três vezes na escola de voo. Voa melhor que o professor.', frase: 'Olha pra cima! Não, mais pra cima!',
  st: { vida: 890, forca: .94, vel: 1.16, def: .94 }, voz: { t: 285, f: 1.22 },
  ap: { corpo: 'moca', escala: 1.08, pele: '#f7cda4', cor: '#f0b43a', topo: 'bagunca', franja: 'curta', tras: 'curto', fio: 'marias', corLaco: '#e0482a', olho: 'grande', corOlho: '#3a9a5a', dama: 1, detalhes: ['sardas', 'rubor'], chapeu: { t: 'piloto', c: ['#9a4a22', '#7fd0e0'] },
    roupa: { tronco: 'jaqueta', cor: '#f29a2a', interno: '#fff6e0', gola: '#fff6e0', manga: 'longa', corPunho: '#9a4a22', luva: 'luvaCurta', corLuva: '#9a4a22', calca: 'calca', corCalca: '#f29a2a', listraCalca: '#fff6e0', joelheira: '#9a4a22', pe: 'botao', corPe: '#7a3a1c', cinto: { t: 'cinto', c: '#7a3a1c', bolsas: 1 }, costas: { t: 'asaDelta', c: ['#f4ecd6', '#e0482a'] }, lenco: { c: '#3aa0c8', n: 8 } } },
  esp: [
    { n: 'Bomba Planada', d: 'Uma bomba de papel plana e explode.', k: 'tiro', forma: 'bombaPlana', el: 'bomba', g: 'arremessa', c: 18, dn: 88, v: 10, vy: -3, arco: .13, r: 18, explode: 85 },
    { n: 'Corrente Térmica', d: 'Decola, passa por cima do rival e solta três bombas.', k: 'voo', forma: 'bombinha', el: 'bomba', g: 'mergulha', c: 26, dn: 110, q: 3, alt: 260 },
    { n: 'Rasante', d: 'Desce planando e atropela com os dois pés.', k: 'mergulho', el: 'bomba', g: 'chuteVoa', c: 18, dn: 94, alt: 13, raio: 70, longe: 1 }],
  sup: { n: 'Esquadrilha', d: 'As amigas dela também trouxeram bombas.', k: 'uChuva', forma: 'bombaCai', el: 'bomba', dn: 330, q: 24, explode: 75, esquadra: 1, fundo: { c: ['#3a8ac0', '#ffe2a8'], m: 'nuvens', cor: '#ffffff' } }
});
lutador({
  id: 'tobias', nome: 'Tobias Fole', titulo: 'O Fornalheiro', mundo: 'basalto', estilo: 'arma', arma: 'lancachamas', corArma: ['#b8481e', '#8e9ab4', '#e8c25a'],
  bio: 'Respira pela máscara. O fogo respira por ele.', frase: 'Tá quente aí ou sou eu?',
  st: { vida: 1040, forca: 1.05, vel: .92, def: 1.02 }, voz: { t: 110, f: .9 },
  ap: { corpo: 'forte', escala: .98, pele: '#d0946a', cor: '#4a2f22', topo: 'bagunca', franja: 'rala', tras: 'curto', olho: 'miuda', corOlho: '#c8682a', mascara: { t: 'gas', c: ['#9a7a50', '#ffb03a'] },
    roupa: { tronco: 'avental', cor: '#5a4a44', detalhe: '#b8481e', manga: 'dobrada', luva: 'luva', corLuva: '#3a2c28', calca: 'calca', corCalca: '#4a4440', pe: 'bota', corPe: '#2c2220', cinto: { t: 'cinto', c: '#2c2220', fivela: '#e8c25a', bolsas: 1 }, costas: { t: 'fole', c: ['#9a4a26', '#5a3a2a'] } } },
  esp: [
    { n: 'Língua de Fogo', d: 'Um jato longo de chamas. Não fique na frente.', k: 'cone', el: 'fornalha', g: 'atira', c: 24, dn: 112, alc: 320, dur: 48, hits: 7, st: 'queima', std: 90 },
    { n: 'Óleo no Chão', d: 'Derrama óleo. Escorrega e, se pegar fogo, pega mesmo.', k: 'armadilha', forma: 'oleo', el: 'fornalha', g: 'chao', c: 20, dn: 92, onde: 'frente', dist: 260, raio: 130, dur: 260, st: 'lento', std: 60, acende: 1 },
    { n: 'Fole Invertido', d: 'Sobe no próprio jato e cai em chamas.', k: 'mergulho', el: 'fornalha', g: 'mergulha', c: 20, dn: 98, alt: 15, raio: 95 }],
  sup: { n: 'Alto-Forno', d: 'O chão vira metal derretido.', k: 'uChao', forma: 'lava', el: 'fornalha', dn: 340, q: 22, alt: 300, fundo: { c: ['#2a0c06', '#ff7a1e'], m: 'fagulhas', cor: '#ffe08a' } }
});
lutador({
  id: 'agata', nome: 'Ágata', titulo: 'Punho de Montanha', mundo: 'basalto', estilo: 'punho', arma: 'nenhuma',
  bio: 'Deu um soco na montanha. A montanha ficou com ela.', frase: 'Rocha não pede licença.',
  st: { vida: 1130, forca: 1.14, vel: .93, def: 1.08 }, voz: { t: 168, f: .96 },
  ap: { corpo: 'fortona', escala: 1.04, pele: '#6a4430', cor: '#2c1c18', cabeloPonta: '#ff9a4a', topo: 'tras', franja: 'nenhuma', tras: 'nenhum', fio: 'dreads', olho: 'aguda', corOlho: '#ff9a3a', dama: 1, detalhes: ['brincos', 'cicatriz'], corDetalhe: '#ff9a4a', bracoEspecial: { t: 'pedra', c: ['#8a8494', '#ff9a4a'], lado: 'N' },
    roupa: { tronco: 'regata', cor: '#d8742c', manga: 'sem', luva: 'faixa', corLuva: '#efe2c8', calca: 'larga', corCalca: '#46556a', barra: '#efe2c8', pe: 'bota', corPe: '#3a2a20', cinto: { t: 'cinto', c: '#3a2a20', fivela: '#ff9a4a' } } },
  esp: [
    { n: 'Soco de Basalto', d: 'O punho de pedra cresce e acerta de longe.', k: 'feixe', forma: 'punhoPedra', el: 'pedra', g: 'socoForte', c: 20, dn: 104, w: 70, dur: 9, hits: 1, alc: 360, empurra: 16 },
    { n: 'Estátua', d: 'Vira pedra. Quando racha, estilhaça em volta.', k: 'contra', el: 'pedra', g: 'defende', c: 20, dn: 128, janela: 60, estilhaca: 1 },
    { n: 'Pedra Que Rola', d: 'Enrola o corpo e desce como avalanche.', k: 'investida', forma: 'pedraRola', el: 'pedra', g: 'rola', c: 22, dn: 100, dist: 520, v: 15, hits: 3, arm: 1 }],
  sup: { n: 'A Montanha Acorda', d: 'O chão se levanta em forma de punho.', k: 'uGigante', forma: 'punhoMontanha', mov: 'sobe', el: 'pedra', dn: 350, hits: 4, fundo: { c: ['#2a2028', '#c8783a'], m: 'montanhas', cor: '#ffd0a0' } }
});
lutador({
  id: 'corvin', nome: 'Corvin', titulo: 'Olho de Luneta', mundo: 'basalto', estilo: 'arma', arma: 'fuzil', corArma: ['#6a4026', '#59617a', '#e0b04a'],
  bio: 'Fala pouco. Cada palavra dele custa uma bala.', frase: 'Uma.',
  st: { vida: 900, forca: 1.08, vel: .96, def: .95 }, voz: { t: 126, f: .95 },
  ap: { corpo: 'esguio', escala: 1.09, pele: '#e6c4a4', cor: '#3a3648', topo: 'liso', franja: 'caida', tras: 'nuca', olho: 'aguda', corOlho: '#c8382a', barba: { t: 'sombra', c: '#5a4a4a' }, chapeu: { t: 'largo', c: ['#3f3a4c', '#b8481e'] }, enfeites: [{ t: 'pluma', c: ['#7a708c'] }],
    roupa: { tronco: 'casaco', cor: '#4a4a5a', interno: '#d8c8a8', gola: '#b8481e', detalhe: '#e0b04a', manga: 'longa', corPunho: '#2f2d3a', luva: 'luvaCurta', corLuva: '#2f2d3a', calca: 'calca', corCalca: '#6a5a48', pe: 'botao', corPe: '#33291f', saia: { c: '#4a4a5a', l: .9, aberta: 1, barra: '#2f2d3a' }, cinto: { t: 'cinto', c: '#33291f', fivela: '#e0b04a', bolsas: 1 }, lenco: { c: '#b8481e', n: 7 } } },
  esp: [
    { n: 'Tiro de Precisão', d: 'Demora para mirar. Não demora para chegar.', k: 'feixe', forma: 'balaFeixe', el: 'bala', g: 'atira', c: 20, dn: 104, w: 14, dur: 7, hits: 1, alc: 1600, mira: 14, empurra: 12 },
    { n: 'Armadilha de Urso', d: 'Deixa no chão e espera alguém pisar.', k: 'armadilha', forma: 'urso', el: 'bala', g: 'chao', c: 20, dn: 84, onde: 'frente', dist: 150, raio: 46, dur: 420, st: 'preso', std: 70, umaVez: 1 },
    { n: 'Coronhada e Rola', d: 'Bate com a coronha, rola para trás e atira.', k: 'recuo', el: 'bala', g: 'atira', c: 18, dn: 92, forma: 'bala', v: 22, r: 14, bate: 1 }],
  sup: { n: 'Um Tiro, Um Gigante', d: 'A luneta fecha. O silêncio também.', k: 'uFeixe', forma: 'luneta', el: 'bala', dn: 355, hits: 1, fundo: { c: ['#14121a', '#8a4a2a'], m: 'riscosVento', cor: '#ffe0a0' } }
});
lutador({
  id: 'dunia', nome: 'Dunia', titulo: 'Berrante da Avalanche', mundo: 'basalto', estilo: 'magia', arma: 'berrante', corArma: ['#e6c890', '#c9822e', '#3a7a9a'],
  bio: 'Chama as montanhas pelo nome. Algumas vêm.', frase: 'Volta pro curral, menino.',
  st: { vida: 1060, forca: 1, vel: .9, def: 1.05 }, voz: { t: 165, f: .98 }, postura: { n: [26, 34], a: -10, f: [16, 50] },
  ap: { corpo: 'fortona', escala: 1, pele: '#c08258', cor: '#a29aa8', topo: 'liso', franja: 'dividida', tras: 'curto', fio: 'trancas', corLaco: '#c2452f', olho: 'calma', corOlho: '#3a6a8a', dama: 1, detalhes: ['rugas', 'brincos', 'rubor'], corDetalhe: '#e0b04a',
    roupa: { tronco: 'poncho', cor: '#efe4d0', listras: ['#c2452f', '#3a7a9a', '#e0a53a'], golaPelo: '#fbf6ec', manga: 'longa', corManga: '#7a4a36', luva: 'luva', corLuva: '#5a3a2a', calca: 'calca', corCalca: '#6a4a3a', pe: 'bota', corPe: '#8a5a40' } },
  esp: [
    { n: 'Toque de Recolher', d: 'Um sopro gelado de berrante que empurra e atrasa.', k: 'cone', forma: 'sopraNeve', el: 'neve', g: 'sopra', c: 18, dn: 90, alc: 300, dur: 30, hits: 4, empurra: 5, st: 'lento', std: 90 },
    { n: 'Deslizamento', d: 'Pedras cobertas de neve descem rolando.', k: 'tiro', forma: 'pedraNeve', el: 'neve', g: 'ergue', c: 20, dn: 96, v: 8, vy: -4, arco: .5, r: 28, q: 3, int: 11, quica: 5, dura: 150 },
    { n: 'Estouro da Boiada', d: 'Três touros de pedra passam sem olhar para os lados.', k: 'invoca', forma: 'touro', acao: 'corre', el: 'neve', g: 'sopra', c: 26, dn: 112, v: 11, dur: 110, q: 3, int: 14 }],
  sup: { n: 'Avalanche!', d: 'Ela toca. A montanha responde.', k: 'uGigante', forma: 'avalanche', mov: 'cruza', el: 'neve', dn: 340, hits: 10, fundo: { c: ['#4a7a9a', '#eef6fb'], m: 'neve', cor: '#ffffff' } }
});
lutador({
  id: 'yago', nome: 'Yago', titulo: 'Carneiro de Ferro', mundo: 'basalto', estilo: 'punho', arma: 'chaveInglesa', corArma: ['#8e9ab4', '#d8432c'],
  bio: 'Aprendeu a lutar com um carneiro mecânico. O carneiro ganhava.', frase: 'Tá na garantia!',
  st: { vida: 960, forca: 1.02, vel: 1.08, def: .98 }, voz: { t: 205, f: 1.14 },
  ap: { corpo: 'jovem', escala: 1.08, pele: '#e0a274', cor: '#6a3822', topo: 'bagunca', franja: 'pontuda', tras: 'curto', olho: 'grande', corOlho: '#4a9a4a', detalhes: ['cicatrizNariz'], enfeites: [{ t: 'oculosTesta', c: ['#8e9ab4', '#ffd23a'] }],
    roupa: { tronco: 'avental', cor: '#f6ecd4', detalhe: '#3a72a8', manga: 'curta', corPunho: '#d8432c', luva: 'luva', corLuva: '#8a5a34', calca: 'calca', corCalca: '#3a72a8', barra: '#e8d8b0', pe: 'bota', corPe: '#7a4a30', cinto: { t: 'cinto', c: '#7a4a30', bolsas: 1 }, costas: { t: 'chave', c: ['#e8b84a'] } } },
  esp: [
    { n: 'Marrada', d: 'Um carneiro de ferro aparece na frente dele e leva tudo.', k: 'investida', forma: 'carneiro', el: 'engrenagem', g: 'investe', c: 20, dn: 100, dist: 420, v: 20, hits: 2 },
    { n: 'Molas nos Pés', d: 'Pula altíssimo e cai com as duas botas.', k: 'mergulho', el: 'engrenagem', g: 'chuteVoa', c: 18, dn: 94, alt: 17, raio: 85 },
    { n: 'Rebanho de Lata', d: 'Três carneirinhos de corda. Eles explodem.', k: 'invoca', forma: 'ovelha', acao: 'corre', el: 'engrenagem', g: 'chao', c: 24, dn: 104, v: 5.6, dur: 130, q: 3, int: 16, explode: 70 }],
  sup: { n: 'Aríete', d: 'O carneiro grande acordou. E está com pressa.', k: 'uGigante', forma: 'ariete', mov: 'cruza', el: 'engrenagem', dn: 335, hits: 7, fundo: { c: ['#3a2a1e', '#e0a53a'], m: 'engrenagens', cor: '#fff0c0' } }
});
lutador({
  id: 'serrana', nome: 'Serrana', titulo: 'Disco de Corte', mundo: 'basalto', estilo: 'duplas', arma: 'serras', corArma: ['#3a3a48', '#d8432c', '#ffd23a'], arma2: 'serras',
  bio: 'Cortou a fila, cortou a energia e cortou relações com o prefeito.', frase: 'Era pra cortar em dois ou em quatro?',
  st: { vida: 930, forca: 1.05, vel: 1.08, def: .96 }, voz: { t: 240, f: 1.05 },
  ap: { corpo: 'feminino', escala: 1.03, pele: '#edbb94', cor: '#ffd23a', cabeloPonta: '#ff6a2a', topo: 'moicano', franja: 'nenhuma', tras: 'nenhum', olho: 'felina', corOlho: '#e0482a', dama: 1, detalhes: ['brincos', 'riscos', 'batom'], corDetalhe: '#d8432c',
    roupa: { tronco: 'colete', cor: '#a8381e', interno: '#2a2b36', detalhe: '#ffd23a', manga: 'sem', luva: 'luva', corLuva: '#3a3a48', calca: 'justa', corCalca: '#3a3a48', listraCalca: '#d8432c', joelheira: '#8e9ab4', pe: 'botao', corPe: '#2a2b36', cinto: { t: 'cinto', c: '#8e9ab4', fivela: '#ffd23a', bolsas: 1 }, ombro: { t: 'engrenagem', c: '#8e9ab4' } } },
  esp: [
    { n: 'Disco Solto', d: 'Uma serra corre pelo chão e volta.', k: 'tiro', forma: 'serra', el: 'faisca', g: 'chao', c: 18, dn: 92, v: 14, r: 26, chao: 1, volta: 34, fura: 4 },
    { n: 'Corte em Cruz', d: 'Avança com as duas serras cruzadas.', k: 'investida', el: 'faisca', g: 'corteDuplo', c: 20, dn: 100, dist: 340, v: 20, hits: 4 },
    { n: 'Roda Viva', d: 'Sobe em cima da serra e pilota.', k: 'investida', forma: 'rodaViva', el: 'faisca', g: 'rola', c: 24, dn: 108, dist: 640, v: 14, hits: 6, atravessa: 1 }],
  sup: { n: 'Serraria', d: 'Duas serras gigantes. Você está no meio.', k: 'uGigante', forma: 'serraGigante', mov: 'fecha', el: 'faisca', dn: 340, hits: 12, fundo: { c: ['#2a1a14', '#d8562a'], m: 'fagulhas', cor: '#ffe28a' } }
});
lutador({
  id: 'varga', nome: 'General Varga', titulo: 'A Fortaleza', mundo: 'basalto', estilo: 'punho', arma: 'nenhuma',
  bio: 'Vendeu a armadura três vezes. Nunca entregou.', frase: 'Formação! Descansar. Você, não.',
  st: { vida: 1170, forca: 1.13, vel: .8, def: 1.14 }, voz: { t: 86, f: .86 },
  ap: { corpo: 'gigante', escala: .98, pele: '#dcab88', cor: '#6a6f7a', topo: 'raspado', franja: 'nenhuma', tras: 'nuca', olho: 'aguda', corOlho: '#3a5a7a', sobrancelha: 4.6, rostoLargo: 1, detalhes: ['cicatriz'], barba: { t: 'bigode', c: '#6a6f7a' }, chapeu: { t: 'capacete', c: ['#66784e', '#f0b02a'] }, bracoEspecial: { t: 'exo', c: ['#7a869c', '#f0b02a'], lado: 'N' },
    roupa: { tronco: 'armadura', cor: '#66784e', detalhe: '#f0b02a', manga: 'armadura', corManga: '#7a869c', luva: 'manopla', corLuva: '#7a869c', calca: 'armadura', corCalca: '#59617a', pe: 'armadura', corPe: '#4a5168', cinto: { t: 'cinto', c: '#3a2f2a', fivela: '#f0b02a', bolsas: 1 }, ombro: { t: 'placa', c: '#7a869c', dois: 1 }, emblema: { t: 'estrela', c: '#f0b02a', r: 9, u: .26, v: .62 } } },
  esp: [
    { n: 'Morteiro', d: 'Três granadas por cima da trincheira.', k: 'tiro', forma: 'granada', el: 'aco', g: 'ergue', c: 20, dn: 98, v: 7, vy: -14, arco: .5, r: 16, q: 3, int: 9, abre: 2.6, explode: 85 },
    { n: 'Punho Hidráulico', d: 'O punho sai voando no jato e volta.', k: 'tiro', forma: 'punhoFoguete', el: 'aco', g: 'socoForte', c: 20, dn: 102, v: 17, r: 30, volta: 24, fura: 2 },
    { n: 'Formação Tartaruga', d: 'Fecha a armadura: devolve pancada e projétil.', k: 'contra', el: 'aco', g: 'defende', c: 18, dn: 122, janela: 58, reflete: 1 }],
  sup: { n: 'Ordem de Fogo', d: 'Uma palavra dele e a artilharia inteira responde.', k: 'uChuva', forma: 'obus', el: 'aco', dn: 345, q: 22, explode: 90, final: 1, fundo: { c: ['#1f2618', '#c8783a'], m: 'fumaca', cor: '#ffe0a0' } }
});
