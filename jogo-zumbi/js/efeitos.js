'use strict';
/* Partículas, manchas no chão, riscos de tiro e as luzes que acendem perto do jogador. */

const Efeitos = (() => {
  const N = 760, A = n => new Float32Array(n);
  const pos = A(N * 3), cor = A(N * 4), tam = A(N), bri = A(N), vel = A(N * 3), vida = A(N), vidaT = A(N), t0 = A(N), t1 = A(N), alfa = A(N), grav = A(N), arr = A(N), chao = A(N);
  let malha, prox = 0, cena, tremor = 0, clarao, tracos, halo, luzesPt = [], lanterna, alvoLanterna, marcas, nMarca = 0;
  const uni = { uEsc: { value: 600 }, uAmb: { value: new THREE.Color(1, 1, 1) }, uCeuHor: U.uCeuHor, uNevoa: U.uNevoa };
  const cT = new THREE.Color(), mA = new THREE.Matrix4(), mB = new THREE.Matrix4();

  function monta(c) {
    cena = c; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('cor', new THREE.BufferAttribute(cor, 4)); g.setAttribute('tam', new THREE.BufferAttribute(tam, 1)); g.setAttribute('bri', new THREE.BufferAttribute(bri, 1));
    malha = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 cor; attribute float tam, bri; uniform float uEsc; uniform vec3 uAmb; uniform vec2 uNevoa; varying vec4 vC; varying float vG, vN;
        void main(){ vec4 mv = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = max(-mv.z, 0.05); gl_PointSize = min(tam * uEsc / d, 420.0); vC = vec4(pow(cor.rgb, vec3(2.2)) * mix(uAmb, vec3(2.4), bri), cor.a * smoothstep(0.05, 0.7, d)); vG = fract(sin(float(gl_VertexID) * 12.9898) * 43758.5453) * 6.2831; vN = 1.0 - exp(-pow(length(mv.xyz) * uNevoa.x, uNevoa.y)); }`,
      fragmentShader: `uniform vec3 uCeuHor; varying vec4 vC; varying float vG, vN; void main(){ vec2 p = gl_PointCoord - 0.5; float c = cos(vG), s = sin(vG); p = mat2(c, -s, s, c) * p; if (vC.a < 0.01 || max(max(abs(p.x), abs(p.y)), (abs(p.x) + abs(p.y)) * 0.76) > 0.36) discard; gl_FragColor = vec4(mix(vC.rgb, uCeuHor, vN), vC.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
    malha.frustumCulled = false; malha.renderOrder = 5; cena.add(malha);

    /* manchas: respingos achatados no piso */
    const f = modela(m => { const r = criaSorteio(8), P = i => { const a = i / 11 * TAU, d = .62 + .38 * acasoDe(i % 11, 5); return [Math.cos(a) * d, 0, Math.sin(a) * d]; }; for (let i = 0; i < 11; i++) m.tri(0, 0, 0, ...P(i + 1), ...P(i), 0xffffff); for (let i = 0; i < 5; i++) { const a = r() * TAU, d = r.entre(1.1, 1.6), s = r.entre(.06, .16); m.tri(Math.cos(a) * d, 0, Math.sin(a) * d, Math.cos(a) * d + s, 0, Math.sin(a) * d - s, Math.cos(a) * d - s, 0, Math.sin(a) * d - s, 0xffffff); m.tri(Math.cos(a) * d, 0, Math.sin(a) * d, Math.cos(a) * d - s, 0, Math.sin(a) * d - s, Math.cos(a) * d + s, 0, Math.sin(a) * d - s, 0xffffff); } });
    marcas = new THREE.InstancedMesh(geometriaDe(f), criaMaterial({ polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 90); marcas.setColorAt(0, cT.setHex(0x5a1512)); marcas.count = 0; marcas.frustumCulled = false; marcas.receiveShadow = true; cena.add(marcas);

    const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.BufferAttribute(A(20 * 6), 3)); gt.setAttribute('color', new THREE.BufferAttribute(A(20 * 6), 3));
    tracos = new THREE.LineSegments(gt, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); tracos.frustumCulled = false; tracos.v = A(20); tracos.p = 0; cena.add(tracos);

    clarao = new THREE.Mesh(geometriaDe(modela(m => { m.extra = 255; m.tremor = 0; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, L = i % 2 ? .12 : .2; m.tri(0, 0, .26, Math.cos(a) * .05, Math.sin(a) * .05, .02, Math.cos(a + .5) * .05, Math.sin(a + .5) * .05, .02, 0xffe8a0); m.tri(0, 0, .03, Math.cos(a) * L, Math.sin(a) * L, .06, Math.cos(a + .35) * .04, Math.sin(a + .35) * .04, .04, 0xffb040); } })), criaMaterial({ side: THREE.DoubleSide })); clarao.visible = false; clarao.t = 0; cena.add(clarao);

    /* halo macio nas lâmpadas e fogos */
    const gh = new THREE.BufferGeometry(); gh.setAttribute('position', new THREE.BufferAttribute(A(40 * 3), 3)); gh.setAttribute('cor', new THREE.BufferAttribute(A(40 * 4), 4));
    halo = new THREE.Points(gh, new THREE.ShaderMaterial({ uniforms: { uEsc: uni.uEsc, uHdr: U.uHdr }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 cor; uniform float uEsc; varying vec3 vC; void main(){ vec4 mv = viewMatrix * vec4(position, 1.0); mv.z += 0.35; gl_Position = projectionMatrix * mv; gl_PointSize = min(cor.a * uEsc / max(-mv.z, 0.3), 500.0); vC = cor.rgb; }`, fragmentShader: `uniform float uHdr; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = max(1.0 - d, 0.0); gl_FragColor = vec4(uHdr > 0.5 ? vC * vC * (a * a * a * 0.22 + pow(a, 12.0) * 2.4) : vC * (a * a * 0.55 + pow(a, 9.0) * 0.8), 1.0); }` })); halo.frustumCulled = false; halo.renderOrder = 6; cena.add(halo);
    lanterna = new THREE.SpotLight(0xfff0d0, 0, 46, .52, .65, .85); lanterna.shadow.bias = -.002; lanterna.shadow.normalBias = .04; lanterna.shadow.camera.near = .4; lanterna.shadow.mapSize.set(512, 512); alvoLanterna = lanterna.target; cena.add(lanterna, alvoLanterna);
  }
  function aplicaQualidade(q) { for (const l of luzesPt) cena.remove(l); luzesPt = []; for (let i = 0; i < q.luzes; i++) { const l = new THREE.PointLight(0xffffff, 0, 20, 1.5); l.dono = null; cena.add(l); luzesPt.push(l); } lanterna.castShadow = q.lanternaSombra; }

  function solta(x, y, z, vx, vy, vz, v, a0, a1, c, al, g, ar, br = 0, ch = -999) {
    const i = prox; prox = (prox + 1) % N; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz; vida[i] = vidaT[i] = v; t0[i] = a0; t1[i] = a1; alfa[i] = al; grav[i] = g; arr[i] = ar; bri[i] = br; chao[i] = ch;
    cor[i * 4] = ((c >> 16) & 255) / 255; cor[i * 4 + 1] = ((c >> 8) & 255) / 255; cor[i * 4 + 2] = (c & 255) / 255;
  }
  const R = (a, b) => a + Math.random() * (b - a);
  const E = {
    sangue(x, y, z, dx, dz, n = 9, f = 1, ch = y - 1.4) { for (let i = 0; i < n; i++) solta(x, y, z, dx * R(.5, 3.4) * f + R(-1, 1), R(.2, 2.6), dz * R(.5, 3.4) * f + R(-1, 1), R(.35, .75), R(.05, .12), .03, Math.random() < .5 ? 0x7a1712 : 0x5a100c, 1, 9, .6, 0, ch + .02); },
    poeira(x, y, z, n = 5, c = 0xb89a74, f = 1) { for (let i = 0; i < n; i++) solta(x + R(-.2, .2), y + .05, z + R(-.2, .2), R(-.8, .8) * f, R(.2, .9) * f, R(-.8, .8) * f, R(.4, .9), .12 * f, .5 * f, c, .4, -.2, 2); },
    lasca(x, y, z, nx, nz, c, n = 6) { for (let i = 0; i < n; i++) solta(x, y, z, nx * R(.5, 2.4) + R(-1, 1), R(.4, 2.6), nz * R(.5, 2.4) + R(-1, 1), R(.35, .8), R(.04, .1), .03, c, 1, 9, .4, 0); for (let i = 0; i < 2; i++) solta(x, y, z, nx * .5 + R(-.3, .3), R(.1, .5), nz * .5 + R(-.3, .3), R(.4, .7), .12, .42, corClara(c, 1.1), .35, -.1, 2.4); },
    faisca(x, y, z, n = 7) { for (let i = 0; i < n; i++) solta(x, y, z, R(-3, 3), R(.5, 3.6), R(-3, 3), R(.15, .4), .05, .015, 0xffc860, 1, 9, .3, 1); },
    fogo(x, y, z, r = .3, f = 1) { const q = Math.random(); solta(x + R(-r, r), y, z + R(-r, r), R(-.15, .15), R(.7, 1.7) * f, R(-.15, .15), R(.35, .75), (q < .3 ? R(.14, .22) : R(.26, .42)) * f, .04, q < .3 ? 0xffc04a : q < .7 ? 0xff7d1a : 0xec4a18, .92, -.6, .4, q < .3 ? .62 : .4); if (Math.random() < .16) E.fumaca(x, y + .7 * f, z, .5 * f); },
    fumaca(x, y, z, f = 1, c = 0x55504c, v = 1.6) { solta(x + R(-.1, .1), y, z + R(-.1, .1), R(-.2, .2) + U.uVento.value.x * U.uVento.value.z * 5, R(.5, 1.1), R(-.2, .2) + U.uVento.value.y * U.uVento.value.z * 5, R(.7, 1.2) * v, .25 * f, 1.3 * f, c, .38, -.15, .5); },
    folhas(x, y, z, c, n = 5) { for (let i = 0; i < n; i++) solta(x + R(-.8, .8), y + R(-.4, .4), z + R(-.8, .8), R(-.6, .6), R(-.2, .4), R(-.6, .6), R(.9, 1.8), .1, .07, c, 1, 1.4, 1.5); },
    gas(x, y, z, r) { solta(x + R(-r, r) * .5, y + R(0, .8), z + R(-r, r) * .5, R(-.5, .5), R(.05, .4), R(-.5, .5), R(1.4, 2.6), .5, 1.7, Math.random() < .5 ? 0x8a9a3a : 0x6f8a3a, .34, -.05, .8); },
    explosao(x, y, z) { for (let i = 0; i < 26; i++) solta(x, y + .3, z, R(-7, 7), R(1, 8), R(-7, 7), R(.25, .6), R(.5, .9), .1, i % 3 ? 0xffa030 : 0xffe090, 1, 3, 2.4, 1); for (let i = 0; i < 18; i++) solta(x + R(-1, 1), y + R(.2, 1.4), z + R(-1, 1), R(-2.4, 2.4), R(1, 3.6), R(-2.4, 2.4), R(1.2, 2.4), .7, 2.6, 0x4a4540, .55, -.3, 1.1); for (let i = 0; i < 18; i++) solta(x, y + .2, z, R(-8, 8), R(2, 9), R(-8, 8), R(.6, 1.2), .1, .04, 0x5a4a3a, 1, 11, .3); E.treme(1, x, z); },
    capsula(x, y, z, dx, dz) { solta(x, y, z, dx * R(1.4, 2.2), R(1.4, 2.2), dz * R(1.4, 2.2), .7, .035, .035, 0xd8a840, 1, 10, .1, .1, y - 1.4); },
    respingo(x, y, z, n = 6) { for (let i = 0; i < n; i++) solta(x + R(-.2, .2), y, z + R(-.2, .2), R(-1.2, 1.2), R(1, 2.8), R(-1.2, 1.2), R(.3, .6), .08, .04, 0xb8d0d4, .8, 9, .3); },
    luzinha(x, y, z, c = 0xffe8a0) { solta(x + R(-.3, .3), y, z + R(-.3, .3), 0, R(.3, .7), 0, .9, .06, .02, c, .9, 0, .5, 1); },
    treme(f, x, z) { if (!Ajustes.tremor) return; if (x !== undefined && typeof jog !== 'undefined') f *= limita(1.25 - dist(x, z, jog.x, jog.z) / 32, 0, 1); tremor = Math.min(1.2, Math.max(tremor, f)); },
    marca(x, y, z, e, c = 0x5a1512) { const i = nMarca++ % 90, g = Math.random() * TAU; mA.makeRotationY(g).setPosition(x, y + .014 + (i % 9) * .0012, z); mB.makeScale(e, 1, e * R(.7, 1.1)); mA.multiply(mB); marcas.setMatrixAt(i, mA); marcas.setColorAt(i, cT.setHex(c)); marcas.count = Math.min(90, nMarca); marcas.instanceMatrix.needsUpdate = true; marcas.instanceColor.needsUpdate = true; },
    traco(ax, ay, az, bx, by, bz) { const i = tracos.p; tracos.p = (i + 1) % 20; const p = tracos.geometry.attributes.position.array, k = i * 6, t = .12; p[k] = mistura(ax, bx, t); p[k + 1] = mistura(ay, by, t); p[k + 2] = mistura(az, bz, t); p[k + 3] = bx; p[k + 4] = by; p[k + 5] = bz; tracos.v[i] = 1; tracos.geometry.attributes.position.needsUpdate = true; },
    clarao(m4, f = 1) { clarao.matrixAutoUpdate = false; clarao.matrix.copy(m4); mB.makeRotationZ(Math.random() * 6).scale(cV.set(f, f, f * R(.8, 1.4))); clarao.matrix.multiply(mB); clarao.visible = true; clarao.t = .045; pulso(clarao.matrix.elements[12], clarao.matrix.elements[13] + .1, clarao.matrix.elements[14], 0xffc070, 1.5 * f, 15, .07); },
  };
  const cV = new THREE.Vector3();

  /* ---------- luzes ---------- */
  const dinamicas = new Set(), pulsos = [];
  const pulso = (x, y, z, c, forca, raio, t) => pulsos.push({ x, y, z, cor: c, forca, raio, t, pulso: true });
  const LISTA = [];
  function escolheLuzes(dt, px, py, pz) {
    LISTA.length = 0; const esc = Ceu.est.escuro, tp = U.uTempo.value;
    for (const l of MAPA.luzes) { const d = dist2(l.x, l.z, px, pz); if (d < 130 * 130 && esc > .15) { if (l.y === undefined) l.y = Mundo.altura(l.x, l.z) + l.dy; let f = l.forca * suave(.15, .6, esc); if (l.pisca === 1) f *= Math.sin(tp * 31 + l.x) + Math.sin(tp * 17.3 + l.z) > 1.35 ? .12 : 1; else if (l.pisca === 2) f *= (tp * .7) % 1 < .5 ? 1 : .05; l.f = f; l.d = Math.sqrt(d + (l.y - py) ** 2); LISTA.push(l); } }
    for (const l of dinamicas) { l.f = l.forca * (l.fogo ? .82 + .18 * Math.sin(tp * 13 + l.x * 3) * Math.sin(tp * 7.7) : 1) * (l.fogo ? mistura(.35, 1, esc) : 1); l.d = Math.sqrt(dist2(l.x, l.z, px, pz) + (l.y - py) ** 2); if (l.d < 90) LISTA.push(l); }
    for (let i = pulsos.length - 1; i >= 0; i--) { const l = pulsos[i]; l.t -= dt; if (l.t <= 0) { pulsos.splice(i, 1); continue; } l.f = l.forca * 2; l.d = Math.sqrt(dist2(l.x, l.z, px, pz)) * .2; LISTA.push(l); }
    LISTA.sort((a, b) => a.d / (a.f * a.raio + .01) - b.d / (b.f * b.raio + .01));
    for (let i = 0; i < luzesPt.length; i++) { const p = luzesPt[i], l = LISTA[i]; if (!l || l.d > 60) { p.intensity = 0; continue; } const some = l.pulso ? 1 : suave(60, 34, l.d); p.position.set(l.x, l.y, l.z); p.color.setHex(l.cor); p.distance = l.raio; p.intensity = l.f * 26 * some; }
    const hp = halo.geometry.attributes.position, hc = halo.geometry.attributes.cor; let n = 0; LISTA.sort((a, b) => a.d - b.d);
    for (const l of LISTA) { if (n >= 40) break; if (l.pulso || l.semHalo) continue; const f = l.f * suave(120, 60, l.d); if (f < .02) continue; hp.setXYZ(n, l.x, l.y, l.z); cT.setHex(l.cor); hc.setXYZW(n, cT.r * f, cT.g * f, cT.b * f, 1.5 + l.raio * .1); n++; } halo.geometry.setDrawRange(0, n); hp.needsUpdate = hc.needsUpdate = true;
  }

  function atualiza(dt, camera, alturaPx, px, py, pz) {
    for (let i = 0; i < N; i++) {
      if (vida[i] <= 0) { cor[i * 4 + 3] = 0; continue; } vida[i] -= dt; const k = 1 - Math.max(0, vida[i]) / vidaT[i], a = Math.exp(-arr[i] * dt), j = i * 3;
      vel[j] *= a; vel[j + 2] *= a; vel[j + 1] = vel[j + 1] * a - grav[i] * dt; pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt;
      if (pos[j + 1] < chao[i]) { pos[j + 1] = chao[i]; vel[j] = vel[j + 1] = vel[j + 2] = 0; }
      tam[i] = mistura(t0[i], t1[i], k); cor[i * 4 + 3] = vida[i] <= 0 ? 0 : alfa[i] * (k < .7 ? 1 : (1 - k) / .3);
    }
    const g = malha.geometry.attributes; g.position.needsUpdate = g.cor.needsUpdate = g.tam.needsUpdate = g.bri.needsUpdate = true;
    uni.uEsc.value = alturaPx * .5 / Math.tan(camera.fov * Math.PI / 360); const h = Ceu.hemi, s = Ceu.sol; uni.uAmb.value.copy(h.color).multiplyScalar(h.intensity * .34).add(cT.copy(s.color).multiplyScalar(s.intensity * .14));
    if (clarao.t > 0) { clarao.t -= dt; if (clarao.t <= 0) clarao.visible = false; }
    let viva = false; const c = tracos.geometry.attributes.color.array; for (let i = 0; i < 20; i++) { tracos.v[i] = Math.max(0, tracos.v[i] - dt * 11); const v = tracos.v[i]; if (v > 0) viva = true; for (let q = 0; q < 2; q++) { const k = i * 6 + q * 3; c[k] = v * .9; c[k + 1] = v * .7; c[k + 2] = v * .4; } } tracos.visible = viva; tracos.geometry.attributes.color.needsUpdate = true;
    tremor = Math.max(0, tremor - dt * 2.4); escolheLuzes(dt, px, py, pz);
  }
  function limpa() { vida.fill(0); nMarca = 0; if (marcas) marcas.count = 0; dinamicas.clear(); pulsos.length = 0; tremor = 0; }

  return Object.defineProperties(E, Object.getOwnPropertyDescriptors({ monta, aplicaQualidade, atualiza, limpa, pulso, dinamicas, get tremor() { return tremor; }, get lanterna() { return lanterna; } }));
})();
