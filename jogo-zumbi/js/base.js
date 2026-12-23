'use strict';
/* Mais uma noite: utilidades usadas por todos os outros arquivos.
   Convenção de espaço: 1 unidade = 1 metro, y para cima, x para o leste, z para o sul.
   Um ângulo "giro" t aponta para (sen t, cos t) em (x, z), igual ao rotation.y do Three.js. */

const TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const limita = (v, a, b) => v < a ? a : v > b ? b : v;
const mistura = (a, b, t) => a + (b - a) * t;
const suave = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const amortece = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const difAngulo = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const amorteceAngulo = (a, b, k, dt) => a + difAngulo(a, b) * (1 - Math.exp(-k * dt));
const dist2 = (ax, az, bx, bz) => (ax - bx) * (ax - bx) + (az - bz) * (az - bz);
const dist = (ax, az, bx, bz) => Math.sqrt(dist2(ax, az, bx, bz));
const acaso = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const acasoInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const umDe = lista => lista[Math.floor(Math.random() * lista.length)];

/* Sorteio com semente: o mundo sai sempre igual para a mesma semente. */
function criaSorteio(semente) {
  let a = semente >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.entre = (x, y) => x + f() * (y - x);
  f.inteiro = (x, y) => x + Math.floor(f() * (y - x + 1));
  f.um = lista => lista[Math.floor(f() * lista.length)];
  f.chance = p => f() < p;
  return f;
}
function sementeDe(a, b = 0, c = 0) {
  let h = Math.imul(a ^ 0x9E3779B1, 0x85EBCA6B) ^ Math.imul((b + 7919) ^ 0xC2B2AE35, 0x27D4EB2F) ^ Math.imul((c + 104729) ^ 0x165667B1, 0x9E3779B1);
  h ^= h >>> 15; h = Math.imul(h, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16;
  return h >>> 0;
}
const acasoDe = (a, b, c) => sementeDe(a, b, c) / 4294967296;

/* Ruído de gradiente em 2D, de -1 a 1. */
const Ruido = (() => {
  const perm = new Uint8Array(512), r = criaSorteio(9127);
  const base = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
  for (let i = 0; i < 512; i++) perm[i] = base[i & 255];
  const gx = [1, -1, 1, -1, 1.41, -1.41, 0, 0], gy = [1, 1, -1, -1, 0, 0, 1.41, -1.41];
  const curva = t => t * t * t * (t * (t * 6 - 15) + 10);
  function em(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const u = curva(xf), v = curva(yf);
    const a = perm[perm[X] + Y] & 7, b = perm[perm[X + 1] + Y] & 7, c = perm[perm[X] + Y + 1] & 7, d = perm[perm[X + 1] + Y + 1] & 7;
    const p = mistura(gx[a] * xf + gy[a] * yf, gx[b] * (xf - 1) + gy[b] * yf, u);
    const q = mistura(gx[c] * xf + gy[c] * (yf - 1), gx[d] * (xf - 1) + gy[d] * (yf - 1), u);
    return mistura(p, q, v);
  }
  function camadas(x, y, n = 4) {
    let s = 0, amp = 1, tot = 0;
    for (let i = 0; i < n; i++) { s += em(x, y) * amp; tot += amp; amp *= .5; x = x * 2.03 + 17.1; y = y * 2.03 - 9.4; }
    return s / tot;
  }
  return { em, camadas };
})();

/* Três níveis de qualidade. O jogo escolhe um ao abrir e o jogador pode trocar nos ajustes. */
/* mp: milhões de pontos na tela; perto/longe: pedaços de 64 m; detalhe: textura do chão e das paredes; pos: brilho e cor na imagem pronta; corpos: quantos caem com física ao mesmo tempo */
const QUALIDADES = {
  batata: { nome: 'Batata (PC ou celular fraco)', dpr: 1, mp: .42, sombra: 0, sombraRaio: 30, perto: 1.1, longe: 3, nevoa: 1.95, zumbis: 46, grama: .12, luzes: 1, chuva: 130, lanternaSombra: false, detalhe: 0, pos: 0, corpos: 5, relva: 0 },
  leve: { nome: 'Leve', dpr: 1.5, mp: 1.15, sombra: 0, sombraRaio: 34, perto: 1.45, longe: 4.2, nevoa: 1.45, zumbis: 70, grama: .4, luzes: 1, chuva: 260, lanternaSombra: false, detalhe: 1, pos: 0, corpos: 8, relva: 0 },
  media: { nome: 'Média', dpr: 1.75, mp: 1.9, sombra: 1024, sombraRaio: 40, perto: 1.8, longe: 6, nevoa: 1.1, zumbis: 110, grama: .75, luzes: 2, chuva: 480, lanternaSombra: false, detalhe: 1, pos: 1, corpos: 13, relva: 13, relvaD: 6 },
  alta: { nome: 'Alta', dpr: 2, mp: 3.4, sombra: 2048, sombraRaio: 56, perto: 2.4, longe: 8, nevoa: .9, zumbis: 160, grama: 1, luzes: 3, chuva: 800, lanternaSombra: true, detalhe: 2, pos: 2, corpos: 22, relva: 20, relvaD: 9 },
  ultra: { nome: 'Ultra (placa de vídeo boa)', dpr: 2, mp: 5.4, sombra: 4096, sombraRaio: 74, perto: 2.9, longe: 11, nevoa: .74, zumbis: 220, grama: 1.5, luzes: 4, chuva: 1100, lanternaSombra: true, detalhe: 2, pos: 3, corpos: 32, relva: 25, relvaD: 11 },
};

let Q = QUALIDADES.media;   // a qualidade em uso; jogo.js troca
const TOQUE = matchMedia('(pointer: coarse)').matches;

/* Guarda no aparelho. Pode faltar ou falhar (aba privada), então nunca quebra o jogo. */
const Guarda = {
  le(chave) { try { const t = localStorage.getItem('maisumanoite.' + chave); return t ? JSON.parse(t) : null; } catch (e) { return null; } },
  grava(chave, valor) { try { localStorage.setItem('maisumanoite.' + chave, JSON.stringify(valor)); return true; } catch (e) { return false; } },
  apaga(chave) { try { localStorage.removeItem('maisumanoite.' + chave); } catch (e) { } },
};

const Ajustes = Object.assign({
  qualidade: 'auto', sensibilidade: 1, volume: .8, musica: .6, inverterY: false, tremor: !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches), fps: false,
}, Guarda.le('ajustes') || {});
const gravaAjustes = () => Guarda.grava('ajustes', Ajustes);

const horaTexto = h => { h = ((h % 24) + 24) % 24; const m = Math.floor(h * 60 + .01); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
