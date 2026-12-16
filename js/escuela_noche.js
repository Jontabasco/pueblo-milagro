// ============ La escuela de noche: el final del Capítulo 1 (madrugada del lunes) ============
// Después de la novena, Mateo oye la flauta de Gabriel hacia la escuela. Adentro reconstruye la semana
// de agosto del 2000 en que mamá vacunó y sacó sangre a los niños, y encuentra lo que ella escondió:
// la llave del archivo del centro de salud. Pocos monstruos: el intendente (hay que esconderse) y,
// en la cisterna, Kevin, ya transformado (combate). Casi todo son acertijos.
{
const L = (q, t) => { const [h, c] = q.split(':'); return { q: h, c: c || 'neutral', t }; };
const f = k => PM.flag(k), tiene = k => PM.tiene(k);
const ne = () => f('ne') && !f('amanecer');
const img = (s, k, x, y, d = y, ox = 0.5, oy = 1) => s.add.image(x, y, k).setOrigin(ox, oy).setDepth(d);
const c1 = (s, k, x, y, d = y) => img(s, 'c1_' + k, x, y, d);
const es = (s, k, x, y, d = y) => img(s, 'es_' + k, x, y, d);
const quitarItem = k => { PM.estado.items = PM.estado.items.filter(x => x !== k); };
const tiene2 = (...ks) => ks.every(tiene);
const N = PM.ESC_NOCHE = {};
N.ne = () => ne();

// ---------- Claves de los acertijos ----------
const CLAVE_DIR = '258';   // 2° A: los marcados "R.M." el miércoles 23 (su día) que ya no regresaron; Ana (lunes) y Mónica (regresó) son pistas falsas
const CLAVE_MAESTROS = '731'; // pizarrón de 4° A en desorden; el candado dice: del más viejo al más nuevo, lo tachado (los del 60) no cuenta
const CLAVE_REGISTRO = '27';  // las rayitas del baño de la G: 5+5+4+5+5+3

// ---------- Objetos, documentos y pistas ----------
Object.assign(PM.OBJETOS, {
  lista: { n: 'Lista de 2° A (2000)', i: 13, d: 'La lista de asistencia de agosto del 2000, del escritorio de la maestra. Tres niños tienen una crucecita roja.', leer: 'lista' },
  llave_escalera: { n: 'Llavero de la escalera', i: 2, d: 'Un llavero de la dirección con una etiqueta: "Cadena escalera".' },
  llave_6a: { n: 'Llave del 6° A', i: 2, d: 'Una llave de la sala de maestros. La etiqueta dice "6° A — NO".' },
  llave_azotea: { n: 'Llaves de la azotea', i: 2, d: 'Tres llaves nuevas, brillantes, amarradas con un listón morado.' },
  libro: { n: 'Leyendas de Pueblo Milagro', i: 0, d: 'El libro que sacó Gabriel de la biblioteca y nunca devolvió. Mamá escribió en el margen.', leer: 'libro' },
  llave_banos: { n: 'Llave de los baños', i: 2, d: 'Una llave amarrada con listón morado. La etiqueta dice "BAÑOS NIÑOS". Estaba debajo de un pupitre del 6° A.' },
  llavecita: { n: 'Llavecita', i: 2, d: 'Una llave chiquita de candado. Estaba pegada con cinta adentro de la pasta del libro.' },
  llave_archivo: { n: 'Llave del archivo', i: 2, d: 'Llave de latón con una etiqueta de cartón, con la letra de mamá: "Archivo — Gaveta E". Es del centro de salud.' },
  flauta: { n: 'Flauta de Gabriel', i: 16, d: 'Una flauta dulce de plástico, de las de la escuela. Mordida en la punta. En la boquilla, con plumón: "G. Á." Las ratas la tenían en el nido.' },
  carta: { n: 'Carta de mamá', i: 12, d: 'Una carta doblada en cuatro, dentro de una bolsa de plástico. Para quien la encuentre.', leer: 'carta' },
});
Object.assign(PM.DOCUMENTOS, {
  lista: [
    'LISTA DE ASISTENCIA · 2° A · Ciclo 2000-2001\nSemana del 21 al 25 de agosto\n\n                         L   M   M   J   V\n 1. Aguilar R., Daniela   ✓   ✓   ✓   ✓   ✓\n 2. Álvarez, Gabriel      ✓   ✓   ✚   F   F\n 3. Bautista C., Luis     ✓   ✓   ✓   ✓   ✓\n 4. Castro P., Ana        ✚   ✓   ✓   ✓   ✓\n 5. Díaz M., Brenda       ✓   ✓   ✚   F   F\n 6. Estrada L., Jorge     ✓   ✓   ✓   F   ✓\n 7. Flores R., Karla      ✓   ✓   ✓   ✓   ✓\n 8. Gómez O., Iván        ✓   ✓   ✚   F   F\n 9. Hernández S., Paola   ✓   ✓   ✓   ✓   ✓\n10. Ibarra T., Rubén      ✓   ✓   F   F   ✓\n11. Juárez L., Mónica     ✓   ✓   ✚   ✓   ✓\n12. López M., Saúl        ✓   ✚   ✓   ✓   ✓',
    'Al margen, con lápiz rojo:\n\n"✚ = R.M. (revisión médica, Dra. Elena)"\n\nAlgunas crucecitas están en días que no le tocaban a 2° A. Las de los que se enfermaron, quizá.\n\nY más abajo, con otra letra, apretada:\n\n"Ya no los anoten."',
  ],
  foto_dir: [
    'Una foto en un marco de la dirección: agosto del 2000. Mamá, con bata blanca y cubrebocas en el cuello, junto a una hielera. A su lado, el mayordomo, joven, sonriendo.\n\nEnfrente, una fila de niños con pulseritas blancas en la muñeca.',
    'Al reverso, con la letra de mamá, como una lista de pendientes:\n\n"Cisterna:\n— El monte se cierra.\n— La escuela se vacía.\n— El pueblo no se toca.\n— La compuerta, nunca."',
  ],
  libro: [
    'LEYENDAS DE PUEBLO MILAGRO\n(SEP, edición escolar, 1994)\n\nEstá abierto en "La señora de la mina": una mujer blanca, flaca, de brazos larguísimos, que baja de cabeza por las paredes de la mina y se lleva a los niños que se portan mal "para que el pueblo duerma tranquilo".',
    'En el margen, con la letra de mamá, en lápiz:\n\n"No es una señora. No baja: sube.\n\nLo guardé donde el agua no corre y alguien cuenta los días. Cuenta tú también."\n\nEn la pasta de atrás, pegada con cinta, hay una llavecita.',
  ],
  carta: [
    'Si alguien encuentra esto: me llamo Elena Álvarez, soy la doctora del centro de salud.\n\nLo que les pasa a los que "se pierden" no es una maldición. Es algo que está debajo del pueblo y que se mete en la gente, como una infección. Lo vi en los expedientes del 80 y lo vi en la sangre de los niños de este año.',
    'Las muestras y los expedientes están en el archivo del centro de salud, gaveta E. Ésta es la única llave.\n\nNo le crean a Ramiro. No le crean a nadie que traiga listón morado.\n\nSi eres Mateo: perdóname. Vete lejos. No vuelvas.\n\n— E.',
  ],
});
Object.assign(PM.PISTAS, {
  lista: 'La lista de 2° A tiene crucecitas rojas: "R.M." = revisión médica de mamá. El mural del pasillo dice qué día le tocó a cada salón. Gabriel era el número 2.',
  foto_dir: 'En la dirección hay una foto de mamá con el mayordomo y los niños con pulseritas. Atrás escribió: "El monte se cierra. La escuela se vacía. El pueblo no se toca."',
  pizarron: 'En el pizarrón de 4° A alguien dibujó cruces con gis: siete "del 80", tres "del 2000" y una "de ahora".',
  libro6a: 'Mamá escribió en el libro de Gabriel: "No es una señora. No baja: sube. Lo guardé donde el agua no corre y alguien cuenta los días."',
  rayitas: 'En los baños hay rayitas de tres niños distintos (B, I y G). El registro, con candado de dos números, tiene rayado "G. Á."',
  kevin: 'Lo que había en la cisterna era Kevin. Tenía todavía su sudadera gris. Mateo lo mató.',
  kevin_vivo: 'Lo que había en la cisterna era Kevin. Con la flauta de Gabriel se calmó, y se fue vivo por el túnel.',
  archivo: 'Mamá escondió la llave del archivo del centro de salud (gaveta E) y una carta: "No le crean a Ramiro."',
});

// ---------- Objetivos ----------
const objAntes = PM.objetivo;
PM.objetivo = () => {
  if (!ne() || f('cap1_fin')) return objAntes();
  if (!f('dentro_escuela')) return f('reja_abierta') ? 'Entrar al edificio. La puerta principal tiene cadena; el anexo de la cooperativa está a la derecha.' : 'Entrar a la escuela. El portón tiene cadena: revisar la reja.';
  if (!f('dir_abierta')) return 'Abrir la dirección: candado de tres números. Revisar el periódico mural y el salón de 2° A.';
  if (!f('p1_abierto')) {
    const falta = [];
    if (!tiene('llave_escalera')) falta.push('la llave de la cadena');
    if (!f('luz_escalera')) falta.push('luz en la escalera (los fusibles de la intendencia)');
    return falta.length ? 'Subir al primer piso. Falta: ' + falta.join(' y ') + '.' : 'Subir al primer piso por la escalera del fondo.';
  }
  if (!tiene('libro')) {
    if (!f('vio_ficha')) return 'Buscar el libro de Gabriel en la biblioteca del primer piso. Si viene el intendente, escóndete detrás de los casilleros o de las sillas.';
    if (!tiene('llave_6a')) return 'El libro está en el 6° A ("NO ABRAN"). La llave debe estar en la sala de maestros (candado de tres números).';
    return 'Entrar al 6° A y buscar el libro de Gabriel.';
  }
  if (!f('registro_abierto')) return f('banos_abierto') ? 'Mamá escribió: "donde el agua no corre y alguien cuenta los días". Revisar los baños.' : 'Mamá escribió: "donde el agua no corre y alguien cuenta los días". Ir a los baños de la planta baja (ya tienes la llave).';
  if (!f('cisterna_vacia')) return 'Vaciar la cisterna con las válvulas. Pistas: la foto de la dirección y la libreta del intendente. Revisa a dónde va cada tubo.';
  if (!f('cisterna_ok')) return 'Abrir la hielera de mamá.';
  return 'Salir de la escuela.';
};

// ---------- Madrugada: Mateo no duerme y oye la flauta ----------
N.madrugada = async c => {
  c.set('ne'); c.set('noche');
  c.musica(null);
  await c.negro(false, 1500);
  if (f('novena_visto_por_ellos')) await c.decir('Mateo despierta en su cama. No recuerda cómo llegó.', 'Tiene lodo en los zapatos. Y en la almohada, cera de vela.');
  else await c.decir('Son las tres de la mañana. Mateo no ha dormido.');
  const ps = PM.estado.pistas, lineas = [];
  if (ps.includes('sangre')) lineas.push(L('mateo', 'En el 2000, mamá les sacó sangre a todos los niños de la escuela. Los resultados se quedaron en el centro de salud.'));
  lineas.push(L('mateo', 'Mamá trabajó ahí. La constancia, los expedientes, las vacunas... Todo pasa por ese centro de salud.'));
  await c.decir(...lineas);
  await c.esperar(700);
  c.sonido('flauta');
  await c.esperar(7200);
  await c.decir(L('mateo:miedo', '...Gabriel.'));
  if (ps.includes('espejo')) await c.decir(L('mateo', '"AQUÍ ABAJO". Lo que estaba escrito en el espejo de la escuela.'));
  else await c.decir(L('mateo', 'Viene de la calle del centro de salud. De la escuela.'));
  await c.decir('Mateo se pone los tenis, agarra la linterna y sale sin hacer ruido.');
  await c.negro(true, 1200);
  c.irA('zona_escolar', 'inicio');
};

// ---------- Zona escolar de noche: la reja floja y la cooperativa ----------
{
  const Z = PM.MAPAS.zona_escolar;
  const dib = Z.dibujar;
  Z.dibujar = s => {
    dib(s);
    if (!ne()) return;
    // cadena en el portón cerrado
    const g = s.add.graphics().setDepth(600);
    g.lineStyle(2, 0x8a8a8a); for (let i = 0; i < 4; i++) g.strokeEllipse(632 + i * 9, 560, 9, 6);
    g.fillStyle(0xb09040).fillRect(642, 562, 8, 9);
    s.rejaFloja = s.add.graphics().setDepth(590);
    N.pintarReja(s);
  };
  N.pintarReja = s => {
    const g = s.rejaFloja; if (!g) return; g.clear();
    if (f('reja_abierta')) { g.fillStyle(0x0a0806, 0.85).fillRect(1084, 528, 22, 56); g.fillStyle(0x3a3e40).fillRect(1070, 586, 34, 3); }
  };
  Z.solidos.push([624, 572, 44, 18, () => ne()], [1080, 572, 30, 18, () => ne() && !f('reja_abierta')]);
  // el tramo de solido que cubría ese hueco se parte en dos
  const i = Z.solidos.findIndex(q => q[0] === 668 && q[1] === 572);
  if (i >= 0) Z.solidos.splice(i, 1, [668, 572, 412, 18], [1110, 572, 30, 18], [1080, 572, 30, 18, () => !ne()]);
  Z.spawns.coop = [962, 372, 'down'];
  Z.spawns.amanecer = [962, 372, 'down'];
  Z.inter.push(
    { x: 1074, y: 588, w: 42, h: 22, si: () => ne() && !f('reja_abierta'), fn: async c => {
      await c.decir('La reja de la escuela. Uno de los barrotes está flojo, oxidado de abajo.');
      if (!tiene('desarmador')) return c.decir(L('mateo', 'Con algo para hacer palanca...'));
      await c.decir('Mateo mete el desarmador entre el barrote y el muro y empuja.');
      c.sacudir(200, 0.004); c.sonido('golpe');
      await c.decir('El barrote cede con un rechinido largo.', 'En el primer piso de la escuela, detrás de una ventana con cartón, una luz de linterna se detiene.', '...Y luego sigue caminando.');
      c.set('reja_abierta'); N.pintarReja(c.escena);
    } },
    { x: 940, y: 336, w: 46, h: 24, si: () => ne() && !f('cisterna_ok'), fn: async c => {
      if (!f('coop_vista')) {
        await c.decir('La ventanilla de la cooperativa. La cortina de lámina está zafada de abajo: queda un hueco del tamaño de un niño.', 'Adentro huele a chamoy viejo. Al fondo, una puerta da al pasillo de la escuela.');
        c.set('coop_vista');
      }
      const r = await c.elegir('¿Me meto por la ventanilla?', ['Sí, arrastrándome.', 'Todavía no.']);
      if (r) return;
      c.set('dentro_escuela');
      if (!f('rec_coop')) {
        await c.decir('Mateo se arrastra por debajo de la cortina. Adentro de la cooperativa, entre cajas vacías, quedan un pastelito aplastado y un refresco.');
        await PM.recoger(c, 'coop', 'gansito'); await PM.recoger(c, 'coop2', 'refresco');
        await c.decir(L('mateo', 'Por si acaso.'), '(Las curaciones se usan desde el menú de Cosas o en combate, con "Objeto". No se vuelven a encontrar.)');
      }
      c.irA('escuela_pb', 'coop');
    } },
  );
  const anexo = Z.inter.find(q => q.x === 914 && q.y === 330);
  if (anexo) anexo.si = () => !ne();
  // la puerta principal, de noche
  const puertaPrincipal = Z.inter.find(q => q.x === 612 && q.y === 318);
  const fnPuerta = puertaPrincipal.fn;
  puertaPrincipal.fn = c => ne() ? c.decir('La puerta principal tiene una cadena nueva, gruesa, con candado.', L('mateo', 'Alguien la cerró después de la maestra.')) : fnPuerta(c);
  const ent = Z.alEntrar;
  Z.alEntrar = async (c, sp) => {
    if (f('cisterna_ok') && !f('cap1_fin')) return N.final(c);
    if (ne() && !f('zona_noche_vista')) {
      c.set('zona_noche_vista');
      await c.negro(false, 1200);
      await c.decir('La escuela de noche. Ni un perro ladra.', 'Uno de los columpios se mece solo.', L('mateo', 'El portón tiene cadena. Por la reja, tal vez.'));
      return;
    }
    if (ent) return ent(c, sp);
  };
  const luzZ = Z.luz;
  Z.luz = s => f('amanecer') ? { a: 0.35, color: 0x2a1830, r: 0, luces: [] } : luzZ(s);
  const musZ = Z.musica;
  Z.musica = () => ne() ? null : (typeof musZ === 'function' ? musZ() : musZ);
}

// ---------- Planta baja de noche ----------
{
  const PB = PM.MAPAS.escuela_pb;
  PB.spawns.coop = [1000, 366, 'up'];
  PB.spawns.direccion = [170, 124, 'down'];
  PB.spawns.intendencia = [1010, 124, 'down'];
  PB.salidas.push({ x: 976, y: 390, w: 48, h: 10, a: 'zona_escolar', sp: 'coop', si: () => ne() });
  // de noche la puerta principal está encadenada por fuera
  PB.salidas[0].si = () => !ne();
  const dib = PB.dibujar;
  PB.dibujar = s => {
    dib(s);
    if (!ne()) return;
    const g = s.add.graphics().setDepth(-390); // el paso de la cooperativa en la pared de abajo
    g.fillStyle(0x0c0806).fillRect(980, 386, 40, 14); g.fillStyle(0x6b5a40).fillRect(976, 384, 48, 3);
    s.add.text(1000, 378, 'COOPERATIVA', { fontFamily: 'monospace', fontSize: '6px', color: '#c8bfa8' }).setOrigin(0.5).setDepth(-389).setResolution(3);
  };
  N.escalera = async c => {
    if (tiene('llave_escalera') && f('luz_escalera')) {
      await c.decir('Mateo abre el candado con el llavero de la dirección. La cadena cae al piso con un ruido que se oye en toda la escuela.', 'La escalera tiene luz. Una sola lámpara, allá arriba, que parpadea.');
      c.set('p1_abierto'); return c.irA('escuela_p1', 'escalera');
    }
    if (tiene('llave_escalera')) return c.decir('Mateo tiene la llave de la cadena, pero la escalera está completamente a oscuras. La linterna no alcanza a ver los escalones de arriba.', L('mateo', 'Si hubiera luz... En la intendencia debe estar la caja de los fusibles.'));
    return c.decir('La cadena de la escalera tiene candado. La llave no la tiene la maestra.', L('mateo', 'La dirección. Ahí deben guardar las llaves.'));
  };
  const ent = PB.alEntrar;
  PB.alEntrar = async (c, sp) => {
    if (ne() && !f('pb_noche_vista')) {
      c.set('pb_noche_vista');
      await c.decir('El pasillo de la planta baja, de noche. La linterna apenas alumbra un par de metros.', 'En algún lugar gotea una llave de agua.', L('mateo', 'La flauta se oía de aquí. De abajo.'));
      return;
    }
    if (ent) return ent(c, sp);
  };
}
// puertas de la planta baja y del primer piso de noche (las llama escuela.js)
N.puerta = async (c, piso, t) => {
  if (piso === 'pb') {
    if (t === 'DIRECCIÓN') {
      if (f('dir_abierta')) { c.irA('escuela_direccion', 'inicio'); return true; }
      await c.decir('La dirección. La chapa está rota desde hace años: la cierran con un candado de tres números.');
      if (!f('nota_dir')) { c.set('nota_dir'); await c.decir('Pegada en la puerta, una nota vieja, con la letra de mamá:', '"Prof. Ruiz: la combinación nueva de la dirección son los números de lista de 2° A que ya no regresaron después de su revisión. Del menor al mayor. — E."'); }
      const r = await PM.ui.candado('Candado de la dirección', 3);
      if (r === CLAVE_DIR) {
        c.sonido('puerta');
        await c.decir('Clic. El candado se abre.', L('mateo:miedo', 'Los tres que no regresaron... Gabriel era uno.'));
        c.set('dir_abierta'); c.irA('escuela_direccion', 'inicio');
      } else if (r != null) await c.decir('El candado no se abre.');
      return true;
    }
    if (t === '1° A') { await c.decir('El salón de primero. Cerrado.', 'Del otro lado, alguien pasa lista en voz muy baja. Se detiene cuando Mateo pega la oreja.'); return true; }
    if (t === 'INTENDENCIA') { c.irA('escuela_intendencia', 'inicio'); return true; }
    if (t === 'BAÑOS') {
      if (f('banos_abierto')) { c.irA('escuela_bano', 'inicio'); return true; }
      if (!tiene('llave_banos')) { await c.decir('Los baños de niños. La puerta tiene una chapa nueva, cerrada con llave.', 'Por debajo de la puerta sale aire húmedo. Huele a tierra mojada.', 'Adentro, algo rasguña el piso. Muchas patitas.'); return true; }
      await c.decir('La llave de la etiqueta "BAÑOS NIÑOS" entra a la primera. La chapa truena.');
      c.set('banos_abierto'); c.irA('escuela_bano', 'inicio'); return true;
    }
    return false;
  }
  if (piso === 'p1') {
    if (t === '4° A') { c.irA('escuela_4a', 'inicio'); return true; }
    if (t === '5° A') { await c.decir('Quinto año. La perilla está tan fría que quema.', 'Por debajo de la puerta sale vapor, como de un refrigerador abierto.'); return true; }
    if (t === '6° A') {
      if (f('6a_abierto')) { c.irA('escuela_6a', 'inicio'); return true; }
      if (!tiene('llave_6a')) { await c.decir('Sexto año. En el vidrio alguien pegó un papel por dentro: "NO ABRAN".', 'Está cerrado con llave.'); return true; }
      await c.decir('La llave de la sala de maestros entra a la primera.', 'Del otro lado del papel, algo se aleja de la puerta arrastrando los pies.');
      c.set('6a_abierto'); c.irA('escuela_6a', 'inicio'); return true;
    }
    if (t === 'MAESTROS') {
      if (f('maestros_abierto')) { c.irA('escuela_maestros', 'inicio'); return true; }
      await c.decir('La sala de maestros. Candado de tres números, como el de la dirección.');
      if (!f('nota_mae')) { c.set('nota_mae'); await c.decir('En la etiqueta del candado, con plumón, alguien escribió:', '"Los que ya se dieron. Del más viejo al más nuevo. Lo tachado no cuenta."'); }
      const r = await PM.ui.candado('Candado de la sala de maestros', 3);
      if (r === CLAVE_MAESTROS) { c.sonido('puerta'); await c.decir('Clic.', L('mateo:miedo', '"Los que ya se dieron"...')); c.set('maestros_abierto'); c.irA('escuela_maestros', 'inicio'); }
      else if (r != null) await c.decir('No abre.');
      return true;
    }
    if (t === 'AZOTEA') {
      if (f('azotea_abierta')) { c.irA('escuela_azotea', 'inicio'); return true; }
      if (!tiene('llave_azotea')) { await c.decir('La puerta de la azotea. Tiene tres candados nuevos, brillantes.'); return true; }
      await c.decir('Las tres llaves del listón morado abren los tres candados, uno por uno.');
      c.set('azotea_abierta'); c.irA('escuela_azotea', 'inicio'); return true;
    }
  }
  return false;
};

// ---------- 2° A de noche: la lista y las siluetas ----------
{
  const S = PM.MAPAS.escuela;
  const maestra = S.npcs.find(n => n.id === 'maestra');
  maestra.si = () => !ne();
  const mus = S.musica; S.musica = () => ne() ? null : mus;
  const luz = S.luz; S.luz = s => ne() ? { a: 0.84, color: 0x05070c, r: 90, luces: [] } : luz(s);
  S.inter.push({ x: 290, y: 172, w: 60, h: 22, si: () => ne(), fn: async c => {
    if (tiene('lista')) return c.leer('lista');
    await c.decir('El escritorio de la maestra. En el cajón de abajo, debajo de unas planillas de estrellitas, hay una carpeta vieja: "2° A · 2000-2001".');
    await c.dar('lista'); c.pista('lista');
    await c.leer('lista');
    await c.decir(L('mateo:miedo', 'Gabriel tiene una cruz roja... y después, puras faltas.'));
  } });
  const ent = S.alEntrar;
  S.alEntrar = async (c, sp) => {
    if (!ne()) return ent ? ent(c, sp) : undefined;
    if (f('siluetas_vistas')) return;
    c.set('siluetas_vistas');
    const ns = [[200, 250], [440, 250], [320, 214]].map(([x, y], i) => {
      const n = c.crear('silueta' + i, 'nino', x, y, 'down'); n.brilla = 0; n.sprite.setTint(0x000000).setAlpha(0.85); return n;
    });
    c.sonido('latido');
    await c.decir('Hay tres niños sentados en los pupitres. Quietos. Viendo hacia el pizarrón.');
    await c.esperar(500);
    await Promise.all(ns.map(n => n.desvanecer(900)));
    ns.forEach(n => n.quitar());
    PM.estado.san = Math.max(0, PM.san() - 4);
    await c.decir('Mateo alumbra con la linterna. No hay nadie.', 'Los tres pupitres están bajados. Todos los demás tienen las sillas arriba.');
  };
}

// ---------- Mapas nuevos ----------
const cuartoLuz = (a = 0.82, luces = []) => () => ({ a, color: 0x05070c, r: 90, luces });
const salonEsc = (s, key, w = 640, h = 360) => PM.arte.salon(s, key, 'pasillo_pared', 'pasillo_piso', w, h);
const muros = (w = 640, h = 360) => PM.arte.murosSalon(w, h);

// La dirección: en agosto del 2000 fue la enfermería de la campaña
PM.MAPAS.escuela_direccion = {
  w: 640, h: 360,
  dibujar: s => {
    salonEsc(s, 'esc_dir_fondo');
    es(s, 'direccion', 320, 170); es(s, 'librero2', 80, 150); es(s, 'librero2', 124, 150); es(s, 'vitrina', 560, 150);
    c1(s, 'foto_grupo', 440, 70, -400);
    c1(s, 'reloj_escuela', 220, 46, -400);
    const g = s.add.graphics().setDepth(240); // la hielera vieja y los frascos
    g.fillStyle(0xd8d4c8).fillRect(470, 214, 44, 26); g.fillStyle(0xb02020).fillRect(488, 220, 8, 14).fillRect(485, 224, 14, 6);
    g.fillStyle(0x9fb8c0); for (let i = 0; i < 5; i++) g.fillRect(286 + i * 8, 132, 4, 10);
    // caja de objetos perdidos
    g.fillStyle(0x6a4a2a).fillRect(92, 262, 46, 26); g.fillStyle(0x8a643a).fillRect(92, 262, 46, 6);
    g.fillStyle(0x3a5680).fillRect(100, 256, 22, 8); g.fillStyle(0xe8e0d0).fillRect(104, 272, 22, 8); g.fillStyle(0x6e4628).fillRect(126, 258, 6, 7);
  },
  solidos: [...muros(), [286, 148, 70, 24], [56, 110, 90, 42], [538, 104, 46, 48], [468, 212, 48, 30], [92, 258, 46, 30]],
  spawns: { inicio: [320, 336, 'up'] },
  musica: null, amb: 'interior', luz: cuartoLuz(0.8, [[320, 140, 60]]),
  lugares: [{ t: 'Escuela · dirección', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_pb', sp: 'direccion' }],
  inter: [
    { x: 286, y: 170, w: 70, h: 22, fn: async c => {
      if (tiene('llave_escalera')) return c.decir('El escritorio del director. Los frascos de vidrio siguen ahí, vacíos.');
      await c.decir('El escritorio del director. Encima hay cinco frascos de vidrio chiquitos, vacíos, con etiquetas a mano:', '"2° A — #2", "2° A — #5", "2° A — #8"... Las otras dos etiquetas están arrancadas.', L('mateo:miedo', 'Es la letra de mamá.'));
      await c.decir('En el cajón, entre clips y gises, hay un llavero con una etiqueta: "Cadena escalera".');
      await c.dar('llave_escalera');
    } },
    { x: 410, y: 84, w: 60, h: 24, fn: async c => { await c.leer('foto_dir'); c.pista('foto_dir'); } },
    { x: 196, y: 84, w: 48, h: 24, fn: c => c.decir('El reloj de la dirección está parado en las 3:15.', 'Mateo ve su celular: son las 3:15.', 'El segundero del reloj se mueve una vez. Y se vuelve a parar.') },
    { x: 466, y: 238, w: 52, h: 18, fn: c => c.decir('Una hielera vieja de vacunas, con una cruz roja. Vacía. Huele a alcohol.', 'Tiene escrito con plumón: "1 de 2".', L('mateo', '¿Y la otra?')) },
    { x: 56, y: 150, w: 90, h: 18, fn: c => c.decir('Carpetas de expedientes escolares, por año. Falta la del 2000.') },
    { x: 88, y: 288, w: 54, h: 18, fn: async c => {
      if (tiene('escapulario')) return c.decir('La caja de objetos perdidos. Suéteres del uniforme, una lonchera de los Power Rangers, un zapato solo.');
      await c.decir('Una caja de cartón con letrero de plumón: "OBJETOS PERDIDOS".', 'Suéteres del uniforme, una lonchera, un zapato solo... y hasta abajo, enredado en un suéter, un escapulario café de la Virgen del Carmen.');
      await c.decir('Por detrás, con pluma: "Gabriel Á. — 1a. comunión".', L('mateo:triste', 'Gabriel... Su abuela se lo puso el día de la comunión. Nunca se lo quitaba.'), L('mateo', 'Dicen que el que lo trae puesto no muere en pecado... ni de mala muerte.'));
      await c.dar('escapulario');
      await c.decir('Está frío, de tantos años en la caja.', '(Abre el menú de cosas y elige «Ponerse». Lo que traes puesto te protege en las peleas.)');
    } },
    { x: 536, y: 150, w: 50, h: 20, fn: async c => {
      if (f('rec_dir_vendas')) return c.decir('La vitrina. Ya no queda nada en el botiquín.');
      await c.decir('En la vitrina, junto a unos trofeos, un botiquín de lámina con la cruz despintada.');
      await PM.recoger(c, 'dir_vendas', 'vendas'); await PM.recoger(c, 'dir_alcohol', 'alcohol');
    } },
  ],
  alEntrar: async c => {
    if (f('dir_vista')) return;
    c.set('dir_vista');
    await c.decir('La dirección. En el 2000 la usaron de enfermería: todavía hay una camilla plegada contra la pared.', 'Huele a alcohol. Veinte años después, todavía.');
  },
};

// La intendencia: la caja de los fusibles
// Fusibles: las palancas ya no tienen nombre (solo la general y la de cinta roja se distinguen). Hay que probar,
// bajando siempre la general antes de mover otra, y fijarse qué se prende. 1 general · 2 primer piso · 3 timbre (cinta roja)
// · 4 baños (tiene corto) · 5 pasillo · 6 escalera. La escalera necesita la 2 y la 6; la 3 y la 4 deben quedar abajo.
const FUS = ['Palanca 1 (la grande)', 'Palanca 2', 'Palanca 3 (cinta roja)', 'Palanca 4', 'Palanca 5', 'Palanca 6'];
PM.MAPAS.escuela_intendencia = {
  w: 640, h: 360,
  dibujar: s => {
    PM.arte.salon(s, 'esc_int_fondo', 'pasillo_pared', 'intendencia_piso', 640, 360);
    es(s, 'fusibles', 210, 86, -390); es(s, 'tablero_llaves', 420, 84, -390);
    es(s, 'catre', 110, 300); es(s, 'estante', 400, 150);
    const m = s.add.graphics().setDepth(230); // la mesa del intendente
    m.fillStyle(0x6a4a2c).fillRect(470, 200, 90, 30); m.fillStyle(0x8a6440).fillRect(472, 202, 86, 16); m.fillStyle(0xe8e0c8).fillRect(500, 204, 18, 12);
    es(s, 'trapeador', 100, 220); es(s, 'tambo', 590, 150);
  },
  solidos: [...muros(), [468, 198, 94, 32], [86, 196, 30, 24], [578, 120, 26, 30], [76, 280, 70, 20], [380, 130, 40, 20]],
  spawns: { inicio: [320, 336, 'up'] },
  musica: null, amb: 'interior', luz: cuartoLuz(0.82),
  lugares: [{ t: 'Escuela · intendencia', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_pb', sp: 'intendencia' }],
  inter: [
    { x: 176, y: 86, w: 70, h: 24, fn: c => N.fusibles(c) },
    { x: 380, y: 150, w: 40, h: 20, fn: async c => {
      if (f('rec_int_vendas')) return c.decir('El estante. Cloro, trapos y botes de pintura secos.');
      await c.decir('En el estante, entre botes de cloro, una caja de primeros auxilios del IMSS.');
      await PM.recoger(c, 'int_vendas', 'vendas');
    } },
    { x: 376, y: 82, w: 90, h: 22, fn: c => c.decir('Un tablero de llaves con etiquetas: "Baños niños", "Cooperativa", "Bodega", "Dirección"...', 'Los ganchos de "Cadena escalera" y de "Baños niños" están vacíos.', 'Y hay uno sin etiqueta, con un listón morado amarrado. También vacío.') },
    { x: 470, y: 226, w: 90, h: 20, fn: async c => {
      await c.decir('La mesa del intendente. Un termo de café, todavía tibio, y una libreta de rayas.');
      await c.decir('En la libreta, con letra de molde:', '"CISTERNA (registro del baño de niños). Las ruedas las pintaron en el 2000 y las pintaron como quisieron: NO LE HAGAS CASO AL COLOR."',
        '"La del monte siempre está tibia."', '"La del desagüe es mañosa: abre al revés, a la DERECHA, y se atora. Si se atora, regrésala tantito y vuelve a darle."',
        '"Los baños de niños tienen corto. Su palanca, ABAJO. Ya ni sé cuál es."', '"NUNCA abrir el registro. Órdenes de don Ramiro."');
      c.set('vio_libreta');
    } },
  ],
  alEntrar: async c => {
    if (f('int_vista')) return;
    c.set('int_vista');
    await c.decir('La intendencia. Un catre con una cobija doblada: aquí duerme alguien.', 'La cobija está tibia.');
  },
};
// el acertijo de los fusibles
N.fusibles = async c => {
  if (f('luz_escalera')) return c.decir('La caja de los fusibles. Ya hay luz en la escalera. No hay que tocar nada más.');
  const st = PM.estado.flags.fus2 || [1, 0, 1, 1, 0, 0];
  if (!f('vio_fusibles')) {
    await c.decir('La caja de los fusibles. Seis palancas. Los nombres se borraron; solo se distingue la grande, la general, y una con cinta roja.',
      'Por dentro de la tapa, con plumón:', '"NUNCA mover nada con la GENERAL arriba."', '"La de CINTA ROJA va al timbre. — R."', 'Hay un diagrama dibujado, pero la humedad se comió casi todo. Se alcanza a leer: "ESC... necesita PRIMER PISO".');
    c.set('vio_fusibles');
  }
  for (;;) {
    const ops = FUS.map((n, i) => `${n}: ${st[i] ? 'arriba' : 'abajo'}`);
    const r = await c.elegir('¿Qué palanca muevo?', [...ops, 'Cerrar la caja.'], null);
    if (r === FUS.length) break;
    if (r !== 0 && st[0]) {
      c.sacudir(150, 0.004); c.destello('rgba(180,220,255,.5)', 200);
      PM.estado.pv = Math.max(1, PM.vida() - 2);
      await c.decir('¡Chispazo! Le da toque en la mano. La palanca no se mueve.');
      continue;
    }
    st[r] = st[r] ? 0 : 1; c.sonido('puerta');
    if (r !== 0 || !st[0]) continue;
    // se subió la general: qué pasa
    if (st[2]) {
      st[0] = 0; c.sonido('campana'); c.sacudir(500, 0.004);
      PM.estado.san = Math.max(0, PM.san() - 3);
      await c.decir('RIIIIIIIIIIING.', 'El timbre suena en todos los pasillos, largo, como a la hora de la salida.', 'La general se bota sola. Silencio.', 'Arriba, alguien arrastra los pies hacia la escalera. Se detiene. Se regresa.');
      continue;
    }
    if (st[3]) {
      st[0] = 0; c.sacudir(300, 0.006); c.destello('rgba(255,240,200,.6)', 250);
      PM.estado.pv = Math.max(1, PM.vida() - 1);
      await c.decir('Truena algo hacia los baños. Huele a cable quemado.', 'La general se bota sola.');
      continue;
    }
    const luces = [];
    if (st[4]) luces.push('se prenden los focos del pasillo de abajo');
    if (st[1] && !st[5]) luces.push('por el cubo de la escalera se ve luz allá arriba, en el primer piso');
    if (st[5] && !st[1]) luces.push('el foco de la escalera parpadea... y se apaga');
    if (st[1] && st[5]) {
      PM.estado.flags.fus2 = st; c.set('luz_escalera');
      await c.decir('Zumban las lámparas. Al fondo del pasillo se prende la lámpara de la escalera, y se queda prendida.', 'Una sola. Parpadea, pero alumbra.');
      PM.guardar();
      return;
    }
    await c.decir(luces.length ? 'Mateo sube la general: ' + luces.join('; ') + '.' : 'Mateo sube la general. No se prende nada.', 'La escalera sigue a oscuras.');
  }
  PM.estado.flags.fus2 = st;
};

// ---------- Primer piso de noche: el intendente ----------
{
  const P1 = PM.MAPAS.escuela_p1;
  Object.assign(P1.spawns, { '4a': [170, 124, 'down'], '6a': [820, 124, 'down'], maestros: [1010, 124, 'down'], azotea: [60, 124, 'down'] });
  P1.escondites = [[470, 100, 70, 36], [884, 100, 72, 36], [680, 232, 66, 54]];
  P1.solidos = P1.solidos.filter(q => !(q[0] === 690 && q[1] === 256)); // detrás de las sillas se puede esconder uno
  P1.solidos.push([694, 262, 36, 10]);
  const luz = P1.luz;
  P1.luz = s => ne() ? { a: 0.86, color: 0x04050a, r: 80, luces: [[1200, 110, 70]] } : luz(s);
  const ent = P1.alEntrar;
  P1.alEntrar = async (c, sp) => {
    if (!ne()) return ent ? ent(c, sp) : undefined;
    if (!f('p1_noche_vista')) {
      c.set('p1_noche_vista');
      await c.decir('El primer piso. Las ventanas están tapadas con cartón. Al fondo, en el otro extremo del pasillo, una luz de linterna.', 'Alguien camina. Despacio. Arrastrando los pies.',
        L('mateo:miedo', 'El intendente.'), 'Si se acerca, escóndete detrás de los casilleros o de las sillas y quédate quieto. También puedes meterte a un salón.');
    }
    N.patrullaIntendente(c, sp);
  };
}
N.patrullaIntendente = (c, sp) => {
  const s = c.escena;
  const jx = c.jugador.x, inicioX = jx < 640 ? 1150 : 130;
  const it = c.crear('intendente', 'guardia', inicioX, 240, 'left');
  it.sprite.setTint(0x8c96a4); it.brilla = 60;
  c.patrulla({ vig: it, radio: 70, alVer: async c2 => { await N.atrapado(c2); } });
  const ruta = [[130, 236], [470, 250], [760, 300], [1150, 236], [760, 230], [470, 300]];
  let k = inicioX > 640 ? 4 : 0;
  (async () => {
    while (!it.muerto && s.npcs.intendente === it && s.patrulla && s.patrulla.vig === it) {
      const [x, y] = ruta[k % ruta.length]; k++;
      await it.mover(x, y, 34);
      if (it.muerto || s.npcs.intendente !== it || !s.patrulla) return;
      // se detiene y alumbra para los lados
      if (k % 2 === 0) { it.setDir('up'); await c.esperar(900); if (it.muerto) return; it.setDir('down'); await c.esperar(900); }
    }
  })();
};
N.atrapado = async c => {
  c.finPatrulla();
  const it = c.npc('intendente');
  if (it) it.mirarHacia(c.jugador.x, c.jugador.y);
  c.sonido('susto');
  await c.decir('La luz de la linterna le da en la cara.', L('cofrade', '¿Qué hace aquí, joven? La escuela está cerrada.'), 'El intendente sonríe. El cubrebocas le cuelga del cuello. Tiene un listón morado amarrado en la muñeca.');
  await c.decir(L('cofrade', 'Todavía no, ¿eh? Ya mero. Váyase a dormir.'), 'Una mano fría le tapa los ojos.');
  await c.negro(true, 900);
  PM.estado.san = Math.max(0, PM.san() - 8);
  await c.decir('Cuando Mateo vuelve a ver, está sentado en el primer escalón, en la planta baja.', 'No recuerda haber bajado.');
  c.irA('escuela_pb', 'escalera');
  c.negro(false, 700);
};

// 4° A: el pizarrón
PM.MAPAS.escuela_4a = {
  w: 640, h: 360,
  dibujar: s => {
    salonEsc(s, 'esc_4a_fondo');
    c1(s, 'pizarron', 320, 92, -500);
    c1(s, 'escritorio_maestra', 320, 176);
    for (const [x, y] of [[180, 230], [260, 230], [380, 230], [460, 230], [180, 290], [260, 290], [380, 290], [460, 290]]) { const p = c1(s, 'pupitre', x, y); p.setFlipY(false); p.angle = (x * 7 + y) % 3 === 0 ? 180 : 0; }
    // gis fresco en el pizarrón
    const g = s.add.graphics().setDepth(-490); g.lineStyle(1, 0xf0f0e8, 0.9);
    const cruz = (x, y) => { g.lineBetween(x - 3, y, x + 3, y); g.lineBetween(x, y - 4, x, y + 4); };
    for (let i = 0; i < 7; i++) cruz(292 + i * 9, 48); for (let i = 0; i < 3; i++) cruz(292 + i * 9, 62); cruz(292, 76);
  },
  solidos: [...muros(), [290, 146, 60, 30], ...[[180, 230], [260, 230], [380, 230], [460, 230], [180, 290], [260, 290], [380, 290], [460, 290]].map(([x, y]) => [x - 14, y - 14, 28, 14])],
  spawns: { inicio: [320, 336, 'up'] },
  musica: null, amb: 'interior', luz: cuartoLuz(0.82),
  lugares: [{ t: 'Escuela · 4° A', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_p1', sp: '4a' }],
  inter: [
    { x: 250, y: 96, w: 140, h: 24, fn: async c => {
      await c.decir('El pizarrón. El gis está fresco: todavía hay polvito blanco en el canal.', 'Con letra de niño, chueca:', '"TAREA:\n los de ahora:  ✚\n los del 2000:  ✚✚✚\n los del 80:    ✚✚✚✚✚✚✚\n los del 60:    ✚✚✚✚✚  (tachado)\n júntalos"');
      await c.decir('Abajo, un monito con los brazos larguísimos. Debajo dice: "ya subió".');
      c.pista('pizarron');
    } },
    { x: 290, y: 172, w: 60, h: 22, fn: c => c.decir('El escritorio de la maestra de cuarto. Un calendario de 2020 detenido en marzo.', 'Alguien encerró con plumón rojo una fecha de agosto: el domingo de la novena.') },
  ],
  alEntrar: async c => {
    if (f('4a_vista')) return;
    c.set('4a_vista');
    await c.decir('Cuarto año. Algunos pupitres están volteados hacia atrás, hacia la puerta.', 'Como si esperaran a alguien.');
  },
};

// Sala de maestros
PM.MAPAS.escuela_maestros = {
  w: 640, h: 360,
  dibujar: s => {
    salonEsc(s, 'esc_mae_fondo');
    es(s, 'mesa_maestros', 320, 236);
    es(s, 'tablero', 520, 86, -400); es(s, 'librero2', 80, 150); es(s, 'casilleros', 160, 100, -400);
    const t = s.add.graphics().setDepth(-390); t.fillStyle(0x6a4a2c).fillRect(400, 36, 60, 40); t.fillStyle(0xcfc6a0); for (let i = 0; i < 6; i++) t.fillRect(406 + (i % 3) * 18, 44 + Math.floor(i / 3) * 16, 4, 6);
  },
  solidos: [...muros(), [266, 196, 108, 40], [58, 110, 44, 42]],
  spawns: { inicio: [320, 336, 'up'] },
  musica: null, amb: 'interior', luz: cuartoLuz(0.8),
  lugares: [{ t: 'Escuela · sala de maestros', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_p1', sp: 'maestros' }],
  inter: [
    { x: 396, y: 78, w: 70, h: 24, fn: async c => {
      if (tiene('llave_6a')) return c.decir('El tablerito de llaves. Ya no queda nada útil.');
      await c.decir('Un tablerito de llaves. Casi todos los ganchos están vacíos.', 'Quedan dos: una llave con la etiqueta "6° A — NO" y tres llaves nuevas amarradas con un listón morado.');
      await c.dar('llave_6a'); await c.dar('llave_azotea');
    } },
    { x: 264, y: 234, w: 112, h: 20, fn: c => c.decir('La mesa de los maestros. Una cafetera de peltre, tibia. Tazas con café a medio tomar.', 'Seis tazas. En cada una, un listón morado amarrado al asa.', L('mateo', 'Aquí se juntan. No son maestros.')) },
    { x: 482, y: 86, w: 76, h: 20, fn: c => c.decir('Un periódico mural de avisos: "Junta de la cofradía: domingo después de la novena. Traer al muchacho."', 'Alguien tachó "al muchacho" y escribió encima, con otra pluma: "ya está abajo".') },
  ],
};

// 6° A: los pupitres en círculo y el libro de Gabriel
PM.MAPAS.escuela_6a = {
  w: 640, h: 360,
  dibujar: s => {
    salonEsc(s, 'esc_6a_fondo');
    es(s, 'pizarron_gis', 320, 98, -500);
    es(s, 'pupitres_circulo', 320, 292, 200);
    s.libro6a = s.add.graphics().setDepth(240);
    if (!tiene('libro')) { s.libro6a.fillStyle(0x6a3a22).fillRect(328, 232, 16, 10); s.libro6a.fillStyle(0xe8e0c8).fillRect(330, 233, 12, 7); }
  },
  solidos: [...muros(), [262, 170, 116, 116]],
  spawns: { inicio: [320, 336, 'up'] },
  musica: null, amb: 'interior', luz: cuartoLuz(0.84, [[320, 230, 40]]),
  lugares: [{ t: 'Escuela · 6° A', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 296, y: 350, w: 48, h: 10, a: 'escuela_p1', sp: '6a' }],
  inter: [
    { x: 290, y: 250, w: 60, h: 40, fn: async c => {
      if (tiene('libro')) return c.leer('libro');
      await c.decir('En el centro del círculo, en el piso, un libro abierto. Alrededor, cera de veladora.', '"Leyendas de Pueblo Milagro". En la tarjeta de adentro: "Gabriel Á. · 2° A".');
      await c.dar('libro'); c.escena.libro6a.clear();
      await c.leer('libro');
      await c.dar('llavecita');
      c.pista('libro6a');
      c.sonido('golpe'); c.sacudir(300, 0.005);
      await c.decir('La puerta del salón se azota sola.', 'Afuera, en el pasillo, la linterna del intendente se detiene frente al 6° A.', 'Pasa un rato largo. Luego los pasos se alejan.');
      await c.decir(L('mateo', '"Donde el agua no corre y alguien cuenta los días"... Los baños. Pero están cerrados con llave.'));
      await c.decir('Al agacharse por la llavecita que se le cayó, Mateo ve algo debajo de un pupitre del círculo: una llave amarrada con listón morado.', 'Tiene una etiqueta de cartón: "BAÑOS NIÑOS".');
      await c.dar('llave_banos');
      await c.decir(L('mateo:miedo', 'La dejaron aquí. Para que la encontrara.'));
    } },
    { x: 250, y: 96, w: 140, h: 24, fn: c => c.decir('En el pizarrón, con letras grandes: "NO BAJEN".', 'Abajo, más chiquito, con letra de niño: "yo sí bajé".') },
  ],
  alEntrar: async c => {
    if (f('6a_vista')) return;
    c.set('6a_vista');
    await c.decir('Sexto año. Los pupitres están acomodados en círculo, como para rezar.');
  },
};

// La azotea (opcional): se ve el pueblo
PM.MAPAS.escuela_azotea = {
  w: 640, h: 360,
  dibujar: s => {
    if (!s.textures.exists('esc_azotea_fondo')) {
      const tx = s.textures.createCanvas('esc_azotea_fondo', 640, 360), c = tx.context;
      c.fillStyle = '#060814'; c.fillRect(0, 0, 640, 360);
      c.fillStyle = c.createPattern(s.textures.get('c1_suelo_azotea_piso').getSourceImage(), 'repeat'); c.fillRect(0, 120, 640, 240);
      c.fillStyle = '#d8d0c0'; for (let i = 0; i < 40; i++) c.fillRect((i * 151) % 640, (i * 37) % 100, 1, 1);
      c.fillStyle = '#121624'; c.beginPath(); c.moveTo(0, 110); for (let x = 0; x <= 640; x += 40) c.lineTo(x, 70 + Math.sin(x / 70) * 22); c.lineTo(640, 110); c.fill();
      c.fillStyle = '#3d2c20'; c.fillRect(0, 112, 640, 10); c.fillRect(0, 120, 12, 240); c.fillRect(628, 120, 12, 240);
      tx.refresh();
    }
    img(s, 'esc_azotea_fondo', 0, 0, -1000, 0, 0);
    s.velasAz = []; for (let i = 0; i < 7; i++) s.velasAz.push(s.add.circle(120 + i * 30, 92 + i * 3, 1.5, 0xffb060).setDepth(-900));
    s.tweens.add({ targets: s.velasAz, x: '+=200', duration: 40000 });
    es(s, 'tinaco', 520, 210);
  },
  solidos: [[0, 0, 640, 122], [0, 0, 12, 360], [628, 0, 12, 360], [0, 352, 640, 8], [488, 158, 64, 46]],
  spawns: { inicio: [80, 320, 'up'] },
  musica: null, amb: 'noche', luz: () => ({ a: 0.55, color: 0x05070c, r: 100, luces: [] }),
  lugares: [{ t: 'Escuela · azotea', x: 0, y: 0, w: 640, h: 360 }],
  salidas: [{ x: 40, y: 350, w: 80, h: 10, a: 'escuela_p1', sp: 'azotea' }],
  inter: [
    { x: 200, y: 122, w: 260, h: 26, fn: async c => {
      await c.decir('Desde la azotea se ve todo el pueblo, dormido.', 'Por la calle principal baja una fila de lucecitas. Velas. Van despacio, rezando.', 'No van a la iglesia. Se detienen frente al centro de salud.');
      await c.decir(L('mateo:miedo', '¿Qué hacen en la clínica a las tres de la mañana?'));
      c.pista('azotea_velas');
    } },
    { x: 488, y: 202, w: 64, h: 22, fn: async c => {
      if (f('azotea_premio')) return c.decir('El tinaco. Por dentro suena el agua.');
      await c.decir('Junto al tinaco hay una caja de cartón mojada: veladoras de San Miguel, nuevas, envueltas en papel periódico.');
      c.set('azotea_premio');
      await c.dar('veladora');
      await c.decir(L('mateo', 'Para la luz que le dé miedo a lo que esté abajo.'));
    } },
  ],
};
Object.assign(PM.PISTAS, { azotea_velas: 'Desde la azotea de la escuela vi una procesión de velas detenerse frente al centro de salud, a las tres de la mañana.' });

// ---------- Baños de noche: las rayitas y el registro ----------
{
  const B = PM.MAPAS.escuela_bano;
  B.spawns.registro = [464, 190, 'down'];
  const dib = B.dibujar;
  B.dibujar = s => {
    dib(s);
    s.registro = s.add.graphics().setDepth(-380);
    N.pintarRegistro(s);
  };
  N.pintarRegistro = s => {
    const g = s.registro; if (!g) return; g.clear();
    if (s.registroImg) s.registroImg.destroy();
    s.registroImg = es(s, f('registro_abierto') ? 'registro_abierto' : 'registro', 464, 182, -380);
  };
  // la puerta abierta del tercer baño: de noche se cuentan las rayitas
  const cub = B.inter.find(q => q.x === 440);
  const fnCub = cub.fn;
  cub.fn = async c => {
    if (!ne()) return fnCub(c);
    await c.decir('El tercer baño, con la puerta abierta. En la pared, rayitas de lápiz en grupos, cada grupo cruzado con una raya:', '"||||/   ||||/   |||/   ||||/   ||||/   |||"', 'Arriba de las rayitas, una G chiquita.');
    c.pista('rayitas');
  };
  B.inter.push(
    { x: 310, y: 144, w: 40, h: 22, si: () => ne(), fn: c => c.decir('El primer baño. En la puerta, por dentro, rayitas de pluma azul:', '"||||/   |||"', 'Arriba, una B.') },
    { x: 372, y: 144, w: 40, h: 22, si: () => ne(), fn: c => c.decir('El segundo baño. En la pared, rayitas de crayola:', '"||||/   ||||/   |"', 'Arriba, una I.') },
  );
  B.inter.push({ x: 446, y: 168, w: 36, h: 22, si: () => ne(), fn: async c => {
    if (f('registro_abierto')) {
      const r = await c.elegir('El registro está abierto. Una escalerita de fierro baja a la oscuridad.', ['Bajar.', 'Todavía no.']);
      if (!r) c.irA('escuela_cisterna', 'inicio');
      return;
    }
    await c.decir('En el piso, frente al tercer baño, un registro de fierro. Tiene un candado chiquito de dos números.', 'En la tapa, rayado con algo filoso: "G. Á."', 'Por las rendijas sube aire húmedo. Huele a tierra mojada. Como la mina.');
    const r = await PM.ui.candado('Candado del registro', 2);
    if (r === CLAVE_REGISTRO) {
      c.sonido('puerta');
      await c.decir('El candado se abre. Mateo levanta la tapa: pesa muchísimo.');
      if (!f('rey_ok')) {
        c.sonido('latido'); c.sacudir(600, 0.006);
        await c.decir('De abajo sube un chillido. Muchos chillidos, al mismo tiempo, como uno solo.', 'Algo se arrastra por la escalerita. Algo grande, que se mueve como si tuviera muchas patas.');
        c.musica(null, 0, true);
        await PM.pelear(c, 'rey_ratas', { huir: false });
        c.set('rey_ok');
        await c.decir('La rueda de ratas se queda tirada junto al registro. Las colas están pegadas con pelo... pelo largo, negro. Y un listón morado.', 'Algunas de las ratas muertas tienen pulseritas de plástico blanco en el cuello. Como las de la foto de mamá.', L('mateo:miedo', 'Alguien las amarró.'));
        if (!f('rec_nido')) { await c.decir('Entre la mugre del nido hay cosas que las ratas se robaron de la cooperativa: envolturas, un gis, un rollo de vendas casi limpio y un refresco sin abrir.'); await PM.recoger(c, 'nido', 'vendas'); await PM.recoger(c, 'nido2', 'refresco'); }
        if (!tiene('flauta')) { await c.decir('Y hasta el fondo, envuelta en pelo, una flauta dulce de plástico. Mordida. En la boquilla dice "G. Á."', L('mateo:triste', 'Es la de Gabriel.')); await c.dar('flauta'); }
      }
      await c.decir('Abajo, una escalerita de fierro baja a la oscuridad. Se oye agua.');
      c.sonido('flauta'); await c.esperar(7200);
      c.set('registro_abierto'); N.pintarRegistro(c.escena);
    } else if (r != null) await c.decir('No abre.');
  } });
  const luz = B.luz;
  B.luz = s => ne() ? { a: 0.84, color: 0x050a0c, r: 90, luces: [] } : luz(s);
}

// ---------- La biblioteca de noche: la ficha del libro ----------
{
  const Bi = PM.MAPAS.escuela_biblioteca;
  const mesa = Bi.inter.find(q => q.x === 210 && q.y === 200);
  const fnMesa = mesa.fn;
  mesa.fn = async c => {
    if (!ne()) return fnMesa(c);
    await c.decir('Las mesas de lectura. Polvo. En una hay un fichero de préstamos abierto.', 'Una ficha está encima de todas, como si alguien la hubiera dejado ahí para que la vieras:',
      '"LEYENDAS DE PUEBLO MILAGRO. Prestado a: Gabriel Á. (2° A). Devolución: —"', 'Al reverso, con otra letra: "Se pasó a 6° A".');
    c.set('vio_ficha');
  };
}

// ---------- La cisterna ----------
// Las válvulas: el color no sirve (las pintaron mal). Hay que revisar a dónde va cada tubo.
// roja = entra agua del monte (tibia) · azul = desagüe (abre al revés y se atora) · amarilla = tinaco del pueblo
// palanca con listón morado = compuerta del túnel (trampa) · manómetro: verde cuando ya no entra agua del monte
const VAL = { amarilla: { x: 120, rol: 'pueblo' }, roja: { x: 250, rol: 'monte' }, azul: { x: 380, rol: 'desague' } };
const TUBO = {
  pueblo: 'El tubo sube derecho al techo. Allá arriba se oye gotear, como un tinaco.',
  monte: 'El tubo se mete en la pared de piedra, hacia el túnel. Está tibio y vibra. Huele a tierra mojada.',
  desague: 'El tubo baja hasta una coladera grande en el piso. Si pegas la oreja, se oye un hueco profundo, con eco.',
};
const vst = () => (PM.estado.flags.val2 = PM.estado.flags.val2 || { monte: 2, des: 0, atorada: false, aflojada: false });
PM.MAPAS.escuela_cisterna = {
  w: 640, h: 400,
  dibujar: s => {
    if (!s.textures.exists('esc_cis_fondo')) {
      const tx = s.textures.createCanvas('esc_cis_fondo', 640, 400), c = tx.context;
      const pat = k => c.createPattern(s.textures.get('c1_suelo_' + k).getSourceImage(), 'repeat');
      c.fillStyle = pat('intendencia_piso'); c.fillRect(0, 0, 640, 400);
      c.fillStyle = 'rgba(10,16,14,0.55)'; c.fillRect(0, 0, 640, 400); // concreto mojado
      c.fillStyle = pat('cisterna_pared'); c.fillRect(0, 0, 640, 110);
      const gr = c.createLinearGradient(0, 96, 0, 126); gr.addColorStop(0, 'rgba(10,12,10,0.7)'); gr.addColorStop(1, 'rgba(10,12,10,0)');
      c.fillStyle = gr; c.fillRect(0, 96, 640, 30);
      c.fillStyle = '#3d2c20'; c.fillRect(0, 0, 12, 400); c.fillRect(628, 0, 12, 400);
      tx.refresh();
    }
    img(s, 'esc_cis_fondo', 0, 0, -1000, 0, 0);
    // tuberías con sus válvulas
    ['valv_amarilla', 'valv_roja', 'valv_azul'].forEach((k, i) => es(s, k, 120 + i * 130, 92, -390));
    es(s, 'tunel', 590, 112, -390);
    const pg = s.add.graphics().setDepth(-385); // manómetro y palanca de la compuerta
    pg.fillStyle(0x3a3a36).fillCircle(470, 72, 11); pg.fillStyle(0xd8d4c4).fillCircle(470, 72, 8); pg.lineStyle(2, 0xb02020).lineBetween(470, 72, 476, 67);
    pg.fillStyle(0x4a4a44).fillRect(530, 96, 10, 20); pg.fillStyle(0x6a6a62).fillRect(533, 76, 4, 22); pg.fillStyle(0x7a3aa0).fillRect(531, 82, 8, 4);
    es(s, 'escalerita', 48, 124, -380);
    // la hielera en la repisa del fondo
    s.hielera = s.add.graphics().setDepth(200);
    s.hielera.fillStyle(0x4a4a46).fillRect(430, 190, 90, 16); s.hielera.fillStyle(0x2a2a28).fillRect(430, 204, 90, 3);
    es(s, 'hielera', 476, 194, 201);
    // el agua
    s.agua = s.add.tileSprite(0, 110, 640, 290, 'c1_suelo_cisterna_agua').setOrigin(0).setDepth(-600).setAlpha(0.95);
    s.tweens.add({ targets: s.agua, tilePositionX: 96, duration: 9000, repeat: -1 });
    if (f('cisterna_vacia')) s.agua.setY(330).setAlpha(0.5);
  },
  solidos: [[0, 0, 640, 108], [0, 0, 12, 400], [628, 0, 12, 400], [0, 392, 640, 8], [428, 186, 94, 22], [560, 100, 70, 30],
    [80, 210, 340, 10, () => !f('cisterna_vacia')], [420, 210, 220, 10, () => !f('cisterna_vacia')]],
  spawns: { inicio: [48, 150, 'down'] },
  musica: null, amb: 'interior', luz: () => ({ a: 0.88, color: 0x020406, r: 90, luces: [] }),
  lugares: [{ t: 'Escuela · la cisterna', x: 0, y: 0, w: 640, h: 400 }],
  inter: [
    { x: 30, y: 120, w: 40, h: 30, fn: async c => {
      const r = await c.elegir('La escalerita sube al baño.', ['Subir.', 'Quedarme.']);
      if (!r) { if (f('cisterna_ok')) return N.salirCisterna(c); c.irA('escuela_bano', 'registro'); }
    } },
    ...Object.entries(VAL).map(([nom, v]) => ({ x: v.x - 22, y: 108, w: 44, h: 24, fn: c => N.valvula(c, nom) })),
    { x: 452, y: 108, w: 36, h: 24, fn: c => N.manometro(c) },
    { x: 520, y: 128, w: 30, h: 24, fn: c => N.compuerta(c) },
    { x: 440, y: 206, w: 70, h: 22, si: () => f('cisterna_vacia') && !f('cisterna_ok'), fn: c => N.hielera(c) },
    { x: 556, y: 128, w: 70, h: 22, fn: c => c.decir('La boca de un túnel. No lo hizo nadie de la escuela: las paredes son de piedra vieja, de mina.', 'Sube aire caliente. Huele a tierra mojada.') },
  ],
  alEntrar: async c => {
    if (f('cisterna_vista')) return;
    c.set('cisterna_vista');
    await c.decir('Abajo de la escuela hay una cisterna enorme, más vieja que el edificio.', 'El agua negra llega a la rodilla y no deja pasar más allá de la escalerita.', 'Al fondo, en una repisa, algo blanco con una cruz roja.', L('mateo:miedo', 'La otra hielera. "2 de 2".'));
    c.sonido('flauta'); await c.esperar(7200);
    await c.decir('Viene de la boca de un túnel, al fondo. Luego, nada.');
  },
};
N.valvula = async (c, nom) => {
  if (f('cisterna_vacia')) return c.decir('La rueda ' + nom + '. Ya no hay que tocarla.');
  const st = vst(), rol = VAL[nom].rol;
  await c.decir(`Una rueda pintada de ${nom}, oxidada.`, TUBO[rol]);
  const r = await c.elegir('¿Qué hago con la rueda?', ['Girarla a la izquierda.', 'Girarla a la derecha.', 'Dejarla.'], null);
  if (r === 2) return;
  c.sonido('puerta');
  if (rol === 'pueblo') {
    c.sacudir(400, 0.005);
    await c.decir('Las tuberías del techo truenan. Arriba, en toda la escuela, las llaves de agua escupen aire.', 'Pasos rápidos en el piso de arriba. Alguien corre hacia los baños.', 'Mateo regresa la rueda como estaba. Los pasos se detienen.');
    PM.estado.san = Math.max(0, PM.san() - 3);
    return;
  }
  if (rol === 'monte') {
    if (r === 0) {
      if (st.monte >= 2) return c.decir('No gira más para ese lado: ya está abierta del todo.');
      st.monte++; return c.decir('Gira media vuelta. Del túnel entra más agua, con un ruido de garganta.');
    }
    if (st.monte <= 0) return c.decir('Ya no gira. Está cerrada.');
    st.monte--;
    return c.decir(st.monte ? 'Gira media vuelta. El tubo vibra menos.' : 'Otra media vuelta y ya no gira: cerrada. El tubo se queda quieto. Ya no entra agua del túnel.');
  }
  // desagüe: abre a la derecha, se atora la primera vez
  if (r === 1) {
    if (!st.aflojada) { st.atorada = true; return c.decir('No gira. Está atorada.', 'Mateo empuja con todo su peso. Nada.'); }
    if (st.des >= 2) return c.decir('Ya está abierta del todo.');
    st.des++;
    if (st.des < 2) return c.decir('Gira media vuelta. Se oye un gorgoteo abajo, en la coladera.');
    // abierta del todo: si todavía entra agua del monte, el agua no baja y algo se acerca
    if (st.monte > 0) {
      c.sonido('latido');
      await c.decir('El desagüe traga agua... pero del túnel entra más. El nivel no baja.', 'Algo grande pasa nadando junto a las piernas de Mateo. Lo roza. Está frío.');
      PM.estado.pv = Math.max(1, PM.vida() - 3); PM.estado.san = Math.max(0, PM.san() - 4);
      st.des = 0; st.aflojada = false; st.atorada = false;
      return c.decir('Mateo cierra el desagüe de golpe, a la izquierda, hasta que se vuelve a atorar. El agua se queda quieta.');
    }
    c.set('cisterna_vacia');
    const s = c.escena;
    await new Promise(r2 => s.tweens.add({ targets: s.agua, y: 330, alpha: 0.5, duration: 2500, onComplete: r2 }));
    await c.decir('El agua baja por la coladera con un ruido de garganta.', 'La repisa del fondo queda libre. La hielera está ahí, cubierta de lodo.', L('mateo', '"El monte se cierra. La escuela se vacía. El pueblo no se toca."'));
    PM.guardar();
    return;
  }
  if (st.atorada && !st.aflojada) { st.aflojada = true; st.atorada = false; return c.decir('Cede tantito hacia atrás. Algo se zafó adentro, con un clac.'); }
  if (st.des > 0) { st.des--; return c.decir('Gira media vuelta para atrás.'); }
  return c.decir('No gira para ese lado.');
};
N.manometro = async c => {
  const st = vst();
  const t = f('cisterna_vacia') || st.monte === 0 ? 'en VERDE. Quieta.' : st.monte === 1 ? 'en AMARILLO. Tiembla.' : 'en ROJO, temblando como si fuera a reventar.';
  await c.decir('Un manómetro viejo, con el vidrio estrellado. La aguja está ' + t, 'Abajo tiene una etiqueta de cinta: "NO ABRIR EL DESAGÜE SI NO ESTÁ EN VERDE".');
};
N.compuerta = async c => {
  if (f('cisterna_vacia')) return c.decir('La palanca de la compuerta, con el listón morado. Mejor ni tocarla.');
  await c.decir('Junto al túnel hay una palanca de fierro con un listón morado amarrado.', 'Una placa de lámina dice: "COMPUERTA. NO ABRIR."');
  const r = await c.elegir('¿La jalo?', ['Jalarla.', 'Dejarla.'], null);
  if (r) return;
  c.sonido('susto'); c.sacudir(900, 0.012);
  await c.decir('La compuerta se abre con un golpe. Del túnel entra agua negra a borbotones.', 'Algo jala a Mateo del tobillo, hacia el túnel. Patalea. Se suelta.', 'Logra agarrarse de la escalerita. Cuando el agua se calma, la compuerta se ha vuelto a cerrar sola.');
  PM.estado.pv = Math.max(1, PM.vida() - 5); PM.estado.san = Math.max(0, PM.san() - 6);
  PM.estado.flags.val2 = { monte: 2, des: 0, atorada: false, aflojada: false };
  await c.decir(L('mateo:miedo', 'Las ruedas... todas volvieron a como estaban.'));
};
N.hielera = async c => {
  await c.decir('La hielera de vacunas. "2 de 2". Tiene un candado chiquito.');
  if (!tiene('llavecita')) return c.decir(L('mateo', 'Necesito la llave de este candado.'));
  await c.decir('La llavecita del libro entra justa.', 'Adentro, en bolsas de plástico, envueltas con cinta: una llave de latón con una etiqueta, y una carta doblada.');
  quitarItem('llavecita');
  await c.dar('llave_archivo'); await c.dar('carta');
  await c.leer('carta');
  c.pista('archivo');
  await c.decir(L('mateo:triste', 'Mamá...'));
  await c.esperar(600);
  // Kevin sale del túnel (con su sprite del mapa) y se arrastra hacia Mateo
  c.sonido('latido'); c.sacudir(500, 0.004);
  await c.decir('El agua del fondo se mueve.');
  const kv = PM.SPRITES.kevin_mapa ? c.crear('kevin_cis', 'kevin_mapa', 592, 146, 'down') : null;
  if (kv) {
    kv.sprite.setAlpha(0); kv.sombra.setAlpha(0);
    await kv.desvanecer(900, 1);
    c.sonido('quejido');
    await kv.mover(536, 206, 20);
    c.jugador.mirarHacia(kv.x, kv.y);
    await c.esperar(700);
  }
  await c.decir('Se arrastra con los brazos. Trae puesta una sudadera gris, rota.', 'Abajo de la cadera ya no hay nada.');
  await c.decir(L('mateo:miedo', '...¿Kevin?'));
  c.musica(null, 0, true);
  await PM.cineKevin(c.escena);
  N.fondoCisterna(c.escena);
  const r = await PM.pelear(c, 'kevin', { huir: false });
  c.musica(null);
  PM.estado.flags.linterna_apagada = false;
  if (r === 'calmado') {
    // lo calmó con la flauta: Kevin se va vivo, arrastrándose al túnel
    c.set('kevin_calmado');
    await c.decir('Kevin se queda encogido en el piso mucho rato. Mateo no se mueve.', 'Luego Kevin levanta la cabeza. Con la voz de antes, la suya, muy bajito:');
    await c.decir('—Gracias.');
    if (kv) {
      await kv.mover(592, 150, 16);
      kv.setDir('down'); await c.esperar(1600); // voltea una vez
      kv.setDir('up');
      kv.mover(592, 126, 10); await kv.desvanecer(2200, 0); kv.quitar();
    }
    await c.esperar(600);
    await c.decir(L('mateo:triste', 'Le voy a decir a tu mamá que agarraste señal, Kevin.'));
    c.pista('kevin_vivo');
  } else {
    // lo mató: queda tendido, y algo desde el túnel se lo lleva
    c.set('kevin_muerto');
    let pul = null;
    if (kv) {
      kv.pose(9); await c.esperar(1400);
      await c.decir('Kevin queda tendido boca abajo en el lodo.', 'Por un segundo, entre el pelo mojado, Mateo le ve la cara. Es la del volante. Tiene diecisiete años.');
      pul = c.escena.add.rectangle(kv.x - 10, kv.y - 6, 5, 3, 0xf0f0e8).setDepth(kv.y + 1); // la pulsera blanca
      c.sacudir(300, 0.003); c.sonido('latido');
      await c.esperar(900);
      // lo jalan desde el túnel, a tirones
      for (const [x, y, ms] of [[548, 190, 800], [562, 172, 1100], [578, 156, 900], [592, 138, 1400]]) {
        kv.pose(9 + Math.floor(Math.random() * 3));
        await new Promise(res => c.escena.tweens.add({ targets: kv.sprite, x, y, duration: ms, ease: 'Sine.easeInOut', onComplete: res }));
        kv.sombra.setPosition(x, y - 1);
        await c.esperar(500);
      }
      await kv.desvanecer(1400, 0); kv.quitar();
    } else await c.decir('Kevin queda tendido en el lodo. Algo, desde el túnel, se lo lleva.');
    await c.decir(L('mateo:triste', '...Perdóname, Kevin.'), 'En el lodo quedó su pulsera de plástico blanco.');
    if (pul) c.escena.tweens.add({ targets: pul, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 });
    c.pista('kevin');
  }
  c.set('cisterna_ok');
  PM.guardar();
  await c.decir(L('mateo', 'Tengo que salir de aquí.'));
};
N.salirCisterna = async c => {
  await c.negro(true, 600);
  await c.decir('Mateo sube por la escalerita. Al salir al baño, el timbre de la escuela empieza a sonar.', 'Solo. Largo. Como a la hora de la salida.', 'En el primer piso, pasos que corren.');
  c.sonido('campana');
  await c.decir('Mateo corre por el pasillo, se arrastra por la cooperativa y sale a la calle.');
  c.set('amanecer'); PM.estado.flags.noche = false;
  c.irA('zona_escolar', 'amanecer');
};

// El final del capítulo
N.final = async c => {
  c.set('cap1_fin');
  await c.negro(false, 1500);
  await c.decir('Está amaneciendo. El cielo se pone morado, luego gris.', 'El timbre dejó de sonar.');
  const m = c.crear('maestra_final', 'maestra', 640, 560, 'up');
  m.brilla = 0;
  await m.mover(900, 420, 60);
  m.mirarHacia(c.jugador.x, c.jugador.y);
  await c.decir(L('maestra', '¿Mateo? ¿Qué haces aquí a estas horas?'), 'La maestra ve el lodo en sus pantalones. La hielera mojada.', 'Se queda callada mucho rato.');
  await c.decir(L('maestra', 'Yo no vi nada, ¿eh?'), L('maestra', 'Vete antes de que abra la cooperativa. Y no le digas a nadie que viniste.'), 'En la muñeca de la maestra no hay ningún listón. Mateo se fija.');
  await c.decir(L('mateo', 'Archivo. Gaveta E.'), L('mateo', 'El centro de salud abre a las nueve.'));
  PM.guardar();
  await c.negro(true, 1800);
  await c.tarjeta('Fin del Capítulo 1', 'El regreso', 3400, false);
  await c.tarjeta('Capítulo 2', 'La clínica · Próximamente', 3200, false);
  PM.mostrarTitulo();
  c.negro(false, 800);
};

// ---------- Kevin, en combate ----------
PM.ENEMIGOS.kevin = {
  n: 'Kevin', pv: 44, sprite: 'kevin_combate', escala: 1, grito: 'alarido', fondo: 'fondo_cisterna',
  entrada: 'Kevin se levanta del agua. Tiene el pecho abierto: las costillas le salen como dedos. Le cuelgan bultos blancos de los hombros. La sudadera gris está empapada de sangre.',
  ataques: [
    { anim: 'zarpazo', dano: [4, 7], peso: 2, sangra: 0.3, txt: 'Le tira un manotazo con esos brazos larguísimos. Las uñas le abren el brazo.' },
    { anim: 'alarido', dano: [2, 3], san: 6, txt: 'Grita. No es un grito de monstruo: es el de un muchacho que tiene mucho miedo.' },
    { anim: 'agarre', dano: [9, 12], fuerte: true, carga: 'Kevin se hunde en el agua hasta los hombros. Te mira con el ojo que todavía es suyo. Va a lanzarse.', txt: 'Lo agarra de la chamarra y lo hunde en el agua.' },
  ],
  punteria: 0.85, muerte: 'El agua de la cisterna se quedó quieta.',
  escuchar: [
    'Lo oyes por dentro: "...no hay señal... arriba de la loma sí agarra..."',
    '"...mamá... ya me vieron... me vieron, mamá..."',
    '"...Mateo."  Te conoce. No sabe de dónde.',
  ],
  estados: ['Tiembla. No te quita el ojo de encima.', 'Se dobla. Se tapa la cara con un brazo.', 'Apenas se sostiene. Llora.'],
  aturdido: 'Kevin se encoge ante la luz de la veladora y se tapa los ojos.',
  derrota: ['Kevin cae de rodillas en el agua.', 'Ya no ataca.'],
  huir: 0,
};
// el fondo del combate de la cisterna (se dibuja una vez)
N.fondoCisterna = s => {
  if (s.textures.exists('fondo_cisterna')) return;
  const tx = s.textures.createCanvas('fondo_cisterna', 640, 360), c = tx.context;
  const gr = c.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, '#0e1210'); gr.addColorStop(0.6, '#1a201c'); gr.addColorStop(1, '#050806');
  c.fillStyle = gr; c.fillRect(0, 0, 640, 360);
  c.fillStyle = 'rgba(70,100,60,0.35)'; for (let i = 0; i < 40; i++) c.fillRect((i * 67) % 640, 40 + (i * 19) % 120, 5, 40 + (i * 11) % 40);
  c.fillStyle = '#030403'; c.beginPath(); c.ellipse(320, 200, 110, 120, 0, Math.PI, 0); c.fill();
  c.fillStyle = '#0a1418'; c.fillRect(0, 240, 640, 120);
  c.fillStyle = 'rgba(150,180,190,0.12)'; for (let i = 0; i < 18; i++) c.fillRect((i * 97) % 600, 250 + (i * 23) % 100, 30 + (i * 7) % 30, 1);
  const v = c.createRadialGradient(320, 180, 120, 320, 180, 420); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.8)');
  c.fillStyle = v; c.fillRect(0, 0, 640, 360);
  tx.refresh();
};
}
