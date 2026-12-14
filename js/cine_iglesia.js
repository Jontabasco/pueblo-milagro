// Cinemática de la iglesia (sábado en la noche, después de la procesión).
// Mateo se asoma por la rendija de la puerta. Ve el rezo, el hoyo en el piso y una foto en el altar que no alcanza
// a distinguir. Se retira creyendo que nadie lo vio. Solo el jugador ve después que todos voltearon a la puerta.
PM.CINE_IGLESIA = ['nave', 'voltean', 'mayordomo', 'foto'];
PM.cargarCineIglesia = esc => { for (const k of PM.CINE_IGLESIA) esc.load.image('ci_' + k, `assets/cine/ci_${k}.png`); };

PM.cineIglesia = async c => {
  const s = c.escena, W = 640, H = 360, L = (q, t) => ({ q, t });
  const zz = ms => new Promise(r => s.time.delayedCall(ms, r));
  const tw = cfg => new Promise(r => s.tweens.add({ ...cfg, onComplete: r }));
  const capa = s.add.container(0, 0).setScrollFactor(0).setDepth(20000);
  const fondo = s.add.image(W / 2, H / 2, 'ci_nave').setScale(2);
  // la rendija de la puerta: dos hojas negras que se abren desde el centro
  const izq = s.add.rectangle(0, 0, W / 2, H, 0x000000, 1).setOrigin(0);
  const der = s.add.rectangle(W / 2, 0, W / 2, H, 0x000000, 1).setOrigin(0);
  const velo = s.add.rectangle(0, 0, W, H, 0x000000, 0).setOrigin(0);
  const luz = s.add.rectangle(0, 0, W, H, 0xffffff, 0).setOrigin(0);
  capa.add([s.add.rectangle(0, 0, W, H, 0x000000, 1).setOrigin(0), fondo, izq, der, velo, luz]);
  const abierta = { a: 0 };
  const ponRendija = a => { const m = (W - a) / 2; izq.setSize(m, H); der.setPosition(W - m, 0).setSize(m, H); };
  const rendija = (ancho, ms) => tw({ targets: abierta, a: ancho, duration: ms, ease: 'Sine.easeInOut', onUpdate: () => ponRendija(abierta.a) });
  // acerca la cámara a un punto de la imagen (en píxeles de 320x180) sin perderlo del centro
  const enfocar = (px, py, esc, ms) => tw({ targets: fondo, scale: esc, x: W / 2 - (px - 160) * esc, y: H / 2 - (py - 90) * esc, duration: ms, ease: 'Sine.easeInOut' });
  const plano = k => { s.tweens.killTweensOf(fondo); fondo.setTexture('ci_' + k).setScale(2).setPosition(W / 2, H / 2); };
  let rezo = null;
  try { rezo = s.sound.add('sfx_rezo', { volume: 0, loop: true }); rezo.play(); s.tweens.add({ targets: rezo, volume: 0.7, duration: 1500 }); } catch (e) {}

  // 1. Se asoma: la rendija se abre a la nave llena de cofrades
  await zz(400);
  await rendija(250, 1400);
  await c.decir('Adentro, la iglesia está llena.', 'Todos hincados, cada uno con una vela. Rezan al mismo tiempo, como si fueran una sola voz.');
  await enfocar(161, 96, 2.7, 2600);
  await c.decir(L('mateo', 'Es el señor del sombrero. El que me saludó en la plaza.'));
  // 2. El hoyo en el piso
  await enfocar(155, 128, 3, 2200);
  await c.decir(L('mateo:miedo', '¿Y ese hoyo en el piso? Tiene una reja abierta.'), 'Del hoyo sube un aire frío. Huele a tierra mojada, como la mina.');
  // 3. La foto del altar: no alcanza a ver quién es
  velo.fillAlpha = 1; await zz(150);
  plano('foto'); s.tweens.add({ targets: fondo, scale: 2.15, duration: 5000, ease: 'Sine.easeOut' });
  await tw({ targets: velo, fillAlpha: 0, duration: 500 });
  await c.decir(L('mateo', 'En el altar hay una foto, con un listón morado. Un niño, creo.'), L('mateo', 'Con tanta vela no se alcanza a ver quién es.'));
  // 4. Dejan de rezar. Mateo se aparta antes de que lo vean
  velo.fillAlpha = 1; await zz(150);
  plano('nave'); fondo.setScale(2.7).setPosition(W / 2 - (161 - 160) * 2.7, H / 2 - (96 - 90) * 2.7);
  await tw({ targets: velo, fillAlpha: 0, duration: 400 });
  await zz(600);
  if (rezo) rezo.stop();
  await zz(900);
  await c.decir(L('mateo:miedo', 'Dejaron de rezar.'));
  PM.audio.latido();
  await rendija(0, 350);
  await zz(500); PM.audio.latido(); await zz(800);
  await c.decir(L('mateo:miedo', '...'), L('mateo', 'No me vieron. Creo que no me vieron.'));
  // 5. Solo el jugador: del otro lado de la puerta, todos voltearon
  await zz(700);
  plano('voltean'); abierta.a = W; ponRendija(W);
  PM.audio.susto();
  enfocar(160, 112, 2.45, 2400);
  await zz(2400);
  plano('mayordomo');
  s.tweens.add({ targets: fondo, scale: 2.25, duration: 2600, ease: 'Sine.easeIn' });
  await zz(2300);
  // la vela del mayordomo se apaga
  luz.setFillStyle(0xffd090, 0.35); s.tweens.add({ targets: luz, fillAlpha: 0, duration: 200 });
  velo.fillAlpha = 1;
  PM.audio.puerta();
  await zz(1500);
  capa.destroy();
};
