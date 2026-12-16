// ============ La zona escolar y la escuela primaria "Benito Juárez" ============
// Un área aparte (como la plaza) y un edificio de dos pisos, pensado para crecer: en capítulos posteriores
// la escuela tendrá acertijos y criaturas en cada piso. En el Capítulo 1 solo se abre la planta baja.
{
const L = (q, t) => { const [h, c] = q.split(':'); return { q: h, c: c || 'neutral', t }; };
const f = k => PM.flag(k), tiene = k => PM.tiene(k);
const libre = () => f('escuela_libre'); // recorrido libre (menú de escenas): todo abierto
const img = (s, k, x, y, d = y, ox = 0.5, oy = 1) => s.add.image(x, y, k).setOrigin(ox, oy).setDepth(d);
const c1 = (s, k, x, y, d = y) => img(s, 'c1_' + k, x, y, d);
const pb = (s, k, x, y, d = y) => img(s, 'pb_' + k, x, y, d);

Object.assign(PM.PISTAS, {
  mural: 'En el periódico mural de la escuela sigue el cartel de la campaña de vacunación de agosto del 2000, con una foto de mamá.',
  espejo: 'En el espejo del baño de la escuela vi a Gabriel detrás de mí. En el vidrio decía: "AQUÍ ABAJO".',
});
const PIEZAS_ESC = ['edificio', 'anexo', 'canasta', 'asta', 'estrado', 'porton_i', 'porton_d', 'bicis', 'arbol_blanco', 'llantas', 'tambo', 'cooperativa',
  'lavabos', 'cubiculos', 'cubiculo_abierto', 'trapeador', 'sillas', 'campana', 'puerta_abierta', 'ventana_rejas', 'pupitre_caido',
  'casilleros', 'escalera_sube', 'escalera_baja', 'direccion', 'vitrina', 'librero2', 'tablero', 'bebedero', 'puerta',
  // escuela de noche
  'fusibles', 'tablero_llaves', 'estante', 'catre', 'valv_roja', 'valv_azul', 'valv_amarilla', 'registro', 'registro_abierto',
  'hielera', 'pizarron_gis', 'pupitres_circulo', 'escalerita', 'tinaco', 'mesa_maestros', 'tunel'];
PM.cargarEscuela = esc => {
  for (const k of PIEZAS_ESC) esc.load.image('es_' + k, `assets/escuela/${k}.png`);
  // pisos y muros (las texturas de salon() se llaman c1_suelo_*)
  for (const k of ['pasillo_piso', 'pasillo_pared', 'bano_piso', 'bano_pared', 'cisterna_agua', 'cisterna_pared', 'intendencia_piso', 'azotea_piso']) esc.load.image('c1_suelo_' + k, `assets/escuela/suelo_${k}.png`);
};
const es = (s, k, x, y, d = y) => img(s, 'es_' + k, x, y, d);

// ---------- piezas de pared (arte de Gemini) ----------
function puerta(s, x, letrero, abierta = false) {
  es(s, abierta ? 'puerta_abierta' : 'puerta', x, 97, -400);
  const g = s.add.graphics().setDepth(-400);
  g.fillStyle(0x2e6e46).fillRect(x - 22, 24, 44, 11);
  s.add.text(x, 29, letrero, { fontFamily: 'monospace', fontSize: '7px', color: '#ece8d6' }).setOrigin(0.5).setDepth(-399).setResolution(3);
}
const casilleros = (s, x) => es(s, 'casilleros', x, 100, -400);
const mural = (s, x) => es(s, 'tablero', x, 86, -400);
const bebedero = (s, x) => es(s, 'bebedero', x, 98, -400);

// ---------- La zona escolar (exterior) ----------
PM.MAPAS.zona_escolar = {
  w: 1280, h: 720,
  dibujar: s => {
    const A = PM.arte;
    A.suelo(s, 'zesc_suelo', 1280, 720, 11, (c, pat, r) => {
      c.fillStyle = pat('pasto_seco'); c.fillRect(0, 0, 1280, 720);
      A.manchas(c, pat, r, 'tierra', 10, [0, 80, 1280, 500], 22);
      A.parche(c, pat, r, 'tierra', 250, 330, 780, 250, 4);           // patio de tierra
      A.parche(c, pat, r, 'banqueta', 380, 330, 520, 230);              // plaza cívica de cemento
      A.bordeOscuro(c, 380, 330, 520, 230);
      A.parche(c, pat, r, 'banqueta', 380, 318, 520, 14);
      A.parche(c, pat, r, 'empedrado', 0, 606, 1280, 80, 3);            // la calle
      A.parche(c, pat, r, 'banqueta', 0, 592, 1280, 16);
      A.parche(c, pat, r, 'banqueta', 600, 560, 80, 36);                // la entrada
      // cancha pintada en la plaza cívica
      c.strokeStyle = 'rgba(240,236,220,0.55)'; c.lineWidth = 2;
      c.strokeRect(420, 372, 300, 160); c.beginPath(); c.moveTo(570, 372); c.lineTo(570, 532); c.stroke();
      c.beginPath(); c.arc(570, 452, 26, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, 606, 1280, 5);
    });
    A.arbolesAtras(s, PM.rnd(9), 0, 1280, 20, 110);
    img(s, 'es_edificio', 640, 330);
    img(s, 'es_anexo', 1000, 336);
    // la reja con su portón abierto
    for (let x = 262; x < 1140; x += 48) if (x < 570 || x > 710) c1(s, 'reja_escuela', x, 584);
    es(s, 'porton_i', 604, 588); es(s, 'porton_d', 688, 588);
    const g = s.add.graphics().setDepth(300);
    // la reja cerca toda la escuela, también por los lados (vista desde arriba: barrotes, travesaños y postes)
    for (const x of [252, 1131]) {
      const r = s.add.graphics().setDepth(300);
      r.fillStyle(0x000000, 0.25).fillRect(x + 2, 118, 6, 466);               // sombra
      r.fillStyle(0x3a3036).fillRect(x - 3, 118, 2, 466).fillRect(x + 3, 118, 2, 466); // travesaños
      for (let y = 120; y < 584; y += 5) { r.fillStyle(0x2a2226).fillRect(x - 4, y, 10, 2); r.fillStyle(0x6a5a62).fillRect(x - 4, y, 10, 1); } // barrotes
      for (let y = 118; y < 584; y += 48) { r.fillStyle(0x1a1416).fillRect(x - 5, y, 12, 8); r.fillStyle(0x7a6a72).fillRect(x - 4, y + 1, 10, 2); } // postes
    }
    es(s, 'asta', 470, 384); c1(s, 'columpios', 310, 470);
    es(s, 'canasta', 746, 532); es(s, 'estrado', 820, 424);
    es(s, 'arbol_blanco', 1060, 476); es(s, 'bicis', 880, 566); es(s, 'llantas', 362, 548); es(s, 'tambo', 884, 352);
    A.pz(s, 'casa_ocre', 1190, 590); A.pz(s, 'tienda2', 110, 592);
    A.pz(s, 'laurel', 200, 560); A.pz(s, 'laurel', 1180, 440); A.pz(s, 'agave', 360, 300); A.pz(s, 'bote', 900, 590); A.pz(s, 'poste', 1070, 604);
    A.pz(s, 'farol', 560, 600); A.pz(s, 'farol', 960, 600);
  },
  solidos: [[400, 160, 480, 166], [890, 220, 222, 112], [0, 0, 1280, 120], [254, 572, 370, 18], [668, 572, 472, 18], [250, 120, 6, 460], [1128, 120, 6, 460],
    [1124, 500, 132, 86], [40, 480, 140, 108], [440, 360, 30, 20], [280, 450, 60, 22], [740, 520, 12, 12], [0, 700, 1280, 20], [782, 400, 76, 22], [1050, 462, 20, 12], [850, 548, 60, 16], [332, 534, 60, 12], [874, 340, 22, 12]],
  spawns: { inicio: [30, 646, 'right'], escuela: [640, 344, 'down'], salida: [640, 560, 'up'] },
  musica: () => f('noche') ? null : '08_casa_elena',
  amb: () => f('noche') ? 'noche' : 'tarde',
  luz: () => f('noche') ? { a: 0.78, color: 0x050812, r: 110, luces: [[560, 540, 110], [960, 540, 110]] } : null,
  lugares: [{ t: 'Escuela primaria "Benito Juárez"', x: 250, y: 120, w: 900, h: 470 }, { t: 'Calle de la escuela', x: 0, y: 590, w: 1280, h: 130 }],
  salidas: [{ x: 0, y: 610, w: 10, h: 80, a: 'plaza', sp: 'escuela' }],
  npcs: [
    { id: 'maestra_casa', k: 'maestra', x: 1190, y: 606, dir: 'down', si: () => !f('escuela_abierta') && !libre(), hablar: async c => {
      await c.decir(L('maestra', '¿Sí? ...¿Mateo? ¿Mateo Álvarez?'), L('maestra', 'Ya estás grande. Yo fui tu maestra de segundo. Y la de tu hermano.'),
        L('mateo', 'Quería ver la escuela. El salón de Gabriel.'), L('maestra', 'Está cerrada desde marzo, por la pandemia. Pero ándale, te abro.'),
        L('maestra', 'Nomás la planta baja, ¿eh? Arriba no. Arriba está cerrado desde hace años.'));
      await c.negro(true, 500);
      c.set('escuela_abierta');
      c.npc('maestra_casa')?.quitar();
      await c.negro(false, 500);
      await c.decir('La maestra abre el portón y la puerta de la escuela. "Te espero en el salón de segundo."');
    } },
  ],
  inter: [
    { x: 612, y: 318, w: 56, h: 24, fn: c => {
      if (!f('escuela_abierta') && !libre()) return c.decir('La puerta de la escuela tiene una cadena con candado.', L('mateo', 'La maestra vive al lado, en la casa amarilla.'));
      return c.irA('escuela_pb', 'entrada');
    } },
    { x: 1166, y: 584, w: 50, h: 24, si: () => f('escuela_abierta') || libre(), fn: c => c.decir('La casa de la maestra. Por la ventana se ve una tele prendida, sin volumen.') },
    { x: 84, y: 586, w: 54, h: 24, fn: c => c.decir('La papelería. La cortina está abajo.', 'Un letrero de cartulina: "Hay monografías, mapas y copias. Lunes a viernes."') },
    { x: 446, y: 372, w: 50, h: 24, fn: c => c.decir('La asta bandera, sin bandera. La cuerda golpea el tubo con el viento: tin... tin... tin...') },
    { x: 282, y: 470, w: 60, h: 24, fn: c => c.decir('Los columpios. Uno se mece solo, despacio.', 'No hace viento.') },
    { x: 914, y: 330, w: 80, h: 24, fn: c => c.decir('El anexo: los baños de afuera y la cooperativa escolar. Cerrado.') },
    { x: 724, y: 520, w: 44, h: 24, fn: c => c.decir('La canasta de básquet. La red está rota. En el tablero alguien escribió con plumón: "G + M".') },
    { x: 780, y: 420, w: 80, h: 22, fn: c => c.decir('El estrado de los honores a la bandera. Los lunes, aquí se cantaba el himno.', 'En el escalón hay cera de veladora, ya dura.') },
    { x: 846, y: 562, w: 68, h: 20, fn: c => c.decir('Una bicicleta encadenada al bicicletero. Tiene las llantas ponchadas y telarañas en los rayos.', 'Lleva ahí desde marzo. O desde antes.') },
    { x: 330, y: 546, w: 64, h: 20, fn: c => c.decir('Llantas pintadas de colores, medio enterradas. Ahí brincaban en el recreo.') },
  ],
  alEntrar: async c => {
    if (f('zona_escolar_vista')) return;
    c.set('zona_escolar_vista');
    await c.decir('La escuela primaria "Benito Juárez". Dos pisos, rejas en todas las ventanas.', 'Aquí estudiaron Mateo y Gabriel.');
  },
};

// ---------- Planta baja ----------
const PB_PUERTAS = [ // [x, letrero, destino o null si está cerrada, texto si cerrada]
  [170, 'DIRECCIÓN', null, 'La dirección. Cerrada con llave. Por la rendija de abajo sale aire frío.'],
  [380, '1° A', null, 'El salón de primero. Cerrado. Por la ventanita se ven las sillas encima de las mesas.'],
  [600, '2° A', ['escuela', 'inicio'], null],
  [820, 'BAÑOS', ['escuela_bano', 'inicio'], null],
  [1010, 'INTENDENCIA', null, 'Intendencia. Cerrada. Huele a cloro y a algo más dulce, podrido.'],
];
PM.MAPAS.escuela_pb = {
  w: 1280, h: 400,
  dibujar: s => {
    PM.arte.salon(s, 'esc_pb_fondo', 'pasillo_pared', 'pasillo_piso', 1280, 400);
    for (const [x, t] of PB_PUERTAS) puerta(s, x, t, t === 'BAÑOS');
    casilleros(s, 505); casilleros(s, 920); mural(s, 280); mural(s, 720); bebedero(s, 1090);
    c1(s, 'foto_grupo', 60, 70, -400); es(s, 'campana', 120, 40, -400);
    es(s, 'escalera_sube', 1200, 150, 140);
    if (!f('p1_abierto') && !libre()) { const g = s.add.graphics().setDepth(300); g.lineStyle(2, 0x8a8a8a); for (let i = 0; i < 5; i++) g.strokeEllipse(1168 + i * 16, 132, 14, 8); g.fillStyle(0xb09040).fillRect(1196, 130, 8, 10); }
    es(s, 'vitrina', 60, 190);
  },
  solidos: [...PM.arte.murosSalon(1280, 400), [36, 150, 48, 40], [1158, 96, 6, 56], [1236, 96, 6, 56]],
  spawns: { inicio: [640, 376, 'up'], entrada: [640, 376, 'up'], '2a': [600, 124, 'down'], bano: [820, 124, 'down'], escalera: [1200, 176, 'down'] },
  musica: null,
  amb: 'interior',
  luz: () => ({ a: f('noche') ? 0.8 : 0.45, color: 0x0c0e12, r: 100, luces: [[640, 300, 120]] }),
  lugares: [{ t: 'Escuela · planta baja', x: 0, y: 0, w: 1280, h: 400 }],
  salidas: [{ x: 616, y: 390, w: 48, h: 10, a: 'zona_escolar', sp: 'escuela' }],
  inter: [
    ...PB_PUERTAS.map(([x, t, dest, txt]) => ({ x: x - 20, y: 96, w: 40, h: 24, fn: async c => {
      if (f('ne') && !f('amanecer') && PM.ESC_NOCHE && await PM.ESC_NOCHE.puerta(c, 'pb', t)) return;
      return dest ? c.irA(dest[0], dest[1]) : c.decir(txt);
    } })),
    { x: 240, y: 96, w: 80, h: 24, fn: async c => {
      await c.decir('El periódico mural. Los papeles están amarillos, de hace veinte años. Nadie los quitó.',
        '"CAMPAÑA DE VACUNACIÓN · AGOSTO 2000 · Centro de Salud de Pueblo Milagro".', 'Una foto: una doctora joven rodeada de niños formados. Es mamá. Sonríe.',
        'Abajo, el calendario de la revisión médica, salón por salón:', '"Lun 21: 1° A y 1° B · Mar 22: 2° B · Mié 23: 2° A · Jue 24: 3° A y 3° B · Vie 25: 4° A"');
      c.pista('mural');
    } },
    { x: 680, y: 96, w: 80, h: 24, fn: c => c.decir('Dibujos de los niños de segundo: "Mi familia", "Mi pueblo".', 'En uno, todos los niños están en la plaza. Atrás, en el monte, alguien dibujó una figura blanca, flaca, con los brazos muy largos.', 'Se llama "La señora de la mina". Lo firmó Gabriel.') },
    { x: 120, y: 96, w: 30, h: 20, fn: c => c.decir('El timbre de la escuela. Tiene el cable cortado.', 'Aun así, Mateo juraría que lo escuchó sonar cuando cruzó el patio.') },
    { x: 466, y: 96, w: 80, h: 24, fn: c => c.decir('Casilleros de lámina. Uno está abierto. Adentro hay un suéter de niño, verde, con el nombre bordado: "Kevin R."', L('mateo', '¿Kevin estudió aquí? Claro... tenía diecisiete. En el 2010 estaría en esta escuela.')) },
    { x: 1076, y: 96, w: 28, h: 22, fn: c => c.decir('Un bebedero. Mateo aprieta el botón.', 'Sale agua color té. Luego nada.') },
    { x: 1166, y: 140, w: 68, h: 30, fn: c => {
      if (f('p1_abierto') || libre()) return c.irA('escuela_p1', 'escalera');
      if (f('ne') && PM.ESC_NOCHE) return PM.ESC_NOCHE.escalera(c);
      return c.decir('La escalera al primer piso tiene una cadena con candado.', 'De arriba baja un olor a humedad. Y, muy bajito, un rechinido: alguien arrastra una silla.', L('mateo', 'La maestra dijo que arriba está cerrado desde hace años.'));
    } },
    { x: 36, y: 188, w: 48, h: 20, fn: c => c.decir('La vitrina de trofeos: fútbol 1998, escoltas 2003, concurso de altares 2019.', 'Hay un hueco vacío con una plaquita: "Primer lugar, declamación, 2000". La copa no está.') },
  ],
  alEntrar: async c => {
    if (f('pb_vista')) return;
    c.set('pb_vista');
    await c.decir('El pasillo huele a encierro. Las ventanas tienen polvo de meses.', 'El salón de segundo es el tercero. "2° A".');
  },
};

// ---------- Los baños ----------
PM.MAPAS.escuela_bano = {
  w: 640, h: 360,
  dibujar: s => {
    PM.arte.salon(s, 'esc_bano_fondo', 'bano_pared', 'bano_piso', 640, 360);
    es(s, 'lavabos', 140, 124, 124);
    es(s, 'cubiculos', 365, 148, 148); es(s, 'cubiculo_abierto', 464, 148, 148);
    es(s, 'ventana_rejas', 560, 66, -400); es(s, 'trapeador', 580, 170); es(s, 'pupitre_caido', 540, 250);
    s.reflejo = null;
  },
  solidos: [...PM.arte.murosSalon(640, 360), [300, 96, 196, 50], [72, 96, 136, 26], [566, 156, 28, 14], [522, 236, 36, 14]],
  spawns: { inicio: [320, 326, 'up'] },
  musica: null, amb: 'interior',
  luz: () => ({ a: 0.55, color: 0x0a1012, r: 90, luces: [[320, 200, 120]] }),
  lugares: [{ t: 'Escuela · baños', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_pb', sp: 'bano' }],
  inter: [
    { x: 70, y: 118, w: 140, h: 24, fn: async c => {
      if (f('espejo_visto')) return c.decir('El espejo. Mateo no quiere volver a mirarlo mucho rato.');
      await c.decir('El espejo está manchado. Mateo se ve cansado, con ojeras.');
      c.sonido('latido');
      const g = c.crear('reflejo', 'gabriel', 172, 64, 'down'); g.brilla = 0; g.sprite.setAlpha(0).setDepth(126).setTint(0x8aa0a8);
      // solo se ve dentro del marco del espejo
      const mk = c.escena.make.graphics({ add: false }); mk.fillStyle(0xffffff).fillRect(74, 22, 132, 42); g.sprite.setMask(mk.createGeometryMask());
      await g.desvanecer(500, 0.85);
      await c.decir('Detrás de él, en el reflejo, hay un niño de sudadera amarilla.', 'Mateo se voltea. No hay nadie.');
      g.quitar();
      PM.estado.san = Math.max(0, PM.san() - 5);
      await c.decir('Vuelve a mirar el espejo. Solo está él.', 'En el vidrio, por dentro, alguien escribió con el dedo en el vaho: "AQUÍ ABAJO"');
      c.set('espejo_visto'); c.pista('espejo');
    } },
    { x: 440, y: 144, w: 50, h: 22, si: () => !(PM.ESC_NOCHE && PM.ESC_NOCHE.ne && PM.ESC_NOCHE.ne()), fn: c => c.decir('La puerta del tercer baño está abierta. Adentro, en la pared, muchas rayitas hechas con lápiz, de cinco en cinco.', 'Como cuando alguien cuenta los días.') },
  ],
};

// ---------- Primer piso (cerrado en el Capítulo 1) ----------
const P1_PUERTAS = [
  [170, '4° A', null, 'Cuarto año. Cerrado. Del otro lado se oye una gota, cada segundo exacto.'],
  [380, '5° A', null, 'Quinto año. La perilla está helada.'],
  [600, 'BIBLIOTECA', ['escuela_biblioteca', 'inicio'], null],
  [820, '6° A', null, 'Sexto año. En el vidrio alguien pegó un papel por dentro: "NO ABRAN".'],
  [1010, 'MAESTROS', null, 'Sala de maestros. Cerrada con llave.'],
];
PM.MAPAS.escuela_p1 = {
  w: 1280, h: 400,
  dibujar: s => {
    PM.arte.salon(s, 'esc_p1_fondo', 'pasillo_pared', 'pasillo_piso', 1280, 400, false);
    for (const [x, t] of P1_PUERTAS) puerta(s, x, t, t === 'BIBLIOTECA');
    casilleros(s, 505); casilleros(s, 920); mural(s, 280);
    es(s, 'ventana_rejas', 700, 80, -400); es(s, 'ventana_rejas', 1110, 80, -400);
    es(s, 'escalera_baja', 1200, 160, 140);
    puerta(s, 60, 'AZOTEA');
    // sillas tiradas en el pasillo
    es(s, 'sillas', 712, 270); es(s, 'pupitre_caido', 300, 310);
  },
  solidos: [[0, 0, 1280, 100], [0, 0, 16, 400], [1264, 0, 16, 400], [0, 384, 1280, 16], [690, 256, 44, 16], [284, 300, 34, 12], [1158, 96, 6, 64], [1236, 96, 6, 64]],
  spawns: { inicio: [1200, 186, 'down'], escalera: [1200, 186, 'down'], biblioteca: [600, 124, 'down'] },
  musica: null, amb: 'interior',
  luz: () => ({ a: 0.82, color: 0x06070a, r: 100, luces: [] }),
  lugares: [{ t: 'Escuela · primer piso', x: 0, y: 0, w: 1280, h: 400 }],
  inter: [
    ...P1_PUERTAS.map(([x, t, dest, txt]) => ({ x: x - 20, y: 96, w: 40, h: 24, fn: async c => {
      if (f('ne') && !f('amanecer') && PM.ESC_NOCHE && await PM.ESC_NOCHE.puerta(c, 'p1', t)) return;
      return dest ? c.irA(dest[0], dest[1]) : c.decir(txt);
    } })),
    { x: 1166, y: 140, w: 68, h: 34, fn: c => c.irA('escuela_pb', 'escalera') },
    { x: 690, y: 274, w: 46, h: 20, fn: c => c.decir('Sillas amontonadas en medio del pasillo, como una barricada.', 'Alguien quería que nadie pasara. O que nada saliera.') },
    { x: 36, y: 96, w: 48, h: 24, fn: async c => {
      if (f('ne') && PM.ESC_NOCHE && await PM.ESC_NOCHE.puerta(c, 'p1', 'AZOTEA')) return;
      return c.decir('La puerta de la azotea. Tiene tres candados nuevos.');
    } },
    { x: 240, y: 96, w: 80, h: 24, fn: c => c.decir('Otro periódico mural. Este es de 1980: "Kermés pro-reconstrucción del templo".', 'En la foto, los niños sonríen. Tres de ellos tienen la cara tachada con pluma.') },
  ],
  alEntrar: async c => {
    if (f('p1_visto')) return;
    c.set('p1_visto');
    await c.decir('El primer piso está a oscuras. Las ventanas están tapadas con cartón.', '(Esta parte de la escuela se abre en un capítulo posterior: aquí habrá acertijos y criaturas.)');
  },
};
PM.MAPAS.escuela_biblioteca = {
  w: 640, h: 360,
  dibujar: s => {
    PM.arte.salon(s, 'esc_bib_fondo', 'pasillo_pared', 'pasillo_piso', 640, 360);
    for (const x of [60, 120, 180, 460, 520, 580]) es(s, 'librero2', x, 150);
    es(s, 'direccion', 320, 166);
    for (const [x, y] of [[250, 230], [390, 230], [250, 300], [390, 300]]) { const g = s.add.graphics().setDepth(y); g.fillStyle(0x6a4a2c).fillRect(x - 40, y - 20, 80, 22); g.fillStyle(0x8a6440).fillRect(x - 38, y - 18, 76, 16); }
  },
  solidos: [...PM.arte.murosSalon(640, 360), [36, 100, 168, 52], [436, 100, 168, 52], [286, 140, 70, 24], [210, 210, 80, 22], [350, 210, 80, 22], [210, 280, 80, 22], [350, 280, 80, 22]],
  spawns: { inicio: [320, 336, 'up'] },
  musica: null, amb: 'interior',
  luz: () => ({ a: 0.82, color: 0x06070a, r: 100, luces: [] }),
  lugares: [{ t: 'Escuela · biblioteca', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_p1', sp: 'biblioteca' }],
  inter: [
    { x: 210, y: 200, w: 80, h: 34, fn: c => c.decir('Un libro abierto sobre la mesa: "Leyendas de Pueblo Milagro".', 'En la tarjeta de préstamo, el último nombre, con letra de niño: "Gabriel Á. · 2° A · Devolución: —"') },
    { x: 284, y: 162, w: 74, h: 20, fn: c => c.decir('El escritorio de la bibliotecaria. Una computadora vieja, de las gordas, y el archivero.', 'En el cajón de arriba: tarjetas de préstamo amarradas con liga. La de hasta arriba es la de Gabriel.') },
    { x: 36, y: 150, w: 168, h: 20, fn: c => c.decir('Libreros con libros de texto gratuitos de los noventa. Huelen a humedad.') },
  ],
};
}
