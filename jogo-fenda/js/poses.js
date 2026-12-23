'use strict';
// Poses dos golpes, gestos dos especiais e animações de movimento.
// Cada golpe tem ini (preparo), at (impacto) e, às vezes, fim (sobra do movimento). Tudo parte da postura do lutador.
// bate: que parte acerta -> n/f mãos, p/q pés, a/a2 armas (serve para o alcance e para o rastro).

const MOV = {
  // ----- socos -----
  jab: { bate: 'f', ini: { hx: -5, t: 3, r: -.5, f: [20, 20], n: [12, 26] }, at: { hx: 12, t: 13, r: -1, k: 4, f: [90, 6], n: [8, 24], q: [46, 0, 0], p: [-34, 0, 12] } },
  direto: { bate: 'n', ini: { hx: -8, t: -2, r: -1, n: [-14, 22], f: [40, 12] }, at: { hx: 18, t: 19, r: .95, k: 5, n: [92, 5], f: [2, 24], p: [-32, -2, 30], q: [46, 0, 0] } },
  gancho: { bate: 'n', ini: { hx: -6, hy: -90, t: 16, r: -1, n: [-18, 54], f: [30, 10] }, at: { hx: 16, hy: -106, t: -3, r: .95, k: -8, n: [64, -18], f: [0, 30], p: [-26, -3, 38], q: [36, 0, 0] } },
  socoForte: { bate: 'n', ini: { hx: -22, hy: -92, t: -14, r: -1, k: 6, n: [-46, 8], f: [46, 4], q: [40, -6, -8], p: [-46, 0, 0], e: 5 }, at: { hx: 38, hy: -88, t: 32, r: 1, k: -8, n: [94, 14], f: [-28, 34], q: [74, 0, 0], p: [-50, -2, 34], e: 1 } },
  upper: { bate: 'n', ini: { hx: 4, hy: -68, t: 28, r: -1, n: [-6, 66], f: [30, 20], q: [40, 0, 0], e: 5 }, at: { hx: 18, hy: -118, t: -12, r: 1, k: -16, n: [40, -68], f: [-16, 40], q: [26, 0, 0], p: [-14, -16, 42], e: 1 } },
  garraN: { bate: 'n', ini: { hx: -6, t: 4, r: -1, n: [-6, -30], f: [40, 30] }, at: { hx: 20, t: 26, r: .9, n: [78, 26], f: [8, 34], q: [56, 0, 0] }, fim: { n: [58, 56], t: 30 } },
  garraF: { bate: 'f', ini: { hx: 2, t: 20, r: .6, f: [-4, 48], n: [10, 34] }, at: { hx: 22, t: 14, r: -1, f: [82, -4], n: [-4, 34], q: [58, 0, 0] }, fim: { f: [66, -34], t: 6 } },
  garraDupla: { bate: 'n', ini: { hx: -8, hy: -86, t: 6, r: -.4, n: [-16, -20], f: [10, -34], e: 5 }, at: { hx: 28, hy: -84, t: 34, r: .4, n: [80, 24], f: [76, 40], q: [68, 0, 0], p: [-46, -1, 24], e: 1 } },
  // ----- chutes -----
  chuteBaixo: { bate: 'p', ini: { hx: -4, p: [-10, -30, 20], q: [4, 0, 0], t: -2 }, at: { hx: 0, hy: -99, t: -9, r: .5, p: [90, -26, -24], q: [6, 0, 0], n: [-16, 34], f: [22, 20] } },
  chuteMedio: { bate: 'p', ini: { p: [18, -78, 0], q: [4, 0, 0], t: -4, r: .2, n: [6, 30] }, at: { hx: 6, hy: -106, t: -27, r: .8, k: 12, p: [104, -112, -30], q: [4, 0, 0], n: [-36, 40], f: [26, 26] } },
  chuteGiro: { bate: 'q', ini: { hx: -4, hy: -96, t: 10, r: 1, q: [-20, -46, 20], p: [0, 0, 0], n: [30, 20], f: [-20, 30], e: 5 }, at: { hx: 10, hy: -106, t: -32, r: -1, k: 14, q: [106, -122, -72], p: [0, 0, 0], n: [-20, 20], f: [-32, 30], e: 1 } },
  chuteSobe: { bate: 'p', ini: { hy: -72, t: 24, p: [-30, 0, 20], q: [10, 0, 0], n: [20, 40], f: [30, 30], e: 5 }, at: { p: [52, -206, -80], q: [0, 0, 0], t: -34, k: 14, hy: -108, n: [-30, 40], f: [10, 40], e: 1 } },
  rasteira: { bate: 'p', ini: { hx: -10, hy: -56, t: 10, p: [-34, 0, 0], q: [10, 0, 0], n: [10, 40], f: [30, 30] }, at: { hx: -18, hy: -52, t: 16, p: [94, -2, -20], q: [-4, 0, 0], n: [-32, 50], f: [30, 30] } },
  machadoAr: { bate: 'p', ini: { p: [38, -180, -100], q: [-10, -50, 20], t: -16, n: [-20, 10], f: [30, 10], e: 5 }, at: { p: [76, -38, 20], q: [-16, -60, 30], t: 20, n: [-24, 34], f: [10, 34], e: 1 } },
  chuteAereo: { bate: 'q', ini: { q: [26, -70, 0], p: [-10, -56, 20], t: 8 }, at: { t: -6, q: [88, -58, -10], p: [-10, -66, 34], n: [-16, 30], f: [20, 24] } },
  joelho: { bate: 'p', ini: { hx: -4, t: 8, p: [-24, -10, 20], n: [40, 10], f: [46, 10] }, at: { hx: 24, hy: -110, t: -6, p: [36, -76, 50], q: [10, -2, 10], n: [40, 44], f: [44, 40] } },
  // ----- socos no ar -----
  aereoSoco: { bate: 'n', ini: { t: 4, r: -1, n: [-18, 20], f: [40, 14], p: [-20, -40, 30], q: [16, -58, 10] }, at: { t: 28, r: 1, n: [80, 38], f: [10, 20], p: [-28, -34, 34], q: [18, -58, 10] } },
  aereoMartelo: { bate: 'n', ini: { r: 0, n: [-8, -58], f: [6, -58], t: -16, p: [-20, -50, 30], q: [16, -60, 10], e: 5 }, at: { r: .3, n: [60, 54], f: [56, 52], t: 36, p: [-36, -42, 44], q: [8, -62, 20], e: 1 } },
  // ----- lâminas -----
  corteDesce: { bate: 'a', ini: { hx: -6, t: -6, r: -1, n: [-10, -44], a: -140, f: [40, 20] }, at: { hx: 18, t: 20, r: .9, n: [66, 40], a: 34, f: [-10, 36], q: [50, 0, 0], p: [-36, -1, 18] }, fim: { n: [50, 66], a: 68, t: 24 } },
  corteSobe: { bate: 'a', ini: { hx: -2, hy: -92, t: 18, r: -1, n: [-20, 62], a: 150, f: [34, 22] }, at: { hx: 16, t: -2, r: .85, n: [68, -24], a: -42, f: [-6, 38], q: [46, 0, 0] }, fim: { n: [44, -56], a: -104, t: -8 } },
  estocada: { bate: 'a', ini: { hx: -18, t: -4, r: -1, n: [-24, 28], a: -2, f: [46, 14], e: 5 }, at: { hx: 36, hy: -90, t: 21, r: 1, n: [94, 14], a: 0, f: [-36, 18], q: [74, 0, 0], p: [-44, -1, 24], e: 1 } },
  corteGiro: { bate: 'a', ini: { hx: -10, hy: -92, t: 12, r: -1, n: [-36, 26], a: 172, e: 5 }, at: { hx: 24, hy: -92, t: 13, r: 1, n: [80, 24], a: 6, f: [-30, 30], q: [58, 0, 0], p: [-40, -1, 20], e: 1 }, fim: { n: [40, 34], a: 84, r: .6 } },
  corteLua: { bate: 'a', ini: { hy: -70, t: 30, r: -1, n: [-16, 66], a: 140, f: [34, 24], e: 5 }, at: { hy: -114, t: -14, r: .9, k: -12, n: [40, -64], a: -78, f: [-18, 38], p: [-20, -8, 34], e: 1 }, fim: { n: [10, -70], a: -128 } },
  varreBaixo: { bate: 'a', ini: { hx: -8, hy: -58, t: 20, r: -1, n: [-30, 44], a: 176, f: [30, 34] }, at: { hx: 2, hy: -56, t: 26, r: .9, n: [64, 66], a: 12, f: [-10, 40], q: [44, 0, 0], p: [-38, 0, 10] } },
  corte2: { bate: 'a2', ini: { hx: 4, t: 14, r: .8, f: [-6, -36], a2: -150, n: [20, 50] }, at: { hx: 22, t: 16, r: -1, f: [78, 34], a2: 26, n: [-10, 40], a: 60, q: [54, 0, 0] }, fim: { f: [60, 58], a2: 60 } },
  cruz: { bate: 'a', ini: { hx: -8, t: -8, r: 0, n: [-20, -30], f: [30, -46], a: -150, a2: -120, e: 5 }, at: { hx: 28, hy: -92, t: 24, r: .2, n: [70, 30], f: [74, 14], a: 34, a2: -30, q: [62, 0, 0], p: [-42, -1, 20], e: 1 }, fim: { n: [40, 56], f: [66, 44], a: 70, a2: 40 } },
  aereoCorte: { bate: 'a', ini: { t: 0, r: -1, n: [-14, -40], a: -140, f: [36, 20], p: [-20, -44, 30], q: [14, -60, 10] }, at: { t: 26, r: 1, n: [70, 36], a: 24, f: [-14, 26], p: [-30, -36, 36], q: [16, -60, 10] }, fim: { n: [54, 62], a: 64 } },
  aereoEsmaga: { bate: 'a', ini: { t: -20, r: -.4, n: [-10, -58], a: -165, f: [6, -50], p: [-14, -54, 30], q: [18, -64, 0], e: 5 }, at: { t: 38, r: .5, n: [58, 58], a: 64, f: [40, 50], p: [-40, -44, 50], q: [6, -66, 20], e: 1 } },
  // ----- armas pesadas e hastes -----
  varre: { bate: 'a', ini: { hx: -10, t: -4, r: -1, n: [-26, 30], a: 186, d: .4 }, at: { hx: 18, t: 18, r: .9, n: [54, 40], a: 2, d: .5, q: [50, 0, 0], p: [-38, -1, 16] }, fim: { n: [30, 48], a: 58 } },
  esmaga: { bate: 'a', ini: { hx: -12, hy: -106, t: -18, r: -.4, n: [-8, -48], a: -150, d: 1, e: 5 }, at: { hx: 28, hy: -78, t: 36, r: .6, n: [64, 44], a: 30, d: 1, q: [64, 0, 0], p: [-48, -1, 26], e: 1 } },
  sobePesado: { bate: 'a', ini: { hy: -78, t: 26, r: -1, n: [-12, 64], a: 146, d: .5, e: 5 }, at: { hy: -110, t: -14, r: .7, n: [46, -26], a: -66, d: 1, q: [38, 0, 0], e: 1 }, fim: { n: [16, -46], a: -112 } },
  lanca: { bate: 'a', ini: { hx: -12, t: 0, r: -1, n: [-36, 34], a: -4 }, at: { hx: 26, hy: -94, t: 16, r: .7, n: [54, 20], a: -2, q: [62, 0, 0], p: [-40, 0, 14] } },
  cabo: { bate: 'f', ini: { n: [-14, 30], a: 170, d: 0 }, at: { hx: 14, t: 15, r: -1, f: [78, 6], n: [-10, 48], a: 168, d: 0, q: [48, 0, 0] } },
  // ----- armas de fogo -----
  coronhada: { bate: 'n', ini: { hx: -4, n: [-10, 30], a: -60, t: -4 }, at: { hx: 16, t: 16, r: .8, n: [60, 14], a: -96, q: [50, 0, 0] } },
  tiroCurto: { bate: 'a', alem: 120, ini: { n: [14, 22], a: -10, t: 2 }, at: { n: [32, 14], a: -2, hx: -8, t: -8, k: 4 } },
  tiroForte: { bate: 'a', alem: 190, ini: { n: [18, 26], a: 0, t: 8, hy: -94, e: 5 }, at: { n: [28, 10], a: -6, hx: -20, t: -16, k: 8, p: [-50, 0, 0], e: 1 } },
  tiroCima: { bate: 'a', alem: 40, sobeMais: 70, ini: { n: [16, 40], a: 10, t: 10, hy: -80 }, at: { n: [28, -18], a: -58, t: -12, k: -10 } },
  tiroBaixo: { bate: 'a', alem: 70, desceMais: 60, ini: { n: [10, 0], a: -30, t: -4, p: [-16, -54, 30], q: [18, -62, 0] }, at: { n: [36, 36], a: 52, t: 10, p: [-24, -58, 40], q: [12, -72, 10] } },
  // ----- magia -----
  palma: { bate: 'n', alem: 34, energia: 1, ini: { hx: -6, t: -4, r: -1, n: [-10, 24], f: [34, 26], m: 1 }, at: { hx: 12, t: 13, r: .9, n: [86, 6], f: [0, 30], q: [40, 0, 0], a: -10, m: 1 } },
  gestoLado: { bate: 'f', alem: 36, energia: 1, ini: { t: 10, r: .7, f: [-4, 44], n: [20, 40], m: 1 }, at: { hx: 10, t: 6, r: -1, f: [84, -6], n: [-8, 40], q: [40, 0, 0], m: 1 } },
  duasPalmas: { bate: 'n', alem: 54, energia: 1, ini: { hx: -14, t: -10, r: -.4, n: [-12, 30], f: [4, 34], m: 1, e: 5 }, at: { hx: 22, t: 22, r: .1, n: [84, 18], f: [82, 6], q: [58, 0, 0], p: [-38, -1, 18], a: -20, m: 1, e: 1 } },
  erupcao: { bate: 'n', alem: 44, sobeMais: 40, energia: 1, ini: { n: [20, 64], f: [34, 64], hy: -78, t: 24, m: 1, e: 5 }, at: { n: [32, -60], f: [48, -56], hy: -110, t: -12, k: -10, m: 1, e: 1 } },
  palmaAr: { bate: 'n', alem: 30, energia: 1, ini: { t: 0, r: -1, n: [-14, 20], p: [-16, -46, 30], q: [16, -60, 6], m: 1 }, at: { t: 24, r: .9, n: [78, 34], f: [4, 26], p: [-26, -40, 34], q: [16, -62, 10], a: 20, m: 1 } },
  // ----- chicote -----
  chicoteCurto: { bate: 'a', ini: { n: [-10, -20], a: -120, r: -1 }, at: { hx: 6, t: 10, r: .8, n: [66, 12], a: 6 }, estica: .72 },
  chicoteLado: { bate: 'a', ini: { n: [-10, 60], a: 130, r: -1, t: 14 }, at: { hx: 8, t: 2, r: .8, n: [66, -6], a: -14 }, estica: .8 },
  chicote: { bate: 'a', ini: { n: [-32, -32], a: -160, r: -1, t: -10, e: 5 }, at: { hx: 14, t: 16, r: .9, n: [78, 12], a: 2, q: [52, 0, 0], e: 1 }, estica: 1 },
  chicoteSobe: { bate: 'a', ini: { n: [-10, 60], a: 140, t: 22, hy: -80, r: -1 }, at: { n: [40, -48], a: -74, t: -10, r: .7 }, estica: .8 },
  chicoteAr: { bate: 'a', ini: { n: [-20, -40], a: -140, r: -1, p: [-16, -46, 30], q: [16, -60, 6] }, at: { n: [66, 34], a: 30, t: 20, r: .8, p: [-26, -40, 34], q: [16, -62, 10] }, estica: .8 },
  // ----- arremesso -----
  pega: { bate: 'f', ini: { hx: 4, t: 6, r: -.4, f: [20, 24], n: [10, 30] }, at: { hx: 22, t: 14, r: 0, f: [74, 8], n: [66, 20], q: [54, 0, 0], m: 1 } },
  joga: { bate: 'n', ini: { hx: 10, t: 14, f: [56, 6], n: [50, 14], q: [44, 0, 0] }, at: { hx: -14, t: -24, r: 0, f: [-36, -30], n: [-28, -34], q: [30, 0, 0], p: [-46, 0, 0], e: 1 } }
};

// Golpes comuns de cada estilo
const ESTILOS = {
  punho: { L1: 'jab', L2: 'direto', L3: 'gancho', F: 'socoForte', FB: 'upper', LB: 'rasteira', AL: 'aereoSoco', AF: 'aereoMartelo', v: 1, d: 1 },
  chute: { L1: 'chuteBaixo', L2: 'jab', L3: 'chuteMedio', F: 'chuteGiro', FB: 'chuteSobe', LB: 'rasteira', AL: 'chuteAereo', AF: 'machadoAr', v: 1.05, d: .97 },
  espada: { L1: 'corteDesce', L2: 'corteSobe', L3: 'corteGiro', F: 'estocada', FB: 'corteLua', LB: 'varreBaixo', AL: 'aereoCorte', AF: 'aereoEsmaga', v: 1, d: 1 },
  duplas: { L1: 'corteDesce', L2: 'corte2', L3: 'corteSobe', F: 'cruz', FB: 'corteLua', LB: 'varreBaixo', AL: 'aereoCorte', AF: 'aereoEsmaga', v: 1.1, d: .92 },
  pesada: { L1: 'cabo', L2: 'varre', L3: 'sobePesado', F: 'esmaga', FB: 'sobePesado', LB: 'varreBaixo', AL: 'aereoCorte', AF: 'aereoEsmaga', v: .84, d: 1.16 },
  haste: { L1: 'lanca', L2: 'varre', L3: 'corteSobe', F: 'esmaga', FB: 'corteLua', LB: 'varreBaixo', AL: 'aereoCorte', AF: 'aereoEsmaga', v: .95, d: 1.02 },
  arma: { L1: 'coronhada', L2: 'chuteMedio', L3: 'tiroCurto', F: 'tiroForte', FB: 'tiroCima', LB: 'rasteira', AL: 'chuteAereo', AF: 'tiroBaixo', v: .96, d: 1 },
  magia: { L1: 'palma', L2: 'gestoLado', L3: 'duasPalmas', F: 'duasPalmas', FB: 'erupcao', LB: 'rasteira', AL: 'palmaAr', AF: 'aereoMartelo', v: .98, d: .98 },
  garra: { L1: 'garraN', L2: 'garraF', L3: 'gancho', F: 'garraDupla', FB: 'upper', LB: 'rasteira', AL: 'aereoSoco', AF: 'aereoMartelo', v: 1.03, d: 1.02 },
  corrente: { L1: 'chicoteCurto', L2: 'chicoteLado', L3: 'chuteMedio', F: 'chicote', FB: 'chicoteSobe', LB: 'rasteira', AL: 'chicoteAr', AF: 'machadoAr', v: .97, d: .96 },
  velho: { L1: 'corteDesce', L2: 'corteSobe', L3: 'joelho', F: 'corteGiro', FB: 'corteLua', LB: 'varreBaixo', AL: 'aereoCorte', AF: 'aereoEsmaga', v: 1.02, d: .98 }
};

// Gestos dos especiais (mesmo formato dos golpes)
const GESTOS = {
  corte: { bate: 'a', ini: { hx: -12, t: -8, r: -1, n: [-24, -34], a: -165, e: 5 }, at: { hx: 24, t: 20, r: 1, n: [78, 26], a: 14, f: [-20, 34], q: [58, 0, 0], p: [-40, -1, 20], e: 1 }, fim: { n: [54, 56], a: 60 } },
  corteSobe: { bate: 'a', ini: { hx: -4, hy: -80, t: 24, r: -1, n: [-20, 66], a: 150, e: 5 }, at: { hx: 14, hy: -108, t: -10, r: .9, n: [54, -48], a: -62, f: [-14, 38], e: 1 } },
  corteDuplo: { bate: 'a', ini: { hx: -10, t: -6, r: 0, n: [-22, -26], f: [26, -44], a: -150, a2: -130, e: 5 }, at: { hx: 28, t: 24, r: .3, n: [74, 34], f: [78, 10], a: 30, a2: -20, q: [62, 0, 0], p: [-42, -1, 20], e: 1 }, fim: { n: [46, 58], f: [60, 46], a: 66, a2: 40 } },
  chao: { bate: 'n', ini: { hx: -4, hy: -104, t: -8, n: [10, -44], f: [30, -40], a: -110, e: 5 }, at: { hx: 10, hy: -62, t: 44, k: -14, n: [44, 72], f: [30, 60], a: 62, q: [48, 0, 0], p: [-38, -1, 30], e: 1, m: 1 } },
  arremessa: { bate: 'n', ini: { hx: -12, t: -14, r: -1, n: [-34, -24], f: [40, 10], a: -150, e: 5 }, at: { hx: 20, t: 22, r: 1, n: [86, 8], f: [-20, 34], a: -6, q: [54, 0, 0], p: [-38, -1, 22], e: 1, m: 1 } },
  invoca: { ini: { hx: 0, t: 0, n: [20, 40], f: [30, 40], a: -80, e: 5 }, at: { hx: 0, t: 6, k: 6, n: [32, 14], f: [36, 12], a: -90, e: 5, m: 1 } },
  martela: { bate: 'a', ini: { hx: -12, hy: -108, t: -20, r: -.4, n: [-10, -52], f: [6, -48], a: -160, d: 1, e: 5 }, at: { hx: 24, hy: -72, t: 40, r: .5, n: [62, 54], f: [50, 56], a: 48, d: 1, q: [60, 0, 0], p: [-46, -1, 26], e: 1 } },
  rola: { ini: { hy: -70, t: 40, n: [30, 40], f: [40, 40], e: 5 }, at: { hy: -58, t: 78, k: 40, n: [36, 46], f: [40, 40], p: [-8, -30, 30], q: [18, -34, 20], e: 5 } },
  defende: { ini: { hx: -6, t: 0, n: [24, 14], f: [36, 6], a: 100, d: 1 }, at: { hx: -10, hy: -96, t: -6, r: 0, n: [36, 4], f: [46, -4], a: 96, a2: 84, d: 1, q: [36, 0, 0], p: [-44, 0, 0], e: 5 } },
  ergue: { bate: 'n', ini: { hy: -90, t: 16, n: [20, 60], f: [34, 58], a: 60, e: 5, m: 1 }, at: { hy: -108, t: -10, k: -12, n: [26, -62], f: [46, -58], a: -88, e: 1, m: 1 } },
  sopra: { ini: { hx: -10, t: -12, k: -10, n: [10, 30], f: [24, 26], a: -50, e: 5 }, at: { hx: 14, t: 17, k: 6, n: [34, 8], f: [42, 4], a: -30, q: [46, 0, 0], e: 6 } },
  mergulha: { bate: 'q', ini: { hy: -80, t: 16, n: [0, 40], f: [30, 40], e: 5 }, at: { t: 20, n: [-34, 10], f: [-20, -10], q: [46, -6, 24], p: [-20, -60, 40], a: 120, e: 1 } },
  toca: { ini: { t: -4, n: [40, 20], a: 141, f: [20, 40], d: 0, e: 5 }, at: { t: 10, k: 8, n: [40, 20], a: 141, f: [6, 62], d: 0, e: 1 } },
  conjura: { bate: 'n', ini: { t: -6, r: -.8, n: [-4, 30], f: [20, 34], a: -70, e: 5, m: 1 }, at: { hx: 8, t: 10, r: .8, n: [76, -2], f: [4, 34], a: -24, q: [40, 0, 0], e: 1, m: 1 } },
  duasMaos: { bate: 'n', ini: { hx: -16, hy: -92, t: -10, r: -.2, n: [-16, 34], f: [0, 38], a: -120, e: 5, m: 1 }, at: { hx: 18, hy: -94, t: 20, r: .1, n: [82, 18], f: [80, 4], a: -14, q: [58, 0, 0], p: [-40, -1, 18], e: 1, m: 1 } },
  socoForte: { bate: 'n', ini: { hx: -24, hy: -88, t: -16, r: -1, n: [-48, 8], f: [48, 4], a: 160, q: [40, 0, 0], p: [-46, 0, 0], e: 5 }, at: { hx: 40, hy: -86, t: 33, r: 1, n: [94, 14], f: [-28, 34], a: -10, q: [76, 0, 0], p: [-52, -2, 34], e: 1 } },
  estoca: { bate: 'a', ini: { hx: -22, hy: -92, t: -6, r: -1, n: [-32, 26], a: 0, f: [48, 12], e: 5 }, at: { hx: 38, hy: -86, t: 23, r: 1, n: [94, 14], a: 0, f: [-38, 16], q: [76, 0, 0], p: [-48, -2, 28], e: 1 } },
  poder: { ini: { hy: -80, t: 18, n: [16, 48], f: [40, 48], a: 60, e: 5 }, at: { hy: -92, t: -5, r: 0, k: -14, n: [-36, 50], f: [46, 52], a: 40, a2: 30, q: [46, 0, 0], p: [-48, 0, 0], e: 1 } },
  atira: { bate: 'a', ini: { n: [16, 24], a: -2, t: 6, hy: -96, e: 5 }, at: { n: [26, 10], a: -6, hx: -16, t: -14, k: 8, p: [-48, 0, 0], e: 1 } },
  agarra: { bate: 'n', ini: { hx: -10, t: -4, r: -1, n: [-20, 10], f: [30, 20], e: 5 }, at: { hx: 34, hy: -88, t: 24, r: .8, n: [88, 6], f: [70, 24], q: [70, 0, 0], p: [-46, -1, 26], e: 1, m: 1 } },
  giraCorpo: { bate: 'n', giro: .52, ini: { hy: -94, t: 8, n: [10, 30], f: [20, 30], e: 5 }, at: { hy: -102, t: 0, r: 0, n: [66, 12], f: [-66, 14], a: 0, a2: 180, p: [-14, 0, 0], q: [14, 0, 0], e: 1, m: 1 } },
  gira: { bate: 'a', giro: .6, ini: { hy: -92, t: 10, n: [-30, 30], a: 170, a2: 160, e: 5 }, at: { hy: -98, t: 2, r: 0, n: [70, 22], f: [-60, 22], a: 0, a2: 180, p: [-18, 0, 0], q: [18, 0, 0], e: 1 } },
  chuteVoa: { bate: 'q', ini: { hy: -84, t: 16, n: [-10, 40], f: [20, 40], e: 5 }, at: { hy: -98, t: -22, k: 10, q: [100, -92, -20], p: [-6, -76, 40], n: [-40, 30], f: [10, 30], a: 140, e: 1 } },
  chicoteia: { bate: 'a', estica: 1, ini: { hx: -8, n: [-34, -34], a: -165, r: -1, t: -12, e: 5 }, at: { hx: 16, t: 17, r: .9, n: [80, 12], a: 2, q: [54, 0, 0], p: [-38, -1, 16], e: 1 } },
  palma: { bate: 'n', ini: { hx: -16, hy: -92, t: -8, r: -1, n: [-26, 26], f: [44, 14], a: -110, e: 5, m: 1 }, at: { hx: 22, hy: -94, t: 16, r: 1, n: [92, 4], f: [-14, 34], a: -6, q: [60, 0, 0], p: [-42, -1, 20], e: 1, m: 1 } },
  puxa: { bate: 'n', ini: { hx: 16, t: 20, n: [78, 10], f: [84, 4], q: [50, 0, 0], e: 5 }, at: { hx: -24, hy: -86, t: -24, n: [4, 34], f: [16, 28], q: [40, 0, 0], p: [-54, 0, 0], e: 1 } },
  investe: { bate: 'n', ini: { hx: -14, hy: -80, t: 24, r: -.8, n: [-24, 30], f: [30, 30], a: 100, e: 5 }, at: { hx: 20, hy: -84, t: 42, r: .9, n: [82, 18], f: [-44, 26], a: 0, a2: 0, q: [58, -6, 0], p: [-66, -22, 60], e: 1 } }
};

// Movimentos do corpo que não são golpes
const CORPO = {
  agacha: { hy: -60, t: 20, w: 10, n: [30, 36], f: [48, 28], p: [-36, 0, 0], q: [32, 0, 0] },
  guarda: { hx: -8, hy: -97, t: -2, w: 6, r: 0, k: 6, n: [36, 6], f: [46, 0], a: 98, a2: 88, d: 1, e: 5 },
  guardaBaixa: { hy: -60, t: 12, w: 10, r: 0, k: 6, n: [38, 12], f: [48, 6], a: 98, a2: 88, d: 1, e: 5 },
  sobe: { hy: -108, t: 6, n: [-10, 44], f: [30, 20], p: [-24, -10, 50], q: [22, -34, 10], a: 110 },
  topo: { hy: -100, t: 10, n: [-22, 20], f: [40, 14], p: [-22, -44, 40], q: [18, -60, 10], a: 130 },
  desce: { hy: -104, t: 2, n: [-20, -10], f: [44, -12], p: [-20, -20, 30], q: [24, -16, 10], a: -110 },
  pousa: { hy: -70, t: 18, n: [10, 50], f: [40, 40] },
  corre: { hy: -90, t: 34, w: 6, k: -10, r: .3, n: [-34, 34], f: [-22, 44], a: 160, a2: 160, d: 0 },
  recua: { hy: -98, t: -16, w: 4, n: [30, 30], f: [44, 20], p: [-20, -14, 20], q: [40, -22, -10] },
  esquiva: { hy: -74, t: -26, w: 0, k: 10, n: [-16, 30], f: [30, 36], p: [-46, 0, 0], q: [30, 0, -10], a: 120 },
  danoAlto: { hx: -12, t: -24, w: -6, k: -22, r: -.4, n: [10, 60], f: [36, 56], p: [-44, 0, 0], q: [26, 0, 0], a: 70, a2: 70, d: 0, e: 2 },
  danoBaixo: { hx: -10, hy: -92, t: 34, w: 12, k: 14, r: .2, n: [36, 50], f: [40, 44], p: [-46, 0, 0], q: [22, 0, 0], a: 90, a2: 90, d: 0, e: 2 },
  danoForte: { hx: -20, hy: -94, t: -34, w: -10, k: -30, r: -.9, n: [30, -10], f: [52, 10], p: [-54, 0, 0], q: [20, -4, -16], a: -20, a2: -60, d: 0, e: 2 },
  voa: { g: -62, t: -18, w: -8, k: -20, r: -.4, n: [44, -20], f: [56, -10], p: [-20, -14, 30], q: [26, -30, 10], a: -30, a2: -50, d: 0, e: 2 },
  cai: { g: -88, hy: -30, t: -10, k: -10, n: [30, -34], f: [44, -30], p: [-26, 20, 30], q: [20, 10, 10], a: -20, a2: -20, d: 0, e: 2 },
  deitado: { g: -90, hy: -17, t: 0, w: 0, k: 6, r: -.2, n: [-20, 46], f: [24, 50], p: [-14, 82, -10], q: [10, 82, 0], a: 100, a2: 80, d: 0, e: 4 },
  levanta: { hy: -48, t: 46, w: 10, k: -6, n: [30, 60], f: [44, 50], p: [-30, 0, 0], q: [24, 0, 0], a: 70, d: 0, e: 5 },
  tonto: { hy: -96, t: 12, w: 10, k: 16, n: [10, 66], f: [30, 62], p: [-26, 0, 0], q: [26, 0, 0], a: 80, a2: 80, d: 0, e: 2 },
  preso: { hy: -100, t: 4, w: 0, k: -8, r: 0, n: [-6, 58], f: [16, 58], p: [-12, 0, 0], q: [12, 0, 0], a: 84, a2: 84, d: 0, e: 2 },
  agarrado: { hy: -110, t: -6, k: 12, n: [16, 10], f: [22, 8], p: [-14, -16, 40], q: [10, -22, 30], a: 80, d: 0, e: 2 },
  carrega: { hy: -84, t: 8, w: 8, r: 0, k: -4, n: [-22, 44], f: [44, 44], a: 70, a2: 70, p: [-44, 0, 0], q: [42, 0, 0], e: 5 }
};
// Comemorações: escolhidas pelo estilo
const VITORIAS = {
  punho: { hy: -106, t: -6, k: -8, n: [22, -70], f: [-24, 56], p: [-22, 0, 0], q: [22, 0, 0], e: 3 },
  chute: { hy: -106, t: -4, k: -6, n: [-26, 54], f: [30, -66], p: [-18, 0, 0], q: [20, 0, 0], e: 3 },
  espada: { hy: -106, t: -4, n: [40, -30], a: -70, f: [-22, 54], p: [-20, 0, 0], q: [20, 0, 0], e: 0 },
  duplas: { hy: -106, t: -2, n: [-30, 26], a: -120, f: [50, 14], a2: -60, p: [-22, 0, 0], q: [22, 0, 0], e: 3 },
  pesada: { hy: -106, t: -4, n: [16, 20], a: -140, f: [-20, 56], d: 0, p: [-26, 0, 0], q: [24, 0, 0], e: 3 },
  haste: { hy: -106, t: 0, n: [34, 10], a: -88, f: [-20, 56], d: 0, p: [-22, 0, 0], q: [20, 0, 0], e: 0 },
  arma: { hy: -106, t: -4, n: [24, 6], a: -72, f: [36, 40], d: 0, p: [-24, 0, 0], q: [22, 0, 0], e: 3 },
  magia: { hy: -108, t: -4, k: -6, n: [20, -50], f: [46, -44], a: -84, p: [-14, 0, 0], q: [14, 0, 0], m: 1, e: 0 },
  garra: { hy: -102, t: -10, k: -14, r: 0, n: [-40, -20], f: [50, -30], p: [-34, 0, 0], q: [34, 0, 0], m: 1, e: 1 },
  corrente: { hy: -106, t: -2, n: [-26, 40], a: 60, f: [30, 34], p: [-22, 0, 0], q: [22, 0, 0], e: 3 },
  velho: { hy: -104, t: 6, n: [40, 44], a: 82, f: [34, 40], p: [-14, 0, 0], q: [14, 0, 0], e: 0 }
};

// ---------- montagem ----------
const _poseCache = new Map();
function poseBase(def) {
  let b = _poseCache.get(def.id);
  if (!b) { b = pose(POSE0, poseParada(def)); _poseCache.set(def.id, b); }
  return b;
}
// Pose de um golpe no instante t: I preparo, A impacto, R volta.
function poseGolpe(base, M, t, I, A, R, S) {
  const ini = M._i && M._b === base ? M._i : (M._b = base, M._i = pose(base, M.ini)), at = M._a && M._ab === base ? M._a : (M._ab = base, M._a = pose(base, M.at)), fim = M.fim ? (M._fb === base ? M._f : (M._fb = base, M._f = pose(at, M.fim))) : at;
  if (t < I) {
    const c = Math.max(1, I * .62);
    if (t < c) return misturaPose(base, ini, saiRapido(lim(t / c, 0, 1)), S);
    return misturaPose(ini, at, entraRapido(lim((t - c) / Math.max(1, I - c), 0, 1)), S);
  }
  if (t < I + A) return misturaPose(at, fim, M.fim ? suave((t - I) / A) : 0, S);
  return misturaPose(fim, base, suave(lim((t - I - A) / Math.max(1, R), 0, 1)), S);
}

// Caixa de alcance de um golpe, calculada do próprio desenho (assim o que se vê é o que acerta).
function caixaGolpe(def, K, M) {
  const base = poseBase(def), at = pose(base, M.at), arma = ARMAS[def.arma || 'nenhuma'], fim = M.fim ? pose(at, M.fim) : null;
  let x0 = 0, y0 = 1e9, x1 = 0, y1 = -1e9;
  for (const P of fim ? [at, misturaPose(at, fim, .45, {})] : [at]) {
    const S = montaEsqueleto(P, K, arma), pts = [];
    const ponta = (W, m, a) => { let f = W.fio; if (W.elastica) f = [20, 20 + 132 * (M.estica || 1)]; const g = gira(f[1], 0, a * RAD), h = gira(f[0], 0, a * RAD); pts.push([m[0] + g[0], m[1] + g[1]], [m[0] + h[0], m[1] + h[1]]); };
    if (M.bate === 'n') pts.push(S.MN, S.EN); else if (M.bate === 'f') pts.push(S.MF, S.EF);
    else if (M.bate === 'p') pts.push(S.AN, S.KN); else if (M.bate === 'q') pts.push(S.AF, S.KF);
    else if (M.bate === 'a2') ponta(ARMAS[def.arma2 || def.arma || 'nenhuma'], S.MF, P.a2); else ponta(arma, S.MN, P.a);
    for (const p of pts) { x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  }
  const e = K.esc, pinca = def.ap.bracoEspecial && M.bate === 'n' ? { pinca: 52, pedra: 22, exo: 16, coral: 14 }[def.ap.bracoEspecial.t] || 4 : 0;
  const pe = M.bate === 'p' || M.bate === 'q' ? 22 : 0; // o pé passa do tornozelo
  return { x0: -10, x1: Math.max(96, (x1 + pe) * e + 16) + (M.alem || 0) + pinca, y0: y0 * e - 26 - (M.sobeMais || 0), y1: y1 * e + 26 + (M.desceMais || 0) };
}
