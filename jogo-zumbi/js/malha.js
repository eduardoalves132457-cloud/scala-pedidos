'use strict';
/* Gerador de malhas low-poly com cor por vértice, e os materiais do jogo.
   Tudo que aparece na tela é modelado por código: não há arquivo de imagem nem de modelo 3D. */

/* Valores que os materiais e o céu compartilham. O arquivo ceu.js muda estes números a cada quadro. */
const U = {
  uTempo: { value: 0 },
  uVento: { value: new THREE.Vector3(1, .4, .06) },   // direção x, direção z, força
  uCeuTopo: { value: new THREE.Color(.2, .4, .8) },
  uCeuHor: { value: new THREE.Color(.7, .7, .7) },
  uSolCor: { value: new THREE.Color(1, .8, .5) },
  uSolDir: { value: new THREE.Vector3(0, 1, 0) },
  uNevoa: { value: new THREE.Vector2(.004, 1.5) },
  uBrilho: { value: .4 },
  uMolhado: { value: 0 },
  uSombraNuvem: { value: 0 },   // quanto a sombra das nuvens escurece o chão
  uHdr: { value: 0 },           // 1 quando pos.js cuida do acabamento da imagem
};

const GLSL_CEU = `
uniform vec3 uCeuTopo, uCeuHor, uSolCor, uSolDir;
vec3 corDoCeu(vec3 d) {
  float h = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(uCeuHor, uCeuTopo, 1.0 - pow(1.0 - h, 3.4));
  float s = max(dot(d, uSolDir), 0.0);
  return c + uSolCor * (0.30 * pow(s, 5.0) * (1.0 - h * 0.7) + 0.28 * pow(s, 42.0));
}`;

/* Ruído com derivada: devolve valor, d/dx e d/dy. Serve para a cor e para o relevo fino do chão. */
const GLSL_RUIDO = `
float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 ruidoD(vec2 x) {
  vec2 i = floor(x), f = fract(x), u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = hash12(i), b = hash12(i + vec2(1.0, 0.0)), c = hash12(i + vec2(0.0, 1.0)), d = hash12(i + vec2(1.0, 1.0));
  float k1 = b - a, k2 = c - a, k3 = a - b - c + d;
  return vec3(a + k1 * u.x + k2 * u.y + k3 * u.x * u.y, du * vec2(k1 + k3 * u.y, k2 + k3 * u.x));
}`;

/* Material padrão. A cor vem do vértice. O quarto canal diz do que a coisa é feita:
   1 terra e mato, 2 asfalto, 3 cimento e reboco, 4 madeira; de 9 a 127 é vento; acima disso é brilho próprio.
   verniz: reflexo do céu (lataria). borda: contorno de luz (gente). */
const MATERIAIS = [];
function criaMaterial(opcoes = {}) {
  const { comTextura, verniz, borda, relva, ...resto } = opcoes;
  const m = new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true, shadowSide: THREE.DoubleSide }, resto));
  m.onBeforeCompile = sh => {
    const D = Q.detalhe; for (const k in U) sh.uniforms[k] = U[k]; if (relva) Object.assign(sh.uniforms, relva.uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uTempo; uniform vec3 uVento; varying float vEmis, vFeito, vFolha; varying vec3 vDirM;` + (relva ? relva.vert : ''))
      .replace('#include <color_vertex>', `
        vColor = vec4(pow(color.rgb, vec3(2.2)), 1.0);
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= instanceColor.rgb;
        #endif
        vEmis = max(color.a * 2.0 - 1.0, 0.0); vFeito = color.a < 0.034 ? color.a * 255.0 : 0.0;`)
      .replace('#include <begin_vertex>', relva ? relva.posicao + 'vColor.rgb *= vRelva; vFolha = 1.0;' : `
        vec3 transformed = position;
        float balanca = color.a < 0.5 && color.a > 0.034 ? color.a * 2.0 : 0.0; vFolha = balanca > 0.0 ? 1.0 : 0.0; if (abs(balanca - 0.6118) < 0.004 || abs(balanca - 0.7843) < 0.004) vFolha = 2.0;   /* 2 = copa de árvore */
        if (balanca > 0.001) {
          vec3 pm = (modelMatrix * vec4(position, 1.0)).xyz;
          float onda = sin(uTempo * 1.6 + pm.x * 0.31 + pm.z * 0.23) + 0.45 * sin(uTempo * 4.1 + pm.x * 1.1 + pm.z * 0.9);
          transformed.xz += uVento.xy * (onda + 0.35 * sin(uTempo * 0.37 + pm.x * 0.05) * 2.0) * balanca * uVento.z;
          transformed.y -= balanca * uVento.z * 0.25 * abs(onda);
        }`)
      .replace('#include <fog_vertex>', `vDirM = mvPosition.xyz * mat3(viewMatrix);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec2 uNevoa; uniform float uBrilho, uMolhado, uTempo, uSombraNuvem; uniform vec3 uVento; varying float vEmis, vFeito, vFolha; varying vec3 vDirM;` + GLSL_CEU + GLSL_RUIDO)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float dmP = length(vDirM), poca = 0.0, feito = floor(vFeito + 0.5); vec3 pM = cameraPosition + vDirM; vec3 bN = vec3(0.0);
        ` + (D > 0 ? `
        if (feito > 0.5 && dmP < 70.0) {
          float perto = 1.0 - smoothstep(18.0, 70.0, dmP), bem = 1.0 - smoothstep(5.0, 20.0, dmP);
          if (feito < 1.5) {          /* terra e mato */
            vec3 g = ruidoD(pM.xz * 1.7); diffuseColor.rgb *= 1.0 + (g.x - 0.5) * 0.42 * perto; bN = vec3(g.y, 0.0, g.z) * 0.20 * perto;
            ` + (D > 1 ? `vec3 h = ruidoD(pM.xz * 9.0 + 7.3); diffuseColor.rgb *= 1.0 + (h.x - 0.5) * 0.46 * bem; bN += vec3(h.y, 0.0, h.z) * 0.20 * bem; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.14, 0.98, 0.80), smoothstep(0.55, 0.9, g.x) * 0.5 * perto);
              if (dmP < 15.0) { float mp = 1.0 - smoothstep(4.0, 15.0, dmP), vd = smoothstep(-0.012, 0.03, vColor.g - vColor.r * 0.92); vec2 a = vec2(pM.x * 0.8 + pM.z * 0.6, pM.z * 0.8 - pM.x * 0.6);
                float fio = mix(ruidoD(a * vec2(36.0, 13.0)).x, ruidoD(a.yx * vec2(38.0, 12.0) + 4.0).x, smoothstep(0.42, 0.58, g.x)), pe = ruidoD(pM.xz * 34.0).x; diffuseColor.rgb *= 1.0 + (mix(pe, fio, vd) - 0.5) * 0.5 * mp; }` : '') + `
          } else if (feito < 2.5) {   /* asfalto: brita, remendo e rachadura */
            vec3 g = ruidoD(pM.xz * 0.9 + 3.1); diffuseColor.rgb *= 1.0 + (g.x - 0.5) * 0.34 * perto;
            ` + (D > 1 ? `float gr = hash12(floor(pM.xz * 46.0)); diffuseColor.rgb *= 1.0 + (gr - 0.5) * 0.42 * bem; bN = vec3(gr - 0.5, 0.0, hash12(floor(pM.zx * 46.0)) - 0.5) * 0.34 * bem;
              vec3 r1 = ruidoD(pM.xz * 0.55 + 11.0), r2 = ruidoD(pM.zx * 2.1 + 4.0); float ra = abs(r1.x - 0.5 + (r2.x - 0.5) * 0.24); diffuseColor.rgb *= 1.0 - (1.0 - smoothstep(0.004, 0.014, ra)) * 0.55 * perto * step(0.45, g.x);` : '') + `
          } else if (feito < 3.5) {   /* cimento e reboco: escorrido, manchas e sujeira perto do chão */
            vec2 q = vec2(pM.x + pM.z, pM.y); vec3 g = ruidoD(vec2(q.x * 1.9, q.y * 0.45)); diffuseColor.rgb *= 1.0 + (g.x - 0.55) * 0.26 * perto;
            ` + (D > 1 ? `vec3 h = ruidoD(pM.xz * 6.0 + pM.y * 7.0); diffuseColor.rgb *= 1.0 + (h.x - 0.5) * 0.14 * bem; bN = vec3(h.y, 0.0, h.z) * 0.06 * bem;` : '') + `
          } else {                    /* madeira: veios */
            float v = hash12(floor(vec2((pM.x + pM.z) * 26.0, pM.y * 1.3))); diffuseColor.rgb *= 1.0 + (v - 0.5) * 0.22 * bem;
          }
          if (uMolhado > 0.05 && feito < 3.5) { vec3 w = ruidoD(pM.xz * 0.42 + 21.0); poca = smoothstep(0.66 - uMolhado * 0.24, 0.74 - uMolhado * 0.2, w.x + (feito > 1.5 ? 0.06 : -0.05)) * uMolhado; bN *= 1.0 - poca; }
        }
        ` + (relva ? '' : `if (vFolha > 0.5 && dmP < 120.0) {   /* folhagem: tufos claros e escuros, e a borda da copa picotada */
          float pf = 1.0 - smoothstep(40.0, 120.0, dmP); vec3 nF = abs(normalize(vNormal) * mat3(viewMatrix)); vec2 qf = (vFolha < 1.5 || nF.y > 0.62 ? pM.xz : nF.x > nF.z ? pM.zy : pM.xy) * 1.7 + 3.1; vec3 g = ruidoD(qf), h = ruidoD(qf * 3.4 + 3.0); diffuseColor.rgb *= 1.0 + (g.x * 0.5 + h.x * 0.5 - 0.5) * 1.05 * pf;
          if (vFolha > 1.5) { bN = vec3(g.y + h.y * 0.8, (h.y - g.z) * 0.35, g.z + h.z * 0.8) * 0.34 * pf; ` + (D > 1 ? `float nv0 = abs(dot(normalize(vNormal) * mat3(viewMatrix), vDirM / max(dmP, 1e-4))); if (dmP < 70.0 && ruidoD(qf * 3.1 + 1.7).x > 0.46 + nv0 * 1.7) discard;` : '') + ` }
        }`) : ''))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ` + (D > 0 ? `if (dot(bN, bN) > 0.0) normal = normalize(normal - mat3(viewMatrix) * bN);` : ''))
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += vColor.rgb * vEmis * uBrilho;`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        {
          vec3 dn = vDirM / max(dmP, 1e-4), nW = normal * mat3(viewMatrix);
          gl_FragColor.rgb *= (1.0 - uMolhado * (feito > 0.5 ? 0.36 : 0.2) * (1.0 - vEmis)) * (1.0 + 0.10 * nW.x - 0.06 * nW.z);   /* os lados à sombra não ficam todos iguais */
          gl_FragColor.rgb += (vColor.rgb * 0.85 + 0.012) * mix(uCeuHor, uCeuTopo, 0.4) * (vFolha > 1.5 ? 0.42 : 0.24) * max(-nW.y + (vFolha > 1.5 ? 0.25 : 0.0), 0.0) * (1.0 - vEmis);   /* luz que volta do chão por baixo de copas e telhados */
          ` + (D > 1 ? `float nv = ruidoD(pM.xz * 0.0068 - uVento.xy * uTempo * 0.012).x; gl_FragColor.rgb *= 1.0 - uSombraNuvem * smoothstep(0.42, 0.68, nv);` : '') + `
          ` + (D > 0 ? `if (vFolha > 0.5) { float tr = pow(max(dot(dn, uSolDir), 0.0), 3.0); gl_FragColor.rgb += vColor.rgb * uSolCor * tr * 0.9; }
          if (uMolhado > 0.05 && nW.y > 0.45) {
            vec3 rf = reflect(dn, normalize(mix(nW, vec3(0.0, 1.0, 0.0), poca * 0.92))); float liso = feito > 1.5 && feito < 2.5 ? 0.42 : feito > 2.5 ? 0.3 : 0.1, fr = 0.04 + 0.96 * pow(1.0 - max(dot(-dn, nW), 0.0), 4.0);
            float k = uMolhado * max(poca, liso) * fr; gl_FragColor.rgb = mix(gl_FragColor.rgb, corDoCeu(vec3(rf.x, abs(rf.y), rf.z)), clamp(k, 0.0, 0.92));
          }` : '') + `
          ` + (verniz ? `{ vec3 rf = reflect(dn, nW); float claro = smoothstep(0.004, 0.05, dot(vColor.rgb, vec3(0.333))), fr = 0.055 + 0.62 * pow(1.0 - max(dot(-dn, nW), 0.0), 3.6); vec3 cr = corDoCeu(vec3(rf.x, abs(rf.y), rf.z)) * (rf.y > -0.02 ? 1.0 : 0.34);
            cr += uSolCor * 5.0 * pow(max(dot(rf, uSolDir), 0.0), 120.0); gl_FragColor.rgb += cr * fr * ${verniz.toFixed(2)} * mix(0.25, 1.0, claro); }` : '') + `
          ` + (borda ? `gl_FragColor.rgb += vColor.rgb * mix(uCeuHor, uCeuTopo, 0.35) * 0.20 * (0.75 + 0.25 * nW.y); { float bo = pow(1.0 - max(dot(-dn, nW), 0.0), 3.0); gl_FragColor.rgb += mix(uCeuHor, uCeuTopo, 0.4) * bo * ${borda.toFixed(2)} * (0.35 + 0.65 * max(nW.y, 0.0)); }` : '') + `
          float fn = 1.0 - exp(-pow(dmP * uNevoa.x, uNevoa.y));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, corDoCeu(vec3(dn.x, max(dn.y, 0.0) * 0.35, dn.z)), clamp(fn, 0.0, 1.0));
        }`)
      .replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => ['mundo', comTextura ? 1 : 0, verniz || 0, borda || 0, relva ? 1 : 0, Q.detalhe].join(); MATERIAIS.push(m);
  return m;
}

class Malha {
  constructor(cap = 2048) {
    this.cap = cap; this.n = 0;
    this.pos = new Float32Array(cap * 3); this.nor = new Int8Array(cap * 4); this.cor = new Uint8Array(cap * 4);
    this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.pilha = [];
    this.luz = 1;       // multiplica a cor (interiores ficam mais escuros)
    this.extra = 0;     // vento ou brilho próprio, de 0 a 255
    this.tremor = .035; // variação de brilho por face, para parecer pintado à mão
    this.r = criaSorteio(77);
  }
  cresce(v) {
    if (this.n + v <= this.cap) return;
    while (this.n + v > this.cap) this.cap = Math.ceil(this.cap * 1.7) + 64;
    const p = new Float32Array(this.cap * 3), n = new Int8Array(this.cap * 4), c = new Uint8Array(this.cap * 4);
    p.set(this.pos); n.set(this.nor); c.set(this.cor); this.pos = p; this.nor = n; this.cor = c;
  }
  /* pilha de transformações, na ordem em que se escreve: mover, girar, desenhar */
  empurra() { this.pilha.push(this.m.slice()); return this; }
  solta() { this.m = this.pilha.pop(); return this; }
  mover(x, y, z) { const m = this.m; m[3] += m[0] * x + m[1] * y + m[2] * z; m[7] += m[4] * x + m[5] * y + m[6] * z; m[11] += m[8] * x + m[9] * y + m[10] * z; return this; }
  escalar(x, y = x, z = x) { const m = this.m; for (let i = 0; i < 3; i++) { m[i * 4] *= x; m[i * 4 + 1] *= y; m[i * 4 + 2] *= z; } return this; }
  girarY(a) { const m = this.m, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 12; i += 4) { const p = m[i], q = m[i + 2]; m[i] = p * c - q * s; m[i + 2] = p * s + q * c; } return this; }
  girarX(a) { const m = this.m, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 12; i += 4) { const p = m[i + 1], q = m[i + 2]; m[i + 1] = p * c + q * s; m[i + 2] = -p * s + q * c; } return this; }
  girarZ(a) { const m = this.m, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 12; i += 4) { const p = m[i], q = m[i + 1]; m[i] = p * c + q * s; m[i + 1] = -p * s + q * c; } return this; }

  /* triângulo em sentido anti-horário visto de fora; f = brilho de cada ponta */
  tri(ax, ay, az, bx, by, bz, cx, cy, cz, cor, fa = 1, fb = fa, fc = fa) {
    this.cresce(3);
    const m = this.m, P = this.pos; let i = this.n * 3;
    const x0 = m[0] * ax + m[1] * ay + m[2] * az + m[3], y0 = m[4] * ax + m[5] * ay + m[6] * az + m[7], z0 = m[8] * ax + m[9] * ay + m[10] * az + m[11];
    const x1 = m[0] * bx + m[1] * by + m[2] * bz + m[3], y1 = m[4] * bx + m[5] * by + m[6] * bz + m[7], z1 = m[8] * bx + m[9] * by + m[10] * bz + m[11];
    const x2 = m[0] * cx + m[1] * cy + m[2] * cz + m[3], y2 = m[4] * cx + m[5] * cy + m[6] * cz + m[7], z2 = m[8] * cx + m[9] * cy + m[10] * cz + m[11];
    P[i] = x0; P[i + 1] = y0; P[i + 2] = z0; P[i + 3] = x1; P[i + 4] = y1; P[i + 5] = z1; P[i + 6] = x2; P[i + 7] = y2; P[i + 8] = z2;
    const ux = x1 - x0, uy = y1 - y0, uz = z1 - z0, vx = x2 - x0, vy = y2 - y0, vz = z2 - z0;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= l; ny *= l; nz *= l;
    const r = (cor >> 16) & 255, g = (cor >> 8) & 255, b = cor & 255, L = this.luz, N = this.nor, C = this.cor, e = this.extra;
    let k = this.n * 4;
    for (let v = 0; v < 3; v++, k += 4) {
      const f = L * (v === 0 ? fa : v === 1 ? fb : fc);
      N[k] = nx; N[k + 1] = ny; N[k + 2] = nz;
      const rr = r * f, gg = g * f, bb = b * f;
      C[k] = rr > 255 ? 255 : rr; C[k + 1] = gg > 255 ? 255 : gg; C[k + 2] = bb > 255 ? 255 : bb; C[k + 3] = e;
    }
    this.n += 3;
  }
  /* quadrilátero a,b,c,d anti-horário; f0 vale para a e b, f1 para c e d */
  quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, cor, f0 = 1, f1 = f0) {
    const j = 1 + (this.r() - .5) * 2 * this.tremor; f0 *= j; f1 *= j;
    this.tri(ax, ay, az, bx, by, bz, cx, cy, cz, cor, f0, f0, f1);
    this.tri(ax, ay, az, cx, cy, cz, dx, dy, dz, cor, f0, f1, f1); return this;
  }
  /* caixa apoiada em y; o.c troca a cor de uma face: px nx pz nz py ny */
  caixa(x, y, z, w, h, d, cor, o) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h, ao = o && o.ao !== undefined ? o.ao : .84, c = (o && o.c) || 0;
    const q = f => c && c[f] !== undefined ? c[f] : cor, sem = (o && o.sem) || '';
    if (!sem.includes('F')) this.quad(x0, y, z1, x1, y, z1, x1, y1, z1, x0, y1, z1, q('pz'), ao, 1);
    if (!sem.includes('T')) this.quad(x1, y, z0, x0, y, z0, x0, y1, z0, x1, y1, z0, q('nz'), ao, 1);
    if (!sem.includes('D')) this.quad(x1, y, z1, x1, y, z0, x1, y1, z0, x1, y1, z1, q('px'), ao, 1);
    if (!sem.includes('E')) this.quad(x0, y, z0, x0, y, z1, x0, y1, z1, x0, y1, z0, q('nx'), ao, 1);
    if (!sem.includes('C')) this.quad(x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0, q('py'), 1.04, 1.04);
    if (o && o.base) this.quad(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1, q('ny'), ao * .8, ao * .8);
    return this;
  }
  /* sólido por anéis empilhados: serve para tronco, braço, garrafa, cabeça, poste.
     anel: {y, rx, rz, x, z, c (cor daqui para cima), f (brilho)}; q < 1 deixa o corte quadrado. */
  loft(aneis, seg, o = {}) {
    const q = o.q || 1, a0 = o.ang !== undefined ? o.ang : Math.PI / seg, P = [];
    for (const a of aneis) {
      const l = new Float32Array(seg * 3), rz = a.rz === undefined ? a.rx : a.rz;
      for (let i = 0; i < seg; i++) {
        const t = a0 + i / seg * TAU; let c = Math.cos(t), s = Math.sin(t);
        if (q !== 1) { c = Math.sign(c) * Math.pow(Math.abs(c), q); s = Math.sign(s) * Math.pow(Math.abs(s), q); }
        l[i * 3] = (a.x || 0) + c * a.rx; l[i * 3 + 1] = a.y + (a.i || 0) * s; l[i * 3 + 2] = (a.z || 0) + s * rz;
      }
      P.push(l);
    }
    for (let k = 0; k < aneis.length - 1; k++) {
      const A = P[k], B = P[k + 1], a = aneis[k], b = aneis[k + 1], cor = a.c !== undefined ? a.c : o.cor, fa = a.f === undefined ? 1 : a.f, fb = b.f === undefined ? 1 : b.f;
      for (let i = 0; i < seg; i++) {
        const i0 = i * 3, i1 = ((i + 1) % seg) * 3;
        this.quad(A[i0], A[i0 + 1], A[i0 + 2], B[i0], B[i0 + 1], B[i0 + 2], B[i1], B[i1 + 1], B[i1 + 2], A[i1], A[i1 + 1], A[i1 + 2], cor, 1, 1);
        /* brilho: quad usa (a,b) embaixo-em cima; corrige para seguir os anéis */
        const v = (this.n - 6) * 4; if (fa !== 1 || fb !== 1) for (let t = 0; t < 6; t++) { const f = (t === 0 || t === 3 || t === 5) ? fa : fb, w = v + t * 4; for (let u = 0; u < 3; u++) this.cor[w + u] = Math.min(255, this.cor[w + u] * f); }
      }
    }
    const tampa = (l, a, topo) => {
      const cor = a.ct !== undefined ? a.ct : a.c !== undefined ? a.c : o.cor, f = (a.f === undefined ? 1 : a.f) * (topo ? 1.05 : .75), cx = a.x || 0, cz = a.z || 0;
      for (let i = 0; i < seg; i++) {
        const i0 = i * 3, i1 = ((i + 1) % seg) * 3;
        if (topo) this.tri(cx, a.y, cz, l[i1], l[i1 + 1], l[i1 + 2], l[i0], l[i0 + 1], l[i0 + 2], cor, f);
        else this.tri(cx, a.y, cz, l[i0], l[i0 + 1], l[i0 + 2], l[i1], l[i1 + 1], l[i1 + 2], cor, f);
      }
    };
    if (o.topo !== false) tampa(P[P.length - 1], aneis[aneis.length - 1], true);
    if (o.base !== false) tampa(P[0], aneis[0], false);
    return this;
  }
  cilindro(x, y, z, r0, r1, h, seg, cor, o = {}) {
    return this.loft([{ y, rx: r0, x, z, f: o.f0 === undefined ? .86 : o.f0 }, { y: y + h, rx: r1, x: x + (o.dx || 0), z: z + (o.dz || 0), f: o.f1 || 1 }], seg, Object.assign({ cor }, o));
  }
  /* bolha irregular: copas, arbustos, pedras, fumaça parada */
  bolha(x, y, z, rx, ry, rz, cor, o = {}) {
    const seg = o.seg || 7, an = o.an || 4, irr = o.irr === undefined ? .17 : o.irr, r = o.r || this.r, f0 = o.f0 || .6, f1 = o.f1 || 1.12, V = [];
    for (let k = 0; k <= an; k++) {
      const fi = -Math.PI / 2 + Math.PI * k / an, cy = Math.sin(fi), cr = Math.cos(fi), linha = [];
      const polo = k === 0 || k === an, giro = r() * .14;
      for (let i = 0; i < (polo ? 1 : seg); i++) {
        const t = giro + (i + (k % 2) * .5) / seg * TAU, e = 1 + (r() - .5) * 2 * irr;
        linha.push([x + Math.cos(t) * cr * rx * e, y + cy * ry * (1 + (r() - .5) * irr), z + Math.sin(t) * cr * rz * e, mistura(f0, f1, (cy + 1) / 2)]);
      }
      V.push(linha);
    }
    const T = (a, b, c) => { const j = 1 + (r() - .5) * .1; this.tri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], cor, a[3] * j, b[3] * j, c[3] * j); };
    for (let k = 0; k < an; k++) for (let i = 0; i < seg; i++) {
      const A = V[k], B = V[k + 1], n = (i + 1) % seg;
      if (k === 0) T(A[0], B[i], B[n]); else if (k === an - 1) T(A[i], B[0], A[n]);
      else if (k % 2 === 0) { T(A[i], B[i], A[n]); T(A[n], B[i], B[n]); } else { T(A[i], B[i], B[n]); T(A[i], B[n], A[n]); }
    }
    return this;
  }
  /* copia um modelo pronto para dentro desta malha. md.so: a tinta só pega no que é cinza neutro (a pintura), não no cromo */
  carimba(md, x, y, z, giro = 0, esc = 1, o) {
    const n = md.n; this.cresce(n);
    const c = Math.cos(giro) * esc, s = Math.sin(giro) * esc, ey = esc * ((o && o.ey) || 1), cn = Math.cos(giro), sn = Math.sin(giro);
    const P = this.pos, N = this.nor, C = this.cor, p = md.pos, q = md.nor, w = md.cor, f = this.luz * ((o && o.f) || 1), t = o && o.tinta;
    const so = md.so && t !== undefined && t !== null, tr = t === undefined || t === null ? f : f * ((t >> 16) & 255) / 255, tg = t === undefined || t === null ? f : f * ((t >> 8) & 255) / 255, tb = t === undefined || t === null ? f : f * (t & 255) / 255;
    const m = this.m;
    let i = this.n * 3, k = this.n * 4;
    for (let v = 0, a = 0, b = 0; v < n; v++, a += 3, b += 4, i += 3, k += 4) {
      const lx = p[a] * c + p[a + 2] * s + x, ly = p[a + 1] * ey + y, lz = -p[a] * s + p[a + 2] * c + z;
      P[i] = m[0] * lx + m[1] * ly + m[2] * lz + m[3]; P[i + 1] = m[4] * lx + m[5] * ly + m[6] * lz + m[7]; P[i + 2] = m[8] * lx + m[9] * ly + m[10] * lz + m[11];
      const nx = q[b] * cn + q[b + 2] * sn, ny = q[b + 1], nz = -q[b] * sn + q[b + 2] * cn;
      N[k] = m[0] * nx + m[1] * ny + m[2] * nz; N[k + 1] = m[4] * nx + m[5] * ny + m[6] * nz; N[k + 2] = m[8] * nx + m[9] * ny + m[10] * nz;
      const cromo = so && !(w[b] === w[b + 1] && w[b] === w[b + 2] && w[b] > 100), rr = w[b] * (cromo ? f : tr), gg = w[b + 1] * (cromo ? f : tg), bb = w[b + 2] * (cromo ? f : tb);
      C[k] = rr > 255 ? 255 : rr; C[k + 1] = gg > 255 ? 255 : gg; C[k + 2] = bb > 255 ? 255 : bb; C[k + 3] = w[b + 3];
    }
    this.n += n; return this;
  }
  modelo() { return { n: this.n, pos: this.pos.slice(0, this.n * 3), nor: this.nor.slice(0, this.n * 4), cor: this.cor.slice(0, this.n * 4) }; }
  geometria() { return geometriaDe(this); }
}

function geometriaDe(md) {
  const g = new THREE.BufferGeometry(), n = md.n;
  g.setAttribute('position', new THREE.BufferAttribute(md.pos.length === n * 3 ? md.pos : md.pos.slice(0, n * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(md.nor.length === n * 4 ? md.nor : md.nor.slice(0, n * 4), 4, true));
  g.setAttribute('color', new THREE.BufferAttribute(md.cor.length === n * 4 ? md.cor : md.cor.slice(0, n * 4), 4, true));
  g.computeBoundingSphere();
  return g;
}
/* faz um modelo a partir de uma função que desenha numa malha nova */
const modela = desenha => { const m = new Malha(512); desenha(m); return m.modelo(); };
/* mistura duas cores 0xRRGGBB */
const corMista = (a, b, t) => {
  const f = s => Math.round(mistura((a >> s) & 255, (b >> s) & 255, t)) << s;
  return f(16) | f(8) | f(0);
};
const corClara = (c, f) => {
  const g = s => limita(Math.round(((c >> s) & 255) * f), 0, 255) << s;
  return g(16) | g(8) | g(0);
};
