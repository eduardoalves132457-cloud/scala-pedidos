'use strict';
/* Teclado, mouse e toque viram as mesmas intenções: andar, olhar, atacar, mirar, usar. */

const Ctl = {
  mx: 0, mz: 0, olhaX: 0, olhaY: 0, corre: false, usa: false, vez: new Set(), teclas: new Set(),
  ataqueMouse: false, ataqueToque: false, miraMouse: false, miraToque: false, travado: false, livre: false, toque: TOQUE, manche: { x: 0, z: 0, corre: false }, mouse: { x: .5, y: .5 },
  ativo: () => false,        // jogo.js diz quando os controles valem
  aoSoltarMouse: null,       // chamado quando o navegador devolve o mouse (tecla Esc)
  get ataca() { return this.ataqueMouse || this.ataqueToque; }, get mira() { return this.miraMouse || this.miraToque; },
  apertou(n) { return this.vez.has(n); },
  zera() { this.mx = this.mz = this.olhaX = this.olhaY = 0; this.corre = this.usa = this.ataqueMouse = this.ataqueToque = this.miraMouse = false; this.vez.clear(); this.teclas.clear(); this.manche.x = this.manche.z = 0; this.manche.corre = false; },
  fimDoQuadro() { this.vez.clear(); this.olhaX = this.olhaY = 0; },

  TECLAS: { Space: 'pula', KeyC: 'abaixa', KeyE: 'usa', KeyR: 'recarrega', KeyF: 'lanterna', KeyQ: 'empurra', KeyH: 'cura', KeyT: 'assobia', KeyI: 'mochila', Tab: 'mochila', KeyB: 'constroi', KeyM: 'mapa', KeyP: 'melhorias', Escape: 'pausa', Digit1: 'at1', Digit2: 'at2', Digit3: 'at3', Digit4: 'at4', Digit5: 'at5', Digit6: 'at6', KeyG: 'gira', KeyV: 'rola' },

  monta(tela) {
    const T = this.teclas;
    addEventListener('keydown', e => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.code !== 'Escape' && e.code !== 'Tab') return; const n = this.TECLAS[e.code]; if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (this.ativo() && (n || /^(Arrow|Key[WASD]$)/.test(e.code))) e.preventDefault(); this.toque = false; if (this.aoUsarTeclado) this.aoUsarTeclado(); if (e.repeat) return; T.add(e.code); if (n) { this.vez.add(n); if (this.aoTeclar && this.aoTeclar(n, e)) { this.vez.delete(n); e.preventDefault(); } } });
    addEventListener('keyup', e => T.delete(e.code)); addEventListener('blur', () => { T.clear(); this.ataqueMouse = this.miraMouse = false; });
    /* mouse */
    tela.addEventListener('contextmenu', e => e.preventDefault());
    tela.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || !this.ativo()) return; if (!this.travado && !this.livre) { this.prende(tela); return; }
      if (e.button === 0) { this.ataqueMouse = true; this.vez.add('ataca'); } if (e.button === 2) this.miraMouse = true; if (e.button === 1) { e.preventDefault(); this.vez.add('empurra'); } });
    addEventListener('pointerup', e => { if (e.pointerType === 'touch') return; if (e.button === 0) this.ataqueMouse = false; if (e.button === 2) this.miraMouse = false; });
    addEventListener('mousemove', e => {
      this.mouse.x = e.clientX / innerWidth; this.mouse.y = e.clientY / innerHeight; if (!this.ativo() || !(this.travado || this.livre)) return;
      const mx = limita(e.movementX || 0, -160, 160), my = limita(e.movementY || 0, -160, 160), s = .0021 * Ajustes.sensibilidade; this.olhaX -= mx * s; this.olhaY -= my * s * (Ajustes.inverterY ? -1 : 1); });
    addEventListener('wheel', e => { if (this.ativo()) this.vez.add(e.deltaY > 0 ? 'prox' : 'ant'); }, { passive: true });
    document.addEventListener('pointerlockchange', () => { const antes = this.travado; this.travado = document.pointerLockElement === tela; if (this.travado) this.jaTravou = true; if (antes && !this.travado) { this.ataqueMouse = this.miraMouse = false; if (this.aoSoltarMouse) this.aoSoltarMouse(); } });
    document.addEventListener('pointerlockerror', () => this.semTrava());
    this.tela = tela;
  },
  /* se o navegador nunca deixou prender o mouse, olha com ele solto; se já deixou, é só esperar o próximo clique */
  semTrava() { if (!this.jaTravou) this.livre = true; },
  prende() { if (this.toque || this.travado || this.livre) return; try { const p = this.tela.requestPointerLock(); if (p && p.catch) p.catch(() => this.semTrava()); } catch (e) { this.semTrava(); } },
  soltaMouse() { if (this.travado) { this.travado = false; try { document.exitPointerLock(); } catch (e) { } } },

  /* toque: metade esquerda anda, metade direita olha; os botões ficam por cima */
  montaToque(area, manche, pino) {
    const dedos = new Map(); let base = null; const RAIO = 54;
    const move = (e, d) => { const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; const s = .0052 * Ajustes.sensibilidade; this.olhaX -= dx * s; this.olhaY -= dy * s * .8 * (Ajustes.inverterY ? -1 : 1); };
    const anda = e => { let dx = e.clientX - base.x, dy = e.clientY - base.y; const L = Math.hypot(dx, dy), k = L > RAIO ? RAIO / L : 1; pino.style.transform = `translate(${dx * k}px,${dy * k}px)`; const f = Math.min(1, L / (RAIO * .82)); this.manche.x = L > 6 ? dx / L * f : 0; this.manche.z = L > 6 ? -dy / L * f : 0; this.manche.corre = L > RAIO * 1.28; manche.classList.toggle('corre', this.manche.corre); };
    area.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; e.preventDefault(); this.toque = true; try { area.setPointerCapture(e.pointerId); } catch (x) { } if (e.clientX < innerWidth * .44 && !base) { base = { id: e.pointerId, x: e.clientX, y: e.clientY }; manche.style.left = e.clientX + 'px'; manche.style.top = e.clientY + 'px'; manche.classList.add('vivo'); } else dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    area.addEventListener('pointermove', e => { if (base && e.pointerId === base.id) anda(e); else { const d = dedos.get(e.pointerId); if (d) move(e, d); } });
    const fim = e => { if (base && e.pointerId === base.id) { base = null; this.manche.x = this.manche.z = 0; this.manche.corre = false; pino.style.transform = ''; manche.classList.remove('vivo', 'corre'); manche.style.left = manche.style.top = ''; } dedos.delete(e.pointerId); };
    area.addEventListener('pointerup', fim); area.addEventListener('pointercancel', fim); this.moveOlhar = move; this.soltaToques = () => { base = null; dedos.clear(); this.ataqueToque = this.usa = false; this.manche.x = this.manche.z = 0; pino.style.transform = ''; manche.classList.remove('vivo', 'corre'); };
  },
  /* botão de toque. segura(true/false) avisa; arrastar em cima dele também vira o olhar */
  botao(el, aperta, solta) {
    let d = null; el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (e.pointerType === 'touch') this.toque = true; try { el.setPointerCapture(e.pointerId); } catch (x) { } d = { x: e.clientX, y: e.clientY }; el.classList.add('aperta'); aperta(); });
    el.addEventListener('pointermove', e => { if (d && this.moveOlhar) this.moveOlhar(e, d); }); const f = () => { if (!d) return; d = null; el.classList.remove('aperta'); if (solta) solta(); }; el.addEventListener('pointerup', f); el.addEventListener('pointercancel', f); el.addEventListener('contextmenu', e => e.preventDefault());
  },

  /* junta tudo no começo de cada quadro */
  le(dt) {
    const T = this.teclas, k = (...c) => c.some(q => T.has(q)) ? 1 : 0;
    this.mx = limita(k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + this.manche.x, -1, 1); this.mz = limita(k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') + this.manche.z, -1, 1);
    this.corre = !!k('ShiftLeft', 'ShiftRight') || this.manche.corre; this.usaTecla = !!k('KeyE');
    /* sem travar o mouse, encostar na borda da tela continua girando */
    if (this.livre && !this.travado && !this.toque) { const b = .1, x = this.mouse.x, y = this.mouse.y; if (x < b) this.olhaX += (b - x) / b * dt * 2.6; if (x > 1 - b) this.olhaX -= (x - 1 + b) / b * dt * 2.6; if (y < b) this.olhaY += (b - y) / b * dt * 1.2; if (y > 1 - b) this.olhaY -= (y - 1 + b) / b * dt * 1.2; }
  },
};
