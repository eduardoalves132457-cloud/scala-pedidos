import * as K from '../kit.js'; import * as F from '../comidas.js';
const { THREE, clamp, lerp, seg, ease, easeOut, easeIn, smooth, fbm } = K, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], st = s => $(s).style;
const CZ = 12, S = K.stage($('#palco'), { fov: 30, exposure: 1.05, env: .42 }), mob = () => innerWidth <= 760;
const SAB = [['Baunilha', '#e2b56a'], ['Red velvet', '#8e1c22'], ['Chocolate', '#43200f'], ['Cenoura', '#d27a24'], ['Maçã e canela', '#b9773a']], NL = 4, LH = .4;
const camada = [0, 1, 2, 0];
const MENU = [['Croissant', 15, () => F.croissant(), .92], ['Brioche', 22, () => F.brioche(), .82], ['Cheesecake NY', 26, () => { const m = F.cheesecake(); m.rotation.y = -.9; return m; }, 1], ['Bagel com cream cheese', 24, () => { const g = new THREE.Group(), a = F.bagel(), b = F.bagel(false), c = K.cast(new THREE.Mesh(new THREE.TorusGeometry(.62, .3, 24, 90), new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: .5 }))); a.scale.z = b.scale.z = .66; a.position.z = .3; b.position.z = -.24; c.scale.z = .5; c.position.z = .03; g.add(a, b, c); g.rotation.x = -1.57; const o = new THREE.Group(); o.add(g); return o; }, 1], ['Red velvet', 25, () => { const m = F.fatia(); m.rotation.y = -.9; return m; }, .95], ['Pão de forma', 26, () => { const m = F.brioche(); m.scale.set(1, .9, .9); return m; }, .82], ['Torta de maçã', 23, () => { const m = F.torta('#d08a34', 'grade'); m.rotation.y = -.9; return m; }, .95], ['Blueberry muffin', 16, () => F.muffin(), 1]].filter(m => m[0] !== 'Pão de forma');
$('#trilho').innerHTML = MENU.map(m => `<li><b>${m[0]}</b><span>R$ ${m[1]}</span></li>`).join('');
$('#faixas').innerHTML = camada.map((_, i) => `<button type="button" aria-label="Trocar o sabor da camada ${i + 1}"></button>`).join('');
let bolo, camadas = [], frutas = [], vela, itens = [], luz, brilho = [0, 0, 0, 0], ativa = -1, aceso = 1, alvoAceso = 1, fumo = [], tSopro = -9;
if (S) {
  luz = K.light(S.scene, { ki: 2.6, pos: [-4, 7, 6], size: 4 }); bolo = new THREE.Group(); S.scene.add(bolo);
  const R = 1.12;
  for (let i = 0; i < NL; i++) {
    const g = new THREE.Group(), su = 180, geo = K.shape(new THREE.CylinderGeometry(R, R, LH * .72, su, 10), v => { const a = Math.atan2(v.z, v.x), r = Math.hypot(v.x, v.z); if (r > R * .9) { const n = fbm(Math.cos(a) * 5 + i * 3, v.y * 7, Math.sin(a) * 5, 4), e = smooth(.09, .145, Math.abs(v.y)) * .05, k = 1 + n * .05 - e; v.x *= k; v.z *= k; const t = clamp(.95 + n * .7 - smooth(.08, .15, Math.abs(v.y)) * .3); return [t, t, t]; } return [1, 1, 1]; }, { seamU: 0 });
    const gr = K.grain().clone(); gr.repeat.set(26, 3); gr.needsUpdate = true; const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, bumpMap: gr, bumpScale: 5 })); m.position.y = LH * .36; g.add(m); g.massa = m;
    const top = i === NL - 1, cr = new THREE.Mesh(K.shape(new THREE.SphereGeometry(1, 180, 50), v => { const a = Math.atan2(v.z, v.x), r = Math.hypot(v.x, v.z), k = 1 / Math.pow(Math.pow(r, 5) + Math.pow(Math.abs(v.y), 5), .2), n = K.noise(Math.cos(a) * 4 + i * 5, 1, Math.sin(a) * 4 + i); const h = top ? .11 : .075; v.set(v.x * k * R * (1.005 + n * .05), v.y * k * h, v.z * k * R * (1.005 + n * .05)); if (top && v.y > 0) v.y += .035 * Math.sin(r * 17 + a) * smooth(1, .85, r); if (top && v.y < 0 && r * k > .9) v.y -= Math.max(0, n) * .26; return [1, .965, .9]; }, { seamU: 1, su: 180, sv: 50 }), new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, sheen: .4, bumpMap: gr, bumpScale: 1.2, emissive: 0xffd9a0, emissiveIntensity: 0 })); cr.position.y = LH * .82; g.add(cr); g.creme = cr;
    K.cast(g); bolo.add(g); camadas.push(g);
  }
  const q = K.rng(9); for (let i = 0; i < 26; i++) { const t = i * 2.4, r = i < 17 ? .72 + q() * .24 : .2 + q() * .32, m = i % 3 ? F.framboesa(i % 6 === 1 ? 0xc71f3a : 0xa81430) : F.mirtilo(); m.fim = new THREE.Vector3(Math.cos(t) * r, NL * LH + .12, Math.sin(t) * r); m.scale.setScalar(i % 3 ? 1.02 : 1.15); m.rotation.set(q() * 3, q() * 3, q() * 3); bolo.add(m); frutas.push(m); }
  const pr = [[0, -.09], [1.45, -.07], [1.52, -.01], [1.45, -.03], [0, -.03]].map(p => new THREE.Vector2(...p)), prato = K.cast(new THREE.Mesh(new THREE.LatheGeometry(pr, 90), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .2, clearcoat: .7, side: THREE.DoubleSide }))); const pe = K.cast(new THREE.Mesh(new THREE.LatheGeometry([[.62, -.72], [.55, -.66], [.16, -.5], [.13, -.3], [.3, -.09]].map(p => new THREE.Vector2(...p)), 60), prato.material)); bolo.add(prato, pe); bolo.prato = [prato, pe];
  vela = K.candle({ color: '#c4662f', stripe: '#f7ead0' }); S.scene.add(vela);
  const pl = new THREE.PointLight(0xffa550, 0, 6, 1.7); pl.position.y = vela.top; vela.add(pl); vela.luz = pl;
  const ft = K.canvasTex(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }); for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, opacity: 0, depthWrite: false })); S.scene.add(s); fumo.push(s); }
  itens = MENU.map(m => { const h = new THREE.Group(), o = m[2](); h.add(o); h.visible = false; h.k = m[3]; const b = new THREE.Box3().setFromObject(o); h.pe = b.min.y; S.scene.add(h); return h; });
}
const cor = i => camadas[i]?.massa.material.color.set(SAB[camada[i]][1]).multiplyScalar(1.12); camadas.forEach((_, i) => cor(i));
function mostra(i) { ativa = i; if (i >= 0) $('#sabor').textContent = SAB[camada[i]][0]; }
$$('#faixas button').forEach((b, i) => { b.onclick = () => { camada[i] = (camada[i] + 1) % SAB.length; cor(i); mostra(i); brilho[i] = 1; }; b.onpointerenter = e => { if (e.pointerType === 'mouse') mostra(i); }; b.onfocus = () => mostra(i); });
$('#soprar').onclick = () => { alvoAceso = alvoAceso ? 0 : 1; tSopro = performance.now() / 1000; $('#soprar').textContent = alvoAceso ? 'Soprar a vela' : 'Acender de novo'; $('#tf').innerHTML = alvoAceso ? 'Faça um<br>pedido.' : 'Agora peça<br>o bolo.'; };
const A = new THREE.Color('#f3ecdf'), V1 = new THREE.Color('#1d3a2d'), V0 = new THREE.Color('#0e1f17'), B2 = new THREE.Color('#e9d6c0'), f = new THREE.Color(), P = new THREE.Vector3(), tril = $('#trilho');
K.fit([['.l1', mob() ? .925 : .945, mob() ? .3 : .42], ['.l2', mob() ? .925 : .945, mob() ? .3 : .46]]);
K.scroller(({ t, dt, acts }) => {
  const a = acts.abertura, b = acts.bolo, v = acts.vitrine, k = acts.cozinha, z = acts.vela, M = mob(); aceso = lerp(aceso, alvoAceso, 1 - Math.exp(-dt * 9)); if (window.__seco) aceso = alvoAceso;
  f.copy(A).lerp(B2, smooth(.05, .3, b.p) * (1 - smooth(.9, 1, b.p))); if (z.q > 0) f.copy(V0).lerp(V1, 1 - aceso * .8); document.body.style.backgroundColor = '#' + f.getHexString();
  const esc = (k.on && k.q > .22) || z.p > 0; st('.topo').color = esc ? '#f3ecdf' : '#1d3a2d'; st('.topo .acao').cssText = esc ? 'background:#f3ecdf;color:#1d3a2d' : '';
  const s1 = easeIn(a.p); st('.l1').transform = `translateY(${-s1 * 30}svh)`; st('.l2').transform = `translateY(${s1 * 60}svh)`; st('.nome').opacity = 1 - smooth(.55, .9, a.p); st('.frase').opacity = st('.primeiro').opacity = 1 - smooth(.03, .25, a.p); st('.primeiro').visibility = a.p > .25 ? 'hidden' : '';
  const n = clamp(seg(b.p, .06, .5) * NL, 0, NL), cheio = b.p > .06 && b.p < .92; $('#cam').textContent = Math.min(NL, Math.floor(n + .35)); st('.conta').opacity = .08 * smooth(.04, .1, b.p) * (1 - smooth(.86, .92, b.p)); st('.tb').opacity = smooth(.02, .08, b.p) * (1 - (M ? smooth(.48, .52, b.p) : smooth(.84, .9, b.p))); st('.dica').opacity = smooth(.5, .56, b.p) * (1 - smooth(.84, .88, b.p)); st('.tampa').opacity = smooth(.955, .99, b.p);
  if (b.p > .52 && b.p < .86 && ativa < 0) mostra(1); st('.sabor').opacity = b.p > .52 && b.p < .86 && ativa >= 0 ? 1 : 0;
  const passo = M ? innerWidth * .92 : innerWidth * .5; tril.style.setProperty('--passo', passo + 'px'); const desl = lerp(-innerWidth * .5 + passo * .5, passo * (MENU.length - .5) - innerWidth * .5, v.p) + (v.p <= 0 ? 0 : 0); tril.style.transform = `translate3d(${-desl}px,0,0)`;
  if (k.on) { const e = ease(seg(k.p, .0, .72)); const j = st('.janela'); j.setProperty('--e', e); j.setProperty('--x', lerp(M ? 22 : 35, 0, e) + '%'); j.setProperty('--y', lerp(26, 0, e) + '%'); }
  if (!S) return; const vit = v.on && b.p >= .995, usa = a.on || b.on || vit || z.on; if (!usa) { S.renderer.clear(); return; }
  const u = S.unit(CZ), W = S.w * u, H = S.h * u, sc = M ? Math.min(W * .34, 1.25) : Math.min(H * .23, W * .16); S.camera.position.set(0, 0, CZ); S.camera.rotation.set(0, 0, 0);
  const fim = z.q > .01, noBolo = !vit || fim; bolo.visible = noBolo && (b.p > 0 || fim); vela.visible = noBolo; itens.forEach(g => g.visible = false);
  luz.key.intensity = fim ? lerp(2.4, .35, aceso) : 2.6; luz.fill.intensity = fim ? .25 : .5; S.scene.environmentIntensity = fim ? lerp(.36, .07, aceso) : .42;
  if (noBolo) {
    const cabe = M && fim ? (() => { const f = $('#tf'), z = $('#soprar'), a = f.offsetTop + f.offsetHeight + 8, w = z.offsetTop - 6, cheio = 365 * innerWidth / 390, k = Math.min(1, (w - a) / cheio); return { k: .74 * k, y: S.h / 2 - (w - .23 * cheio * k) }; })() : null;
    const tilt = .26, bx = fim ? (M ? 0 : W * .27) : (M ? 0 : W * .13), by = fim ? (M ? cabe.y * u : -H * .33) : (M ? -H * .16 : -H * .27), e = fim ? 1 : seg(b.p, .06, .5) * NL;
    bolo.position.set(bx, by, 0); bolo.rotation.set(tilt, fim ? t * .1 : -.4 + b.p * 1.5 + t * .05, 0); const esc2 = fim ? sc * (M ? cabe.k : .98) : sc; bolo.scale.setScalar(esc2); const entra = fim ? 1 : easeOut(seg(b.p, 0, .07)); bolo.prato.forEach(p => { p.scale.setScalar(Math.max(.001, entra)); });
    camadas.forEach((g, i) => { const d = fim ? 1 : seg(e, i, i + .8), q = d < 1 ? easeIn(d) : 1, sq = fim ? 0 : Math.sin(seg(e, i + .8, i + 1.25) * Math.PI) * .16; g.visible = d > 0; g.position.y = i * LH + (1 - q) * (H * 1.1 / sc); brilho[i] = lerp(brilho[i], ativa === i && b.p > .52 && !fim ? .45 : 0, 1 - Math.exp(-dt * 6)); const sai = brilho[i] * .16; g.scale.set(1 + sq * .4 + sai, 1 - sq, 1 + sq * .4 + sai); g.creme.material.emissiveIntensity = brilho[i] * .5; });
    frutas.forEach((m, i) => { const d = fim ? 1 : easeOut(seg(b.p, .5 + i * .003, .6 + i * .003)); m.visible = d > 0; m.position.copy(m.fim); m.position.y += (1 - d) * 5; });
    bolo.updateMatrixWorld(true);
    const r = $('#oco').getBoundingClientRect(), p0 = S.toWorld(r.left + r.width / 2, r.bottom, CZ), alt = r.height * (M ? 3.1 : 1.02) * u, s0 = alt / 1.35; bolo.localToWorld(P.set(0, NL * LH + .02, 0));
    const sobe = easeIn(seg(a.p, .02, .8)), desce = fim ? 1 : easeOut(seg(b.p, .62, .74));
    if (b.p < .6 && !fim) { vela.position.set(p0[0], lerp(p0[1] + r.height * u * (M ? .13 : .13), H * .75, sobe), 0); vela.scale.set(s0 * (M ? .95 : 1.9), s0, s0 * 1.5); vela.rotation.set(0, 0, 0); if (sobe >= 1) vela.visible = false; }
    else { vela.position.set(P.x, lerp(H * .8, P.y, desce), P.z); vela.scale.setScalar(esc2 * .92); vela.rotation.set(tilt, 0, 0); }
    vela.tick(t, fim ? aceso : 1); vela.luz.intensity = (fim ? 16 * aceso : 1.2) * (1 + .1 * Math.sin(t * 13) + .06 * Math.sin(t * 29)) * esc2; vela.luz.distance = 7 * esc2;
    const ds = t - tSopro; fumo.forEach((s, i) => { const l = ds - i * .09, on = !alvoAceso && l > 0 && l < 2.6 && fim; s.visible = on; if (!on) return; P.set(0, 0, 0); s.position.set(vela.position.x + Math.sin(l * 2.4 + i) * .09 * l, vela.position.y + vela.top * vela.scale.y + l * .55, vela.position.z + .2); s.scale.setScalar((.12 + l * .3) * esc2); s.material.opacity = .32 * (1 - l / 2.6); });
    if (b.p > .8 && !fim) { const zp = ease(seg(b.p, .86, 1)); bolo.localToWorld(P.set(0, LH * 1.82, 0)); S.camera.position.set(P.x * ease(seg(zp, 0, .7)), (P.y) * ease(seg(zp, 0, .7)), lerp(CZ, P.z + 1.12 * sc + .12, zp)); }
    if (b.on && !fim) { S.camera.updateMatrixWorld(); $$('#faixas button').forEach((bt, i) => { const g = camadas[i]; g.localToWorld(P.set(0, LH * .5, 0)); P.project(S.camera); const x = (P.x + 1) / 2 * S.w, y = (1 - P.y) / 2 * S.h, w = 2.4 * sc / u, h = LH * sc / u; bt.style.cssText = `left:${x - w / 2}px;top:${y - h * .5}px;width:${w}px;height:${h}px;display:${b.p > .5 && b.p < .86 ? 'block' : 'none'}`; if (i === ativa) { st('.sabor').left = x + w / 2 + 12 + 'px'; st('.sabor').top = y + 'px'; } }); }
  }
  if (vit && !fim) itens.forEach((g, i) => { const x = (passo * (i + .5) - desl - S.w / 2) * u; g.visible = Math.abs(x) < W * .5 + 2; const s = (M ? Math.min(W * .34, 1.3) : H * .2) * g.k; g.scale.setScalar(s); g.position.set(x, -H * .5 + H * .46 - g.pe * s * .92, 0); g.rotation.set(.2, x * .32 + .15, 0); });
  S.renderer.render(S.scene, S.camera);
});
addEventListener('resize', () => S?.resize());
requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => document.documentElement.classList.add('pronto'), 120)));
