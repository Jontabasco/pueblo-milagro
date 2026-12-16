// Motor: escena del mundo, personajes, luz, eventos, combate, guardado y arranque.
{
const PM = window.PM;
const { VW, VH } = PM;
const CLAVE = 'pueblo-milagro-v1';
const DIRV = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const dormir = ms => new Promise(r => setTimeout(r, ms));

// ---------- Estado de la partida ----------
const estadoNuevo = () => ({ mapa: 'orilla2000', x: null, y: null, dir: 'up', flags: {}, items: [], pistas: [] });
PM.estado = estadoNuevo();
PM.flag = k => !!PM.estado.flags[k];
PM.tiene = k => PM.estado.items.includes(k);
PM.guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(PM.estado)); } catch {} };
PM.cargar = () => {
  try { const s = JSON.parse(localStorage.getItem(CLAVE)); if (s && s.mapa) return s; } catch {}
  return null;
};
PM.borrarPartida = () => { try { localStorage.removeItem(CLAVE); } catch {} };
PM.input = { accion: false, ultimoUI: 0 };

// ---------- Personajes ----------
class Actor {
  constructor(scene, key, x, y, dir = 'down', fisico = false) {
    this.scene = scene; this.key = key; this.camina = !!PM.CAMINANTES[key]; this.ciclo = PM.CICLOS[PM.CAMINANTES[key]];
    this.sombra = scene.add.ellipse(x, y - 1, Math.max(12, PM.SPRITES[key].w * 0.6), 5, 0x000000, 0.3);
    this.sprite = fisico ? scene.physics.add.sprite(x, y, key, 0) : scene.add.sprite(x, y, key, 0);
    this.sprite.setOrigin(0.5, 1);
    if (fisico) {
      const w = PM.SPRITES[key].w, h = PM.SPRITES[key].h;
      this.sprite.body.setSize(14, 8).setOffset((w - 14) / 2, h - 8);
    }
    this.setDir(dir);
  }
  get x() { return this.sprite.x; } get y() { return this.sprite.y; }
  setDir(d) {
    this.dir = d;
    this.sprite.anims?.stop();
    if (this.camina) {
      this.sprite.setFrame(this.ciclo.quieto[d === 'right' ? 'left' : d]);
      this.sprite.setFlipX(d === 'right');
    } else {
      const p = PM.POSES[this.key];
      this.sprite.setFrame(d === 'right' ? p.left : p[d] ?? p.down);
      this.sprite.setFlipX(d === 'right');
    }
  }
  pose(frame) { this.sprite.anims?.stop(); this.sprite.setFrame(frame); }
  caminar(d, vel = PM.VEL) {
    this.dir = d;
    if (!this.camina) return this.setDir(d);
    this.sprite.setFlipX(d === 'right');
    // el paso va al ritmo de la velocidad: más lento, pasos más lentos (no patina)
    this.sprite.anims.timeScale = Math.max(0.35, Math.min(1.3, vel / PM.VEL));
    this.sprite.anims.play(this.key + '-' + ({ down: 'd', up: 'u', left: 'l', right: 'l' }[d]), true);
  }
  mirarHacia(x, y) {
    const dx = x - this.x, dy = y - this.y;
    this.setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  }
  mover(x, y, vel = 60) {
    const dx = x - this.x, dy = y - this.y, dist = Math.hypot(dx, dy);
    if (dist < 1) return Promise.resolve();
    this.caminar(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'), vel);
    if (this.sprite.body) this.sprite.body.enable = false;
    return new Promise(r => this.scene.tweens.add({
      targets: this.sprite, x, y, duration: dist / vel * 1000,
      onComplete: () => { this.setDir(this.dir); if (this.sprite.body) { this.sprite.body.enable = true; this.sprite.body.reset(x, y); } this.moverColision(); r(); },
    }));
  }
  moverColision() { if (this.zona) { this.zona.setPosition(this.x, this.y - 4); this.zona.body.updateFromGameObject(); } }
  desvanecer(ms = 800, a = 0) {
    return new Promise(r => this.scene.tweens.add({ targets: [this.sprite, this.sombra], alpha: a, duration: ms, onComplete: r }));
  }
  quitar() { this.sprite.destroy(); this.sombra.destroy(); if (this.zona) this.zona.destroy(); this.muerto = true; }
  actualizar() {
    if (this.muerto) return;
    this.sombra.setPosition(this.x, this.y - 1).setDepth(this.y - 1);
    this.sprite.setDepth(this.y);
  }
}
PM.Actor = Actor;
// Hace caminar a un personaje por una lista de puntos; con vueltas, repite el recorrido hasta que lo quiten
PM.recorrer = async (a, puntos, vel = 40, vueltas = false) => {
  do { for (const [x, y] of puntos) { if (a.muerto) return; await a.mover(x, y, vel); } } while (vueltas && !a.muerto);
};

// ---------- Arranque: carga de arte ----------
class Carga extends Phaser.Scene {
  constructor() { super('Carga'); }
  preload() {
    for (const [k, s] of Object.entries(PM.SPRITES)) this.load.spritesheet(k, `assets/${k}.png`, { frameWidth: s.w, frameHeight: s.h });
    for (const k of PM.PISTAS_INICIO) this.load.audio(k, `assets/musica/${k}.mp3`);
    for (const k of PM.PIEZAS_BOSQUE) this.load.image('bq_' + k, `assets/bosque/${k}.png`);
    for (const k of PM.SUELOS_BOSQUE) this.load.image('bq_suelo_' + k, `assets/bosque/suelo_${k}.png`);
    for (const k of PM.PIEZAS_PUEBLO) this.load.image('pb_' + k, `assets/pueblo/${k}.png`);
    for (const k of PM.GENTE) this.load.image('pb_g_' + k, `assets/pueblo/g_${k}.png`);
    for (const k of PM.PIEZAS_CASA) this.load.image('cs_' + k, `assets/casa/${k}.png`);
    for (const k of PM.SUELOS_PUEBLO) this.load.image('pb_suelo_' + k, `assets/pueblo/suelo_${k}.png`);
    for (const k of PM.SFX) this.load.audio('sfx_' + k, `assets/sfx/${k}.mp3`);
    for (const k of PM.PIEZAS_CAP1) this.load.image('c1_' + k, `assets/cap1/${k}.png`);
    PM.cargarCineMina(this);
    PM.cargarCineIglesia(this);
    if (PM.cargarCineKevin) PM.cargarCineKevin(this);
    PM.cargarEscuela(this);
    this.load.on('progress', p => { const el = document.getElementById('carga'); if (el) el.textContent = `Cargando el pueblo… ${Math.round(p * 100)}%`; });
  }
  create() {
    for (const [k, tipo] of Object.entries(PM.CAMINANTES)) {
      const c = PM.CICLOS[tipo];
      for (const d of ['d', 'l', 'u']) this.anims.create({ key: k + '-' + d, frames: c[d].map(f => ({ key: k, frame: f })), frameRate: c.fps, repeat: -1 });
    }
    PM.arte.props(this);
    PM.arte.fondoCombate(this);
    if (new URLSearchParams(location.search).has('sinintro') || window.claude?.hot?.data?.mapa) document.getElementById('carga')?.remove();
    else { const c = document.getElementById('carga'); if (c) c.hidden = true; }
    PM.arrancar();
    PM.precargar(PM.PISTAS_RESTO);
  }
}

// ---------- Mundo ----------
class Mundo extends Phaser.Scene {
  constructor() { super('Mundo'); }
  init(data) { this.datos = data || {}; }

  create() {
    const d = this.datos;
    this.titulo = !!d.titulo;
    const nombre = this.titulo ? 'titulo' : d.mapa;
    const M = this.M = PM.MAPAS[nombre];
    this.bloqueado = 0; this.cambiando = false;
    this.actores = []; this.npcs = {};
    this.disparados = new Set();
    if (!this.titulo) { PM.estado.mapa = nombre; }

    M.dibujar(this);

    // Colisiones
    this.solidos = this.physics.add.staticGroup();
    const pared = (x, y, w, h) => {
      const z = this.add.zone(x + w / 2, y + h / 2, w, h); this.physics.add.existing(z, true); this.solidos.add(z); return z;
    };
    pared(-20, -20, 20, M.h + 40); pared(M.w, -20, 20, M.h + 40); pared(-20, -20, M.w + 40, 20); pared(-20, M.h, M.w + 40, 20);
    this.condicionales = [];
    this.patrulla = null;
    for (const s of M.solidos || []) {
      const z = pared(s[0], s[1], s[2], s[3]);
      if (s[4]) this.condicionales.push({ z, si: s[4] });
    }
    if (M.libre) {
      for (let y = 0; y < M.h; y += 16) {
        let x0 = null;
        for (let x = 0; x <= M.w; x += 16) {
          const bloq = x < M.w && !M.libre(x + 8, y + 8);
          if (bloq && x0 === null) x0 = x;
          if (!bloq && x0 !== null) { pared(x0, y, x - x0, 16); x0 = null; }
        }
      }
    }
    this.actualizarCondicionales();

    // Jugador
    if (!this.titulo) {
      const sp = d.pos || (M.spawns[d.spawn] ? { x: M.spawns[d.spawn][0], y: M.spawns[d.spawn][1], dir: M.spawns[d.spawn][2] } : null)
        || { x: M.spawns.inicio[0], y: M.spawns.inicio[1], dir: M.spawns.inicio[2] };
      this.jug = new Actor(this, M.jugador || 'mateo', sp.x, sp.y, sp.dir || 'down', true);
      this.actores.push(this.jug);
      this.physics.add.collider(this.jug.sprite, this.solidos);
    }

    // Personajes del mapa
    for (const n of M.npcs || []) {
      if (n.si && !n.si()) continue;
      this.crearNPC(n);
    }
    // Gente de ambiente (figurantes con su propio comportamiento)
    if (M.vida) M.vida(this);

    // Cámara
    const cam = this.cameras.main;
    cam.setBounds(0, 0, M.w, M.h).setRoundPixels(true);
    if (this.jug) cam.startFollow(this.jug.sprite, true, 0.12, 0.12);
    if (M.camara) M.camara(this, cam);

    // Oscuridad y luces
    this.oscuro = this.add.renderTexture(0, 0, VW, VH).setOrigin(0).setScrollFactor(0).setDepth(9500).setVisible(false);
    this.pincel = this.make.image({ key: 'luz', add: false }).setOrigin(0.5);
    for (const [x, y, rr, c] of (M.brillos ? M.brillos() : [])) {
      this.add.image(x, y, 'luz').setScale(rr / 64).setTint(c || 0xffb060).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD).setDepth(9600);
    }
    if (M.niebla) {
      for (let i = 0; i < M.niebla; i++) {
        const n = this.add.image(Math.random() * M.w, Math.random() * M.h, 'niebla').setScale(2 + Math.random() * 2).setAlpha(0.5).setDepth(9400);
        this.tweens.add({ targets: n, x: n.x + 120 + Math.random() * 100, duration: 14000 + Math.random() * 8000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }

    // Indicador de acción
    this.burbuja = this.add.graphics().setDepth(9700);

    // Entrada del teclado
    const k = this.input.keyboard;
    this.teclas = k.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,Z,SPACE,ENTER,E,X,I,ESC,C');
    // Se leen las pulsaciones directamente: un toque muy corto no se pierde entre cuadros
    k.on('keydown', ev => {
      if (['KeyZ', 'Space', 'Enter', 'KeyE'].includes(ev.code)) PM.input.accion = true;
      if (['KeyX', 'KeyI', 'Escape'].includes(ev.code)) PM.input.menu = true;
    });
    this.joy = { activo: false, x: 0, y: 0, dx: 0, dy: 0 };
    this.joyG = this.add.graphics().setDepth(9800).setScrollFactor(0);
    this.input.on('pointerdown', p => {
      if (PM.ui.ocupado()) { if (PM.ui.capa() === 'dialogo') PM.ui.avanzar(); return; }
      Object.assign(this.joy, { activo: true, x: p.x, y: p.y, dx: 0, dy: 0, id: p.id, t: this.time.now });
    });
    this.input.on('pointermove', p => {
      if (!this.joy.activo || p.id !== this.joy.id) return;
      let dx = p.x - this.joy.x, dy = p.y - this.joy.y; const dd = Math.hypot(dx, dy), max = 26;
      if (dd > max) { dx = dx / dd * max; dy = dy / dd * max; }
      this.joy.dx = dx / max; this.joy.dy = dy / max;
    });
    const soltar = p => {
      if (p.id !== this.joy.id || !this.joy.activo) return;
      const toque = this.time.now - this.joy.t < 220 && Math.hypot(this.joy.dx, this.joy.dy) < 0.25;
      Object.assign(this.joy, { activo: false, dx: 0, dy: 0 });
      if (toque) PM.input.accion = true; // un toque rápido también interactúa
    };
    this.input.on('pointerup', soltar); this.input.on('pointerupoutside', soltar);
    k.on('keydown-C', () => { const w = this.physics.world; w.drawDebug = !w.drawDebug; if (!w.debugGraphic) w.createDebugGraphic(); w.debugGraphic.clear().setVisible(w.drawDebug).setDepth(9999); });

    PM.audio.ambiente(typeof M.amb === 'function' ? M.amb() : M.amb);
    PM.musica(typeof M.musica === 'function' ? M.musica() : M.musica || null);
    PM.ui.lugar('');
    PM.escena = this;
    cam.fadeIn(500, 0, 0, 0);
    this.ultimoPaso = 0;

    if (!this.titulo) {
      PM.guardar();
      if (M.alEntrar) this.time.delayedCall(350, () => this.evento(c => M.alEntrar(c, d.spawn)));
    }
  }

  crearNPC(n) {
    const a = new Actor(this, n.k, n.x, n.y, n.dir || 'down');
    a.id = n.id; a.def = n;
    if (n.brilla) a.brilla = n.brilla;
    if (n.solido !== false) {
      a.zona = this.add.zone(n.x, n.y - 4, 18, 10); this.physics.add.existing(a.zona, true); this.solidos.add(a.zona);
    }
    this.actores.push(a); this.npcs[n.id] = a;
    return a;
  }

  actualizarCondicionales() {
    for (const c of this.condicionales) { const on = c.si(); c.z.body.enable = on; }
  }

  // Ejecuta un evento con el juego en pausa para el jugador
  async evento(fn) {
    this.bloqueado++;
    if (this.jug) this.jug.sprite.setVelocity(0, 0);
    try { await fn(this.ctx()); }
    catch (e) { console.error(e); }
    finally {
      this.bloqueado = Math.max(0, this.bloqueado - 1);
      PM.input.ultimoUI = performance.now();
      if (this.sys && this.sys.isActive() && !this.titulo && this.jug) {
        Object.assign(PM.estado, { x: Math.round(this.jug.x), y: Math.round(this.jug.y), dir: this.jug.dir });
        this.actualizarCondicionales();
        PM.guardar();
      }
    }
  }

  ctx() {
    const s = this, ui = PM.ui;
    const norm = l => typeof l === 'string' ? { q: null, t: l } : l;
    return {
      escena: s,
      jugador: s.jug,
      npc: id => s.npcs[id],
      decir: (...l) => ui.decir(l.map(norm)),
      elegir: (p, ops, q) => ui.elegir(p, ops, q),
      esperar: ms => dormir(ms),
      mover: (a, x, y, v) => a.mover(x, y, v),
      flag: PM.flag, tiene: PM.tiene,
      set: (k, v = true) => { PM.estado.flags[k] = v; s.actualizarCondicionales(); },
      dar: async k => {
        if (!PM.tiene(k)) PM.estado.items.push(k);
        PM.audio.item(); ui.toast('Obtuviste: ' + PM.OBJETOS[k].n, PM.OBJETOS[k].i);
        await dormir(500);
      },
      leer: async k => { await ui.leer(k); if (k === 'foto') PM.estado.flags.pista_foto = true; },
      irA: (m, sp) => s.cambiarMapa(m, sp),
      sacudir: (ms = 300, f = 0.01) => s.cameras.main.shake(ms, f),
      destello: (c, ms) => ui.destello(c, ms),
      // efectos sintetizados (PM.audio) o grabados (assets/sfx: flauta, quejido, sollozo...)
      sonido: (n, v = 0.9) => { if (PM.audio[n]) return PM.audio[n](); if (s.cache.audio.exists('sfx_' + n)) s.sound.play('sfx_' + n, { volume: v }); },
      ambiente: n => PM.audio.ambiente(n),
      musica: (k, v, corte) => PM.musica(k, v, corte),
      tarjeta: (t, sub, ms, n) => ui.tarjeta(t, sub, ms, n),
      negro: (v, ms) => ui.negro(v, ms),
      crear: (id, k, x, y, dir) => s.crearNPC({ id, k, x, y, dir, solido: false }),
      camara: (x, y, ms = 1000) => new Promise(r => { s.cameras.main.stopFollow(); s.cameras.main.pan(x, y, ms, 'Sine.easeInOut', false, (c, p) => { if (p === 1) r(); }); }),
      camaraJugador: () => { s.cameras.main.startFollow(s.jug.sprite, true, 0.12, 0.12); },
      combate: cfg => s.iniciarCombate(cfg),
      // anota una pista en el diario de Mateo (se ve en el menú de cosas)
      pista: k => {
        const ps = PM.estado.pistas || (PM.estado.pistas = []);
        if (ps.includes(k)) return;
        ps.push(k); ui.toast('Nueva pista en el diario (X)', 12);
      },
      // patrulla: si alguno de los vigilantes ve a Mateo fuera de un escondite, corre alVer
      patrulla: p => { s.patrulla = { radio: 110, activa: true, ...p }; },
      finPatrulla: () => { s.patrulla = null; },
      recorrer: (a, puntos, vel = 40, vueltas = false) => PM.recorrer(a, puntos, vel, vueltas),
      menu: () => ui.abrirMenu(),
    };
  }

  cambiarMapa(mapa, spawn) {
    if (this.cambiando) return new Promise(() => {});
    this.cambiando = true; this.bloqueado++;
    if (this.jug) this.jug.sprite.setVelocity(0, 0);
    PM.audio.puerta();
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ mapa, spawn }));
    return new Promise(() => {}); // el evento que llamó termina aquí
  }

  iniciarCombate(cfg) {
    return new Promise(res => {
      PM.audio.susto();
      this.cameras.main.flash(300, 255, 255, 255);
      this.cameras.main.shake(400, 0.015);
      this.time.delayedCall(500, () => {
        this.scene.pause();
        this.scene.launch('Combate', { cfg, fin: r => {
          this.scene.stop('Combate'); this.scene.resume(); PM.ui.combate.mostrar(false);
          // al terminar la pelea, vuelve la música (y el ambiente) del lugar; el guion puede cambiarla después
          const M = this.M; PM.audio.ambiente(typeof M.amb === 'function' ? M.amb() : M.amb); PM.musica(typeof M.musica === 'function' ? M.musica() : M.musica || null);
          res(r);
        } });
      });
    });
  }

  puntoDelante() {
    const [dx, dy] = DIRV[this.jug.dir];
    return [this.jug.x + dx * 16, this.jug.y - 4 + dy * 14];
  }
  buscarInteraccion() {
    const [px, py] = this.puntoDelante();
    for (const a of Object.values(this.npcs)) {
      if (a.muerto || !a.def.hablar || (a.def.puede && !a.def.puede())) continue;
      if (Math.hypot(a.x - px, a.y - 6 - py) < 24) return { npc: a };
    }
    for (const it of this.M.inter || []) {
      if (it.si && !it.si()) continue;
      if (px > it.x - 4 && px < it.x + it.w + 4 && py > it.y - 4 && py < it.y + it.h + 4) return { it };
    }
    return null;
  }

  update(t, dt) {
    for (const a of this.actores) a.actualizar(t, dt);
    this.dibujarLuz();
    this.joyG.clear();
    if (this.titulo || !this.jug) return;
    const j = this.joy, tc = this.teclas, jug = this.jug;
    const libre = !this.bloqueado && !PM.ui.ocupado();
    if (j.activo && libre) {
      this.joyG.fillStyle(0xffffff, 0.12).fillCircle(j.x, j.y, 26).lineStyle(1, 0xffffff, 0.35).strokeCircle(j.x, j.y, 26);
      this.joyG.fillStyle(0xffffff, 0.45).fillCircle(j.x + j.dx * 26, j.y + j.dy * 26, 10);
    }
    this.burbuja.clear();
    if (!libre) {
      jug.sprite.setVelocity(0, 0);
      if (jug.sprite.anims.isPlaying && !this.tweens.isTweening(jug.sprite)) jug.setDir(jug.dir);
      PM.input.accion = false; PM.input.menu = false;
      PM.ui.lugar('');
      return;
    }
    let x = (tc.RIGHT.isDown || tc.D.isDown ? 1 : 0) - (tc.LEFT.isDown || tc.A.isDown ? 1 : 0) + j.dx;
    let y = (tc.DOWN.isDown || tc.S.isDown ? 1 : 0) - (tc.UP.isDown || tc.W.isDown ? 1 : 0) + j.dy;
    let mag = Math.hypot(x, y);
    if (mag < 0.2) { x = y = mag = 0; }
    const f = mag > 1 ? 1 / mag : 1;
    jug.sprite.setVelocity(x * f * PM.VEL, y * f * PM.VEL);
    if (mag) {
      jug.caminar(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'));
      if (t - this.ultimoPaso > 330) { PM.audio.paso(); this.ultimoPaso = t; }
    } else if (jug.sprite.anims.isPlaying) jug.setDir(jug.dir);

    // Esconderse: dentro de un escondite y sin moverse, nadie te ve
    const enEsc = !!this.patrulla && (this.M.escondites || []).some(([ex, ey, ew, eh]) => jug.x > ex && jug.x < ex + ew && jug.y > ey && jug.y < ey + eh);
    this.oculto = enEsc && !mag;
    jug.sprite.setAlpha(enEsc ? 0.55 : 1);
    const P = this.patrulla;
    if (P && P.activa) {
      const visto = !this.oculto && [].concat(P.vig).some(v => v && !v.muerto && Math.hypot(v.x - jug.x, v.y - jug.y) < P.radio);
      if (visto) { P.activa = false; this.evento(c => P.alVer(c)); return; }
    }

    // supervivencia: sangrado y encuentros al azar
    if (PM.tick) { PM.tick(this, dt); if (this.bloqueado) return; }

    // ¿Hay algo para examinar?
    const objetivo = this.buscarInteraccion();
    if (objetivo) {
      const bx = jug.x, by = jug.y - PM.SPRITES[jug.key].h - 8;
      this.burbuja.fillStyle(0x140f10, 0.85).fillRoundedRect(bx - 8, by - 7, 16, 12, 3);
      this.burbuja.fillStyle(0xffffff).fillRect(bx - 5, by - 2, 2, 2).fillRect(bx - 1, by - 2, 2, 2).fillRect(bx + 3, by - 2, 2, 2);
      this.burbuja.fillStyle(0x140f10, 0.85).fillTriangle(bx - 3, by + 5, bx + 3, by + 5, bx, by + 9);
    }
    const accion = PM.input.accion;
    const menu = PM.input.menu;
    PM.input.accion = false; PM.input.menu = false;
    if (accion && performance.now() - PM.input.ultimoUI > 250 && objetivo) {
      if (objetivo.npc) {
        const a = objetivo.npc;
        this.evento(async c => {
          if (a.def.voltea !== false) a.mirarHacia(jug.x, jug.y);
          jug.mirarHacia(a.x, a.y);
          await a.def.hablar(c, a);
        });
      } else this.evento(c => objetivo.it.fn(c));
      return;
    }
    if (menu && performance.now() - PM.input.ultimoUI > 250) { this.evento(() => PM.ui.abrirMenu()); return; }

    // Disparadores de zona
    for (const d of this.M.disparadores || []) {
      if (d.una && (this.disparados.has(d.id) || PM.flag('trg_' + d.id))) continue;
      if (d.si && !d.si()) continue;
      if (jug.x > d.x && jug.x < d.x + d.w && jug.y > d.y && jug.y < d.y + d.h) {
        this.disparados.add(d.id);
        if (d.una) PM.estado.flags['trg_' + d.id] = true;
        this.evento(d.fn);
        return;
      }
    }
    // Salidas
    for (const s of this.M.salidas || []) {
      if (s.si && !s.si()) continue;
      if (jug.x > s.x && jug.x < s.x + s.w && jug.y > s.y && jug.y < s.y + s.h) { this.cambiarMapa(s.a, s.sp); return; }
    }
    // Rótulo del lugar
    const l = (this.M.lugares || []).find(z => jug.x > z.x && jug.x < z.x + z.w && jug.y > z.y && jug.y < z.y + z.h);
    PM.ui.lugar(enEsc ? (this.oculto ? 'Escondido' : 'Escondite: quédate quieto') : l ? l.t : '');
    PM.estado.x = Math.round(jug.x); PM.estado.y = Math.round(jug.y); PM.estado.dir = jug.dir;
  }

  dibujarLuz() {
    const L = this.M.luz && this.M.luz(this);
    if (!L || !L.a) { this.oscuro.setVisible(false); return; }
    const rt = this.oscuro, cam = this.cameras.main, ox = cam.worldView.x, oy = cam.worldView.y;
    rt.setVisible(true).clear().fill(L.color ?? 0x060914, L.a);
    const borrar = (x, y, r) => { this.pincel.setScale(r / 64); rt.erase(this.pincel, x - ox, y - oy); };
    for (const [x, y, r] of L.luces || []) if (x - ox > -r && x - ox < VW + r && y - oy > -r && y - oy < VH + r) borrar(x, y, r);
    if (this.jug && L.r) borrar(this.jug.x, this.jug.y - 18, PM.radioLuz ? PM.radioLuz(L.r) : L.r);
    for (const a of this.actores) if (a.brilla && !a.muerto) borrar(a.x, a.y - 14, a.brilla);
  }
}

// ---------- Combate por turnos ----------
// La criatura es una persona transformada que sufre: tiembla, se queja al recibir golpes y sus ataques
// van acompañados de alaridos (assets/sfx/). Cada ataque tiene su propia animación.
PM.SFX = ['alarido', 'grito_ataque', 'quejido', 'sollozo', 'rezo', 'flauta'];
class Combate extends Phaser.Scene {
  constructor() { super('Combate'); }
  init(d) { this.d = d; }
  sfx(k, vol = 0.9) { if (this.cache.audio.exists('sfx_' + k)) this.sound.play('sfx_' + k, { volume: vol }); }
  // destello de color que cubre la pantalla
  destello(color, alfa, ms) {
    const r = this.add.rectangle(0, 0, VW, VH, color, alfa).setOrigin(0).setDepth(50);
    this.tweens.add({ targets: r, alpha: 0, duration: ms, onComplete: () => r.destroy() });
  }
  tw(cfg) { return new Promise(r => this.tweens.add({ ...cfg, onComplete: r })); }
  create() {
    this.esc = this.d.cfg.escala || 1;
    this.fondoImg = this.add.image(0, 0, this.d.cfg.fondo && this.textures.exists(this.d.cfg.fondo) ? this.d.cfg.fondo : 'fondo_combate').setOrigin(0);
    // uno o varios enemigos (grupo: [{ sprite, escala, x, y, flip, tinte }])
    const grupo = this.d.cfg.grupo || [{ sprite: this.d.cfg.enemigo || 'criatura_combate', escala: this.esc, x: 320, tinte: this.d.cfg.tinte }];
    this.sombra = this.add.ellipse(320, 262, grupo.length > 1 ? 420 : 170, 18, 0x000000, 0.45);
    this.grupo = grupo.map((g, i) => {
      const sp = this.add.sprite(g.x ?? 320, g.y ?? 262, g.sprite, 0).setOrigin(0.5, 1).setDepth(10 + (g.y ?? 262) / 100).setScale(g.escala ?? 1);
      sp.baseX = g.x ?? 320; sp.baseY = g.y ?? 262; sp.esc = g.escala ?? 1; sp.idx = i;
      if (g.flip) sp.setFlipX(true);
      if (g.tinte) sp.setTint(g.tinte);
      return sp;
    });
    this.enemigo = this.grupo[0];
    // colas que amarran a algunos enemigos al primero (el rey de las ratas)
    this.cola = sp => {
      if (sp.cuerda) sp.cuerda.destroy();
      const c0 = this.grupo[0], g = this.add.graphics().setDepth(sp.depth - 0.01);
      const x0 = sp.baseX, y0 = sp.baseY - 14, x1 = c0.baseX + (sp.baseX < c0.baseX ? -20 : 20), y1 = c0.baseY - 70;
      const cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + 28;
      const curva = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(x0, y0), new Phaser.Math.Vector2(cx, cy), new Phaser.Math.Vector2(x1, y1));
      g.lineStyle(5, 0x5a2a2a, 1); curva.draw(g); g.lineStyle(3, 0xc08080, 1); curva.draw(g);
      sp.cuerda = g;
    };
    grupo.forEach((g, i) => { if (g.ata) this.cola(this.grupo[i]); });
    this.cameras.main.fadeIn(400);
    PM.audio.ambiente('combate');
    if ('musica' in this.d.cfg) PM.musica(this.d.cfg.musica, 0.6, !this.d.cfg.musica); else PM.musica('02_combate_criatura', 0.6);
    this.events.once('shutdown', () => { if (this.latidoEv) this.latidoEv.remove(); });
    // entrada: se levanta del lodo con un alarido
    for (const sp of this.grupo) sp.setAlpha(0).setY(sp.baseY + 38).setScale(0.9 * sp.esc, 0.7 * sp.esc);
    this.time.delayedCall(250, () => {
      this.sfx(this.d.cfg.grito || 'alarido', 0.85);
      for (const sp of this.grupo) this.tweens.add({ targets: sp, alpha: 1, y: sp.baseY, scaleX: sp.esc, scaleY: sp.esc, duration: 700, ease: 'Back.easeOut', delay: sp.idx * 90 });
      this.cameras.main.shake(1400, 0.006);
      this.destello(0x5a0a0a, 0.35, 900);
    });
    // respiración irregular y espasmos de dolor
    this.time.delayedCall(1300, () => { if (this.grupo.length === 1) this.respira = this.tweens.add({ targets: this.enemigo, scaleY: 1.03 * this.enemigo.esc, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); });
    const espasmo = () => {
      const vivos = this.grupo.filter(sp => !sp.muerto);
      if (!this.ocupado && vivos.length) {
        const sp = Phaser.Utils.Array.GetRandom(vivos), dx = Phaser.Math.Between(-4, 4);
        this.tweens.add({ targets: sp, x: sp.baseX + dx, angle: Phaser.Math.Between(-3, 3), duration: 60, yoyo: true, repeat: 2,
          onComplete: () => { if (!this.ocupado) sp.setX(sp === this.grupo[0] && this.baseX != null ? this.baseX : sp.baseX).setAngle(0); } });
      }
      this.time.delayedCall(Phaser.Math.Between(1400, 3200), espasmo);
    };
    this.time.delayedCall(2000, espasmo);
    const cfg = this.d.cfg;
    const h = { ...cfg.heroe };
    let ataques = 0;
    const ANIM = {
      // zarpazo: se encoge, se lanza contra la cámara y deja tres rasguños en la pantalla
      zarpazo: async () => {
        await this.tw({ targets: this.enemigo, y: 250, scaleX: 0.94 * this.enemigo.esc, scaleY: 0.9 * this.enemigo.esc, duration: 260, ease: 'Quad.easeOut' });
        this.sfx('grito_ataque');
        this.enemigo.setFrame(1);
        await this.tw({ targets: this.enemigo, y: 282, scaleX: 1.5 * this.enemigo.esc, scaleY: 1.5 * this.enemigo.esc, duration: 140, ease: 'Quad.easeIn' });
        // rasguños: tres cortes curvos que se adelgazan en las puntas
        const g = this.add.graphics().setDepth(40);
        const corte = (x0, y0, x1, y1, curva, ancho, color, alfa) => {
          const pts = [], n = 14, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny);
          for (let i = 0; i <= n; i++) { const t = i / n, b = Math.sin(t * Math.PI) * curva; pts.push([x0 + (x1 - x0) * t + nx / L * b, y0 + (y1 - y0) * t + ny / L * b, Math.sin(t * Math.PI) * ancho]); }
          g.fillStyle(color, alfa).beginPath();
          pts.forEach(([x, y, w], i) => i ? g.lineTo(x + nx / L * w, y + ny / L * w) : g.moveTo(x, y));
          for (let i = pts.length - 1; i >= 0; i--) { const [x, y, w] = pts[i]; g.lineTo(x - nx / L * w, y - ny / L * w); }
          g.closePath().fillPath();
        };
        [[-70, 0], [0, 10], [70, 20]].forEach(([dx, dy], k) => {
          this.time.delayedCall(k * 50, () => {
            corte(250 + dx, 40 + dy, 370 + dx, 250 + dy, 18, 7, 0x5a0606, 0.9);
            corte(252 + dx, 44 + dy, 368 + dx, 246 + dy, 18, 2.5, 0xf4e8da, 1);
            this.cameras.main.shake(120, 0.012);
          });
        });
        this.time.delayedCall(160, () => this.tweens.add({ targets: g, alpha: 0, duration: 500, onComplete: () => g.destroy() }));
        await this.tw({ targets: this.enemigo, y: this.enemigo.baseY, scaleX: 1 * this.enemigo.esc, scaleY: 1 * this.enemigo.esc, duration: 320, ease: 'Quad.easeOut', delay: 120 });
        this.enemigo.setFrame(0);
      },
      // alarido: se yergue y grita; ondas que salen de su cabeza y la pantalla vibra
      alarido: async () => {
        this.enemigo.setFrame(1);
        await this.tw({ targets: this.enemigo, y: 236, scaleX: 1.08 * this.enemigo.esc, scaleY: 1.12 * this.enemigo.esc, duration: 380, ease: 'Sine.easeOut' });
        this.sfx('alarido');
        const tiembla = this.tweens.add({ targets: this.enemigo, x: { from: this.enemigo.baseX - 4, to: this.enemigo.baseX + 4 }, duration: 40, yoyo: true, repeat: 30 });
        for (let k = 0; k < 6; k++) {
          this.time.delayedCall(k * 220, () => {
            const o = this.add.circle(this.enemigo.baseX, this.enemigo.baseY - 87, 20, 0x000000, 0).setStrokeStyle(4, 0xd8c8b8, 0.8).setDepth(30);
            this.tweens.add({ targets: o, scale: 9, alpha: 0, duration: 900, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
          });
        }
        this.cameras.main.shake(1500, 0.008);
        this.tweens.add({ targets: this.cameras.main, zoom: 1.06, duration: 110, yoyo: true, repeat: 5 });
        for (let k = 0; k < 4; k++) this.time.delayedCall(k * 300, () => this.destello(k % 2 ? 0x000000 : 0x6a0c0c, 0.35, 220));
        await dormir(1500);
        tiembla.stop(); this.enemigo.setX(this.enemigo.baseX);
        await this.tw({ targets: this.enemigo, y: this.enemigo.baseY, scaleX: 1 * this.enemigo.esc, scaleY: 1 * this.enemigo.esc, duration: 400 });
        this.enemigo.setFrame(0);
      },
      // agarre: se arrastra hasta llenar la pantalla mientras todo se oscurece
      agarre: async () => {
        const negro = this.add.rectangle(0, 0, VW, VH, 0x000000, 0).setOrigin(0).setDepth(20);
        this.tweens.add({ targets: negro, fillAlpha: 0.55, duration: 1200 });
        PM.audio.latido();
        await this.tw({ targets: this.enemigo, y: 300, scaleX: 1.3 * this.enemigo.esc, scaleY: 1.3 * this.enemigo.esc, duration: 700, ease: 'Sine.easeIn' });
        PM.audio.latido();
        this.enemigo.setFrame(1).setDepth(25);
        this.sfx('grito_ataque');
        await this.tw({ targets: this.enemigo, y: 292, scaleX: 2.1 * this.enemigo.esc, scaleY: 2.1 * this.enemigo.esc, duration: 260, ease: 'Quad.easeIn' });
        this.destello(0x8a0a0a, 0.5, 260);
        await dormir(200);
        this.enemigo.setFrame(0).setDepth(10).setScale(this.enemigo.esc).setY(this.enemigo.baseY);
        this.tweens.add({ targets: negro, fillAlpha: 0, duration: 500, onComplete: () => negro.destroy() });
      },
    };
    const api = {
      escena: this,
      msg: t => PM.ui.combate.mensaje(t),
      elegir: c => PM.ui.combate.elegir(c),
      esperar: dormir,
      heroe: h,
      dano: async n => {
        h.pv = Math.max(cfg.minimo ?? 0, h.pv - n);
        this.cameras.main.shake(300, 0.02); PM.audio.golpe();
        PM.ui.destello('rgba(170,20,20,.45)', 300);
        PM.ui.combate.estado(h.n, h.pv, h.max);
        await dormir(350);
      },
      // al recibir un golpe se queja: es dolor, no rabia
      golpeEnemigo: async () => {
        PM.audio.golpe();
        this.ocupado = true;
        this.enemigo.setTintFill(0xffffff);
        this.time.delayedCall(70, () => this.enemigo.clearTint());
        this.sfx('quejido', 0.8);
        await this.tw({ targets: this.enemigo, x: this.enemigo.baseX + 14, angle: 4, duration: 80, yoyo: true, repeat: 1 });
        this.enemigo.setAngle(0).setX(this.enemigo.baseX);
        this.ocupado = false;
        await dormir(400);
      },
      ataque: async tipo => {
        this.ocupado = true;
        tipo = tipo || ['zarpazo', 'alarido', 'agarre'][ataques % 3];
        ataques++;
        await ANIM[tipo]();
        this.ocupado = false;
      },
      // cuadro del enemigo (0 quieto, 1 ataque, 2 herido) y caída al perder
      enemigoFrame: n => { this.enemigo.setFrame(n); },
      // grupos: a quién le toca (o a quién golpea Mateo), quitar al que muere, revivir a uno
      objetivo: i => { this.enemigo = this.grupo[i] || this.enemigo; },
      quitar: async i => {
        const sp = this.grupo[i]; if (!sp || sp.muerto) return; sp.muerto = true;
        if (sp.cuerda) this.tweens.add({ targets: sp.cuerda, alpha: 0, duration: 500 });
        sp.setFrame(2); this.sfx('quejido', 0.6);
        await this.tw({ targets: sp, alpha: 0, y: sp.baseY + 16, angle: -12, duration: 650, ease: 'Sine.easeIn' });
      },
      revivir: async i => {
        const sp = this.grupo[i]; if (!sp) return; sp.muerto = false;
        sp.setFrame(0).setAngle(0).setY(sp.baseY + 30).setAlpha(0);
        await this.tw({ targets: sp, alpha: 1, y: sp.baseY, duration: 600, ease: 'Back.easeOut' });
        if (sp.cuerda) { this.cola(sp); }
      },
      enemigoCae: async () => {
        this.ocupado = true;
        this.sfx('sollozo', 0.5);
        await this.tw({ targets: this.enemigo, alpha: 0.25, y: 280, angle: -6, duration: 1600, ease: 'Sine.easeIn' });
      },
      sonido: (k, v) => this.sfx(k, v),
      // ---- para jefes con guion propio (Kevin) ----
      fondo: k => { if (this.textures.exists(k)) this.fondoImg.setTexture(k); },
      sprite: (k, esc) => {
        const sp = this.grupo[0]; if (!this.textures.exists(k)) return;
        sp.setTexture(k, 0);
        if (esc) {
          sp.esc = esc; sp.setScale(esc);
          if (this.respira) { this.respira.remove(); this.respira = this.tweens.add({ targets: sp, scaleY: 1.03 * esc, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); }
          this.sombra.setSize(sp.width * esc * 0.8, 18);
        }
      },
      // se hunde en el agua (no se le puede pegar) / sale en x
      sumergir: async () => {
        const sp = this.grupo[0]; this.ocupado = true; if (this.respira) this.respira.pause();
        this.sfx('quejido', 0.4);
        await this.tw({ targets: sp, y: sp.baseY + 120, alpha: 0, duration: 900, ease: 'Sine.easeIn' });
        this.tweens.add({ targets: this.sombra, alpha: 0, duration: 400 });
      },
      emerger: async x => {
        const sp = this.grupo[0];
        sp.baseX = x; this.baseX = x; sp.setX(x).setY(sp.baseY + 120).setAlpha(0);
        this.sombra.setX(x);
        this.cameras.main.shake(400, 0.008); this.sfx('grito_ataque', 0.7);
        await this.tw({ targets: sp, y: sp.baseY, alpha: 1, duration: 380, ease: 'Back.easeOut' });
        this.tweens.add({ targets: this.sombra, alpha: 1, duration: 300 });
        if (this.respira) this.respira.resume();
        this.ocupado = false;
      },
      // burbujas en el agua en estas x (pista de por dónde va a salir)
      // (la caja de texto tapa de y≈255 para abajo: las burbujas van arriba de ella)
      burbujas: xs => {
        for (const x of xs) {
          for (let k = 0; k < 4; k++) this.time.delayedCall(k * 450, () => {
            const o = this.add.ellipse(x, 236, 16, 5, 0x000000, 0).setStrokeStyle(1.5, 0xd8e8e0, 0.8).setDepth(12);
            this.tweens.add({ targets: o, scaleX: 4, scaleY: 3, alpha: 0, duration: 1300, onComplete: () => o.destroy() });
          });
          for (let k = 0; k < 14; k++) this.time.delayedCall(k * 120 + Math.random() * 100, () => {
            const b = this.add.circle(x + Phaser.Math.Between(-16, 16), 238, Phaser.Math.Between(2, 6), 0xc8d8d0, 0.25).setStrokeStyle(1.5, 0xeef8f0, 1).setDepth(12);
            this.tweens.add({ targets: b, y: 206, alpha: 0, duration: 800, onComplete: () => b.destroy() });
          });
        }
      },
      // otro enemigo que llega a media pelea; devuelve su índice
      agregar: async g => {
        const sp = this.add.sprite(g.x, g.y ?? 262, g.sprite, 0).setOrigin(0.5, 1).setDepth(10 + (g.y ?? 262) / 100).setScale(g.escala ?? 1);
        sp.baseX = g.x; sp.baseY = g.y ?? 262; sp.esc = g.escala ?? 1; sp.idx = this.grupo.length;
        if (g.flip) sp.setFlipX(true);
        this.grupo.push(sp);
        sp.setAlpha(0).setY(sp.baseY + 20);
        await this.tw({ targets: sp, alpha: 1, y: sp.baseY, duration: 500, ease: 'Quad.easeOut' });
        return sp.idx;
      },
      // capa oscura (linterna apagada)
      oscuridad: a => {
        if (!this.oscuro) this.oscuro = this.add.rectangle(0, 0, VW, VH, 0x000000, 0).setOrigin(0).setDepth(18);
        this.tweens.add({ targets: this.oscuro, fillAlpha: a, duration: 500 });
      },
      // una figura que no está (alucinación)
      fantasma: async (k, x, ms = 1400) => {
        if (!this.textures.exists(k)) return;
        const f = this.add.sprite(x, 214, k, 0).setOrigin(0.5, 1).setScale(2.2).setTint(0x404850).setAlpha(0).setDepth(5);
        await this.tw({ targets: f, alpha: 0.55, duration: 300 });
        await dormir(ms);
        f.destroy(); this.destello(0x000000, 0.6, 200);
      },
      // corte de una parte del cuerpo: chorro de sangre
      sangre: (dx = 0, dy = -80) => {
        const sp = this.grupo[0];
        for (let k = 0; k < 26; k++) {
          const g = this.add.circle(sp.x + dx, sp.y + dy, Phaser.Math.Between(2, 5), 0x6a0808, 1).setDepth(30);
          this.tweens.add({ targets: g, x: g.x + Phaser.Math.Between(-90, 90), y: g.y + Phaser.Math.Between(-60, 90), alpha: 0, duration: Phaser.Math.Between(500, 1000), ease: 'Quad.easeOut', onComplete: () => g.destroy() });
        }
        this.destello(0x6a0808, 0.45, 400); this.cameras.main.shake(300, 0.015);
      },
      // latido de fondo (0 = se calla); más rápido con menos vida
      latidos: ms => {
        if (this.latidoEv) { this.latidoEv.remove(); this.latidoEv = null; }
        if (ms) this.latidoEv = this.time.addEvent({ delay: ms, loop: true, callback: () => PM.audio.latido() });
      },
      // Mateo hundido en el agua (tinte azul)
      bajoAgua: on => {
        if (!this.agua) this.agua = this.add.rectangle(0, 0, VW, VH, 0x0a2a3a, 0).setOrigin(0).setDepth(19);
        this.tweens.add({ targets: this.agua, fillAlpha: on ? 0.6 : 0, duration: on ? 300 : 600 });
        if (on) this.cameras.main.shake(500, 0.006);
      },
      // se voltea hacia Gabriel sollozando
      girar: async () => {
        this.ocupado = true; this.baseX = 230;
        this.sfx('sollozo', 0.85);
        this.enemigo.setFlipX(true);
        this.tweens.add({ targets: [this.enemigo, this.sombra], x: 230, duration: 1400, ease: 'Sine.easeInOut' });
        await dormir(1400);
        this.ocupado = false;
      },
      fin: r => { this.cameras.main.fadeOut(400, 255, 255, 255); this.time.delayedCall(420, () => { this.sound.stopByKey('sfx_sollozo'); this.d.fin(r); }); },
    };
    PM.ui.combate.mostrar(true);
    PM.ui.combate.estado(h.n, h.pv, h.max);
    // espera a que termine la entrada antes del primer mensaje
    this.time.delayedCall(1100, () => cfg.guion(api));
  }
}

// ---------- Arranque ----------
PM.mostrarTitulo = async (sndIntro) => {
  const g = PM.juego;
  g.scene.getScenes(true).forEach(s => { if (s.scene.key !== 'Carga') g.scene.stop(s.scene.key); });
  g.scene.start('Titulo', { snd: sndIntro });
  PM.ui.lugar('');
  const guardada = PM.cargar();
  const v = await PM.ui.titulo(!!guardada);
  PM.audio.iniciar();
  g.scene.stop('Titulo');
  if (typeof v === 'string' && v.startsWith('escena:')) {
    const i = +v.split(':')[1], e = PM.ESCENAS[i];
    PM.estado = PM.estadoEscena(i);
    g.scene.start('Mundo', { mapa: e.mapa, spawn: e.spawn });
    return;
  }
  if (v === 'continuar' && guardada) {
    PM.estado = guardada;
    g.scene.start('Mundo', { mapa: guardada.mapa, pos: guardada.x != null ? { x: guardada.x, y: guardada.y, dir: guardada.dir } : null, spawn: 'inicio' });
  } else {
    PM.estado = estadoNuevo();
    PM.borrarPartida();
    g.scene.start('Mundo', { mapa: 'orilla2000', spawn: 'inicio' });
  }
};
// ---------- Música (archivos mp3, con fundido entre pistas) ----------
// Pistas según la bitácora del proyecto (sección 4: Soundtrack del Capítulo 1)
PM.PISTAS_INICIO = ['11_plaza_noche', '01_pesadilla_bosque'];
PM.PISTAS_RESTO = ['02_combate_criatura', '04_carretera', '05_entrada', '06_plaza_tarde', '08_casa_elena', '12_gabriel_fin_capitulo', '13_iglesia', '14_escuela_noche'];
let pista = null, pistaClave = null, pistaVol = 0.55;
PM.musicaClave = () => pistaClave;
const pedidas = new Set();
// Descarga pistas en segundo plano con el cargador de la escena de arranque, que nunca se detiene
PM.precargar = claves => {
  const s = PM.juego && PM.juego.scene.getScene('Carga');
  if (!s) return;
  let nuevas = 0;
  for (const k of claves) {
    if (pedidas.has(k) || PM.juego.cache.audio.exists(k)) continue;
    pedidas.add(k); nuevas++;
    s.load.audio(k, `assets/musica/${k}.mp3`);
    s.load.once('filecomplete-audio-' + k, () => {
      if (pistaClave === k && !pista) { pistaClave = null; PM.musica(k, pistaVol); }
    });
  }
  if (nuevas && !s.load.isLoading()) s.load.start();
};
function fundir(s, a, b, ms, fin) {
  const t0 = performance.now();
  const id = setInterval(() => {
    const p = Math.min(1, (performance.now() - t0) / ms);
    try { s.setVolume(a + (b - a) * p); } catch { clearInterval(id); return; }
    if (p >= 1) { clearInterval(id); fin && fin(); }
  }, 50);
}
// Registra una pista que otra escena ya hizo sonar (la intro), para que el siguiente cambio la funda
PM.tomarPista = (snd, clave, vol) => {
  const vieja = pista;
  if (vieja && vieja !== snd) fundir(vieja, vieja.volume, 0, 800, () => vieja.destroy());
  pista = snd; pistaClave = clave; pistaVol = vol;
};
PM.musica = (clave, vol = 0.55, corte = false) => {
  const sm = PM.juego && PM.juego.sound;
  if (!sm || clave === pistaClave) return;
  const vieja = pista; pista = null; pistaClave = clave; pistaVol = vol;
  if (vieja) { if (corte) vieja.destroy(); else fundir(vieja, vieja.volume, 0, 1500, () => vieja.destroy()); }
  if (clave && !PM.juego.cache.audio.exists(clave)) { PM.precargar([clave]); return; }
  if (clave) {
    pista = sm.add(clave, { loop: true, volume: 0 });
    pista.play();
    fundir(pista, 0, vol, 2200);
  }
};

PM.arrancar = () => {
  PM.juego.sound.mute = PM.audio.mudo();
  const hot = window.claude?.hot?.data;
  if (hot && hot.mapa) {
    PM.estado = hot;
    PM.juego.scene.start('Mundo', { mapa: hot.mapa, pos: hot.x != null ? { x: hot.x, y: hot.y, dir: hot.dir } : null, spawn: 'inicio' });
    document.getElementById('titulo').hidden = true;
    return;
  }
  // ?sinintro salta la pantalla de inicio y la cinemática (lo usan las pruebas)
  if (new URLSearchParams(location.search).has('sinintro')) return PM.mostrarTitulo();
  PM.intro().then(snd => PM.mostrarTitulo(snd));
};

function iniciar() {
  window.claude?.hot?.snapshot?.(() => PM.estado);
  PM.juego = new Phaser.Game({
    type: Phaser.AUTO, parent: 'juego', width: VW, height: VH,
    pixelArt: true, roundPixels: true, backgroundColor: '#000000',
    physics: { default: 'arcade', arcade: { debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 2 },
    scene: [Carga, Mundo, Combate, PM.Intro, PM.Titulo],
  });
  window.juego = PM.juego;
}
const fuentes = document.fonts ? Promise.race([document.fonts.load('12px "Pixelify Sans"'), dormir(2500)]) : Promise.resolve();
const empezar = () => fuentes.then(iniciar, iniciar);
window.claude?.hot?.ready ? window.claude.hot.ready(empezar) : empezar();
}
