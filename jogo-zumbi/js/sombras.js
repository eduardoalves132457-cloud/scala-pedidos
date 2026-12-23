'use strict';
/* Sombras macias de mentira para as qualidades Batata e Leve, que não calculam sombra de verdade.
   São manchas escuras deitadas no chão: uma chamada de desenho para quem anda e outra para as árvores. */
const Sombras = (() => {
  const NM = 72, NA = 110; let cena, gente = null, copas = null, ax = 1e9, az = 1e9, ah = -1, tA = 0, liga = false;
  const uni = { uForca: { value: .5 }, uNevoa: U.uNevoa };

  function faz(n) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, t] of [['lugar', 4], ['forma', 4], ['rampa', 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * t), t)); g.instanceCount = 0;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `attribute vec4 lugar, forma; attribute vec2 rampa; uniform vec2 uNevoa; varying vec3 vP;
        void main(){ float c = cos(forma.z), s = sin(forma.z); vec2 p = position.xz * forma.xy, q = vec2(p.x * c + p.y * s, p.y * c - p.x * s); vec4 mv = viewMatrix * vec4(lugar.x + q.x, lugar.y + dot(q, rampa), lugar.z + q.y, 1.0);
          vP = vec3(position.xz, lugar.w * exp(-pow(length(mv.xyz) * uNevoa.x, uNevoa.y))); if (forma.w > 0.5) vP.z = -vP.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uForca; varying vec3 vP; void main(){ vec2 q = vP.xy * vP.xy; float d = vP.z < 0.0 ? sqrt(sqrt(dot(q, q))) : length(vP.xy); gl_FragColor = vec4(0.012, 0.018, 0.03, abs(vP.z) * uForca * smoothstep(1.0, vP.z < 0.0 ? 0.62 : 0.25, d)); }` }));
    m.frustumCulled = false; m.renderOrder = 1; m.visible = false; cena.add(m); return m;
  }
  function monta(c) { cena = c; }
  function aplicaQualidade(q) { liga = !q.sombra; if (liga && !gente) { gente = faz(NM); copas = faz(NA); } if (gente) gente.visible = copas.visible = liga; ax = 1e9; }

  function poe(m, x, y, z, w, d, giro, quadrada, f, gx, gz) { const g = m.geometry, i = g.instanceCount; if (i >= g.attributes.lugar.count) return; g.instanceCount++; const L = g.attributes.lugar.array, F = g.attributes.forma.array, R = g.attributes.rampa.array, k = i * 4; L[k] = x; L[k + 1] = y + .035; L[k + 2] = z; L[k + 3] = f; F[k] = w; F[k + 1] = d; F[k + 2] = giro; F[k + 3] = quadrada; R[i * 2] = gx; R[i * 2 + 1] = gz; }
  const fecha = m => { const a = m.geometry.attributes; a.lugar.needsUpdate = a.forma.needsUpdate = a.rampa.needsUpdate = true; };
  /* tamanho da copa de um modelo; 0 quando não é árvore */
  function copaDe(md) { if (md.copa !== undefined) return md.copa; let r = 0, h = 0, n = 0; const P = md.pos; for (let i = 0; i < P.length; i += 3) if (P[i + 1] > 1.7) { r += Math.hypot(P[i], P[i + 2]); h += P[i + 1]; n++; } return md.copa = n > 60 && r / n > .7 ? { r: Math.min(3.6, r / n * 1.35), h: h / n } : 0; }

  /* a sombra do corpo estica para o lado oposto do sol; de noite ou nublado fica só a mancha embaixo */
  let dx = 0, dz = 0, estica = 0, giroS = 0;
  function corpo(x, y, z, alt, larg, f) {
    let gx = 0, gz = 0; const t = Mundo.altura(x, z); if (Math.abs(y - t) < .3) { gx = (Mundo.altura(x + .7, z) - t) / .7; gz = (Mundo.altura(x, z + .7) - t) / .7; }
    const c = Math.min(alt * 1.5, alt * estica) * .5; poe(gente, x + dx * c, y + (dx * gx + dz * gz) * c, z + dz * c, larg, larg + c, giroS, 0, f, gx, gz);
  }
  function atualiza(dt, x, y, z) {
    if (!liga) return; const D = U.uSolDir.value, E = Ceu.est, dia = 1 - E.escuro, h = Math.hypot(D.x, D.z) || 1, claro = dia * (1 - E.nuvens * .85) * suave(.02, .2, D.y); dx = -D.x / h; dz = -D.z / h; giroS = Math.atan2(dx, dz); estica = claro > .1 ? Math.min(1.5, h / Math.max(.2, D.y)) * claro : 0; uni.uForca.value = .3 + .34 * claro;
    gente.geometry.instanceCount = 0;
    if (jog.carro) { } else corpo(jog.x, jog.noChao ? jog.y : Mundo.piso(jog.x, jog.z, jog.y + .2), jog.z, 1.7, .42, 1);
    for (const q of Zumbis.lista) { if (q.afunda || !(q.dist < 34)) continue; if (q.tipo === 'cao') poe(gente, q.x, q.y, q.z, .34, .62, q.giro, 0, .9, 0, 0); else if (q.morto || q.caido > 0 || q.rasteja) corpo(q.x, q.y, q.z, .3, .62, .75); else corpo(q.x, q.y, q.z, 1.7 * q.esc, .4 * q.esc * (q.T.gordo || 1), .95); }
    { const c = Caramelo.c; if (c && !c.longe && dist2(c.x, c.z, x, z) < 1100) poe(gente, c.x, c.y, c.z, .26, .5, c.giro, 0, .8, 0, 0); }
    for (const c of Frota.lista) { if (dist2(c.x, c.z, x, z) > 3000) continue; const t = Mundo.altura(c.x, c.z), a = Math.sin(c.giro), b = Math.cos(c.giro), pi = Mundo.piso(c.x, c.z, c.y + .5); if (c.y - pi > 2.4) continue; const gx = Math.abs(pi - t) < .3 ? (Mundo.altura(c.x + 1, c.z) - Mundo.altura(c.x - 1, c.z)) / 2 : 0, gz = Math.abs(pi - t) < .3 ? (Mundo.altura(c.x, c.z + 1) - Mundo.altura(c.x, c.z - 1)) / 2 : 0, o = Math.min(.5, estica * .4); poe(gente, c.x + dx * o, pi + (dx * gx + dz * gz) * o, c.z + dz * o, c.V.w * .56 + (c.V.duas ? .12 : .16), c.V.d * .53 + .12, c.giro, 1, 1.15, gx, gz); }
    fecha(gente);
    /* árvores: refeito só quando o jogador anda um pouco ou o sol muda */
    tA -= dt; if (dist2(x, z, ax, az) < 16 && Math.abs(E.hora - ah) < .12 || tA > 0) return; ax = x; az = z; ah = E.hora; tA = .25; copas.geometry.instanceCount = 0; const L = [], R2 = Q.detalhe ? 2300 : 1100;
    for (const p of Mundo.pedacos) if (p.perto && p.perto.copas) for (const c of p.perto.copas) { const d = dist2(c.x, c.z, x, z); if (d < R2) L.push([d, c]); } L.sort((a, b) => a[0] - b[0]);
    for (const [, c] of L) { const e = Math.min(5, c.h * estica * .8), px = c.x + dx * e, pz = c.z + dz * e, t = Mundo.altura(px, pz), r = c.r; poe(copas, px, t, pz, r, r * (1 + estica * .22), giroS, 0, .8 * suave(R2, R2 * .6, dist2(c.x, c.z, x, z)), (Mundo.altura(px + 1.4, pz) - Mundo.altura(px - 1.4, pz)) / 2.8, (Mundo.altura(px, pz + 1.4) - Mundo.altura(px, pz - 1.4)) / 2.8); }
    fecha(copas);
  }
  return { monta, aplicaQualidade, atualiza, copaDe, refaz() { ax = 1e9; } };
})();
