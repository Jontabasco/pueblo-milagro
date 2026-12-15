// Mapas e historia: Prólogo y Capítulo 1.
// Nombres de lugares y personajes provisionales, según el documento de transferencia.
{
const PM = window.PM;
const L = (q, t) => { const [h, c] = q.split(':'); return { q: h, c: c || 'neutral', t }; };
const f = k => PM.flag(k), tiene = k => PM.tiene(k);
const fv = k => PM.estado.flags[k]; // valor guardado (números, objetos), no solo sí/no

PM.objetivo = () => {
  if (!f('prologo_fin')) {
    if (!f('esc_fin')) return ({ 1: 'Encontrar a Gabriel: busca detrás de troncos, rocas y arbustos (acércate y presiona Z).', 2: 'Encontrar a Gabriel otra vez. Ahora contó hasta veinte: se fue más lejos, camino arriba.', 3: 'Encontrar a Gabriel. La última vez.' })[fv('esc_ronda')] || 'Jugar con Gabriel.';
    return 'Seguir a Gabriel.';
  }
  if (!f('reten_ok')) return 'Pasar el filtro sanitario y llegar al pueblo.';
  if (!tiene('llave')) {
    if (f('anciana_espera')) return PM.estado.pistas.includes('lupe') ? 'Volver con la vecina de la casa azul: tiene algo para mí.' : 'Ir al centro de salud, en la esquina de la plaza (al noreste).';
    return 'Llegar a la plaza. Alguien debe tener la llave de la casa.';
  }
  if (!tiene('llave_nueva')) {
    if (!f('chapa_nueva')) return 'Abrir la casa azul, la de en medio del Barrio Viejo.';
    return f('sabe_tia') ? 'Ir con la tía Chayo, a la casa rosa del Barrio Viejo.' : 'La llave no abre. Preguntarle a la vecina.';
  }
  if (!tiene('cuaderno')) {
    if (f('mosaico_oscuro') && !f('linterna_ok')) return tiene('linterna') ? 'La linterna no prende. Conseguir pilas en la tienda de la plaza.' : 'Debajo de la cama está muy oscuro. Buscar una linterna.';
    if (f('mosaico_atorado') && !tiene('desarmador')) return 'El mosaico no sale con las manos. Papá tenía una caja de herramientas en el patio.';
    return f('pista_foto') ? 'Buscar donde Gabriel escondía sus tesoros.' : 'Revisar la casa de la familia.';
  }
  if (!f('procesion_ok')) return 'Salir a la plaza sin que me vea la procesión.';
  if (!f('iglesia_vista')) return 'Asomarme a la iglesia.';
  if (!f('regreso_monte')) return 'Seguir a Gabriel.';
  if (!f('sabado_fin')) return 'Descansar.';
  if (!f('domingo')) {
    if (!f('loteria_ok')) return 'Jugar a la lotería de la feria.';
    return 'Buscar a papá.';
  }
  if (!f('canasta_vista')) return 'Domingo. Salir de la casa: la misa es a las diez.';
  return 'Ir a misa de diez a San Miguel.';
};

// Pistas del diario de Mateo
PM.PISTAS = {
  lista: 'Mi nombre ya estaba en la lista del filtro sanitario, con la fecha de hoy. No le avisé a nadie que venía.',
  radio: 'El radio de la caseta dijo "ya llegó" cuando pasé.',
  chuy: 'Don Chuy dice que papá se despidió de él como quien ya no va a volver.',
  kevin: 'Kevin, 17 años, desapareció hace una semana camino al monte. Nadie quiere hablar de eso.',
  lupe: 'Una enfermera de la clínica me reconoció y se fue sin hablarme. La clínica abre hasta el lunes.',
  tia: 'La tía Chayo dice que papá fue un cobarde, y que mamá "se metía en lo que no le importaba" en el centro de salud.',
  giros: 'Los giros del norte no traen remitente. Todos tienen la misma letra, y no es la de papá.',
  altar_tia: 'La tía tiene la foto de papá en su altar, con veladora. Como a los muertos.',
  anciana: 'La vecina sabía que mamá había muerto. Yo no se lo dije a nadie.',
  constancia: 'Mamá llegó al pueblo en 1989 a hacer su servicio social en el centro de salud.',
  cuaderno: 'En la clínica faltan los expedientes de agosto a noviembre de 1980. Mamá lo anotó en su cuaderno.',
  sudadera: 'En el tendedero hay una sudadera amarilla de niño, limpia y seca. Aquí no vive nadie desde hace veinte años.',
  voz: 'En la orilla del monte, una voz de hombre dijo mi nombre.',
  fiesta: 'Soñé la fiesta del 2000. Papá habló aparte con el mayordomo y le dio la mano. Nunca lo había recordado.',
  canasta: 'La cofradía me dejó una canasta en la puerta: "Tus hermanos de la Cofradía de San Miguel". Me llaman hermano.',
  huellas: 'En el patio hay huellas de pies descalzos de niño. Van del tendedero a la puerta de la cocina y no regresan.',
};

// ---------- Plaza ----------
// El dibujo, las colisiones y la gente de la plaza están en pueblo.js
const plazaSolidos = () => PM.arte.plazaSolidos(f);
const lucesPlaza = () => PM.arte.lucesPlaza();

PM.MAPAS = {};

PM.MAPAS.titulo = {
  w: 1280, h: 720,
  dibujar: s => {
    PM.arte.dibujarPlaza(s, true);
    const g = s.crearNPC({ id: 'gabriel', k: 'gabriel', x: 640, y: 506, dir: 'down', solido: false });
    g.brilla = 46;
  },
  solidos: [], spawns: { inicio: [640, 400, 'down'] },
  camara: (s, cam) => { cam.setScroll(320, 200); s.tweens.add({ targets: cam, scrollX: 340, scrollY: 230, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); },
  luz: () => ({ a: 0.82, color: 0x060914, luces: lucesPlaza() }),
  brillos: () => PM.PLAZA.faroles.map(([x, y]) => [x, y - 64, 70]),
  niebla: 6,
  musica: '11_plaza_noche',
};

// La procesión de la noche del sábado: tres parejas de cofrades caminan con velas hasta la iglesia
const RUTAS_PROCESION = [
  [[205, 720], [205, 262], [600, 262], [640, 238]],
  [[1046, 720], [1046, 262], [680, 262], [640, 238]],
  [[640, 730], [640, 630], [780, 560], [780, 330], [660, 270], [640, 238]],
];
// Escondites de la plaza: junto a jardineras, bancas, el kiosco y el portal de la casa
const ESCONDITES_PLAZA = [
  [26, 404, 64, 36],
  ...PM.PLAZA.jardineras.map(([x, y]) => [x - 52, y - 8, 104, 22]),
  ...PM.PLAZA.bancas.map(([x, y]) => [x - 28, y - 6, 56, 18]),
  [568, 466, 144, 18], [568, 386, 144, 18],
];
async function procesion(c) {
  const s = c.escena, cofrades = [];
  RUTAS_PROCESION.forEach((ruta, g) => {
    for (let k = 0; k < 2; k++) {
      const [x, y] = ruta[0];
      const a = s.crearNPC({ id: 'cofrade' + g + k, k: k ? 'cofrade_m' : 'cofrade', x, y: y + k * 26, dir: 'up', solido: false });
      a.brilla = 46; cofrades.push({ a, ruta, retraso: g * 2600 + k * 1300 });
    }
  });
  c.patrulla({
    vig: cofrades.map(o => o.a), radio: 78,
    alVer: async c2 => {
      cofrades.forEach(o => { s.tweens.killTweensOf(o.a.sprite); o.a.setDir('down'); });
      c2.sonido('susto');
      await c2.decir(L('cofrade', 'Buenas noches, joven Álvarez.'), L('cofrade', '¿Gusta acompañarnos a la novena? Empieza mañana, pero hoy velamos al santo.'),
        L('mateo:miedo', '...No, gracias.'), L('cofrade', 'Entonces métase a su casa. La noche aquí es larga.'));
      c2.finPatrulla();
      await c2.irA('sala', 'puerta');
    },
  });
  await Promise.all(cofrades.map(async o => {
    await c.esperar(o.retraso);
    await c.recorrer(o.a, o.ruta.slice(1), 26);
    if (!o.a.muerto) { await o.a.desvanecer(700); o.a.quitar(); }
  }));
  if (!s.patrulla || !s.patrulla.activa) return; // lo vieron: la escena ya se está yendo
  c.finPatrulla();
  c.set('procesion_ok');
  s.evento(async c2 => {
    c2.sonido('campana');
    await c2.decir(L('mateo', 'Ya entraron a la iglesia.'), L('mateo', 'La puerta se quedó entreabierta. Se oye que rezan.'));
  });
}
// Después de asomarse a la iglesia, Gabriel aparece junto al kiosco
async function gabrielKiosco(c) {
  const s = c.escena;
  const g = s.crearNPC({ id: 'gabriel', k: 'gabriel', x: 640, y: 506, dir: 'down', solido: false });
  g.brilla = 46; g.sprite.setAlpha(0); g.sombra.setAlpha(0);
  c.jugador.mirarHacia(g.x, g.y);
  await g.desvanecer(1200, 1);
  await c.decir(L('mateo:miedo', 'Ahí está otra vez. Junto al kiosco.'));
}

PM.MAPAS.plaza = {
  w: 1280, h: 720,
  dibujar: s => {
    PM.arte.dibujarPlaza(s, f('noche'));
    // fiesta de San Miguel: papel picado sobre la calle de la iglesia y entre los faroles
    PM.arte.papelPicado(s, 262, 246, 1000, 246, 3000, 8);
    PM.arte.papelPicado(s, 262, 268, 1000, 268, 3000, 14);
    PM.arte.papelPicado(s, 262, 546, 1000, 546, 3000, 14);
    PM.arte.c1(s, 'tablero', 440, 302);
  },
  solidos: [...plazaSolidos(), [412, 292, 56, 10]],
  spawns: { inicio: [640, 690, 'up'], sur: [640, 690, 'up'], casa: [58, 424, 'down'], tia: [58, 600, 'down'] },
  escondites: ESCONDITES_PLAZA,
  vida: s => PM.arte.gentePlaza(s),
  amb: () => f('noche') ? 'noche' : 'tarde',
  musica: () => f('noche') ? (f('procesion_ok') ? null : '11_plaza_noche') : '06_plaza_tarde',
  luz: () => f('noche') ? { a: 0.84, color: 0x060914, r: f('linterna_ok') ? 120 : 70, luces: lucesPlaza() } : null,
  brillos: () => f('noche') ? PM.PLAZA.faroles.map(([x, y]) => [x, y - 64, 70]) : [],
  niebla: 0,
  salidas: [
    { x: 520, y: 704, w: 240, h: 16, a: 'entrada', sp: 'norte', si: () => !f('noche') },
    // el callejón entre la casa azul y la rosa sale a la orilla del monte
    { x: 0, y: 398, w: 10, h: 72, a: 'orilla', sp: 'inicio', si: () => f('persecucion') && !f('regreso_monte') },
  ],
  lugares: [
    { t: 'Iglesia de San Miguel Arcángel', x: 530, y: 226, w: 220, h: 60 },
    { t: 'Centro de salud', x: 1030, y: 226, w: 250, h: 70 },
    { t: 'Tienda de la esquina', x: 780, y: 226, w: 160, h: 60 },
    { t: 'Barrio Viejo', x: 0, y: 226, w: 166, h: 420 },
    { t: 'Kiosco', x: 540, y: 300, w: 200, h: 200 },
    { t: 'Calle principal', x: 520, y: 620, w: 240, h: 100 },
  ],
  npcs: [
    { id: 'anciana', k: 'anciana', x: 206, y: 432, dir: 'left', si: () => !f('noche'), hablar: async c => {
      if (tiene('llave')) {
        if (f('chapa_nueva') && !f('sabe_tia')) {
          await c.decir(
            L('mateo', 'La llave no abre. Entra, pero no gira.'),
            L('anciana', '¡Ay, mijo, perdóname! Se me olvidaba.'),
            L('anciana', 'Hace años se metieron unos muchachos a tu casa. Tu tía Chayo mandó cambiar la chapa. Ella tiene la llave nueva.'),
            L('mateo', '¿Mi tía Chayo?'),
            L('anciana', 'La hermana de tu papá. Vive en la casa rosa, la de abajo. No le vayas a hacer caso si te habla feo, así es ella.'),
          );
          c.set('sabe_tia');
          return;
        }
        return c.decir(L('anciana', 'Ve con cuidado, mijo. Y métete antes de que oscurezca.'));
      }
      // primero hay que haber visto a la enfermera: la vecina manda a Mateo a la clínica
      if (!PM.estado.pistas.includes('lupe')) {
        if (f('anciana_espera')) return c.decir(L('anciana', 'Ve a la clínica, mijo, ándale. Antes de que cierre. Luego vienes y platicamos.'));
        await c.decir(
          L('anciana', '¿Mateo? ¿Eres tú, mijo?'),
          L('mateo', 'Perdón... ¿la conozco?'),
          L('anciana', 'Ay, ya ni te acuerdas de mí. Vivía junto a ustedes.'),
          L('anciana', 'Mira, mijo, la enfermera del centro de salud anduvo preguntando por ti toda la semana.'),
          L('anciana', 'Ve antes de que cierre, allá en la esquina de la plaza. Luego vienes conmigo: tengo algo para ti.'),
        );
        c.set('anciana_espera');
        return;
      }
      await c.decir(
        ...(f('anciana_espera') ? [L('anciana', '¿Ya fuiste, mijo? ¿Qué te dijo?'), L('mateo', 'Nada. Me vio y se fue casi corriendo.'), L('anciana', 'Ay, esa Lupe... Desde lo de tu mamá anda así.')]
          : [L('anciana', '¿Mateo? ¿Eres tú, mijo?'), L('mateo', 'Perdón... ¿la conozco?')]),
        L('anciana', 'Yo vivía junto a ustedes. Te regalaba pan de dulce cuando tu mamá no veía.'),
        L('anciana', 'Supe lo de la doctora. Que Dios la tenga en su gloria. Era una santa.'),
        L('mateo:triste', 'Gracias.'),
        L('anciana', 'Ella me dejó esto cuando se fueron. Me dijo: "Si algún día vuelve Mateo, dáselo. Pero nomás si vuelve solo."'),
      );
      await c.dar('llave');
      await c.decir(
        L('mateo', '¿Solo?'),
        L('anciana', 'Eso dijo. Yo nunca le entendí.'),
        L('anciana', 'Tu casa es la azul, la de en medio. Métete antes de que oscurezca, mijo. Aquí la noche es larga.'),
      );
    } },
    { id: 'vendedor', k: 'vendedor', x: 892, y: 668, dir: 'left', si: () => !f('noche'), hablar: async c => {
      if (f('hablo_vendedor')) return c.decir(L('vendedor', 'Ándele, joven. Cuídese de noche.'));
      await c.decir(
        L('vendedor', '¡Tamales! ¡Tamales calientitos! ...Oiga, usted no es de por aquí, ¿verdad?'),
        L('mateo', 'Nací aquí. Me fui hace mucho.'),
        L('vendedor', 'Pues bienvenido. El pueblo sigue igualito. Nomás que ya casi no viene gente de fuera.'),
        L('vendedor', 'Con lo del virus, y con lo de los muchachos que se han ido...'),
        L('mateo', '¿Qué muchachos?'),
        L('vendedor', 'Tres, en lo que va del mes. El último fue el de doña Mari, Kevin. Dicen que se fueron pal otro lado sin avisarle a nadie.'),
        L('vendedor', '...Eso dicen.'),
      );
      c.set('hablo_vendedor');
    } },
    { id: 'tendero', k: 'tendero', x: 828, y: 256, dir: 'down', si: () => !f('noche'), hablar: async (c, a) => {
      if (tiene('pilas')) return c.decir(L('tendero', '¡Vuelva pronto, joven! Aquí estamos de lunes a domingo, con virus o sin virus.'));
      a.pose(PM.POSES.tendero.alt);
      await c.decir(
        L('tendero', '¡Pásele, pásele! ¿Qué va a llevar?'),
        L('mateo', 'Unas pilas, si tiene.'),
        L('tendero', 'Doble A, las últimas que me quedan. Llévese también esta veladora de San Miguel. De regalo, para la casa.'),
        L('mateo', 'No hace falta...'),
        L('tendero', 'Sí hace falta, joven. Créame.'),
      );
      await c.dar('pilas');
      await c.dar('veladora');
      if (tiene('linterna')) { c.set('linterna_ok'); await c.decir(L('mateo', 'Le pongo las pilas a la linterna. Ya prende bien.')); }
      a.setDir('down');
      await c.decir(L('tendero', 'Y oiga: de noche no ande en la calle. Ya empieza la fiesta del santo.'));
    } },
    { id: 'mayordomo', k: 'mayordomo', x: 724, y: 268, dir: 'down', si: () => !f('noche'), hablar: async (c, a) => {
      if (f('hablo_mayordomo')) return c.decir(L('mayordomo', 'Que tenga buena tarde, joven. Aquí estamos para lo que se le ofrezca.'));
      a.pose(PM.POSES.mayordomo.alt);
      await c.decir(
        L('mayordomo', 'Buenas tardes, joven Álvarez.'),
        L('mateo:miedo', '¿Me conoce?'),
        L('mayordomo', 'Aquí todos nos conocemos. Lo sentimos mucho por su señora madre.'),
        L('mayordomo', 'Soy mayordomo de la cofradía de San Miguel. Si necesita cualquier cosa, la que sea, nada más pregunte por mí.'),
        L('mayordomo', 'Lo estábamos esperando.'),
        L('mayordomo', '...Digo, esperábamos que algún día volviera. El pueblo no se olvida de los suyos.'),
        L('mayordomo', 'Mañana empieza la novena del santo. Nos daría mucho gusto verlo en misa.'),
      );
      a.setDir('down');
      c.set('hablo_mayordomo');
    } },
    { id: 'gabriel', k: 'gabriel', x: 640, y: 506, dir: 'down', solido: false, brilla: 46, si: () => f('iglesia_vista') && !f('persecucion') },
  ],
  inter: [
    { x: 612, y: 206, w: 56, h: 30, fn: async c => {
      if (f('noche') && f('procesion_ok') && !f('iglesia_vista')) {
        // Mateo se asoma por la rendija: cinemática del rezo
        c.musica(null, 0, true); c.ambiente(null);
        await PM.cineIglesia(c);
        c.set('iglesia_vista');
        c.ambiente('noche');
        await gabrielKiosco(c);
        return;
      }
      return f('noche')
      ? c.decir(f('iglesia_vista') ? 'La puerta de la iglesia está cerrada. Ya no se oye nada adentro.' : 'La puerta de la iglesia está cerrada. Adentro rezan muchas voces, todas al mismo tiempo.')
      : c.decir('Cerrado. Un letrero dice: "Misas suspendidas por la contingencia sanitaria. Novena de San Miguel: a partir del domingo."', 'Miras por la cerradura. En la oscuridad, alguien barre. El sonido de la escoba no tiene ritmo.'); } },
    { x: 1124, y: 206, w: 40, h: 26, fn: c => c.decir('CENTRO DE SALUD. "Consulta de lunes a viernes, de 9:00 a 14:00. Use cubrebocas."', L('mateo:triste', 'Aquí trabajaba mamá. Aquí empezó todo, supongo.'), L('mateo', 'Hasta el lunes.')) },
    { x: 1060, y: 206, w: 50, h: 24, fn: c => f('noche')
      ? c.decir('La ventana de la clínica está oscura.')
      : c.decir('Las persianas están cerradas. Por una rendija se ven archiveros viejos.') },
    { x: 596, y: 456, w: 88, h: 24, fn: c => c.decir(L('mateo', 'El kiosco. Gabriel y yo le dábamos vueltas corriendo hasta marearnos.'), L('mateo:triste', 'Mamá nos gritaba desde la clínica que ya nos bajáramos.')) },
    { x: 68, y: 218, w: 34, h: 22, fn: c => c.decir('Tocas la puerta. Nadie contesta.', 'Adentro, alguien apaga una luz.') },
    { x: 862, y: 206, w: 60, h: 26, fn: c => f('noche') ? c.decir('La tienda está cerrada. La cortina metálica tiene un candado nuevo.') : c.decir('Un radio suena bajito detrás del mostrador. Están rezando un rosario.') },
    { x: 262, y: 214, w: 34, h: 24, fn: c => c.decir('Una casa de adobe. En la puerta cuelga una cruz de palma seca.', 'Del otro lado se oye a alguien moler maíz. Se detiene cuando te acercas.') },
    { x: 412, y: 272, w: 56, h: 34, fn: async c => {
      await c.decir('Un tablero de avisos con techito de lámina. Rifa de un becerro, clases de catecismo, el programa de la fiesta de San Miguel.',
        'En medio, un volante nuevo: "SE BUSCA. Kevin Ramírez, 17 años. Salió al monte el sábado pasado y no regresó. Cualquier informe con su mamá, doña Mari."');
      await c.decir(L('mateo', 'Hace una semana.'), 'Alguien escribió abajo, con plumón: "Ya está con Dios."');
      c.pista('kevin');
    } },
    { x: 30, y: 552, w: 40, h: 24, fn: async c => {
      if (!f('sabe_tia')) return c.decir('Por la ventana se oye un noticiero:', '"...las autoridades del estado reportan nuevos casos. Se recomienda no salir de casa..."');
      if (f('noche')) return c.decir('La casa de la tía está a oscuras.');
      await c.decir('Tocas la puerta de la casa rosa.', 'Después de un rato, se abre.');
      return c.irA('casa_tia', 'puerta');
    } },
    { x: 42, y: 390, w: 34, h: 22, fn: async c => {
      if (tiene('llave_nueva')) { await c.decir('La llave nueva gira sin trabajo.'); return c.irA('sala', 'puerta'); }
      if (!tiene('llave')) {
        await c.decir('La casa azul. Nuestra casa. Está cerrada con llave.');
        if (!f('hablo_anciana_pista')) { await c.decir(L('mateo', 'Mamá siempre le dejaba una llave a la vecina. ¿Seguirá viviendo aquí?')); c.set('hablo_anciana_pista'); }
        return;
      }
      await c.decir('La llave vieja entra en la cerradura, pero no gira.', 'La chapa es nueva. Alguien la cambió.');
      c.set('chapa_nueva');
    } },
  ],
  disparadores: [
    // la enfermera cierra la clínica y se va al ver a Mateo
    { id: 'lupe', una: true, x: 960, y: 226, w: 200, h: 90, si: () => !f('noche'), fn: async c => {
      const l = c.crear('lupe', 'lupe', 1146, 250, 'up');
      c.sonido('puerta');
      await c.esperar(700);
      l.setDir('down');
      c.jugador.mirarHacia(l.x, l.y);
      await c.decir('Una enfermera cierra la puerta de la clínica con candado.', 'Te ve. Se queda quieta.');
      await c.decir(L('mateo', '¿Disculpe...?'));
      await c.esperar(500);
      await c.decir('No contesta. Se pone pálida, baja la mirada y se va casi corriendo.');
      await l.mover(1280, 256, 70);
      l.quitar();
      await c.decir(L('mateo', 'Me reconoció. Estoy seguro.'));
      c.pista('lupe');
    } },
    // Gabriel corre hacia el callejón del Barrio Viejo
    { id: 'gabriel_kiosco', una: true, x: 520, y: 440, w: 240, h: 180, si: () => f('iglesia_vista') && !f('persecucion'), fn: async c => {
      const g = c.npc('gabriel'), j = c.jugador;
      j.mirarHacia(g.x, g.y);
      c.musica('12_gabriel_fin_capitulo', 0.6);
      c.sonido('latido'); c.sacudir(500, 0.006);
      await c.decir(L('gabriel', 'Mateo.'), L('mateo:miedo', '¿Gabriel?'), L('gabriel', 'Ven. Te quiero enseñar algo.'));
      g.setDir('left');
      c.set('persecucion');
      await g.mover(250, 440, 95);
      await g.mover(10, 434, 95);
      g.quitar();
      await c.decir(L('mateo:miedo', '¡Gabriel, espérame!'), 'Se metió al callejón entre la casa azul y la rosa.');
    } },
  ],
  alEntrar: async (c, sp) => {
    if (f('noche') && !f('procesion_ok')) {
      if (!f('plaza_noche')) {
        c.set('plaza_noche');
        await c.decir(L('mateo:miedo', 'Velas. Una procesión.'), L('mateo', 'Si me ven aquí afuera, me van a llevar con ellos. Mejor que no me vean.'),
          'Escóndete junto a las jardineras, las bancas, el kiosco o el portal de la casa, y quédate quieto hasta que pasen.');
      }
      procesion(c);
      return;
    }
    if (!f('plaza_vista')) {
      c.set('plaza_vista');
      await c.decir(L('mateo', 'La plaza.'), L('mateo:triste', 'Todo sigue igual. Como si no hubieran pasado veinte años.'), L('mateo', 'Hasta el papel picado. Ya va a ser la fiesta del santo.'));
    }
  },
};

// ---------- Prólogo: el bosque ----------
const tutorialCombate = async api => {
  await api.msg('Algo sale de la mina. Tiene forma de persona, pero se mueve como un animal.');
  await api.msg('Elige qué hacer. Casi nunca vas a ser más fuerte que lo que te persigue.');
  let turno = 0, gritos = 0;
  for (;;) {
    turno++;
    const i = await api.elegir(['Atacar', 'Defenderse', 'Gritarle a Gabriel', 'Huir']);
    let defensa = false;
    if (i === 0) { await api.msg('Mateo le avienta una piedra.'); await api.golpeEnemigo(); await api.msg('Le pega en la cabeza. No parece sentirlo.'); }
    if (i === 1) { defensa = true; await api.msg('Mateo se cubre la cara con los brazos.'); }
    if (i === 2) { gritos++; await api.msg('¡Gabriel, corre! ¡Corre a la casa!'); await api.msg(gritos > 1 ? 'Gabriel no se mueve. Mira a la criatura como si la conociera.' : 'Gabriel no corre. Se queda quieto, mirando.'); }
    if (i === 3) { await api.msg('Mateo da un paso atrás. No puede dejar a su hermano.'); }
    if (turno >= 3 || gritos >= 2) break;
    await api.ataque(turno === 1 ? 'zarpazo' : 'alarido');
    await api.dano(defensa ? 3 : 6 + turno * 2);
    await api.msg(defensa ? 'El golpe lo tira, pero se levanta.' : 'La criatura lo golpea con un brazo larguísimo. Mateo cae al lodo.');
  }
  await api.msg('La criatura deja de mirar a Mateo.');
  await api.girar();
  await api.msg('Se vuelve hacia Gabriel.');
  api.fin('perdido');
};

// Gabriel espera frente a la mina desde que corre hacia ella: se ve al acercarse por el camino
const GABRIEL_MINA = { id: 'gabriel_mina', k: 'gabriel', x: 262, y: 198, dir: 'up', solido: false, brilla: 44, si: () => f('gabriel_corrio') && !f('prologo_fin') };

// (SIN USAR por ahora: el usuario quitó el sigilo del prólogo el 2026-12-14; queda para usarlo después)
// La criatura cruza el camino: Mateo niño tiene que esconderse en los matorrales hasta que pase
const RUTA_CRUCE = [[1120, 420], [880, 400], [760, 330], [690, 250], [560, 140]];
async function cruce(c) {
  const s = c.escena;
  // la criatura NO se ve: solo su sombra en el suelo, la hierba que se mueve y su respiración.
  // Su aparición se guarda para la mina.
  const cr = c.crear('criatura_cruce', 'criatura', RUTA_CRUCE[0][0], RUTA_CRUCE[0][1], 'left');
  cr.sprite.setAlpha(0);
  cr.sombra.setScale(3.2, 2.4).setAlpha(0.55);
  const hojas = s.time.addEvent({ delay: 110, loop: true, callback: () => {
    if (cr.muerto) return hojas.remove();
    for (let k = 0; k < 2; k++) {
      const h = s.add.rectangle(cr.x + Phaser.Math.Between(-26, 26), cr.y - Phaser.Math.Between(0, 18), 2, 2, k ? 0x3c5a2a : 0x5a4a2a).setDepth(cr.y + 1);
      s.tweens.add({ targets: h, y: h.y - Phaser.Math.Between(6, 16), x: h.x + Phaser.Math.Between(-6, 6), alpha: 0, duration: 700, onComplete: () => h.destroy() });
    }
  } });
  s.time.delayedCall(4500, () => { if (!cr.muerto) s.sound.play('sfx_sollozo', { volume: 0.22 }); });
  c.patrulla({
    vig: cr, radio: 120,
    alVer: async c2 => {
      s.tweens.killTweensOf(cr.sprite);
      cr.mirarHacia(c2.jugador.x, c2.jugador.y);
      s.sound.play('sfx_grito_ataque', { volume: 0.8 });
      c2.destello('rgba(120,10,10,.55)', 500); c2.sacudir(600, 0.015);
      await c2.esperar(500);
      await c2.negro(true, 400);
      cr.quitar();
      c2.jugador.sprite.setPosition(808, 520); c2.jugador.setDir('up');
      await c2.esperar(500);
      await c2.negro(false, 600);
      await c2.decir(L('nino:miedo', 'Algo me alcanzó a ver... No. Fue un sueño dentro del sueño.'), 'Escóndete en los matorrales junto al camino y no te muevas hasta que pase.');
      c2.finPatrulla();
      cruce(c2);
    },
  });
  await c.recorrer(cr, RUTA_CRUCE.slice(1), 34);
  if (cr.muerto || !s.patrulla || !s.patrulla.activa) return;
  await cr.desvanecer(800); cr.quitar();
  c.finPatrulla();
  c.set('cruce_ok');
  s.evento(async c2 => { c2.sonido('latido'); await c2.decir(L('nino:miedo', 'Se fue...'), L('nino', 'Gabriel. Tengo que encontrar a Gabriel.')); });
}

// ---------- Prólogo: las escondidas en la orilla del monte (año 2000) ----------
// El mismo lugar al que Mateo vuelve el sábado. Tres rondas; cada una más rara que la anterior.
const ESCONDITES = {
  tronco: { x: 701, y: 466, pieza: 'tronco', r: [676, 440, 50, 40], vacio: 'Detrás del tronco caído no hay nadie. Huele a hongo.' },
  roca: { x: 597, y: 300, pieza: 'roca_grande', r: [572, 270, 52, 42], vacio: 'Detrás de la roca no hay nadie. Solo piedritas.' },
  arbusto: { x: 409, y: 314, pieza: 'arbusto', r: [384, 286, 50, 42], vacio: 'Mateo mete la mano entre las ramas. Nada. Se pica con una espina.' },
  cruz: { x: 330, y: 214, r: [300, 182, 62, 46] },
  tocon: { x: 261, y: 86, pieza: 'tocon', r: [236, 58, 52, 42], vacio: '' },
};
// dónde está Gabriel en cada ronda (en la tercera no está en ninguno)
const ESC_RONDA = { 1: 'tronco', 2: 'cruz', 3: null };

async function contar(c, hasta, ronda) {
  await c.decir('Mateo se tapa los ojos y cuenta contra un pino.');
  await c.negro(true, 500);
  await c.decir(`Uno... dos... tres... cuatro... ${hasta === 20 ? '...quince... dieciséis... diecisiete... dieciocho... diecinueve...' : '...siete... ocho... nueve...'}`, `¡${hasta === 20 ? 'Veinte' : 'Diez'}! ¡Ahí voy!`);
  c.set('esc_ronda', ronda);
  await c.negro(false, 700);
}

// dónde se ve a Gabriel mientras está escondido: detrás del tronco se le asoma la cabeza; en la cruz está parado
const GABRIEL_ESC = { 1: [712, 433, 'down'], 2: [352, 206, 'up'] };
function ponerGabrielEsc(s, ronda) {
  const p = GABRIEL_ESC[ronda]; if (!p || (s.npcs.gabriel_esc && !s.npcs.gabriel_esc.muerto)) return;
  const g = s.crearNPC({ id: 'gabriel_esc', k: 'gabriel', x: p[0], y: p[1], dir: p[2], solido: false });
  if (ronda === 2) g.brilla = 30;
}

async function buscarEn(c, k) {
  const r = fv('esc_ronda'), e = ESCONDITES[k];
  if (f('esc_fin') || !r) {
    if (k === 'cruz') return c.decir('La cruz de madera. Las veladoras siguen prendidas.');
    return c.decir(k === 'tocon' ? 'Un tocón viejo, podrido por dentro.' : e.vacio);
  }
  if (r === 1 && k === 'tronco') {
    c.npc('gabriel_esc')?.quitar();
    const g = c.crear('gabriel_e', 'gabriel', e.x + 14, e.y + 6, 'down');
    c.sonido('blip');
    await c.decir(L('gabriel:sonrisa', '¡Ay! ¡Me encontraste!'), L('nino', 'Se te veía el pelo, menso.'), L('gabriel:sonrisa', '¡Otra! Ahora cuenta hasta veinte. Y no hagas trampa.'));
    await g.mover(760, 440, 90); await g.desvanecer(300); g.quitar();
    await contar(c, 20, 2);
    ponerGabrielEsc(c.escena, 2);
    c.ambiente('tarde'); // los grillos se callan
    await c.decir('Los grillos se callan. Todos al mismo tiempo.');
    return;
  }
  if (r === 2 && k === 'cruz') return hallarEnCruz(c);
  if (r === 3) {
    const vistos = fv('esc_vistos') || {};
    vistos[k] = true; c.set('esc_vistos', vistos);
    if (k === 'tocon') return finEscondidas(c);
    if (k === 'cruz') return c.decir('Las veladoras de la cruz siguen prendidas. Nadie las apaga, aunque sopla el viento.');
    return c.decir(e.vacio, L('nino', '¿Gabriel? Ya no juego, eh.'));
  }
  if (k === 'cruz') return c.decir('Una cruz de madera, vieja. Al pie hay veladoras prendidas.');
  return c.decir(e.vacio);
}

async function hallarEnCruz(c) {
  if (fv('esc_ronda') !== 2 || c.escena.cruzHallada) return;
  c.escena.cruzHallada = true;
  const v = c.npc('gabriel_esc');
  const g = v && !v.muerto ? v : c.crear('gabriel_esc', 'gabriel', 352, 206, 'up');
  g.brilla = 30;
  c.jugador.mirarHacia(g.x, g.y);
  await c.decir('Gabriel no está escondido. Está parado frente a la cruz, mirándola.');
  await c.decir(L('nino', '¡Te encontré! ...¿Gabriel?'), L('gabriel', 'Mateo, mira. Alguien prendió velas.'));
  g.setDir('down');
  await c.decir('Hay tres veladoras al pie de la cruz. La cera todavía está blanda. Alguien estuvo aquí hace nada.', 'En el palo de la cruz, alguien escribió con navaja: 1980.');
  await c.decir(L('gabriel', '¿Quién se murió aquí?'), L('nino', 'Nadie. Es por los que se perdieron en el monte, dice mi papá.'), L('nino', 'Ya vámonos, ¿no?'));
  await c.decir(L('gabriel:sonrisa', 'Una más. La última, Mateo. Ahora sí no me vas a encontrar.'));
  await g.mover(420, 260, 90); await g.desvanecer(300); g.quitar();
  await c.negro(true, 400);
  await c.decir('Mateo cuenta hasta diez, muy rápido.', '¡Diez! ¡Ahí voy!');
  c.set('esc_ronda', 3);
  s3(c);
  await c.negro(false, 700);
}

// Tercera ronda: el monte cambia. Una gallina donde no debería haber gallinas y un perro echado que mira.
function s3(c) {
  const s = c.escena;
  s.esc3 = [
    // encima de los arbustos de la orilla del camino, para que se vean
    s.add.image(560, 338, 'pb_g_gallina_frente').setOrigin(0.5, 1).setDepth(420),
    s.add.image(660, 392, 'pb_g_perro_dormido').setOrigin(0.5, 1).setDepth(470),
  ];
}

async function finEscondidas(c) {
  const s = c.escena;
  await c.decir('Detrás del tocón no hay nadie.', 'Solo hay huellas chiquitas en el lodo. Suben por el camino viejo.');
  c.sonido('latido');
  await c.esperar(700);
  await c.decir(L('gabriel', '¡Mateo! ¡Aquí arriba!'), L('gabriel', '¡Vi la luz otra vez! ¡Está en la mina!'));
  await c.decir(L('nino:miedo', '¡Gabriel, no! ¡Se acabó el juego! ¡Regrésate!'));
  c.set('esc_fin');
  c.ambiente('bosque');
}

PM.MAPAS.orilla2000 = {
  w: 960, h: 540, jugador: 'nino',
  dibujar: s => {
    PM.arte.dibujarOrilla(s);
    for (const e of Object.values(ESCONDITES)) if (e.pieza) s.add.image(e.x, e.y, 'bq_' + e.pieza).setOrigin(0.5, 1).setDepth(e.y);
    // tres veladoras chiquitas al pie de la cruz, recién prendidas
    for (const [vx, vy] of [[322, 222], [330, 225], [339, 222]]) {
      s.add.rectangle(vx, vy, 3, 5, 0xeee6d0).setOrigin(0.5, 1).setDepth(vy);
      const fl = s.add.rectangle(vx, vy - 5, 2, 3, 0xffb040).setOrigin(0.5, 1).setDepth(vy + 1);
      s.tweens.add({ targets: fl, alpha: 0.55, duration: 180 + Math.random() * 160, yoyo: true, repeat: -1 });
    }
    if (fv('esc_ronda') === 3 && !f('esc_fin')) s3({ escena: s });
    if (!f('esc_fin')) s.time.delayedCall(0, () => ponerGabrielEsc(s, fv('esc_ronda')));
  },
  libre: PM.libreOrilla,
  solidos: [],
  spawns: { inicio: [772, 430, 'left'], monte: [190, 70, 'down'] },
  musica: '01_pesadilla_bosque',
  amb: () => fv('esc_ronda') >= 2 && !f('esc_fin') ? 'tarde' : 'bosque',
  luz: () => ({ a: 0.78, color: 0x04060e, r: 110, luces: [[330, 200, 46]] }),
  niebla: 10,
  lugares: [{ t: 'Orilla del monte · 2000', x: 600, y: 300, w: 360, h: 240 }],
  salidas: [{ x: 120, y: 50, w: 110, h: 16, a: 'bosque', sp: 'inicio', si: () => f('esc_fin') }],
  inter: [
    ...Object.entries(ESCONDITES).map(([k, e]) => ({ x: e.r[0], y: e.r[1], w: e.r[2], h: e.r[3], fn: c => buscarEn(c, k) })),
    { x: 532, y: 312, w: 56, h: 40, si: () => fv('esc_ronda') === 3 && !f('esc_fin'), fn: async c => {
      await c.decir('Una gallina. Aquí, en el monte, de noche.', 'No cacarea. No parpadea. Nomás mira a Mateo.');
      c.escena.esc3?.[0]?.setTexture('pb_g_gallina_espalda');
    } },
    { x: 632, y: 368, w: 56, h: 38, si: () => fv('esc_ronda') === 3 && !f('esc_fin'), fn: c => c.decir('Un perro flaco, echado en el camino.', 'No respira. Pero tiene los ojos abiertos, y siguen a Mateo.') },
    { x: 860, y: 400, w: 60, h: 120, fn: c => c.decir(f('esc_fin') ? 'La barda donde termina el pueblo. Del otro lado se ve la luz de la casa.' : 'La barda donde termina el pueblo. Del otro lado está la casa.') },
  ],
  disparadores: [
    // pistas: una risita cuando Mateo se acerca a donde está Gabriel
    { id: 'risa1', una: true, x: 640, y: 380, w: 140, h: 120, si: () => fv('esc_ronda') === 1, fn: c => c.decir('Se oye una risita ahogada. Muy cerca.') },
    { id: 'risa2', una: true, x: 480, y: 250, w: 160, h: 120, si: () => fv('esc_ronda') === 2, fn: c => c.decir('Ya no se oye ninguna risita. Solo el viento en los pinos.', 'Más arriba, junto a la cruz, se ve una lucecita.') },
    { id: 'cruz2', x: 290, y: 170, w: 120, h: 100, si: () => fv('esc_ronda') === 2, fn: c => hallarEnCruz(c) },
    { id: 'arriba3', una: true, x: 196, y: 60, w: 110, h: 90, si: () => fv('esc_ronda') === 3 && !f('esc_fin'), fn: c => finEscondidas(c) },
    { id: 'risa3', una: true, x: 440, y: 220, w: 160, h: 120, si: () => fv('esc_ronda') === 3, fn: c => { c.sonido('latido'); return c.decir('Se oye una risita... detrás de Mateo. Del lado del pueblo.', L('nino:miedo', '...¿Gabriel?')); } },
  ],
  alEntrar: async c => {
    if (fv('esc_ronda')) return;
    await c.negro(true, 10);
    await c.tarjeta('Prólogo', 'Aquella noche · año 2000', 3200);
    const g = c.crear('gabriel_e', 'gabriel', 732, 416, 'right');
    c.jugador.mirarHacia(g.x, g.y);
    await c.negro(false, 1500);
    await c.decir(
      L('gabriel:sonrisa', '¡Mateo! Vi una luz allá arriba, por la mina.'),
      L('nino', 'Mamá dijo que no viniéramos al monte de noche.'),
      L('gabriel:sonrisa', 'Entonces juguemos aquí, en la orillita. ¡A las escondidas! Tú cuentas.'),
      L('nino', 'Nomás un ratito, eh. Y no te vayas lejos.'),
    );
    await g.mover(700, 404, 90); await g.desvanecer(300); g.quitar();
    await contar(c, 10, 1);
    ponerGabrielEsc(c.escena, 1);
    await c.decir('Camina con las flechas o WASD. En el teléfono, arrastra el dedo sobre el juego.', 'Para buscar, acércate a un escondite y presiona Z (o toca el botón de acción).');
  },
};

// ---------- Bloque 10: segunda pesadilla. La fiesta de San Miguel, septiembre del 2000 ----------
// La única vez que se ve al papá: siempre de espaldas. Mamá se va "un momento al centro de salud".
const FIESTA_GENTE = [ // figurantes quietos: [pieza de frente, pieza de espaldas, x, y]
  ['rojo_frente', 'rojo_espalda', 560, 548], ['verde_frente', 'verde_espalda', 724, 552], ['nina_frente1', 'nina_espalda1', 600, 590],
  ['abuela_bolsa', 'abuela_bolsa_sentado', 452, 540], ['viejo_baston', 'viejo_baston_sentado', 830, 520], ['senora_canasta', 'senora_canasta_sentado', 860, 610],
  ['joven_gorra', 'joven_gorra_sentado', 380, 600], ['rojo_frente', 'rojo_espalda', 940, 470], ['abuela_bolsa', 'abuela_bolsa_sentado', 330, 420],
];
const LOTERIA = {
  tabla: ['El Gallo', 'La Luna', 'El Valiente', 'La Sirena'],
  cantos: [
    ['La Dama', 'La que puso el pie en el baile...'], ['El Gallo', 'El que le cantó a San Pedro...'], ['El Catrín', 'Don Ferruco en la alameda...'],
    ['La Luna', 'El farol de los enamorados...'], ['El Diablito', 'Pórtate bien, cuatito...'], ['El Valiente', 'Por qué le corres, cobarde...'],
    ['La Sirena', 'Con los cantos de sirena no te vayas a marear...'],
  ],
};
async function jugarLoteria(c) {
  if (f('loteria_ok')) return c.decir(L('cantor', 'Ya jugaste, mijo. Ve con tu papá.'));
  await c.decir(L('cantor', '¡Una tabla para el chamaco! Son dos pesos... ándale, esta va por la casa.'),
    'Tu tabla: El Gallo, La Luna, El Valiente y La Sirena. Hay que llenarla con frijolitos.');
  let bien = 0, mal = 0;
  for (const [carta, verso] of LOTERIA.cantos) {
    await c.decir(L('cantor', `${verso} ¡${carta}!`));
    const r = await c.elegir('¿La tienes en tu tabla?', ['¡Tengo! Pongo un frijolito.', 'No la tengo.'], 'nino');
    const tiene = LOTERIA.tabla.includes(carta);
    if ((r === 0) === tiene) { bien++; if (tiene) c.sonido('blip'); }
    else { mal++; await c.decir(r === 0 ? 'La señora de al lado te quita el frijolito. "Esa no la tienes, mijo."' : 'La señora de al lado te pica el brazo. "¡Esa sí la tienes, despierta!"'); }
  }
  await c.decir(L('nino', '¡Lotería! ¡Lotería!'), L('cantor', '¡Tenemos ganador! Un gallito de dulce pa\'l chamaco.'));
  if (!mal) await c.decir('Ni un frijolito fuera de lugar.');
  c.sonido('item');
  await c.esperar(600);
  // la carta que nadie nombra
  await c.decir('El cantor saca una carta más del mazo, por costumbre. La voltea.', 'Es una figura pálida, flaca, de pelo largo, bajando de cabeza por una pared de piedra.', 'Abajo dice: EL QUE BAJA.');
  c.musica(null, 0, true);
  await c.esperar(900);
  await c.decir('Nadie la canta. Nadie dice nada. Toda la mesa mira su tabla.', L('nino', '¿Y esa cuál es? No viene en la mía.'), L('cantor', 'Esa no cuenta, mijo. Esa se coló.'), 'La guarda en la bolsa de la camisa. La banda vuelve a tocar.');
  c.musica('06_plaza_tarde', 0.45);
  c.set('loteria_ok');
  // papá ya no está donde lo dejaste: ahora está junto a la iglesia
  c.npc('papa')?.quitar();
  const p = c.crear('papa', 'papa', 566, 318, 'up'); p.pose(PM.POSES.papa.hombros);
  const m = c.crear('mayordomo2000', 'mayordomo2000', 604, 304, 'down');
  await c.decir(L('nino', '¡Papá! ¡Gané!'), 'Donde lo dejaste ya no está.');
}

async function papaYMayordomo(c) {
  const s = c.escena, p = c.npc('papa'), m = c.npc('mayordomo2000');
  if (!p || !m) return;
  c.jugador.mirarHacia(p.x, p.y);
  await c.decir('Papá está junto a la iglesia, con Gabriel en los hombros, hablando con un señor de sombrero.', 'El señor es más joven, pero lo reconoces: es el mayordomo.');
  await c.decir('No se oye lo que dicen. La banda toca muy fuerte.');
  await c.esperar(800);
  await c.decir('Papá asiente. Despacio. Como si le doliera el cuello.');
  p.pose(PM.POSES.papa.mano);
  await c.decir('Luego le da la mano.');
  await c.esperar(700);
  m.setDir('down');
  await c.decir('El mayordomo te ve por encima del hombro de papá. Te sonríe.');
  p.pose(PM.POSES.papa.hombros);
  await c.decir(L('papa', 'Ahorita voy, Mateo. Quédate ahí.'), 'Papá no voltea.');
  // el castillo
  await c.esperar(600);
  await c.decir('Alguien grita: "¡Ya va el castillo!"');
  c.musica(null, 0, true);
  for (let i = 0; i < 5; i++) {
    c.destello(['rgba(255,220,120,.55)', 'rgba(170,90,255,.45)', 'rgba(255,140,80,.5)'][i % 3], 300);
    c.sonido('golpe'); c.sacudir(220, 0.006);
    await c.esperar(380);
  }
  // todo el pueblo voltea hacia el monte, al mismo tiempo
  for (const o of s.fiestaGente || []) o.img.setTexture('pb_g_' + o.espalda);
  for (const id of ['papa', 'mayordomo2000', 'cantor']) c.npc(id)?.setDir('up');
  p.pose(PM.POSES.papa.hombros);
  c.sonido('susto');
  await c.esperar(1400);
  await c.decir('Con el estruendo, todo el pueblo voltea hacia el monte. Todos al mismo tiempo.', 'Nadie mira el castillo.');
  await c.decir(L('nino:miedo', '¿Papá...?'), L('gabriel', 'Mateo... alguien está llorando allá arriba.'));
  c.set('pesadilla2');
  await c.negro(true, 1800);
  c.irA('recamara', 'cama');
}

PM.MAPAS.fiesta2000 = {
  w: 1280, h: 720, jugador: 'nino',
  dibujar: s => {
    PM.arte.dibujarPlaza(s, true);
    for (const y of [246, 268, 330, 546]) PM.arte.papelPicado(s, 262, y, 1000, y, 3000, 10 + (y % 7));
    PM.arte.c1(s, 'castillo', 470, 318);
    PM.arte.c1(s, 'banda', 640, 520);
    PM.arte.c1(s, 'loteria', 404, 462);
    PM.arte.c1(s, 'puesto_fruta', 300, 640);
    PM.arte.c1(s, 'puesto_hierbas', 980, 640);
    PM.arte.c1(s, 'bandera', 846, 300); PM.arte.c1(s, 'bandera', 436, 300);
    s.fiestaGente = FIESTA_GENTE.map(([fr, es, x, y]) => ({ espalda: es, img: s.add.image(x, y, 'pb_g_' + fr).setOrigin(0.5, 1).setDepth(y) }));
  },
  solidos: [...plazaSolidos(), [440, 300, 60, 18], [616, 504, 48, 16], [374, 448, 60, 14], [268, 622, 64, 18], [948, 622, 64, 18]],
  spawns: { inicio: [640, 664, 'up'] },
  amb: 'noche',
  musica: '06_plaza_tarde',
  luz: () => ({ a: 0.6, color: 0x140818, r: 110, luces: [...lucesPlaza(), [404, 440, 90], [300, 610, 80], [980, 610, 80], [640, 470, 120], [470, 260, 70]] }),
  brillos: () => PM.PLAZA.faroles.map(([x, y]) => [x, y - 64, 70]),
  niebla: 4,
  lugares: [{ t: 'Fiesta de San Miguel · 2000', x: 300, y: 300, w: 700, h: 400 }],
  npcs: [
    { id: 'cantor', k: 'vendedor', x: 404, y: 430, dir: 'down', hablar: async c => jugarLoteria(c) },
    { id: 'papa', k: 'papa', x: 616, y: 626, dir: 'up', voltea: false, si: () => !f('loteria_ok'), hablar: async c => c.decir(L('papa', 'Ándale, ve a jugar. Aquí te esperamos tu hermano y yo.'), L('gabriel:sonrisa', '¡Gánate un premio, Mateo!'), 'Papá no voltea. Mira hacia la iglesia.') },
  ],
  inter: [
    { x: 374, y: 452, w: 60, h: 30, fn: c => jugarLoteria(c) },
    { x: 440, y: 296, w: 60, h: 30, fn: c => c.decir('El castillo de San Miguel. Lo prenden a medianoche.', 'Hasta arriba tiene una rueda con el arcángel y su espada apuntando para abajo.') },
    { x: 612, y: 500, w: 56, h: 30, fn: c => c.decir('La banda toca muy fuerte. El de la tuba tiene los ojos cerrados.') },
    { x: 268, y: 612, w: 64, h: 40, fn: c => c.decir(L('marchanta', '¿Un mango con chile, mijo? Ándale, te lo regalo. Ya mero se acaba la fiesta.'), L('marchanta', 'Y luego, ¿quién sabe?')) },
    { x: 948, y: 612, w: 64, h: 40, fn: c => c.decir('Un puesto de hierbas: ruda, pirul, árnica, manzanilla.', L('marchanta', 'Llévate una ramita de ruda, mijo. Pa\' que no se te pegue nada del monte.')) },
    { x: 1030, y: 226, w: 250, h: 80, fn: c => c.decir('El centro de salud tiene la luz prendida. Ahí fue mamá.', 'En la ventana se mueve una sombra.') },
  ],
  disparadores: [
    { id: 'papa_mayordomo', una: true, x: 500, y: 330, w: 180, h: 110, si: () => f('loteria_ok') && !f('pesadilla2'), fn: c => papaYMayordomo(c) },
  ],
  alEntrar: async c => {
    if (f('pesadilla2')) return;
    await c.negro(true, 10);
    await c.tarjeta('Segunda pesadilla', 'La fiesta de San Miguel · septiembre del 2000', 3400);
    const p = c.npc('papa'); p.pose(PM.POSES.papa.hombros);
    const m = c.crear('mama', 'elena2000', 664, 626, 'left');
    c.jugador.setDir('up');
    await c.negro(false, 1600);
    await c.decir('La plaza está llena. Huele a buñuelo y a pólvora.', 'Papá carga a Gabriel en los hombros. Está de espaldas, mirando la iglesia.');
    await c.decir(L('mama', 'Voy un momentito al centro de salud. Ahorita los alcanzo.'), L('papa', '¿Ahorita? Es la fiesta.'), L('mama', 'Es nomás un momento. Cuídamelos.'));
    await m.mover(760, 600, 70); await m.mover(1040, 330, 70); await m.desvanecer(500); m.quitar();
    await c.decir(L('papa', 'Ándale, Mateo. Ve a jugar a la lotería. Aquí te esperamos.'), L('gabriel:sonrisa', '¡Tráeme un premio!'));
    p.pose(PM.POSES.papa.hombros);
  },
};

PM.MAPAS.bosque = {
  w: 1280, h: 720, jugador: 'nino',
  escondites: [[668, 438, 84, 46], [520, 322, 96, 30]],
  dibujar: s => PM.arte.dibujarBosque(s),
  libre: PM.libreBosque,
  solidos: [[168, 0, 190, 138], [84, 168, 96, 28]],
  spawns: { inicio: [640, 690, 'up'] },
  amb: 'bosque',
  musica: '01_pesadilla_bosque',
  luz: () => ({ a: 0.74, color: 0x04060e, r: 115, luces: [[700, 560, 90], [480, 260, 70], [260, 150, 60]] }),
  niebla: 10,
  npcs: [
    { id: 'gabriel', k: 'gabriel', x: 640, y: 610, dir: 'up', solido: false, si: () => !f('gabriel_corrio') },
    GABRIEL_MINA,
  ],
  inter: [
    { x: 790, y: 436, w: 36, h: 28, fn: c => c.decir('Un tenis blanco, chiquito, hundido en el lodo.', L('nino', '¿Gabriel? ¡Se te cayó un tenis!'), 'Nadie contesta.') },
  ],
  disparadores: [
    { id: 'susurro', una: true, x: 560, y: 250, w: 260, h: 110, si: () => f('gabriel_corrio'), fn: async c => {
      c.sonido('latido');
      await c.decir(L('gabriel', 'Mateo... ven.'), L('nino:miedo', '¡Gabriel! ¿Dónde estás?'), 'La voz viene de más arriba. De la mina.');
    } },
    { id: 'mina', una: true, x: 170, y: 100, w: 240, h: 150, si: () => f('gabriel_corrio'), fn: async c => {
      const j = c.jugador;
      const g = c.npc('gabriel_mina') || c.escena.crearNPC(GABRIEL_MINA);
      j.mirarHacia(g.x, g.y);
      await c.decir(L('nino', '¡Gabriel! Ya vámonos. Mamá nos va a matar.'));
      g.setDir('down');
      await c.esperar(400);
      await c.decir(L('gabriel', 'Hay alguien adentro, Mateo.'), L('gabriel', 'Está llorando.'));
      g.setDir('up');
      c.sonido('latido'); await c.esperar(700);
      // la criatura sale de la mina: cinemática y, sin respiro, el combate
      c.musica(null, 0, true); c.ambiente(null);
      await PM.cineMina(c.escena);
      await c.combate({ heroe: { n: 'Mateo, 10 años', pv: 24, max: 24 }, minimo: 4, guion: tutorialCombate });
      await c.negro(true, 150);
      await c.decir('Algo frío le toca el brazo. Arde como una quemada.');
      c.ambiente(null);
      c.musica(null, 0, true); // la bitácora pide cortar de golpe al despertar
      c.sonido('susto');
      await c.esperar(1500);
      await c.decir(
        L('elena', '¡Mateo! ¡Mateo, mírame!'),
        L('elena', '¿Dónde está tu hermano? ¿¡Dónde está Gabriel!?'),
        L('nino:miedo', '...Se lo llevó.'),
      );
      await c.esperar(800);
      c.set('prologo_fin');
      await c.tarjeta('Capítulo 1', 'El regreso', 3200);
      c.irA('carretera', 'inicio');
    } },
  ],
  alEntrar: async c => {
    if (f('gabriel_corrio')) return;
    const g = c.npc('gabriel');
    await c.decir(
      L('nino', '¡Gabriel! ¡Ya, en serio! Si mamá se entera...'),
      L('gabriel:sonrisa', '¡Nomás tantito! ¡A que no me alcanzas!'),
    );
    await g.mover(640, 560, 70);
    await g.mover(780, 500, 70);
    await g.mover(810, 430, 70);
    await g.desvanecer(500);
    g.quitar();
    c.set('gabriel_corrio');
    if (!c.npc('gabriel_mina')) c.escena.crearNPC(GABRIEL_MINA);
    await c.decir(L('nino', '¡Gabriel! ¡Espérame!'));
  },
};

// ---------- Carretera ----------
PM.MAPAS.carretera = {
  w: 1280, h: 720,
  dibujar: s => {
    PM.arte.dibujarCarretera(s);
    s.conos = [];
    if (!f('reten_ok')) for (let x = 576; x <= 704; x += 32) s.conos.push(PM.arte.pz(s, 'cono', x, 338));
  },
  libre: (x, y) => x >= 400 && x <= 900,
  solidos: [[400, 600, 116, 44], [756, 330, 114, 40], [474, 352, 52, 10], [744, 558, 16, 10], [536, 326, 208, 12, () => !f('reten_ok')],
    [524, 112, 12, 8], [524, 462, 12, 8], [744, 242, 12, 8], [870, 512, 22, 8], [890, 600, 40, 10]],
  spawns: { inicio: [470, 690, 'up'], norte: [640, 40, 'down'] },
  musica: () => f('noche') ? null : '04_carretera',
  amb: () => f('noche') ? 'noche' : 'tarde',
  luz: () => f('noche') ? { a: 0.82, color: 0x060914, r: f('linterna_ok') ? 120 : 70, luces: [] } : null,
  salidas: [{ x: 560, y: 0, w: 160, h: 14, a: 'entrada', sp: 'sur' }],
  lugares: [{ t: 'Filtro sanitario', x: 520, y: 290, w: 360, h: 100 }],
  npcs: [
    { id: 'guardia', k: 'guardia', x: 690, y: 362, dir: 'down', hablar: async (c, a) => {
      if (f('reten_ok')) return c.decir(L('guardia', 'Pásele, joven. Y ya sabe: de noche, nada de monte.'));
      await c.decir(L('guardia', '¡Buenas tardes! Filtro sanitario. Permítame tantito.'));
      a.pose(PM.POSES.guardia.alt);
      c.sonido('menu');
      await c.esperar(700);
      await c.decir(L('guardia', 'Treinta y seis punto cuatro. Está bien.'), L('guardia', '¿A qué viene a Pueblo Milagro? Ahorita no estamos dejando pasar a turistas.'));
      a.setDir('down');
      const r = await c.elegir('¿Qué le digo?', ['Vengo a ver la casa de mi mamá.', 'Soy de aquí. Me llamo Mateo Álvarez.']);
      if (r === 0) await c.decir(L('guardia', '¿Y quién es su mamá, si se puede saber?'), L('mateo:triste', 'Elena Vargas. Era la doctora de la clínica. Murió hace tres semanas.'));
      await c.decir(L('guardia', 'Déjeme ver la lista de visitantes...'));
      a.pose(PM.POSES.guardia.alt);
      await c.esperar(600);
      await c.decir(
        L('guardia', 'Aquí está. "Mateo Álvarez Vargas." Con la fecha de hoy.'),
        L('mateo:miedo', '¿Cómo que con la fecha de hoy? Yo no le avisé a nadie que venía.'),
        L('guardia', 'Pues alguien sí, joven. Aquí lo tenemos apuntado.'),
        L('guardia', 'Usted era un chamaquito cuando se fueron. Lo siento mucho por la doctora.'),
        L('guardia', 'Pásele. Nomás una cosa: no ande de noche por el monte. Se ha perdido gente.'),
      );
      a.setDir('down');
      c.pista('lista');
      c.set('reten_ok');
      for (const k of c.escena.conos) c.escena.tweens.add({ targets: k, x: k.x < 640 ? 548 : 730, duration: 500 });
    } },
  ],
  inter: [
    { x: 470, y: 330, w: 60, h: 34, fn: c => c.decir('"FILTRO SANITARIO. Uso obligatorio de cubrebocas. Pueblo Milagro te cuida."') },
    { x: 404, y: 640, w: 108, h: 18, fn: c => c.decir('En la pared del paradero hay un cartel medio despegado:', '"SE BUSCA. Hilario Méndez, 17 años. Visto por última vez el 3 de septiembre rumbo al monte."', L('mateo', 'Septiembre. Este mes.')) },
    { x: 738, y: 550, w: 28, h: 22, fn: c => c.decir('Un mojón blanco: "Km 47. Pueblo Milagro 2 km."') },
  ],
  disparadores: [
    { id: 'radio', una: true, x: 700, y: 240, w: 200, h: 90, si: () => f('reten_ok'), fn: async c => {
      c.sonido('menu');
      await c.decir('En la caseta, un radio de pilas truena.', 'Una voz de hombre, muy clara: "Ya llegó."', 'Luego, estática.');
      await c.decir(L('mateo', '...'));
      c.pista('radio');
    } },
    { id: 'alto', una: true, x: 556, y: 336, w: 168, h: 30, si: () => !f('reten_ok'), fn: c => c.decir(L('guardia', '¡Joven! Espérese tantito. Tiene que pasar por el filtro.')) },
  ],
  alEntrar: async (c, sp) => {
    if (f('llegada')) return;
    c.set('llegada');
    const s = c.escena;
    // despertar en el autobús, todavía en negro
    c.ambiente(null);
    await c.decir('Ruido de motor. Un bache.', L('mateo:miedo', '...!'), 'Mateo despierta en el autobús, apretándose el brazo izquierdo. Le arde, como esa noche.');
    await c.decir(L('mateo', 'Busco mis pastillas en la mochila.'));
    await c.dar('frasco');
    await c.decir(L('mateo:triste', 'Vacío. Desde que se acabaron volvieron los sueños.'), L('mateo', 'Y cada vez llego más lejos en el bosque.'),
      'Hace tres semanas fue el velorio de mamá. Al guardar sus cosas, Mateo encontró sus cuadernos de aquellos años.', 'En una hoja suelta había una frase que no lo deja dormir: "Lo que se llevó a Gabriel no lo mató."');
    c.ambiente('tarde');
    const bus = PM.arte.pz(s, 'camion', 640, 640);
    c.jugador.setDir('down');
    await c.negro(false, 1500);
    await c.decir('El camión se da la vuelta. El chofer no quiso subir hasta el pueblo: "Hasta aquí, joven. Allá arriba no dejan pasar."');
    await new Promise(r => s.tweens.add({ targets: bus, y: 940, duration: 2400, ease: 'Quad.easeIn', onComplete: r }));
    bus.destroy();
    c.jugador.setDir('up');
    await c.decir(
      L('mateo', 'Pueblo Milagro, dos kilómetros.'),
      L('mateo', 'Veinte años sin venir. Mamá nunca quiso que regresara.'),
      'Pulsa Z, Espacio o Enter para examinar y hablar. X abre tus cosas. En el teléfono usa los botones de la derecha.',
    );
  },
};

// ---------- Entrada del pueblo ----------
PM.MAPAS.entrada = {
  w: 1280, h: 720,
  dibujar: s => {
    PM.arte.dibujarEntrada(s);
    PM.arte.papelPicado(s, 520, 330, 760, 330, 3000, 12);
    PM.arte.papelPicado(s, 520, 352, 760, 352, 3000, 16);
  },
  npcs: [
    { id: 'cofrade_arco', k: 'cofrade', x: 492, y: 430, dir: 'right', si: () => !f('noche'), hablar: async (c, a) => {
      await c.decir(L('cofrade', 'Buenas tardes. ¿Le gusta? Lo colgamos hoy.'), L('cofrade', 'Este año sí hay fiesta, aunque sea poquita. San Miguel no entiende de pandemias.'));
      if (!f('hablo_cofrade_arco')) { c.set('hablo_cofrade_arco'); await c.decir(L('mateo', '¿Y el virus?'), L('cofrade', 'El santo nos cuida. Siempre nos ha cuidado.'), L('cofrade', 'Nomás pide que uno ponga de su parte.')); }
    } },
    { id: 'chuy', k: 'chuy', x: 300, y: 200, dir: 'down', si: () => !f('noche'), hablar: async (c, a) => {
      if (f('hablo_chuy')) return c.decir(L('chuy', 'Ándale, mijo. Aquí estoy para lo que se te ofrezca. Tu papá hubiera querido.'));
      a.pose(PM.POSES.chuy.alt);
      await c.decir(
        L('chuy', '¿Tú eres...? No me digas. Tienes los ojos de tu papá.'),
        L('chuy', 'Soy Jesús, Chuy. Tu papá y yo fuimos compadres. Yo te cargué en tu bautizo, ¿cómo ves?'),
        L('mateo', 'No me acuerdo. Perdón.'),
        L('chuy', 'Qué te vas a acordar. Estabas bien chiquito.'),
        L('mateo', 'Don Chuy... ¿usted sabe por qué se fue mi papá?'),
        L('chuy', 'Pal norte, mijo. Como tantos.'),
        L('chuy', 'Nomás que... la última noche vino a verme. Me dio un abrazo muy largo. Se despidió como quien ya no va a volver.'),
        L('chuy', 'Yo pensé que era por el viaje. Pero nunca me habló. Ni una carta. Y éramos como hermanos.'),
      );
      a.setDir('down');
      await c.decir('Don Chuy te abraza. Es un abrazo largo. Demasiado largo.');
      c.set('hablo_chuy');
      c.pista('chuy');
    } },
  ],
  libre: (x, y) => (y > 200 && x > 360 && x < 920) || (y >= 172 && y <= 216 && x > 150 && x < 1130) || (x > 548 && x < 716),
  solidos: [[236, 90, 128, 72], [410, 70, 120, 92], [738, 64, 148, 98], [922, 84, 136, 78], [486, 424, 14, 8], [292, 192, 16, 10],
    [520, 402, 48, 20], [712, 402, 48, 20], [784, 436, 72, 38], [534, 254, 12, 8], [734, 614, 12, 8],
    [404, 512, 32, 10], [874, 592, 32, 10], [444, 292, 32, 10], [864, 272, 32, 10], [552, 684, 14, 8], [718, 214, 16, 8], [410, 632, 40, 10], [880, 372, 40, 10]],
  spawns: { inicio: [640, 700, 'up'], sur: [640, 700, 'up'], norte: [640, 40, 'down'] },
  musica: () => f('noche') ? null : '05_entrada',
  amb: () => f('noche') ? 'noche' : 'tarde',
  luz: () => f('noche') ? { a: 0.84, color: 0x060914, r: f('linterna_ok') ? 120 : 70, luces: [[820, 450, 80]] } : null,
  salidas: [{ x: 560, y: 0, w: 160, h: 14, a: 'plaza', sp: 'sur' }, { x: 560, y: 708, w: 160, h: 12, a: 'carretera', sp: 'norte' }],
  lugares: [{ t: 'Entrada de Pueblo Milagro', x: 540, y: 320, w: 200, h: 100 }],
  inter: [
    { x: 782, y: 470, w: 76, h: 24, fn: async c => {
      if (tiene('estampita')) return c.decir('Las veladoras siguen encendidas. Alguien viene a cambiarlas todos los días.');
      await c.decir('Una capillita de San Miguel Arcángel. Las veladoras están recién prendidas y los cempasúchiles son frescos.', 'A los pies del santo hay estampitas para quien quiera llevarse una.');
      await c.dar('estampita');
      await c.decir(L('mateo', 'Mamá decía que San Miguel cuidaba el pueblo. Nunca supe de qué.'));
    } },
    { x: 504, y: 140, w: 34, h: 40, fn: c => c.decir('Un cartel deslavado pegado en la pared:', '"GRANDES FIESTAS PATRONALES EN HONOR A SAN MIGUEL ARCÁNGEL. Septiembre del 2000."', L('mateo', 'Tiene veinte años aquí. Nadie lo quitó.')) },
  ],
  alEntrar: async c => {
    if (f('entrada_vista')) return;
    c.set('entrada_vista');
    await c.decir(L('mateo', 'Pueblo Milagro.'), L('mateo', 'El arco sigue igual. Lo recordaba más grande.'));
  },
};

// ---------- La casa: sala y cocina ----------
const muros = [[0, 0, 640, 62], [0, 0, 16, 236], [0, 292, 16, 68], [0, 344, 296, 16], [344, 344, 296, 16]];
PM.MAPAS.sala = {
  w: 640, h: 360,
  dibujar: s => {
    PM.arte.dibujarSala(s);
    if (f('vela')) s.add.image(77, 56, 'luz').setScale(1.6).setTint(0xffa040).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD).setDepth(9600);
    if (f('domingo')) {
      // la canasta de la cofradía, junto a la puerta: pan dulce, un termo de café y una nota
      const g = s.add.graphics().setDepth(330);
      g.fillStyle(0x6a4424).fillRoundedRect(352, 314, 26, 14, 3);
      g.lineStyle(1, 0x3e2612).strokeRoundedRect(352, 314, 26, 14, 3);
      g.lineStyle(2, 0x6a4424).beginPath(); g.arc(365, 316, 10, Math.PI, 0); g.strokePath();
      g.fillStyle(0xd9a25a).fillEllipse(359, 314, 9, 5).fillStyle(0xe8c070).fillEllipse(368, 313, 8, 5);
      g.fillStyle(0x8a3aa8).fillRect(372, 309, 4, 8);
      g.fillStyle(0xf0ead8).fillRect(355, 318, 8, 5);
    }
  },
  solidos: [...muros, [624, 0, 16, 140], [624, 204, 16, 156], [44, 62, 56, 34], [202, 62, 36, 38], [62, 166, 112, 30], [290, 188, 60, 54], [420, 60, 176, 44]],
  spawns: { inicio: [320, 326, 'up'], puerta: [320, 326, 'up'], recamara: [600, 172, 'left'], patio: [40, 264, 'right'] },
  musica: '08_casa_elena',
  amb: 'interior',
  luz: () => ({ a: f('noche') ? 0.86 : 0.62, color: 0x0b0a12, r: f('linterna_ok') ? 125 : 70,
    luces: [[330, 100, f('noche') ? 50 : 120], ...(f('vela') ? [[77, 60, 130]] : [])] }),
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'plaza', sp: 'casa', si: () => !f('domingo') }, { x: 628, y: 140, w: 12, h: 64, a: 'recamara', sp: 'puerta' }, { x: 0, y: 236, w: 10, h: 56, a: 'patio', sp: 'casa' }],
  disparadores: [
    // domingo: la canasta y, por ahora, el fin de lo construido
    { id: 'sala_domingo_puerta', x: 296, y: 334, w: 48, h: 22, si: () => f('domingo'), fn: async c => {
      if (!f('canasta_vista')) { c.jugador.sprite.body.reset(c.jugador.x, 318); return c.decir(L('mateo', 'Hay algo en el piso, junto a la puerta.')); }
      await c.negro(true, 900);
      await c.tarjeta('Continuará', 'La misa del domingo está en construcción', 3000, false);
      PM.guardar();
      PM.mostrarTitulo();
      c.negro(false, 800);
    } },
  ],
  inter: [
    { x: 348, y: 300, w: 36, h: 30, si: () => f('domingo'), fn: async c => {
      if (f('canasta_vista')) return c.decir('La canasta de la cofradía. El pan sigue tibio.');
      await c.decir('Una canasta de mimbre. Alguien la metió por debajo de la puerta... o abrió la puerta.', 'Adentro hay pan dulce, un termo de café todavía caliente y un listón morado amarrado al asa.');
      await c.decir('Hay una nota, con letra bonita:', '"Bienvenido a casa. Tus hermanos de la Cofradía de San Miguel."', '"Misa de diez. Te guardamos tu lugar."');
      await c.decir(L('mateo', '¿Mis hermanos?'), L('mateo:triste', 'Yo solo tuve un hermano.'));
      c.set('canasta_vista'); c.pista('canasta');
    } },
    { x: 40, y: 50, w: 72, h: 50, fn: async c => {
      if (f('vela')) return c.decir('La veladora sigue encendida. La Virgen mira hacia la puerta.');
      if (!tiene('cerillos')) return c.decir('Un altar pequeño: una estampa de la Virgen, un crucifijo, un rosario y una veladora apagada.', 'Está demasiado oscuro para ver qué más hay.');
      const r = await c.elegir('¿Prender la veladora con los cerillos?', ['Sí', 'No'], null);
      if (r) return;
      c.set('vela');
      c.sonido('puerta');
      c.escena.add.image(77, 56, 'luz').setScale(1.6).setTint(0xffa040).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD).setDepth(9600);
      await c.decir('La llama tiembla y luego se queda quieta.', 'Recargada contra la Virgen hay una fotografía.');
      await c.dar('foto');
      await c.decir(L('mateo:triste', 'Es la última foto que nos tomamos los cuatro.'), L('mateo', 'Atrás tiene algo escrito.'));
      await c.leer('foto');
      await c.decir(L('mateo', '"Donde nadie barría"...'));
    } },
    { x: 170, y: 36, w: 96, h: 34, fn: c => c.decir('Fotos de la familia. En la de papá y mamá, alguien recortó con tijeras la cara de papá.', L('mateo:triste', 'Mamá nunca me habló de él. Solo decía que se fue al otro lado y nos olvidó.')) },
    { x: 296, y: 36, w: 68, h: 34, fn: async c => {
      if (!f('noche')) return c.decir('Por la ventana se ve la plaza. Ya empieza a oscurecer.');
      await c.decir('Por la ventana: velas. Una procesión cruza la plaza rumbo a la iglesia.', 'Y junto al kiosco hay alguien pequeño, con una sudadera amarilla.');
      await c.decir(L('mateo:miedo', 'No.'));
    } },
    { x: 420, y: 60, w: 70, h: 54, fn: async c => {
      if (tiene('cerillos')) return c.decir('La estufa. El tanque de gas lleva veinte años vacío.');
      await c.decir('En el cajón de la estufa hay una caja de cerillos.');
      await c.dar('cerillos');
    } },
    { x: 500, y: 60, w: 116, h: 54, fn: c => c.decir('La llave del agua tose aire.', 'En la alacena hay un frasco de chiles en vinagre de hace veinte años. Mejor no.') },
    { x: 268, y: 36, w: 22, h: 34, fn: async c => {
      await c.decir('Un diploma enmarcado: "Constancia de Servicio Social. Pasante de Medicina Elena Vargas. Centro de Salud de Pueblo Milagro, 1989."');
      await c.decir(L('mateo:triste', 'Mamá llegó aquí a hacer su servicio. Un año, decía. Se quedó once.'));
      c.pista('constancia');
    } },
    { x: 198, y: 60, w: 44, h: 52, fn: c => c.decir('Una tele de antena de conejo. La pantalla apagada refleja la sala...', L('mateo:miedo', '...y por un segundo juraría que había alguien sentado en el sillón.')) },
    { x: 58, y: 160, w: 132, h: 46, fn: c => c.decir('Mamá tapó los muebles con sábanas antes de irnos.', L('mateo', 'Como si pensara volver.')) },
    { x: 284, y: 176, w: 72, h: 74, fn: c => c.decir('Cuatro sillas. A una le cortaron las patas para que Gabriel alcanzara la mesa.') },
  ],
  alEntrar: async c => {
    if (f('casa_vista')) return;
    c.set('casa_vista');
    await c.decir(L('mateo', 'Huele a encierro.'), L('mateo:triste', 'Todo está igual que esa noche. Mamá no se llevó casi nada.'));
    await c.esperar(400);
    await c.decir(L('mateo', 'La vecina me dio el pésame por mamá. Y el guardia. Y el de la cofradía.'), L('mateo:miedo', 'Yo no se lo dije a nadie aquí.'));
    c.pista('anciana');
  },
};

// ---------- La recámara ----------
PM.MAPAS.recamara = {
  w: 640, h: 360,
  dibujar: s => PM.arte.dibujarRecamara(s, tiene('cuaderno')),
  // la puerta de la recámara está en la pared izquierda: es la misma que en la sala está a la derecha
  solidos: [[0, 0, 640, 62], [0, 0, 16, 140], [0, 204, 16, 156], [0, 344, 640, 16], [624, 0, 16, 360], [234, 62, 48, 38], [390, 62, 62, 36], [62, 256, 56, 74], [522, 126, 56, 74], [588, 130, 22, 20], [420, 290, 40, 22]],
  spawns: { inicio: [44, 172, 'right'], puerta: [44, 172, 'right'], cama: [550, 232, 'down'] },
  musica: '08_casa_elena',
  amb: 'interior',
  luz: () => ({ a: f('noche') ? 0.88 : 0.66, color: 0x0a0b16, r: f('linterna_ok') ? 125 : 65, luces: [[325, 80, 100]] }),
  salidas: [{ x: 0, y: 140, w: 12, h: 64, a: 'sala', sp: 'recamara' }],
  inter: [
    { x: 216, y: 40, w: 84, h: 64, fn: async c => {
      if (tiene('linterna')) return c.decir('Ropa de niño doblada. Huele a naftalina.');
      await c.decir('En el ropero, entre la ropa de niño, está mi linterna de explorador.');
      await c.dar('linterna');
      if (tiene('pilas')) { c.set('linterna_ok'); return c.decir(L('mateo', 'Las pilas viejas están sulfatadas. Le pongo las de la tienda.'), 'La linterna prende.'); }
      await c.decir(L('mateo', 'No prende. Las pilas están sulfatadas.'), L('mateo', 'En la tienda de la plaza deben tener.'));
    } },
    { x: 376, y: 40, w: 90, h: 60, fn: c => c.decir('Juguetes: un trompo sin cuerda, un camioncito de volteo, una pelota ponchada y un dinosaurio de plástico.', L('mateo', 'El camioncito era de Gabriel. No dejaba que nadie lo tocara.')) },
    { x: 140, y: 30, w: 70, h: 40, fn: async c => {
      if (tiene('dibujo')) return c.decir('Más dibujos de crayón: el kiosco, la iglesia, mamá con su bata blanca.');
      await c.decir('Dibujos de Gabriel pegados con cinta. Uno no es como los otros.');
      await c.dar('dibujo');
      await c.decir('Cuatro figuras tomadas de la mano frente a la casa.', 'Detrás de los árboles hay una quinta figura, muy alta. Mucho más alta que la casa.');
    } },
    { x: 476, y: 30, w: 70, h: 40, fn: c => c.decir('Dibujos de Gabriel: el kiosco, la iglesia, mamá con su bata blanca.', 'En la esquina de uno escribió, con letra chueca: "MATEO Y YO SIEMPRE".') },
    { x: 296, y: 36, w: 60, h: 34, fn: c => f('noche') ? c.decir('La luna ilumina la plaza vacía. Las campanas ya no suenan.') : c.decir('Por la ventana se ve el monte. El cielo empieza a ponerse morado.') },
    { x: 510, y: 104, w: 80, h: 116, fn: c => c.decir(L('mateo', 'Mi cama. Era más grande en mi memoria.')) },
    { x: 580, y: 112, w: 40, h: 44, fn: c => c.decir('Una vela consumida y un despertador parado a las 3:15.') },
    { x: 296, y: 318, w: 48, h: 26, fn: async c => {
      await c.decir('La puerta del cuarto de mamá y papá. Cerrada con llave.');
      if (tiene('llave')) await c.decir('La llave vieja no entra. Esta chapa es más chica.');
      await c.decir(L('mateo:triste', 'Nunca nos dejaban entrar. Ni de niños.'));
    } },
    { x: 412, y: 270, w: 56, h: 50, fn: c => c.decir('Mi escritorio. Cuadernos de la primaria y crayones sin punta.', L('mateo', 'Aquí hacía la tarea mientras Gabriel me jalaba la silla.')) },
    { x: 50, y: 220, w: 80, h: 124, fn: async c => {
      if (tiene('cuaderno')) return c.decir('El hueco bajo el mosaico está vacío.');
      if (!f('pista_foto')) return c.decir('La cama de Gabriel. La cobija verde y su osito siguen ahí, como él los dejó.');
      await c.decir(L('mateo', '"Donde nadie barría"... Debajo de la cama.'));
      if (!f('linterna_ok')) { c.set('mosaico_oscuro'); return c.decir('Está demasiado oscuro allá abajo. No se ve nada.', L('mateo', 'Necesito una linterna que sirva.')); }
      c.jugador.setDir('left');
      await c.decir('Con la linterna se ve un mosaico flojo, con las orillas rayadas.');
      if (!tiene('desarmador')) { c.set('mosaico_atorado'); return c.decir('Está encajado. No sale con las uñas.', L('mateo', 'Papá tenía una caja de herramientas en el cuarto del patio.')); }
      c.sacudir(200, 0.004);
      await c.esperar(400);
      await c.decir('Con el desarmador haces palanca. El mosaico se levanta.', 'Debajo, envuelto en una bolsa de plástico, hay un cuaderno.');
      await c.dar('cuaderno');
      if (c.escena.baldosa) c.escena.baldosa.setTexture('cs_baldosa_a');
      await c.decir(L('mateo:miedo', 'Es la letra de mamá.'));
      await c.leer('cuaderno');
      await c.decir(L('mateo:miedo', '¿Que yo todavía lo escucho...?'));
      c.sonido('campana');
      c.sacudir(600, 0.003);
      c.set('noche');
      c.ambiente('noche');
      await c.esperar(1200);
      await c.decir('Afuera empiezan a sonar las campanas de San Miguel.', 'Nadie toca a misa a esta hora.');
      await c.decir(L('mateo', '¿Ya es de noche? ¿Cuánto tiempo estuve aquí?'));
      c.pista('cuaderno');
    } },
  ],
  alEntrar: async (c, sp) => {
    if (f('regreso_monte') && !f('sabado_fin')) {
      // fin del sábado: Mateo en su cama, sin poder dormir
      await c.negro(false, 1500);
      await c.decir('El mayordomo te dejó en la puerta. "Descanse, joven. Mañana platicamos."', 'No le dijiste dónde vivías. No hizo falta.');
      await c.decir(L('mateo', 'No puedo dormir.'), L('mateo', 'Mamá trabajaba en la clínica. Faltan los expedientes del ochenta. La enfermera huyó de mí.'),
        L('mateo:miedo', 'Y en el pueblo sabían que yo venía.'), L('mateo:triste', 'La clínica abre hasta el lunes.'), L('mateo', 'Mañana voy a ver qué más esconde este pueblo.'));
      c.set('sabado_fin');
      PM.estado.pv = PM.PV_MAX; // dormir cura
      PM.guardar();
      await c.negro(true, 1500);
      await c.decir('Ya casi amanece cuando por fin se queda dormido.');
      c.irA('fiesta2000', 'inicio');
      return;
    }
    if (f('pesadilla2') && !f('domingo')) {
      // domingo temprano: despierta de la fiesta
      c.set('domingo'); c.set('noche', false);
      await c.negro(false, 1200);
      await c.tarjeta('Domingo', 'Capítulo 1 · El regreso', 2600, false);
      await c.decir(L('mateo:miedo', '...'), L('mateo', 'La fiesta. Otra vez soñé con la fiesta.'),
        L('mateo:triste', 'Papá cargaba a Gabriel en los hombros. Y hablaba con ese señor. El mayordomo.'),
        L('mateo', 'Nunca me había acordado de eso.'));
      c.pista('fiesta');
      PM.guardar();
      return;
    }
    if (f('recamara_vista')) return;
    c.set('recamara_vista');
    await c.decir(L('mateo:triste', 'Nuestro cuarto.'));
  },
};

// ---------- El patio de atrás ----------
PM.MAPAS.patio = {
  w: 640, h: 360,
  dibujar: s => {
    PM.arte.dibujarPatio(s);
    if (f('domingo')) {
      // huellas de pies descalzos: del tendedero a la puerta de la cocina, y no regresan
      const g = s.add.graphics().setDepth(5);
      for (let i = 0; i < 15; i++) {
        const t = i / 14, x = 340 + t * 270, y = 226 + t * 40 + (i % 2 ? 5 : -5);
        g.fillStyle(0x1c120a, 0.8).fillEllipse(x, y, 8, 5).fillEllipse(x + 5, y - 3, 2, 2).fillEllipse(x + 5, y + 2, 2, 2);
      }
    }
  },
  solidos: [[0, 0, 640, 62], [0, 0, 14, 360], [0, 346, 640, 14], [624, 0, 16, 236], [624, 292, 16, 68],
    [44, 112, 60, 38], [182, 60, 56, 48], [546, 62, 28, 34], [540, 158, 40, 28], [296, 200, 8, 14], [358, 200, 8, 14], [452, 318, 36, 16], [104, 80, 34, 12]],
  spawns: { inicio: [596, 264, 'left'], casa: [596, 264, 'left'] },
  musica: '08_casa_elena',
  amb: () => f('noche') ? 'noche' : 'tarde',
  luz: () => ({ a: f('noche') ? 0.84 : 0.45, color: 0x0b0a16, r: f('linterna_ok') ? 120 : 75, luces: [] }),
  salidas: [{ x: 630, y: 236, w: 10, h: 56, a: 'sala', sp: 'patio' }],
  inter: [
    { x: 420, y: 222, w: 90, h: 50, si: () => f('domingo'), fn: async c => {
      await c.decir('Huellas en la tierra. Pies descalzos, chiquitos. De niño.', 'Salen del tendedero y van hasta la puerta de la cocina.', 'No hay huellas de regreso.');
      if (!f('huellas_vistas')) { c.set('huellas_vistas'); c.pista('huellas'); await c.decir(L('mateo:miedo', 'Anoche no estaban.')); }
    } },
    { x: 180, y: 96, w: 60, h: 24, fn: async c => {
      if (tiene('desarmador')) return c.decir('El cuarto de herramientas. Huele a aceite viejo.');
      await c.decir('El cuarto de herramientas de papá. La puerta está hinchada por la humedad.', 'Empujas con el hombro. Cede.');
      c.sonido('puerta'); c.set('desarmador_ok');
      if (c.escena.herramientas) c.escena.herramientas.setTexture('c1_cuarto_herr_a');
      await c.decir('En la repisa hay una caja de metal. Adentro: martillo, pinzas, clavos oxidados y un desarmador de mango amarillo.');
      await c.dar('desarmador');
      await c.decir(L('mateo:triste', 'Papá me enseñó a usarlo. Es lo único que recuerdo que me enseñó.'));
    } },
    { x: 292, y: 168, w: 78, h: 50, fn: async c => {
      if (f('vio_sudadera')) return c.decir('La sudadera amarilla sigue en el tendedero. No te atreves a tocarla otra vez.');
      await c.decir('En el tendedero cuelga una sola prenda: una sudadera amarilla de niño.', 'Está limpia. Seca. Huele a jabón.');
      c.sonido('latido'); c.destello('rgba(255,220,120,.18)', 600); c.sacudir(400, 0.004);
      await c.decir(L('mateo:miedo', 'Es la de Gabriel. La que traía esa noche.'), L('mateo:miedo', 'Aquí no vive nadie desde hace veinte años.'));
      c.set('vio_sudadera'); c.pista('sudadera');
    } },
    { x: 530, y: 140, w: 60, h: 50, fn: c => c.decir('El lavadero. Hay agua en la pileta, verde y quieta.') },
    { x: 40, y: 100, w: 70, h: 54, fn: c => c.decir('El gallinero de mamá. La puerta cuelga abierta. Solo quedan plumas.', L('mateo', 'Gabriel les ponía nombre a todas.')) },
    { x: 540, y: 50, w: 40, h: 50, fn: c => c.decir('El tinaco. Está oxidado y vacío.') },
  ],
  alEntrar: async c => {
    if (f('patio_visto')) return;
    c.set('patio_visto');
    await c.decir(L('mateo', 'El patio.'), 'El celular vibra en tu bolsillo. Aquí sí hay señal.', 'Un mensaje de voz de hace tres semanas, de la funeraria de la ciudad:');
    await c.decir(L('telefono', '"...le confirmamos que la cremación de la señora Elena Vargas se realizó conforme a lo acordado. Las cenizas están a su disposición..."'), L('mateo:triste', '...'));
  },
};

// ---------- Casa de la tía Chayo ----------
PM.MAPAS.casa_tia = {
  w: 640, h: 360,
  dibujar: s => PM.arte.dibujarCasaTia(s),
  solidos: [[0, 0, 640, 62], [0, 0, 16, 360], [624, 0, 16, 360], [0, 344, 296, 16], [344, 344, 296, 16],
    [84, 64, 52, 34], [214, 62, 32, 36], [520, 60, 104, 42], [290, 188, 60, 54], [100, 238, 20, 12]],
  spawns: { inicio: [320, 326, 'up'], puerta: [320, 326, 'up'] },
  musica: null,
  amb: 'interior',
  luz: () => ({ a: 0.55, color: 0x0b0a12, r: 80, luces: [[110, 70, 90], [400, 90, 110]] }),
  brillos: () => [[118, 62, 40, 0xffa040]],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'plaza', sp: 'tia' }],
  npcs: [
    { id: 'tia', k: 'tia', x: 440, y: 200, dir: 'left', hablar: async (c, a) => {
      if (tiene('llave_nueva')) return c.decir(L('tia', 'Ya tienes tu llave. ¿Qué más quieres?'));
      await c.decir(
        L('tia', 'Mateo.'),
        L('mateo', 'Tía Chayo.'),
        L('tia', 'Te pareces a él. Qué lástima.'),
        L('mateo', 'Vengo por la llave de la casa. La vecina dice que usted la tiene.'),
        L('tia', 'Veinte años. Veinte años sin una llamada, ¿y vienes por la llave?'),
      );
      a.pose(PM.POSES.tia.alt);
      await c.decir(
        L('tia', 'Tu papá fue un cobarde. Se fue pal otro lado y los dejó. Eso es todo lo que hay que saber de él.'),
        L('tia', 'Y tu mamá... Dios la perdone. Se metía en lo que no le importaba, allá en el centro de salud. Preguntando, escarbando.'),
        L('mateo', '¿Escarbando qué?'),
        L('tia', 'Lo que no se escarba, mijo.'),
      );
      a.setDir('left');
      await c.dar('llave_nueva');
      await c.decir(L('tia', 'Y llévate esto también. Ya no lo quiero en mi casa.'));
      await c.dar('giros');
      await c.decir(L('tia', 'Lo que mandaba tu papá del norte, los primeros años. Por si quieres saber cuánto valían ustedes.'), L('tia', 'Ahora vete. Ya va a oscurecer.'));
      c.pista('tia');
    } },
  ],
  inter: [
    { x: 80, y: 48, w: 60, h: 52, fn: async c => {
      await c.decir('El altar de la tía. Una veladora encendida, flores de plástico, un rosario.', 'Y una foto de papá, joven, con un listón negro en la esquina.');
      await c.decir(L('mateo', 'Como a los muertos.'));
      await c.decir(L('tia', 'No la toques.'), L('mateo', '¿Por qué tiene a mi papá en su altar?'), L('tia', '...Porque es mi hermano. Y uno reza por los que andan lejos.'));
      c.pista('altar_tia');
    } },
    { x: 214, y: 60, w: 34, h: 50, fn: c => c.decir('La tele está prendida sin volumen. Un noticiero: mapas de contagios, cifras en rojo.') },
    { x: 290, y: 176, w: 60, h: 70, fn: c => c.decir('Un solo plato en la mesa. Un solo vaso.') },
  ],
};

// ---------- La orilla del monte (noche del sábado) ----------
PM.MAPAS.orilla = {
  w: 960, h: 540,
  dibujar: s => PM.arte.dibujarOrilla(s),
  libre: PM.libreOrilla,
  solidos: [],
  spawns: { inicio: [920, 466, 'left'] },
  musica: '12_gabriel_fin_capitulo',
  amb: 'bosque',
  luz: () => ({ a: 0.86, color: 0x04060e, r: f('linterna_ok') ? 120 : 70, luces: [] }),
  niebla: 8,
  lugares: [{ t: 'Orilla del monte', x: 600, y: 300, w: 360, h: 240 }],
  npcs: [{ id: 'gabriel', k: 'gabriel', x: 214, y: 128, dir: 'down', solido: false, brilla: 44, si: () => !f('regreso_monte') }],
  disparadores: [
    // primer combate que se puede ganar: un perro del pueblo, mutado por lo que sube del monte
    { id: 'perro', una: true, x: 560, y: 300, w: 240, h: 200, si: () => !f('regreso_monte'), fn: async c => {
      const j = c.jugador;
      c.sonido('latido');
      await c.decir('Algo gruñe entre los árboles.');
      const p = c.crear('perro_o', 'perro', j.x - 120, j.y - 70, 'right');
      p.brilla = 26;
      await p.mover(j.x - 40, j.y - 26, 70);
      j.mirarHacia(p.x, p.y);
      await c.decir(L('mateo:miedo', '¿Un perro...? ¿Qué tiene en la espalda?'));
      const r = await PM.pelear(c, 'perro');
      c.musica('12_gabriel_fin_capitulo', 0.6);
      if (r === 'ganado') {
        p.pose(PM.POSES.perro.echado);
        await c.decir('El perro se queda echado en el camino. Ya no gruñe.', L('mateo:triste', '...Perdóname.'));
        await p.desvanecer(1500); p.quitar();
        c.set('perro_ganado');
      } else if (r === 'huyo') {
        p.quitar();
        await c.decir('Mateo corre camino arriba. Detrás, el perro aúlla, pero no lo sigue.');
      } else {
        p.quitar();
        await c.negro(true, 200); await c.esperar(900);
        await c.negro(false, 900);
        await c.decir('Mateo despierta tirado en el camino. Le arde el brazo. El perro ya no está.', L('mateo:miedo', 'Tengo que encontrar a Gabriel.'));
      }
    } },
    { id: 'orilla', una: true, x: 280, y: 160, w: 220, h: 160, fn: async c => {
      const g = c.npc('gabriel'), j = c.jugador;
      j.mirarHacia(g.x, g.y);
      await c.decir(L('mateo:miedo', 'Gabriel...'), L('gabriel', 'Aquí empieza el camino viejo, Mateo. El de la mina.'));
      g.setDir('up');
      await c.esperar(800);
      await c.decir(L('gabriel', 'Mamá nunca te dijo nada, ¿verdad?'));
      g.setDir('down');
      await c.decir(L('gabriel', 'Ellos tampoco te van a decir.'));
      c.sonido('latido');
      await g.desvanecer(1400); g.quitar();
      c.sacudir(500, 0.006);
      await c.esperar(900);
      c.destello('rgba(180,200,255,.25)', 800);
      await c.decir(L('hombre', '...Mateo.'));
      await c.decir(L('mateo:miedo', '¿Quién está ahí?'), 'Nadie contesta. La voz venía de más arriba. Del monte.');
      c.pista('voz');
      await c.esperar(1200);
      c.sonido('puerta');
      const m = c.crear('mayordomo_o', 'mayordomo', 940, 470, 'left');
      m.brilla = 50;
      await m.mover(Math.min(j.x + 60, 900), Math.max(j.y + 40, 200), 60);
      j.mirarHacia(m.x, m.y);
      await c.decir(L('mayordomo', 'No es hora de andar en el monte, mijo.'), L('mayordomo', 'Ándele. Lo acompaño a su casa.'));
      await c.decir(L('mateo:miedo', '¿Usted vio... vio a un niño?'), L('mayordomo', 'Aquí no hay niños a estas horas, joven Álvarez.'), L('mayordomo', 'Ya no.'));
      c.set('regreso_monte');
      await c.negro(true, 1500);
      c.irA('recamara', 'cama');
    } },
  ],
};

}
