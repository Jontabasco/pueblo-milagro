// ============ Capítulo 1 · Domingo (bloques 12 a 18) ============
// Misa, tianguis, panteón, búsqueda de Kevin (combate), escuela, novena y madrugada del lunes.
// Usa los ayudantes de mapas.js (f, fv, tiene, L, plazaSolidos) y agrega lo del domingo a mapas existentes.
{
const L = (q, t) => { const [h, c] = q.split(':'); return { q: h, c: c || 'neutral', t }; };
const f = k => PM.flag(k), tiene = k => PM.tiene(k);
const domDia = () => f('domingo') && !f('noche');
const img = (s, k, x, y, d = y, ox = 0.5, oy = 1) => s.add.image(x, y, k).setOrigin(ox, oy).setDepth(d);
const c1 = (s, k, x, y, d = y, ox = 0.5, oy = 1) => img(s, 'c1_' + k, x, y, d, ox, oy);
const pb = (s, k, x, y, d = y) => img(s, 'pb_' + k, x, y, d);

// Un salón visto desde arriba con piezas del Capítulo 1 (iglesia, escuela): piso, pared al fondo y puerta abajo al centro
function salon(s, key, pared, piso, w, h, conPuerta = true) {
  if (!s.textures.exists(key)) {
    const tx = s.textures.createCanvas(key, w, h), c = tx.context;
    c.imageSmoothingEnabled = false;
    const src = k => s.textures.get('c1_suelo_' + k).getSourceImage();
    c.fillStyle = c.createPattern(src(piso), 'repeat'); c.fillRect(0, 0, w, h);
    for (let x = 0, i = 0; x < w; x += 96, i++) {
      if (i % 2) { c.save(); c.translate(x + 96, 0); c.scale(-1, 1); c.drawImage(src(pared), 0, 0, 96, 96); c.restore(); }
      else c.drawImage(src(pared), x, 0, 96, 96);
    }
    const gr = c.createLinearGradient(0, 96, 0, 116); gr.addColorStop(0, 'rgba(20,12,8,0.55)'); gr.addColorStop(1, 'rgba(20,12,8,0)');
    c.fillStyle = gr; c.fillRect(0, 96, w, 20);
    const muro = (x, y, ww, hh) => { c.fillStyle = '#3d2c20'; c.fillRect(x, y, ww, hh); c.fillStyle = '#56402e'; c.fillRect(x + 2, y + 2, ww - 4, hh - 4); c.fillStyle = '#2a1e15'; c.fillRect(x + 4, y + 4, ww - 8, hh - 8); };
    muro(0, 0, 16, h); muro(w - 16, 0, 16, h); muro(0, h - 16, w, 16);
    const px = w / 2 - 24;
    if (!conPuerta) { tx.refresh(); img(s, key, 0, 0, -1000, 0, 0); return; }
    c.fillStyle = c.createPattern(src(piso), 'repeat'); c.fillRect(px, h - 16, 48, 16);
    c.fillStyle = 'rgba(15,10,6,0.6)'; c.fillRect(px, h - 16, 48, 16);
    c.fillStyle = '#0c0806'; c.fillRect(px, h - 6, 48, 6); c.fillStyle = '#6b4a2e'; c.fillRect(px - 4, h - 16, 4, 16); c.fillRect(px + 48, h - 16, 4, 16);
    tx.refresh();
  }
  img(s, key, 0, 0, -1000, 0, 0);
}
PM.arte.salon = (...a) => salon(...a);
const murosSalon = (w, h) => [[0, 0, w, 100], [0, 0, 16, h], [w - 16, 0, 16, h], [0, h - 16, w / 2 - 24, 16], [w / 2 + 24, h - 16, w / 2 - 24, 16]];

PM.arte.murosSalon = (...a) => murosSalon(...a);
// ---------- Objetivos del domingo ----------
const objetivoSabado = PM.objetivo;
PM.objetivo = () => {
  if (!f('domingo')) return objetivoSabado();
  if (!f('canasta_vista')) return 'Domingo. Salir de la casa: la misa es a las diez.';
  if (!f('misa_ok')) return 'Ir a misa de diez a San Miguel.';
  if (!f('hablo_mari')) return 'Platicar con la gente del tianguis.';
  if (!f('panteon_ok')) return PM.estado.mapa === 'panteon' ? 'Buscar la tumba de Gabriel y hablar con el enterrador.' : 'Ir al panteón: la calle de la iglesia, hacia el oeste. Buscar la tumba de Gabriel.';
  if (!f('kevin_ok')) return 'Ir a la búsqueda de Kevin: salen por el callejón del Barrio Viejo, entre la casa azul y la rosa.';
  if (!f('escuela_ok')) return f('escuela_abierta') ? 'Ir al salón de segundo (2° A), en la planta baja de la escuela.' : 'Ir a la escuela: la calle del centro de salud, hacia el este. La maestra vive en la casa amarilla de al lado.';
  if (!f('novena_fin')) return f('novena_sale') ? 'Seguir a la cofradía sin que te vean. Escóndete si el de atrás voltea.' : 'Volver a la plaza: la novena empieza al oscurecer.';
  return 'Descansar. La clínica abre el lunes a las nueve.';
};

Object.assign(PM.PISTAS, {
  dragon: 'En la iglesia, San Miguel pisa a un dragón flaco, de pelo largo, que baja de cabeza. Como lo que salió de la mina.',
  exvoto: 'Un exvoto de 1980: "Gracias San Miguel por devolverme a mi hijo del monte." El niño pintado tiene la espalda blanca. Otro del 2000, sin firma: "Por los que se quedaron."',
  libro: 'En el libro de la cofradía arrancaron la página del 2000.',
  sacristia: 'En la sacristía, el mayordomo: "Ya llegó. Igualito a su papá. No sabe nada. Esta noche le damos al muchacho."',
  aviso: 'En el confesionario, la enfermera: "No se coma nada de lo que le dejen. No vaya a la novena. Váyase del pueblo."',
  ochenta: 'La yerbera: en el 80 "la gente se enfermaba de la espalda", y el doctor de entonces se fue sin despedirse.',
  calma: 'El de las películas: en el 2000 "todo se calmó de golpe después de la fiesta". Nadie sabe por qué.',
  vacunas: 'Un señor del tianguis: mamá vacunó a medio pueblo. "Era buena gente, aunque preguntaba mucho."',
  senal: 'Kevin subía al monte a buscar señal para el celular. Los cofrades dirigen la búsqueda de esta tarde.',
  tumba: 'La tumba de Gabriel está vacía: nunca hubo cuerpo. Alguien le sigue llevando flores frescas.',
  tumbas80: 'En el panteón hay una fila de tumbas de agosto a noviembre de 1980. Los mismos meses de los expedientes que faltan en la clínica.',
  escudo: 'El escudo de la cofradía: San Miguel con la espada apuntando hacia abajo. Hacia la tierra.',
  mochila: 'La mochila de Kevin estaba junto a la reja de la mina, como el tenis de Gabriel. Los cofrades se la llevaron.',
  video: 'En el celular de Kevin hay un video: velas en fila en el monte, un rezo, y alguien que dice "Ya te vieron".',
  sangre: 'La maestra: en agosto del 2000 mamá les sacó sangre a todos los niños "para un estudio". Los resultados se quedaron en el centro de salud.',
  novena: 'En la novena le dejaron a la mina veladoras, comida y la mochila de Kevin. El mayordomo rezó: "Recibe lo que te damos y vuelve a dormir."',
});

// ---------- La sala: el domingo ya se puede salir ----------
{
  const S = PM.MAPAS.sala;
  S.disparadores = (S.disparadores || []).filter(d => d.id !== 'sala_domingo_puerta');
  S.disparadores.push({ id: 'sala_domingo_canasta', x: 296, y: 334, w: 48, h: 22, si: () => f('domingo') && !f('canasta_vista'), fn: c => {
    c.jugador.sprite.body.reset(c.jugador.x, 318);
    return c.decir(L('mateo', 'Hay algo en el piso, junto a la puerta.'));
  } });
  S.salidas.push({ x: 296, y: 350, w: 48, h: 10, a: 'plaza', sp: 'casa', si: () => f('domingo') && f('canasta_vista') });
}

// ---------- Bloque 12: la misa (iglesia por dentro) ----------
const BANCAS = [[200, 250], [440, 250], [200, 302], [440, 302], [200, 354], [440, 354], [200, 406], [440, 406]];
const FIELES = ['abuela_bolsa', 'viejo_baston', 'senora_canasta', 'joven_gorra'];
async function misa(c) {
  const s = c.escena, j = c.jugador;
  j.sprite.body.reset(320, 270); j.setDir('up');
  await c.negro(false, 1400);
  await c.decir('La iglesia está llena. Cada quien en su banca, con cubrebocas, separados por un listón.', 'Adelante, en la primera banca, hay un lugar vacío con un papelito: "Reservado".', 'Alguien te toca el hombro y te lleva hasta ahí.');
  await c.decir(L('padre', 'San Miguel Arcángel no pelea solo. Detrás de su espada está todo el pueblo.'),
    L('padre', 'El sacrificio de unos pocos sostiene a todos. Los que se entregan no se pierden...'),
    L('padre', '...suben.'));
  c.npc('mayordomo')?.setDir('up');
  await c.decir('En la primera fila, el mayordomo asiente despacio.');
  // por un momento, toda la iglesia voltea a ver a Mateo; luego nadie lo vio
  await c.esperar(600);
  await c.decir('Mateo siente algo en la nuca. Como cuando alguien te mira fijo.', 'Voltea hacia atrás.');
  c.musica(null, 0, true); // la música se corta de golpe
  c.sonido('latido');
  for (const o of s.fieles || []) o.img.setTexture('pb_g_' + o.k);
  c.npc('mayordomo')?.setDir('down'); c.npc('padre')?.setDir('down');
  j.setDir('down');
  PM.estado.san = Math.max(0, PM.san() - 8);
  c.sacudir(300, 0.003);
  await c.decir('Toda la iglesia está volteada hacia él. Todos. El padre también.', 'Nadie parpadea. Nadie dice nada. Lo miran como se mira a alguien que llevas mucho tiempo esperando.');
  c.destello('rgba(255,255,255,.35)', 160);
  for (const o of s.fieles || []) o.img.setTexture('pb_g_' + o.k + '_sentado');
  c.npc('mayordomo')?.setDir('up'); c.npc('padre')?.setDir('down');
  await c.esperar(500);
  c.musica('13_iglesia', 0.5);
  j.setDir('up');
  await c.decir('Parpadea. Todos están mirando al frente, como si nada.', L('mateo:miedo', '...Me estaban viendo. Todos. Al mismo tiempo.'),
    L('mateo:miedo', 'Y luego no. Como si no hubiera pasado.'), 'La señora de al lado sigue rezando con los ojos cerrados.');
  await c.decir(L('padre', 'Pueden ir en paz. Los de la cofradía, los espero a las nueve para la novena.'));
  await c.negro(true, 900);
  // se quedan unos cuantos rezando
  (s.fieles || []).forEach((o, i) => { if (i % 4) o.img.destroy(); });
  s.fieles = (s.fieles || []).filter((o, i) => !(i % 4));
  c.set('misa_ok');
  ponerIglesiaDespues(c.escena);
  await c.negro(false, 900);
  await c.decir('La gente sale despacio. Se quedan unos cuantos rezando.', 'El mayordomo se queda junto al libro de la cofradía, como cuidándolo.');
  PM.guardar();
}

function ponerIglesiaDespues(s) {
  if (!f('misa_ok')) return;
  const m = s.npcs.mayordomo;
  if (m && !m.muerto) { if (f('mayordomo_sacristia')) m.quitar(); else { m.sprite.setPosition(470, 236); m.setDir('down'); } }
  if (!s.npcs.cerera) {
    const ce = s.crearNPC({ id: 'cerera', k: 'cofrade_m', x: 404, y: 166, dir: 'up', hablar: c => veladoraGabriel(c) });
    s.time.addEvent({ delay: 3200, loop: true, callback: () => { if (!ce.muerto && !s.bloqueado) ce.setDir(ce.dir === 'up' ? 'left' : 'up'); } });
  }
}
async function veladoraGabriel(c) {
  if (f('veladora_gabriel')) return c.decir(L('cofrade', 'Su veladora sigue prendida, joven. Las de los niños duran mucho.'));
  await c.decir(L('cofrade', 'Buenos días, hermano. ¿Le prende una veladora a alguien?'));
  const r = await c.elegir('¿Prender una veladora?', ['Por Gabriel.', 'No, gracias.'], 'mateo');
  if (r) return c.decir(L('cofrade', 'Como guste. Aquí van a estar.'));
  await c.decir('Mateo prende una veladora en el estante, abajo, a la orilla.', L('cofrade', '¿Gabriel? Ah... el niño del dos mil.'));
  c.sonido('latido');
  await c.esperar(500);
  c.destello('rgba(0,0,0,.6)', 500);
  await c.decir('Todas las veladoras del estante se apagan al mismo tiempo, como si alguien hubiera soplado.', 'Todas menos la de Gabriel.');
  await c.decir(L('cofrade', '...Es la corriente, hermano. Esta iglesia es muy fría.'), 'La cofrade las vuelve a prender, una por una, sin mirarte.');
  c.set('veladora_gabriel');
}

PM.MAPAS.iglesia = {
  w: 640, h: 480,
  dibujar: s => {
    salon(s, 'iglesia_fondo', 'iglesia_pared', 'iglesia_piso', 640, 480);
    c1(s, 'exvotos', 130, 98, -500);
    c1(s, 'puerta_sacristia', 500, 98, -500);
    c1(s, 'san_miguel', 320, 110, 110);
    c1(s, 'altar_mayor', 320, 152);
    c1(s, 'veladoras', 404, 146); c1(s, 'veladoras', 236, 146);
    c1(s, 'pulpito', 160, 196);
    c1(s, 'confesionario', 572, 196);
    c1(s, 'libro_cofradia', 500, 212);
    for (const [x, y] of BANCAS) c1(s, 'banca_iglesia', x, y);
    s.fieles = [];
    if (!f('misa_ok')) {
      let n = 0;
      for (const [x, y] of BANCAS) for (const dx of [-24, 22]) {
        if (y === 250 && x === 200 && dx === 22) continue; // tu lugar, junto al pasillo
        const k = FIELES[n++ % FIELES.length];
        s.fieles.push({ k, img: img(s, 'pb_g_' + k + '_sentado', x + dx, y - 18, y - 1) });
      }
    }
  },
  solidos: [...murosSalon(640, 480), [278, 116, 84, 40], [136, 172, 48, 26], [540, 140, 64, 58], [482, 196, 36, 18], [380, 120, 48, 30], [212, 120, 48, 30],
    ...BANCAS.map(([x, y]) => [x - 45, y - 20, 90, 18])],
  spawns: { inicio: [320, 456, 'up'], puerta: [320, 456, 'up'] },
  musica: '13_iglesia',
  amb: 'interior',
  luz: () => ({ a: 0.5, color: 0x120a10, r: 90, luces: [[320, 120, 150], [236, 130, 70], [404, 130, 70], [320, 300, 160]] }),
  brillos: () => [[236, 124, 36, 0xffa040], [404, 124, 36, 0xffa040]],
  lugares: [{ t: 'Iglesia de San Miguel Arcángel', x: 0, y: 0, w: 640, h: 480 }],
  salidas: [{ x: 296, y: 470, w: 48, h: 10, a: 'plaza', sp: 'iglesia', si: () => f('misa_ok') }],
  npcs: [
    { id: 'padre', k: 'padre', x: 160, y: 168, dir: 'down', hablar: async c => {
      if (!f('misa_ok')) return;
      if (f('hablo_padre')) return c.decir(L('padre', 'Que Dios te acompañe, hijo. Y descansa: te ves cansado.'));
      await c.decir(L('padre', 'Tú eres el hijo de la doctora. Bienvenido, hijo.'), L('mateo', '¿La conoció?'),
        L('padre', 'Todos la conocimos. Era muy... dedicada.'), L('padre', 'Hoy en la noche es la novena. Pero la novena es nomás para los de la cofradía, ¿eh?'));
      c.set('hablo_padre');
      const m = c.npc('mayordomo');
      if (m && !m.muerto && !f('mayordomo_sacristia')) {
        await c.decir(L('padre', 'Don Ramiro, ¿me trae las velas de la novena de la sacristía?'), L('mayordomo', 'Voy, padre.'));
        await m.mover(500, 130, 60);
        c.sonido('puerta');
        await m.desvanecer(300); m.quitar();
        c.set('mayordomo_sacristia');
        await c.decir(L('mateo', 'Dejó solo el libro.'));
      }
    } },
    { id: 'mayordomo', k: 'mayordomo', x: 470, y: 232, dir: 'up', si: () => !f('mayordomo_sacristia'), hablar: async c => {
      if (!f('misa_ok')) return;
      await c.decir(L('mayordomo', '¿Le gustó el pan, joven? Lo hicieron las señoras de la cofradía.'), L('mateo', '¿Por qué me guardaron lugar?'),
        L('mayordomo', 'Porque es de aquí. Aunque se haya ido.'), L('mayordomo', 'Al rato salen a buscar al muchacho de doña Mari. Usted debería ir. Por el pueblo.'));
    } },
  ],
  inter: [
    { x: 76, y: 96, w: 110, h: 30, fn: async c => {
      await c.decir('La pared de exvotos: retablitos de lámina pintados a mano, para agradecer milagros.',
        'Uno de 1980: "Gracias San Miguel por devolverme a mi hijo del monte." El niño pintado tiene la espalda toda blanca, como cubierta de algodón.',
        'Otro, del 2000, sin firma ni dibujo. Nomás dice: "Por los que se quedaron."');
      c.pista('exvoto');
    } },
    { x: 480, y: 194, w: 42, h: 28, fn: async c => {
      if (f('misa_ok') && !f('mayordomo_sacristia')) return c.decir(L('mayordomo', 'Eso es de la cofradía, joven.'), 'El mayordomo pone la mano encima del libro. Sonríe.', L('mateo', 'Si el padre lo distrajera...'));
      await c.decir('El libro de la cofradía, abierto sobre una mesita. La lista de cargos de este año, con letra bonita.',
        'Mayordomo, diputados, cereros... todos apellidos que ya oíste en el pueblo.', 'Hojeas para atrás. 2003, 2002, 2001... La página del 2000 está arrancada. Quedó el filito de papel.');
      c.pista('libro');
    } },
    { x: 482, y: 96, w: 36, h: 26, fn: async c => {
      c.sonido('latido');
      if (f('mayordomo_sacristia') && !f('oyo_sacristia')) {
        await c.decir('Mateo pega la oreja a la puerta de la sacristía. El mayordomo habla con alguien. En voz baja.',
          L('mayordomo', '...sí, ya llegó. Igualito a su papá.'), L('mayordomo', 'No, no sabe nada. La doctora no le dijo.'), L('mayordomo', 'Esta noche le damos al muchacho. Y luego... ya veremos.'));
        await c.decir(L('mateo:miedo', '¿Al muchacho? ¿A Kevin?'));
        c.set('oyo_sacristia'); c.pista('sacristia');
        return;
      }
      return c.decir('La puerta de la sacristía. Cerrada con llave.', 'Del otro lado alguien reza en voz baja, solo. Repite lo mismo, una y otra vez.');
    } },
    { x: 276, y: 154, w: 88, h: 28, fn: async c => {
      await c.decir('Detrás del altar, San Miguel levanta la espada. Con el pie pisa a un dragón.',
        'Es un dragón raro: flaco, de pelo largo, con los brazos muy largos. Baja de cabeza, como si saliera de un agujero.');
      await c.decir(L('mateo:miedo', 'Es igual. Es igual a lo que salió de la mina.'));
      c.pista('dragon');
    } },
    { x: 540, y: 196, w: 64, h: 20, fn: async c => {
      if (!f('misa_ok') || f('aviso_confesionario')) return c.decir('El confesionario. Adentro hay una veladora apagada y un rosario de cuentas moradas.');
      await c.decir('Mateo se asoma al confesionario. Del otro lado de la rejilla hay alguien. Respira rápido.');
      await c.decir(L('mujer', 'No voltee. No diga nada.'), L('mujer', 'No se coma nada de lo que le dejen en la puerta. Y no vaya a la novena.'),
        L('mateo', '¿Quién es usted?'), L('mujer', 'Su mamá me hizo prometer que si usted volvía...'), L('mujer', '...Váyase del pueblo, Mateo. Hoy.'));
      c.sonido('puerta');
      await c.decir('La puertita del otro lado se abre y se cierra. Cuando Mateo se asoma, ya no hay nadie.', 'Huele a alcohol. Como de hospital.');
      await c.decir(L('mateo', 'La enfermera.'));
      c.set('aviso_confesionario'); c.pista('aviso');
    } },
  ],
  vida: s => ponerIglesiaDespues(s),
  alEntrar: async c => {
    if (f('misa_ok')) return;
    c.musica(null, 0, true);
    await misa(c);
  },
};

// ---------- La plaza el domingo: tianguis de día, novena de noche ----------
{
  const P = PM.MAPAS.plaza;
  const dibujarSabado = P.dibujar;
  const TIANGUIS = [ // [pieza, x, y]
    ['puesto_hierbas', 330, 640], ['puesto_dvd', 940, 640], ['puesto_fruta', 470, 640], ['comal', 820, 640], ['carretilla', 1040, 560],
  ];
  P.dibujar = s => {
    dibujarSabado(s);
    if (!domDia()) return;
    for (const [k, x, y] of TIANGUIS) c1(s, k, x, y);
    pb(s, 'g_senora_canasta', 330, 612); pb(s, 'g_joven_gorra', 940, 612);
    pb(s, 'g_viejo_baston', 1110, 486);
  };
  // el tianguis vivo: marchantes que caminan entre los puestos y vendedores que pregonan
  const vidaSabado = P.vida;
  P.vida = s => {
    if (vidaSabado) vidaSabado(s);
    if (!domDia()) return;
    const F = PM.Figurante;
    const RUTAS = [
      [[300, 690], [520, 690], [700, 700], [880, 690], [1060, 690]],
      [[1100, 600], [960, 690], [760, 700], [560, 690], [380, 690]],
      [[200, 560], [300, 520], [470, 470], [560, 540], [470, 690]],
      [[1180, 380], [1060, 480], [1000, 690], [820, 690]],
      [[640, 320], [800, 330], [1000, 320], [1120, 330]],
      [[150, 330], [300, 330], [500, 320], [640, 320]],
    ];
    const TIPOS = ['abuela_bolsa', 'senora_canasta', 'viejo_baston', 'joven_gorra', 'abuela_bolsa', 'senora_canasta'];
    RUTAS.forEach((ruta, i) => {
      const k = TIPOS[i];
      const m = new F(s, { id: 'marchante' + i, x: ruta[0][0], y: ruta[0][1], cuadro: k });
      let tramo = 0, dirRuta = 1, espera = Math.random() * 2000;
      const vel = 0.028 + (i % 3) * 0.006;
      m.vida = (t, dt) => {
        if (espera > 0) { espera -= dt; return; }
        const nxt = ruta[tramo + dirRuta] || ruta[tramo - dirRuta];
        if (!ruta[tramo + dirRuta]) dirRuta *= -1;
        const [tx, ty] = ruta[tramo + dirRuta];
        const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy);
        if (d < 2) { tramo += dirRuta; espera = 600 + Math.random() * 2600; m.sprite.y = Math.round(m.sprite.y); return; }
        const st = Math.min(d, vel * dt);
        m.sprite.x += dx / d * st; m.sprite.y += dy / d * st;
        // pasitos: rebote de un pixel, de frente o de espaldas según hacia dónde camina
        m.cuadro(dy < -Math.abs(dx) * 0.5 ? k + '_sentado' : k, dx < 0);
        m.sprite.y += (Math.floor(t / 180) % 2 ? -0.6 : 0.6) * 0.5;
      };
    });
    // pregones
    const PREGONES = [[330, 590, '¡Ruda, pirul, árnica!'], [470, 590, '¡Mango con chile!'], [940, 590, '¡Lleve sus películas!'], [820, 600, '¡Tortillas de comal!'], [1040, 520, '¡Elotes, esquites!'], [470, 590, '¡Pásele, marchanta!']];
    let n = 0;
    s.time.addEvent({ delay: 2600, loop: true, callback: () => {
      if (!domDia()) return;
      const [x, y, t] = PREGONES[n++ % PREGONES.length];
      const tx = s.add.text(x, y, t, { fontFamily: 'monospace', fontSize: '8px', color: '#fff6dc', backgroundColor: 'rgba(30,18,12,0.75)', padding: { x: 3, y: 2 } }).setOrigin(0.5, 1).setDepth(9000).setResolution(2);
      s.tweens.add({ targets: tx, y: y - 14, alpha: { from: 1, to: 0 }, delay: 1300, duration: 900, onComplete: () => tx.destroy() });
    } });
  };
  P.solidos.push([298, 622, 64, 20, domDia], [905, 622, 70, 20, domDia], [438, 622, 64, 20, domDia], [792, 626, 56, 16, domDia], [1021, 546, 38, 14, domDia]);
  Object.assign(P.spawns, { iglesia: [640, 300, 'down'], panteon: [24, 264, 'right'], escuela: [1240, 264, 'left'] });
  P.npcs = P.npcs || []; P.inter = P.inter || []; P.disparadores = P.disparadores || [];
  // el mayordomo del sábado no está afuera el domingo: está en la iglesia
  for (const n of P.npcs) if (n.id === 'mayordomo') { const si = n.si; n.si = () => (si ? si() : true) && !f('domingo'); }
  P.npcs.push({ id: 'mari', k: 'mama_kevin', x: 560, y: 560, dir: 'down', si: () => domDia() && !f('kevin_ok'), hablar: async c => {
    if (!f('misa_ok')) return c.decir(L('mama_kevin', 'Buenos días, joven. Voy a misa, a pedirle a San Miguel por mi muchacho.'), L('mama_kevin', 'Al rato que salga le platico.'));
    if (f('hablo_mari')) return c.decir(L('mama_kevin', 'Al rato salimos, joven. Por el callejón del Barrio Viejo. Ojalá vaya.'));
    await c.decir(L('mama_kevin', 'Joven, ¿ya vio a mi muchacho? Kevin. Diecisiete años.'), 'Te da un volante. La foto de Kevin está borrosa de tanto fotocopiarla.');
    await c.dar('volante');
    await c.decir(L('mama_kevin', 'Subía al monte a buscar señal pal celular. Allá arriba sí agarra, decía.'),
      L('mama_kevin', 'Al rato salimos a buscarlo. Los de la cofradía organizan.'), L('mama_kevin', 'Vaya, joven. Usted es de aquí. Usted sabe lo que es que se pierda alguien en el monte.'));
    c.set('hablo_mari'); c.pista('senal');
  } });
  P.inter.unshift(
    // la puerta de la iglesia: el domingo de día se entra a misa
    { x: 612, y: 206, w: 56, h: 30, si: domDia, fn: c => c.irA('iglesia', 'puerta') },
    { x: 298, y: 610, w: 64, h: 40, si: domDia, fn: async c => {
      await c.decir(L('marchanta', 'Ruda, pirul, árnica pa\'l golpe... ¿Qué le duele, joven?'), L('mateo', '¿Usted se acuerda del ochenta?'),
        L('marchanta', '¡Uy! En el ochenta la gente se enfermaba de la espalda. Se les ponía blanca, como con algodón.'),
        L('marchanta', 'Y el doctor de entonces se fue sin despedirse. Dejó hasta la ropa.'));
      c.pista('ochenta');
    } },
    { x: 905, y: 610, w: 70, h: 40, si: domDia, fn: async c => {
      await c.decir('Un puesto de películas piratas. Las portadas están descoloridas por el sol.', L('marchanta', '¿El 2000? Ese año estuvo feo, carnal. Se perdía la gente.'),
        L('marchanta', 'Y de repente, después de la fiesta, ¡pum! Todo se calmó de golpe. Nadie sabe por qué.'), L('marchanta', '¿Una de terror? Esta está buena.'));
      c.pista('calma');
    } },
    { x: 1090, y: 456, w: 40, h: 40, si: domDia, fn: async c => {
      await c.decir('Un señor viejo, sentado a la sombra con su bastón. Te mira mucho rato.', L('marchanta', 'Tú eres el de la doctora. Se te nota en los ojos.'),
        L('marchanta', 'Tu mamá vacunó a medio pueblo. Casa por casa. Era buena gente...'), L('marchanta', '...aunque preguntaba mucho.'));
      c.pista('vacunas');
    } },
    { x: 438, y: 610, w: 64, h: 40, si: domDia, fn: c => c.decir(L('marchanta', '¡Mango, sandía, pepino con chile! ¿Va a querer, joven?'), 'Te regala una bolsita de mango. "Usted no paga, joven. Ya está pagado."') },
    { x: 792, y: 614, w: 56, h: 30, si: domDia, fn: c => c.decir('Una señora echa tortillas en el comal. Te sonríe con los ojos, arriba del cubrebocas.', '"Bienvenido, hermano", te dice. Nadie te dice así.') },
  );
  P.disparadores.push(
    // doña Lupe se asoma por la ventana del centro de salud y cierra la cortina
    { id: 'lupe_ventana', una: true, x: 1020, y: 230, w: 260, h: 90, si: () => domDia() && f('misa_ok'), fn: async c => {
      await c.decir('El centro de salud sigue cerrado.', 'En una ventana se mueve la cortina. Es la enfermera. Te ve.', 'Cierra la cortina de un jalón.');
    } },
  );
  P.salidas.push(
    { x: 0, y: 236, w: 10, h: 56, a: 'panteon', sp: 'inicio', si: () => domDia() && f('hablo_mari') },
    { x: 0, y: 398, w: 10, h: 72, a: 'monte_dia', sp: 'inicio', si: () => domDia() && f('panteon_ok') && !f('kevin_ok') },
    { x: 1262, y: 236, w: 18, h: 56, a: 'zona_escolar', sp: 'inicio', si: () => (domDia() && f('kevin_ok') && !f('escuela_ok')) || f('escuela_libre') },
    { x: 0, y: 398, w: 10, h: 72, a: 'orilla', sp: 'inicio', si: () => f('novena_sale') && !f('novena_fin') },
  );
  const entrarSabado = P.alEntrar;
  P.alEntrar = async (c, sp) => {
    if (f('escuela_ok') && f('noche') && !f('novena_sale')) return novenaSale(c);
    if (entrarSabado) return entrarSabado(c, sp);
  };
  const musicaSabado = P.musica, ambSabado = P.amb;
  P.musica = () => (f('novena_sale') && !f('novena_fin')) ? null : (typeof musicaSabado === 'function' ? musicaSabado() : musicaSabado);
}

// ---------- Bloque 14: el panteón ----------
// Se llega por la calle de abajo y se entra por el arco. Tumbas en filas a los dos lados del andador.
const P_FILAS = [220, 282, 392, 452, 512];
const P_ESPECIALES = { gabriel: [302, 282], m80a: [760, 282], m80b: [760, 452], fosa: [640, 400] };
const TUMBAS = (() => {
  let seed = 7; const r = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const out = [];
  for (const y of P_FILAS) for (const xs of [[96, 410], [566, 890]]) for (let x = xs[0]; x <= xs[1]; x += 62) {
    if (Math.abs(x - P_ESPECIALES.gabriel[0]) < 40 && y === 282) continue;
    if (x > 690 && x < 830 && (y === 282 || y === 452)) continue;
    if (y === 392 && x > 600 && x < 700) continue;
    const t = r();
    out.push([x + Math.round(r() * 10 - 5), y, t < 0.5 ? 'tumba_azul' : t < 0.85 ? 'cruz_fierro' : 'tumba_nino', r()]);
  }
  return out;
})();
PM.MAPAS.panteon = {
  w: 960, h: 640,
  dibujar: s => {
    if (!s.textures.exists('panteon_fondo2')) {
      const tx = s.textures.createCanvas('panteon_fondo2', 960, 640), c = tx.context;
      c.imageSmoothingEnabled = false;
      const src = k => s.textures.get('c1_suelo_' + k).getSourceImage();
      c.fillStyle = c.createPattern(src('panteon_tierra'), 'repeat'); c.fillRect(0, 0, 960, 640);
      c.fillStyle = c.createPattern(src('panteon_cemento'), 'repeat');
      c.fillRect(448, 120, 64, 440); c.fillRect(70, 300, 820, 40);
      // la calle de afuera
      c.fillStyle = c.createPattern(src('panteon_cemento'), 'repeat'); c.fillRect(0, 566, 960, 74);
      c.fillStyle = 'rgba(30,22,14,0.35)'; c.fillRect(0, 566, 960, 74);
      // bardas de los lados y de abajo
      const muro = (x, y, w, h) => { c.fillStyle = '#7d5a3c'; c.fillRect(x, y, w, h); c.fillStyle = '#9a7350'; c.fillRect(x + 2, y + 2, w - 4, 4); c.fillStyle = '#5a3e28'; c.fillRect(x, y + h - 3, w, 3); };
      muro(0, 60, 14, 506); muro(946, 60, 14, 506); muro(0, 548, 430, 18); muro(530, 548, 430, 18);
      tx.refresh();
    }
    img(s, 'panteon_fondo2', 0, 0, -1000, 0, 0);
    for (let x = 48; x < 960; x += 96) c1(s, 'barda_adobe', x, 64);
    c1(s, 'cripta', 480, 150);
    c1(s, 'arco_panteon', 480, 572, 572);
    c1(s, 'tumbas_1980', P_ESPECIALES.m80a[0], P_ESPECIALES.m80a[1]); c1(s, 'tumbas_1980', P_ESPECIALES.m80b[0], P_ESPECIALES.m80b[1]);
    c1(s, 'tumba_nino', P_ESPECIALES.gabriel[0], P_ESPECIALES.gabriel[1]);
    c1(s, 'fosa', P_ESPECIALES.fosa[0], P_ESPECIALES.fosa[1]);
    const g = s.add.graphics().setDepth(600);
    const flores = (x, y, n, d) => { const gg = s.add.graphics().setDepth(d); for (let i = 0; i < n; i++) { const fx = x - 8 + i * 4, col = [0xf0a020, 0xf7c040, 0xffffff, 0xd02a2a, 0x9a3ab0][(x + i) % 5]; gg.fillStyle(0x2a5a20).fillRect(fx, y - 4, 1, 5).fillStyle(col).fillRect(fx - 1, y - 7, 3, 3); } };
    for (const [x, y, k, r] of TUMBAS) {
      c1(s, k, x, y);
      if (r > 0.45) flores(x, y + 2, 2 + Math.floor(r * 4), y + 1);
      if (r > 0.8) { const v = s.add.rectangle(x + 10, y, 3, 5, 0xeee6d0).setOrigin(0.5, 1).setDepth(y + 2); const fl = s.add.rectangle(x + 10, y - 5, 2, 3, 0xffb040).setOrigin(0.5, 1).setDepth(y + 3); s.tweens.add({ targets: fl, alpha: 0.5, duration: 220, yoyo: true, repeat: -1 }); }
    }
    flores(P_ESPECIALES.gabriel[0], P_ESPECIALES.gabriel[1] + 2, 5, 300);
    for (const [x, y] of [[110, 180], [880, 170], [560, 560], [40, 520]]) c1(s, 'arbol_seco2', x, y);
    for (const [x, y] of [[560, 140], [90, 470], [890, 540], [400, 160], [240, 560], [700, 560]]) c1(s, 'pasto_agave', x, y);
    // gente visitando a sus muertos
    pb(s, 'g_abuela_bolsa_sentado', 214, 410); pb(s, 'g_senora_canasta_sentado', 846, 236); pb(s, 'g_viejo_baston', 380, 470);
    pb(s, 'g_perro_dormido', 900, 610);
  },
  solidos: [[0, 0, 960, 66], [0, 60, 14, 506], [946, 60, 14, 506], [0, 548, 430, 18], [530, 548, 430, 18], [0, 636, 960, 4],
    [446, 96, 68, 56], [704, 266, 112, 18], [704, 436, 112, 18], [288, 268, 30, 16], [614, 386, 52, 16],
    ...TUMBAS.map(([x, y]) => [x - 12, y - 14, 24, 14])],
  spawns: { inicio: [480, 604, 'up'] },
  musica: null,
  amb: 'tarde',
  luz: () => ({ a: 0.16, color: 0x302820, r: 0, luces: [] }),
  lugares: [{ t: 'Panteón municipal', x: 0, y: 0, w: 960, h: 560 }],
  salidas: [{ x: 0, y: 568, w: 10, h: 68, a: 'plaza', sp: 'panteon' }, { x: 950, y: 568, w: 10, h: 68, a: 'plaza', sp: 'panteon' }],
  npcs: [
    { id: 'enterrador', k: 'enterrador', x: 676, y: 404, dir: 'left', hablar: async c => {
      if (f('hablo_enterrador')) return c.decir(L('enterrador', 'Aquí ando, joven. Siempre hay trabajo.'));
      await c.decir(L('enterrador', 'El hijo de la doctora. Ya me habían dicho que andaba por aquí.'), L('mateo', '¿Para quién es esa fosa?'),
        L('enterrador', 'Uno nunca sabe, joven. Mejor tenerla lista.'));
      await c.decir(L('mateo', 'La tumba de mi hermano... ¿quién le trae flores?'), L('enterrador', 'No sé. Amanecen ahí. Desde hace veinte años.'),
        L('enterrador', 'Y le digo una cosa, pero no la diga: esa caja la enterré vacía. Nunca hubo cuerpo.'));
      await c.decir(L('mateo:triste', '¿Y mi papá?'), L('enterrador', '¿Su papá? Su papá no tiene tumba. Se fue pal norte, ¿no?'), 'No te mira cuando lo dice.');
      c.set('hablo_enterrador'); c.pista('tumba');
      if (f('vio_tumba')) c.set('panteon_ok');
    } },
  ],
  inter: [
    { x: 282, y: 268, w: 40, h: 34, fn: async c => {
      await c.decir('Una tumba chiquita, de niño. La cruz es de fierro pintado de azul.', '"Gabriel, 1992–2000. Te esperamos."', 'Tiene flores frescas: cempasúchil, nube, una rosa roja.');
      await c.decir(L('mateo:triste', 'Te esperamos...'), L('mateo', '¿Quién lo espera? ¿A dónde?'));
      c.set('vio_tumba'); if (f('hablo_enterrador')) c.set('panteon_ok');
    } },
    { x: 704, y: 266, w: 112, h: 32, fn: async c => {
      await c.decir('Una fila de tumbas iguales, todas de 1980.', 'Agosto, agosto, septiembre, septiembre, octubre, noviembre...');
      if (tiene('cuaderno')) await c.decir(L('mateo:miedo', 'De agosto a noviembre del ochenta. Los mismos meses de los expedientes que faltan en la clínica.'));
      c.pista('tumbas80');
    } },
    { x: 446, y: 150, w: 68, h: 22, fn: async c => {
      await c.decir('La cripta de las familias fundadoras. Tiene un escudo labrado en la piedra:', 'San Miguel con la espada. Pero la espada no apunta al cielo: apunta hacia abajo. Hacia la tierra.');
      c.pista('escudo');
    } },
    { x: 196, y: 384, w: 36, h: 34, fn: c => c.decir('Una señora le limpia la tumba a alguien con un trapo. No levanta la cara.', '"Ya mero, mijo. Ya mero te toca", le dice a la tumba.') },
    { x: 362, y: 444, w: 36, h: 34, fn: c => c.decir('Un señor viejo con su bastón, parado frente a una cruz sin nombre.', '"Mi hermano", dice. "Del ochenta. Se lo llevó el monte. Bueno... eso dicen."') },
  ],
  alEntrar: async c => {
    if (f('panteon_visto')) return;
    c.set('panteon_visto');
    await c.decir('El panteón está en la loma del Barrio Viejo. Desde la puerta se ve todo el monte.', 'Domingo: hay gente visitando a sus muertos.');
  },
};

// ---------- Bloque 15: la búsqueda de Kevin (el monte de día, donde se perdió Gabriel) ----------
PM.MAPAS.monte_dia = {
  w: 1280, h: 720,
  dibujar: s => {
    PM.arte.dibujarBosque(s);
    c1(s, 'reja_mina', 262, 200, 200);
    if (!f('mochila_vista')) {
      const g = s.add.graphics().setDepth(214); // la mochila negra de Kevin
      g.fillStyle(0x1a1a1e).fillRoundedRect(292, 200, 16, 14, 3).fillStyle(0x34343a).fillRect(295, 204, 10, 5).fillStyle(0x0c0c10).fillRect(296, 197, 8, 4);
      s.mochila = g;
    }
    if (!tiene('celular') && !f('celular_visto')) {
      s.celu = s.add.graphics().setDepth(300);
      s.celu.fillStyle(0x101014).fillRect(560, 288, 6, 10).fillStyle(0x6a86a8).fillRect(561, 289, 4, 7);
      s.tweens.add({ targets: s.celu, alpha: 0.5, duration: 600, yoyo: true, repeat: -1 });
    }
  },
  libre: PM.libreBosque,
  solidos: [[168, 0, 190, 138], [84, 168, 96, 28], [226, 186, 76, 16]],
  spawns: { inicio: [640, 690, 'up'] },
  musica: '04_carretera',
  amb: 'tarde',
  luz: () => ({ a: 0.22, color: 0x203018, r: 0, luces: [] }),
  lugares: [{ t: 'El monte, de día', x: 400, y: 300, w: 880, h: 420 }],
  salidas: [{ x: 560, y: 708, w: 160, h: 12, a: 'plaza', sp: 'casa', si: () => f('kevin_ok') }],
  inter: [
    { x: 548, y: 280, w: 30, h: 26, si: () => !f('celular_visto'), fn: async c => {
      await c.decir('Algo brilla entre la hojarasca. Un celular, con la pantalla estrellada.', 'Todavía prende. La foto de fondo es Kevin con su mamá.');
      c.set('celular_visto'); c.escena.celu?.destroy();
      await c.dar('celular');
      await c.decir(L('mateo', 'Es de Kevin. Estuvo aquí.'));
    } },
    { x: 280, y: 196, w: 40, h: 30, si: () => !f('mochila_vista'), fn: c => mochilaYCoyote(c) },
    { x: 226, y: 196, w: 76, h: 20, fn: c => c.decir('Una reja de fierro nueva tapa la boca de la mina. Tiene candado.', 'Pero la reja está doblada por abajo, hacia afuera. Como si algo hubiera salido.') },
  ],
  disparadores: [
    { id: 'flauta', una: true, x: 640, y: 380, w: 220, h: 140, fn: async c => {
      c.sonido('flauta');
      await c.esperar(1500);
      await c.decir('Entre los árboles se oye una flauta. Una melodía de cinco notas, mal tocada.', L('mateo:miedo', 'Esa canción... Gabriel la tocaba todo el día. Mamá le había comprado una flauta de plástico en la feria.'),
        'Viene de arriba. Del lado de la mina, no del río.');
    } },
  ],
  alEntrar: async c => {
    if (f('busqueda_vista')) return;
    c.set('busqueda_vista');
    const gente = [c.crear('b_mari', 'mama_kevin', 600, 640, 'up'), c.crear('b_chuy', 'chuy', 690, 650, 'up'), c.crear('b_cof', 'cofrade', 650, 600, 'down'), c.crear('b_tendero', 'tendero', 560, 660, 'up')];
    await c.negro(false, 900);
    await c.decir('En la orilla del monte se juntó medio pueblo. Gritan en fila: "¡Keviiin! ¡Keviiiin!"');
    await c.decir(L('cofrade', 'Vamos todos para el río, por la barranca. Ahí es donde se pierde la gente.'), L('cofrade', 'Para el lado de la mina ni se asomen. Está tapiada, es peligroso.'));
    await c.decir(L('chuy', 'Ándale, Mateo. Vente con nosotros.'), L('mama_kevin', '¡Keviiin!'));
    for (const g of gente) { g.mover(g.x + 400, g.y - 160, 80).then(() => g.desvanecer(500)).then(() => g.quitar()); }
    await c.esperar(2500);
    await c.decir(L('mateo', 'El río está para el otro lado. Kevin buscaba señal... arriba.'));
  },
};

async function mochilaYCoyote(c) {
  await c.decir('Junto a la reja de la mina hay una mochila negra. Abierta. Adentro: un cargador, una torta sin abrir, una cobija.', L('mateo:miedo', 'Como el tenis de Gabriel. Aquí mismo.'));
  c.set('mochila_vista'); c.pista('mochila');
  c.sonido('latido');
  await c.esperar(600);
  await c.decir('Algo se mueve detrás de la reja. Algo sale por donde está doblada.');
  const r = await PM.pelear(c, 'coyote');
  c.musica('04_carretera', 0.4);
  if (r === 'ganado') await c.decir('El coyote se queda echado junto a la reja. Ya no se mueve.', L('mateo:triste', '...Tú también estabas perdido, ¿verdad?'));
  else if (r === 'huyo') await c.decir('Mateo retrocede hasta los árboles. El coyote no lo sigue: se regresa a la boca de la mina.');
  else await c.decir('Mateo despierta tirado junto a la reja. Le arde la pierna. El coyote ya no está.');
  // llegan dos cofrades
  await c.esperar(500);
  await c.decir('Se oyen pasos en la hojarasca. Alguien viene.');
  let escondido = false;
  if (tiene('celular')) {
    const e = await c.elegir('¿Qué hago con el celular?', ['Esconderlo en la chamarra.', 'Dejarlo en la mochila, donde estaba.']);
    escondido = e === 0;
    if (!escondido) PM.estado.items = PM.estado.items.filter(k => k !== 'celular');
  }
  const a = c.crear('c_a', 'cofrade', 520, 330, 'left'), b = c.crear('c_b', 'cofrade_m', 560, 350, 'left');
  await Promise.all([a.mover(360, 230, 70), b.mover(400, 250, 70)]);
  await c.decir(L('cofrade', 'Joven. Por aquí ya buscamos. No hay nada.'), L('cofrade', 'Esto se lo llevamos a doña Mari.'), 'Recoge la mochila. Sin abrirla. Sin preguntar de dónde salió.');
  c.escena.mochila?.destroy();
  if (!escondido && f('celular_visto')) await c.decir('La cofrade saca el celular de la mochila. Lo apaga y se lo guarda en el rebozo.');
  await c.decir(L('cofrade', 'Ya se va a hacer tarde. Mejor bájese con nosotros.'));
  await Promise.all([a.mover(640, 560, 70), b.mover(680, 580, 70)]);
  a.quitar(); b.quitar();
  c.set('kevin_ok');
  if (escondido) {
    await c.decir(L('mateo', 'No vieron el celular.'), 'Mateo lo prende. Hay un video de cuatro segundos.');
    await c.leer('video');
    c.pista('video');
  }
  PM.guardar();
}

// ---------- Bloque 16: la escuela ----------
const PUPITRES = [[200, 236], [320, 236], [440, 236], [200, 288], [440, 288], [200, 340], [320, 340]];
PM.MAPAS.escuela = {
  w: 640, h: 400,
  dibujar: s => {
    salon(s, 'escuela_fondo', 'escuela_pared', 'escuela_piso', 640, 400);
    c1(s, 'pizarron', 320, 92, -500);
    c1(s, 'reloj_escuela', 470, 40, -500);
    c1(s, 'foto_grupo', 150, 70, -500);
    c1(s, 'bandera', 570, 150);
    c1(s, 'librero', 70, 150);
    c1(s, 'escritorio_maestra', 320, 176);
    for (const [x, y] of PUPITRES) c1(s, 'pupitre', x, y);
    c1(s, 'pupitre_mateo', 320, 288);
  },
  solidos: [...murosSalon(640, 400), [290, 146, 60, 30], [50, 106, 40, 44], [562, 130, 16, 20],
    ...PUPITRES.map(([x, y]) => [x - 14, y - 14, 28, 14]), [306, 274, 28, 14]],
  spawns: { inicio: [320, 376, 'up'] },
  musica: '08_casa_elena',
  amb: 'interior',
  luz: () => ({ a: 0.35, color: 0x14100c, r: 90, luces: [[320, 60, 200]] }),
  lugares: [{ t: 'Escuela primaria "Benito Juárez"', x: 0, y: 0, w: 640, h: 400 }],
  salidas: [{ x: 296, y: 390, w: 48, h: 10, a: 'escuela_pb', sp: '2a' }],
  npcs: [
    { id: 'maestra', k: 'maestra', x: 380, y: 170, dir: 'down', hablar: async c => {
      if (f('hablo_maestra')) return c.decir(L('maestra', 'Cuídate, Mateo. Y no le digas a nadie que te abrí, ¿eh?'));
      await c.decir(L('maestra', 'Tu mamá venía mucho a la escuela. Era la doctora del centro de salud.'),
        L('maestra', 'En agosto del 2000 vino a vacunar. Y les sacó sangre a todos los niños, quesque para un estudio.'),
        L('mateo', '¿Un estudio de qué?'), L('maestra', 'Nunca nos dijo. Los resultados se quedaron en el centro de salud.'),
        L('maestra', 'Después de lo de tu hermano, ya no volvió. Y luego se fueron.'));
      c.set('hablo_maestra'); c.pista('sangre');
      if (f('vio_pupitre')) await terminarEscuela(c);
    } },
  ],
  inter: [
    { x: 306, y: 286, w: 28, h: 24, fn: async c => {
      await c.decir('Un pupitre de madera, de los viejos. En la tapa, grabado con compás:', '"MATEO Y YO"', 'Era el pupitre de Gabriel. Nadie lo ha lijado en veinte años.');
      await c.decir(L('mateo:triste', 'Siempre se sentaba aquí. Para verme por la ventana cuando yo salía al recreo.'));
      c.set('vio_pupitre');
      if (f('hablo_maestra')) await terminarEscuela(c);
    } },
    { x: 128, y: 40, w: 46, h: 36, fn: c => c.decir('La foto del grupo de segundo, del 2000. Veinte niños en tres filas.', 'En la fila de abajo hay un hueco entre dos niños. Como si alguien no hubiera llegado a la foto.') },
    { x: 272, y: 32, w: 96, h: 64, fn: c => c.decir('En el pizarrón todavía dice, con letra de maestra: "Regreso a clases: pendiente".') },
  ],
  alEntrar: async c => {
    if (f('escuela_vista')) return;
    c.set('escuela_vista');
    await c.decir('El salón de segundo. Las sillas están arriba de las mesas, como las dejaron en marzo.', L('maestra', 'Pásale, Mateo. Mira, todavía está el pupitre de tu hermano.'));
  },
};
async function terminarEscuela(c) {
  if (f('escuela_ok')) return;
  await c.decir('Por la ventana, la tarde se pone naranja. Ya está oscureciendo.', L('maestra', 'Ya váyase, joven. Hoy es la novena y es mejor que no lo agarre la noche en la calle.'));
  c.set('escuela_ok'); c.set('noche');
  PM.guardar();
}

// ---------- Bloque 17: la novena ----------
async function novenaSale(c) {
  await c.decir('Ya oscureció. Las campanas de San Miguel llaman a la novena.');
  const s = c.escena, fila = [];
  const ruta = [[640, 300], [640, 330], [420, 340], [240, 380], [120, 430], [0, 434]];
  ['mayordomo', 'cofrade', 'cofrade_m', 'cofrade', 'cofrade_m'].forEach((k, i) => {
    const n = c.crear('nv_' + i, k, 640, 260, 'down'); n.brilla = 30; n.sprite.setAlpha(0); fila.push(n);
  });
  for (let i = 0; i < fila.length; i++) {
    const n = fila[i];
    s.time.delayedCall(i * 900, async () => { n.sprite.setAlpha(1); for (const [x, y] of ruta) await n.mover(x, y, 46); n.quitar(); });
  }
  c.jugador.mirarHacia(640, 300);
  await c.decir('Los de la cofradía salen de la iglesia con velas. No van a la plaza: van hacia el Barrio Viejo.', L('mateo', 'Van al monte. Otra vez.'));
  c.set('novena_sale');
  await c.decir(L('mateo', 'Esta vez los voy a seguir.'));
}

// La orilla del monte el domingo en la noche: seguir a la procesión sin que el de atrás te vea
{
  const O = PM.MAPAS.orilla;
  const dibujarSabado = O.dibujar;
  O.dibujar = s => {
    dibujarSabado(s);
    // los mismos escondites que en el 2000, veinte años más viejos
    for (const [k, x, y] of [['tronco', 701, 466], ['roca_grande', 597, 300], ['arbusto', 409, 314], ['tocon', 261, 86]]) img(s, 'bq_' + k, x, y);
    if (f('novena_sale')) c1(s, 'reja_mina', 190, 66, 66);
  };
  O.escondites = [[690, 420, 46, 34], [578, 300, 40, 30], [396, 262, 44, 34], [248, 100, 40, 30]];
  const entrarSabado = O.alEntrar;
  O.alEntrar = async (c, sp) => {
    if (f('novena_sale') && !f('novena_fin')) return novenaOrilla(c);
    if (entrarSabado) return entrarSabado(c, sp);
  };
  const musicaO = O.musica;
  O.musica = () => (f('novena_sale') && !f('novena_fin')) ? null : (typeof musicaO === 'function' ? musicaO() : musicaO);
}

async function novenaOrilla(c) {
  const s = c.escena;
  const ruta = [[640, 380], [500, 300], [380, 220], [260, 150], [214, 118]]; // camino arriba, hacia la reja
  const fila = ['mayordomo', 'cofrade', 'cofrade_m', 'cofrade'].map((k, i) => {
    const n = c.crear('nv_' + i, k, 640 - i * 30, 380 + i * 14, 'up'); n.brilla = 30; return n;
  });
  const ultimo = fila[fila.length - 1];
  let rezo = null;
  try { rezo = s.sound.add('sfx_rezo', { volume: 0.35, loop: true }); rezo.play(); } catch (e) {}
  s.events.once('shutdown', () => rezo?.stop());
  await c.decir('La procesión sube por el camino viejo, despacio. Rezan.', 'El último de la fila voltea a cada rato.',
    'Síguelos de lejos. Cuando el de atrás voltee, escóndete detrás del tronco, la roca, el arbusto o el tocón.');
  let visto = false;
  c.patrulla({ vig: ultimo, radio: 90, alVer: async c2 => { visto = true; vigia.remove(); await atrapado(c2, rezo); } });
  // el de atrás voltea cada tanto: mientras mira para abajo, ve mucho más lejos
  const vigia = s.time.addEvent({ delay: 3400, loop: true, callback: () => {
    if (!s.patrulla || !s.patrulla.activa || ultimo.muerto) return;
    ultimo.setDir('down'); s.patrulla.radio = 210; c.sonido('latido');
    s.time.delayedCall(1700, () => { if (!ultimo.muerto) ultimo.setDir('up'); if (s.patrulla) s.patrulla.radio = 90; });
  } });
  // la procesión camina sola: el jugador se mueve mientras tanto
  (async () => {
    await Promise.all(fila.map(async (n, i) => {
      await c.esperar(i * 700);
      for (const [x, y] of ruta) { if (visto || n.muerto) return; await n.mover(x + (i % 2 ? 14 : -14), y + i * 10, 30); }
    }));
    vigia.remove();
    if (visto || f('novena_fin')) return;
    s.finPatrullaNovena = true;
    s.patrulla = null;
    for (const n of fila) n.setDir('up');
    s.novenaFila = fila; s.novenaRezo = rezo;
    PM.estado.flags.novena_arriba = true; s.actualizarCondicionales();
    s.evento(c2 => c2.decir('Arriba, donde empieza el camino viejo, se detienen frente a una reja de fierro.', L('mateo', 'Me tengo que acercar. Despacio, hasta el tocón.')));
  })();
}

async function atrapado(c, rezo) {
  rezo?.stop();
  c.finPatrulla();
  for (const n of Object.values(c.escena.npcs)) if (n.id && n.id.startsWith('nv_') && !n.muerto) n.setDir('down');
  c.sonido('susto');
  await c.decir(L('cofrade', '¿Quién anda ahí?'), 'La luz de una vela te da en la cara. Toda la fila se detiene y voltea.');
  await c.decir(L('mayordomo', 'Ah. Es usted, joven.'), L('mayordomo', 'Esto todavía no es para usted. Pero ya va a ser.'), 'Alguien te pone una mano en el hombro. Huele a cera y a tierra mojada.');
  await c.negro(true, 900);
  PM.estado.san = Math.max(0, PM.san() - 15);
  await c.decir('No recuerdas cómo bajaste del monte.');
  const r = await c.elegir('Te descubrieron. ¿Qué quieres hacer?', ['Intentarlo otra vez (desde el principio del camino).', 'Seguir con la historia: despertar en casa.']);
  if (r === 0) {
    c.escena.patrulla = null;
    PM.estado.flags.novena_arriba = false;
    return c.irA('orilla', 'inicio');
  }
  c.set('novena_fin'); c.set('novena_visto_por_ellos');
  c.irA('recamara', 'cama');
}

// arriba: la ofrenda en la reja
PM.MAPAS.orilla.disparadores.push({ id: 'novena_reja', una: true, x: 200, y: 110, w: 160, h: 90, si: () => f('novena_arriba') && !f('novena_fin'), fn: async c => {
  const s = c.escena, fila = s.novenaFila || [];
  c.jugador.setDir('up');
  await c.decir('Mateo se agacha detrás del tocón.', 'Dejan junto a la reja veladoras, un plato con tortillas y fruta... y una mochila negra.', L('mateo:miedo', 'La mochila de Kevin.'));
  await c.decir(L('mayordomo', 'Recibe lo que te damos...'), L('mayordomo', '...y vuelve a dormir.'));
  s.novenaRezo?.stop();
  await c.esperar(900);
  // del otro lado de la reja, Gabriel
  const g = c.crear('gabriel_reja', 'gabriel', 190, 50, 'down'); g.brilla = 40; g.sprite.setAlpha(0);
  await g.desvanecer(1200, 1);
  await c.decir('Del otro lado de la reja, en la oscuridad, hay un niño de sudadera amarilla.', 'Gabriel. Te está mirando a ti. Nadie más lo ve.');
  for (let i = 0; i < 4; i++) { g.setDir(i % 2 ? 'right' : 'left'); await c.esperar(380); }
  g.setDir('down');
  await c.decir('Esta vez no te llama.', 'Niega con la cabeza.');
  await g.desvanecer(1000); g.quitar();
  await c.esperar(600);
  for (const n of fila) { n.setDir('down'); n.mover(n.x + 60, n.y + 160, 40).then(() => n.quitar()); }
  await c.decir('La procesión baja por el otro lado. Mateo espera a que se apaguen las velas.');
  c.set('novena_fin'); c.pista('novena');
  await c.negro(true, 1500);
  c.irA('recamara', 'cama');
} });

// ---------- Bloque 18: madrugada del lunes ----------
{
  const R = PM.MAPAS.recamara;
  const entrarAntes = R.alEntrar;
  R.alEntrar = async (c, sp) => {
    if (f('novena_fin') && !f('cap1_fin')) return madrugada(c);
    if (entrarAntes) return entrarAntes(c, sp);
  };
}
async function madrugada(c) {
  c.set('cap1_fin');
  c.musica('12_gabriel_fin_capitulo', 0.6);
  await c.negro(false, 1500);
  if (f('novena_visto_por_ellos')) await c.decir('Mateo despierta en su cama. No recuerda cómo llegó.', 'Tiene lodo en los zapatos. Y en la almohada, cera de vela.');
  else await c.decir('Son las cuatro de la mañana. Mateo no ha dormido.');
  await c.decir('Abre el diario y lo lee todo, de corrido.');
  const ps = PM.estado.pistas;
  const lineas = [];
  if (ps.includes('cuaderno') || ps.includes('tumbas80')) lineas.push(L('mateo', 'En el ochenta faltan los expedientes de la clínica. Y en el panteón hay una fila de tumbas de esos mismos meses.'));
  if (ps.includes('sangre')) lineas.push(L('mateo', 'En el 2000, mamá les sacó sangre a todos los niños. Los resultados se quedaron en el centro de salud.'));
  lineas.push(L('mateo', 'Mamá trabajó ahí. La constancia, los expedientes, las vacunas...'));
  lineas.push(L('mateo', 'Y la enfermera huye de mí cada vez que me ve.'));
  await c.decir(...lineas);
  await c.decir(L('mateo:miedo', 'Todo pasa por ese centro de salud.'), L('mateo', 'Abre a las nueve.'));
  PM.guardar();
  await c.negro(true, 1800);
  await c.tarjeta('Fin del Capítulo 1', 'El regreso', 3400, false);
  await c.tarjeta('Capítulo 2', 'La clínica · Próximamente', 3200, false);
  PM.mostrarTitulo();
  c.negro(false, 800);
}
}
