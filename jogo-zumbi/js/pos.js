'use strict';
/* Acabamento da imagem. A cena é desenhada com a luz inteira, sem cortar o que é claro demais, e daqui saem o brilho em volta das luzes,
   a sombra nos cantos, os raios de sol, a cor de cinema e o granulado fino. Nas qualidades baixas o jogo pula tudo isso. */
const Pos = (() => {
  let R = null, alvo = null, W = 0, H = 0, nivel = -1, pode = null, niveis = [], aoA = null, aoB = null, tempo = 0;
  const cena = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; cena.add(quad);
  const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', tam = new THREE.Vector2(), sol = new THREE.Vector3();
  const mat = (uniforms, fragmentShader, mais) => new THREE.ShaderMaterial(Object.assign({ uniforms, vertexShader: V, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false }, mais));

  /* brilho: desce pela metade várias vezes, guardando só o que passa do limite, e depois sobe somando */
  const mDesce = mat({ t: { value: null }, px: { value: new THREE.Vector2() }, lim: { value: 0 } }, `uniform sampler2D t; uniform vec2 px; uniform float lim; varying vec2 vUv;
    vec4 L(vec2 o){ vec3 c = min(texture2D(t, vUv + px * o).rgb, vec3(40.0)); if (lim > 0.0) { float m = max(c.r, max(c.g, c.b)), s = clamp(m - lim * 0.6, 0.0, lim * 0.8); c *= max(m - lim, s * s / (1.6 * lim)) / max(m, 1e-4); } return vec4(c, 1.0) / (1.0 + (lim > 0.0 ? max(c.r, max(c.g, c.b)) : 0.0)); }
    void main(){ vec4 s = L(vec2(-1.0, -1.0)) + L(vec2(1.0, -1.0)) + L(vec2(-1.0, 1.0)) + L(vec2(1.0, 1.0)); gl_FragColor = vec4(s.rgb / s.a, 1.0); }`);
  const mSobe = mat({ t: { value: null }, px: { value: new THREE.Vector2() }, f: { value: 1 } }, `uniform sampler2D t; uniform vec2 px; uniform float f; varying vec2 vUv;
    void main(){ vec3 c = texture2D(t, vUv).rgb * 4.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { if (i == 0 && j == 0) continue; c += texture2D(t, vUv + px * vec2(float(i), float(j))).rgb * (i == 0 || j == 0 ? 2.0 : 1.0); } gl_FragColor = vec4(c / 16.0 * f, 1.0); }`, { blending: THREE.AdditiveBlending, transparent: true });

  /* sombra nos cantos (onde duas coisas se encontram), tirada da profundidade */
  const PROF = `uniform sampler2D tProf; uniform vec4 uProj; float prof(vec2 u){ float z = texture2D(tProf, u).r * 2.0 - 1.0; return uProj.w / (z + uProj.z); } vec3 lugar(vec2 u){ float d = prof(u); return vec3((u * 2.0 - 1.0) * uProj.xy * d, -d); }`;
  const uAO = { tProf: { value: null }, uProj: { value: new THREE.Vector4() }, px: { value: new THREE.Vector2() }, uEsc: { value: 1 } };
  const mAO = mat(uAO, PROF + `uniform vec2 px; uniform float uEsc; varying vec2 vUv;
    void main(){ float d = prof(vUv); if (d > 70.0) { gl_FragColor = vec4(1.0, d, 0.0, 1.0); return; } vec3 P = lugar(vUv);
      vec3 a = lugar(vUv + vec2(px.x, 0.0)) - P, b = P - lugar(vUv - vec2(px.x, 0.0)), c = lugar(vUv + vec2(0.0, px.y)) - P, e = P - lugar(vUv - vec2(0.0, px.y)); vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(e.z) ? c : e));
      float r = 0.75, g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831, tela = min(uEsc * r / d, 90.0), s = 0.0;
      for (int i = 0; i < 11; i++) { float k = (float(i) + 0.5) / 11.0, w = float(i) * 2.399963 + g; vec3 v = lugar(vUv + vec2(cos(w), sin(w)) * tela * k * px) - P; float vv = dot(v, v), f = max(r * r - vv, 0.0); s += f * f * f * max((dot(v, n) - 0.012 * d * 0.12 - 0.015) / (0.02 + vv), 0.0); }
      float o = max(0.0, 1.0 - s * 2.6 / (r * r * r * r * r * r) * r / 11.0); gl_FragColor = vec4(mix(o, 1.0, smoothstep(38.0, 70.0, d)), d, 0.0, 1.0); }`);
  const mBorra = mat({ t: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
    void main(){ vec2 c = texture2D(t, vUv).rg; float s = 0.0, p = 0.0; for (int i = -2; i < 2; i++) for (int j = -2; j < 2; j++) { vec2 q = texture2D(t, vUv + (vec2(float(i), float(j)) + 0.5) * px).rg; float w = max(0.0, 1.0 - abs(q.g - c.g) / (0.05 * c.g + 0.05)) + 1e-3; s += q.r * w; p += w; } gl_FragColor = vec4(s / p, c.g, 0.0, 1.0); }`);

  const uF = { tCena: { value: null }, tBri: { value: null }, tRaio: { value: null }, tAO: { value: null }, uBri: { value: .3 }, uTempo: { value: 0 }, uRaios: { value: 0 }, uSolT: { value: new THREE.Vector2() }, uSolCor: U.uSolCor, uSat: { value: 1.06 }, uVin: { value: .3 }, uFrio: { value: 0 }, uFerido: { value: 0 }, uPx: { value: new THREE.Vector2() } };
  const mFim = {}; const fim = n => mFim[n] || (mFim[n] = mat(uF, `uniform sampler2D tCena, tBri, tRaio, tAO; uniform float uBri, uTempo, uRaios, uSat, uVin, uFrio, uFerido; uniform vec2 uSolT, uPx; uniform vec3 uSolCor; varying vec2 vUv;
    float gr(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec3 c = texture2D(tCena, vUv).rgb;
      ${n > 1 ? `vec3 viz = texture2D(tCena, vUv + vec2(uPx.x, 0.0)).rgb + texture2D(tCena, vUv - vec2(uPx.x, 0.0)).rgb + texture2D(tCena, vUv + vec2(0.0, uPx.y)).rgb + texture2D(tCena, vUv - vec2(0.0, uPx.y)).rgb; c = max(c + clamp((c - viz * 0.25) * 0.28, -0.06 * (c + 0.02), 0.06 * (c + 0.02)) * 2.0, 0.0);
      c *= mix(vec3(0.16, 0.13, 0.15), vec3(1.0), texture2D(tAO, vUv).r);` : ''}
      c += texture2D(tBri, vUv).rgb * uBri;
      ${n > 1 ? `if (uRaios > 0.003) { vec2 p = vUv, d = (uSolT - vUv) / 26.0; float w = 1.0; vec3 s = vec3(0.0); p += d * gr(gl_FragCoord.xy + uTempo); for (int i = 0; i < 26; i++) { vec2 q = clamp(p, 0.0, 1.0); s += texture2D(tRaio, q).rgb * w * step(length(p - q), 0.001); w *= 0.945; p += d; } c += min(s * 0.05, vec3(2.0)) * uRaios; }` : ''}
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      c = gl_FragColor.rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, uSat * (1.0 - uFerido * 0.6)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
      c += vec3(-0.006, 0.004, 0.014) * (1.0 - l) * (1.0 - l) * (0.4 + uFrio) * smoothstep(0.0, 0.06, l) + vec3(0.016, 0.007, -0.012) * l;
      vec2 v = (vUv - 0.5) * vec2(1.05, 1.0); float vi = smoothstep(0.32, 0.92, length(v)); c *= 1.0 - (uVin + uFerido * 0.35) * vi; c.r += uFerido * vi * 0.10;
      gl_FragColor = vec4(max(c, 0.0), 1.0);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (gr(vUv * 913.0 + fract(uTempo)) - 0.5) * ${n > 1 ? '0.022' : '0.012'};
    }`, { toneMapped: true }));

  function passa(m, destino) { quad.material = m; R.setRenderTarget(destino); R.render(cena, cam); }
  const novo = (w, h, mais) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(w)), Math.max(2, Math.round(h)), Object.assign({ type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }, mais));
  function solta() { for (const n of niveis) n.dispose(); niveis = []; for (const a of [alvo, aoA, aoB]) if (a) { if (a.depthTexture) a.depthTexture.dispose(); a.dispose(); } alvo = aoA = aoB = null; }
  function prepara(w, h, n) {
    solta(); W = w; H = h; nivel = n; const dt = n > 1 ? new THREE.DepthTexture(w, h, THREE.UnsignedIntType) : null; alvo = novo(w, h, { samples: n > 1 ? 4 : 2, depthBuffer: true, depthTexture: dt });
    const q = n > 1 ? 6 : 4; let e = n > 1 ? 2 : 4; for (let i = 0; i < q && Math.min(w, h) / e > 6; i++, e *= 2) niveis.push(novo(w / e, h / e)); if (n > 1) { const f = n > 2 ? 1.4 : 2; aoA = novo(w / f, h / f); aoB = novo(w / f, h / f); }
    if (pode === null) { const g = R.getContext(); R.setRenderTarget(alvo); pode = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; R.setRenderTarget(null); if (!pode) solta(); }
  }
  /* devolve false quando o jogo deve desenhar do jeito simples */
  function desenha(r, c, camera, n, dt) {
    R = r; U.uHdr.value = n > 0 && pode !== false ? 1 : 0; if (!n || pode === false) { if (alvo) solta(); return false; }
    if (pode === null && !(R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'))) { pode = false; U.uHdr.value = 0; return false; }
    R.getDrawingBufferSize(tam); if (!alvo || tam.x !== W || tam.y !== H || n !== nivel) { prepara(tam.x, tam.y, n); if (!pode) { U.uHdr.value = 0; return false; } }
    tempo = (tempo + (dt || .016)) % 97; R.setRenderTarget(alvo); R.render(c, camera); const ac = R.autoClear; R.autoClear = false;
    if (n > 1) { const p = camera.projectionMatrix.elements; uAO.tProf.value = alvo.depthTexture; uAO.uProj.value.set(1 / p[0], 1 / p[5], p[10], p[14]); uAO.px.value.set(1 / aoA.width, 1 / aoA.height); uAO.uEsc.value = aoA.height * .5 * p[5]; passa(mAO, aoA); mBorra.uniforms.t.value = aoA.texture; mBorra.uniforms.px.value.copy(uAO.px.value); passa(mBorra, aoB); }
    let t = alvo.texture, w = W, h = H; mDesce.uniforms.lim.value = mistura(1.1, .95, Ceu.est.escuro); for (const m of niveis) { mDesce.uniforms.t.value = t; mDesce.uniforms.px.value.set((m.width < w * .3 ? 1 : .5) / w, (m.width < w * .3 ? 1 : .5) / h); passa(mDesce, m); mDesce.uniforms.lim.value = 0; t = m.texture; w = m.width; h = m.height; }
    for (let i = niveis.length - 1; i > 0; i--) { const a = niveis[i], b = niveis[i - 1]; mSobe.uniforms.t.value = a.texture; mSobe.uniforms.px.value.set(1 / a.width, 1 / a.height); mSobe.uniforms.f.value = .86; passa(mSobe, b); }
    /* raios: só quando o sol está perto do quadro */
    let ra = 0; if (n > 1) { sol.copy(U.uSolDir.value).multiplyScalar(500).add(camera.position).project(camera); if (sol.z < 1) { uF.uSolT.value.set(sol.x * .5 + .5, sol.y * .5 + .5); ra = suave(1.9, .9, Math.max(Math.abs(sol.x), Math.abs(sol.y))) * (1 - Ceu.est.escuro * .75) * suave(.95, .6, Ceu.est.nuvens) * (jog.dentro ? .35 : 1); } }
    const f = uF; f.tCena.value = alvo.texture; f.tBri.value = niveis[0].texture; f.tRaio.value = (niveis[1] || niveis[0]).texture; f.tAO.value = aoB ? aoB.texture : null; f.uRaios.value = ra * .2; f.uBri.value = mistura(.13, .2, Ceu.est.escuro); f.uTempo.value = tempo; f.uFrio.value = Ceu.est.escuro; f.uPx.value.set(1 / W, 1 / H); f.uSat.value = mistura(1.1, .98, Ceu.est.escuro); f.uFerido.value = typeof jog !== 'undefined' && jog.vivo ? suave(34, 6, jog.vida) : 0;
    passa(fim(n > 1 ? 2 : 1), null); R.autoClear = ac; return true;
  }
  return { desenha, solta, get pode() { return pode; }, get alvo() { return alvo; } };
})();
