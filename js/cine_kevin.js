// Cinemática del encuentro con Kevin en la cisterna (madrugada del lunes), justo antes del combate.
// Planos: el agua se mueve frente al túnel → la mano destrozada con el listón morado se aferra a la orilla →
// Kevin se levanta del agua → primer plano del rostro partido, con un ojo todavía humano.
PM.CINE_KEVIN = ['agua', 'mano', 'sube', 'rostro'];
PM.cargarCineKevin = esc => {
  for (const k of PM.CINE_KEVIN) esc.load.image('ck_' + k, `assets/cine/ck_${k}.png`);
  esc.load.image('fondo_cisterna', 'assets/cine/fondo_cisterna.png'); // fondo del combate de Kevin
  esc.load.image('fondo_pasillo', 'assets/cine/fondo_pasillo.png');   // fondo de las peleas con ratas
  esc.load.image('fondo_bano', 'assets/cine/fondo_bano.png');         // fondo de las peleas en los baños
};

PM.cineKevin = s => new Promise(fin => {
  if (!PM.CINE_KEVIN.every(k => s.textures.exists('ck_' + k))) return fin();
  const W = 640, H = 360, P = 20000;
  const zz = ms => new Promise(r => s.time.delayedCall(ms, r));
  const sfx = (k, v = 0.8) => { try { s.sound.play('sfx_' + k, { volume: v }); } catch (e) {} };
  const capa = s.add.container(0, 0).setScrollFactor(0).setDepth(P);
  const negro = s.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0);
  const fondo = s.add.image(W / 2, H / 2, 'ck_agua').setScale(2);
  const velo = s.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0);
  const luz = s.add.rectangle(0, 0, W, H, 0xffffff, 0).setOrigin(0);
  capa.add([negro, fondo, velo, luz]);
  const tw = cfg => new Promise(r => s.tweens.add({ ...cfg, onComplete: r }));
  const plano = (k, esc = 2) => { s.tweens.killTweensOf(fondo); fondo.setTexture('ck_' + k).setScale(esc).setPosition(W / 2, H / 2); };
  const destello = (c = 0xffffff, a = 1, ms = 260) => { luz.setFillStyle(c, a); s.tweens.add({ targets: luz, fillAlpha: 0, duration: ms }); };
  const temblor = (ms, f) => s.cameras.main.shake(ms, f);

  (async () => {
    // 1. El agua negra frente al túnel. Burbujas. Algo grande se mueve abajo.
    s.tweens.add({ targets: fondo, scale: 2.15, duration: 4000, ease: 'Sine.easeIn' });
    await tw({ targets: velo, fillAlpha: 0, duration: 900 });
    PM.audio.latido(); await zz(800);
    PM.audio.latido(); temblor(200, 0.002); await zz(700);
    sfx('sollozo', 0.5); await zz(900);
    PM.audio.latido(); temblor(300, 0.004); await zz(600);
    // 1b. Sale del túnel: se arrastra con los brazos hacia la cámara (como la criatura de la mina en el prólogo)
    if (s.textures.exists('kevin_arrastra') && s.textures.exists('fondo_cisterna')) {
      plano('agua', 2); fondo.setTexture('fondo_cisterna').setScale(1);
      const kv = s.add.sprite(322, 236, 'kevin_arrastra', 0).setOrigin(0.5, 1).setScale(0.32).setAlpha(0).setTint(0x464646);
      capa.addAt(kv, 2);
      await tw({ targets: kv, alpha: 1, duration: 700 });
      sfx('quejido', 0.7);
      for (let k = 0; k < 10; k++) {
        kv.setFrame(k % 2 ? 1 : 0);
        if (k % 3 === 0) PM.audio.latido();
        if (k % 2) PM.audio.golpe();
        const t = k / 9;
        kv.setPosition(322 + Math.sin(k) * 3, 236 + t * 110).setScale(0.32 + t * 1.25);
        const cl = Math.round(70 + t * 185); kv.setTint(Phaser.Display.Color.GetColor(cl, cl, cl)); // sale de la oscuridad del túnel
        temblor(120, 0.002 + t * 0.006);
        await zz(k < 5 ? 420 : 330);
      }
      kv.destroy();
    }
    // 2. La mano destrozada se aferra a la orilla.
    plano('mano', 2.05); PM.audio.golpe(); temblor(250, 0.008);
    s.tweens.add({ targets: fondo, scale: 2.3, duration: 1800, ease: 'Sine.easeOut' });
    await zz(900); sfx('quejido', 0.8); await zz(1000);
    // 3. Se levanta del agua.
    plano('sube', 2.2); destello(0xffffff, 0.8, 300); PM.audio.susto(); temblor(800, 0.015);
    s.tweens.add({ targets: fondo, scale: 2, y: H / 2 - 8, duration: 1600, ease: 'Quad.easeOut' });
    await zz(1900);
    // 4. El rostro: un ojo todavía es de Kevin. Grita.
    plano('rostro', 2); destello(0xffffff, 1, 200); sfx('alarido', 1); temblor(1300, 0.02);
    s.tweens.add({ targets: fondo, scale: 2.4, duration: 1400, ease: 'Quad.easeIn' });
    for (let k = 0; k < 3; k++) { await zz(320); destello(0x8a0a0a, 0.5, 220); }
    await zz(450);
    destello(0xffffff, 1, 400);
    capa.destroy();
    fin();
  })();
});
