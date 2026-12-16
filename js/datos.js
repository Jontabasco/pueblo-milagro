// Datos fijos del juego: tamaños, sprites, objetos y hablantes.
window.PM = window.PM || {};
{
const PM = window.PM;
PM.VW = 640; PM.VH = 360;
PM.VEL = 80;

// Hojas de sprites (ancho, alto de cada cuadro)
PM.SPRITES = {
  mateo: { w: 28, h: 44 }, nino: { w: 22, h: 35 }, gabriel: { w: 22, h: 31 }, criatura: { w: 34, h: 35 },
  guardia: { w: 28, h: 43 }, anciana: { w: 20, h: 37 }, vendedor: { w: 22, h: 44 }, mayordomo: { w: 20, h: 44 },
  criatura_combate: { w: 206, h: 115 },
  // Capítulo 1 extendido
  tia: { w: 21, h: 41 },
  chuy: { w: 25, h: 44 },
  lupe: { w: 23, h: 41 },
  tendero: { w: 28, h: 43 },
  padre: { w: 25, h: 44 },
  maestra: { w: 23, h: 41 },
  enterrador: { w: 32, h: 42 },
  mama_kevin: { w: 21, h: 41 },
  elena2000: { w: 21, h: 42 },
  mayordomo2000: { w: 22, h: 45 },
  papa: { w: 24, h: 47 },
  cofrade: { w: 23, h: 44 },
  cofrade_m: { w: 22, h: 44 },
  perro: { w: 44, h: 27 }, perro_combate: { w: 200, h: 190 },
  kevin_mapa: { w: 57, h: 49 }, kevin_combate: { w: 250, h: 210 }, kevin_combate_manco: { w: 250, h: 210 }, kevin_arrastra: { w: 167, h: 125 }, kevin_arrastra_manco: { w: 167, h: 125 }, ratas_combate: { w: 154, h: 121 }, rata_combate: { w: 110, h: 110 }, rey_ratas: { w: 192, h: 175 },
};
// Personajes que caminan. Hoja "ciclo4": 4 cuadros por dirección (frente 0-3, izquierda 4-7, espalda 8-11);
// el cuadro 3 de cada fila es el de pie. Hoja "vieja": 0 frente, 1-2 pasos, 3 izquierda, 4-5 pasos, 6 espalda, 7-8 pasos.
PM.CICLOS = {
  ciclo4: { d: [0, 1, 2, 3], l: [4, 5, 6, 7], u: [8, 9, 10, 11], quieto: { down: 3, left: 7, up: 11 }, fps: 8 },
  vieja: { d: [1, 0, 2, 0], l: [4, 3, 5, 3], u: [7, 6, 8, 6], quieto: { down: 0, left: 3, up: 6 }, fps: 6 },
};
PM.CAMINANTES = { mateo: 'ciclo4', nino: 'ciclo4', gabriel: 'ciclo4', criatura: 'vieja', kevin_mapa: 'vieja', cofrade: 'ciclo4', cofrade_m: 'ciclo4' };
// Cuadro quieto por dirección para los demás (la derecha es la izquierda volteada)
PM.POSES = {
  guardia: { down: 0, left: 2, up: 2, alt: 1 },
  anciana: { down: 0, left: 2, up: 3, alt: 1 },
  vendedor: { down: 0, left: 2, up: 2, alt: 1 },
  mayordomo: { down: 0, left: 2, up: 3, alt: 1 },
  tia: { down: 0, left: 2, up: 3, alt: 1 },
  chuy: { down: 0, left: 2, up: 3, alt: 1 },
  lupe: { down: 0, left: 2, up: 3, alt: 1 },
  tendero: { down: 0, left: 2, up: 3, alt: 1 },
  padre: { down: 0, left: 2, up: 3, alt: 1 },
  maestra: { down: 0, left: 2, up: 3, alt: 1 },
  enterrador: { down: 0, left: 2, up: 3, alt: 1 },
  mama_kevin: { down: 0, left: 2, up: 3, alt: 1 },
  elena2000: { down: 0, left: 2, up: 3, alt: 1 },
  mayordomo2000: { down: 0, left: 2, up: 3, alt: 1 },
  papa: { down: 0, left: 3, up: 0, alt: 1, hombros: 2, mano: 3 },
  perro: { down: 0, left: 1, up: 0, alt: 2, echado: 3 },
};

// Retratos: índice en retratos.png (60 × 72 cada uno)
PM.HABLANTES = {
  mateo: { n: 'Mateo', r: { neutral: 0, miedo: 1, triste: 2 } },
  nino: { n: 'Mateo', r: { neutral: 7, miedo: 8 } },
  gabriel: { n: 'Gabriel', r: { neutral: 10, sonrisa: 9 } },
  elena: { n: 'Voz de mujer' },
  anciana: { n: 'Anciana', r: { neutral: 3 } },
  guardia: { n: 'Guardia', r: { neutral: 4 } },
  vendedor: { n: 'Vendedor', r: { neutral: 5 } },
  mayordomo: { n: 'Mayordomo', r: { neutral: 6 } },
  nino_rojo: { n: 'Niño de gorra roja' },
  nino_verde: { n: 'Niño de la playera verde' },
  nina: { n: 'Niña' },
  senora: { n: 'Señora' },
  mujer: { n: 'Voz detrás de la rejilla' },
  senor: { n: 'Señor del periódico' },
  tia: { n: 'Tía Chayo', r: { neutral: 11 } },
  chuy: { n: 'Don Chuy', r: { neutral: 12 } },
  lupe: { n: 'Enfermera', r: { neutral: 13 } },
  tendero: { n: 'Tendero', r: { neutral: 14 } },
  padre: { n: 'Padre', r: { neutral: 15 } },
  maestra: { n: 'Maestra', r: { neutral: 16 } },
  enterrador: { n: 'Enterrador', r: { neutral: 17 } },
  mama_kevin: { n: 'Mamá de Kevin', r: { neutral: 18 } },
  cofrade: { n: 'Cofrade' },
  hombre: { n: 'Voz de hombre' },
  papa: { n: 'Papá' },
  mama: { n: 'Mamá' },
  cantor: { n: 'El que canta la lotería' },
  marchanta: { n: 'Señora de los puestos' },
  telefono: { n: 'Mensaje de voz' },
};

// Objetos: índice en objetos.png (32 × 32)
PM.OBJETOS = {
  cuaderno: { n: 'Cuaderno de Elena', i: 0, d: 'Un cuaderno de pasta café atado con una liga. La letra de mamá llena cada página.', leer: 'cuaderno' },
  frasco: { n: 'Frasco vacío', i: 1, d: 'Mis pastillas "para la ansiedad". La última receta la surtió mamá. Hace tres semanas que se acabaron.' },
  llave: { n: 'Llave vieja', i: 2, d: 'Una llave de hierro, vieja y pesada. La anciana la guardó veinte años. Ya no abre la puerta de enfrente.' },
  linterna: { n: 'Linterna', i: 3, d: 'Mi linterna de cuando era niño. Las pilas apenas dan.' },
  foto: { n: 'Fotografía familiar', i: 4, d: 'Los cuatro, frente a la casa. Atrás hay algo escrito con la letra de mamá.', leer: 'foto' },
  estampita: { n: 'Estampita de San Miguel', i: 5, d: 'San Miguel Arcángel con su espada. Atrás dice: "Defiéndenos en la batalla."' },
  dibujo: { n: 'Dibujo de Gabriel', i: 6, d: 'Cuatro figuras tomadas de la mano. Detrás de los árboles hay una quinta, muy alta.' },
  cerillos: { n: 'Cerillos', i: 7, d: 'Una caja de cerillos de la cocina. Todavía prenden.' },
  pilas: { n: 'Pilas', i: 8, d: 'Dos pilas AA de la tienda de la esquina.' },
  veladora: { n: 'Veladora de San Miguel', i: 9, d: 'Regalo del tendero, "para la casa". El arcángel tiene la espada levantada.' },
  giros: { n: 'Giros del norte', i: 10, d: 'Sobres con dinero que llegaron durante años. Ninguno trae remitente. Todos tienen la misma letra.', leer: 'giros' },
  desarmador: { n: 'Desarmador', i: 11, d: 'Un desarmador de mango amarillo de la caja de herramientas de papá.' },
  llave_nueva: { n: 'Llave nueva', i: 2, d: 'La llave de la chapa nueva. Me la dio la tía Chayo.' },
  volante: { n: 'Volante de Kevin', i: 13, d: '"SE BUSCA. Kevin Ramírez, 17 años." Me lo dio su mamá en el tianguis.', leer: 'volante' },
  celular: { n: 'Celular de Kevin', i: 14, d: 'Pantalla estrellada. Todavía prende. Tiene un video de cuatro segundos.', leer: 'video' },
};

// Documentos que se pueden leer
PM.DOCUMENTOS = {
  volante: [
    'SE BUSCA\n\nKevin Ramírez, 17 años.\nSalió al monte el sábado pasado y no regresó.\nLlevaba sudadera gris y mochila negra.\n\nCualquier informe con su mamá, doña Mari.',
    'Abajo, escrito a mano con pluma azul:\n\n"Salía al monte a buscar señal pal celular. Arriba de la loma sí agarra."',
  ],
  video: [
    'Un video de cuatro segundos, grabado de noche, en el monte.\n\nSe mueve mucho. Se oye a Kevin respirar rápido.\n\nAl fondo, entre los árboles, una fila de lucecitas que avanzan despacio. Velas.',
    'Se oye una voz, lejos, que reza. Muchas voces, al mismo tiempo, como una sola.\n\nEn el último segundo la cámara apunta al suelo y alguien dice, muy cerca del teléfono:\n\n"Ya te vieron."',
  ],
  foto: [
    'Al reverso de la fotografía, con la letra de mamá:\n\n"Para cuando ya no esté.\nGabriel guardaba sus tesoros donde nadie barría."',
  ],
  giros: [
    'Un fajo de sobres de correo aéreo, de 2001 a 2006. Adentro, billetes doblados y una tarjeta con la misma frase:\n\n"Para mis hijos."\n\nNingún sobre trae dirección de remitente. El matasellos está borrado en todos.',
    'La letra es la misma en todos los sobres: redonda, cuidadosa.\n\nPapá escribía chueco, con mayúsculas. Eso sí lo recuerdo.',
  ],
  cuaderno: [
    '14 de agosto de 1989.\n\nTercer paciente con los mismos síntomas: fiebre que no cede, la piel de la espalda blanda, como hongo. Los tres dicen lo mismo con las mismas palabras: "algo me llama desde abajo".\n\nEl doctor anterior lo anotó como dengue. No es dengue.',
    '2 de septiembre de 1989.\n\nNadie quiere hablar del ochenta. Cuando pregunto, cambian de tema o se persignan. En el archivo de la clínica faltan los expedientes de agosto a noviembre de 1980.\n\nAlguien se los llevó.',
    'Sin fecha.\n\nSi alguien encuentra esto: no fue un animal.\n\nLo que se llevó a Gabriel no lo mató. Lo sé porque Mateo todavía lo escucha.\n\nY si Mateo lo escucha, ellos también lo saben.',
  ],
};
}
