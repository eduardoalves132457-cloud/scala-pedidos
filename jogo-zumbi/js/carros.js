'use strict';
/* Carros, moto e caminhão: suspensão em cada roda, pneu que agarra ou escorrega, câmbio, batida que gira o carro,
   lataria que amassa e marca de pneu no chão.
   No carro, x é a esquerda de quem dirige e z é a frente. giro cresce para a esquerda. */

const Frota = (() => {
  const lista = [], O = { x: 0, z: 0, ignora: null }, v3 = new THREE.Vector3(), CORES = [0xc8402c, 0x3f78a0, 0xe0d8c8, 0x5f7a4a, 0xd8a83a, 0x8a8f92, 0x6a3a4a, 0x2f4a68, 0xb86a2c, 0x4a4c52];
  const G = 9.8, FORCA = 1.32, TRACAO = { carro: 'f', fusca: 't', kombi: 't', picape: 't', jipe: '4', moto: 't', caminhao: 't' }, ANDAM = Object.keys(TRACAO);
  /* aderência e resistência do chão: mato, asfalto, terra, trilho, piso, água */
  const GRUDE = [.62, 1.02, .76, .64, .95, .5], ARRASTO = [.052, .011, .026, .06, .012, .3], SOBE = [0, .07, .045, .03, 0, 0];   // SOBE: a malha da rua fica um dedo acima do terreno
  let cena, mLata, mVidro, mLuz = [], mTras = [], feixe, luzF, geoVol;

  /* ---------- modelo: a tinta só pega na pintura, nunca no cromo, no banco ou no vidro ---------- */
  const geos = new Map();
  function geo(tipo, parte, cor) {
    const k = tipo + parte + cor; let g = geos.get(k); if (g) return g; const V = VEICULOS[tipo], md = V[parte], base = geos.get(tipo + parte) || geometriaDe(md); geos.set(tipo + parte, base); if (cor === undefined) return base;
    const c = new Uint8Array(md.cor.subarray ? md.cor.slice(0, md.n * 4) : md.cor), q = cor === 'queimado', r = (cor >> 16) & 255, gg = (cor >> 8) & 255, b = cor & 255;
    for (let i = 0; i < c.length; i += 4) { if (q) { const f = .13 + .1 * acasoDe(i, 3, 1), m = (c[i] + c[i + 1] + c[i + 2]) / 3; c[i] = 18 + m * f * 1.15; c[i + 1] = 16 + m * f; c[i + 2] = 14 + m * f * .9; c[i + 3] = 0; } else if (c[i] === c[i + 1] && c[i] === c[i + 2] && c[i] > 100) { c[i] = c[i] * r / 255; c[i + 1] = c[i + 1] * gg / 255; c[i + 2] = c[i + 2] * b / 255; } }
    g = new THREE.BufferGeometry(); g.setAttribute('position', base.attributes.position); g.setAttribute('normal', base.attributes.normal); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.boundingSphere = base.boundingSphere; geos.set(k, g); return g;
  }
  function monta(c) {
    cena = c; mLata = criaMaterial({ verniz: 1 }); mVidro = criaMaterial({ verniz: 1.7, transparent: true, opacity: .46, side: THREE.DoubleSide, depthWrite: false });
    for (const f of [0, 3.2]) { const m = criaMaterial({ emissive: 0xffe6b8, emissiveIntensity: f }); mLuz.push(m); } for (const f of [0, .7, 3]) mTras.push(criaMaterial({ emissive: 0xff2410, emissiveIntensity: f }));
    geoVol = geometriaDe(VEICULOS.volante); luzF = new THREE.SpotLight(0xffe8c0, 0, 70, .56, .75, 1.05); cena.add(luzF, luzF.target);
    /* feixe dos faróis: dois cones de luz no ar */
    const g = new THREE.BufferGeometry(), p = [], a = [], n = 14; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const t0 = i / n * TAU, t1 = (i + 1) / n * TAU, L = 9, R = 1.7, x = s; p.push(x, 0, 0, x + Math.cos(t0) * R, Math.sin(t0) * R * .7 - .35, L, x + Math.cos(t1) * R, Math.sin(t1) * R * .7 - .35, L); a.push(1, 0, 0); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 1));
    feixe = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uF: { value: 0 }, uHdr: U.uHdr }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float a; varying float vA; void main(){ vA = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uF, uHdr; varying float vA; void main(){ gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * uF * vA * vA * vA * mix(1.0, 0.42, uHdr), 1.0); }' })); feixe.visible = false; feixe.renderOrder = 4; feixe.frustumCulled = false; cena.add(feixe);
    montaRastro();
  }
  function cria(d) {
    const V = VEICULOS[d.tipo], R = V.rodas, m = V.massa, c = Object.assign({ vida: V.vida * .7, tanque: 6 }, d); delete c.am;
    Object.assign(c, { V, m, v: 0, volante: 0, incX: 0, incZ: V.duas ? -.2 : 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, marcha: 1, rpm: 0, troca: 0, ligado: false, partida: 0, falhas: 0, derrapa: 0, acorda: 0, pisa: 0, am: [], gas: 0, freando: 0, ar: 0, solo: 1, amortece: 0, baque: 0 });
    c.Ix = m * (V.d * V.d + V.h * V.h) / 12 * 1.1; c.Iy = m * (V.d * V.d + V.w * V.w) / 12 * .95; c.Iz = m * (V.w * V.w + V.h * V.h) / 12 * 1.25; c.hcg = V.h * .33; c.eixo = R.pos[0][1] - R.pos[R.pos.length - 1][1]; c.tr = TRACAO[d.tipo];
    c.sag = .085 * (V.macio || 1); c.k = m * G / R.pos.length / c.sag; c.cd = 2 * .34 * Math.sqrt(c.k * m / R.pos.length); { const u = V.marchas.length - 1, vt = V.marchas[u] * .94; c.arr = Math.max(.0002, (V.forca * FORCA * V.marchas[0] / V.marchas[u] * torque(.94) - .011 * G) / (vt * vt)); }
    const g = c.g = new THREE.Group(), det = c.det = new THREE.Group(); g.rotation.order = 'YXZ'; const cor = c.queimado ? 'queimado' : c.cor; c.corpo = new THREE.Mesh(geo(c.tipo, 'corpo', cor), mLata); c.corpo.castShadow = c.corpo.receiveShadow = true; det.add(c.corpo);
    if (V.vidro.n) { c.vidro = new THREE.Mesh(geo(c.tipo, 'vidro'), mVidro); c.vidro.renderOrder = 3; det.add(c.vidro); } c.mF = new THREE.Mesh(geo(c.tipo, 'farol'), mLuz[0]); c.mT = new THREE.Mesh(geo(c.tipo, 'lanterna'), mTras[0]); det.add(c.mF, c.mT);
    if (!V.duas) { const w = c.mVol = new THREE.Mesh(geoVol, mLata); w.position.set(V.volante[0], V.volante[1], V.volante[2]); w.rotation.set(V.volante[3], 0, 0); det.add(w); }
    c.rodas = R.pos.map(([px, pz]) => { const r = new THREE.Mesh(geo(c.tipo, 'roda'), mLata); r.castShadow = true; r.rotation.order = 'YXZ'; r.position.set(px, R.r, pz); det.add(r); return { px, pz, m: r, c: 0, h: null, rot: 0, om: 0, desl: 0, chao: true, N: 0, rx: 0, rz: 0, rasto: null }; });
    c.inteiro = new THREE.Mesh(geo(c.tipo, 'todo', cor), mLata); c.inteiro.castShadow = true; c.inteiro.visible = false; g.add(det, c.inteiro); cena.add(g); lista.push(c); c.y = Mundo.altura(c.x, c.z); assenta(c); for (const a of d.am || []) amassa(c, ...a, true); if (d.vq || c.queimado) quebraVidro(c, true); if (d.grade) poeGrade(c); if (c.queimado) queima(c); poeCol(c); return c;
  }
  function poeCol(c) { if (c.col) Mundo.tiraColisor(c.col); c.col = Mundo.poeColisor({ x: c.x, z: c.z, hw: c.V.w / 2 - .05, hd: c.V.d / 2 - .05, c: Math.cos(c.giro), s: Math.sin(c.giro), y0: c.y - .5, y1: c.y + c.V.h * (c.V.aberto ? .75 : 1), veiculo: c, metal: true, solto: true }); }
  /* põe o carro parado em cima do chão, com a inclinação do terreno */
  function assenta(c) {
    const s = Math.sin(c.giro), q = Math.cos(c.giro), a = c.eixo / 2, w = c.V.w / 2, h = (x, z) => Mundo.piso(x, z, c.y + .5), f = h(c.x + s * a, c.z + q * a), t = h(c.x - s * a, c.z - q * a), e = h(c.x + q * w, c.z - s * w), d = h(c.x - q * w, c.z + s * w); c.sup = Mundo.superficie(c.x, c.z, c.y); c.alt = SOBE[c.sup]; c.y = (c.V.duas ? (f + t) / 2 : (f + t + e + d) / 4) + c.alt; c.incX = Math.atan2(t - f, a * 2); c.incZ = c.V.duas ? -.2 : Math.atan2(e - d, w * 2); desenha(c);
  }
  function desenha(c) { const g = c.g; g.position.set(c.x, c.y, c.z); g.rotation.set(c.incX, c.giro, c.incZ); const r = c.V.rodas.r, est = c.est || 0, L = c.eixo; for (const w of c.rodas) { w.m.position.y = r - (c.queimado ? .07 : 0) + limita(w.c, -.13, .12); let e = 0; if (w.pz > .3) e = Math.abs(est) > .002 && !c.V.duas ? Math.atan(L / (L / Math.tan(est) - w.px)) : est; w.m.rotation.set(w.rot, e, 0); } if (c.mVol) c.mVol.rotation.y = c.volante * 1.9; }

  /* ---------- a física de um passo ---------- */
  const torque = f => f > 1 ? Math.max(0, 1 - (f - 1) * 9) : .74 + f * (1.06 - .88 * f);
  /* ac: acelera (+) ou freia/ré (−); dir: volante, + para a esquerda; mao: freio de mão; motor: ligado */
  function fisica(c, dt, ac, dir, mao, motor) {
    const V = c.V, m = c.m, W = c.rodas, n = W.length, L = c.eixo, duas = !!V.duas, s0 = Math.sin(c.giro), q0 = Math.cos(c.giro), v0 = c.vx * s0 + c.vz * q0, va = Math.abs(v0), sup = c.sup = Mundo.superficie(c.x, c.z, c.y), molhado = U.uMolhado.value;
    /* câmbio */
    if (ac < -.1 && v0 < 1.3 && c.marcha > 0) { c.marcha = -1; c.troca = .18; } else if (ac > .1 && v0 > -1.3 && c.marcha < 0) { c.marcha = 1; c.troca = .18; }
    const re = c.marcha < 0; let gas = motor ? re ? Math.max(0, -ac) : Math.max(0, ac) : 0; const freio = re ? Math.max(0, ac) : Math.max(0, -ac), M = V.marchas; let vg = re ? M[0] * 1.1 : M[c.marcha - 1], fr = va / vg; c.troca = Math.max(0, c.troca - dt);
    if (!re && c.troca <= 0 && c.solo > .3) { if (c.marcha < M.length && fr > (gas > .6 ? .93 : .62)) { c.marcha++; c.troca = V.som === 'caminhao' ? .5 : .24; if (c === jog.carro) Som.toca('cambio', { v: .7 }); } else if (c.marcha > 1 && va < M[c.marcha - 2] * (gas > .8 ? .74 : .46)) { c.marcha--; c.troca = .16; } vg = M[c.marcha - 1]; fr = va / vg; }
    if (c.troca > 0) gas *= .12; c.gas = amortece(c.gas, gas, 12, dt); c.freando = freio;
    const emb = c.marcha === 1 || re ? Math.max(fr, gas * .5) : fr, alvoR = motor ? limita(emb + (c.patina || 0) * .35, 0, 1.06) : 0; c.rpm = amortece(c.rpm, alvoR, alvoR > c.rpm ? 9 : 6, dt);
    const F = m * V.forca * FORCA * (M[0] / vg) * torque(fr) * gas * (re ? -1 : 1) * (sup === 5 ? .55 : 1), segura = motor ? m * .85 * (M[0] / vg) * Math.min(1, fr) * (1 - gas) : 0, parado = va < .5 && gas < .05;
    /* volante: fecha o ângulo com a velocidade e ajuda a corrigir quando o carro desgarra */
    const x0 = c.vx * q0 - c.vz * s0, beta = va > 4 && v0 > 0 ? Math.atan2(x0, v0) : 0, mu0 = mistura(GRUDE[sup], .92, V.terra ? (V.terra - .6) * 1.6 : 0) * V.aderencia * (1 - molhado * (sup === 1 ? .22 : .1)) * (sup === 1 || sup === 4 ? 1 : .97), dmax = Math.min(duas ? .5 : .62, Math.atan(L * mu0 * G * 1.18 / Math.max(1, va * va)) + (duas ? .012 : .075));
    c.volante = amortece(c.volante, dir, Math.abs(dir) > Math.abs(c.volante) ? 6.5 : 10, dt); const est = c.est = limita(c.volante * dmax + limita(beta, -.5, .5) * (duas ? .25 : .62), -.66, .66), sd = Math.sin(est), cd = Math.cos(est);
    const alt = c.alt = amortece(c.alt || 0, SOBE[sup], 12, dt), N = Math.max(1, Math.ceil(dt * 125)), h = dt / N, rr = ARRASTO[sup], nT = c.tr === '4' ? n : c.tr === 'f' ? 2 : n - (duas ? 1 : 2); let des = 0, pat = 0, noChao = 0, batida = 0, quem = null, bx = 0, bz = 0; c.lento = 0;
    for (let k = 0; k < N; k++) {
      const s = Math.sin(c.giro), q = Math.cos(c.giro), sx = Math.sin(c.incX), sz = duas ? 0 : Math.sin(c.incZ), vlx = c.vx * q - c.vz * s, vlz = c.vx * s + c.vz * q; let fx = 0, fz = 0, fy = 0, ty = 0, tx = 0, tz = 0, hf = 0, ht = 0, he = 0, hd = 0, nf = 0, nt = 0, ne = 0, nd = 0; noChao = 0;
      for (let i = 0; i < n; i++) {
        const w = W[i], px = w.px, pz = w.pz, X = c.x + px * q + pz * s, Z = c.z - px * s + pz * q; let H = Mundo.piso(X, Z, c.y + .12) + alt; if (sup === 0 || sup === 3) H += Ruido.em(X * .9, Z * .9) * .045 * Math.min(1, va * .2); else if (sup === 2) H += Ruido.em(X * 1.3, Z * 1.3) * .02 * Math.min(1, va * .2);
        const yb = c.y + px * sz - pz * sx, comp = H - yb, vh = w.h === null ? 0 : limita((H - w.h) / h, -4, 4); w.h = H; w.x = X; w.z = Z; w.c = comp;
        if (pz > 0) { hf += H; nf++; } else { ht += H; nt++; } if (px > 0) { he += H; ne++; } else { hd += H; nd++; }
        const vy = c.vy + px * c.wz - pz * c.wx; let Fn = 0; if (comp > -c.sag - .05) { Fn = c.k * (comp + c.sag) + c.cd * limita(vh - vy, -3.5, 3.5); if (comp > .1) Fn += c.k * 6 * (comp - .1); Fn = limita(Fn, 0, m * G * 2.2); }
        w.chao = Fn > 0; w.N = Fn; if (!w.chao) { w.desl = 0; w.om = amortece(w.om, 0, .6, h); w.rot += w.om * h; continue; } noChao++; fy += Fn; tx -= Fn * pz; tz += Fn * px;
        /* pneu */
        const dirige = pz > .3, S = dirige ? sd : 0, C = dirige ? cd : 1, ux = vlx + c.wy * pz, uz = vlz - c.wy * px, vf = ux * S + uz * C, vl = ux * C - uz * S, D = mu0 * Fn, me = 1 / (1 / m + pz * pz / c.Iy) / Math.max(1, n / 2), trava = mao && pz < 0; let Fx = 0, Fy = 0, d = 0;
        const puxa = c.tr === '4' || (c.tr === 'f' ? pz > 0 : pz < 0 && (n < 6 || pz < 0));
        if (trava) { const u = Math.hypot(vf, vl); if (u > .02) { const f = Math.min(D * .74, me * u / h * .5); Fx = -vf / u * f; Fy = -vl / u * f; } d = limita(u / 5, 0, 1); w.om = 0; }
        else {
          if (puxa) { Fx = F / nT; if (Math.abs(Fx) > D * .94) { pat = Math.max(pat, limita(Math.abs(Fx) / (D + 1) - .94, 0, 1)); Fx = Math.sign(Fx) * D * .9; } Fx -= Math.sign(vf) * Math.min(segura / nT, me * Math.abs(vf) / h * .4); }
          const fb = (freio * m * 9.2 * (pz > 0 ? 1.24 : .76) + (parado ? m * 5 : 0)) / n + rr * Fn; Fx -= Math.sign(vf) * Math.min(fb, me * Math.abs(vf) / h * .55, D);
          const al = Math.atan2(vl, Math.abs(vf) + .35); Fy = -D * Math.sin(1.5 * Math.atan(8.5 * al)); const lim = me * Math.abs(vl) / h * .55; if (Math.abs(Fy) > lim) Fy = Math.sign(Fy) * lim; const sobra = Math.sqrt(Math.max(0, D * D - Fx * Fx)); if (Math.abs(Fy) > sobra) Fy = Math.sign(Fy) * sobra;
          d = va > 3 ? limita((Math.abs(al) - .13) * 4, 0, 1) : 0; if (freio > .8 && va > 6) d = Math.max(d, limita(freio * m * 9.2 / n / (D + 1) - .8, 0, 1) * .7); const om = vf / V.rodas.r + (puxa ? pat * 30 * Math.sign(F) : 0); w.om = amortece(w.om, om, 30, h); if (puxa && pat > .05) d = Math.max(d, pat);
        }
        w.desl = amortece(w.desl, d, 14, h); des = Math.max(des, w.desl); w.rot += w.om * h; const lx = Fx * S + Fy * C, lz = Fx * C - Fy * S; fx += lx; fz += lz; ty += lx * pz - lz * px;
      }
      /* ladeira, vento e água */
      if (noChao > 1) { const sf = (hf / nf - ht / nt) / L, sl = duas ? 0 : (he / ne - hd / nd) / V.w; if (!(parado && Math.abs(sf) < .5)) fz -= m * G * sf / Math.sqrt(1 + sf * sf); if (Math.abs(vlx) > .3 || Math.abs(sl) > .35) fx -= m * G * sl / Math.sqrt(1 + sl * sl) * .8; }
      const ar = c.arr * m * Math.hypot(c.vx, c.vz); fx -= ar * vlx; fz -= ar * vlz; const fundo = sup === 5 ? Mundo.nivelAgua - c.y : 0; if (fundo > .1) { const a = Math.min(3, fundo * 3); fx -= vlx * m * a; fz -= vlz * m * a; }
      const ax = (fx * q + fz * s) / m, az = (-fx * s + fz * q) / m; c.vx += ax * h; c.vz += az * h; c.vy += (fy / m - G) * h; c.wy += ty / c.Iy * h; c.wy *= Math.exp(-(duas ? 2.6 : noChao ? .7 : .1) * h);
      c.wx += (tx - fz * c.hcg) / c.Ix * h; c.wx *= Math.exp(-(noChao ? 1.1 : .5) * h); if (!duas) { c.wz += (tz + fx * c.hcg) / c.Iz * h; c.wz *= Math.exp(-(noChao ? 1.1 : .3) * h); }
      if (!noChao) { c.ar += h; c.wx -= c.incX * .8 * h; } else { if (c.ar > .32 && c.vy < -2.2) c.baque = Math.max(c.baque, -c.vy); c.ar = 0; }
      c.x += c.vx * h; c.z += c.vz * h; c.y += c.vy * h; c.giro += c.wy * h; c.incX = limita(c.incX + c.wx * h, -.62, .62); if (Math.abs(c.incX) >= .62) c.wx *= -.2;
      if (duas) { const incl = c.andando ? limita(-Math.atan(c.wy * Math.max(0, vlz) / G) * 1.05, -.86, .86) : -.2; c.incZ = amortece(c.incZ, incl, 8, h); } else { c.incZ = limita(c.incZ + c.wz * h, -.7, .7); if (Math.abs(c.incZ) >= .7) c.wz *= -.2; }
      /* o fundo do carro não atravessa o chão */
      let fura = 0; for (const w of W) if (w.c > fura) fura = w.c; if (fura > .2) { c.y += fura - .2; if (c.vy < 0) { c.baque = Math.max(c.baque, -c.vy); c.vy *= -.1; } }
      const b = colide(c); if (b > batida) { batida = b; quem = BAT.col; bx = BAT.x; bz = BAT.z; }
      if (Mundo.profundidade(c.x, c.z) > 1.15) { c.x -= c.vx * h * 1.5; c.z -= c.vz * h * 1.5; c.vx *= -.1; c.vz *= -.1; }
    }
    c.solo = noChao / n; c.patina = amortece(c.patina || 0, pat, 10, dt); c.derrapa = des; const s = Math.sin(c.giro), q = Math.cos(c.giro); c.v = c.vx * s + c.vz * q; if (Math.abs(c.v) < .03 && gas < .05 && Math.hypot(c.vx, c.vz) < .05) { c.v = c.vx = c.vz = 0; c.wy *= .5; }
    if (batida > 1.2) bateu(c, batida, quem, bx, bz); desenha(c); return batida;
  }

  /* ---------- batidas ---------- */
  const BAT = { col: null, x: 0, z: 0, nx: 0, nz: 0 };
  /* uns círculos ao longo do carro contra as paredes, com impulso no ponto do toque (por isso o carro roda ao bater de quina) */
  function colide(c) {
    const V = c.V, r = V.w / 2 * .95, L = V.d / 2 - r, n = Math.max(2, Math.ceil(L * 2 / (r * 1.7)) + 1); let forte = 0; O.ignora = c.col;
    const vel = Math.hypot(c.vx, c.vz);
    for (let i = 0; i < n; i++) {
      const k = 1 - 2 * i / (n - 1), s = Math.sin(c.giro), q = Math.cos(c.giro); O.x = c.x + s * L * k; O.z = c.z + q * L * k; if (vel > 2.2) derruba(c, O.x, O.z, r, vel);
      const x = O.x, z = O.z; Mundo.resolve(O, r, c.y + .1, Math.max(1.2, V.h * .7)); const dx = O.x - x, dz = O.z - z, d = Math.hypot(dx, dz); if (d < 1e-4) continue; const quem = Mundo.toque.col, nx = dx / d, nz = dz / d, o = quem && quem.veiculo; let j = 0;
      /* r: do meio do carro até o ponto do toque */
      const rx = s * L * k - nx * r, rz = q * L * k - nz * r, rn = nx * rz - nz * rx, tx = -nz, tz = nx, rt = tx * rz - tz * rx; let vpx = c.vx + c.wy * rz, vpz = c.vz - c.wy * rx, inv = 1 / c.m + rn * rn / c.Iy, ox = 0, oz = 0, on = 0;
      if (o) { ox = c.x + rx - o.x; oz = c.z + rz - o.z; on = nx * oz - nz * ox; vpx -= o.vx + o.wy * oz; vpz -= o.vz - o.wy * ox; inv += 1 / o.m + on * on / o.Iy; const f = o.m / (c.m + o.m); c.x += dx * f; c.z += dz * f; o.x -= dx * (1 - f); o.z -= dz * (1 - f); o.acorda = 2.5; }
      else { c.x += dx; c.z += dz; }
      const vn = vpx * nx + vpz * nz; if (vn < 0) { j = -(1 + (vn < -3 ? .22 : .05)) * vn / inv; c.vx += j * nx / c.m; c.vz += j * nz / c.m; c.wy += j * rn / c.Iy; if (o) { o.vx -= j * nx / o.m; o.vz -= j * nz / o.m; o.wy -= j * on / o.Iy; }
        const vt = vpx * tx + vpz * tz, jt = limita(-vt / (1 / c.m + rt * rt / c.Iy), -j * .32, j * .32); c.vx += jt * tx / c.m; c.vz += jt * tz / c.m; c.wy += jt * rt / c.Iy; const f = j / c.m; if (f > forte) { forte = f; BAT.col = quem; BAT.x = c.x + rx; BAT.z = c.z + rz; BAT.nx = nx; BAT.nz = nz; if (o && f > 1.2) bateu(o, j / o.m, null, BAT.x, BAT.z, true); } }
    }
    c.wy = limita(c.wy, -5, 5); return forte;
  }
  /* o que é leve o bastante para o carro levar embora */
  function derruba(c, x, z, r, vel) {
    const L = Mundo.celula(x, z); for (let k = L.length - 1; k >= 0; k--) {
      const q = L[k]; if (!q || q.teto || q.piso || q.veiculo || q.y1 <= c.y + .1 || q.y0 > c.y + 1.6) continue; const o = q.objeto, lata = o && o.carro && TRACAO[o.veic] ? VEICULOS[o.veic].massa : 0, P = lata ? null : Fisica.peso(q); if (lata ? c.m * vel < lata * 2.4 : !P || c.m * vel < P.f) continue; const dx = x - q.x, dz = z - q.z; let d;
      if (q.r !== undefined) d = Math.hypot(dx, dz) - q.r; else { const lx = dx * q.c - dz * q.s, lz = dx * q.s + dz * q.c; d = Math.hypot(lx - limita(lx, -q.hw, q.hw), lz - limita(lz, -q.hd, q.hd)); } if (d > r + .08) continue;
      if (lata) { Fisica.tiraDoPedaco(q, true); soltaSucata(o).acorda = 4; continue; }
      const perde = P.m / (c.m + P.m) * 1.1; c.vx *= 1 - perde; c.vz *= 1 - perde; c.vy += Math.min(1.2, P.m / c.m * 3); Fisica.arranca(q, c.vx, c.vz, vel, P); if (c === jog.carro) { Efeitos.treme(Math.min(.5, .1 + P.m / 200)); if (P.m > 25) c.vida -= P.m * .02 * vel * .3; } if (P.m > 40) amassa(c, limita((q.x - c.x) * Math.cos(c.giro) - (q.z - c.z) * Math.sin(c.giro), -c.V.w / 2, c.V.w / 2), .7, limita((q.x - c.x) * Math.sin(c.giro) + (q.z - c.z) * Math.cos(c.giro), -c.V.d / 2, c.V.d / 2), 0, 0, 0, .06, .5);
    }
  }
  function bateu(c, f, quem, bx, bz, outro) {
    const s = Math.sin(c.giro), q = Math.cos(c.giro), dx = bx - c.x, dz = bz - c.z, lx = dx * q - dz * s, lz = dx * s + dz * q; if (c.bateT > 0 && f < c.bateF * 1.2) return; c.bateT = .22; c.bateF = f;
    if (f > 2) { amassa(c, lx, c.V.h * .42, lz, -lx, .1, -lz, Math.min(.42, f * .034), .55 + f * .05); const dano = (f - 1.8) * (c.grade && lz > c.V.d * .3 ? 4 : 7.5) * 900 / Math.max(900, c.m * .75); if (!c.sucata) fere(c, dano); }
    const y = c.y + .6; Efeitos.faisca(bx, y, bz, Math.min(16, 3 + f * 2 | 0)); if (f > 4) { Efeitos.lasca(bx, y, bz, lx * .3, lz * .3, 0x3a3c40, 5); for (let i = 0; i < Math.min(5, f * .5); i++) Fisica.caco(bx, y, bz, c.vx * .3 + acaso(-3, 3), acaso(2, 5), c.vz * .3 + acaso(-3, 3), c.cor); } if (f > 7) quebraVidro(c);
    Som.toca(f > 6 ? 'batidaForte' : 'batida', { x: bx, z: bz, v: Math.min(1.1, .25 + f / 11), r: 900 / (600 + c.m * .35) + .2 }); Zumbis.barulho(bx, bz, 22 + f * 3);
    if (c !== jog.carro || outro && f < 2) return; Efeitos.treme(Math.min(1.1, f / 9)); if (navigator.vibrate && Ctl.toque) try { navigator.vibrate(Math.min(90, f * 9)); } catch (e) { }
    if (f > 5.5 && c.V.duas) { cai(c, f); return; } if (f > 8) Jogador.fere((f - 7) * 4.2, 'batida'); if (quem && quem.alvo) { if (Mundo.danoPorta(quem.alvo, f * 34)) { c.vx *= .8; c.vz *= .8; } Nav.sujar(); } if (quem && quem.obra) Obras.fere(quem.obra, f * 30);
  }
  /* tombo de moto: a pessoa voa por cima do guidão */
  function cai(c, f) { const vx = c.vx, vz = c.vz; sai(true); jog.vx = -BAT.nx * 2 + vx * .5; jog.vz = -BAT.nz * 2 + vz * .5; jog.vy = 4.5; jog.noChao = false; Jogador.fere(Math.min(88, (f - 4) * 3.8), 'batida'); if (jog.vivo) UI.aviso('Você caiu da moto.', 'ruim'); }

  /* empurra os vértices da lataria perto da pancada; guarda a lista para o amassado ficar no jogo salvo */
  function amassa(c, lx, ly, lz, dx, dy, dz, prof, raio, carregando) {
    if (c.V.duas || prof < .02) return; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; if (!carregando || c.am.length < 14) { const a = [lx, ly, lz, dx, dy, dz, prof, raio].map(v => +v.toFixed(2)); c.am.push(a); if (c.am.length > 14) c.am.shift(); }
    if (!c.propria) { const g = c.corpo.geometry, n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.BufferAttribute(g.attributes.position.array.slice(), 3)); n.setAttribute('normal', new THREE.BufferAttribute(g.attributes.normal.array.slice(), 4, true)); n.setAttribute('color', new THREE.BufferAttribute(g.attributes.color.array.slice(), 4, true)); n.boundingSphere = g.boundingSphere; c.corpo.geometry = n; c.propria = g.attributes.position.array; }
    const P = c.corpo.geometry.attributes.position, N = c.corpo.geometry.attributes.normal, K = c.corpo.geometry.attributes.color, p = P.array, o = c.propria, r2 = raio * raio;
    for (let i = 0; i < p.length; i += 9) {
      let mexeu = false; for (let v = 0; v < 9; v += 3) { const x = p[i + v] - lx, y = (p[i + v + 1] - ly) * .8, z = p[i + v + 2] - lz, d2 = x * x + y * y + z * z; if (d2 > r2) continue; const f = 1 - Math.sqrt(d2) / raio, e = prof * f * (1.1 + .7 * (acasoDe(Math.round(o[i + v] * 50), Math.round(o[i + v + 1] * 50), Math.round(o[i + v + 2] * 50)) - .5)); for (const [k, u] of [[0, dx], [1, dy - .25], [2, dz]]) p[i + v + k] = limita(p[i + v + k] + u * e, o[i + v + k] - .4, o[i + v + k] + .4); mexeu = true; }
      if (!mexeu) continue; const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = 127 / (Math.hypot(nx, ny, nz) || 1), b = i / 9 * 12; for (let v = 0; v < 3; v++) { N.array[b + v * 4] = nx * L; N.array[b + v * 4 + 1] = ny * L; N.array[b + v * 4 + 2] = nz * L; for (let k = 0; k < 3; k++) K.array[b + v * 4 + k] *= .93; }
    }
    P.needsUpdate = N.needsUpdate = K.needsUpdate = true; if (prof > .12 && lz > c.V.d * .36) c.farolQ = true;
  }
  /* respinga a frente do carro quando atropela */
  function suja(c, lz) { if (!c.propria) amassa(c, 0, .5, c.V.d / 2 * Math.sign(lz || 1), 0, 0, -1, .021, .4); if (!c.propria) return; const P = c.corpo.geometry.attributes.position.array, K = c.corpo.geometry.attributes.color, y0 = acaso(.4, c.V.h * .7), x0 = acaso(-.6, .6), z0 = c.V.d / 2 * Math.sign(lz || 1); for (let i = 0; i < P.length / 3; i++) { const d = Math.hypot(P[i * 3] - x0, P[i * 3 + 1] - y0, (P[i * 3 + 2] - z0) * .45); if (d > .42) continue; const k = i * 4, f = .65 * (1 - d / .42) + .15; K.array[k] = mistura(K.array[k], 104, f); K.array[k + 1] = mistura(K.array[k + 1], 18, f); K.array[k + 2] = mistura(K.array[k + 2], 14, f); } K.needsUpdate = true; }
  function quebraVidro(c, quieto) { if (c.vq || !c.vidro) return; c.vq = 1; c.vidro.visible = false; if (quieto) return; Som.toca('vidro', { x: c.x, z: c.z }); for (let i = 0; i < 14; i++) Efeitos.lasca(c.x + acaso(-.7, .7), c.y + c.V.h * .75, c.z + acaso(-.7, .7), acaso(-1, 1), acaso(-1, 1), 0xbcd4d8, 1); }
  function poeGrade(c) { c.grade = 1; if (c.V.duas) return; const m = c.mGrade = new THREE.Mesh(geos.get('grade' + c.tipo) || geos.set('grade' + c.tipo, geometriaDe(VEICULOS.grade(c.V.w, c.tipo === 'caminhao' ? .62 : .32))).get('grade' + c.tipo), mLata); m.position.z = c.V.d / 2 + .09; m.castShadow = true; c.det.add(m); }
  function queima(c) { c.queimado = true; c.vida = 0; c.ligado = false; c.corpo.geometry = geo(c.tipo, 'corpo', 'queimado'); c.propria = null; const a = c.am.slice(); c.am = []; for (const q of a) amassa(c, ...q); c.inteiro.geometry = geo(c.tipo, 'todo', 'queimado'); quebraVidro(c, true); c.mF.visible = c.mT.visible = false; if (c.mVol) c.mVol.visible = false; desenha(c); }

  /* ---------- quem dirige ---------- */
  /* ponto do carro no mundo, já com a inclinação */
  function ponto(c, x, y, z, o) { const s = Math.sin(c.giro), q = Math.cos(c.giro), sx = Math.sin(c.incX), cx = Math.cos(c.incX), sz = Math.sin(c.incZ), cz = Math.cos(c.incZ), x1 = x * cz - y * sz, y1 = x * sz + y * cz, y2 = y1 * cx - z * sx, z2 = y1 * sx + z * cx; o[0] = c.x + x1 * q + z2 * s; o[1] = c.y + y2; o[2] = c.z - x1 * s + z2 * q; return o; }
  /* V.lugar é o quadril de quem dirige; o corpo é medido a partir de um ponto .54 abaixo dele */
  const PT = [0, 0, 0], MAOS = [0, 0, 0, 0, 0, 0]; function assento(c, o) { const [ax, ay, az] = c.V.lugar; ponto(c, ax, ay - .04, az, PT); return o.set(PT[0], PT[1], PT[2]); }
  /* onde ficam as mãos: no aro do volante, girando com ele, ou nas manoplas da moto. Primeiro a esquerda, depois a direita */
  function maos(c) {
    const V = c.V, a = c.volante * 1.9; for (let i = 0; i < 2; i++) { const l = i ? -1 : 1; if (V.duas) { const e = (c.est || 0) * .8, ce = Math.cos(e), se = Math.sin(e), gx = .33 * l, gz = -.26; ponto(c, gx * ce + gz * se, V.volante[1], V.volante[2] - gx * se + gz * ce, PT); } else { const [vx, vy, vz, t] = V.volante, g = -a + (l > 0 ? .25 : Math.PI - .25), px = Math.cos(g) * .17, pz = Math.sin(g) * .17, ct = Math.cos(t), st = Math.sin(t); ponto(c, vx + px, vy - pz * st, vz + pz * ct, PT); } MAOS[i * 3] = PT[0]; MAOS[i * 3 + 1] = PT[1]; MAOS[i * 3 + 2] = PT[2]; } return MAOS;
  }
  function entra(c) {
    if (c.vida <= 0) return; jog.carro = c; c.andando = true; jog.mirando = 0; jog.golpe = jog.uso = null; jog.recarga = 0; jog.abaixado = false; if (c.col) { Mundo.tiraColisor(c.col); c.col = null; } if (!c.V.aberto) Som.toca('portaCarro'); Som.preparaMotor(c.V.som); Zumbis.barulho(c.x, c.z, 22); Cam.giro = c.giro; Nav.sujar(); Metas.fez('dirigiu'); UI.sujo = true; c.ligado = false; c.partida = 0; c.falhas = 0; if (c.tanque <= 0) UI.aviso('Sem gasolina. Abasteça com um galão.', 'ruim');
  }
  function sai(forca) {
    const c = jog.carro; if (!c) return; const vel = Math.hypot(c.vx, c.vz); jog.carro = null; c.andando = false; c.ligado = false; c.gas = 0; c.pisa = 0; c.acorda = 6; c.solta = vel > 4; const q = Math.cos(c.giro), s = Math.sin(c.giro); let ok = false;
    for (const l of [1, -1]) { O.ignora = null; O.x = c.x + q * (c.V.w / 2 + .55) * l; O.z = c.z - s * (c.V.w / 2 + .55) * l; const x = O.x, z = O.z, y = Mundo.resolve(O, .34, c.y); if (dist(x, z, O.x, O.z) < .5) { jog.x = O.x; jog.z = O.z; jog.y = y; ok = true; break; } } if (!ok) { jog.x = c.x - s * (c.V.d / 2 + .6); jog.z = c.z - q * (c.V.d / 2 + .6); jog.y = c.y; }
    jog.vx = c.vx * .8; jog.vz = c.vz * .8; jog.vy = 0; poeCol(c); Nav.sujar(); if (!c.V.aberto) Som.toca('portaCarro', { r: .92 }); Som.motor(null); Som.laco('derrapa', 0); Som.laco('rodagem', 0); Som.laco('cascalho', 0); Som.laco('ventania', 0); UI.sujo = true;
    if (vel > 5 && !forca) { jog.vy = 2.2; jog.noChao = false; if (vel > 7) Jogador.fere((vel - 6) * 2.1, 'batida'); if (jog.vivo) Jogador.rola(true); }
  }
  let ruido = 0, tBuz = 0;
  function dirige(dt) {
    const c = jog.carro, V = c.V, C = Ctl, tem = c.tanque > 0 && c.vida > 0;
    /* partida: motor ruim pode falhar algumas vezes */
    if (!c.ligado && tem) {
      if (c.partida < 0) c.partida = Math.min(0, c.partida + dt);
      else { if (c.partida === 0) Som.toca('partida', { r: V.duas ? 1.5 : V.som === 'caminhao' ? .72 : V.som === 'diesel' ? .85 : 1 }); c.partida += dt; if (c.partida >= (V.duas ? .55 : V.som === 'caminhao' ? 1.25 : .85)) { const f = c.vida / V.vida; if (f > .4 || Math.random() < .4 + c.falhas * .25) { c.ligado = true; c.rpm = .45; Som.toca('pega_' + V.som); Efeitos.fumaca(...tras(c, .1), .6); } else { c.falhas++; c.partida = -.35; Zumbis.barulho(c.x, c.z, 16); if (c.falhas === 1) UI.pequeno('O motor não pega'); } } }
    }
    if (!tem) c.ligado = false;
    const motor = c.ligado, mao = C.teclas.has('Space'); fisica(c, dt, C.mz, -C.mx, mao, motor); if (jog.carro !== c) return; const vel = Math.hypot(c.vx, c.vz), s = Math.sin(c.giro), q = Math.cos(c.giro);
    atropela(c, vel); if (jog.carro !== c) return;
    if (motor) { c.tanque = Math.max(0, c.tanque - dt * (c.gas * .034 + .004) * V.gasto * (EST.quem === 'tonho' ? .5 : 1)); if (c.tanque <= 0) UI.aviso('Acabou a gasolina.', 'ruim'); }
    /* sons e barulho */
    if (V.som === 'caminhao') { const vv = Math.hypot(c.vx, c.vz); if (vv > 4) c.vinha = 1; else if (vv < .7 && c.vinha) { c.vinha = 0; Som.toca('freioAr', { x: c.x, z: c.z }); } }
    Som.motor(motor ? V.som : null, c.rpm, c.gas, c.vida / V.vida); const duro = c.sup === 1 || c.sup === 4; Som.laco('derrapa', duro && c.solo > .2 ? limita(c.derrapa * 1.2 - .1, 0, 1) * Math.min(1, vel / 7) * (1 - U.uMolhado.value * .55) : 0, .8 + vel * .012 + c.derrapa * .1); Som.laco('cascalho', !duro && c.solo > .2 ? Math.min(1, vel / 15) * (.5 + c.derrapa * .6) : 0, .7 + vel * .02); Som.laco('rodagem', duro ? Math.min(.9, vel / 32) : 0, .65 + vel * .016); Som.laco('ventania', limita((vel - 12) / 26, 0, 1) * (V.aberto || c.vq ? 1.3 : .6), .8 + vel * .012);
    c.ruido = (c.ruido || 0) - dt; if (c.ruido <= 0 && motor) { c.ruido = .6; Zumbis.barulho(c.x, c.z, 16 + c.rpm * 24 + vel * .7, false); } tBuz -= dt; if ((C.apertou('empurra') || C.apertou('assobia')) && tBuz <= 0) { tBuz = .35; Som.toca('buzina_' + V.som); Zumbis.barulho(c.x, c.z, 60); } if (C.apertou('lanterna')) { c.farol = !(c.farol === undefined ? Ceu.est.escuro > .45 : c.farol); Som.toca('clique'); }
    if (c.baque > 2.4) { Som.toca('suspensao', { v: Math.min(1, c.baque / 8) }); Efeitos.treme(Math.min(.8, c.baque / 9)); for (const w of c.rodas) if (c.sup !== 1) Efeitos.poeira(w.x, c.y, w.z, 2, 0xb89a74, 1.4); if (c.baque > 9 && !V.duas) fere(c, (c.baque - 8) * 9); if (c.baque > 11) Jogador.fere((c.baque - 10) * 6, 'batida'); } c.baque = 0;
    if (motor && c.gas > .6 && c.rpm < .75 && Math.random() < dt * 9 * (V.som === 'caminhao' || V.som === 'diesel' ? 2 : 1)) Efeitos.fumaca(...tras(c, .1), V.som === 'caminhao' ? .8 : .42, V.som === 'quatro' || V.duas ? 0x8a8884 : 0x3a3836, .6);
    jog.x = c.x; jog.y = c.y; jog.z = c.z; jog.vx = c.vx; jog.vz = c.vz; EST.conta.metros += vel * dt; jog.folego = Math.min(jog.M.folegoMax, jog.folego + dt * 20);
    /* a câmera volta sozinha para trás do carro, olhando um pouco para dentro da curva */
    c.semOlhar = Math.abs(C.olhaX) + Math.abs(C.olhaY) > .0015 ? 0 : (c.semOlhar || 0) + dt; if (vel > 2 && c.semOlhar > (C.toque ? .5 : .8)) { const vai = c.v < -1.5 ? Math.atan2(-s, -q) : c.giro + limita(difAngulo(c.giro, Math.atan2(c.vx, c.vz)), -.7, .7) * .55 + c.wy * .12; Cam.giro = amorteceAngulo(Cam.giro, vai, 1.4 + Math.min(2.4, vel * .11), dt); Cam.inc = amortece(Cam.inc, V.duas ? -.17 : -.16, 1.3, dt); }
  }
  const tras = (c, y) => { const s = Math.sin(c.giro), q = Math.cos(c.giro), l = -c.V.d / 2 - .1, e = -c.V.w * .3; return [c.x + s * l + q * e, c.y + .3 + y, c.z + q * l - s * e]; };
  function atropela(c, vel) {
    const V = c.V, s = Math.sin(c.giro), q = Math.cos(c.giro);
    for (const z of Zumbis.lista) {
      if (z.dist > V.d) continue; const dx = z.x - c.x, dz = z.z - c.z, lx = dx * q - dz * s, lz = dx * s + dz * q; if (Math.abs(lx) > V.w / 2 + z.raio || Math.abs(lz) > V.d / 2 + z.raio || Math.abs(z.y - c.y) > 1.6) continue;
      if (z.morto) { if (vel > 2 && !z.pisado && Math.abs(lx) < V.w / 2) { z.pisado = 1; c.vy += Math.min(1.1, 260 / c.m); Som.toca('osso', { v: .7, r: .8 }); Efeitos.sangue(z.x, z.y + .2, z.z, c.vx * .1, c.vz * .1, 8, 1, z.y); if (Fisica.chuta) Fisica.chuta(z, c.vx * .5, 1.5, c.vz * .5); } continue; }
      const px = c.vx + c.wy * dz, pz = c.vz - c.wy * dx, vp = Math.hypot(px, pz);   // velocidade da lataria no ponto do toque
      if (vp > 3) {
        const d = Math.hypot(dx, dz) || 1, mz = z.grande ? 420 : 78 * z.esc, k = mz / (c.m + mz), forca = vp * vp * 1.55 * (c.grade ? 1.5 : 1) * Math.min(1.6, .6 + c.m / 2200) + 14; if (z.batido > 0) continue; z.batido = .35;
        Zumbis.fere(z, forca, { dx: px / vp * .85 + dx / d * .4, dz: pz / vp * .85 + dz / d * .4, emp: vp * .42, sobe: vp * .16 + 1, arma: 'batida', y: z.y + .8 }); c.vx *= 1 - k * .8; c.vz *= 1 - k * .8; if (!c.sucata) c.vida -= (z.grande ? 16 : 2) * (c.grade ? .35 : 1) * Math.min(1, 1100 / c.m); suja(c, lz); if (vp > 9 && Math.random() < .5) amassa(c, limita(lx, -V.w / 2, V.w / 2), .7, limita(lz, -V.d / 2, V.d / 2), -lx, 0, -lz, .05, .5); if (vp > 13 && Math.random() < .25) quebraVidro(c);
        Som.toca('atropela', { v: Math.min(1, .5 + vp / 24) }); Efeitos.treme(Math.min(.55, .15 + vp * .015)); if (z.morto) Metas.fez('atropelou'); if (V.duas && (z.grande || vp > 6 && Math.random() < .3)) { BAT.nx = -px / vp; BAT.nz = -pz / vp; cai(c, 6); return; } if (c.vida <= 0) fere(c, 0.1);
      } else { const f = lx < 0 ? -1 : 1, e = (V.w / 2 + z.raio - Math.abs(lx)) * f; z.x += q * e; z.z -= s * e; }
    }
  }
  function fere(c, v, z) {
    if (c.queimado || c.morreEm > 0) return; c.vida -= v; if (z) { Som.toca('lata', { x: c.x, z: c.z }); Efeitos.faisca(c.x + acaso(-.8, .8), c.y + .8, c.z + acaso(-.8, .8), 3); if (Math.random() < .18) { const q = Math.cos(c.giro), s = Math.sin(c.giro), dx = z.x - c.x, dz = z.z - c.z, lx = dx * q - dz * s, lz = dx * s + dz * q; amassa(c, limita(lx, -c.V.w / 2, c.V.w / 2), .9, limita(lz, -c.V.d / 2, c.V.d / 2), -lx, 0, -lz, .07, .4); } if (!c.vq && c.vida < c.V.vida * .55 && Math.random() < .2) quebraVidro(c); }
    if (c === jog.carro && z) Jogador.fere(z.T.dano * (c.vq || c.V.aberto ? 1 : .55), 'mordida', z.x - jog.x, z.z - jog.z, z.nome); if (c.vida <= 0 && !c.sucata) { c.vida = 0; c.morreEm = 4; c.ligado = false; UI.aviso('O motor pegou fogo. Saia de perto!', 'ruim'); Som.toca('fogoPega', { x: c.x, z: c.z }); }
  }

  /* ---------- todo quadro ---------- */
  function atualiza(dt) {
    for (const c of lista) {
      const d2 = dist2(c.x, c.z, jog.x, jog.z), meu = c === jog.carro; c.bateT = Math.max(0, (c.bateT || 0) - dt); const vis = d2 < 48400; if (c.g.visible !== vis) c.g.visible = vis; if (!vis && !meu) continue; const perto = d2 < 2600 || meu; if (c.det.visible !== perto) { c.det.visible = perto; c.inteiro.visible = !perto; }
      /* empurrado por outro carro, ou rolando sozinho depois que a pessoa pulou */
      if (!meu && c.acorda > 0) { if (c.col) Mundo.tiraColisor(c.col); c.col = null; fisica(c, dt, 0, 0, !c.solta, false); const vel = Math.hypot(c.vx, c.vz); if (vel > 3) atropelaSolto(c, vel); poeCol(c); if (vel > .15 || Math.abs(c.wy) > .1 || Math.abs(c.vy) > .15) c.acorda = Math.max(c.acorda, .7); else c.acorda -= dt; if (vel < 3) c.solta = false; if (c.acorda <= 0) { c.vx = c.vy = c.vz = c.wx = c.wy = c.wz = 0; Nav.sujar(); } if (c.saqueI) { c.saqueI.x = c.x - Math.sin(c.giro) * c.V.d * .48; c.saqueI.z = c.z - Math.cos(c.giro) * c.V.d * .48; c.saqueI.y = c.y + .8; } }
      const cap = c.V.capo, sx = Math.sin(c.giro) * cap, sz = Math.cos(c.giro) * cap; if (!c.queimado && !c.sucata && c.vida > 0 && c.vida < c.V.vida * .35 && d2 < 3600 && Math.random() < dt * (c.vida < c.V.vida * .16 ? 14 : 6)) Efeitos.fumaca(c.x + sx, c.y + c.V.h * .6, c.z + sz, .6, c.vida < c.V.vida * .16 ? 0x2a2826 : 0x9a9a98);
      if (c.morreEm > 0) { c.morreEm -= dt; if (Math.random() < dt * 45) Efeitos.fogo(c.x + sx + acaso(-.4, .4), c.y + c.V.h * .55, c.z + sz + acaso(-.4, .4), .4, 1.3); if (c.morreEm <= 0) { if (meu) sai(true); queima(c); c.vy = 5; c.wx = acaso(-1.5, 1.5); c.wz = acaso(-1.5, 1.5); c.acorda = 3; Acoes.explode(c.x, c.y + .4, c.z, 7, 230); for (let i = 0; i < 6; i++) Fisica.caco(c.x, c.y + 1, c.z, acaso(-7, 7), acaso(4, 9), acaso(-7, 7), 0x2a2826); } }
      if (perto) rastros(c, dt); const luz = meu && c.tanque > 0 && !c.queimado && (c.farol === undefined ? Ceu.est.escuro > .45 : c.farol); c.mF.material = mLuz[luz && !c.farolQ ? 1 : 0]; c.mT.material = mTras[meu && c.freando > .1 ? 2 : luz ? 1 : 0]; if (meu) farois(c, luz);
    }
    if (!jog.carro) { luzF.intensity = 0; feixe.visible = false; } desenhaRastro();
  }
  /* carro sem dono também derruba quem estiver na frente */
  function atropelaSolto(c, vel) { const s = Math.sin(c.giro), q = Math.cos(c.giro); for (const z of Zumbis.lista) { if (z.morto || z.batido > 0) continue; const dx = z.x - c.x, dz = z.z - c.z; if (dx * dx + dz * dz > c.V.d * c.V.d) continue; const lx = dx * q - dz * s, lz = dx * s + dz * q; if (Math.abs(lx) > c.V.w / 2 + z.raio || Math.abs(lz) > c.V.d / 2 + z.raio) continue; z.batido = .4; Zumbis.fere(z, vel * vel * 1.5 + 10, { dx: c.vx / vel, dz: c.vz / vel, emp: vel * .4, sobe: 1.5, arma: 'batida', y: z.y + .8 }); Som.toca('atropela', { x: z.x, z: z.z }); } }
  function farois(c, luz) {
    luzF.intensity = luz ? (c.farolQ ? 90 : 260) * (U.uHdr.value ? .6 : 1) : 0; feixe.visible = luz && Ceu.est.escuro > .3 && !c.farolQ; if (!luz) return; const s = Math.sin(c.giro), q = Math.cos(c.giro), f = c.V.farois[0], z = c.V.d * .5, inc = Math.sin(c.incX); luzF.position.set(c.x + s * z, c.y + f[1] - inc * z + .1, c.z + q * z); luzF.target.position.set(c.x + s * (z + 16), c.y + f[1] - 1.3 - inc * (z + 16), c.z + q * (z + 16));
    if (feixe.visible) { feixe.position.set(c.x + s * z, c.y + f[1] - inc * z, c.z + q * z); feixe.rotation.set(c.incX + .03, c.giro, 0, 'YXZ'); feixe.scale.set(Math.max(.02, f[0]), 1, 1); feixe.material.uniforms.uF.value = .1 * suave(.3, .8, Ceu.est.escuro) * (1 + Ceu.est.chuva * .8); }
  }

  /* ---------- marcas de pneu e poeira ---------- */
  const NR = 700; let ras, rasP, rasC, rasI = 0, rasSujo = false;
  function montaRastro() {
    const g = new THREE.BufferGeometry(); rasP = new Float32Array(NR * 12); rasC = new Float32Array(NR * 16); g.setAttribute('position', new THREE.BufferAttribute(rasP, 3)); g.setAttribute('cor', new THREE.BufferAttribute(rasC, 4)); const ix = new Uint16Array(NR * 6); for (let i = 0; i < NR; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6); g.setIndex(new THREE.BufferAttribute(ix, 1));
    ras = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uNevoa: U.uNevoa, uAmb: { value: 1 } }, vertexShader: 'attribute vec4 cor; uniform vec2 uNevoa; varying vec4 vC; void main(){ vec4 mv = viewMatrix * vec4(position, 1.0); vC = cor; vC.a *= exp(-pow(length(mv.xyz) * uNevoa.x, uNevoa.y)); gl_Position = projectionMatrix * mv; }', fragmentShader: 'uniform float uAmb; varying vec4 vC; void main(){ gl_FragColor = vec4(vC.rgb * uAmb, vC.a); }' })); ras.frustumCulled = false; ras.renderOrder = 1; cena.add(ras);
  }
  function rastros(c, dt) {
    const vel = Math.hypot(c.vx, c.vz), V = c.V; if (vel < .8 && !(c.patina > .1)) { for (const w of c.rodas) w.rasto = null; return; } const e = V.rodas.e * .5, macio = c.sup === 0 || c.sup === 2, seco = Ceu.est.chuva < .4;
    for (const w of c.rodas) {
      const forca = !w.chao ? 0 : macio ? .16 + w.desl * .3 : c.sup === 1 || c.sup === 4 ? limita(w.desl * 1.3 - .25, 0, .75) : 0;
      if (w.desl > .3 && w.chao && Math.random() < dt * 26 * w.desl) { if (macio) Efeitos.poeira(w.x, c.y, w.z, 1, seco ? 0xb08a62 : 0x6a5038, seco ? 2.6 : 1.2); else if (c.sup === 1 && vel > 3) Efeitos.fumaca(w.x, c.y + .1, w.z, .5, 0xc8c6c2, .7); } else if (macio && seco && w.pz < 0 && vel > 5 && Math.random() < dt * vel * .55) Efeitos.poeira(w.x, c.y, w.z, 1, 0xb89a74, 1.5 + vel * .05); else if (!seco && w.pz < 0 && vel > 7 && Math.random() < dt * vel * .7) Efeitos.respingo(w.x, c.y + .1, w.z, 2);
      if (c.sup === 5 && vel > 1.5 && Math.random() < dt * 20) Efeitos.respingo(w.x, Mundo.nivelAgua, w.z, 4);
      if (forca < .05) { w.rasto = null; continue; } const y = w.h + .022, dx = c.vx / (vel || 1), dz = c.vz / (vel || 1), R = w.rasto; if (R && dist2(R[0], R[1], w.x, w.z) < .09) continue; const l = [w.x, w.z, w.x - dz * e, y, w.z + dx * e, w.x + dz * e, y, w.z - dx * e, forca]; if (R && dist2(R[0], R[1], w.x, w.z) < 9) { const i = rasI; rasI = (rasI + 1) % NR; rasP.set([R[2], R[3], R[4], R[5], R[6], R[7], l[2], l[3], l[4], l[5], l[6], l[7]], i * 12); const [r, g, b] = macio ? [.12, .07, .04] : [.018, .018, .02]; rasC.set([r, g, b, R[8], r, g, b, R[8], r, g, b, forca, r, g, b, forca], i * 16); rasSujo = true; } w.rasto = l;
    }
  }
  function desenhaRastro() { if (!rasSujo) return; rasSujo = false; ras.geometry.attributes.position.needsUpdate = ras.geometry.attributes.cor.needsUpdate = true; ras.material.uniforms.uAmb.value = mistura(1, .12, Ceu.est.escuro); }

  /* ---------- o que dá para fazer perto de um carro ---------- */
  function acoes(poe) {
    for (const c of lista) {
      if (dist2(c.x, c.z, jog.x, jog.z) > 40 || c.morreEm > 0 || c.sucata) continue; const V = c.V, N = V.a + ' ' + V.nome.toLowerCase(), s = Math.sin(c.giro), q = Math.cos(c.giro), l = limita((jog.x - c.x) * s + (jog.z - c.z) * q, -V.d / 2, V.d / 2), x = c.x + s * l, z = c.z + q * l, y = c.y + .9, r = V.w / 2 + 1.25, k = 'v' + c.id, frente = l > V.d * .3, atras = l < -V.d * .3; if (c.queimado) { poe(x, y, z, r, { txt: 'Carcaça queimada', nada: true, k }); continue; }
      const galao = () => { Bolsa.tira('gasolina'); c.tanque = Math.min(V.tanque, c.tanque + 10); Som.toca('bebe', { r: .6 }); UI.sujo = true; Metas.fez('abasteceu'); }, conserta = () => { const mec = EST.quem === 'tonho'; c.vida = Math.min(V.vida, Math.max(0, c.vida) + V.vida * (mec ? 1 : .5)); c.falhas = 0; if (Math.random() < .4) { Bolsa.tira('ferramentas'); UI.aviso('A caixa de ferramentas ficou vazia.'); } Som.toca('martelo'); if (c.vida > V.vida * .8 && c.am.length) desamassa(c); UI.sujo = true; };
      if (c.tanque < V.tanque * .75 && Bolsa.tem('gasolina') && (c.tanque < 3 || atras)) poe(x, y, z, r, { txt: 'Abastecer ' + N, t: 1.6, vasc: true, k, nota2: -.3, faz: galao });
      else if ((frente || c.vida <= 0) && c.vida < V.vida * .75 && Bolsa.tem('ferramentas')) poe(x, y, z, r, { txt: c.vida <= 0 ? 'Refazer o motor' : 'Consertar o motor', t: c.vida <= 0 ? 5 : 2.6, vasc: true, k, nota2: -.3, faz: conserta });
      else if (c.vida <= 0) poe(x, y, z, r, { txt: 'Motor destruído (precisa de ferramentas)', nada: true, k });
      else if (frente && !c.grade && !V.duas && Bolsa.pode({ metal: 6, fita: 1 })) poe(x, y, z, r, { txt: 'Pôr grade de aço na frente (6 metais e fita)', t: 3, vasc: true, k, nota2: -.3, faz: () => { Bolsa.gasta({ metal: 6, fita: 1 }); poeGrade(c); Som.toca('martelo'); UI.aviso('Agora ' + N + ' passa por cima de zumbi sem sofrer tanto.'); UI.sujo = true; } });
      else if (atras && !V.duas) poe(x, y, z, r, { txt: 'Abrir o porta-malas', k, faz: () => { c.cont = c.cont || {}; Som.toca('portaCarro'); UI.abre('bau', c); } });
      else poe(x, y, z, r, { txt: (V.duas ? 'Subir n' : 'Dirigir ') + N + (c.tanque <= 0 ? ' (sem gasolina)' : ''), k, faz: () => entra(c) });
    }
  }
  function desamassa(c) { c.am = []; c.propria = null; c.corpo.geometry = geo(c.tipo, 'corpo', c.cor); c.farolQ = false; if (c.vidro) { c.vq = 0; c.vidro.visible = true; } }
  /* carro largado que levou uma pancada forte vira um corpo solto */
  function soltaSucata(o) { let n = 0, longe = null, md = 0; for (const c of lista) if (c.sucata) { n++; const d = dist2(c.x, c.z, jog.x, jog.z); if (d > md) { md = d; longe = c; } } if (n >= 14 && longe) some(longe); const c = cria({ id: 's' + o.id, x: o.x, z: o.z, giro: o.giro, tipo: o.veic, cor: o.tinta === undefined ? 0xb8b4a8 : o.tinta, tanque: 0, vida: 0, sucata: 1 }); c.vida = 0; if (o.velho >= 0) quebraVidro(c, true); if (o.inter) { c.saqueI = o.inter; const p = Mundo.pedacoEm(o.x, o.z); if (p && p.perto) p.perto.interativos.push(o.inter); } return c; }
  function some(c) { cena.remove(c.g); if (c.propria) c.corpo.geometry.dispose(); if (c.col) Mundo.tiraColisor(c.col); const i = lista.indexOf(c); if (i >= 0) lista.splice(i, 1); }

  function inicia(salvos) {
    limpa(); const novo = (v, i) => ({ id: i, x: v.x, z: v.z, giro: v.giro, tipo: v.tipo || ANDAM[Math.floor(acasoDe(i, 9, 4) * 4)], cor: v.cor || CORES[i % CORES.length], tanque: v.tanque !== undefined ? v.tanque : umDe([2, 4, 6, 9]), vida: VEICULOS[v.tipo || 'carro'].vida * (.5 + acasoDe(i, 3, 3) * .45) });
    if (salvos) { salvos.forEach(cria); MAPA.vagas.forEach((v, i) => { if (!salvos.some(s => s.id === i)) cria(novo(v, i)); }); } else MAPA.vagas.forEach((v, i) => cria(novo(v, i)));
  }
  function limpa() { if (jog.carro) { jog.carro = null; Som.motor(null); for (const l of ['derrapa', 'rodagem', 'cascalho', 'ventania']) Som.laco(l, 0); } for (const c of lista.slice()) some(c); lista.length = 0; if (rasC) { rasC.fill(0); rasSujo = true; } }
  const guarda = () => lista.map(c => { const o = { id: c.id, x: +c.x.toFixed(2), z: +c.z.toFixed(2), giro: +c.giro.toFixed(3), tipo: c.tipo, cor: c.cor, tanque: +c.tanque.toFixed(2), vida: Math.round(c.vida) }; for (const k of ['queimado', 'vq', 'grade', 'sucata']) if (c[k]) o[k] = 1; if (c.am.length) o.am = c.am; if (c.cont && Object.keys(c.cont).length) o.cont = c.cont; return o; });
  return { monta, inicia, atualiza, dirige, assento, maos, ponto, entra, sai, fere, acoes, lista, guarda, limpa, soltaSucata, fisica, cria, amassa, quebraVidro, geo, some };
})();
