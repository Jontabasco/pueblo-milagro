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
PM.ENEMIGOS.ratas = {
  n: 'Ratas', pv: 14, sprite: 'ratas_combate', escala: 1.15, grito: 'grito_ataque', fondo: 'fondo_pasillo',
  entrada: 'Del hueco de la pared salen tres ratas del tamaño de un gato. No tienen pelo. Les salen bultos blancos del lomo.',
  emboscada: '¡Una se le sube por la pierna antes de que pueda reaccionar!',
  ataques: [
    { anim: 'zarpazo', dano: [2, 4], peso: 2, sangra: 0.35, txt: 'Una le muerde el tobillo y no lo suelta.' },
    { anim: 'agarre', dano: [3, 5], txt: 'Se le suben por las piernas, todas al mismo tiempo.' },
    { anim: 'alarido', dano: [1, 2], san: 3, txt: 'Chillan. Suena como un niño riéndose.' },
  ],
  punteria: 0.8, esquiva: 0.15, primero: 0.3, huir: 0.7,
  falla: 'La rata se escurre. El golpe da en el piso.',
  escuchar: ['Las oyes por dentro: tienen hambre. Mucha. Algo les come la espalda.', 'Debajo de la escuela hay algo que las llama. Están huyendo de ahí.', 'Sabes cuál de las tres es la que manda.'],
  estados: ['Siguen chillando.', 'Una ya no se mueve. Las otras dos dudan.', 'Queda una, cojeando.'],
  aturdido: 'Las ratas no soportan la luz de la veladora. Se esconden detrás de las otras.',
  derrota: ['Las ratas que quedan se meten corriendo por un hueco de la pared.'],
  muerte: 'Las ratas no dejaron de morder.',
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
      const r = await PM.pelear(c, 'ratas');
      if (r === 'huyo') await c.decir('Mateo se aleja corriendo. Los chillidos se quedan atrás.');
    });
  }
};
PM.reiniciarMedidor = () => { medidor = 0; aviso = false; ultX = ultY = null; };
}
