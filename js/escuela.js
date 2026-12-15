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
PM.cargarEscuela = esc => { esc.load.image('es_edificio', 'assets/escuela/edificio.png'); esc.load.image('es_anexo', 'assets/escuela/anexo.png'); };

// ---------- piezas dibujadas: puertas, casilleros, escaleras, baños ----------
function puerta(s, x, letrero, abierta = false) {
  const g = s.add.graphics().setDepth(-400);
  g.fillStyle(0x3a2616).fillRect(x - 17, 36, 34, 60);
  g.fillStyle(abierta ? 0x140c08 : 0x7a5232).fillRect(x - 14, 39, 28, 57);
  if (!abierta) { g.fillStyle(0x8d6340).fillRect(x - 12, 42, 24, 22).fillRect(x - 12, 68, 24, 24); g.fillStyle(0x9fc3c8).fillRect(x - 8, 46, 16, 12); g.fillStyle(0xd8c070).fillRect(x + 8, 70, 3, 3); }
  g.fillStyle(0x2e6e46).fillRect(x - 22, 22, 44, 11);
  s.add.text(x, 27, letrero, { fontFamily: 'monospace', fontSize: '7px', color: '#ece8d6' }).setOrigin(0.5).setDepth(-399).setResolution(3);
}
function casilleros(s, x, n) {
  const g = s.add.graphics().setDepth(-400);
  for (let i = 0; i < n; i++) {
    const cx = x + i * 14;
    g.fillStyle(0x2c3a40).fillRect(cx, 44, 13, 52); g.fillStyle(0x5d7680).fillRect(cx + 1, 45, 11, 50);
    g.fillStyle(0x3f525a).fillRect(cx + 3, 48, 7, 2).fillRect(cx + 3, 52, 7, 2).fillRect(cx + 3, 56, 7, 2);
    g.fillStyle(0xcfc6a0).fillRect(cx + 9, 70, 2, 4);
    if ((i * 7 + x) % 5 === 0) { g.fillStyle(0x101418).fillRect(cx + 1, 45, 11, 50); g.fillStyle(0x5d7680).fillRect(cx + 10, 45, 3, 50); } // uno abierto
  }
}
function escalera(s, x, y, sube) {
  const g = s.add.graphics().setDepth(y - 60);
  for (let i = 0; i < 8; i++) {
    const yy = y - 64 + i * 8, sh = sube ? 1 - i / 10 : 0.4 + i / 14;
    g.fillStyle(Phaser.Display.Color.GetColor(150 * sh, 140 * sh, 120 * sh)).fillRect(x - 36, yy, 72, 7);
    g.fillStyle(0x2a241c).fillRect(x - 36, yy + 7, 72, 1);
  }
  g.fillStyle(0x6b5a40).fillRect(x - 40, y - 66, 4, 66).fillRect(x + 36, y - 66, 4, 66);
}
function mural(s, x) {
  const g = s.add.graphics().setDepth(-400);
  g.fillStyle(0x5a3a22).fillRect(x - 40, 40, 80, 44); g.fillStyle(0xb78f5c).fillRect(x - 37, 43, 74, 38);
  for (const [px, py, w, h, col] of [[-32, 46, 20, 14, 0xf0ead8], [-8, 47, 16, 22, 0xe8d090], [12, 45, 22, 16, 0xf4f0e8], [-30, 64, 18, 14, 0xd8e4f0], [-6, 72, 26, 8, 0xf0ead8], [22, 64, 10, 14, 0xe0b0b0]])
    g.fillStyle(col).fillRect(x + px, py, w, h).fillStyle(0xc02020).fillRect(x + px + w / 2 - 1, py - 1, 2, 2);
}
function bebedero(s, x) { const g = s.add.graphics().setDepth(112); g.fillStyle(0x8a9aa0).fillRect(x - 10, 96, 20, 16); g.fillStyle(0xc8d4d8).fillRect(x - 8, 98, 16, 5); g.fillStyle(0x4a5a60).fillRect(x - 2, 104, 4, 8); }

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
    for (let x = 262; x < 1140; x += 48) if (x < 590 || x > 690) c1(s, 'reja_escuela', x, 584);
    const g = s.add.graphics().setDepth(300);
    g.fillStyle(0x2a2e30); for (let y = 330; y < 584; y += 6) { g.fillRect(250, y, 3, 4); g.fillRect(1130, y, 3, 4); }
    c1(s, 'bandera', 470, 380); c1(s, 'columpios', 310, 470);
    // la canasta de básquet
    const b = s.add.graphics().setDepth(530); b.fillStyle(0x3a3a3a).fillRect(744, 470, 4, 60); b.fillStyle(0xe8e4d8).fillRect(730, 456, 32, 20); b.fillStyle(0xc04020).fillRect(740, 474, 12, 2);
    A.pz(s, 'casa_ocre', 1190, 590); A.pz(s, 'tienda2', 110, 592);
    A.pz(s, 'laurel', 200, 560); A.pz(s, 'laurel', 1180, 440); A.pz(s, 'agave', 360, 300); A.pz(s, 'bote', 900, 590); A.pz(s, 'poste', 1070, 604);
    A.pz(s, 'farol', 560, 600); A.pz(s, 'farol', 960, 600);
  },
  solidos: [[400, 160, 480, 166], [890, 220, 222, 112], [0, 0, 1280, 120], [254, 572, 336, 18], [690, 572, 450, 18], [250, 330, 6, 250], [1128, 330, 6, 250],
    [1124, 500, 132, 86], [40, 480, 140, 108], [440, 360, 30, 20], [280, 450, 60, 22], [742, 520, 10, 10], [0, 700, 1280, 20]],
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
    PM.arte.salon(s, 'esc_pb_fondo', 'escuela_pared', 'escuela_piso', 1280, 400);
    for (const [x, t] of PB_PUERTAS) puerta(s, x, t);
    casilleros(s, 464, 6); casilleros(s, 900, 5); mural(s, 280); mural(s, 720); bebedero(s, 1090);
    c1(s, 'foto_grupo', 60, 70, -400);
    escalera(s, 1200, 210, true);
    if (!f('p1_abierto') && !libre()) { const g = s.add.graphics().setDepth(300); g.lineStyle(2, 0x8a8a8a); for (let i = 0; i < 5; i++) g.strokeEllipse(1166 + i * 16, 150, 14, 8); g.fillStyle(0xb09040).fillRect(1196, 148, 8, 10); }
    c1(s, 'librero', 60, 190);
  },
  solidos: [...PM.arte.murosSalon(1280, 400), [36, 140, 48, 50], [1080, 96, 20, 16]],
  spawns: { inicio: [640, 376, 'up'], entrada: [640, 376, 'up'], '2a': [600, 124, 'down'], bano: [820, 124, 'down'], escalera: [1150, 230, 'left'] },
  musica: null,
  amb: 'interior',
  luz: () => ({ a: f('noche') ? 0.8 : 0.45, color: 0x0c0e12, r: 100, luces: [[640, 300, 120]] }),
  lugares: [{ t: 'Escuela · planta baja', x: 0, y: 0, w: 1280, h: 400 }],
  salidas: [{ x: 616, y: 390, w: 48, h: 10, a: 'zona_escolar', sp: 'escuela' }],
  inter: [
    ...PB_PUERTAS.map(([x, t, dest, txt]) => ({ x: x - 20, y: 96, w: 40, h: 24, fn: c => dest ? c.irA(dest[0], dest[1]) : c.decir(txt) })),
    { x: 240, y: 96, w: 80, h: 24, fn: async c => {
      await c.decir('El periódico mural. Los papeles están amarillos, de hace veinte años. Nadie los quitó.',
        '"CAMPAÑA DE VACUNACIÓN · AGOSTO 2000 · Centro de Salud de Pueblo Milagro".', 'Una foto: una doctora joven rodeada de niños formados. Es mamá. Sonríe.');
      c.pista('mural');
    } },
    { x: 680, y: 96, w: 80, h: 24, fn: c => c.decir('Dibujos de los niños de segundo: "Mi familia", "Mi pueblo".', 'En uno, todos los niños están en la plaza. Atrás, en el monte, alguien dibujó una figura blanca, flaca, con los brazos muy largos.', 'Se llama "La señora de la mina". Lo firmó Gabriel.') },
    { x: 460, y: 96, w: 90, h: 24, fn: c => c.decir('Casilleros de lámina. Uno está abierto. Adentro hay un suéter de niño, verde, con el nombre bordado: "Kevin R."', L('mateo', '¿Kevin estudió aquí? Claro... tenía diecisiete. En el 2010 estaría en esta escuela.')) },
    { x: 1080, y: 112, w: 22, h: 20, fn: c => c.decir('Un bebedero. Mateo aprieta el botón.', 'Sale agua color té. Luego nada.') },
    { x: 1150, y: 150, w: 100, h: 70, fn: c => {
      if (f('p1_abierto') || libre()) return c.irA('escuela_p1', 'escalera');
      return c.decir('La escalera al primer piso tiene una cadena con candado.', 'De arriba baja un olor a humedad. Y, muy bajito, un rechinido: alguien arrastra una silla.', L('mateo', 'La maestra dijo que arriba está cerrado desde hace años.'));
    } },
    { x: 36, y: 186, w: 48, h: 20, fn: c => c.decir('La vitrina de trofeos: fútbol 1998, escoltas 2003, concurso de altares 2019.', 'Hay un hueco vacío con una plaquita: "Primer lugar, declamación, 2000". La copa no está.') },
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
    if (!s.textures.exists('esc_bano_fondo')) {
      const tx = s.textures.createCanvas('esc_bano_fondo', 640, 360), c = tx.context;
      c.fillStyle = '#c9ccc4'; c.fillRect(0, 0, 640, 360);
      c.fillStyle = '#9ea39a'; for (let x = 0; x < 640; x += 16) c.fillRect(x, 0, 1, 360); for (let y = 0; y < 360; y += 16) c.fillRect(0, y, 640, 1);
      c.fillStyle = '#7fa6a0'; c.fillRect(0, 0, 640, 96); c.fillStyle = '#6a908a'; for (let x = 0; x < 640; x += 12) c.fillRect(x, 0, 1, 96); for (let y = 0; y < 96; y += 12) c.fillRect(0, y, 640, 1);
      c.fillStyle = 'rgba(60,50,30,0.18)'; for (let i = 0; i < 40; i++) c.fillRect((i * 97) % 640, 100 + (i * 53) % 250, 22, 10);
      c.fillStyle = '#3d2c20'; c.fillRect(0, 0, 14, 360); c.fillRect(626, 0, 14, 360); c.fillRect(0, 344, 296, 16); c.fillRect(344, 344, 296, 16);
      tx.refresh();
    }
    img(s, 'esc_bano_fondo', 0, 0, -1000, 0, 0);
    const g = s.add.graphics().setDepth(140);
    for (let i = 0; i < 5; i++) { const x = 300 + i * 64; g.fillStyle(0x6f8a84).fillRect(x, 60, 58, 80); g.fillStyle(0x86a49e).fillRect(x + 3, 64, 52, 72); g.fillStyle(0x4c605c).fillRect(x + 44, 96, 4, 6); if (i === 2) { g.fillStyle(0x1a1a18).fillRect(x + 3, 64, 52, 72); g.fillStyle(0x86a49e).fillRect(x + 3, 64, 10, 72); } }
    const m = s.add.graphics().setDepth(-400);
    m.fillStyle(0x6a6a60).fillRect(40, 20, 200, 50); m.fillStyle(0xa8bcc0).fillRect(44, 24, 192, 42); m.fillStyle(0xd0dde0).fillRect(60, 28, 30, 6);
    const lv = s.add.graphics().setDepth(118); for (let i = 0; i < 3; i++) { lv.fillStyle(0xe8e8e0).fillRect(56 + i * 64, 98, 40, 18); lv.fillStyle(0x9aa0a0).fillRect(72 + i * 64, 94, 6, 6); }
    s.reflejo = null;
  },
  solidos: [[0, 0, 640, 100], [0, 0, 14, 360], [626, 0, 14, 360], [0, 344, 296, 16], [344, 344, 296, 16], [296, 60, 324, 84], [50, 96, 190, 22]],
  spawns: { inicio: [320, 326, 'up'] },
  musica: null, amb: 'interior',
  luz: () => ({ a: 0.55, color: 0x0a1012, r: 90, luces: [[320, 200, 120]] }),
  lugares: [{ t: 'Escuela · baños', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_pb', sp: 'bano' }],
  inter: [
    { x: 40, y: 112, w: 200, h: 24, fn: async c => {
      if (f('espejo_visto')) return c.decir('El espejo. Mateo no quiere volver a mirarlo mucho rato.');
      await c.decir('El espejo está manchado. Mateo se ve cansado, con ojeras.');
      c.sonido('latido');
      const g = c.crear('reflejo', 'gabriel', 150, 74, 'down'); g.brilla = 0; g.sprite.setAlpha(0).setDepth(-390).setTint(0x8aa0a8);
      await g.desvanecer(500, 0.85);
      await c.decir('Detrás de él, en el reflejo, hay un niño de sudadera amarilla.', 'Mateo se voltea. No hay nadie.');
      g.quitar();
      PM.estado.san = Math.max(0, PM.san() - 5);
      await c.decir('Vuelve a mirar el espejo. Solo está él.', 'En el vidrio, por dentro, alguien escribió con el dedo en el vaho: "AQUÍ ABAJO"');
      c.set('espejo_visto'); c.pista('espejo');
    } },
    { x: 428, y: 140, w: 58, h: 20, fn: c => c.decir('La puerta del tercer baño está abierta. Adentro, en la pared, muchas rayitas hechas con lápiz, de cinco en cinco.', 'Como cuando alguien cuenta los días.') },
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
    PM.arte.salon(s, 'esc_p1_fondo', 'escuela_pared', 'escuela_piso', 1280, 400, false);
    for (const [x, t] of P1_PUERTAS) puerta(s, x, t);
    casilleros(s, 464, 6); casilleros(s, 900, 5); mural(s, 280);
    escalera(s, 1200, 210, false);
    const g = s.add.graphics().setDepth(-400); g.fillStyle(0x2a2a2e).fillRect(40, 30, 40, 66); g.fillStyle(0x4a4a50).fillRect(43, 33, 34, 63);
    s.add.text(60, 24, 'AZOTEA', { fontFamily: 'monospace', fontSize: '7px', color: '#ece8d6' }).setOrigin(0.5).setDepth(-399).setResolution(3);
    // sillas tiradas en el pasillo
    const sl = s.add.graphics().setDepth(260);
    for (const [x, y] of [[700, 250], [722, 262], [300, 300]]) { sl.fillStyle(0x6a4a2c).fillRect(x, y, 16, 4).fillRect(x + 2, y + 4, 2, 8).fillRect(x + 12, y + 4, 2, 8); }
  },
  solidos: [[0, 0, 1280, 100], [0, 0, 16, 400], [1264, 0, 16, 400], [0, 384, 1280, 16]],
  spawns: { inicio: [1150, 230, 'left'], escalera: [1150, 230, 'left'], biblioteca: [600, 124, 'down'] },
  musica: null, amb: 'interior',
  luz: () => ({ a: 0.82, color: 0x06070a, r: 100, luces: [] }),
  lugares: [{ t: 'Escuela · primer piso', x: 0, y: 0, w: 1280, h: 400 }],
  inter: [
    ...P1_PUERTAS.map(([x, t, dest, txt]) => ({ x: x - 20, y: 96, w: 40, h: 24, fn: c => dest ? c.irA(dest[0], dest[1]) : c.decir(txt) })),
    { x: 1150, y: 150, w: 100, h: 70, fn: c => c.irA('escuela_pb', 'escalera') },
    { x: 36, y: 96, w: 48, h: 24, fn: c => c.decir('La puerta de la azotea. Tiene tres candados nuevos.') },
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
    PM.arte.salon(s, 'esc_bib_fondo', 'escuela_pared', 'escuela_piso', 640, 360);
    for (const x of [60, 120, 180, 460, 520, 580]) c1(s, 'librero', x, 150);
    for (const [x, y] of [[250, 230], [390, 230], [250, 300], [390, 300]]) { const g = s.add.graphics().setDepth(y); g.fillStyle(0x6a4a2c).fillRect(x - 40, y - 20, 80, 22); g.fillStyle(0x8a6440).fillRect(x - 38, y - 18, 76, 16); }
  },
  solidos: [...PM.arte.murosSalon(640, 360), [36, 100, 168, 52], [436, 100, 168, 52], [210, 210, 80, 22], [350, 210, 80, 22], [210, 280, 80, 22], [350, 280, 80, 22]],
  spawns: { inicio: [320, 336, 'up'] },
  musica: null, amb: 'interior',
  luz: () => ({ a: 0.82, color: 0x06070a, r: 100, luces: [] }),
  lugares: [{ t: 'Escuela · biblioteca', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_p1', sp: 'biblioteca' }],
  inter: [
    { x: 210, y: 200, w: 80, h: 34, fn: c => c.decir('Un libro abierto sobre la mesa: "Leyendas de Pueblo Milagro".', 'En la tarjeta de préstamo, el último nombre, con letra de niño: "Gabriel Á. · 2° A · Devolución: —"') },
    { x: 36, y: 150, w: 168, h: 20, fn: c => c.decir('Libreros con libros de texto gratuitos de los noventa. Huelen a humedad.') },
  ],
};
}
