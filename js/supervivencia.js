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
// Basado en el "rey de las ratas" real (Rattenkönig, registrado desde 1564): ratas con las colas anudadas y pegadas
// (con pelo, mugre o sangre), que según Conrad Gesner (1551) eran "una rata vieja que se vuelve poderosa y a la que sus
// crías alimentan", sentada en un trono de colas. En el folclor era un mal presagio, anuncio de peste.
// Aquí: el rey (una rata vieja enorme) sobre el nudo de colas, con cuatro ratas amarradas. Reglas:
//  · mientras queden 3 o más ratas amarradas, cubren al rey con su cuerpo: le haces la mitad de daño;
//  · cada cuatro turnos (una sola vez), si falta alguna, llega una rata suelta a darle de comer al rey (lo cura) y se amarra al nudo;
//  · su chillido de la peste avisa un turno antes y puede hacer sangrar;
//  · si muere el rey, las amarradas se quedan quietas: atadas a un cadáver.
PM.ENEMIGOS.rey_cuerpo = {
  n: 'El rey', pv: 20, punteria: 0.85,
  ataques: [
    { anim: 'zarpazo', dano: [1, 3], peso: 3, txt: 'El rey le clava los dientes amarillos en el brazo.' },
    { anim: 'alarido', dano: [4, 6], fuerte: true, san: 6, sangra: 0.4, carga: 'El rey se infla como un fuelle. Las ratas amarradas se quedan quietas. Va a chillar.', txt: 'Chillido de la peste: un chillido largo que hace sangrar los oídos.' },
  ],
};
PM.ENEMIGOS.rata_atada = {
  n: 'Rata amarrada', pv: 4, punteria: 0.5,
  muerte1: '{n} se queda colgando de su cola.',
  ataques: [{ anim: 'zarpazo', dano: [1, 1], sangra: 0.15, txt: '{n} estira el cuello y le alcanza la pierna.' }],
};
PM.ENEMIGOS.rey_ratas = {
  n: 'El rey de las ratas', pv: 20, fondo: 'fondo_pasillo', grito: 'alarido', maxAtacantes: 2,
  miembros: () => [{ n: 'El rey', tipo: 'rey_cuerpo', rol: 'rey' }, { n: 'Rata amarrada (1)', tipo: 'rata_atada' }, { n: 'Rata amarrada (2)', tipo: 'rata_atada' }, { n: 'Rata amarrada (3)', tipo: 'rata_atada' }, { n: 'Rata amarrada (4)', tipo: 'rata_atada' }],
  sprites: () => [
    { sprite: 'rey_ratas', escala: 1.15, x: 320, y: 262 },
    { sprite: 'rata_combate', escala: 0.72, x: 150, y: 270 },
    { sprite: 'rata_combate', escala: 0.72, x: 490, y: 270, flip: true },
    { sprite: 'rata_combate', escala: 0.62, x: 225, y: 240 },
    { sprite: 'rata_combate', escala: 0.62, x: 415, y: 240, flip: true },
  ],
  entrada: () => 'Del registro sale una bola de ratas que se mueve como un solo animal. Tienen las colas anudadas en el centro, pegadas con mugre, pelo y un listón morado. Encima del nudo, sentada como en un trono, una rata vieja del tamaño de un perro.',
  primero: 0, huir: 0,
  escuchar: ['Los oyes por dentro: no son cinco. Es uno solo, con cinco bocas. Piensan con la cabeza del viejo.', 'El viejo no puede caminar. Lo alimentan los demás. Siempre ha sido así.', 'Abajo hay algo más grande que el rey. El rey le tiene miedo.'],
  aturdido: 'La luz de la veladora los encandila. El nudo entero se encoge, chillando.',
  derrota: ['El nudo de colas deja de retorcerse.', 'Huele a peste. A algo que lleva mucho tiempo muerto.'],
  muerte: 'El rey de las ratas se quedó con su comida.',
  reglas: {
    dano: async (ctx, blanco, d) => {
      const amarradas = ctx.M.filter(m => m.vivo && m.rol !== 'rey').length;
      if (blanco.rol === 'rey' && amarradas >= 3) { await ctx.api.msg('Las ratas amarradas cubren al rey con sus cuerpos. El golpe pierde fuerza.'); return Math.ceil(d / 2); }
      return d;
    },
    muere: async (ctx, blanco) => {
      if (blanco.rol !== 'rey') return;
      await ctx.matar(blanco);
      await ctx.api.msg('El rey se desploma sobre su trono de colas.');
      for (const m of ctx.M) if (m.vivo) await ctx.matar(m);
      await ctx.api.msg('Las ratas amarradas a él dejan de moverse. Se quedan atadas a un cadáver.');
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
      await api.msg('Por un hueco de la pared llega otra rata con algo en el hocico. Se lo mete al rey en la boca.', false);
      await api.msg('Luego se amarra sola, con la cola, al nudo de las demás. El rey recupera fuerzas.');
    },
  },
};
// zonas: probabilidad por paso, máximo de encuentros por zona en toda la noche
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
