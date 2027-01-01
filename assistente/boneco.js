// O laranjinha: mascote em pixel, desenhado e animado para este app.
// Os movimentos ficam em boneco.css: data-estado (o que está fazendo) e data-gesto (o que faz por um instante).
const C = { o: '#F28C38', s: '#D46F1E', k: '#2B2320', f: '#17507E' };
const r = (x, y, l, a, cor) => `<rect x="${x}" y="${y}" width="${l}" height="${a}" fill="${cor}"/>`;
const g = (classe, ...partes) => `<g class="${classe}">${partes.join('')}</g>`;

export function desenhar() {
  const corpo = r(3, 3, 10, 1, C.o) + r(2, 4, 12, 8, C.o) + r(2, 12, 12, 1, C.s);
  const fone = r(3, 2, 10, 1, C.f) + r(1, 3, 2, 1, C.f) + r(13, 3, 2, 1, C.f) + r(1, 4, 1, 1, C.f) + r(14, 4, 1, 1, C.f)
    + r(0, 5, 2, 3, C.f) + r(14, 5, 2, 3, C.f) + r(1, 8, 1, 2, C.f) + r(2, 9, 2, 1, C.f);
  const pes = [3, 6, 9, 12].map((x, i) => g(`pe pe${i % 2}`, r(x, 13, 1, 2, C.s)));
  const z = (x, y) => [[0, 0, 4], [2, 1, 1], [1, 2, 1], [0, 3, 4]].map(([a, b, l]) => r(x + a, y + b, l, 1, 'currentColor')).join('');
  return `<svg viewBox="-3 -4 22 19" shape-rendering="crispEdges" aria-hidden="true">${g('tudo',
    ...pes,
    g('corpo',
      g('braco esq', r(0, 10, 2, 2, C.o)), g('braco dir', r(14, 10, 2, 2, C.o)), corpo, fone,
      g('olhos', r(5, 6, 1, 2, C.k), r(10, 6, 1, 2, C.k)),
      g('olhos-feliz', r(4, 7, 1, 1, C.k), r(5, 6, 1, 1, C.k), r(6, 7, 1, 1, C.k), r(9, 7, 1, 1, C.k), r(10, 6, 1, 1, C.k), r(11, 7, 1, 1, C.k)),
      g('olhos-fechados', r(4, 7, 2, 1, C.k), r(10, 7, 2, 1, C.k)),
      g('boca', r(7, 9, 2, 1, C.k)), g('boca-aberta', r(7, 9, 2, 2, C.k)),
      g('gota', r(12, 7, 1, 2, '#6DB6E3'))))}
${g('bolinhas', r(4, -2, 2, 2, 'currentColor'), r(7, -2, 2, 2, 'currentColor'), r(10, -2, 2, 2, 'currentColor'))}
${g('ondas', r(17, 5, 1, 3, 'currentColor'), r(18.5, 4, 1, 5, 'currentColor'))}
<g class="sono" fill="currentColor">${g('z1', z(11, -2))}${g('z2', z(16, -5))}</g></svg>`;
}

const DURACAO = { oi: 2000, feliz: 1500, triste: 2600, passear: 4200, olhar: 2200, pular: 700 };
const SOZINHO = ['olhar', 'passear', 'pular', 'oi', 'olhar'];

// Dá vida ao boneco: gestos de vez em quando e soneca depois de um tempo parado.
export function animar(el, { soneca = 60000, intervalo = [5000, 11000] } = {}) {
  let fim, proximo, parado = Date.now();
  const agendar = () => { clearTimeout(proximo); proximo = setTimeout(vez, intervalo[0] + Math.random() * (intervalo[1] - intervalo[0])); };
  function gesto(nome) {
    clearTimeout(fim); delete el.dataset.gesto;
    if (!nome) return;
    void el.offsetWidth; // recomeça a animação do início
    el.dataset.gesto = nome;
    if (DURACAO[nome]) fim = setTimeout(() => { delete el.dataset.gesto; }, DURACAO[nome]);
  }
  function vez() {
    if (!document.hidden && el.dataset.estado === 'parado' && !el.dataset.gesto) gesto(Date.now() - parado > soneca ? 'dormir' : SOZINHO[Math.floor(Math.random() * SOZINHO.length)]);
    agendar();
  }
  function acordar() { parado = Date.now(); if (el.dataset.gesto === 'dormir') gesto('pular'); }
  agendar();
  return { gesto, acordar };
}
