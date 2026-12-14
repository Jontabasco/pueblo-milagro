// Intro al estilo de las de Game Boy Advance: bosque en capas que pasan a distintas velocidades,
// los niños animados en su lugar, cortes de siluetas con franjas negras al ritmo de la música
// y el logo. Luego la pantalla de título animada. Se salta con "Saltar", Escape o X.
// Tiempos sincronizados con assets/musica/00_intro.mp3 (Beneath the Bell Tower, 62 s):
// 0–10.7 entrada tranquila · 10.7 empieza el ritmo · 18.7 y 23.7 acentos · 32.2 silencio
// 34.7 golpe fuerte · 47 parte tranquila (se repite en el título).
{
const PM = window.PM;
const A = 'assets/intro/';
const IMG = ['cielo', 'montanas', 'bosque', 'frente', 'corte_procesion', 'corte_campanario', 'fondo_titulo', 'logo', 'logo_brillo'];
const SPR = [];
for (const h of ['gabriel_corre', 'gabriel_gestos', 'mateo_camina', 'mateo_gestos']) for (let k = 0; k < 8; k++) SPR.push(h + k);
const T_TITULO = 47.0, BUCLE = { start: 47.0, duration: 9.6 };

function cargarComun(s) {
  for (const k of IMG) if (!s.textures.exists('in_' + k)) s.load.image('in_' + k, A + k + '.png');
  if (!s.textures.exists('in_mina')) s.load.image('in_mina', 'assets/bosque/mina.png');
  if (!PM.juego.cache.audio.exists('00_intro')) s.load.audio('00_intro', 'assets/musica/00_intro.mp3');
}
// Composición del título: cielo nublado, niebla y el logo
function armarTitulo(s, conLogo = true) {
  s.add.image(320, 180, 'in_fondo_titulo').setDepth(0);
  // (la criatura ya no está en las nubes: su aparición se guarda para la mina)
  for (let i = 0; i < 6; i++) {
    const n = s.add.image(Math.random() * 640, 120 + Math.random() * 240, 'niebla').setScale(2.5 + Math.random() * 1.5).setAlpha(0.22).setDepth(2);
    s.tweens.add({ targets: n, x: n.x + 160 + Math.random() * 100, duration: 18000 + Math.random() * 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  if (!conLogo) return null;
  return ponerLogo(s, false);
}
function ponerLogo(s, golpe) {
  const brillo = s.add.image(320, 112, 'in_logo_brillo').setScale(1.08).setAlpha(0.6).setBlendMode(Phaser.BlendModes.ADD).setDepth(9);
  const logo = s.add.image(320, 112, 'in_logo').setDepth(10);
  s.tweens.add({ targets: brillo, alpha: 0.25, scale: 1.03, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  // parpadeo ocasional, como una lámpara que falla
  s.time.addEvent({ delay: 4200, loop: true, callback: () => {
    s.tweens.add({ targets: logo, alpha: 0.35, duration: 60, yoyo: true, repeat: 2 });
  } });
  if (golpe) {
    logo.setScale(1.6).setAlpha(0); brillo.setAlpha(0);
    s.tweens.add({ targets: logo, scale: 1, alpha: 1, duration: 260, ease: 'Quad.easeIn', onComplete: () => s.cameras.main.shake(260, 0.012) });
  }
  return logo;
}
// Música: la intro y el título comparten la misma pista; el título repite su parte tranquila
function musicaTitulo(s, desdeIntro) {
  const sm = PM.juego.sound;
  let snd = desdeIntro;
  if (!snd) {
    snd = sm.add('00_intro', { volume: 0 });
    snd.addMarker({ name: 'bucle', ...BUCLE, config: { loop: true } });
    snd.play('bucle');
    s.tweens.add({ targets: snd, volume: 0.6, duration: 1800 });
  } else {
    snd.once('complete', () => { if (!snd.pendingRemove) { snd.addMarker({ name: 'bucle', ...BUCLE, config: { loop: true } }); snd.play('bucle', { volume: snd.volume }); } });
  }
  PM.tomarPista(snd, '00_intro', 0.6);
}

class Intro extends Phaser.Scene {
  constructor() { super('Intro'); }
  init(data) { this.alTerminar = data.alTerminar; this.saltado = false; this.terminado = false; this.vel = 0; }
  preload() {
    // aviso mientras baja la música y las imágenes (en internet lento tarda unos segundos)
    const txt = this.add.text(320, 180, 'Cargando…', { fontFamily: '"Pixelify Sans", monospace', fontSize: '14px', color: '#8a8378' }).setOrigin(0.5).setResolution(2);
    this.load.on('progress', p => txt.setText('Cargando… ' + Math.round(p * 100) + '%'));
    this.load.once('complete', () => txt.destroy());
    cargarComun(this);
    for (const k of SPR) if (!this.textures.exists('in_' + k)) this.load.image('in_' + k, A + k + '.png');
    if (!this.cache.json.exists('in_medidas')) this.load.json('in_medidas', A + 'medidas.json');
  }
  create() {
    const btn = document.getElementById('bSaltar');
    btn.hidden = false;
    btn.onclick = e => { e.stopPropagation(); this.saltar(); };
    this.teclaSaltar = ev => { if (['Escape', 'KeyX'].includes(ev.code)) this.saltar(); };
    document.addEventListener('keydown', this.teclaSaltar);
    this.events.once('shutdown', () => { document.removeEventListener('keydown', this.teclaSaltar); btn.hidden = true; });
    this.org = this.cache.json.get('in_medidas').origen;
    PM.musica(null);
    this.snd = PM.juego.sound.add('00_intro', { volume: 0.65 });
    const sm = PM.juego.sound;
    if (sm.context && sm.context.state !== 'running') { try { sm.context.resume(); } catch {} }
    this.snd.play();
    PM.tomarPista(this.snd, '00_intro', 0.65);
    this.t0 = this.time.now;
    this.armar();
    this.correr().catch(e => { if (e !== 'saltar') console.error(e); this.terminar(); });
  }
  // segundos de música transcurridos (si el audio está bloqueado, cuenta el reloj)
  get t() { return this.snd && this.snd.isPlaying ? this.snd.seek : (this.time.now - this.t0) / 1000; }
  hasta(seg) {
    return new Promise((r, x) => {
      const ev = this.time.addEvent({ delay: 30, loop: true, callback: () => {
        if (this.saltado) { ev.remove(); x('saltar'); } else if (this.t >= seg) { ev.remove(); r(); }
      } });
    });
  }
  saltar() { if (!this.saltado) { this.saltado = true; this.terminar(true); } }
  terminar(saltando) {
    if (this.terminado) return;
    this.terminado = true;
    const cam = this.cameras.main;
    if (saltando) { PM.musica(null); this.snd = null; }
    cam.fadeOut(saltando ? 400 : 120, 0, 0, 0);
    this.time.delayedCall(saltando ? 450 : 140, () => {
      const snd = this.snd; this.snd = null;
      this.scene.stop();
      this.alTerminar && this.alTerminar(snd);
    });
  }
  sprite(x, y, k) {
    const s = this.add.image(x, y, 'in_' + k);
    s.cuadro = c => { s.setTexture('in_' + c); const og = this.org[c]; s.setOrigin(og ? og[0] : 0.5, 1); };
    s.cuadro(k);
    return s;
  }
  armar() {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, 640, 720);
    // capas del bosque (de lejos a cerca); el factor vertical da profundidad cuando la cámara sube
    this.capas = [
      [this.add.tileSprite(0, 0, 640, 360, 'in_cielo').setOrigin(0).setScrollFactor(0, 0.15), 4],
      [this.add.tileSprite(0, 6, 640, 360, 'in_montanas').setOrigin(0).setScrollFactor(0, 0.35), 12],
      [this.add.tileSprite(0, 52, 640, 300, 'in_bosque').setOrigin(0).setScrollFactor(0, 0.8), 62],
    ];
    // luz lejana entre los árboles (la mina)
    this.luz = this.add.image(600, 236, 'luz').setTint(0xffa040).setBlendMode(Phaser.BlendModes.ADD).setScale(0.1).setAlpha(0).setScrollFactor(0, 0.8).setDepth(5);
    // los niños
    this.gab = this.sprite(-60, 334, 'gabriel_corre0').setDepth(20);
    this.mat = this.sprite(-60, 334, 'mateo_camina0').setDepth(21);
    this.haz = this.add.image(0, 0, 'luz').setTint(0xfff0b0).setBlendMode(Phaser.BlendModes.ADD).setScale(0.55, 0.16).setAlpha(0).setDepth(22).setOrigin(0.1, 0.5);
    // primer plano: pasa rápido por delante
    const frente = this.add.tileSprite(0, 92, 640, 360, 'in_frente').setOrigin(0).setDepth(30);
    this.capas.push([frente, 170]);
    // suelo de abajo para la toma inicial (la cámara empieza mirando las plantas)
    this.add.rectangle(0, 362, 640, 358, 0x05080a).setOrigin(0).setDepth(29);
    this.add.tileSprite(0, 440, 320, 140, 'in_frente').setOrigin(0).setScale(2).setTilePosition(0, 220).setDepth(31);
    // luciérnagas
    this.lucis = [];
    for (let i = 0; i < 26; i++) {
      const l = this.add.image(Math.random() * 640, 200 + Math.random() * 480, 'luz').setTint(0xd8ff70).setBlendMode(Phaser.BlendModes.ADD).setScale(0.02 + Math.random() * 0.02).setAlpha(0).setDepth(32);
      this.tweens.add({ targets: l, alpha: 0.9, duration: 700 + Math.random() * 900, yoyo: true, repeat: -1, delay: Math.random() * 2000 });
      this.tweens.add({ targets: l, x: l.x + (Math.random() - 0.5) * 80, y: l.y - 20 - Math.random() * 40, duration: 3000 + Math.random() * 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.lucis.push(l);
    }
    // oscuridad suave y franjas negras para los cortes
    this.velo = this.add.rectangle(0, 0, 640, 360, 0x000814, 0.25).setOrigin(0).setScrollFactor(0).setDepth(40);
    this.franjas = [this.add.rectangle(0, 0, 640, 43, 0).setOrigin(0), this.add.rectangle(0, 317, 640, 43, 0).setOrigin(0)];
    this.franjas.forEach(f => f.setScrollFactor(0).setDepth(80).setVisible(false));
    this.blanco = this.add.rectangle(0, 0, 640, 360, 0xffffff, 0).setOrigin(0).setScrollFactor(0).setDepth(90);
    cam.setScroll(0, 360);
    cam.fadeIn(2500, 0, 0, 0);
    // animaciones en su lugar
    this.anim = { g: null, m: null };
    this.time.addEvent({ delay: 16, loop: true, callback: () => this.cuadros() });
  }
  // ciclos de cuadros: [prefijo, lista, fps, repetir]
  ciclo(quien, base, lista, fps, repetir = true) { this.anim[quien] = { base, lista, fps, repetir, t0: this.time.now }; }
  cuadros() {
    for (const [q, spr] of [['g', this.gab], ['m', this.mat]]) {
      const a = this.anim[q]; if (!a) continue;
      let i = Math.floor((this.time.now - a.t0) / (1000 / a.fps));
      i = a.repetir ? i % a.lista.length : Math.min(i, a.lista.length - 1);
      spr.cuadro(a.base + a.lista[i]);
    }
    // el haz de la linterna sigue la mano de Mateo
    this.haz.setPosition(this.mat.x + 26, this.mat.y - 58);
  }
  update(_, dt) {
    for (const [c, v] of this.capas || []) c.tilePositionX += v * this.vel * dt / 1000;
  }
  destello(ms = 380) { this.blanco.setAlpha(1); this.tweens.add({ targets: this.blanco, alpha: 0, duration: ms }); }
  velA(v, ms) { return this.tweens.add({ targets: this, vel: v, duration: ms, ease: 'Sine.easeInOut' }); }
  async correr() {
    const cam = this.cameras.main;
    // 1. Plantas y luciérnagas; la cámara sube hasta la luna
    await this.hasta(1.2);
    this.tweens.add({ targets: cam, scrollY: 0, duration: 8600, ease: 'Sine.easeInOut' });
    await this.hasta(10.7);
    // 2. Empieza el ritmo: el bosque corre y llegan los niños
    this.velA(1, 900);
    this.ciclo('g', 'gabriel_corre', [0, 1, 2, 3], 11);
    this.tweens.add({ targets: this.gab, x: 430, duration: 1700, ease: 'Quad.easeOut' });
    await this.hasta(11.7);
    this.ciclo('m', 'mateo_camina', [0, 1, 2, 3], 8);
    this.tweens.add({ targets: this.mat, x: 236, duration: 2200, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.haz, alpha: 0.55, duration: 600 });
    this.tweens.add({ targets: this.haz, alpha: 0.35, duration: 90, yoyo: true, repeat: -1, repeatDelay: 1400 });
    await this.hasta(18.4);
    // 3. Se detienen: Gabriel se voltea y le hace señas; Mateo se asusta
    this.velA(0, 700);
    this.ciclo('g', 'gabriel_gestos', [0, 1, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3], 5, false);
    this.ciclo('m', 'mateo_gestos', [0, 1, 1, 2, 2, 2, 3, 3, 3, 3], 3.2, false);
    await this.hasta(23.6);
    // 4. Vuelven a correr, más rápido; Mateo corre para alcanzarlo
    this.velA(1.45, 700);
    this.ciclo('g', 'gabriel_corre', [0, 1, 2, 3], 13);
    this.ciclo('m', 'mateo_gestos', [4, 5, 6, 7], 12);
    this.tweens.add({ targets: this.mat, x: 300, duration: 2600, ease: 'Sine.easeInOut' });
    await this.hasta(28.4);
    // 5. Gabriel señala: una luz entre los árboles
    this.velA(0, 900);
    this.ciclo('g', 'gabriel_gestos', [4, 5, 6, 7], 5, false);
    this.ciclo('m', 'mateo_gestos', [0, 1, 0], 2, false);
    this.tweens.add({ targets: this.luz, alpha: 1, scale: 0.28, duration: 1400 });
    this.tweens.add({ targets: this.luz, scale: 0.22, duration: 500, yoyo: true, repeat: -1, delay: 1400 });
    await this.hasta(31.0);
    this.tweens.add({ targets: this.luz, scale: 1.6, alpha: 1, duration: 1100, ease: 'Quad.easeIn' });
    await this.hasta(32.15);
    // 6. Blanco y silencio; en la oscuridad se abren dos ojos
    this.destello(250);
    await this.hasta(32.4);
    this.children.list.forEach(o => { if (o !== this.blanco) o.setVisible(false); });
    const ojos = [[300, 178], [326, 182]].map(([x, y]) => this.add.image(x, y, 'luz').setTint(0xff7020).setBlendMode(Phaser.BlendModes.ADD).setScale(0.05).setAlpha(0).setScrollFactor(0).setDepth(50));
    await this.hasta(33.4);
    this.tweens.add({ targets: ojos, alpha: 1, scale: 0.09, duration: 500 });
    await this.hasta(34.6);
    ojos.forEach(o => o.destroy());
    // 7. Cortes con franjas negras, uno por golpe
    const corte = (k) => {
      const im = this.add.image(320, 180, 'in_' + k).setScrollFactor(0).setDepth(60);
      this.franjas.forEach(f => f.setVisible(true));
      this.destello(320);
      return im;
    };
    // la mina: la criatura no se muestra; solo sus ojos dentro del túnel (su aparición es en el juego)
    const c1 = this.add.container(0, 0).setScrollFactor(0).setDepth(60);
    this.franjas.forEach(f => f.setVisible(true));
    this.destello(320);
    c1.add(this.add.rectangle(0, 0, 640, 360, 0x0a0204).setOrigin(0));
    const mina = this.add.image(320, 300, 'in_mina').setOrigin(0.5, 1).setScale(1.7).setTint(0xb02a26);
    c1.add(mina);
    const ojosMina = [[300, 196], [324, 199]].map(([x, y]) => this.add.image(x, y, 'luz').setTint(0xff3010).setBlendMode(Phaser.BlendModes.ADD).setScale(0.04).setAlpha(0));
    ojosMina.forEach(o => c1.add(o));
    this.tweens.add({ targets: ojosMina, alpha: 1, scale: 0.07, duration: 900, delay: 900 });
    cam.shake(400, 0.01);
    this.tweens.add({ targets: mina, scale: 1.85, duration: 4000 });
    for (const d of [1800, 2900]) this.time.delayedCall(d, () => { cam.shake(160, 0.012); mina.setX(320 + (Math.random() < 0.5 ? -3 : 3)); });
    const rojo = this.add.rectangle(0, 0, 640, 360, 0xff2000, 0).setOrigin(0).setScrollFactor(0).setDepth(61).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: rojo, fillAlpha: 0.18, duration: 450, yoyo: true, repeat: -1 });
    await this.hasta(38.6);
    c1.destroy(); rojo.destroy();
    const c2 = corte('corte_procesion').setScale(1.2).setX(370);
    this.tweens.add({ targets: c2, x: 270, duration: 4200, ease: 'Linear' });
    await this.hasta(42.6);
    c2.destroy();
    const c3 = corte('corte_campanario');
    this.tweens.add({ targets: c3, scale: 1.06, duration: 4000 });
    for (const d of [300, 1700, 2900]) this.time.delayedCall(d, () => { this.blanco.setAlpha(0.85); this.tweens.add({ targets: this.blanco, alpha: 0, duration: 260 }); cam.shake(220, 0.008); });
    await this.hasta(46.6);
    // 8. Título: cae el logo
    c3.destroy();
    this.franjas.forEach(f => f.setVisible(false));
    this.destello(700);
    armarTitulo(this, false);
    this.blanco.setDepth(95);
    await this.hasta(46.9);
    ponerLogo(this, true);
    await this.hasta(T_TITULO + 0.4);
    this.terminar(false);
  }
}
PM.Intro = Intro;

// Pantalla de título: el mismo cielo con la criatura, niebla y el logo; los botones van encima (HTML)
class Titulo extends Phaser.Scene {
  constructor() { super('Titulo'); }
  init(data) { this.desdeIntro = data && data.snd; }
  preload() { cargarComun(this); }
  create() {
    armarTitulo(this, true);
    if (!this.desdeIntro) this.cameras.main.fadeIn(900, 0, 0, 0);
    musicaTitulo(this, this.desdeIntro);
  }
}
PM.Titulo = Titulo;

// Pantalla de inicio: un toque desbloquea el sonido del navegador y arranca la intro
PM.intro = () => new Promise(res => {
  const el = document.getElementById('inicio');
  document.getElementById('carga')?.remove();
  el.hidden = false;
  // Se usan "click", "touchend" y "keydown" porque son los gestos que el navegador acepta para
  // permitir el sonido (con "pointerdown" en el teléfono el audio se queda bloqueado).
  let listo = false;
  const ir = ev => {
    if (listo) return;
    if (ev && ev.type === 'keydown' && ['Tab', 'ShiftLeft', 'ShiftRight'].includes(ev.code)) return;
    listo = true;
    el.removeEventListener('click', ir); el.removeEventListener('touchend', ir); document.removeEventListener('keydown', ir);
    PM.audio.iniciar();
    const sm = PM.juego.sound;
    try { sm.context && sm.context.resume(); } catch {}
    try { if (sm.locked && sm.unlock) sm.unlock(); } catch {}
    // un sonido mudo dentro del gesto termina de "despertar" el audio en iPhone
    try { const c = sm.context; if (c) { const b = c.createBuffer(1, 1, 22050), n = c.createBufferSource(); n.buffer = b; n.connect(c.destination); n.start(0); } } catch {}
    el.hidden = true;
    PM.juego.scene.start('Intro', { alTerminar: res });
  };
  el.addEventListener('click', ir);
  el.addEventListener('touchend', ir);
  document.addEventListener('keydown', ir);
});
}
