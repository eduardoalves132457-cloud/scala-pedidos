import * as K from '../kit.js'; import * as F from '../comidas.js';
const { THREE, clamp, lerp, seg, ease, easeOut, easeIn, smooth } = K, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const CZ = 12, S = K.stage($('#palco'), { fov: 30, exposure: 1.05, env: .34 });
const MENU = [['Sourdough da casa', 32, 'Fermentação natural', () => F_loaf()], ['Baguete', 16, 'Casca fina e crocante', () => F.baguete()], ['Focaccia de alecrim', 24, 'Com azeite e flor de sal', () => F.focaccia()], ['Bagel com gergelim', 12, 'Puro, para levar', () => F.bagel()], ['Bagel com salmão', 38, 'Com cream cheese', () => F.bagelSalmao()], ['Cinnamon roll', 19, 'Canela e açúcar', () => F.rolinho()], ['Cheesecake NY', 26, 'A fatia', () => F.cheesecake()], ['Cookie com flor de sal', 14, 'Gotas de chocolate', () => F.cookie()]];
$('#lista').innerHTML = MENU.map(m => `<li><button type="button">${m[0]}</button></li>`).join('');
let L, half, items = [], glow; const F_loaf = () => { const m = new THREE.Mesh(L.geometry, L.material); m.morphTargetInfluences = [1]; return m; };
const root = new THREE.Group(), body = document.body, fundo = new THREE.Color(), A = new THREE.Color('#120d09'), B = new THREE.Color('#f0e4cf'), Cc = new THREE.Color('#d0904a'), D = new THREE.Color('#0b0603');
if (S) {
  K.light(S.scene, { ki: 2.7, pos: [-4, 7, 6], size: 4 }); L = K.loaf(); root.add(L); S.scene.add(root);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: .26 })); g.rotation.x = -Math.PI / 2; g.position.y = -.31; g.receiveShadow = true; root.add(g); root.chao = g;
  glow = new THREE.PointLight(0xff6a1c, 0, 9, 1.6); glow.position.set(0, -.1, 2.4); root.add(glow);
  half = [-1, 1].map(s => { const G = new THREE.Group(), pl = new THREE.Plane(), mt = L.material.clone(); mt.clippingPlanes = [pl]; const m = new THREE.Mesh(L.geometry, mt); m.morphTargetInfluences = [1]; m.castShadow = false; const c = K.crumb(); c.rotation.y = -s * Math.PI / 2; if (s > 0) c.scale.x = -1; c.material.side = THREE.DoubleSide; G.add(m, c); G.pl = pl; G.s = s; G.cap = c; G.visible = false; S.scene.add(G); return G; });
  items = MENU.map((m, i) => { const h = new THREE.Group(), o = m[3](); if (/Bagel/.test(m[0])) o.rotation.x = -1.57; if (/Cheese/.test(m[0])) o.rotation.y = -1.1; if (/Baguete/.test(m[0])) { o.scale.setScalar(.78); o.rotation.y = .5; } if (/Focac/.test(m[0])) o.scale.setScalar(.86); h.add(o); h.visible = false; S.scene.add(h); return h; });
}
const N0 = new THREE.Vector3(), V = new THREE.Vector3(), mob = () => innerWidth <= 760;
let pick = -1, forced = -1, forcedY = 0;
$$('#lista button').forEach((b, i) => b.addEventListener('click', () => { const e = $('#cardapio'), t = $('#cardapio .tela'); scrollTo({ top: e.offsetTop + (e.offsetHeight - t.offsetHeight) * (.06 + (i + .5) / MENU.length * .88), behavior: 'smooth' }); }));
function sel(i) { if (i === pick) return; pick = i; $$('#lista li').forEach((l, k) => l.classList.toggle('on', k === i)); $('#preco').textContent = 'R$ ' + MENU[i][1]; $('#nota').textContent = MENU[i][2]; }
sel(0);
const hora = $('#hora'), fases = $$('.fases li'), trilho = $('#trilho'), figs = $$('.trilho figure'), T = k => $(k).style;
K.scroller(({ t, acts }) => {
  const a = acts.abertura, b = acts.tempo, c = acts.corte, m = acts.cardapio, k = acts.casa, v = acts.visite, M = mob();
  /* fundo */
  const claro = Math.min(smooth(.0, .08, b.p), 1 - smooth(.93, 1, b.p)); fundo.copy(A).lerp(B, claro); if (c.p > 0) fundo.copy(A); if (m.q > 0.2) fundo.copy(D); if (v.q > 0) fundo.copy(Cc); body.style.backgroundColor = '#' + fundo.getHexString();
  $('.topo').style.color = (claro > .5 && c.p === 0) || (k.q > .24 && v.q < 2 && k.on && k.p > 0) || v.p > 0 || k.p >= 1 || (c.p > .9 && c.p < .975) ? '#120d09' : '#f4ebdb';
  const inv = v.p > 0 || k.p >= 1; $$('.topo .acao')[0].style.cssText = inv ? 'background:#120d09;color:#f4ebdb' : '';
  /* textos */
  $('.l1').style.transform = `translateX(${-easeIn(a.p) * 70}vw)`; $('.l2').style.transform = `translateX(${-easeIn(a.p) * -60}vw)`; T('.nome').opacity = 1 - smooth(.55, .85, a.p); T('.frase').opacity = T('.primeiro').opacity = 1 - smooth(.05, .3, a.p); T('.primeiro').visibility = a.p > .3 ? 'hidden' : '';
  const vis = smooth(.05, .12, b.p) * (1 - smooth(.91, .96, b.p)); T('.titulo-tempo').opacity = vis; T('.fases').opacity = vis; T('.relogio').opacity = vis * .13;
  const h = seg(b.p, .16, .86), H = Math.round(h * 24); hora.textContent = String(H).padStart(2, '0'); fases.forEach((f, i) => { const e = [0, .18, .62, .76, 1.01]; f.classList.toggle('on', h >= e[i] && h < e[i + 1]); f.style.setProperty('--f', seg(h, e[i], Math.min(1, e[i + 1]))); });
  const c1 = smooth(.03, .16, c.p), c2 = smooth(.34, .46, c.p); T('.g1').transform = `translateX(${(1 - c1) * -40 - c2 * 120}vw)`; T('.g2').transform = `translateX(${(1 - c1) * 40 + c2 * 120}vw)`; T('.g1').opacity = T('.g2').opacity = c1;
  T('.miolo').opacity = smooth(.54, .6, c.p) * (1 - smooth(.74, .8, c.p)); T('.escuro').opacity = smooth(.945, .99, c.p);
  const mi = clamp((m.p - .06) / .88, 0, .999) * MENU.length; if (m.on) sel(Math.floor(mi));
  if (k.on) { const w = trilho.scrollWidth - innerWidth; trilho.style.transform = `translate3d(${-k.p * w}px,0,0)`; figs.forEach(f => { const r = f.getBoundingClientRect(); f.style.setProperty('--d', clamp((r.left + r.width) / (innerWidth + r.width))); }); }
  if (!S) return;
  const in3d = a.on || b.on || c.on || m.on || v.on; if (!in3d) { S.renderer.clear(); return; }
  const u = S.unit(CZ), W = S.w * u, Hh = S.h * u, base = M ? Math.min(W * .4, 1.45) : Math.min(W * .19, 1.9);
  S.camera.position.set(0, 0, CZ); S.camera.rotation.set(0, 0, 0);
  const cut = c.p > .17, menu = m.p > 0 && m.on, fim = v.q > .02;
  root.visible = !menu && (!cut || fim) && (k.q < .2 || fim); half.forEach(g => g.visible = cut && c.p < 1 && !menu);
  if (root.visible) {
    if (fim) { const e = easeOut(seg(v.q, .1, .75)); root.position.set(M ? W * .22 : W * .25, lerp(-Hh * 1.1, M ? -Hh * .03 : -Hh * .06, e), 0); root.scale.setScalar(M ? Math.min(base * 1.05, Hh * .15) : base * 1.35); root.rotation.set(.62, .5 - e * .9 + Math.sin(t * .4) * .06, -.12); L.bake(1); glow.intensity = 0; root.chao.visible = false; }
    else {
      const r = $('#oco').getBoundingClientRect(), p0 = S.toWorld(r.left + r.width / 2, r.top + r.height * .5, CZ), s0 = r.width * u * .53, e = ease(seg(a.p, .08, .9));
      const px = lerp(p0[0], M ? 0 : W * .12, e), py = lerp(p0[1], M ? -Hh * .02 : -Hh * .03, e); root.position.set(px * (1 - smooth(0, .12, c.p)), py, e * .5);
      const bk = b.p < .14 ? 1 - smooth(.03, .14, b.p) : smooth(.76, .98, h), sobe = smooth(.16, .66, h); L.bake(bk);
      const cr = b.p < .14 ? lerp(1, .82, 1 - bk) : lerp(lerp(.82, 1.06, sobe), 1, bk), ch = b.p < .14 ? lerp(1, .6, 1 - bk) : lerp(lerp(.6, 1.28, sobe), 1, bk);
      root.scale.setScalar(lerp(s0, base, e)); L.scale.set(cr, ch, cr); root.chao.visible = claro > .4; root.chao.material.opacity = .28 * claro; glow.intensity = 26 * smooth(.76, .84, h) * (1 - smooth(.97, 1, h)) * (1 + .12 * Math.sin(t * 11) + .08 * Math.sin(t * 23));
      const giro = c.p ? 0 : 1; root.rotation.set(lerp(lerp(1.5, .5, e), .2, smooth(.02, .16, c.p)), lerp(Math.sin(t * .5) * .06, -.35 + b.p * 1.6 + Math.sin(t * .3) * .04, e) * giro * (1 - smooth(.93, 1, b.p)), lerp(.0, -.04, e) * giro);
    }
  }
  if (cut && c.p < 1) {
    const ab = ease(seg(c.p, .17, .36)), vr = ease(seg(c.p, .36, .56)), z = seg(c.p, .72, 1), sc = base * lerp(1, 1.12, vr);
    half.forEach(g => { const s = g.s; g.rotation.set(lerp(.2, .02, vr), s < 0 ? -vr * Math.PI / 2 : vr * .7, s * ab * -.06 * (1 - vr)); g.scale.setScalar(sc); g.children[0].visible = vr < .97 || s > 0; g.position.set(s * ab * .42 * base + (s > 0 ? vr * W * .9 : vr * (M ? .42 * base : W * .16 + .42 * base)), -Hh * .02 + (s < 0 ? vr * (M ? Hh * .06 : -.02 * Hh) : 0), .5); g.updateMatrixWorld(true); g.pl.set(V.set(-s * -1, 0, 0), .0).applyMatrix4(g.matrixWorld); });
    const alvo = half[0].cap.localToWorld(N0.copy(half[0].cap.hole)), e = easeIn(z) * .35 + ease(z) * .65; S.camera.position.set(alvo.x * ease(seg(z, 0, .6)), alvo.y * ease(seg(z, 0, .6)), lerp(CZ, alvo.z + .12, e));
  }
  items.forEach((g, i) => { const d = mi - .5 - i, on = menu && Math.abs(d) < 1.1; g.visible = on; if (!on) return; const q = Math.sign(d) * Math.pow(smooth(.28, 1, Math.abs(d)), 1), s = (M ? Math.min(base * .98, Hh * .165) : base * 1.16); g.position.set(M ? W * .12 - q * W * 1.7 : W * .2, M ? -Hh * .2 : Hh * .05 + q * Hh * 1.0, 0); g.scale.setScalar(s * (1 - Math.abs(q) * .3)); g.rotation.set(.62 + Math.sin(t * .6) * .03, t * .28 + d * 1.4, 0); });
  S.renderer.render(S.scene, S.camera);
});
addEventListener('resize', () => S?.resize());
requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => document.documentElement.classList.add('pronto'), 120)));
