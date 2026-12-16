// Menú de escenas: saltar a cualquier parte del juego con lo que el jugador ya tendría en ese momento
// (marcas, objetos y pistas acumulados). Sirve para probar sin volver a jugar todo.
{
const paso = (titulo, mapa, spawn, flags = [], items = [], pistas = [], extra = {}) => ({ titulo, mapa, spawn, flags, items, pistas, extra });
const E = [
  paso('Prólogo · Las escondidas (2000)', 'orilla2000', 'inicio'),
  paso('Prólogo · El bosque y la mina', 'bosque', 'inicio', ['esc_vistos', 'esc_fin'], [], [], { esc_ronda: 3 }),
  paso('Sábado · Llegada en autobús', 'carretera', 'inicio', ['gabriel_corrio', 'prologo_fin', 'llegada']),
  paso('Sábado · La plaza en la tarde', 'plaza', 'sur', ['reten_ok', 'entrada_vista', 'hablo_chuy', 'hablo_cofrade_arco'], ['frasco'], ['lista', 'radio', 'chuy']),
  paso('Sábado · La casa de Mateo', 'sala', 'puerta', ['plaza_vista', 'hablo_anciana_pista', 'chapa_nueva', 'sabe_tia'], ['pilas', 'veladora', 'llave', 'llave_nueva', 'giros'], ['kevin', 'lupe', 'tia', 'giros', 'altar_tia', 'anciana']),
  paso('Sábado · La noche y la procesión', 'plaza', 'casa', ['casa_vista', 'vela', 'pista_foto', 'recamara_vista', 'linterna_ok', 'mosaico_atorado', 'patio_visto', 'desarmador_ok', 'vio_sudadera', 'noche'], ['cerillos', 'foto', 'linterna', 'desarmador', 'cuaderno'], ['constancia', 'cuaderno', 'sudadera']),
  paso('Sábado · La orilla del monte', 'orilla', 'inicio', ['plaza_noche', 'procesion_ok', 'iglesia_vista', 'persecucion']),
  paso('Domingo · Segunda pesadilla (fiesta 2000)', 'fiesta2000', 'inicio', ['perro_ganado', 'regreso_monte', 'sabado_fin'], [], ['voz']),
  paso('Domingo · La mañana (canasta)', 'sala', 'inicio', ['loteria_ok', 'pesadilla2', 'domingo'], [], ['fiesta'], { noche: false }),
  paso('Domingo · La misa', 'plaza', 'casa', ['canasta_vista', 'huellas_vistas'], [], ['canasta', 'huellas']),
  paso('Domingo · El tianguis', 'plaza', 'iglesia', ['misa_ok'], [], ['dragon', 'exvoto', 'libro']),
  paso('Domingo · El panteón', 'panteon', 'inicio', ['hablo_mari'], ['volante'], ['ochenta', 'calma', 'vacunas', 'senal']),
  paso('Domingo · La búsqueda de Kevin', 'monte_dia', 'inicio', ['panteon_visto', 'vio_tumba', 'hablo_enterrador', 'panteon_ok'], [], ['tumba', 'tumbas80', 'escudo']),
  paso('Domingo · La escuela', 'zona_escolar', 'inicio', ['busqueda_vista', 'celular_visto', 'mochila_vista', 'kevin_ok'], ['celular'], ['mochila', 'video']),
  paso('Domingo · La novena', 'plaza', 'escuela', ['escuela_vista', 'hablo_maestra', 'vio_pupitre', 'escuela_ok', 'noche'], [], ['sangre']),
  paso('Lunes · La madrugada', 'recamara', 'cama', ['novena_sale', 'novena_arriba', 'novena_fin'], [], ['novena']),
];
// recorrido libre de la escuela: todos los pisos abiertos, de día, para revisar el edificio
// la escuela de noche (final del capítulo), por partes
const noche = ['ne', 'noche', 'cap1_madrugada'];
E.push({ titulo: 'Lunes · Escuela de noche (desde la reja)', mapa: 'zona_escolar', spawn: 'inicio', base: 15, flags: noche, items: [], pistas: [] });
E.push({ titulo: 'Lunes · Escuela de noche · primer piso', mapa: 'escuela_pb', spawn: 'escalera', base: 15, flags: [...noche, 'reja_abierta', 'dentro_escuela', 'zona_noche_vista', 'pb_noche_vista', 'dir_abierta', 'dir_vista', 'luz_escalera', 'p1_abierto', 'siluetas_vistas'], items: ['lista', 'llave_escalera'], pistas: ['lista', 'foto_dir'] });
E.push({ titulo: 'Lunes · Escuela de noche · el rey de las ratas', mapa: 'escuela_bano', spawn: 'registro', base: 15, flags: [...noche, 'reja_abierta', 'dentro_escuela', 'zona_noche_vista', 'pb_noche_vista', 'dir_abierta', 'dir_vista', 'luz_escalera', 'p1_abierto', 'p1_noche_vista', 'vio_ficha', 'maestros_abierto', '6a_abierto', 'vio_libreta', 'banos_abierto'], items: ['lista', 'llave_escalera', 'llave_6a', 'llave_azotea', 'libro', 'llavecita', 'llave_banos', 'escapulario'], pistas: ['lista', 'foto_dir', 'pizarron', 'libro6a', 'rayitas'] });
E.push({ titulo: 'Lunes · Escuela de noche · la cisterna', mapa: 'escuela_bano', spawn: 'registro', base: 15, flags: [...noche, 'reja_abierta', 'dentro_escuela', 'zona_noche_vista', 'pb_noche_vista', 'dir_abierta', 'dir_vista', 'luz_escalera', 'p1_abierto', 'p1_noche_vista', 'vio_ficha', 'maestros_abierto', '6a_abierto', 'vio_libreta', 'banos_abierto', 'registro_abierto', 'rey_ok'], items: ['lista', 'llave_escalera', 'llave_6a', 'llave_azotea', 'libro', 'llavecita', 'llave_banos', 'flauta', 'escapulario'], cant: { gansito: 1, refresco: 1, vendas: 2, alcohol: 1 }, pistas: ['lista', 'foto_dir', 'pizarron', 'libro6a', 'rayitas'] });
E.push({ titulo: 'Escuela · recorrido libre (todos los pisos)', mapa: 'zona_escolar', spawn: 'inicio', base: 13, flags: ['escuela_libre', 'escuela_abierta', 'p1_abierto'], items: [], pistas: [], extra: {} });
PM.ESCENAS = E;
// estado acumulado hasta la escena i
PM.estadoEscena = i => {
  if (E[i].base != null) {
    const st = PM.estadoEscena(E[i].base); st.mapa = E[i].mapa;
    for (const fl of E[i].flags) st.flags[fl] = true;
    for (const it of E[i].items || []) if (!st.items.includes(it)) st.items.push(it);
    for (const p of E[i].pistas || []) if (!st.pistas.includes(p)) st.pistas.push(p);
    if (E[i].cant) st.cant = { ...(st.cant || {}), ...E[i].cant };
    if (st.items.includes('escapulario')) st.equipo = { cuello: 'escapulario' };
    return st;
  }
  const st = { mapa: E[i].mapa, x: null, y: null, dir: 'up', flags: {}, items: [], pistas: [], pv: 30, san: 100 };
  for (let k = 0; k <= i; k++) {
    for (const fl of E[k].flags) st.flags[fl] = true;
    for (const it of E[k].items) if (!st.items.includes(it)) st.items.push(it);
    for (const p of E[k].pistas) if (!st.pistas.includes(p)) st.pistas.push(p);
    Object.assign(st.flags, E[k].extra);
  }
  for (const [k, v] of Object.entries(st.flags)) if (v === false) delete st.flags[k];
  return st;
};
}
