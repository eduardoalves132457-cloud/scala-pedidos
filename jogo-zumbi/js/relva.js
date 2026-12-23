'use strict';
/* Tapete de capim em volta do jogador. São sempre as mesmas moitas, que "andam" com a câmera sem sair do lugar no mundo:
   a placa de vídeo decide a posição de cada uma e lê a altura e a cor do chão numa textura que é atualizada aos poucos. */
const Relva = (() => {
  const N = 64, CEL = .8, dados = new Float32Array(N * N * 4), PISAM = 7;
  let malha = null, material = null, cena, tex, ci = 1e9, cj = 1e9, raio = 0, limpo = true;
  const uni = { uChao: { value: null }, uCentro: { value: new THREE.Vector2() }, uLado: { value: 40 }, uRaio: { value: 20 }, uPisa: { value: Array.from({ length: PISAM }, () => new THREE.Vector3(0, 0, 0)) } };

  const VERT = `
    attribute vec4 moita; uniform sampler2D uChao; uniform vec2 uCentro; uniform float uLado, uRaio; uniform vec3 uPisa[${PISAM}]; varying vec3 vRelva;
    float hRelva(vec2 p) { vec2 q = p / ${CEL.toFixed(2)}, b = floor(q), f = q - b; ivec2 i = ivec2(b);
      float a = texelFetch(uChao, i & 63, 0).r, c = texelFetch(uChao, (i + ivec2(1, 0)) & 63, 0).r, d = texelFetch(uChao, (i + ivec2(0, 1)) & 63, 0).r, e = texelFetch(uChao, (i + 1) & 63, 0).r; return mix(mix(a, c, f.x), mix(d, e, f.x), f.y); }`;
  const POSICAO = `
    vec2 wR = moita.xy + uLado * floor((uCentro - moita.xy) / uLado + 0.5); vec4 cR = texelFetch(uChao, ivec2(floor(wR / ${CEL.toFixed(2)} + 0.5)) & 63, 0);
    float dR = length(wR - uCentro), aR = moita.z * 6.2831, tR = (0.62 + fract(moita.w * 7.31) * 0.72) * smoothstep(uRaio, uRaio * 0.62, dR) * smoothstep(0.0, 0.35, cR.g - moita.w) ;
    vec3 transformed = vec3(position.x * cos(aR) - position.z * sin(aR), position.y, position.x * sin(aR) + position.z * cos(aR)) * vec3(0.55 + tR * 0.5, tR, 0.55 + tR * 0.5);
    float altR = max(position.y, 0.0);
    { float o1 = sin(uTempo * 1.7 + wR.x * 0.33 + wR.y * 0.25), o2 = sin(uTempo * 4.6 + wR.x * 1.3 + wR.y * 0.8); transformed.xz += uVento.xy * (o1 + 0.5 * o2 + 0.6) * uVento.z * altR * altR * 3.4; }
    for (int k = 0; k < ${PISAM}; k++) { vec2 e = wR - uPisa[k].xy; float l = length(e), f = uPisa[k].z > 0.0 ? 1.0 - smoothstep(uPisa[k].z * 0.35, uPisa[k].z, l) : 0.0; transformed.xz += e / max(l, 0.05) * f * altR * 0.9; transformed.y *= 1.0 - 0.78 * f; }
    transformed.xz += wR; transformed.y += hRelva(wR) - 0.03; if (tR < 0.06) transformed = vec3(0.0, -900.0, 0.0);
    vec3 cv = vec3(mod(cR.b, 256.0), mod(floor(cR.b / 256.0), 256.0), floor(cR.b / 65536.0)) / 255.0; vRelva = pow(cv, vec3(2.2));
    float variaR = fract(moita.w * 13.7); vRelva *= mix(vec3(1.0, 1.18, 0.78), vec3(1.62, 1.44, 1.0), variaR);`;

  function monta(c) {
    cena = c; tex = new THREE.DataTexture(dados, N, N, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; uni.uChao.value = tex;
  }
  function aplicaQualidade(q) {
    if (malha) { cena.remove(malha); malha.geometry.dispose(); malha = null; } raio = q.relva || 0; if (!raio || !cena) return;
    const lado = raio * 2, n = Math.round(lado * lado * (q.relvaD || 7)), r = criaSorteio(19), it = new Float32Array(n * 4); for (let i = 0; i < n; i++) { it[i * 4] = r() * lado; it[i * 4 + 1] = r() * lado; it[i * 4 + 2] = r(); it[i * 4 + 3] = r(); }
    const base = geometriaDe(modela(m => {
      const s = criaSorteio(23), K = q.detalhe > 1 ? 6 : 4; m.tremor = 0;
      for (let k = 0; k < K; k++) { const a = k / K * TAU + s() * .8, d = .05 + s() * .2, x = Math.cos(a) * d, z = Math.sin(a) * d, h = s.entre(.24, .56), b = a + 1.3, w = .03, cx = Math.cos(a) * .1, cz = Math.sin(a) * .1; m.tri(x - Math.cos(b) * w, -.04, z - Math.sin(b) * w, x + Math.cos(b) * w, -.04, z + Math.sin(b) * w, x + cx, h, z + cz, 0xffffff, .62, .62, 1); m.tri(x + Math.cos(b) * w, -.04, z + Math.sin(b) * w, x - Math.cos(b) * w, -.04, z - Math.sin(b) * w, x + cx, h, z + cz, 0xffffff, .58, .58, .94); }
      for (let i = 0; i < m.n; i++) { m.nor[i * 4] = 0; m.nor[i * 4 + 1] = 127; m.nor[i * 4 + 2] = 0; }
    })), g = new THREE.InstancedBufferGeometry(); for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setAttribute('moita', new THREE.InstancedBufferAttribute(it, 4)); g.instanceCount = n;
    malha = new THREE.Mesh(g, material || (material = criaMaterial({ relva: { vert: VERT, posicao: POSICAO, uniforms: uni } }))); malha.frustumCulled = false; malha.receiveShadow = true; malha.matrixAutoUpdate = false; malha.visible = false; cena.add(malha); uni.uLado.value = lado; uni.uRaio.value = raio; ci = 1e9;
  }

  /* o que nasce em cada pedacinho de chão */
  function celula(i, j) {
    const x = i * CEL, z = j * CEL, k = ((j & 63) * N + (i & 63)) * 4, e = Mundo.distEstrada(x, z), h = Mundo.altura(x, z); dados[k] = h; let d = 0;
    if (e > .25 && Mundo.profundidade(x, z) < -.3) {
      const cid = dist2(x, z, MAPA.cidade.x, MAPA.cidade.z) < 22500; d = limita(.62 + Ruido.em(x / 9 + 9, z / 9) * 1.15, .1, 1) * suave(.2, 1.8, e) * (cid ? .55 : 1); if (d > .02 && Mundo.superficie(x, z, h) > 0) d = 0;
      if (d > 0) for (const s of MAPA.lugares) if (s.chao && !cid && Math.abs(x - s.x) < s.r0 && Math.abs(z - s.z) < s.r0) d *= mistura(.18, 1, suave(s.r0 * .45, s.r0 * .95, dist(x, z, s.x, s.z)));
      if (d > 0 && ocupado(x, z)) d = 0;
    }
    dados[k + 1] = d * 1.35; const c = d > 0 ? Mundo.corChao(x, z) : 0; dados[k + 2] = ((c >> 16) & 255) + ((c >> 8) & 255) * 256 + (c & 255) * 65536;
  }
  function ocupado(x, z) { for (const c of Mundo.celula(x, z)) { if (c.movel || c.arvore) continue; const dx = x - c.x, dz = z - c.z; if (c.r !== undefined ? dx * dx + dz * dz < c.r * c.r : Math.abs(dx * c.c - dz * c.s) < c.hw + .12 && Math.abs(dx * c.s + dz * c.c) < c.hd + .12) return true; } return false; }

  function atualiza(x, z) {
    if (!malha) return; malha.visible = true; uni.uCentro.value.set(x, z); const a = Math.round(x / CEL), b = Math.round(z / CEL), H = N / 2;
    if (Math.abs(a - ci) > 12 || Math.abs(b - cj) > 12) { for (let j = b - H; j < b + H; j++) for (let i = a - H; i < a + H; i++) celula(i, j); ci = a; cj = b; tex.needsUpdate = true; }
    else if (a !== ci || b !== cj) {
      while (ci !== a) { const s = a > ci ? 1 : -1; ci += s; const i = s > 0 ? ci + H - 1 : ci - H; for (let j = cj - H; j < cj + H; j++) celula(i, j); }
      while (cj !== b) { const s = b > cj ? 1 : -1; cj += s; const j = s > 0 ? cj + H - 1 : cj - H; for (let i = ci - H; i < ci + H; i++) celula(i, j); } tex.needsUpdate = true;
    }
    /* quem está por perto amassa o capim */
    const P = uni.uPisa.value; let n = 0; const poe = (px, pz, r) => { if (n < PISAM) P[n++].set(px, pz, r); }; if (jog.carro) { const c = jog.carro, s = Math.sin(c.giro), k = Math.cos(c.giro); for (const o of [1.1, -1.1]) poe(c.x + s * o, c.z + k * o, 1.75); } else poe(jog.x, jog.z, .62);
    for (const z of Zumbis.lista) { if (n >= PISAM) break; if (z.dist < 11) poe(z.x, z.z, z.morto || z.caido > 0 ? 1.1 : .6); } while (n < PISAM) P[n++].set(0, 0, 0);
  }
  return { monta, aplicaQualidade, atualiza, refaz() { ci = 1e9; }, get malha() { return malha; } };
})();
