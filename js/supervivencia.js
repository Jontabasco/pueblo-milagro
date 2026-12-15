// Supervivencia: curaciones que se acaban, sangrado, la linterna (prender y apagar) y los encuentros
// al azar con ratas mutantes en algunas zonas de la escuela de noche.
// Ideas de los RPG de terror: los recursos no vuelven solos; la luz te deja ver pero también te delata
// (la linterna de Silent Hill atrae a los monstruos); un aviso antes del encuentro (como la estática del radio)
// para que el jugador decida; y un límite de encuentros por zona para que no se vuelva farmeo.
{
const PM = window.PM;
const f = k => PM.flag(k);

// ---------- Objetos con cantidad ----------
PM.cant = k => (PM.estado.cant && PM.estado.cant[k]) || 0;
PM.sumar = (k, n = 1) => {
  PM.estado.cant = PM.estado.cant || {};
  PM.estado.cant[k] = Math.max(0, PM.cant(k) + n);
  const tieneYa = PM.estado.items.includes(k);
  if (PM.estado.cant[k] > 0 && !tieneYa) PM.estado.items.push(k);
  if (PM.estado.cant[k] === 0 && tieneYa) PM.estado.items = PM.estado.items.filter(x => x !== k);
};
const CUR = {
  gansito: { n: 'Pastelito', i: 9, pv: 8, d: 'Un pastelito de la cooperativa, aplastado. Caducó en marzo. Cura 8 de vida.' },
  refresco: { n: 'Refresco', i: 8, pv: 4, d: 'Un refresco tibio de la cooperativa. Cura 4 de vida.' },
  vendas: { n: 'Vendas', i: 12, pv: 5, sangrado: true, d: 'Un rollo de vendas del botiquín. Cura 5 de vida y para el sangrado.' },
  alcohol: { n: 'Alcohol', i: 1, pv: 3, sangrado: true, d: 'Alcohol del 96 en un frasco chico. Arde. Cura 3 de vida y para el sangrado.' },
};
PM.CURATIVOS = Object.keys(CUR);
for (const [k, o] of Object.entries(CUR)) {
  PM.OBJETOS[k] = {
    get n() { const c = PM.cant(k); return o.n + (c > 1 ? ` ×${c}` : ''); },
    i: o.i, d: o.d,
    usar: () => PM.usarCurativo(k),
  };
}
PM.usarCurativo = k => {
  const o = CUR[k];
  if (PM.cant(k) <= 0) return 'Ya no queda.';
  const antes = PM.vida();
  PM.estado.pv = Math.min(PM.PV_MAX, antes + o.pv);
  PM.sumar(k, -1);
  let t = `Mateo usa ${o.n.toLowerCase()}. Recupera ${PM.estado.pv - antes} de vida.`;
  if (o.sangrado && PM.flag('sangrado')) { PM.estado.flags.sangrado = false; t += ' La herida deja de sangrar.'; }
  return t;
};
// recoger curativos en el mapa (una sola vez por lugar)
PM.recoger = async (c, idLugar, k, n = 1) => {
  if (PM.flag('rec_' + idLugar)) return false;
  PM.estado.flags['rec_' + idLugar] = true;
  PM.sumar(k, n);
  PM.audio.item(); PM.ui.toast(`Obtuviste: ${CUR[k].n}${n > 1 ? ' ×' + n : ''}`, CUR[k].i);
  await new Promise(r => setTimeout(r, 400));
  return true;
};

// ---------- La linterna: se prende y se apaga ----------
PM.linternaPrendida = () => f('linterna_ok') && !f('linterna_apagada');
if (PM.OBJETOS.linterna) {
  PM.OBJETOS.linterna.usar = () => {
    if (!f('linterna_ok')) return 'La linterna no prende. Las pilas viejas están sulfatadas.';
    PM.estado.flags.linterna_apagada = !f('linterna_apagada');
    PM.audio.menu();
    return f('linterna_apagada') ? 'Mateo apaga la linterna. Casi no se ve nada... pero tampoco lo ven a él.' : 'Mateo prende la linterna.';
  };
  PM.OBJETOS.linterna.usarTxt = () => f('linterna_apagada') ? 'Prender' : 'Apagar';
}
// radio de luz alrededor de Mateo según la linterna (lo usa el motor al dibujar la oscuridad)
PM.radioLuz = r => {
  if (!r) return r;
  if (PM.linternaPrendida()) return Math.max(r, 125);
  if (f('linterna_ok')) return Math.min(r, 55); // apagada a propósito: casi a ciegas
  return r;
};

// ---------- Ratas mutantes ----------
// Encuentros de 1 a 3 ratas; se elige a cuál atacar y la que muere desaparece.
PM.ENEMIGOS.rata = {
  n: 'Rata', pv: 8, punteria: 0.75, esquiva: 0.15, falla: 'La rata se escurre. El golpe da en el piso.',
  muerte1: '{n} chilla, patalea y se queda tiesa.',
  ataques: [
    { anim: 'zarpazo', dano: [1, 3], peso: 2, sangra: 0.3, txt: '{n} le muerde el tobillo y no lo suelta.' },
    { anim: 'zarpazo', dano: [2, 3], txt: '{n} se le sube por la pierna y lo rasguña.' },
    { anim: 'alarido', dano: [0, 1], san: 2, txt: '{n} chilla. Suena como un niño riéndose.' },
  ],
};
const NOMBRES_RATAS = { 1: ['Rata'], 2: ['Rata grande', 'Rata tuerta'], 3: ['Rata grande', 'Rata tuerta', 'Rata flaca'] };
const POS_RATAS = { 1: [320], 2: [230, 410], 3: [170, 320, 470] };
PM.ENEMIGOS.ratas = {
  n: 'Ratas', pv: 8, fondo: 'fondo_pasillo', grito: 'grito_ataque',
  miembros: op => NOMBRES_RATAS[op.cantidad || 1].map(n => ({ n, tipo: 'rata' })),
  sprites: op => POS_RATAS[op.cantidad || 1].map((x, i) => ({ sprite: 'rata_combate', escala: 0.9, x, y: 262 - (i % 2) * 6, flip: i % 2 === 1 })),
  entrada: M => M.length === 1 ? 'Del hueco de la pared sale una rata del tamaño de un gato. No tiene pelo. Le salen bultos blancos del lomo.'
    : M.length === 2 ? 'Del hueco de la pared salen dos ratas del tamaño de un gato. No tienen pelo. Le enseñan los dientes.'
    : 'Del hueco de la pared salen tres ratas del tamaño de un gato. No tienen pelo. Les salen bultos blancos del lomo.',
  emboscada: '¡Una se le sube por la pierna antes de que pueda reaccionar!',
  primero: 0.3, huir: 0.7,
  escuchar: ['Las oyes por dentro: tienen hambre. Mucha. Algo les come la espalda.', 'Debajo de la escuela hay algo que las llama. Están huyendo de ahí.', 'Sabes cuál de ellas es la que manda: la más grande.'],
  aturdido: 'Las ratas no soportan la luz de la veladora. Se esconden unas detrás de otras.',
  derrota: ['Ya no se mueve nada. Solo se oye gotear la llave del baño.'],
  muerte: 'Las ratas no dejaron de morder.',
};

// ---------- Mini jefe: el rey de las ratas ----------
// Basado en los "reyes de ratas" reales (Rattenkönig, registrados desde 1564 y guardados en museos): una masa redonda de
// muchas ratas con las colas anudadas en el centro y los cuerpos hacia afuera, como una corona. Conrad Gesner (1551)
// escribió que "el rey" era alimentado por las demás; en el folclor era presagio de peste.
// Aquí: un nudo de unas veinticinco ratas, casi todas muertas y momificadas desde hace años, pegadas con mugre, sangre,
// pelo largo negro y un listón morado; algunas siguen vivas y mutadas. El nudo piensa como un solo animal. Reglas:
//  · mientras queden 3 o más ratas vivas amarradas, cubren el nudo con su cuerpo: le haces la mitad de daño;
//  · una vez, a los cuatro turnos, si falta alguna, llega una rata suelta con comida, alimenta al nudo (lo cura) y se amarra;
//  · su chillido de la peste avisa un turno antes, baja SAN y puede hacer sangrar;
//  · si el nudo muere, las vivas quedan atadas a los cadáveres y mueren con él.
PM.ENEMIGOS.rey_cuerpo = {
  n: 'El nudo', pv: 20, punteria: 0.85,
  ataques: [
    { anim: 'zarpazo', dano: [1, 3], peso: 3, txt: 'El nudo entero se arrastra hacia Mateo. Docenas de dientes secos le muerden la pierna.' },
    { anim: 'alarido', dano: [4, 6], fuerte: true, san: 6, sangra: 0.4, carga: 'El nudo se hincha. Las ratas muertas crujen. Todas las bocas se abren a la vez. Va a chillar.', txt: 'Chillido de la peste: veinticinco bocas, vivas y muertas, chillando al mismo tiempo.' },
  ],
};
PM.ENEMIGOS.rata_atada = {
  n: 'Rata amarrada', pv: 4, punteria: 0.5,
  muerte1: '{n} se queda colgando de su cola.',
  ataques: [{ anim: 'zarpazo', dano: [1, 1], sangra: 0.15, txt: '{n} estira el cuello y le alcanza la pierna.' }],
};
PM.ENEMIGOS.rey_ratas = {
  n: 'El rey de las ratas', pv: 20, fondo: 'fondo_pasillo', grito: 'alarido', maxAtacantes: 2,
  miembros: () => [{ n: 'El nudo', tipo: 'rey_cuerpo', rol: 'rey' }, { n: 'Rata amarrada (1)', tipo: 'rata_atada' }, { n: 'Rata amarrada (2)', tipo: 'rata_atada' }, { n: 'Rata amarrada (3)', tipo: 'rata_atada' }, { n: 'Rata amarrada (4)', tipo: 'rata_atada' }],
  sprites: () => [
    { sprite: 'rey_ratas', escala: 1.12, x: 320, y: 266 },
    { sprite: 'rata_combate', escala: 0.7, x: 120, y: 272, ata: true },
    { sprite: 'rata_combate', escala: 0.7, x: 520, y: 272, flip: true, ata: true },
    { sprite: 'rata_combate', escala: 0.6, x: 150, y: 226, ata: true },
    { sprite: 'rata_combate', escala: 0.6, x: 490, y: 226, flip: true, ata: true },
  ],
  entrada: () => 'Del registro sale arrastrándose una rueda de ratas. Veinte, treinta. Casi todas están muertas desde hace años: secas, cafés, con la piel pegada al hueso. Tienen las colas anudadas en el centro, pegadas con mugre, sangre, pelo largo y un listón morado. Algunas siguen vivas. El nudo entero se mueve como un solo animal.',
  primero: 0, huir: 0,
  escuchar: ['Los oyes por dentro: no son muchas. Es una sola cosa, con veinticinco bocas. Las muertas también piensan.', 'El nudo no puede caminar solo. Lo alimentan las que siguen vivas. Siempre ha sido así.', 'Abajo hay algo más grande que el nudo. El nudo le tiene miedo.'],
  aturdido: 'La luz de la veladora los encandila. El nudo entero se encoge, chillando.',
  derrota: ['El nudo de colas deja de retorcerse.', 'Huele a peste. A algo que lleva mucho tiempo muerto.'],
  muerte: 'El nudo se quedó con su comida.',
  reglas: {
    dano: async (ctx, blanco, d) => {
      const amarradas = ctx.M.filter(m => m.vivo && m.rol !== 'rey').length;
      if (blanco.rol === 'rey' && amarradas >= 3) { await ctx.api.msg('Las ratas vivas cubren el nudo con sus cuerpos. El golpe pierde fuerza.'); return Math.ceil(d / 2); }
      return d;
    },
    muere: async (ctx, blanco) => {
      if (blanco.rol !== 'rey') return;
      await ctx.matar(blanco);
      await ctx.api.msg('El nudo se rompe con un crujido de huesos secos.');
      for (const m of ctx.M) if (m.vivo) await ctx.matar(m);
      await ctx.api.msg('Las ratas que seguían vivas dejan de moverse. Se quedan atadas a sus muertas.');
    },
    alTurno: async ctx => {
      const { M, S, api } = ctx;
      const rey = M.find(m => m.rol === 'rey');
      const muertas = M.filter(m => !m.vivo && m.rol !== 'rey');
      if (!rey?.vivo || !muertas.length || S.comidas >= 1 || S.turno % 4) return;
      S.comidas++;
      const m = muertas[0];
      m.vivo = true; m.pv = m.max; rey.pv = Math.min(rey.max, rey.pv + 4);
      await api.revivir(m.i); ctx.barra();
      await api.msg('Por un hueco de la pared llega otra rata con algo en el hocico. Lo mete entre las bocas secas del nudo.');
      await api.msg('Luego se amarra sola, con la cola, a las demás. El nudo se hincha. Recupera fuerzas.');
    },
  },
};
// zonas: probabilidad por paso, máximo de encuentros por zona en toda la noche
// fondo de combate según el lugar
PM.FONDO_MAPA = { escuela_bano: 'fondo_bano', escuela_cisterna: 'fondo_cisterna', escuela_pb: 'fondo_pasillo', escuela_p1: 'fondo_pasillo', escuela_intendencia: 'fondo_pasillo' };
PM.ZONAS_RATAS = {
  escuela_pb: { tasa: 0.6, max: 1 },
  escuela_intendencia: { tasa: 1.2, max: 1 },
  escuela_bano: { tasa: 1.1, max: 1 },
  escuela_p1: { tasa: 0.9, max: 2 },
  escuela_cisterna: { tasa: 1.0, max: 1 },
};
let medidor = 0, aviso = false, sangreT = 0, ultX = null, ultY = null;
// Lo llama el motor en cada cuadro, con el jugador libre
PM.tick = (s, dt) => {
  const j = s.jug; if (!j) return;
  const dx = ultX == null ? 0 : j.x - ultX, dy = ultY == null ? 0 : j.y - ultY;
  ultX = j.x; ultY = j.y;
  const paso = Math.hypot(dx, dy);
  if (paso > 20) return; // cambió de mapa o lo teletransportaron
  // sangrado: al caminar se pierde vida poco a poco (nunca mata)
  if (f('sangrado') && paso > 0) {
    sangreT += paso;
    if (sangreT > 260) {
      sangreT = 0;
      if (PM.vida() > 1) { PM.estado.pv = PM.vida() - 1; PM.ui.toast('Mateo sangra. −1 de vida. (Usa vendas o alcohol.)'); }
    }
  }
  // ratas
  const Z = PM.ZONAS_RATAS[PM.estado.mapa];
  if (!Z || !f('ne') || f('amanecer') || s.patrulla?.activa && false) { medidor = 0; aviso = false; return; }
  const hechas = (PM.estado.ratas || {})[PM.estado.mapa] || 0;
  if (hechas >= Z.max || paso === 0) return;
  medidor += paso * Z.tasa * (PM.linternaPrendida() ? 1.4 : 0.6) * (0.6 + Math.random() * 0.8);
  if (!aviso && medidor > 900) {
    aviso = true;
    PM.audio.latido();
    PM.ui.toast('Se oyen rasguños dentro de las paredes...');
  }
  if (medidor > 1500) {
    medidor = 0; aviso = false;
    // con la linterna apagada, a veces pasan de largo
    if (!PM.linternaPrendida() && Math.random() < 0.5) { PM.ui.toast('Algo pasa corriendo junto a tus pies... y se va.'); return; }
    PM.estado.ratas = PM.estado.ratas || {};
    PM.estado.ratas[PM.estado.mapa] = hechas + 1;
    s.evento(async c => {
      c.sonido('susto');
      const q = Math.random(), cantidad = q < 0.45 ? 1 : q < 0.8 ? 2 : 3;
      const r = await PM.pelear(c, 'ratas', { cantidad });
      if (r === 'huyo') await c.decir('Mateo se aleja corriendo. Los chillidos se quedan atrás.');
    });
  }
};
PM.reiniciarMedidor = () => { medidor = 0; aviso = false; ultX = ultY = null; };
}
