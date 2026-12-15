// Combates por turnos de verdad (los que se pueden ganar). Pocos y escritos en la historia:
// cada pelea es un momento. El prólogo usa su propio guion (la pelea que no se puede ganar).
{
const PM = window.PM;
const azar = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
PM.PV_MAX = 30;
PM.vida = () => PM.estado.pv ?? PM.PV_MAX;
PM.san = () => PM.estado.san ?? 100;

PM.ENEMIGOS = {
  perro: {
    n: 'Perro del monte', pv: 24, sprite: 'perro_combate', escala: 0.8, grito: 'grito_ataque',
    entrada: 'Un perro flaco sale de entre los árboles. Tiene la espalda cubierta de bultos blancos, como hongos. Gruñe, pero le tiemblan las patas.',
    ataques: [
      { anim: 'zarpazo', dano: [4, 7], txt: 'Se lanza y le muerde el brazo.' },
      { anim: 'alarido', dano: [2, 4], san: 5, txt: 'Aúlla. No es un aullido de perro. A Mateo le zumban los oídos.' },
      { anim: 'agarre', dano: [5, 8], peso: 0.5, txt: 'Se le echa encima y lo tira al suelo.' },
    ],
    escuchar: [
      'Por un momento lo oyes por dentro: tiene hambre. Le duele la espalda. Quiere volver a su casa.',
      'Alguien lo llamaba "Canelo". Una niña. Le daba tortillas.',
      'Lo oyes otra vez. Sabes exactamente dónde le duele.',
    ],
    estados: ['Sigue gruñendo.', 'Cojea. Ya no gruñe tan fuerte.', 'Apenas se sostiene. Gime.'],
    aturdido: 'El perro no se acerca a la luz. Gime y se tapa los ojos con una pata.',
    derrota: ['El perro se echa en el lodo. Respira rápido.', 'Por un momento parece solo un perro.'],
    huir: 0.5,
  },
  // domingo, en el monte de día, junto a la reja de la mina: más grande y más enfermo que el perro del sábado
  coyote: {
    n: 'Coyote del monte', pv: 30, sprite: 'perro_combate', escala: 0.95, tinte: 0xc8c0b4, grito: 'alarido',
    entrada: 'De la boca de la mina sale un coyote. Tiene el lomo reventado de hongos blancos, y algunos le llegan a la cara. Camina de lado, como si no supiera dónde tiene las patas.',
    ataques: [
      { anim: 'zarpazo', dano: [5, 8], txt: 'Le tira una mordida a la pierna.' },
      { anim: 'alarido', dano: [2, 4], san: 6, txt: 'Abre el hocico y no sale un aullido: sale un llanto. De niño.' },
      { anim: 'agarre', dano: [6, 9], peso: 0.5, txt: 'Se le echa encima. Huele a tierra mojada.' },
    ],
    escuchar: [
      'Lo oyes por dentro: no tiene hambre. Tiene frío. Quiere bajar, bajar más, adonde está caliente.',
      'Adentro de él hay algo que no es él. Te está viendo a ti, no al coyote.',
      'Sabes dónde le duele. También sabes que ya no le duele a él.',
    ],
    estados: ['No te quita los ojos de encima.', 'Cojea. Los hongos del lomo sangran blanco.', 'Apenas se sostiene. Llora.'],
    aturdido: 'El coyote se encoge ante la luz y se tapa los ojos con el lomo.',
    derrota: ['El coyote se echa junto a la reja.', 'Los hongos del lomo se cierran, como si se durmieran.'],
    huir: 0.4,
  },
};

// Devuelve el guion de combate para un enemigo. Termina con api.fin('ganado' | 'perdido' | 'huyo').
PM.batalla = (clave, op = {}) => async api => {
  const E = PM.ENEMIGOS[clave], h = api.heroe, f = PM.flag;
  let epv = E.pv, escudo = false, escuchando = false, aturdido = false, oidas = 0, estampitaUsada = false;
  const golpeConArma = () => PM.tiene('desarmador');
  const terminar = r => { PM.estado.pv = Math.max(r === 'perdido' ? 8 : 1, h.pv); api.fin(r); };
  const barra = () => PM.ui.combate.enemigo(E.n, Math.max(0, epv), E.pv);
  barra();
  await api.msg(E.entrada);
  for (;;) {
    const cmds = ['Atacar', 'Defenderse', 'Objeto', PM.san() < 60 ? 'Escuchar (se oye más claro)' : 'Escuchar'];
    if (op.huir !== false) cmds.push('Huir');
    const i = await api.elegir(cmds);
    let defensa = false;
    if (i === 0) {
      let d = azar([4, 7]) + (golpeConArma() ? 2 : 0);
      if (escuchando) { d *= 2; escuchando = false; }
      await api.msg(golpeConArma() ? 'Mateo le clava el desarmador.' : 'Mateo le pega con una piedra.');
      await api.golpeEnemigo();
      epv -= d; barra();
      if (epv > 0) await api.msg(E.estados[epv > E.pv * 0.6 ? 0 : epv > E.pv * 0.3 ? 1 : 2]);
      if (epv <= E.pv * 0.3) api.enemigoFrame(2);
    } else if (i === 1) {
      defensa = true;
      await api.msg('Mateo se cubre con los brazos y espera.');
    } else if (i === 2) {
      const ops = [];
      if (PM.tiene('estampita') && !estampitaUsada) ops.push(['estampita', 'Estampita de San Miguel']);
      if (PM.tiene('veladora')) ops.push(['veladora', 'Veladora de San Miguel']);
      if (!ops.length) { await api.msg('No traes nada que sirva aquí.'); continue; }
      const k = await api.elegir([...ops.map(o => o[1]), 'Volver']);
      if (k >= ops.length) continue;
      if (ops[k][0] === 'estampita') {
        estampitaUsada = true; escudo = true;
        await api.msg('Mateo aprieta la estampita. "Defiéndenos en la batalla." No sabe por qué, pero se siente más fuerte.');
      } else {
        PM.estado.items = PM.estado.items.filter(x => x !== 'veladora');
        aturdido = true; epv -= 3; barra();
        PM.ui.destello('rgba(255,190,90,.35)', 700);
        await api.msg('Mateo enciende la veladora de San Miguel. La llama crece más de lo que debería.');
      }
    } else if (i === 3) {
      PM.estado.san = Math.max(0, PM.san() - 10);
      PM.ui.destello('rgba(150,180,255,.3)', 700);
      await api.msg(E.escuchar[Math.min(oidas, E.escuchar.length - 1)]);
      oidas++; escuchando = true;
      if (oidas === 1) await api.msg('Mateo no sabe cómo, pero ahora sabe dónde golpear. El próximo golpe le hará más daño.');
    } else {
      if (Math.random() < E.huir) { await api.msg('Mateo corre sin mirar atrás.'); return terminar('huyo'); }
      await api.msg('Le corta el paso.');
    }
    if (epv <= 0) {
      api.enemigoFrame(2);
      for (const t of E.derrota) await api.msg(t);
      await api.enemigoCae();
      return terminar('ganado');
    }
    // turno del enemigo
    if (aturdido) { aturdido = false; await api.msg(E.aturdido); continue; }
    const pesos = E.ataques.map(a => a.peso ?? 1), tot = pesos.reduce((x, y) => x + y, 0);
    let r = Math.random() * tot, a = E.ataques[0];
    for (let k = 0; k < E.ataques.length; k++) { r -= pesos[k]; if (r <= 0) { a = E.ataques[k]; break; } }
    await api.ataque(a.anim);
    api.enemigoFrame(epv <= E.pv * 0.3 ? 2 : 0);
    if (escudo) { escudo = false; await api.msg(a.txt); await api.msg('Pero el golpe no llega. Algo lo desvía.'); continue; }
    let d = azar(a.dano); if (defensa) d = Math.ceil(d / 2);
    await api.dano(d);
    await api.msg(a.txt + (defensa ? ' Mateo aguanta.' : ''));
    if (a.san) PM.estado.san = Math.max(0, PM.san() - a.san);
    if (h.pv <= 0) { await api.msg('Mateo cae. Todo se pone negro.'); return terminar('perdido'); }
  }
};

// Atajo para los mapas: inicia el combate con la vida actual de Mateo
PM.pelear = (c, clave, op = {}) => {
  const E = PM.ENEMIGOS[clave];
  return c.combate({ heroe: { n: 'Mateo', pv: PM.vida(), max: PM.PV_MAX }, minimo: 0, enemigo: E.sprite, escala: E.escala, tinte: E.tinte, fondo: E.fondo, grito: E.grito, guion: PM.batalla(clave, op) });
};
}
