// Cinemática de la mina (prólogo): la criatura sale justo antes del primer combate.
// Planos: mina con tablas que crujen → la mano → las tablas revientan → sale arrastrándose → el rostro grita.
PM.CINE_MINA = ['mina1', 'mina2', 'mano', 'rostro'];
PM.cargarCineMina = esc => {
  for (const k of PM.CINE_MINA) esc.load.image('cm_' + k, `assets/cine/cm_${k}.png`);
  esc.load.spritesheet('cm_sale', 'assets/cine/cm_sale.png', { frameWidth: 73, frameHeight: 78 });
};

PM.cineMina = s => new Promise(fin => {
  const W = 640, H = 360, P = 20000; // por encima de la oscuridad, las luces y la niebla del mapa
  const zz = ms => new Promise(r => s.time.delayedCall(ms, r));
  const sfx = (k, v = 0.8) => { try { s.sound.play('sfx_' + k, { volume: v }); } catch (e) {} };
  const capa = s.add.container(0, 0).setScrollFactor(0).setDepth(P);
  const negro = s.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0);
  const fondo = s.add.image(W / 2, H / 2, 'cm_mina1').setScale(2);
  const cri = s.add.sprite(322, 280, 'cm_sale', 0).setOrigin(0.5, 1).setScale(2).setVisible(false);
  const velo = s.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0); // fundidos
  const luz = s.add.rectangle(0, 0, W, H, 0xffffff, 0).setOrigin(0);  // destellos
  capa.add([negro, fondo, cri, velo, luz]);
  const tw = cfg => new Promise(r => s.tweens.add({ ...cfg, onComplete: r }));
  const plano = (k, esc = 2) => { fondo.setTexture('cm_' + k).setScale(esc).setPosition(W / 2, H / 2); s.tweens.killTweensOf(fondo); };
  const destello = (c = 0xffffff, a = 1, ms = 260) => { luz.setFillStyle(c, a); s.tweens.add({ targets: luz, fillAlpha: 0, duration: ms }); };
  const temblor = (ms, f) => s.cameras.main.shake(ms, f);

  (async () => {
    // 1. La boca de la mina. Silencio, latidos, las tablas crujen.
    s.tweens.add({ targets: fondo, scale: 2.18, duration: 4200, ease: 'Sine.easeIn' });
    await tw({ targets: velo, fillAlpha: 0, duration: 900 });
    PM.audio.latido(); await zz(900);
    PM.audio.latido(); await zz(700);
    PM.audio.puerta(); temblor(250, 0.003); await zz(600);
    PM.audio.latido(); PM.audio.puerta(); temblor(300, 0.005); await zz(900);
    // 2. La mano aferrada a la tabla.
    plano('mano', 2.1); sfx('sollozo', 0.7); temblor(200, 0.004);
    s.tweens.add({ targets: fondo, scale: 2.3, duration: 1700, ease: 'Sine.easeOut' });
    await zz(1000); PM.audio.puerta(); temblor(350, 0.01); await zz(700);
    // 3. Las tablas revientan.
    plano('mina2', 2.18); destello(); PM.audio.susto(); temblor(700, 0.02);
    s.tweens.add({ targets: fondo, scale: 2, duration: 600, ease: 'Quad.easeOut' });
    await zz(900);
    // 4. Sale arrastrándose hacia la cámara.
    cri.setVisible(true).setFrame(0).setPosition(322, 282).setScale(2);
    sfx('quejido', 0.8);
    for (let k = 0; k < 8; k++) {
      cri.setFrame(k);
      if (k === 4) PM.audio.latido();
      const t = k / 7;
      cri.setPosition(322, 282 + t * 52).setScale(2 + t * 0.45);
      await zz(k < 4 ? 330 : 420);
    }
    await zz(250);
    // 5. El rostro: el grito.
    cri.setVisible(false);
    plano('rostro', 2); destello(0xffffff, 1, 200); sfx('alarido', 1); temblor(1300, 0.02);
    s.tweens.add({ targets: fondo, scale: 2.45, duration: 1400, ease: 'Quad.easeIn' });
    for (let k = 0; k < 3; k++) { await zz(320); destello(0x8a0a0a, 0.45, 220); }
    await zz(450);
    destello(0xffffff, 1, 400);
    capa.destroy();
    fin();
  })();
});
