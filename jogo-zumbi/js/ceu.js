'use strict';
/* Céu, sol, lua, clima e passagem do tempo. */

const Ceu = (() => {
  const C = h => new THREE.Color(h);
  /* hora, topo do céu, horizonte, luz direta, força dela, luz do céu, luz do chão, força delas, visibilidade em metros */
  const QUADROS = [
    [0, 0x0b1626, 0x1c2f3d, 0x9fbce8, 1.15, 0x55789f, 0x34474a, 1.75, 210],
    [4.6, 0x0c1829, 0x20323f, 0x9fbce8, 1.05, 0x55789f, 0x34474a, 1.7, 200],
    [5.4, 0x2a3a5c, 0xa8685c, 0xe08a6a, .35, 0x7484a4, 0x5c4e4a, 1.4, 230],
    [6.2, 0x4d7099, 0xf0a878, 0xffb47c, 1.5, 0x9bb0ca, 0x9a8068, 1.65, 330],
    [7.6, 0x4a86bd, 0xf3d3a8, 0xffdcae, 2.7, 0xb2cce2, 0xb39c78, 1.85, 460],
    [10, 0x3a7cc0, 0xcfdfdf, 0xfff1da, 3.3, 0xbcd8f0, 0xc2ad84, 1.95, 520],
    [14, 0x3578bd, 0xccdcd9, 0xfff4e0, 3.4, 0xbcd8f0, 0xc2ad84, 1.95, 520],
    [16.4, 0x4a7fb2, 0xf1d2a2, 0xffe0b0, 3.0, 0xb6ccdf, 0xbf9f70, 1.85, 480],
    [17.7, 0x46648f, 0xf3a765, 0xffa65c, 2.5, 0xaeb0c4, 0xb08260, 1.75, 400],
    [18.6, 0x2c3a60, 0xd0694a, 0xff7440, 1.1, 0x8a86a8, 0x80605a, 1.6, 310],
    [19.15, 0x17223c, 0x5e4452, 0xc08090, .3, 0x5f6c8c, 0x43474f, 1.55, 240],
    [20.1, 0x0b1626, 0x1c2f3d, 0x9fbce8, 1.1, 0x55789f, 0x34474a, 1.7, 210],
    [24, 0x0b1626, 0x1c2f3d, 0x9fbce8, 1.15, 0x55789f, 0x34474a, 1.75, 210],
  ].map(q => ({ h: q[0], topo: C(q[1]), hor: C(q[2]), luz: C(q[3]), i: q[4], hc: C(q[5]), hg: C(q[6]), hi: q[7], vis: q[8] }));

  const NASCER = 5.5, POR = 18.95;
  const uni = {
    uTempo: U.uTempo, uCeuTopo: U.uCeuTopo, uCeuHor: U.uCeuHor, uSolCor: U.uSolCor, uSolDir: U.uSolDir,
    uAstro: { value: new THREE.Vector3(0, 1, 0) }, uAstroCor: { value: C(0xffffff) }, uEstrelas: { value: 0 }, uNuvens: { value: .4 }, uRelampago: { value: 0 }, uLua: { value: 0 },
  };
  const est = { dia: 1, hora: 8, sangue: 0, clima: 'limpo', chuva: 0, nuvens: .3, vis: 1, vento: .06, relampago: 0, trocaEm: 60, escuro: 0, correndo: true };
  const alvo = { chuva: 0, nuvens: .3, vis: 1, vento: .06 };
  const CLIMAS = {
    limpo: { chuva: 0, nuvens: .28, vis: 1, vento: .06 },
    nublado: { chuva: 0, nuvens: .78, vis: .82, vento: .1 },
    neblina: { chuva: 0, nuvens: .6, vis: .3, vento: .03 },
    chuva: { chuva: .6, nuvens: .92, vis: .6, vento: .15 },
    tempestade: { chuva: 1, nuvens: 1, vis: .45, vento: .26 },
  };
  let cupula, sol, hemi, serra, chuvaMalha;
  const tmpA = C(0), tmpB = C(0), tmpV = new THREE.Vector3(), SANGUE = { topo: C(0x240708), hor: C(0x6a1c12), luz: C(0xff6a4a), hc: C(0x9a5448) }, CINZA = C(0x8d979c);

  function monta(cena) {
    const g = new THREE.SphereGeometry(800, 24, 16);
    cupula = new THREE.Mesh(g, new THREE.ShaderMaterial({
      defines: { OITAVAS: 4 }, uniforms: uni, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
      vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
      fragmentShader: `varying vec3 vD; uniform float uTempo, uEstrelas, uNuvens, uRelampago, uLua; uniform vec3 uAstro, uAstroCor;` + GLSL_CEU + `
        float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float val(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        float nuvem(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < OITAVAS; i++) { s += a * val(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 1.7; a *= 0.5; } return s / (1.0 - a * 2.0); }
        void main(){
          vec3 d = normalize(vD);
          vec3 c = corDoCeu(vec3(d.x, max(d.y, 0.0), d.z));
          if (d.y > 0.0) {
            if (uEstrelas > 0.01) {
              vec3 a = abs(d); vec2 q = a.y > a.x && a.y > a.z ? d.xz / a.y : a.x > a.z ? d.zy / a.x + 3.7 : d.xy / a.z + 8.1;
              vec2 g = floor(q * 90.0), f = fract(q * 90.0) - 0.5; float s = hash(g);
              float br = smoothstep(0.985, 1.0, s) * smoothstep(0.16, 0.0, length(f - (vec2(hash(g + 3.1), hash(g + 7.7)) - 0.5) * 0.6));
              c += vec3(0.85, 0.92, 1.0) * br * uEstrelas * (0.7 + 0.3 * sin(uTempo * 3.0 + s * 900.0)) * smoothstep(0.0, 0.25, d.y);
            }
            float ang = dot(d, uAstro);
            float disco = smoothstep(cos(mix(0.026, 0.05, uLua)), cos(mix(0.022, 0.046, uLua)), ang);
            float manchas = mix(1.0, 0.72 + 0.28 * val(d.xy * 60.0 + d.zz * 31.0), uLua);
            c = mix(c, uAstroCor * manchas, disco);
            c += uAstroCor * 0.10 * pow(max(ang, 0.0), 220.0);
            /* nuvens: massa com borda desfiada, lado do sol claro e barriga escura */
            vec2 p = d.xz / (d.y + 0.16) * 1.25 + uTempo * vec2(0.0055, 0.002); p += 0.45 * vec2(val(p * 0.8 + 3.0), val(p * 0.8 - 9.0));
            float lim = mix(0.63, 0.26, uNuvens), n = nuvem(p), cob = smoothstep(lim, lim + 0.13 + uNuvens * 0.1, n);
            if (cob > 0.003) {
              float som = clamp((nuvem(p + normalize(uSolDir.xz + 0.001) * 0.2) - lim) * 3.2 + (n - lim) * 1.6, 0.0, 1.0); vec3 cl = uCeuHor * 1.02 + uSolCor * mix(0.42, 0.10, uNuvens), es = mix(uCeuTopo, uCeuHor, 0.62) * mix(0.84, 0.62, uNuvens);
              vec3 cn = mix(cl, es, som) + uSolCor * pow(max(ang, 0.0), 9.0) * (1.0 - cob) * 0.8; c = mix(c, cn, cob * smoothstep(0.015, 0.17, d.y) * 0.96);
            }
          }
          c += vec3(0.7, 0.78, 1.0) * uRelampago * (0.4 + 0.6 * smoothstep(-0.1, 0.5, d.y));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    cupula.frustumCulled = false; cupula.renderOrder = -10; cena.add(cupula);

    /* serra no horizonte: três cristas que acompanham a câmera e dão fundo ao mundo */
    const m = new Malha(4000); m.tremor = 0;
    for (let k = 0; k < 3; k++) {
      const N = 84, R = 560 - k * 70, alt = [92, 60, 36][k], A = i => i / N * TAU;
      const H = i => { i = ((i % N) + N) % N; const a = A(i); return 8 + alt * (.42 + .58 * Math.abs(Ruido.camadas(Math.cos(a) * (2.2 + k) + k * 9, Math.sin(a) * (2.2 + k) + 40, 3)) * 1.7); };
      for (let i = 0; i < N; i++) {
        const a = A(i), b = A(i + 1), x0 = Math.cos(a) * R, z0 = Math.sin(a) * R, x1 = Math.cos(b) * R, z1 = Math.sin(b) * R, c = [0x3a4a44, 0x34443a, 0x2e3d31][k];
        m.quad(x1, -40, z1, x0, -40, z0, x0, H(i), z0, x1, H(i + 1), z1, c, 1, 1);
      }
    }
    serra = new THREE.Mesh(m.geometria(), new THREE.ShaderMaterial({
      uniforms: uni, side: THREE.DoubleSide, depthWrite: false, depthTest: false, vertexColors: true,
      vertexShader: `varying vec3 vC, vD; varying float vH; void main(){ vC = pow(color.rgb, vec3(2.2)); vec4 w = modelMatrix * vec4(position, 1.0); vD = w.xyz - cameraPosition; vH = length(position.xz); gl_Position = projectionMatrix * viewMatrix * w; gl_Position.z = gl_Position.w * 0.99999; }`,
      fragmentShader: `varying vec3 vC, vD; varying float vH; uniform float uRelampago;` + GLSL_CEU + `
        void main(){ vec3 d = normalize(vD); vec3 h = corDoCeu(vec3(d.x, max(d.y, 0.0) * 0.35, d.z));
          float t = mix(0.62, 0.86, smoothstep(410.0, 570.0, vH));
          vec3 c = mix(vC * (uCeuHor + uCeuTopo) * 0.5, h, t + (1.0 - t) * smoothstep(0.05, -0.02, d.y));
          gl_FragColor = vec4(c + uRelampago * 0.2, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    serra.frustumCulled = false; serra.renderOrder = -9; cena.add(serra);

    hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.5); cena.add(hemi);
    sol = new THREE.DirectionalLight(0xffffff, 3);
    sol.shadow.camera.near = 1; sol.shadow.camera.far = 300; sol.shadow.bias = -.0006; sol.shadow.normalBias = .05;
    cena.add(sol); cena.add(sol.target);

    /* chuva: riscos que se repetem em volta da câmera, movidos na placa de vídeo */
    const N = 900, pos = new Float32Array(N * 6), fase = new Float32Array(N * 2), r = criaSorteio(5);
    for (let i = 0; i < N; i++) {
      const x = r() * 28, y = r() * 16, z = r() * 28;
      pos.set([x, y, z, x, y, z], i * 6); fase[i * 2] = 0; fase[i * 2 + 1] = 1;
    }
    const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gc.setAttribute('ponta', new THREE.BufferAttribute(fase, 1));
    chuvaMalha = new THREE.LineSegments(gc, new THREE.ShaderMaterial({
      uniforms: { uTempo: U.uTempo, uForca: { value: 0 }, uCor: { value: C(0xaab8c0) } }, transparent: true, depthWrite: false,
      vertexShader: `attribute float ponta; uniform float uTempo; varying float vA;
        void main(){ vec3 p = position; p.y -= uTempo * 17.0; p.x += uTempo * 1.6; vec3 b = cameraPosition - vec3(14.0, 7.0, 14.0); p = mod(p - b, vec3(28.0, 16.0, 28.0)) + b; p.y += ponta * 0.7; p.x -= ponta * 0.04; vA = 1.0 - ponta * 0.8; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uForca; uniform vec3 uCor; varying float vA; void main(){ gl_FragColor = vec4(uCor, vA * 0.5 * uForca); }`,
    }));
    chuvaMalha.frustumCulled = false; chuvaMalha.visible = false; cena.add(chuvaMalha);
  }

  function aplicaQualidade(q) {
    const oi = [3, 4, 6][q.detalhe]; if (cupula.material.defines.OITAVAS !== oi) { cupula.material.defines.OITAVAS = oi; cupula.material.needsUpdate = true; }
    sol.castShadow = q.sombra > 0;
    if (q.sombra > 0) {
      if (sol.shadow.mapSize.x !== q.sombra) { sol.shadow.mapSize.set(q.sombra, q.sombra); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } }
      const c = sol.shadow.camera; c.left = c.bottom = -q.sombraRaio; c.right = c.top = q.sombraRaio; c.updateProjectionMatrix();
    }
    chuvaMalha.geometry.setDrawRange(0, q.chuva * 2);
  }

  const noite = () => est.hora >= 19 || est.hora < 5.5;
  function mudaClima(nome) { est.clima = nome; Object.assign(alvo, CLIMAS[nome]); est.trocaEm = acaso(90, 210); }
  function sorteiaClima() {
    const v = Math.random();
    if (est.dia === 1 && est.hora < 20) return mudaClima(v < .75 ? 'limpo' : 'nublado');
    mudaClima(v < .46 ? 'limpo' : v < .68 ? 'nublado' : v < .8 ? 'neblina' : v < .93 ? 'chuva' : 'tempestade');
  }

  /* velocidade: o dia (5h30 às 19h) dura cerca de 8,5 minutos e a noite, cerca de 5 */
  const ritmo = () => noite() ? 10.5 / 300 : 13.5 / 510;

  function atualiza(dt, x, y, z, camPos) {
    U.uTempo.value = (U.uTempo.value + dt) % 3600;
    let virou = false;
    if (est.correndo) {
      est.hora += dt * ritmo();
      if (est.hora >= 24) { est.hora -= 24; est.dia++; virou = true; }
      est.trocaEm -= dt; if (est.trocaEm <= 0) sorteiaClima();
    }
    const k = 1 - Math.exp(-dt * .12);
    for (const c of ['chuva', 'nuvens', 'vis', 'vento']) est[c] += (alvo[c] - est[c]) * k;
    U.uMolhado.value = limita(U.uMolhado.value + (est.chuva > .15 ? dt * .05 : -dt * .012), 0, 1);

    const h = est.hora; let i = 1; while (QUADROS[i].h < h) i++;
    const a = QUADROS[i - 1], b = QUADROS[i], t = (h - a.h) / (b.h - a.h), lp = (p, q, o) => o.copy(p).lerp(q, t);
    lp(a.topo, b.topo, U.uCeuTopo.value); lp(a.hor, b.hor, U.uCeuHor.value); lp(a.luz, b.luz, sol.color); lp(a.hc, b.hc, hemi.color); lp(a.hg, b.hg, hemi.groundColor);
    let luz = mistura(a.i, b.i, t), amb = mistura(a.hi, b.hi, t), vis = mistura(a.vis, b.vis, t);

    /* tempo fechado: tudo puxa para o cinza e a luz direta some */
    const f = suave(.45, 1, est.nuvens) * .85, lumi = .3 * U.uCeuHor.value.r + .59 * U.uCeuHor.value.g + .11 * U.uCeuHor.value.b;
    tmpA.copy(CINZA).multiplyScalar(limita(lumi * 1.5, .03, .85));
    U.uCeuHor.value.lerp(tmpA, f * .8); U.uCeuTopo.value.lerp(tmpA, f * .75); luz *= 1 - f * .72; amb *= 1 - f * .12;

    /* lua de sangue */
    const sg = est.sangue;
    if (sg > 0) { U.uCeuTopo.value.lerp(SANGUE.topo, sg * .9); U.uCeuHor.value.lerp(SANGUE.hor, sg * .85); sol.color.lerp(SANGUE.luz, sg); hemi.color.lerp(SANGUE.hc, sg * .7); luz *= 1 + sg * .5; }

    const ehDia = h >= NASCER && h < POR;
    est.escuro = 1 - suave(5.2, 6.6, h) * (1 - suave(18.2, 19.4, h));
    let ang;
    if (ehDia) { ang = Math.PI * (h - NASCER) / (POR - NASCER); tmpV.set(Math.cos(ang), Math.max(Math.sin(ang), .12), -.4 * Math.sin(ang) - .12); }
    else { const hh = h < 12 ? h + 24 : h; ang = Math.PI * (hh - POR) / (NASCER + 24 - POR); tmpV.set(Math.cos(ang) * .8, .42 + .5 * Math.sin(ang), .45); }
    tmpV.normalize();
    U.uSolDir.value.copy(tmpV); uni.uAstro.value.copy(tmpV);
    U.uSolCor.value.copy(sol.color).multiplyScalar(ehDia ? mistura(.35, 1, suave(3.2, 1.2, luz)) * (1 - f * .8) * suave(0, .5, luz + .2) : .1 + sg * .35);
    uni.uLua.value = ehDia ? 0 : 1; uni.uAstroCor.value.copy(sol.color).multiplyScalar(ehDia ? 3.2 * (1 - f) + .2 : 1.1 * (1 - f * .8) + sg);
    uni.uEstrelas.value = suave(.55, 1, est.escuro) * (1 - est.nuvens * .8) * (1 - sg * .5); uni.uNuvens.value = est.nuvens;
    U.uBrilho.value = mistura(.25, 2.6, est.escuro);
    U.uSombraNuvem.value = ehDia ? .42 * suave(.12, .4, est.nuvens) * (1 - f) * suave(.5, 2, luz) : 0;

    /* relâmpagos */
    est.relampago = Math.max(0, est.relampago - dt * 3.2);
    if (est.chuva > .75 && Math.random() < dt * .07) { est.relampago = 1; if (est.aoRelampejar) est.aoRelampejar(); }
    const rl = est.relampago * (.6 + .4 * Math.sin(est.relampago * 40)); uni.uRelampago.value = rl;

    sol.intensity = luz + rl * 1.5; hemi.intensity = amb + rl * 2.2;
    const D = Math.max(vis * est.vis / Q.nevoa * .92, 46); U.uNevoa.value.set(2.08 / D, 1.5);
    U.uVento.value.z = est.vento; est.alcance = D;

    chuvaMalha.visible = est.chuva > .04; chuvaMalha.material.uniforms.uForca.value = est.chuva; chuvaMalha.material.uniforms.uCor.value.copy(hemi.color).multiplyScalar(.5 + amb * .3);

    /* a luz direta segue o jogador, presa ao tamanho do ponto da sombra para não tremer */
    if (Q.sombra > 0) {
      const passo = Q.sombraRaio * 2 / Q.sombra * 4, sx = Math.round(x / passo) * passo, sy = Math.round(y / passo) * passo, sz = Math.round(z / passo) * passo;
      sol.target.position.set(sx, sy, sz); sol.position.set(sx + tmpV.x * 130, sy + tmpV.y * 130, sz + tmpV.z * 130);
    } else { sol.target.position.set(x, y, z); sol.position.set(x + tmpV.x * 130, y + tmpV.y * 130, z + tmpV.z * 130); }
    serra.position.set(camPos.x, 0, camPos.z);
    return virou;
  }

  return { est, monta, atualiza, aplicaQualidade, mudaClima, sorteiaClima, noite, ritmo, get sol() { return sol; }, get hemi() { return hemi; }, get chuvaNoChao() { return est.chuva; } };
})();
