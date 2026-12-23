'use strict';
// Utilidades usadas pelo jogo inteiro: contas, cores e formas simples de canvas.

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const mist = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);
const saiRapido = t => 1 - (1 - t) * (1 - t) * (1 - t);
const entraRapido = t => t * t * t;
const elastico = t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const sorte = (a, b) => a + Math.random() * (b - a);
const sorteInt = (a, b) => Math.floor(sorte(a, b + 1));
const escolhe = l => l[Math.floor(Math.random() * l.length)];

// Gerador com semente: a luta usa este (repetível nos testes); o visual usa Math.random.
function semente(s) {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- cores ----------
const _rgb = new Map(), _mix = new Map(), _alfa = new Map();
function rgb(h) {
  let c = _rgb.get(h);
  if (!c) {
    let s = h.slice(1);
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    const n = parseInt(s, 16);
    c = [n >> 16 & 255, n >> 8 & 255, n & 255];
    _rgb.set(h, c);
  }
  return c;
}
function mescla(a, b, t) {
  const k = a + b + (t * 100 | 0);
  let r = _mix.get(k);
  if (!r) {
    const x = rgb(a), y = rgb(b);
    r = '#' + [0, 1, 2].map(i => Math.round(x[i] + (y[i] - x[i]) * t).toString(16).padStart(2, '0')).join('');
    _mix.set(k, r);
  }
  return r;
}
function alfa(h, a) {
  a = Math.round(lim(a, 0, 1) * 50) / 50;
  const k = h + a;
  let r = _alfa.get(k);
  if (!r) { const c = rgb(h); r = `rgba(${c[0]},${c[1]},${c[2]},${a})`; _alfa.set(k, r); }
  return r;
}
const sombra = h => mescla(h, '#1b1040', .36);
const luz = h => mescla(h, '#ffffff', .34);
const traco = h => mescla(h, '#0c0716', .82);
function claridade(h) { const c = rgb(h); return (c[0] * .299 + c[1] * .587 + c[2] * .114) / 255; }

// ---------- caminhos ----------
// Curva fechada suave que passa perto de todos os pontos.
function curvaFechada(c, p) {
  const n = p.length;
  c.beginPath();
  c.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  c.closePath();
}
function poligono(c, p, fecha = true) {
  c.beginPath();
  c.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
  if (fecha) c.closePath();
}
// Segmento afunilado (perna, braço, cabo).
function capsula(c, ax, ay, ra, bx, by, rb) {
  const t = Math.atan2(by - ay, bx - ax);
  c.beginPath();
  c.arc(ax, ay, ra, t + Math.PI / 2, t - Math.PI / 2);
  c.arc(bx, by, rb, t - Math.PI / 2, t + Math.PI / 2);
  c.closePath();
}
function bola(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }
function elipse(c, x, y, a, b, g = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), g, 0, TAU); }
function caixa(c, x, y, w, h, r = 0) {
  c.beginPath();
  if (!r) c.rect(x, y, w, h); else if (c.roundRect) c.roundRect(x, y, w, h, r); else { const q = Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); } // navegadores antigos não têm roundRect
}
function estrela(c, x, y, r1, r2, n, g = 0) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1, a = g + i * Math.PI / n;
    c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
}
// Preenche e contorna de uma vez.
function pinta(c, cor, linha, lw = 2.6) {
  if (linha) { c.strokeStyle = linha; c.lineWidth = lw; c.stroke(); }
  if (cor) { c.fillStyle = cor; c.fill(); }
}
function linha(c, x0, y0, x1, y1, cor, lw = 2) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = cor; c.lineWidth = lw; c.stroke();
}
function gira(x, y, g) { const c = Math.cos(g), s = Math.sin(g); return [x * c - y * s, x * s + y * c]; }

// Ruído suave 1D/2D para nuvens, montanhas e tremores.
function ruido(x, s = 0) {
  const h = n => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const i = Math.floor(x), f = x - i;
  return mist(h(i), h(i + 1), suave(f));
}
function relevo(x, s = 0) { return ruido(x, s) * .55 + ruido(x * 2.1, s + 7) * .28 + ruido(x * 4.7, s + 13) * .17; }

// Cria um canvas fora da tela (não existe nos testes em Node).
function tela(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}

// ---------- fio de pano (lenço, capa, rabo de cavalo) ----------
class Fio {
  constructor(n, passo) { this.n = n; this.passo = passo; this.p = []; for (let i = 0; i < n; i++) this.p.push({ x: 0, y: i * passo, a: 0, b: i * passo }); this.novo = true; }
  // x,y: onde prende; vx,vy: vento; peso: gravidade
  move(x, y, vx, vy, peso) {
    const p = this.p;
    if (this.novo || Math.abs(p[0].x - x) + Math.abs(p[0].y - y) > 260) {
      p.forEach((q, i) => { q.x = q.a = x + Math.sign(vx || -1) * i * this.passo * .4; q.y = q.b = y + i * this.passo * .9; });
      this.novo = false;
    }
    for (let i = 1; i < p.length; i++) {
      const q = p[i], nx = q.x + (q.x - q.a) * .9 + vx, ny = q.y + (q.y - q.b) * .9 + vy + peso;
      q.a = q.x; q.b = q.y; q.x = nx; q.y = ny;
    }
    for (let k = 0; k < 3; k++) {
      p[0].x = x; p[0].y = y;
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, f = (d - this.passo) / d;
        if (i === 1) { b.x -= dx * f; b.y -= dy * f; }
        else { a.x += dx * f * .5; a.y += dy * f * .5; b.x -= dx * f * .5; b.y -= dy * f * .5; }
      }
    }
  }
}
