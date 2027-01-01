// O bem-te-vi: mascote em pixel, desenhado para este app.
const CORES = { b: '#7A5230', y: '#F7C92B', k: '#2B2320', w: '#FFFFFF' };
const CORPO = [
  '....bbbbbbbb....',
  '...bbbyyyybbb...',
  '..wwwwwwwwwwww..',
  '..kkkkkkkkkkkk..',
  '..kkkkkkkkkkkk..',
  '..kkkkkkkkkkkk..',
  '..kkkkkkkkkkkk..',
  '..wwwwwwwwwwww..',
  '..wwwwwwwwwwww..',
  '..yyyyyyyyyyyy..',
  '..yyyyyyyyyyyy..',
  '..yyyyyyyyyyyy..',
  '...yyyyyyyyyy...',
];
const r = (x, y, l, a, cor, classe = '') => `<rect x="${x}" y="${y}" width="${l}" height="${a}" fill="${cor}"${classe && ` class="${classe}"`}/>`;

export function desenhar() {
  let corpo = '';
  CORPO.forEach((linha, y) => { for (const m of linha.matchAll(/([a-z])\1*/g)) corpo += r(m.index, y, m[0].length, 1, CORES[m[1]]); });
  return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
<g class="pes">${r(4, 13, 2, 2, CORES.b)}${r(10, 13, 2, 2, CORES.b)}</g>
<g class="corpo"><g class="asa esq">${r(0, 8, 2, 4, CORES.b)}</g><g class="asa dir">${r(14, 8, 2, 4, CORES.b)}</g>${corpo}
<g class="olhos">${r(4, 4, 1, 2, CORES.w)}${r(11, 4, 1, 2, CORES.w)}</g>
<g class="bico">${r(6, 8, 4, 1, CORES.k)}${r(7, 9, 2, 1, '#D9482B', 'boca')}${r(7, 9, 2, 1, CORES.k, 'bico-baixo')}</g></g></svg>`;
}
