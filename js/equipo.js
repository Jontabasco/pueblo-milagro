// Equipo: cosas religiosas que Mateo trae consigo (escapularios, rosarios, medallitas) y que cambian sus números en las peleas.
// Un objeto equipable lleva { equipo: { lugar, atq, def, regen, sangrado } }:
//   lugar: 'cuello' (escapulario, medalla) | 'mano' (rosario) | 'bolsa' (estampa, reliquia) — un solo objeto por lugar
//   atq: daño extra por golpe · def: daño que se quita a cada golpe recibido (mínimo 1)
//   regen: vida que se recupera al empezar cada turno en combate · sangrado: multiplica la prob. de sangrar
// Se reparten de uno en uno por capítulo. Capítulo 1: el escapulario del Carmen (defensa).
{
const PM = window.PM;
const LUGAR = { cuello: 'Al cuello', mano: 'En la mano', bolsa: 'En la bolsa' };

PM.equipado = () => PM.estado.equipo || (PM.estado.equipo = {});
PM.puesto = k => Object.values(PM.equipado()).includes(k);
PM.stats = () => {
  const s = { atq: 0, def: 0, regen: 0, sangrado: 1 };
  for (const k of Object.values(PM.equipado())) {
    const e = PM.OBJETOS[k] && PM.OBJETOS[k].equipo; if (!e || !PM.tiene(k)) continue;
    s.atq += e.atq || 0; s.def += e.def || 0; s.regen += e.regen || 0; s.sangrado *= e.sangrado ?? 1;
  }
  return s;
};
// daño que de verdad recibe Mateo
PM.recibido = d => d <= 0 ? 0 : Math.max(1, d - PM.stats().def);
PM.equipar = k => {
  const o = PM.OBJETOS[k], e = o && o.equipo; if (!e) return '';
  const eq = PM.equipado();
  if (eq[e.lugar] === k) { delete eq[e.lugar]; PM.audio.menu(); return `Mateo se quita ${o.art || 'el'} ${o.n.charAt(0).toLowerCase() + o.n.slice(1)}.`; }
  eq[e.lugar] = k; PM.audio.item();
  return `Mateo se pone ${o.art || 'el'} ${o.n.charAt(0).toLowerCase() + o.n.slice(1)}.`;
};
// texto corto de lo que da (para el inventario)
PM.statsTxt = k => {
  const e = PM.OBJETOS[k] && PM.OBJETOS[k].equipo; if (!e) return '';
  const p = [];
  if (e.atq) p.push(`Ataque +${e.atq}`); if (e.def) p.push(`Defensa +${e.def}`); if (e.regen) p.push(`Recupera ${e.regen} de vida cada turno`);
  if (e.sangrado != null && e.sangrado < 1) p.push('Sangras menos');
  return `${LUGAR[e.lugar]}: ${p.join(' · ')}`;
};
// define un objeto equipable
PM.equipable = (k, o) => {
  PM.OBJETOS[k] = { ...o, usar: () => PM.equipar(k), usarTxt: () => PM.puesto(k) ? 'Quitar' : 'Ponerse' };
};

// ---------- Capítulo 1: el escapulario de la Virgen del Carmen ----------
// Defensa: encaja con un capítulo de supervivencia (no hace las peleas más cortas, solo te deja aguantar un poco más).
// La tradición dice que el escapulario del Carmen protege a quien lo trae puesto.
// Más adelante (otros capítulos): rosario, medalla de San Benito, medalla milagrosa...
PM.equipable('escapulario', {
  n: 'Escapulario del Carmen', i: 17, art: 'el',
  d: 'Un escapulario de tela café de la Virgen del Carmen, con el cordón rojo deslavado. Estaba en la caja de objetos perdidos de la dirección. Por detrás, con pluma: "Gabriel Á. — 1a. comunión".',
  equipo: { lugar: 'cuello', def: 1, sangrado: 0.5, txt: 'Mateo se lo cuelga debajo de la playera. Está frío. Luego ya no.' },
});
}
