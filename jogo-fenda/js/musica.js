'use strict';
// Músicas do jogo: escritas em notas aqui e tocadas pelos instrumentos sintetizados. Uma por mundo, mais menu e vinhetas.
//
// Escrita: 'n' notas  -> 'D5_4 ._2 F5_2 | ...'  (nota_passos; ponto é pausa; | fecha o compasso)
//          'b' batida -> 'X..x..o.' por passo (X forte, x médio, o fraco); depois de '/' vem a virada do último compasso
//          'g' graus do acorde -> '1..5..8.' (1 baixo, 3, 5, 7, 8 oitava, 0 terça de cima, 6 quinta de baixo; - segura)
//          'c' acorde inteiro no ritmo -> 'x--x--x-'

const _SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, _TIPOS_AC = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], o: [0, 3, 6], p: [0, 7], sus: [0, 5, 7], 9: [0, 4, 7, 10, 14] };
function lePasso(nota) { const m = /^([A-G])([#b]?)(-?\d)$/.exec(nota); if (!m) throw Error('nota ' + nota); return _SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); }
function leAcorde(nome) { const m = /^([A-G])([#b]?)(.*)$/.exec(nome); if (!m || !_TIPOS_AC[m[3]]) throw Error('acorde ' + nome); return { r: (_SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12, iv: _TIPOS_AC[m[3]], nome }; }
const _hz = m => 440 * Math.pow(2, (m - 69) / 12);

const MUSICAS = {
  // ===== MENU: batucada, metais e guitarra, com o tema do torneio =====
  menu: { bpm: 118, comp: 16, ginga: .1, ordem: ['I', 'A', 'B', 'A2'], esc: 'D E F G A Bb C',
    sons: { su: ['b', 'bumbao', .62], sr: ['b', 'zabumba', .4, .15], cx: ['b', 'marcha', .3, -.2], cs: ['b', 'caixa', .42], tb: ['b', 'estala', .24, .4], ch: ['b', 'chocalho', .2, -.4], ag: ['n', 'agogo', .2, -.5], pr: ['b', 'prato', .34], bx: ['g', 'baixo', .62, 0, 2], gt: ['c', 'guitarra', .3, .3, 2], me: ['n', 'metais', .52, -.1], m2: ['n', 'metais', .26, .35], co: ['c', 'cordas', .2, 0, 4], sl: ['n', 'solo', .44, .05], cl: ['c', 'coral', .24, 0, 4] },
    partes: {
      I: { n: 2, ac: 'Dm|A', su: 'x...X...x...X.x.', sr: '..x...x...x...xx', cx: 'X.ooxoo.X.ooxooX', tb: 'x.x.xx.x.x.xx.x.', ch: 'X.oxX.oxX.oxX.ox', ag: 'C6_2 C6_1 C6_1 A5_2 A5_2 C6_1 C6_1 A5_2 A5_2 C6_2|C6_2 C6_1 C6_1 A5_2 A5_2 C6_1 C6_1 A5_2 A5_1 C6_1 C6_2', pr: 'x...............|................' },
      A: { n: 8, ac: 'Dm|Dm|Bb|C|Dm|Dm|Gm|A', su: 'x...X...x...X.x./x...X...X.X.X.XX', sr: '..x...x...x...xx', cx: 'X.ooxoo.X.ooxooX', cs: '....x.......x.../....x.....x.xxxx', tb: 'x.x.xx.x.x.xx.x.', ch: 'X.oxX.oxX.oxX.ox', pr: 'x...............|................|................|................', bx: '1..1..1.1..1..5.', gt: 'x-----x-x--x--x-',
        me: 'D5_3 D5_1 F5_2 A5_2 G5_4 F5_2 E5_2|F5_3 E5_1 D5_2 C5_2 D5_8|Bb4_3 D5_1 F5_2 Bb5_2 A5_4 G5_2 F5_2|G5_3 F5_1 E5_2 C5_2 E5_6 ._2|D5_3 D5_1 F5_2 A5_2 G5_4 F5_2 E5_2|F5_3 E5_1 D5_2 F5_2 A5_8|Bb5_3 A5_1 G5_2 D5_2 G5_4 A5_2 Bb5_2|A5_6 ._2 C#5_2 E5_2 A5_4', m2: '=me-2' },
      B: { n: 8, ac: 'Bb|C|Dm|Dm|Bb|C|F|A', su: 'x...X...x...X.x./x...X...XXX.XXXX', sr: 'x..x....x..x....', cx: 'X.ooxoo.X.ooxooX', cs: '....x.......x.../....x...xxxxxxxx', ch: 'X.oxX.oxX.oxX.ox', ag: 'C6_2 C6_1 C6_1 A5_2 A5_2 C6_1 C6_1 A5_2 A5_2 C6_2', pr: 'x...............|................|................|................', bx: '1...1.1.5...1.8.', gt: 'x-------x-------', co: 'x---------------',
        sl: 'D5_6 F5_2 Bb5_6 A5_2|G5_6 E5_2 C5_8|F5_6 E5_2 D5_4 A5_4|A5_12 ._4|D5_6 F5_2 Bb5_4 D6_4|C6_6 Bb5_2 G5_8|A5_6 G5_2 F5_4 C6_4|C#6_8 A5_4 E5_4' },
      A2: { n: 8, igual: 'A', cl: 'x---------------', ag: 'C6_2 C6_1 C6_1 A5_2 A5_2 C6_1 C6_1 A5_2 A5_2 C6_2', sr: 'x..x..x.x..x..xx' }
    } },
  // ===== VALE NANQUIM: tambores taiko, shamisen, koto e flauta de bambu sobre rock =====
  nanquim: { bpm: 150, comp: 16, ordem: ['A', 'B', 'C', 'C2'], esc: 'D Eb G A C',
    sons: { ta: ['b', 'taiko', .62], sh: ['b', 'shime', .26, .35], bl: ['b', 'bloco', .2, -.45], bu: ['b', 'bumbo', .5], cs: ['b', 'caixa', .4], hh: ['b', 'chimbal', .16, .25], pr: ['b', 'prato', .32], bx: ['g', 'baixo', .56, 0, 2], gt: ['c', 'guitarra', .3, .28, 2], sm: ['n', 'shamisen', .58, -.25], ko: ['n', 'koto', .4, .35], fl: ['n', 'shaku', .6, .05], cd: ['c', 'cordas', .16, 0, 4] },
    partes: {
      A: { n: 8, ac: 'Dp|Dp|Dp|Dp|Dp|Dp|Cp|Dp', ta: 'X.....x.X...x.../X..X..X.X.X.XXXX', sh: '..xx..x...xx..xx', bl: '....x.......x...', bu: 'x.......x.x.....', hh: 'x.x.x.x.x.x.x.x.', bx: '1...1.1.1...1.8.',
        sm: 'D4_2 D4_1 Eb4_1 G4_2 A4_2 G4_1 Eb4_1 D4_2 C4_2 D4_2|D4_2 D4_1 Eb4_1 G4_2 A4_2 C5_2 A4_1 G4_1 A4_4|D4_2 D4_1 Eb4_1 G4_2 A4_2 G4_1 Eb4_1 D4_2 C4_2 D4_2|G4_1 A4_1 G4_1 Eb4_1 D4_2 C4_2 D4_4 ._4|D5_2 D5_1 Eb5_1 D5_2 C5_2 A4_1 C5_1 A4_2 G4_2 A4_2|G4_2 A4_1 G4_1 Eb4_2 D4_2 Eb4_1 D4_1 C4_2 D4_4|D4_1 Eb4_1 G4_1 A4_1 G4_1 A4_1 C5_1 D5_1 C5_1 D5_1 Eb5_1 D5_1 C5_2 A4_2|A4_2 G4_2 Eb4_2 D4_2 D4_4 ._4' },
      B: { n: 8, ac: 'Dp|Dp|Gp|Ebp|Cp|Cp|Ap|Dp', ta: 'X.......x......./X.......x.x.XxXx', sh: '..o...o...o...oo', bl: 'x.....x.........', bx: '1-------5---1---',
        ko: 'D4_2 A4_2 D5_2 Eb5_2 D5_2 A4_2 G4_2 A4_2|D4_2 G4_2 A4_2 C5_2 A4_2 G4_2 Eb4_2 G4_2|G3_2 D4_2 G4_2 A4_2 G4_2 D4_2 A4_2 D5_2|Eb4_2 G4_2 A4_2 Eb5_2 D5_2 A4_2 G4_2 D4_2|C4_2 G4_2 C5_2 Eb5_2 C5_2 G4_2 Eb4_2 G4_2|C4_2 Eb4_2 G4_2 C5_2 A4_2 G4_2 Eb4_2 D4_2|A3_2 Eb4_2 A4_2 C5_2 D5_2 C5_2 A4_2 Eb4_2|D4_2 A4_2 D5_2 Eb5_2 D5_4 ._4',
        fl: 'D5_10 Eb5_2 D5_2 C5_2|A4_12 ._4|G4_6 A4_2 C5_4 D5_4|Eb5_6 D5_2 D5_8|G5_8 Eb5_4 D5_4|C5_6 A4_2 G4_8|A4_4 C5_4 D5_4 Eb5_4|D5_14 ._2' },
      C: { n: 8, ac: 'Dp|Dp|Ebp|Dp|Dp|Cp|Ebp|Dp', ta: 'X..x..X.X..x.x../X.X.X.X.XXXXXXXX', sh: '..xx..xx..xx..xx', bu: 'x..x..x.x..x....', cs: '....x.......x...', hh: 'x.x.x.x.x.x.x.x.', pr: 'x...............|................|................|................', bx: '1.11..1.1.11..5.', gt: 'x-xx--x-x-xx----',
        fl: 'A5_3 G5_3 A5_2 D5_8|Eb5_3 D5_3 C5_2 D5_8|G5_3 Eb5_3 G5_2 A5_4 G5_4|A5_12 ._4|C6_3 A5_3 C6_2 D6_8|C6_2 A5_2 G5_2 A5_2 G5_2 Eb5_2 C5_4|Eb5_3 G5_3 A5_2 G5_3 Eb5_3 C5_2|D5_12 ._4', sm: '=fl@-1' },
      C2: { n: 8, igual: 'C', cd: 'x---------------', ko: 'D5_1 A4_1 D5_1 Eb5_1 G5_1 Eb5_1 D5_1 A4_1 D5_1 A4_1 D5_1 Eb5_1 G5_1 Eb5_1 D5_1 A4_1' }
    } },
  // ===== MAR PARTIDO: jiga de convés em seis por oito =====
  mar: { bpm: 112, sub: 3, comp: 6, ordem: ['A', 'A2', 'B', 'B2', 'C', 'A2'], esc: 'D E F G A B C',
    sons: { bu: ['b', 'bumbao', .52], pa: ['b', 'palma', .32, .2], pd: ['b', 'pandeiro', .3, -.35], cx: ['b', 'marcha', .26, .1], pr: ['b', 'prato', .28], bx: ['g', 'baixo', .5, 0, 2], sf: ['n', 'sanfona', .52, -.2], rb: ['n', 'rabeca', .4, .3], vi: ['c', 'viola', .26, .4, 4], hm: ['n', 'coralU', .5, 0], tr: ['n', 'trompa', .34, -.1], tb: ['b', 'tambor', .3, -.2] },
    partes: {
      A: { n: 8, ac: 'Dm|C|Dm|Am|C|G|Dm C|Dm', bu: 'X..x../X..X.X', pd: 'xoxxox', pa: '...x..', bx: '1..5..', vi: 'x-xx-x', sf: 'D5_1 E5_1 F5_1 A5_2 G5_1|F5_1 E5_1 D5_1 E5_2 C5_1|D5_1 E5_1 F5_1 G5_1 A5_1 B5_1|A5_3 E5_3|C6_1 B5_1 A5_1 G5_2 E5_1|G5_1 A5_1 B5_1 G5_2 D5_1|F5_1 E5_1 D5_1 C5_1 D5_1 E5_1|D5_4 ._2' },
      A2: { n: 8, igual: 'A', rb: '=sf-2', cx: 'x.ox.o', tb: 'x..x.x', pr: 'x.....|......|......|......' },
      B: { n: 8, ac: 'Dm|G|Dm|Am|Dm|C|Dm Am|Dm', bu: 'X..x../X.XX.X', pd: 'xoxxox', pa: '...x..', cx: 'x.ox.o', bx: '1.15.5', vi: 'x-xx-x', pr: 'x.....|......|......|......', rb: 'D6_2 C6_1 A5_2 F5_1|G5_2 A5_1 G5_1 F5_1 D5_1|F5_2 G5_1 A5_2 D6_1|C6_3 A5_3|D6_2 E6_1 D6_1 C6_1 A5_1|G5_1 A5_1 B5_1 C6_2 G5_1|A5_1 F5_1 D5_1 E5_1 F5_1 E5_1|D5_5 ._1' },
      B2: { n: 8, igual: 'B', sf: '=rb-2', tb: 'x..x.x' },
      C: { n: 8, ac: 'Dm|Dm|G|Dm|Dm|G|C|Dm', bu: 'X..X../X.XXXX', pa: '...x..', tb: 'x.xx.x', bx: '1..1..', vi: 'x-----', hm: 'A4_3 D5_3|F5_4 E5_2|D5_3 B4_3|D5_6|A4_3 D5_3|G5_4 F5_2|E5_3 C5_3|D5_6', tr: '=hm@-1', pr: 'x.....|......|......|......' }
    } },
  // ===== ORDEM DO ECLIPSE: órgão, coro e cravo em velocidade de metal =====
  eclipse: { bpm: 160, comp: 16, ordem: ['A', 'B', 'C', 'B2'], esc: 'C D Eb F G Ab Bb',
    sons: { bu: ['b', 'bumbo', .52], cs: ['b', 'caixa', .42], hh: ['b', 'chimbal', .15, .3], pr: ['b', 'prato', .32, -.2], tt: ['b', 'bumbao', .4], sn: ['n', 'tubular', .3, .3], bx: ['g', 'baixo', .54, 0, 2], gt: ['c', 'guitarra', .26, -.3, 2], cv: ['g', 'cravo', .3, .3, 4], og: ['c', 'orgao', .26, -.1, 4], cl: ['n', 'coral', .5, 0], vl: ['n', 'rabeca', .44, .1], v2: ['n', 'cordas', .3, -.25] },
    partes: {
      A: { n: 8, ac: 'Cm|Ab|Bb|G|Cm|Fm|Do|G', bu: 'X.x...x.X.x...x./X.x.X.x.XxXxXxXx', cs: '....x.......x.../....x.....x.xxxx', hh: 'x.x.x.x.x.x.x.x.', pr: 'x...............|................|................|................', bx: '1.1.1.1.1.1.1.8.', cv: '1358531358531353', og: 'x---------------', cl: 'G4_6 C5_2 Eb5_6 D5_2|C5_6 Eb5_2 Ab4_8|Bb4_6 D5_2 F5_6 Eb5_2|D5_12 ._4|Eb5_6 D5_2 C5_4 G5_4|Ab5_6 G5_2 F5_8|F5_4 D5_4 Ab4_4 C5_4|B4_12 ._4', sn: 'C5_16|._16|._16|G4_16|C5_16|._16|._16|G4_16' },
      B: { n: 8, ac: 'Cm|Bb|Ab|G|Cm|Eb|Fm|G', bu: 'XxxxX.xxXxxxX.xx/XxxxXxxxXxXxXXXX', cs: '....X.......X.../....X...X.X.XXXX', hh: 'x...x...x...x...', pr: 'x...............|................|x...............|................', bx: '1.111.111.111.5.', gt: 'x-xxx-xxx-xxx-x-', cv: '1.5.8.5.3.5.8.5.', vl: 'C5_2 D5_2 Eb5_2 G5_2 C6_4 Bb5_2 Ab5_2|Bb5_3 Ab5_1 G5_2 F5_2 D5_4 F5_4|Eb5_2 F5_2 G5_2 Ab5_2 C6_4 Ab5_4|G5_2 F5_2 D5_2 B4_2 G4_4 B4_4|C5_2 D5_2 Eb5_2 G5_2 C6_4 D6_2 Eb6_2|Eb6_3 D6_1 Bb5_4 G5_4 Bb5_4|Ab5_2 G5_2 F5_2 Ab5_2 C6_4 Ab5_2 F5_2|G5_4 F5_2 Eb5_2 D5_4 G5_4', v2: '=vl@-1' },
      C: { n: 8, ac: 'Cm|Cm|Db|Db|Cm|Cm|Db|G', tt: 'X.......X...X.../X.X.X.X.X.XXXXXX', cs: '............x...', pr: 'x...............|................', bx: '1-------1---1---', og: 'x---x---x-------', cl: 'C5_12 Db5_4|C5_16|F5_8 Eb5_4 Db5_4|Db5_12 ._4|G5_8 F5_4 Eb5_4|C5_16|Db5_4 F5_4 Ab5_8|G5_8 B5_8', sn: 'C5_8 G5_8|C5_16|Db5_8 Ab5_8|Db5_16|C5_8 G5_8|C5_16|Db5_8 Ab5_8|G5_16', cv: '1.3.5.8.0.8.5.3.' },
      B2: { n: 8, igual: 'B', cl: 'G5_16|F5_16|Eb5_16|D5_16|G5_16|G5_16|Ab5_16|G5_8 B5_8', og: 'x-------x-------' }
    } },
  // ===== FRONTEIRA DE BASALTO: guitarra grave, bigorna, trompas e berrante =====
  basalto: { bpm: 132, comp: 16, ordem: ['A', 'A2', 'B', 'A2'], esc: 'E F G A B C D',
    sons: { bu: ['b', 'bumbo', .54], cs: ['b', 'caixa', .46], bg: ['b', 'bigorna', .26, .35], hh: ['b', 'chimbalA', .15, -.25], pr: ['b', 'prato', .32, .15], tb: ['b', 'bumbao', .46], rf: ['n', 'guitarraM', .42, -.3], r2: ['n', 'guitarraM', .34, .35], bx: ['n', 'baixo', .56], tp: ['n', 'trompa', .56, 0], me: ['n', 'metais', .3, .2], cd: ['n', 'cordas', .42, 0], gt: ['c', 'guitarra', .3, .2, 2], bt: ['n', 'berrante', .4, -.1] },
    partes: {
      A: { n: 8, ac: 'Ep|Ep|Ep|Ep|Ep|Ep|Ep|Ep', bu: 'X..x....X.x...../X..x..X.X.X.X.X.', cs: '....X.......X.../....X.......XxXX', bg: 'x...............|....x.......x...', hh: 'x...x...x...x...', pr: 'x...............|................|................|................', tb: 'X.......x...x...',
        rf: 'E2_2 E2_1 E2_1 F2_2 E2_2 E2_1 E2_1 G2_2 F2_2 E2_2|E2_2 E2_1 E2_1 F2_2 E2_2 D2_4 F2_4|E2_2 E2_1 E2_1 F2_2 E2_2 E2_1 E2_1 G2_2 F2_2 E2_2|E2_2 E2_2 B2_2 A2_2 G2_2 F2_2 E2_4', r2: '=rf', bx: '=rf@0', bt: 'E3_12 ._4|._16|._16|._16|B3_12 ._4|._16|._16|._16' },
      A2: { n: 8, igual: 'A', bt: '', tp: 'E4_8 F4_4 E4_4|D4_6 E4_2 B3_8|E4_6 G4_2 A4_4 G4_4|F4_8 E4_8|B4_8 C5_4 B4_4|A4_6 G4_2 F4_8|G4_4 A4_4 G4_4 F4_4|E4_12 ._4', me: '=tp' },
      B: { n: 8, ac: 'Em|F|G|F|Em|C|Dm|Em', bu: 'X.........x...../X...X...X.X.XXXX', cs: '........X......./........X...XXXX', bg: '....x.......x...', tb: 'X.....x...x.x...', pr: 'x...............|................', gt: 'x---------------', bx: 'E2_16|F2_16|G2_16|F2_16|E2_16|C2_16|D2_16|E2_16', cd: 'B4_12 C5_4|A4_8 F4_8|B4_8 D5_8|C5_12 ._4|E5_12 D5_4|C5_8 G4_8|F4_4 A4_4 D5_8|E5_12 ._4', tp: '=cd-2', bt: 'E3_12 ._4|._16|._16|._16|E3_12 ._4|._16|._16|._16' }
    } },
  // ===== ACADEMIA ZÊNITE: rock eletrônico de corrida para o recreio =====
  zenite: { bpm: 172, comp: 16, ordem: ['A', 'B', 'C', 'B2'], esc: 'A B C# D E F# G#',
    sons: { bu: ['b', 'bumbo', .54], cs: ['b', 'caixa', .44], pa: ['b', 'palma', .28, .2], hh: ['b', 'chimbal', .17, .3], ha: ['b', 'chimbalA', .14, -.3], pr: ['b', 'prato', .32], bx: ['g', 'baixoS', .5, 0, 2], gt: ['c', 'guitarra', .26, -.3, 2], ar: ['g', 'belisca', .24, .35, 4], ld: ['n', 'solo', .5, 0], qd: ['n', 'quadrada', .28, .2], pd: ['c', 'serraS', .2, 0, 4, .55], es: ['g', 'estrelinha', .18, -.35, 5], vz: ['b', 'torcida', .3] },
    partes: {
      A: { n: 8, ac: 'D|E|C#m|F#m|D|E|A|A', bu: 'X...X...X...X.../X...X...X.X.X.X.', cs: '....X.......X.../....X...X.X.XXXX', hh: '..x...x...x...x.', pr: 'x...............|................|................|................', bx: '1.111.111.111.8.', gt: 'x-------x-----x-', ar: '1.5.8.5.1.5.8.0.', ld: 'F#5_3 A5_3 F#5_2 E5_3 D5_3 E5_2|E5_3 G#5_3 B5_2 A5_3 G#5_3 E5_2|G#5_3 E5_3 C#5_2 E5_4 G#5_4|A5_6 F#5_2 C#5_8|F#5_3 A5_3 D6_2 C#6_3 A5_3 F#5_2|G#5_3 B5_3 E6_2 D6_3 C#6_3 B5_2|C#6_6 B5_2 A5_8|E5_2 F#5_2 A5_2 B5_2 C#6_4 ._4', qd: '=ld-2' },
      B: { n: 8, ac: 'D|E|A|F#m|D|E|F#m|E', bu: 'X.....x.X.x...../X...X...X.X.XXXX', cs: '....X.......X.../....X..X..X.XXXX', pa: '....x.......x...', ha: '..x...x...x...x.', hh: 'x...x...x...x...', pr: 'x...............|................|................|................', bx: '1..1..1.1..1..5.', gt: 'x--x--x-x--x--x-', pd: 'x---------------', ld: 'A5_4 F#5_2 A5_2 D6_4 C#6_4|B5_6 C#6_2 B5_4 G#5_4|A5_4 E5_2 A5_2 C#6_4 B5_4|A5_12 ._4|A5_4 F#5_2 A5_2 D6_4 E6_4|E6_6 D6_2 C#6_4 B5_4|C#6_4 A5_4 F#5_4 A5_4|B5_12 ._4' },
      C: { n: 8, ac: 'F#m|D|A|E|F#m|D|Bm|E', bu: 'X...X...X...X.../XxXxXxXxXXXXXXXX', pa: '....x.......x...', hh: 'x.xxx.xxx.xxx.xx', bx: '1-----1-1---5---', ar: '1358135813581358', es: '8...0...8...5...', vz: 'X...............|................|........X.......|................', pd: 'x---------------' },
      B2: { n: 8, igual: 'B', qd: '=ld-2', es: '8.5.0.5.8.5.0.5.' }
    } },
  // ===== GUILDA DO HORIZONTE: baião de estrada =====
  horizonte: { bpm: 126, comp: 8, ginga: .06, ordem: ['A', 'A2', 'B', 'C', 'A2'], esc: 'G A B C# D E F',
    sons: { zb: ['b', 'zabumba', .6], bc: ['b', 'bacalhau', .3, .15], tf: ['b', 'triangulo', .2, .4], ta: ['b', 'trianguloA', .2, .4], pd: ['b', 'pandeiro', .22, -.4], pa: ['b', 'palma', .28, .2], pr: ['b', 'prato', .24], bx: ['g', 'baixo', .52, 0, 2], vi: ['c', 'viola', .32, -.35, 4], sf: ['n', 'sanfona', .54, .05], s2: ['n', 'sanfona', .28, .3], pf: ['n', 'pife', .5, -.1], p2: ['n', 'pife', .32, .3], rb: ['n', 'rabeca', .46, .1], cd: ['c', 'cordas', .16, 0, 4] },
    partes: {
      A: { n: 8, ac: 'G|F|G|G|G|F|A|G', zb: 'X..X..../X..X.XX.', bc: '..o.x.o.', tf: 'xx.xxx.x', ta: '..x...x.', bx: '1..1..5.', vi: 'x--x--x-', sf: 'G5_1 B5_1 D6_1 B5_2 A5_1 G5_2|F5_1 G5_1 A5_1 G5_2 F5_1 D5_2|G5_1 B5_1 C#6_1 D6_2 C#6_1 B5_2|A5_3 G5_3 ._2|D6_1 C#6_1 B5_1 A5_2 B5_1 G5_2|F5_1 A5_1 G5_1 F5_2 E5_1 D5_2|E5_1 F5_1 G5_1 A5_1 B5_1 C#6_1 D6_2|G5_6 ._2' },
      A2: { n: 8, igual: 'A', s2: '=sf-2', pd: 'x.oxx.ox', pr: 'x.......|........|........|........' },
      B: { n: 8, ac: 'G|G|A|G|G|A|F|G', zb: 'X..X..X./X.XX.XXX', bc: '....x...', tf: 'xx.xxx.x', ta: '..x...x.', bx: '1..5..1.', vi: 'x-xx-xx-', cd: 'x-------', pf: 'B5_3 B5_1 C#6_2 D6_2|D6_3 C#6_1 B5_4|A5_3 A5_1 B5_2 C#6_2|B5_6 ._2|D6_3 D6_1 E6_2 F6_2|E6_3 D6_1 C#6_4|A5_2 G5_2 F5_2 A5_2|G5_6 ._2', p2: '=pf-2' },
      C: { n: 8, ac: 'G|A|G|G|G|A|F|G', zb: 'X..X..X./XXX.XXXX', pa: '..x..x..', pd: 'xxoxxxox', bx: '1.1.5.1.', rb: 'G4_1 G4_1 B4_1 D5_1 F5_1 D5_1 B4_2|A4_1 A4_1 C#5_1 E5_1 G5_1 E5_1 C#5_2|G4_1 G4_1 B4_1 D5_1 F5_1 D5_1 B4_2|F5_1 E5_1 D5_1 B4_1 G4_4|G5_1 G5_1 F5_1 D5_1 B4_1 D5_1 G5_2|E5_1 E5_1 C#5_1 A4_1 C#5_1 E5_1 A5_2|A5_1 G5_1 F5_1 D5_1 F5_1 A5_1 F5_2|G5_6 ._2', vi: 'x---x---' }
    } },
  // ===== A FENDA: o tema do torneio virado do avesso =====
  fenda: { bpm: 148, comp: 16, ordem: ['A', 'B', 'A2', 'B2'], esc: 'D Eb F G A Bb C',
    sons: { bu: ['b', 'bumbo', .56], cs: ['b', 'caixa', .42], tt: ['b', 'bumbao', .44], hh: ['b', 'chimbal', .16, .3], bp: ['b', 'bloco', .16, -.5], pr: ['b', 'prato', .32, .2], bx: ['g', 'baixoS', .54, 0, 2], sb: ['g', 'serraS', .24, 0, 3], ar: ['g', 'belisca', .24, .4, 4], cl: ['n', 'coral', .46, 0], og: ['n', 'orgao', .3, -.2], cd: ['n', 'cordas', .42, .1], gt: ['c', 'guitarra', .3, -.3, 2], sn: ['n', 'tubular', .3, .3], ld: ['n', 'solo', .4, 0] },
    partes: {
      A: { n: 8, ac: 'Dm|Dm|Eb|Dm|Dm|Gm|Eb|A', bu: 'X.....x...X...../X...X...X.X.XxXx', cs: '....X.......X..o/....X.......XXXX', tt: 'X...............', hh: 'x.xxx.x.x.xxx.xx', bp: 'x..x.......x..xx', bx: '1.1.1.8.1.1.7.8.', cl: 'D4_3 D4_1 F4_2 A4_2 Ab4_4 F4_2 Eb4_2|F4_3 Eb4_1 D4_2 C#4_2 D4_8|Bb3_3 Eb4_1 G4_2 Bb4_2 A4_4 G4_2 Eb4_2|F4_3 Eb4_1 D4_4 ._8|D5_3 D5_1 F5_2 A5_2 Ab5_4 F5_2 Eb5_2|G5_3 F5_1 D5_2 Bb4_2 D5_8|Eb5_3 F5_1 G5_2 Bb5_2 A5_4 G5_4|A5_8 C#5_4 E5_4', og: '=cl@-1', sn: 'D5_16|._16|._16|._16|D5_16|._16|._16|A4_16', pr: 'x...............|................|................|................' },
      B: { n: 8, ac: 'Dm|Bb|Gm|A|Dm|Bb|Eb|A', bu: 'X..xX..xX..xX..x/XxXxXxXxXXXXXXXX', cs: '....X.......X.../....X...X.X.XXXX', hh: 'x.x.x.x.x.x.x.x.', pr: 'x...............|................|................|................', bx: '1.111.111.111.5.', gt: 'x-xxx-xxx-xxx-x-', ar: '1358135813580853', cd: 'A5_8 F5_8|D5_8 F5_8|G5_6 A5_2 Bb5_8|A5_12 ._4|D6_8 A5_8|Bb5_8 D6_8|Eb6_6 D6_2 Bb5_8|C#6_8 E6_8' },
      A2: { n: 8, igual: 'A', ld: '=cl@1', gt: 'x-------x-----x-', sb: '1-------1-------' },
      B2: { n: 8, igual: 'B', cl: 'A5_16|D5_16|G5_16|A5_16|A5_16|D5_16|Eb5_16|E5_16', sn: 'D5_8 A5_8|Bb4_16|G4_16|A4_16|D5_8 A5_8|Bb4_16|Eb5_16|A4_16' }
    } },
  // ===== vinhetas curtas (não repetem) =====
  vitoria: { bpm: 138, comp: 16, fim: 1, ordem: ['A'], esc: 'D E F# G A B C#', sons: { ta: ['b', 'bumbao', .5], cx: ['b', 'marcha', .3], pr: ['b', 'prato', .4], bx: ['g', 'baixo', .5, 0, 2], me: ['n', 'metais', .6], m2: ['n', 'metais', .4, .3], co: ['c', 'cordas', .3, 0, 4], es: ['g', 'estrelinha', .24, -.2, 5] },
    partes: { A: { n: 3, ac: 'D G|A|D', ta: 'X...X.X.X...X.X.|X.X.X.X.X.XXXXXX|X...............', cx: 'x.xxx.xxx.xxx.xx|xxxxxxxxxxxxxxxx|x...............', pr: 'x...............|................|x...............', bx: '1..1..1.1..1..1.|1..1..1.1.1.1.1.|1---------------', co: 'x-------x-------|x---------------|x---------------', es: '1.3.5.8.1.3.5.8.|1.3.5.8.0.8.5.3.|8.5.0...........', me: 'D5_3 D5_1 F#5_2 A5_2 B5_4 A5_2 G5_2|A5_3 G5_1 E5_2 C#5_2 E5_4 A5_4|D6_12 ._4', m2: '=me-2' } } },
  derrota: { bpm: 84, comp: 16, fim: 1, ordem: ['A'], esc: 'D E F G A Bb C', sons: { ta: ['b', 'bumbao', .5], bx: ['g', 'cordas', .4, 0, 2], tr: ['n', 'trompa', .56], co: ['c', 'cordas', .3, 0, 4], sn: ['n', 'tubular', .3] }, partes: { A: { n: 2, ac: 'Bb Gm|Dm', ta: 'X.......X.......|X...............', bx: '1-------1-------|1-----------....', tr: 'F4_3 E4_1 D4_4 Bb3_4 A3_4|D4_12 ._4', co: 'x-------x-------|x-----------....', sn: '._16|D5_16' } } },
  campeao: { bpm: 126, comp: 16, ginga: .08, fim: 1, ordem: ['A', 'F'], esc: 'D E F# G A B C#', sons: { su: ['b', 'bumbao', .56], cx: ['b', 'marcha', .3, -.2], cs: ['b', 'caixa', .4], tb: ['b', 'estala', .24, .4], pr: ['b', 'prato', .36], bx: ['g', 'baixo', .54, 0, 2], gt: ['c', 'guitarra', .26, .3, 2], me: ['n', 'metais', .54], m2: ['n', 'metais', .34, .3], co: ['c', 'cordas', .24, 0, 4], cl: ['c', 'coral', .26, 0, 4], vz: ['b', 'torcida', .4], es: ['g', 'estrelinha', .2, -.3, 5] },
    partes: { A: { n: 8, ac: 'D|D|G|A|D|Bm|G|A', su: 'x...X...x...X.x./x...X...XXX.XXXX', cx: 'X.ooxoo.X.ooxooX', cs: '....x.......x.../....x...xxxxxxxx', tb: 'x.x.xx.x.x.xx.x.', pr: 'x...............|................|................|................', bx: '1..1..1.1..1..5.', gt: 'x-----x-x--x--x-', co: 'x---------------', cl: 'x---------------', vz: 'X.......X.......', me: 'D5_3 D5_1 F#5_2 A5_2 G5_4 F#5_2 E5_2|F#5_3 E5_1 D5_2 E5_2 A5_8|B5_3 A5_1 G5_2 D5_2 G5_4 A5_2 B5_2|A5_6 ._2 E5_2 A5_2 C#6_4|D6_3 D6_1 A5_2 F#5_2 G5_4 A5_2 F#5_2|D5_3 F#5_1 B5_2 D6_2 C#6_4 B5_4|B5_3 A5_1 G5_2 D5_2 G5_4 A5_2 B5_2|A5_4 B5_4 C#6_4 E6_4', m2: '=me-2' }, F: { n: 1, ac: 'D', su: 'X...............', pr: 'X...............', bx: '1---------------', co: 'x---------------', cl: 'x---------------', gt: 'x---------------', me: 'D6_16', m2: 'A5_16', vz: 'X.X.X...........', es: '1.3.5.8.0.8.0...' } } }
};

// lê uma parte e devolve os eventos [{p: passo, n: duração em passos, m: nota midi (ou null), v: força}]
function leFaixa(M, parte, nome, visto = 0) {
  const P = M.partes[parte], base = P.igual ? M.partes[P.igual] : {}, txt = P[nome] !== undefined ? P[nome] : base[nome], cfg = M.sons[nome]; if (!txt || !cfg) return []; const C = M.comp, n = P.n, tipo = cfg[0], ev = [];
  const acs = (P.ac || base.ac).split('|').map(b => b.trim().split(/\s+/).map(leAcorde)), acEm = p => { const b = acs[Math.floor(p / C) % acs.length]; return b[Math.min(b.length - 1, Math.floor((p % C) / C * b.length))]; };
  if (txt[0] === '=') { // cópia de outra faixa: '=me-2' em graus da escala, '=fl@-1' em oitavas
    if (visto > 3) throw Error('cópia em círculo ' + nome); const m = /^=(\w+?)(?:([+-]\d+)|@(-?\d+))?$/.exec(txt); if (!m) throw Error('cópia ' + txt); const o = leFaixa(M, parte, m[1], visto + 1); if (m[3]) return o.map(e => Object.assign({}, e, { m: e.m + 12 * +m[3] })); if (!m[2]) return o.map(e => Object.assign({}, e));
    const E = M.esc.split(' ').map(x => lePasso(x + '4') % 12), g = +m[2]; return o.map(e => { const pc = ((e.m % 12) + 12) % 12; let i = E.indexOf(pc), aj = 0; if (i < 0) { i = E.indexOf((pc + 11) % 12); aj = i < 0 ? -1 : 1; if (i < 0) i = E.indexOf((pc + 1) % 12); } let k = i + g, oit = 0; while (k < 0) { k += E.length; oit--; } while (k >= E.length) { k -= E.length; oit++; } let x = e.m - aj + ((E[k] - E[i]) + 12 * oit); const A = acEm(e.p), noAc = y => A.iv.some(v => (A.r + v) % 12 === ((y % 12) + 12) % 12); // no tempo ou em nota longa, encosta na nota do acorde
      if (g < 0 && (e.p % 4 === 0 || e.n >= 4) && !noAc(x)) for (const d of [-1, 1, -2, 2, -3, 3]) if (x + d <= e.m - 3 && noAc(x + d)) { x += d; break; } return Object.assign({}, e, { m: x }); });
  }
  if (tipo === 'n') { const bs = txt.split('|'); if (n % bs.length) throw Error(`${parte}.${nome}: ${bs.length} compassos para ${n}`); for (let b = 0; b < n; b++) { let p = b * C; for (const tk of bs[b % bs.length].trim().split(/\s+/)) { const [no, l] = tk.split('_'), L = +l; if (!(L > 0)) throw Error(`${parte}.${nome}: ${tk}`); if (no !== '.') ev.push({ p, n: L, m: lePasso(no), v: (p % C) ? .9 : 1 }); p += L; } if (Math.abs(p - (b + 1) * C) > 1e-6) throw Error(`${parte}.${nome} compasso ${b + 1}: soma ${p - b * C}, devia ser ${C}`); } return ev; }
  const [pad, vir] = txt.split('/'), bs = pad.split('|'); for (const b of bs.concat(vir ? [vir] : [])) if (b.length !== C) throw Error(`${parte}.${nome}: '${b}' tem ${b.length} passos, devia ter ${C}`);
  let seq = ''; for (let b = 0; b < n; b++) seq += vir && b === n - 1 ? vir : bs[b % bs.length];
  for (let p = 0; p < seq.length; p++) { const c = seq[p]; if (c === '.' || c === '-') continue; let L = 1; while (p + L < seq.length && seq[p + L] === '-') L++; if (tipo === 'b') { ev.push({ p, n: 1, m: null, v: { X: 1, x: .72, o: .4 }[c] }); continue; }
    const A = acEm(p), oit = cfg[4] || 4, raiz = 12 * (oit + 1) + A.r - (A.r > 7 && oit < 4 ? 12 : 0); while (tipo === 'c' && L < 16 && p + L < seq.length && 0) L++;
    if (tipo === 'c') { if (/guitarra/.test(cfg[1])) ev.push({ p, n: L, m: raiz, v: 1 }); else for (const iv of A.iv) { let m = 60 + (oit - 4) * 12 + (A.r + iv) % 12; if (m > 66 + (oit - 4) * 12) m -= 12; ev.push({ p, n: L, m, v: .8 }); } continue; }
    const t3 = A.iv[1] === 7 ? 12 : A.iv[1], t5 = A.iv.length > 2 ? A.iv[2] : 7, d = { 1: 0, 2: 2, 3: t3, 4: 5, 5: t5, 6: -5, 7: A.iv[3] || 10, 8: 12, 9: 14, 0: 12 + t3 }[c]; if (d === undefined) throw Error(`${parte}.${nome}: grau ${c}`); ev.push({ p, n: L, m: raiz + d, v: p % 4 ? .85 : 1 }); }
  return ev;
}
// monta a música inteira; é um gerador para poder ser feita aos poucos (devolve {E, D, n, seg, volta})
function* fazMusica(nome) {
  const M = MUSICAS[nome], passo = 60 / M.bpm / (M.sub || 4), C = M.comp; let tot = 0; for (const p of M.ordem) tot += M.partes[p].n * C; const N = Math.round(tot * passo * TX), cauda = M.fim ? Math.round(1.6 * TX) : 0, E = new Float32Array(N + cauda), D = new Float32Array(N + cauda), NT = N + cauda, cache = new Map(), rng = semente(nome.length * 97 + 5), FIXOS = { agogo: 1, tambor: 1, bloco: 1 };
  const nota = (ins, m, L, v) => { const seg = m === null ? 0 : L * passo, k = ins + '|' + m + '|' + L + '|' + (m === null ? v : 0); let s = cache.get(k); if (s) return s; const f = m === null ? 0 : _hz(m), rabo = m === null ? 2 : /koto|shamisen|viola|cravo|harpa|tubular|estrelinha|belisca|agogo/.test(ins) ? 1.4 : .3; s = new Faixa(seg + rabo, Math.round(f) + v * 7 + ins.length); INST[ins](s, 0, f, seg * (/shamisen|belisca/.test(ins) ? 1 : .96), 1); const fo = s.forca(); let u = s.n - 1; while (u > 0 && Math.abs(s.E[u]) < .0004 && Math.abs(s.D[u]) < .0004) u--; s.n = u + 1; s.g = .2 / Math.max(.004, fo); cache.set(k, s); return s; };
  let ini = 0; for (const p of M.ordem) {
    for (const fx in M.sons) { const [tipo, ins, vol, pan = 0, , pump = 0] = M.sons[fx], gE = vol * Math.cos((pan + 1) * Math.PI / 4) * 1.25, gD = vol * Math.sin((pan + 1) * Math.PI / 4) * 1.25;
      for (const e of leFaixa(M, p, fx)) { const pi = ini + e.p, gin = M.ginga && (e.p % 2 === 1) ? M.ginga : 0, s = nota(ins, tipo === 'b' ? null : e.m, e.n, tipo === 'b' ? Math.floor(rng() * 3) : 0), i0 = Math.max(0, Math.round((pi + gin) * passo * TX + (rng() - .5) * (tipo === 'b' ? 90 : 260))), hum = e.v * (.93 + rng() * .14) * s.g, a = gE * hum, b = gD * hum;
        for (let i = 0; i < s.n; i++) { let j = i0 + i; if (j >= NT) { if (M.fim) break; j -= NT; } let q = 1; if (pump) { const x = ((j / TX / passo) % 4) * passo; q = 1 - pump * Math.exp(-x * 9); } E[j] += s.E[i] * a * q; D[j] += s.D[i] * b * q; } yield 0; } }
    ini += M.partes[p].n * C; }
  // acabamento: volume igual entre as músicas e limite macio nos picos
  let q = 0; for (let i = 0; i < NT; i++) q += E[i] * E[i] + D[i] * D[i]; const g = .125 / Math.sqrt(q / (2 * N)); for (const b of [E, D]) for (let i = 0; i < NT; i++) { const x = b[i] * g, ax = Math.abs(x); b[i] = ax < .5 ? x : Math.sign(x) * (.5 + .45 * Math.tanh((ax - .5) / .45)); } yield 0;
  return { E, D, n: NT, seg: NT / TX, volta: !M.fim };
}
