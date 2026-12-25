import * as THREE from 'three';
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };

/* ---------- contas ---------- */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const ease = t => t * t * (3 - 2 * t);
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const easeIn = t => t * t * t;
export const smooth = (a, b, v) => ease(seg(v, a, b));
const N = new ImprovedNoise();
export const noise = (x, y, z) => N.noise(x, y, z);
export function fbm(x, y, z, o = 4) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * N.noise(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= .5; } return s; }
export function rng(seed = 1) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const C = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const small = Math.min(innerWidth, innerHeight) < 600;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Q = small ? .7 : 1;

/* ---------- palco ---------- */
export function stage(canvas, { fov = 30, exposure = 1, env = .38, shadow = true } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('sem3d'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = shadow; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = env;
  const camera = new THREE.PerspectiveCamera(fov, 1, .02, 200);
  const S = { renderer, scene, camera, w: 1, h: 1, canvas };
  S.resize = () => {
    const r = canvas.getBoundingClientRect(); S.w = r.width || innerWidth; S.h = r.height || innerHeight;
    renderer.setSize(S.w, S.h, false); camera.aspect = S.w / S.h; camera.updateProjectionMatrix();
  };
  S.resize();
  /* ponto da tela (px) -> mundo no plano z=0, com a câmera olhando para -z a partir de camZ */
  S.unit = camZ => 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camZ / S.h;
  S.toWorld = (x, y, camZ) => { const u = S.unit(camZ); return [(x - S.w / 2) * u, (S.h / 2 - y) * u]; };
  return S;
}
export function light(scene, { key = 0xfff1dd, ki = 2.4, pos = [4, 6, 5], fill = 0xbfd0ff, fi = .5, size = 6, map = 1024 } = {}) {
  const k = new THREE.DirectionalLight(key, ki); k.position.set(...pos); k.castShadow = true;
  k.shadow.mapSize.set(map, map); const c = k.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = .1; c.far = 40; k.shadow.bias = -.0006; k.shadow.normalBias = .02; k.shadow.radius = 6;
  const f = new THREE.DirectionalLight(fill, fi); f.position.set(-5, 2, 3);
  scene.add(k, k.target, f); return { key: k, fill: f };
}

/* ---------- rolagem: cada .ato tem progresso 0..1 ---------- */
export function scroller(frame) {
  const acts = [...document.querySelectorAll('[data-ato]')].map(el => ({ el, id: el.dataset.ato, top: 0, len: 1, p: 0, q: 0, on: false }));
  const map = Object.fromEntries(acts.map(a => [a.id, a]));
  let y = scrollY, t0 = performance.now(), first = true;
  const measure = () => { for (const a of acts) { const r = a.el.getBoundingClientRect(); a.top = r.top + scrollY; a.h = r.height; a.vh = a.el.querySelector('.tela')?.offsetHeight || innerHeight; a.len = Math.max(1, r.height - a.vh); } };
  addEventListener('resize', measure); addEventListener('load', measure); measure(); setTimeout(measure, 600);
  document.fonts?.ready.then(measure);
  const loop = t => {
    const dt = Math.min(.05, (t - t0) / 1000); t0 = t;
    const target = scrollY; y = first || calm || window.__seco ? target : lerp(y, target, 1 - Math.exp(-dt * 11)); if (Math.abs(target - y) < .3) y = target; first = false;
    for (const a of acts) { a.p = clamp((y - a.top) / a.len); a.q = (y + innerHeight - a.top) / (a.h + innerHeight); a.on = a.q > -.02 && a.q < 1.02; }
    frame({ t: t / 1000, dt, y, acts: map }); requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop); return { measure, map };
}

/* ajusta cada linha para ocupar a largura pedida, sem passar da altura máxima */
export function fit(lines) {
  const run = () => lines.forEach(([sel, w, hMax]) => { const e = document.querySelector(sel); if (!e) return; const t = e.style.transform; e.style.transform = 'none'; e.style.fontSize = '100px'; e.style.display = 'inline-block'; const r = e.getBoundingClientRect().width; e.style.display = ''; e.style.fontSize = Math.min(100 * innerWidth * w / r, document.documentElement.clientHeight * hMax) + 'px'; e.style.transform = t; });
  let lw = 0; const go = () => { if (innerWidth !== lw) { lw = innerWidth; run(); } }; go(); document.fonts?.ready.then(run); addEventListener('resize', go);
}

/* ---------- texturas ---------- */
export function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
let grainT;
export function grain() { /* relevo fino e repetível */
  return grainT ||= (() => {
    const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), T = Math.PI * 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = i / n * T, b = j / n * T, s = 1.9;
      const v = fbm(Math.cos(a) * s + 5, Math.sin(a) * s + Math.cos(b) * s, Math.sin(b) * s + 9, 5) + .5 * noise(Math.cos(a) * 7, Math.sin(a) * 7 + Math.cos(b) * 7, Math.sin(b) * 7);
      const k = (j * n + i) * 4, g = 128 + v * 150; im.data[k] = im.data[k + 1] = im.data[k + 2] = g; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  })();
}
const bump = (rx, ry) => { const t = grain().clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return t; };

/* ---------- malha deformada com cor por vértice ---------- */
export function shape(geo, fn, { seamU, seamV, su, sv } = {}) {
  const p = geo.attributes.position, uv = geo.attributes.uv, n = p.count, col = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i); const c = fn(v, uv.getX(i), uv.getY(i)); p.setXYZ(i, v.x, v.y, v.z); col.set(c, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const nm = geo.attributes.normal, join = (a, b) => { const x = nm.getX(a) + nm.getX(b), y = nm.getY(a) + nm.getY(b), z = nm.getZ(a) + nm.getZ(b), l = Math.hypot(x, y, z) || 1; nm.setXYZ(a, x / l, y / l, z / l); nm.setXYZ(b, x / l, y / l, z / l); };
  if (su) { const W = su + 1, H = sv + 1; if (seamU) for (let j = 0; j < H; j++) join(j * W, j * W + su); if (seamV) for (let i = 0; i < W; i++) join(i, sv * W + i); }
  geo.computeBoundingSphere(); return geo;
}
const crust = (o = {}) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .72, bumpMap: bump(6, 4), bumpScale: 1.6, sheen: .25, sheenRoughness: .6, sheenColor: 0xffc98a, ...o });
export const cast = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };

/* ---------- pão redondo: 0 = massa crua, 1 = assado ---------- */
const slash = (u, v) => { /* corte principal, em curva */
  const c = .2 * u * u - .17, t = 1 - Math.pow(Math.abs(u) / .8, 2.4); if (t <= 0) return [0, 0, 1];
  const w = .155 * Math.sqrt(t), d = v - c; return [smooth(w, w * .55, Math.abs(d)), Math.exp(-Math.pow((d + w) / .035, 2)) * t, d / w];
};
const leaves = (u, v) => { let m = 0; for (let i = 0; i < 5; i++) { const cx = -.44 + i * .22, cy = .36 + .2 * cx * cx, a = -.95, dx = u - cx, dy = v - cy, l = dx * Math.cos(a) + dy * Math.sin(a), s = -dx * Math.sin(a) + dy * Math.cos(a), t = 1 - Math.pow(Math.abs(l) / .15, 2); if (t > 0) m = Math.max(m, smooth(.024 * Math.sqrt(t) + .012, .004, Math.abs(s))); } return m; };
export function loafPoint(d, k) { /* d = direção unitária; devolve [raio-vetor xyz, cor] */
  const up = Math.max(0, d.y), n1 = fbm(d.x * 1.6 + 3, d.y * 1.6, d.z * 1.6, 3), n2 = fbm(d.x * 7, d.y * 7 + 4, d.z * 7, 4);
  const [cut, ear, side] = d.y > 0 ? slash(d.x, d.z) : [0, 0, 1], lf = d.y > 0 ? leaves(d.x, d.z) : 0;
  const R = k ? 1 + .06 * n1 + .022 * n2 : 1.06 + .035 * n1;
  let x = d.x * R, z = d.z * R, y = d.y > 0 ? Math.pow(up, .86) * (k ? .74 : .46) * (1 + .12 * n1) : d.y * (k ? .4 : .34);
  y = Math.max(y, -.3 + (k ? .02 * n1 : 0)); if (y < -.24) { x *= .97; z *= .97; }
  if (k) { y += -.05 * cut + .085 * ear - .022 * lf; z -= .03 * ear; } else { y -= .02 * cut + .008 * lf; }
  let c;
  if (k) {
    c = mix(C('#3a1606'), C('#a9591f'), clamp(.53 + n1 * .8 + n2 * .75 - up * .12)); c = mix(c, C('#d99447'), smooth(.1, -.35, d.y) * .5);
    const r = Math.hypot(d.x, d.z), ring = smooth(.0, .95, Math.sin(r * 38 + n1 * 5)) * smooth(.12, .5, up) * smooth(-.16, .3, n2 + n1 * .5); c = mix(c, C('#ecd9bd'), ring * .66 * (1 - cut));
    const op = mix(C('#c98440'), C('#ecc588'), clamp(.5 + n2 * 1.4 + side * .3)); c = mix(c, op, cut); c = mix(c, C('#e2b071'), lf * .8); c = mix(c, C('#2a0f04'), clamp(ear * .75));
  } else { c = mix(C('#e9d8b8'), C('#f6ebd3'), clamp(.5 + n1 + n2 * .5)); c = mix(c, C('#cdb58c'), cut * .55 + lf * .4); const f = smooth(.12, .3, n2) * up; c = mix(c, C('#fffaf0'), f * .7); }
  return [x, y, z, c];
}
export function loaf() {
  const su = Math.round(300 * Q), sv = Math.round(190 * Q), mk = k => shape(new THREE.SphereGeometry(1, su, sv), v => { const r = loafPoint(v, k); v.set(r[0], r[1], r[2]); return r[3]; }, { seamU: 1, su, sv });
  const raw = mk(0), done = mk(1);
  raw.morphAttributes.position = [done.attributes.position]; raw.morphAttributes.normal = [done.attributes.normal]; raw.morphAttributes.color = [done.attributes.color];
  const m = new THREE.Mesh(raw, crust()); m.updateMorphTargets(); m.bake = k => { m.morphTargetInfluences[0] = k; m.material.roughness = lerp(.9, .66, k); m.material.bumpScale = lerp(.3, 1.8, k); }; m.bake(1); return cast(m);
}
/* face cortada do pão, com o miolo desenhado; o alvéolo grande do centro é o portal */
export function crumb(portal = true) {
  const pts = [], n = 160, v = new THREE.Vector3(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; v.set(0, Math.sin(a), Math.cos(a)); const r = loafPoint(v, 1); if (i > 2 && i < n / 2) { const w = loafPoint(new THREE.Vector3(.3, v.y, v.z).normalize(), 1); r[1] = Math.min(r[1], w[1] + .02); } pts.push(new THREE.Vector2(r[2] * .995, r[1] * .995)); }
  for (let k = 0; k < 6; k++) for (let i = 1; i < n; i++) if (pts[i].y > .2) pts[i].y = Math.min(pts[i].y, (pts[i - 1].y + pts[i + 1].y) / 2 + .002);
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts), 1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1.1) / 2.2, (p.getY(i) + .5) / 1.5);
  const W = 2048, H = 1396, R = rng(7), holes = []; const px = (x, y) => [(x + 1.1) / 2.2 * W, H - (y + .5) / 1.5 * H];
  if (portal) holes.push([...px(.02, .22), 128, 104, .3]);
  for (let i = 0; i < 22000 && holes.length < 1100; i++) { const x = R() * W, y = R() * H, r = 5 + Math.pow(R(), 3.2) * 92, rr = [x, y, r * (1 + R() * .5), r * (.6 + R() * .35), (R() - .5) * 1.4]; if (holes.every(h => Math.hypot(h[0] - x, h[1] - y) > (h[2] + rr[2]) * .86 + 3)) holes.push(rr); }
  const map = canvasTex(W, H, c => {
    c.fillStyle = '#efd9b0'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) { c.fillStyle = R() > .5 ? 'rgba(255,244,215,.35)' : 'rgba(176,128,70,.17)'; c.beginPath(); c.arc(R() * W, R() * H, 1 + R() * 3.4, 0, 7); c.fill(); }
    holes.forEach(([x, y, a, b, r], i) => { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40 * 6.2832, w = 1 + .13 * noise(Math.cos(t) * 1.5 + i, Math.sin(t) * 1.5, i * .7); c.lineTo(Math.cos(t) * a * w, Math.sin(t) * b * w); } c.closePath();
      const g = c.createRadialGradient(-a * .1, b * .25, a * .1, 0, 0, a * 1.08), deep = i === 0 && portal; g.addColorStop(0, deep ? '#120903' : a > 40 ? '#8a5a2a' : '#b98a4e'); g.addColorStop(.62, deep ? '#1d0e05' : a > 40 ? '#b98548' : '#cfa468'); g.addColorStop(1, deep ? '#8e5c2b' : '#e8cd9b'); c.fillStyle = g; c.fill(); c.lineWidth = Math.min(7, 1.5 + a * .06); c.strokeStyle = 'rgba(255,246,222,.75)'; c.stroke(); c.restore(); });
    /* casca em volta */
    c.lineJoin = 'round'; [['rgba(150,88,36,.55)', 52], ['#8a4a1c', 30], ['#4a1f0a', 14]].forEach(([s, w]) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); pts.forEach(q => c.lineTo(...px(q.x, q.y))); c.closePath(); c.stroke(); });
  });
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: .95, bumpMap: map, bumpScale: 3 })); m.hole = new THREE.Vector3(.02, .22, 0); return m;
}

/* ---------- donut ---------- */
export function donut({ glaze = '#f3a9b8', dough = ['#c57a31', '#e8b069'], sprinkles = ['#fff4d8', '#7a2a1c', '#f5c04a', '#5fae9c', '#ffffff'], seed = 1, hi = 1 } = {}) {
  const g = new THREE.Group(), R = .68, r = .34, su = Math.round(150 * Q * hi), sv = Math.round(60 * Q * hi);
  const body = shape(new THREE.TorusGeometry(R, r, sv, su), (v, a, b) => {
    const t = a * 6.28318, f = b * 6.28318, n = fbm(Math.cos(t) * 1.4 + seed, Math.sin(t) * 1.4, Math.sin(f) + seed, 3), rr = r * (1 + n * .09), c = R + Math.cos(f) * rr; v.set(Math.cos(t) * c, Math.sin(t) * c, Math.sin(f) * rr * .86);
    const band = Math.exp(-Math.pow(Math.sin(f) / .2, 2)) * (Math.cos(f) > 0 ? 1 : .3); return mix(mix(C(dough[0]), C(dough[1]), clamp(.45 + n)), C('#f7dcab'), band * .75);
  }, { seamU: 1, seamV: 1, su, sv }); /* TorusGeometry: linhas = sv, colunas = su */
  g.add(new THREE.Mesh(body, crust({ bumpMap: bump(10, 3), bumpScale: .8 })));
  const edge = (t, s) => (s > 0 ? .02 : 0) - .42 * Math.pow(clamp(.5 + 1.1 * noise(Math.cos(t) * 2.3 + seed * 3, Math.sin(t) * 2.3, s * 2)), 1.4) + .1;
  const gl = new THREE.PlaneGeometry(1, 1, su, 26); shape(gl, (v, a, b) => {
    const t = a * 6.28318, f0 = edge(t, 1), f1 = Math.PI - edge(t, -1), f = lerp(f0, f1, b), lip = Math.pow(Math.sin(Math.PI * b), .32), n = fbm(Math.cos(t) * 1.4 + seed, Math.sin(t) * 1.4, Math.sin(f) + seed, 3), rr = r * (1 + n * .05) * .985 + .052 * lip, c = R + Math.cos(f) * rr; v.set(Math.cos(t) * c, Math.sin(t) * c, Math.sin(f) * rr * .87 + .004); return C(glaze);
  }, { seamU: 1, su, sv: 26 });
  g.add(new THREE.Mesh(gl, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .24, clearcoat: .8, clearcoatRoughness: .18, side: THREE.DoubleSide })));
  if (sprinkles) { const n = 130, im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.0125, .062, 3, 6), new THREE.MeshStandardMaterial({ roughness: .35 }), n), o = new THREE.Object3D(), q = rng(seed * 31), nn = new THREE.Vector3(), tt = new THREE.Vector3(); for (let i = 0; i < n; i++) { const t = q() * 6.28318, f = lerp(.55, 2.6, q()), rr = r + .058, c = R + Math.cos(f) * rr; o.position.set(Math.cos(t) * c, Math.sin(t) * c, Math.sin(f) * rr * .87 + .004); nn.set(Math.cos(t) * Math.cos(f), Math.sin(t) * Math.cos(f), Math.sin(f)); tt.set(q() - .5, q() - .5, q() - .5).cross(nn).normalize(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tt); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color(sprinkles[i % sprinkles.length])); } g.add(im); }
  return cast(g);
}

/* ---------- pãozinho francês ---------- */
export function paozinho(seed = 1, hi = 1) {
  const su = Math.round(170 * Q * hi), sv = Math.round(110 * Q * hi);
  const geo = shape(new THREE.SphereGeometry(1, su, sv), v => {
    const n = fbm(v.x * 2 + seed, v.y * 2, v.z * 2, 3), n2 = fbm(v.x * 9 + seed, v.y * 9, v.z * 9, 3), ax = Math.abs(v.x), taper = Math.pow(1 - Math.pow(ax, 2.6) * .55, .8);
    const t = 1 - Math.pow(ax / .8, 2.2), w = t > 0 ? .21 * Math.sqrt(t) : 0, d = v.z - .06, cut = v.y > 0 && w ? smooth(w, w * .5, Math.abs(d)) : 0, ear = v.y > 0 && w ? Math.exp(-Math.pow((d + w) / .06, 2)) * t : 0;
    let y = v.y > 0 ? v.y * .5 : Math.max(v.y * .42, -.27); const k = 1 + n * .1 + n2 * .02;
    let c = mix(C('#9a4c12'), C('#e29c3e'), clamp(.52 + n * .9 + n2 * .7 - Math.max(0, v.y) * .1)); c = mix(c, C('#e8b565'), smooth(.12, -.2, v.y) * .4);
    c = mix(c, mix(C('#f1cd8d'), C('#fbe7bd'), clamp(.5 + n2 * 2)), cut); c = mix(c, C('#7a3a0e'), clamp(ear * .7)); c = mix(c, C('#8a4512'), smooth(.86, 1, ax) * .55);
    v.set(v.x * 1.12 * k, (y - .07 * cut + .075 * ear) * taper * k, v.z * .54 * taper * k); return c;
  }, { seamU: 1, su, sv });
  return cast(new THREE.Mesh(geo, crust({ roughness: .55, bumpMap: bump(5, 3), bumpScale: 1.1, clearcoat: .12, clearcoatRoughness: .5 })));
}

/* ---------- vela ---------- */
export function candle({ color = '#f6efe0', stripe = '#d9a441', h = 1.1, r = .055 } = {}) {
  const g = new THREE.Group(), map = canvasTex(128, 512, (c, W, H) => { c.fillStyle = color; c.fillRect(0, 0, W, H); c.strokeStyle = stripe; c.lineWidth = 26; for (let i = -2; i < 9; i++) { c.beginPath(); c.moveTo(-10, i * 80 + 60); c.lineTo(W + 10, i * 80 - 20); c.stroke(); } });
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(r, h - 2 * r, 6, 28), new THREE.MeshPhysicalMaterial({ map, roughness: .4, clearcoat: .35 })); b.position.y = h / 2; g.add(b);
  const w = new THREE.Mesh(new THREE.CylinderGeometry(.007, .009, .09, 6), new THREE.MeshStandardMaterial({ color: 0x2a1a10 })); w.position.y = h + .035; g.add(w); cast(g);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(.34, .5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, on: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 u;uniform float t,on;void main(){vec2 p=(u-vec2(.5,.36))*vec2(1.,1.45);p.x+=sin(t*7.+u.y*7.)*.014*smoothstep(.2,1.,u.y);float y=p.y;float w=.085*sqrt(max(0.,1.-pow(abs((y-.04)/(y>.04?.42:.13)),1.6)));float d=abs(p.x);w=max(w,.0001);float f=smoothstep(w,w*.35,d)*step(-.09,y)*step(y,.45);vec3 c=mix(vec3(1.,.5,.08),vec3(1.,.93,.66),1.-smoothstep(0.,w,d));c=mix(c,vec3(.3,.45,1.),(1.-smoothstep(-.09,-.02,y))*.6);float gl=exp(-dot(p,p)*26.)*.34;float a=max(f,gl)*on;gl_FragColor=vec4(mix(vec3(1.,.62,.2),c,f),a);}' })); fl.position.y = h + .13; g.add(fl);
  g.flame = fl; g.top = h + .13; g.tick = (t, on = 1) => { fl.material.uniforms.t.value = t; fl.material.uniforms.on.value = on; }; return g;
}
