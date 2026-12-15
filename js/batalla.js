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
      { anim: 'agarre', dano: [7, 10], peso: 0.6, fuerte: true, carga: 'El perro se agacha y enseña los dientes. Va a saltar.', txt: 'Se le echa encima y lo tira al suelo.' },
    ],
    escuchar: [
      'Por un momento lo oyes por dentro: tiene hambre. Le duele la espalda. Quiere volver a su casa.',
      'Alguien lo llamaba "Canelo". Una niña. Le daba tortillas.',
      'Lo oyes otra vez. Sabes exactamente dónde le duele.',
    ],
    estados: ['Sigue gruñendo.', 'Cojea. Ya no gruñe tan fuerte.', 'Apenas se sostiene. Gime.'],
    aturdido: 'El perro no se acerca a la luz. Gime y se tapa los ojos con una pata.',
    derrota: ['El perro se echa en el lodo. Respira rápido.', 'Por un momento parece solo un perro.'],
    punteria: 0.85, huir: 0.5, muerte: 'El perro no lo soltó.',
  },
  // domingo, en el monte de día, junto a la reja de la mina: más grande y más enfermo que el perro del sábado
  coyote: {
    n: 'Coyote del monte', pv: 30, sprite: 'perro_combate', escala: 0.95, tinte: 0xc8c0b4, grito: 'alarido',
    entrada: 'De la boca de la mina sale un coyote. Tiene el lomo reventado de hongos blancos, y algunos le llegan a la cara. Camina de lado, como si no supiera dónde tiene las patas.',
    ataques: [
      { anim: 'zarpazo', dano: [5, 8], txt: 'Le tira una mordida a la pierna.' },
      { anim: 'alarido', dano: [2, 4], san: 6, txt: 'Abre el hocico y no sale un aullido: sale un llanto. De niño.' },
      { anim: 'agarre', dano: [8, 11], peso: 0.6, fuerte: true, carga: 'El coyote se pega al suelo. Le tiembla el lomo. Va a lanzarse.', txt: 'Se le echa encima. Huele a tierra mojada.' },
    ],
    escuchar: [
      'Lo oyes por dentro: no tiene hambre. Tiene frío. Quiere bajar, bajar más, adonde está caliente.',
      'Adentro de él hay algo que no es él. Te está viendo a ti, no al coyote.',
      'Sabes dónde le duele. También sabes que ya no le duele a él.',
    ],
    estados: ['No te quita los ojos de encima.', 'Cojea. Los hongos del lomo sangran blanco.', 'Apenas se sostiene. Llora.'],
    aturdido: 'El coyote se encoge ante la luz y se tapa los ojos con el lomo.',
    derrota: ['El coyote se echa junto a la reja.', 'Los hongos del lomo se cierran, como si se durmieran.'],
    punteria: 0.85, primero: 0.2, huir: 0.4, muerte: 'El coyote se lo llevó a rastras hacia la mina.',
  },
};

// ---------- Reglas del combate (diciembre 2026: más peligro, menos "imposible de perder") ----------
// Inspirado en los RPG de terror: los recursos se gastan y no vuelven solos (Fear & Hunger, Resident Evil),
// el enemigo avisa antes de su golpe fuerte (hay que leerlo y defenderse), los golpes pueden fallar,
// algunas heridas siguen después de la pelea (sangrado), y perder es perder: pantalla de muerte y reintentar.
// Cada enemigo: pv, ataques [{anim, dano, txt, peso, san, sangra (0-1), carga: 'texto de aviso'}], punteria del
// enemigo (prob. de acertar), esquiva (prob. de que falle Mateo), primero (prob. de emboscada), huir (prob.).
const PUNTERIA = { piedra: 0.75, desarmador: 0.88 };
PM.batalla = (clave, op = {}) => async api => {
  const E = PM.ENEMIGOS[clave], h = api.heroe;
  let epv = E.pv, escudo = false, escuchando = false, aturdido = false, oidas = 0, estampitaUsada = false, cargado = null;
  const arma = () => PM.tiene('desarmador') ? 'desarmador' : 'piedra';
  const terminar = r => { PM.estado.pv = Math.max(1, h.pv); api.fin(r); };
  const barra = () => PM.ui.combate.enemigo(E.n, Math.max(0, epv), E.pv);
  const vidaHeroe = () => PM.ui.combate.estado(h.n, h.pv, h.max);
  const elige = arr => { const pesos = arr.map(a => a.peso ?? 1), tot = pesos.reduce((x, y) => x + y, 0); let r = Math.random() * tot; for (let k = 0; k < arr.length; k++) { r -= pesos[k]; if (r <= 0) return arr[k]; } return arr[0]; };
  // turno del enemigo; devuelve true si Mateo cayó
  const turnoEnemigo = async (defensa = false) => {
    if (aturdido) { aturdido = false; await api.msg(E.aturdido); return false; }
    let a;
    if (cargado) { a = cargado; cargado = null; }
    else {
      a = elige(E.ataques);
      if (a.carga) { cargado = a; await api.msg(a.carga); return false; } // avisa: el siguiente turno es el golpe fuerte
    }
    await api.ataque(a.anim);
    api.enemigoFrame(epv <= E.pv * 0.3 ? 2 : 0);
    if (escudo) { escudo = false; await api.msg(a.txt); await api.msg('Pero el golpe no llega. Algo lo desvía.'); return false; }
    if (Math.random() > (E.punteria ?? 0.9)) { await api.msg(a.txt.replace(/\.$/, '') + '... pero Mateo se agacha a tiempo.'); return false; }
    let d = azar(a.dano); if (defensa) d = Math.ceil(d * (a.fuerte ? 0.25 : 0.5));
    await api.dano(d);
    await api.msg(a.txt + (defensa ? (a.fuerte ? ' Mateo lo vio venir y casi no le hace nada.' : ' Mateo aguanta.') : ''));
    if (a.san) PM.estado.san = Math.max(0, PM.san() - a.san);
    if (a.sangra && Math.random() < a.sangra && !PM.flag('sangrado')) { PM.estado.flags.sangrado = true; await api.msg('La herida no deja de sangrar.'); }
    if (h.pv <= 0) { await api.msg('Mateo cae. Todo se pone negro.'); return true; }
    return false;
  };
  barra();
  await api.msg(E.entrada);
  // emboscada: a veces el enemigo ataca primero
  if (Math.random() < (op.primero ?? E.primero ?? 0)) {
    await api.msg(E.emboscada || '¡Se le echa encima antes de que pueda reaccionar!');
    if (await turnoEnemigo()) return terminar('perdido');
  }
  for (;;) {
    const cmds = ['Atacar', 'Defenderse', 'Objeto', PM.san() < 60 ? 'Escuchar (se oye más claro)' : 'Escuchar'];
    if (op.huir !== false && E.huir) cmds.push('Huir');
    const i = await api.elegir(cmds);
    let defensa = false;
    if (i === 0) {
      const w = arma();
      await api.msg(w === 'desarmador' ? 'Mateo le tira con el desarmador.' : 'Mateo le avienta una piedra.');
      if (!escuchando && Math.random() > PUNTERIA[w] * (1 - (E.esquiva ?? 0))) await api.msg(E.falla || 'Falla. El golpe se va al aire.');
      else {
        let d = azar(w === 'desarmador' ? [5, 8] : [3, 6]);
        if (escuchando) { d *= 2; escuchando = false; }
        await api.golpeEnemigo();
        epv -= d; barra();
        if (epv > 0) await api.msg(E.estados[epv > E.pv * 0.6 ? 0 : epv > E.pv * 0.3 ? 1 : 2]);
        if (epv <= E.pv * 0.3) api.enemigoFrame(2);
      }
    } else if (i === 1) {
      defensa = true;
      await api.msg(cargado ? 'Mateo se cubre con todo lo que tiene.' : 'Mateo se cubre con los brazos y espera.');
    } else if (i === 2) {
      const ops = [];
      for (const k of PM.CURATIVOS) if (PM.cant(k) > 0) ops.push([k, PM.OBJETOS[k].n]);
      if (PM.tiene('estampita') && !estampitaUsada) ops.push(['estampita', 'Estampita de San Miguel']);
      if (PM.tiene('veladora')) ops.push(['veladora', 'Veladora de San Miguel']);
      if (!ops.length) { await api.msg('No traes nada que sirva aquí.'); continue; }
      const k = await api.elegir([...ops.map(o => o[1]), 'Volver']);
      if (k >= ops.length) continue;
      const q = ops[k][0];
      if (q === 'estampita') {
        estampitaUsada = true; escudo = true;
        await api.msg('Mateo aprieta la estampita. "Defiéndenos en la batalla." No sabe por qué, pero se siente más fuerte.');
      } else if (q === 'veladora') {
        PM.estado.items = PM.estado.items.filter(x => x !== 'veladora');
        aturdido = true; epv -= 3; barra(); cargado = null;
        PM.ui.destello('rgba(255,190,90,.35)', 700);
        await api.msg('Mateo enciende la veladora de San Miguel. La llama crece más de lo que debería.');
      } else {
        const t = PM.usarCurativo(q);
        h.pv = PM.vida(); vidaHeroe();
        await api.msg(t);
      }
    } else if (i === 3) {
      PM.estado.san = Math.max(0, PM.san() - 10);
      PM.ui.destello('rgba(150,180,255,.3)', 700);
      await api.msg(E.escuchar[Math.min(oidas, E.escuchar.length - 1)]);
      oidas++; escuchando = true;
      if (cargado) await api.msg('Y sabes lo que va a hacer: se está preparando. Mejor cúbrete.');
      if (oidas === 1) await api.msg('Mateo no sabe cómo, pero ahora sabe dónde golpear. El próximo golpe no va a fallar y le hará el doble.');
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
    if (await turnoEnemigo(defensa)) return terminar('perdido');
  }
};

// Atajo para los mapas. Si Mateo cae, pantalla de muerte: reintentar la pelea (con la vida que traía o llena) o volver al título.
PM.pelear = async (c, clave, op = {}) => {
  const E = PM.ENEMIGOS[clave];
  const antes = JSON.parse(JSON.stringify(PM.estado));
  for (;;) {
    const r = await c.combate({ heroe: { n: 'Mateo', pv: PM.vida(), max: PM.PV_MAX }, minimo: 0, enemigo: E.sprite, escala: E.escala, tinte: E.tinte, fondo: E.fondo, grito: E.grito, guion: PM.batalla(clave, op) });
    if (r !== 'perdido' || op.perderSigue) return r;
    await c.negro(true, 900);
    await c.tarjeta('Mateo no se levantó', E.muerte || '', 2400, false);
    const k = await c.elegir('¿Qué hago?', ['Intentarlo otra vez', 'Intentarlo otra vez con la vida llena (más fácil)', 'Volver a la pantalla de título'], null);
    if (k === 2) { PM.musica(null, 0, true); PM.mostrarTitulo(); return new Promise(() => {}); }
    PM.estado = JSON.parse(JSON.stringify(antes));
    if (k === 1) { PM.estado.pv = PM.PV_MAX; PM.estado.flags.sangrado = false; }
    PM.ui.negro(false, 400);
  }
};
}
