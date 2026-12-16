// La pelea contra Kevin, en la cisterna. Tiene su propio guion (no usa PM.batalla):
//  1. Tres fases: en el agua (se hunde y sale por donde no lo esperas) · fuera del agua (más rápido) · desesperado (pocos golpes, muy fuertes).
//  2. Partes del cuerpo: el brazo largo (agarra) y la boca (grita) se pueden destruir; el cuerpo es su vida.
//  3. El agarre te mete bajo el agua: barra de aire y forcejeo.
//  4. Kevin habla entre turnos (frases que no se repiten).
//  5. Con poca cordura la pantalla miente: barra falsa, comandos que cambian de nombre, Gabriel al fondo.
//  6. La linterna: prendida le atinas mejor pero lo atrae; apagada fallas más pero a veces te pierde.
//  7. Sonido: sin música en el agua, entra la música al salir, en la fase final solo un latido.
//  8. Si la pelea se alarga, el olor a sangre trae ratas.
//  9. La flauta de Gabriel lo calma; si lo calmas del todo, Kevin se va vivo (otro final).
{
const PM = window.PM;
const azar = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
const POS = [{ n: 'a la izquierda', x: 190 }, { n: 'en medio', x: 320 }, { n: 'a la derecha', x: 450 }];
const PUNTERIA = { piedra: 0.75, desarmador: 0.88 };

const DICE = {
  1: ['—¿Mamá?... ¿Ya vinieron por mí?', '—Hace frío aquí abajo. Mucho frío.', '—Subí a la loma... nomás pa\' agarrar señal...',
    '—Oí que gritaban mi nombre. Toda la tarde. No pude contestar.', '—Hay alguien más aquí abajo. Muchos. Chiquitos.', '—Ya no me duele. Eso es lo que me da miedo.'],
  2: ['—¡NO ME VEAS ASÍ!', '—Tú eres el hijo de la doctora. Ellos te conocen. Me lo dicen.', '—Me dijeron que si te traía... me dejaban ir.',
    '—Mis piernas. ¿Dónde están mis piernas?', '—Quiero ir a mi casa. Quiero ir a mi casa. Quiero ir a mi—', '—Huele a tu sangre, Mateo. Huele rico. Perdón. Perdón.'],
  3: ['—Ya no quiero jugar. —Lo dice con voz de niño chiquito.', '—¿Me vas a acusar con mi mamá?', '—La doctora dijo que no iba a doler.',
    '—La canción... tócala otra vez. La de los niños de abajo.', '—Tengo sueño, Mateo.', '—Dile a mi mamá que sí agarré señal. Que le mandé un mensaje.'],
};
const OYE = {
  1: ['Lo oyes por dentro: "...no hay señal... arriba de la loma sí agarra..."', 'Lo oyes por dentro: "...una canción... cinco notas... cuando suena, los de abajo se callan..."'],
  2: ['Lo oyes por dentro: "...me duele todo... la canción, Mateo, la de la flauta..."', 'Lo oyes por dentro: "...ellos no quieren que te vea la cara..."'],
  3: ['Lo oyes por dentro: "...ya no los oigo... tócala... para que ya no los oiga..."', 'Lo oyes por dentro: nada. Solo cansancio.'],
};
const CALMA = [
  'Kevin se queda quieto. Ladea la cabeza, como un perro que oye su nombre.',
  'Kevin se sienta en el agua. Se mece, despacio.',
  'Kevin tararea la canción. Mal. Como la tocaba Gabriel.',
];

PM.batallaKevin = (clave, op = {}) => async api => {
  const h = api.heroe, msg = t => api.msg(t);
  const K = { pv: 50, max: 50, fase: 1, brazo: 10, brazoMax: 10, boca: 8, bocaMax: 8, hundido: null, cargado: null, calma: 0, seguidas: 0, traicion: false };
  const ratas = [];
  let escudo = false, escuchando = false, aturdido = false, estampitaUsada = false, turno = 0, oidas = 0, ratasTraidas = 0;
  const dijo = { 1: 0, 2: 0, 3: 0 };
  const san = () => PM.san();
  const tieneLuz = () => PM.tiene('linterna');
  const luz = () => tieneLuz() && !PM.flag('linterna_apagada');
  const arma = () => PM.tiene('desarmador') ? 'desarmador' : 'piedra';
  const ratasVivas = () => ratas.filter(r => r.vivo);
  const terminar = r => { api.latidos(0); PM.ui.combate.aire(null); api.bajoAgua(false); PM.estado.pv = Math.max(1, h.pv); api.fin(r); };

  // ---- barras (con poca cordura, la de Kevin miente) ----
  const barra = () => {
    const miente = san() < 50 && Math.random() < 0.6;
    const pv = miente ? Math.round(K.max * (0.35 + Math.random() * 0.65)) : K.pv;
    const filas = [{ n: san() < 35 ? 'K e v i n' : 'Kevin', pv: Math.max(0, pv), max: K.max, vivo: true },
      { n: 'Brazo largo', pv: Math.max(0, K.brazo), max: K.brazoMax, vivo: K.brazo > 0 },
      { n: 'Boca', pv: Math.max(0, K.boca), max: K.bocaMax, vivo: K.boca > 0 }];
    for (const r of ratas) filas.push({ n: r.n, pv: Math.max(0, r.pv), max: r.max, vivo: r.vivo });
    PM.ui.combate.enemigos(filas);
  };
  const vidaHeroe = () => PM.ui.combate.estado(h.n, h.pv, h.max);
  const pulso = () => api.latidos(h.pv <= h.max * 0.2 ? 430 : h.pv <= h.max * 0.35 ? 700 : K.fase === 3 ? 1000 : 0);
  const spriteK = () => { const b = K.fase === 1 ? 'kevin_combate' : 'kevin_arrastra'; api.sprite(b, K.fase === 1 ? 1 : 1.3); if (K.brazo <= 0) api.sprite(b + '_manco'); };
  const frameK = () => api.enemigoFrame(K.pv <= K.max * 0.3 ? 2 : 0);

  // ---- los ataques de Kevin según la fase y lo que le queda ----
  const ataques = () => {
    const L = [];
    if (K.fase === 3) {
      L.push({ id: 'mordida', anim: 'agarre', dano: [10, 14], peso: 2, fuerte: true, carga: 'Kevin se arrastra hacia Mateo con los dientes de fuera. Junta todo lo que le queda. Va a morder.', txt: 'Le clava los dientes en el hombro y no lo suelta.' });
      L.push({ id: 'zarpazo', anim: 'zarpazo', dano: [3, 5], peso: 0.6, txt: 'Le tira un manotazo débil, desesperado.' });
      return L;
    }
    const f2 = K.fase === 2;
    L.push({ id: 'zarpazo', anim: 'zarpazo', dano: f2 ? [4, 6] : [3, 6], peso: 2, sangra: 0.3, txt: f2 ? 'Se arrastra rapidísimo y le abre la pierna con las uñas.' : K.brazo > 0 ? 'Le tira un manotazo con el brazo largo. Las uñas le abren el brazo.' : 'Le tira un manotazo con la mano que le queda. Las uñas le abren el brazo.' });
    if (K.boca > 0) L.push({ id: 'alarido', anim: 'alarido', dano: [2, 3], peso: 1, san: 6, txt: 'Grita. No es un grito de monstruo: es el de un muchacho que tiene mucho miedo.' });
    if (K.brazo > 0) L.push({ id: 'agarre', anim: 'agarre', dano: [6, 8], peso: luz() ? 1.6 : 0.8, fuerte: true,
      carga: f2 ? 'Kevin estira el brazo largo por el piso, hacia los pies de Mateo. Va a jalarlo al agua.' : (luz() ? 'Kevin se hunde hasta los hombros. Mira la luz de la linterna, fijo. Va a lanzarse.' : 'Kevin se hunde hasta los hombros. Va a lanzarse.'),
      txt: f2 ? 'Lo agarra del tobillo y lo arrastra de regreso al agua.' : 'Lo agarra de la chamarra y lo hunde en el agua.' });
    return L;
  };
  const elige = arr => { const tot = arr.reduce((x, a) => x + (a.peso ?? 1), 0); let r = Math.random() * tot; for (const a of arr) { r -= a.peso ?? 1; if (r <= 0) return a; } return arr[0]; };

  // ---- bajo el agua: aire y forcejeo ----
  const ahogo = async () => {
    let aire = 3;
    api.bajoAgua(true); PM.ui.combate.aire(aire, 3);
    await msg('Todo se vuelve agua negra. No hay aire. Kevin lo tiene del cuello.');
    for (;;) {
      if (K.brazo <= 0) { await msg('Sin el brazo largo, Kevin ya no lo puede sostener.'); break; }
      const ops = ['Forcejear'];
      if (PM.tiene('desarmador')) ops.push('Clavarle el desarmador en el brazo');
      ops.push('Quedarse quieto');
      const k = await api.elegir(ops), q = ops[k];
      let libre = false;
      if (q === 'Forcejear') {
        libre = await PM.ui.combate.forcejeo(K.fase === 2 ? 11 : 9, 2600);
        if (!libre) await msg('Mateo patalea, pero no alcanza a soltarse.');
      } else if (q.startsWith('Clavarle')) {
        if (Math.random() < 0.6) { libre = true; K.brazo -= 4; barra(); api.sangre(-60, -70); await msg('Le clava el desarmador en el brazo. Kevin lo suelta.'); if (K.brazo <= 0) await cortarBrazo(); }
        else await msg('El desarmador resbala en la piel mojada.');
      } else {
        if (Math.random() < 0.2 + K.calma * 0.25) { libre = true; await msg('Mateo deja de pelear. Kevin lo suelta, como si se acordara de algo.'); }
        else await msg('Mateo deja de pelear. Kevin aprieta más.');
      }
      if (libre) break;
      aire--; PM.ui.combate.aire(aire, 3);
      const d = aire > 0 ? 2 : 4;
      await api.dano(d); vidaHeroe(); pulso();
      if (aire <= 0) await msg('Traga agua. Le arde el pecho.');
      if (h.pv <= 0) { await msg('Mateo deja de patalear. El agua se queda quieta.'); return true; }
    }
    api.bajoAgua(false); PM.ui.combate.aire(null);
    await msg('Mateo sale del agua tosiendo.');
    return false;
  };

  const cortarBrazo = async () => {
    K.brazo = 0; K.cargado = K.cargado && K.cargado.id === 'agarre' ? null : K.cargado; barra();
    api.sangre(-70, -90); spriteK(); api.sonido('alarido', 0.7);
    await msg('El brazo largo se desprende y cae al agua. Sigue moviendo los dedos.');
    await msg('Kevin se mira el muñón. Luego mira a Mateo.');
  };
  const romperBoca = async () => {
    K.boca = 0; barra(); api.sangre(0, -150);
    await msg('Le revienta la mandíbula. Le cuelga de un lado. Ya no puede gritar: ahora solo le sale aire.');
  };

  // ---- un ataque de Kevin; true si Mateo cayó ----
  const ataqueKevin = async (defensa, extra = 0) => {
    let a;
    if (K.cargado) { a = K.cargado; K.cargado = null; }
    else {
      a = elige(ataques());
      if (a.carga) { K.cargado = a; api.objetivo(0); await msg(a.carga); return false; }
    }
    if (a.id === 'agarre' && K.brazo <= 0) a = ataques()[0];
    api.objetivo(0);
    await api.ataque(a.anim); frameK();
    if (escudo) { escudo = false; await msg(a.txt); await msg('Pero el golpe no llega. Algo lo desvía.'); return false; }
    const punteria = (luz() ? 0.85 : 0.6) + (K.fase === 2 ? 0.05 : 0);
    if (Math.random() > punteria) { await msg(a.txt.replace(/\.$/, '') + '... pero Mateo se agacha a tiempo.'); return false; }
    let d = azar(a.dano) + extra + (K.traicion ? 2 : 0);
    if (a.id === 'mordida' && K.boca <= 0) d = Math.ceil(d / 2);
    if (defensa) d = Math.ceil(d * (a.fuerte ? 0.25 : 0.5));
    d = PM.recibido(d);
    await api.dano(d); vidaHeroe(); pulso();
    await msg(a.txt + (defensa ? (a.fuerte ? ' Mateo lo vio venir y casi no le hace nada.' : ' Mateo aguanta.') : ''));
    if (a.san) PM.estado.san = Math.max(0, san() - a.san);
    if (a.sangra && Math.random() < a.sangra * PM.stats().sangrado && !PM.flag('sangrado')) { PM.estado.flags.sangrado = true; await msg('La herida no deja de sangrar.'); }
    if (h.pv <= 0) { await msg('Mateo cae. Todo se pone negro.'); return true; }
    if (a.id === 'agarre' && !defensa) return ahogo();
    return false;
  };

  const ataqueRata = async (r, defensa) => {
    const a = elige(r.d.ataques);
    api.objetivo(r.i); await api.ataque('zarpazo'); api.objetivo(0);
    if (Math.random() > (r.d.punteria ?? 0.8)) { await msg(`${r.n} brinca y no lo alcanza.`); return false; }
    let d = azar(a.dano); if (defensa) d = Math.ceil(d / 2);
    d = PM.recibido(d);
    await api.dano(d); vidaHeroe(); pulso();
    await msg(a.txt.replace('{n}', r.n));
    return h.pv <= 0 ? (await msg('Mateo cae. Todo se pone negro.'), true) : false;
  };

  // ---- cambio de fase ----
  const revisarFase = async () => {
    if (K.fase === 1 && K.pv <= K.max * 0.6) {
      K.fase = 2; K.cargado = null; K.seguidas = 0; K.pv = Math.max(K.pv, Math.ceil(K.max * 0.25) + 3); barra();
      if (K.hundido != null) { await api.emerger(POS[K.hundido].x); K.hundido = null; }
      await msg('Kevin se agarra del borde de concreto y se arrastra fuera del agua.');
      await api.emerger(320); spriteK(); api.sonido('grito_ataque', 0.8);
      await msg('Las piernas ya no le sirven: las arrastra, como trapos. Pero se mueve rápido. Muy rápido.');
      PM.musica('02_combate_criatura', 0.6);
      pulso();
    } else if (K.fase === 2 && K.pv <= K.max * 0.25) {
      K.fase = 3; K.cargado = null; K.seguidas = 0; K.pv = Math.max(K.pv, 5); barra();
      PM.musica(null, 0, true);
      await msg('Kevin se cae de lado. Ya no se puede levantar.');
      await msg('Respira rápido, como un perro. Se arrastra hacia Mateo con lo que le queda.');
      pulso();
    }
  };

  // ---- el turno de los enemigos; true si Mateo cayó ----
  const turnoEnemigos = async (defensa = false, calmado = false) => {
    turno++;
    if (aturdido) { aturdido = false; await msg('Kevin se encoge, aturdido. Se tapa los ojos.'); }
    else if (calmado) { /* la flauta: Kevin no ataca este turno */ }
    else if (!luz() && K.fase < 3 && !K.cargado && Math.random() < 0.3) {
      await msg('En la oscuridad, Kevin pierde a Mateo. Olfatea el aire, a ciegas.');
    } else if (K.fase === 1 && !K.cargado && turno > 1 && Math.random() < 0.35) {
      await api.sumergir();
      K.hundido = Math.floor(Math.random() * 3);
      await msg('Kevin se hunde en el agua negra. El agua se queda quieta.');
      await msg(turno < 4 ? '¿Por dónde va a salir?' : 'No se ve nada.');
    } else if (K.fase === 3 && !K.cargado && turno % 2 === 0) {
      await msg('Kevin junta fuerzas. Tiembla entero.');
    } else {
      const veces = K.fase === 2 && !K.cargado && Math.random() < 0.25 ? 2 : 1;
      if (veces === 2) await msg('Kevin no se detiene.');
      for (let k = 0; k < veces; k++) if (await ataqueKevin(defensa)) return true;
    }
    for (const r of ratasVivas()) if (await ataqueRata(r, defensa)) return true;
    // 8. el olor a sangre
    if ((turno === 7 || turno === 11) && ratasTraidas < 2) {
      ratasTraidas++;
      const x = ratasTraidas === 1 ? 92 : 548;
      const i = await api.agregar({ sprite: 'rata_combate', x, y: 268, escala: 0.8, flip: x > 320 });
      const d = PM.ENEMIGOS.rata;
      ratas.push({ i, n: ratasTraidas === 1 ? 'Rata del tubo' : 'Otra rata', pv: d.pv, max: d.pv, d, vivo: true });
      barra();
      await msg(ratasTraidas === 1 ? 'Huele a sangre. De un tubo de la pared sale una rata. Luego, el ruido de más.' : 'Otra rata. Vienen siguiendo el olor.');
    }
    // 4. Kevin habla (no siempre; nunca repite)
    if (K.fase >= 2 && K.hundido == null && !K.vioEscapulario && PM.puesto && PM.puesto('escapulario')) {
      K.vioEscapulario = true;
      await msg('Kevin se queda viendo el cuello de Mateo. —Eso es de Gabriel. ¿Por qué lo traes tú? Él lo anda buscando.');
      return false;
    }
    const lineas = DICE[K.fase];
    if (K.hundido == null && dijo[K.fase] < lineas.length && Math.random() < 0.75) {
      const t = lineas[dijo[K.fase]++];
      await msg(K.boca <= 0 ? 'No le sale la voz, pero Mateo lo oye igual: ' + t.replace(/^—/, '"') + (t.startsWith('—') ? '"' : '') : t);
    }
    // 5. alucinaciones
    if (san() < 35 && Math.random() < 0.3) {
      await api.fantasma('gabriel', Math.random() < 0.5 ? 120 : 520);
      await msg('Junto al túnel hay un niño parado. Luego no hay nadie.');
    }
    return false;
  };

  // ---- comienzo ----
  barra(); vidaHeroe();
  api.oscuridad(luz() ? 0 : 0.55);
  await msg('Kevin se levanta del agua. Tiene el pecho abierto: las costillas le salen como dedos. Le cuelgan bultos blancos de los hombros.');
  await msg('Mateo se fija: el brazo largo es con el que agarra. La boca es la que grita.');

  let regenTurno = -1;
  for (;;) {
    const rg = PM.stats().regen;
    if (rg && regenTurno !== turno && h.pv < h.max) { regenTurno = turno; h.pv = Math.min(h.max, h.pv + rg); vidaHeroe(); pulso(); }
    // ---- Kevin bajo el agua: adivinar (o escuchar) por dónde sale ----
    if (K.hundido != null) {
      if (luz()) {
        const xs = [POS[K.hundido].x];
        if (san() < 50) xs.push(POS[(K.hundido + 1 + Math.floor(Math.random() * 2)) % 3].x);
        api.burbujas(xs);
        await msg(xs.length > 1 ? 'Burbujas. En dos lugares. ¿O no?' : 'Con la linterna se ven burbujas en el agua.');
      } else await msg('Está demasiado oscuro para ver el agua.');
      const ops = POS.map(p => `Golpear el agua ${p.n}`);
      ops.push('Escuchar dónde está', 'Defenderse');
      if (PM.tiene('flauta')) ops.push('Tocar la flauta de Gabriel');
      const k = await api.elegir(ops);
      if (k === 3) {
        PM.estado.san = Math.max(0, san() - 8);
        PM.ui.destello('rgba(150,180,255,.3)', 600);
        await msg(`Mateo cierra los ojos. Lo oye respirar bajo el agua: está ${POS[K.hundido].n}.`);
        continue;
      }
      const pos = K.hundido; K.hundido = null;
      if (k < 3) {
        if (k === pos) {
          await api.emerger(POS[pos].x);
          const d = (azar(arma() === 'desarmador' ? [5, 8] : [3, 6]) + PM.stats().atq) * 2;
          await api.golpeEnemigo(); K.pv -= d; barra(); frameK();
          await msg('¡Kevin sale justo donde Mateo golpea! Le da de lleno en la cara.');
          aturdido = true;
          if (K.calma) { K.calma = 0; K.traicion = true; }
        } else {
          await api.emerger(POS[pos].x);
          await msg(`Mateo golpea el agua. Nada. Kevin sale ${POS[pos].n}, a un lado de él.`);
          if (await ataqueKevin(false, 1)) return terminar('perdido');
          await revisarFase();
          if (K.pv <= 0) break;
          continue;
        }
      } else if (k === 4) {
        await api.emerger(POS[pos].x);
        await msg(`Kevin sale ${POS[pos].n}. Mateo ya estaba cubierto.`);
        if (await ataqueKevin(true)) return terminar('perdido');
        continue;
      } else {
        await api.emerger(POS[pos].x);
        const r = await flauta();
        if (r) return terminar('calmado');
        if (await turnoEnemigos(false, true)) return terminar('perdido');
        continue;
      }
      await revisarFase();
      if (K.pv <= 0) break;
      if (await turnoEnemigos(false)) return terminar('perdido');
      continue;
    }

    // ---- el menú normal (5. con poca cordura las palabras cambian) ----
    const loco = san() < 45;
    const cmds = [
      ['atacar', loco ? 'Lastimar a Kevin' : 'Atacar'],
      ['defender', loco ? 'Esconderse' : 'Defenderse'],
      ['objeto', 'Objeto'],
      ['escuchar', loco ? 'Escucharlo llorar' : san() < 60 ? 'Escuchar (se oye más claro)' : 'Escuchar'],
    ];
    if (PM.tiene('flauta')) cmds.push(['flauta', 'Tocar la flauta de Gabriel']);
    if (tieneLuz()) cmds.push(['luz', luz() ? 'Apagar la linterna' : 'Prender la linterna']);
    if (san() < 30) cmds.splice(Math.floor(Math.random() * cmds.length), 0, ['gabriel', 'Irte con Gabriel']);
    const q = cmds[await api.elegir(cmds.map(c => c[1]))][0];
    let defensa = false, calmado = false;

    if (q === 'luz') {
      PM.estado.flags.linterna_apagada = luz();
      api.oscuridad(luz() ? 0 : 0.55);
      await msg(luz() ? 'Mateo prende la linterna. Kevin voltea hacia la luz.' : 'Mateo apaga la linterna. Solo se oye el agua.');
      continue; // no gasta el turno
    }
    if (q === 'gabriel') {
      await api.fantasma('gabriel', 320, 900);
      await msg('Mateo da un paso hacia el túnel. Gabriel ya no está. Kevin sí.');
      PM.estado.san = Math.max(0, san() - 3);
    } else if (q === 'atacar') {
      const blancos = [['cuerpo', 'Kevin (el cuerpo)']];
      if (K.brazo > 0) blancos.push(['brazo', 'El brazo largo']);
      if (K.boca > 0) blancos.push(['boca', 'La boca']);
      for (const r of ratasVivas()) blancos.push([r, `${r.n}  (${Math.max(0, r.pv)}/${r.max})`]);
      const kb = await api.elegir([...blancos.map(b => b[1]), 'Volver']);
      if (kb >= blancos.length) continue;
      const b = blancos[kb][0], w = arma();
      const esRata = typeof b === 'object';
      api.objetivo(esRata ? b.i : 0);
      if (!esRata && K.calma) { K.calma = 0; K.traicion = true; await msg('Kevin estaba escuchando la canción. Ahora ya no.'); }
      await msg((w === 'desarmador' ? 'Mateo le tira con el desarmador' : 'Mateo le avienta una piedra') + (esRata ? ` a ${b.n.toLowerCase()}.` : b === 'brazo' ? ' al brazo.' : b === 'boca' ? ' a la cara.' : '.'));
      let p = PUNTERIA[w] * (luz() ? 1 : 0.7);
      if (b === 'brazo') p *= 0.85; if (b === 'boca') p *= 0.7;
      if (!escuchando && Math.random() > p) await msg(luz() ? 'Falla. El golpe se va al agua.' : 'Falla. En la oscuridad no se ve dónde está.');
      else {
        let d = azar(w === 'desarmador' ? [5, 8] : [3, 6]) + PM.stats().atq;
        if (escuchando) { d *= 2; escuchando = false; }
        await api.golpeEnemigo();
        if (esRata) {
          b.pv -= d; barra();
          if (b.pv <= 0) { b.vivo = false; barra(); await api.quitar(b.i); await msg(`${b.n} deja de moverse.`); }
        } else if (b === 'brazo') {
          K.brazo -= d; K.pv -= Math.ceil(d / 3); barra();
          if (K.brazo <= 0) await cortarBrazo(); else await msg('El brazo se le dobla donde no hay codo. Kevin chilla.');
        } else if (b === 'boca') {
          K.boca -= d; K.pv -= Math.ceil(d / 3); barra();
          if (K.boca <= 0) await romperBoca(); else await msg('Le revienta un diente. Escupe sangre negra.');
        } else {
          K.pv -= d; barra(); frameK();
          await msg(K.pv > K.max * 0.6 ? 'Kevin se dobla. No te quita el ojo de encima.' : K.pv > K.max * 0.25 ? 'Se tapa la cara con un brazo. Tiembla.' : 'Apenas se mueve. Llora.');
        }
        api.objetivo(0);
      }
    } else if (q === 'defender') {
      defensa = true;
      await msg(K.cargado ? 'Mateo se cubre con todo lo que tiene.' : 'Mateo se cubre con los brazos y espera.');
    } else if (q === 'objeto') {
      const ops = [];
      for (const k of PM.CURATIVOS) if (PM.cant(k) > 0) ops.push([k, PM.OBJETOS[k].n]);
      if (PM.tiene('estampita') && !estampitaUsada) ops.push(['estampita', 'Estampita de San Miguel']);
      if (PM.tiene('veladora')) ops.push(['veladora', 'Veladora de San Miguel']);
      if (!ops.length) { await msg('No traes nada que sirva aquí.'); continue; }
      const k = await api.elegir([...ops.map(o => o[1]), 'Volver']);
      if (k >= ops.length) continue;
      const o = ops[k][0];
      if (o === 'estampita') { estampitaUsada = true; escudo = true; await msg('Mateo aprieta la estampita. "Defiéndenos en la batalla." No sabe por qué, pero se siente más fuerte.'); }
      else if (o === 'veladora') {
        PM.estado.items = PM.estado.items.filter(x => x !== 'veladora');
        aturdido = true; K.cargado = null; K.pv -= 3;
        for (const r of ratasVivas()) { r.pv -= 3; if (r.pv <= 0) { r.vivo = false; await api.quitar(r.i); } }
        barra(); PM.ui.destello('rgba(255,190,90,.35)', 700);
        await msg('Mateo enciende la veladora de San Miguel. La llama crece más de lo que debería.');
      } else { PM.estado.pv = h.pv; const t = PM.usarCurativo(o); h.pv = PM.vida(); vidaHeroe(); pulso(); await msg(t); }
    } else if (q === 'escuchar') {
      PM.estado.san = Math.max(0, san() - 10);
      PM.ui.destello('rgba(150,180,255,.3)', 700);
      const l = OYE[K.fase]; await msg(l[Math.min(oidas % 2, l.length - 1)]); oidas++;
      escuchando = true;
      if (K.cargado) await msg('Y sabes lo que va a hacer: se está preparando. Mejor cúbrete.');
      await msg('El próximo golpe no va a fallar y le hará el doble.');
    } else if (q === 'flauta') {
      const r = await flauta();
      if (r) return terminar('calmado');
      calmado = r === false;
    }
    if (q !== 'flauta') K.seguidas = 0;

    await revisarFase();
    if (K.pv <= 0) break;
    if (await turnoEnemigos(defensa, calmado)) return terminar('perdido');
  }

  // ---- Kevin cae (lo mataste) ----
  K.pv = 0; barra();
  for (const r of ratasVivas()) { r.vivo = false; api.quitar(r.i); }
  api.latidos(0);
  await msg('Kevin cae de espaldas en el agua.');
  api.enemigoFrame(2); await api.enemigoCae();
  await msg('Ya no se mueve.');
  return terminar('ganado');

  // ---- 9. la flauta: true = Kevin se calmó del todo; false = no ataca este turno; null = no funcionó ----
  async function flauta() {
    api.sonido('flauta', 0.9);
    await msg('Mateo se lleva la flauta de Gabriel a la boca. Cinco notas. Le salen mal, como a Gabriel.');
    K.seguidas++;
    if (K.traicion && K.calma === 0 && Math.random() < 0.5) { await msg('Kevin se tapa los oídos. Ya no te cree.'); return null; }
    if (K.seguidas > 2 && K.fase < 3) { await msg('Kevin ya no la oye. Se la sabe. La canción ya no lo detiene.'); return null; }
    K.cargado = null;
    if (K.fase === 1) {
      // mientras todavía puede pelear, la canción solo lo detiene un momento
      await msg('Kevin se queda quieto un momento, escuchando. Pero todavía tiene la fuerza del miedo: sacude la cabeza como para quitársela.');
      return false;
    }
    if (K.fase === 2 && Math.random() < 0.35) { await msg((K.brazo > 0 ? 'Kevin sacude la cabeza, se tapa los oídos... y se lanza igual.' : 'Kevin sacude la cabeza, se tapa un oído con la mano que le queda... y se lanza igual.')); return null; }
    K.calma += K.fase === 3 ? 2 : 1;
    if (K.calma >= 5) {
      for (const r of ratasVivas()) { r.vivo = false; api.quitar(r.i); }
      api.latidos(0); barra();
      await msg('Kevin deja de temblar. Se acurruca en el agua, como un niño chiquito.');
      await msg('Cierra los ojos. Por un segundo, entre el pelo mojado, la cara es la del volante.');
      await msg('Las ratas se van por los tubos, sin ruido.');
      return true;
    }
    await msg(CALMA[Math.min(K.calma, 3) - 1] + (K.calma >= 3 ? ' Ya casi.' : ''));
    return false;
  }
};
// Kevin usa este guion, y empieza sin música: solo el agua.
PM.ENEMIGOS.kevin.guion = PM.batallaKevin;
PM.ENEMIGOS.kevin.musica = null;
}
