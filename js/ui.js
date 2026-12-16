// Interfaz en HTML sobre el juego: diálogos, opciones, inventario, documentos, tarjetas y combate.
{
const PM = window.PM;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dormir = ms => new Promise(r => setTimeout(r, ms));

let esperando = null;          // función que resuelve la espera de "siguiente"
let opcionesActivas = null;    // { botones, i, resolver }
let capa = null;               // 'dialogo' | 'menu' | 'doc' | 'titulo' | 'combate' | 'tarjeta'

function avanzar() {
  if (opcionesActivas) { const o = opcionesActivas; opcionesActivas = null; o.resolver(o.i); return true; }
  if (esperando) { const e = esperando; esperando = null; e(); return true; }
  return false;
}
function esperarSiguiente() { return new Promise(r => { esperando = r; }); }

const ACCION = ['KeyZ', 'Space', 'Enter', 'KeyE'];
document.addEventListener('keydown', e => {
  if (!capa) return;
  if (capa === 'candado' && candadoK) { candadoK(e); return; }
  if (capa === 'forcejeo') { if (ACCION.includes(e.code) && !e.repeat) { forcejeoK(); e.preventDefault(); } return; }
  if (opcionesActivas && ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    const o = opcionesActivas, d = /Up|KeyW|Left/.test(e.code) ? -1 : 1;
    o.i = (o.i + d + o.botones.length) % o.botones.length; marcarOpcion(); PM.audio.menu(); e.preventDefault(); return;
  }
  if (ACCION.includes(e.code)) { if (avanzar()) e.preventDefault(); }
  if (capa === 'menu' && ['Escape', 'KeyX', 'KeyI'].includes(e.code)) { cerrarMenu(); e.preventDefault(); }
});
function marcarOpcion() {
  const o = opcionesActivas; if (!o) return;
  o.botones.forEach((b, i) => b.classList.toggle('sel', i === o.i));
  o.botones[o.i].focus({ preventScroll: true });
}

// ---------- Diálogo ----------
function retrato(el, hablante, cara) {
  const h = PM.HABLANTES[hablante];
  const idx = h && h.r ? (h.r[cara] ?? h.r.neutral ?? Object.values(h.r)[0]) : null;
  if (idx == null) { el.hidden = true; return; }
  el.hidden = false;
  el.style.setProperty('--i', idx);
}
async function escribir(el, texto) {
  el.textContent = '';
  let saltar = false;
  const prev = esperando; esperando = () => { saltar = true; };
  for (let i = 0; i < texto.length; i++) {
    if (saltar) { el.textContent = texto; break; }
    el.textContent += texto[i];
    if (i % 2 === 0 && texto[i] !== ' ') PM.audio.blip();
    await dormir(texto[i] === '.' || texto[i] === ',' || texto[i] === '?' ? 70 : 22);
  }
  esperando = prev;
}
// lineas: [{q:'mateo', c:'miedo', t:'...'}] ; q null = narración
let cortado = false;
// Cierra el diálogo que esté abierto (lo usa la cinemática al saltarla)
function cortar() { cortado = true; avanzar(); avanzar(); }
async function decir(lineas) {
  const caja = $('dialogo');
  capa = 'dialogo'; caja.hidden = false; cortado = false;
  for (const l of lineas) {
    const h = l.q ? PM.HABLANTES[l.q] : null;
    $('dNombre').textContent = h ? h.n : '';
    $('dNombre').hidden = !h;
    caja.classList.toggle('narra', !h);
    retrato($('dRetrato'), l.q, l.c || 'neutral');
    $('dSigue').hidden = true;
    await escribir($('dTexto'), l.t);
    if (cortado) break;
    $('dSigue').hidden = false;
    // las líneas con "auto" avanzan solas (o antes, si el jugador toca)
    if (l.auto) { await Promise.race([esperarSiguiente(), dormir(l.auto)]); esperando = null; }
    else await esperarSiguiente();
    if (cortado) break;
  }
  caja.hidden = true; capa = null;
}
async function elegir(pregunta, opciones, q = 'mateo') {
  const caja = $('dialogo');
  capa = 'dialogo'; caja.hidden = false;
  const h = q ? PM.HABLANTES[q] : null;
  $('dNombre').textContent = h ? h.n : ''; $('dNombre').hidden = !h;
  caja.classList.toggle('narra', !h);
  retrato($('dRetrato'), q, 'neutral');
  $('dSigue').hidden = true;
  await escribir($('dTexto'), pregunta);
  const cont = $('dOpciones'); cont.innerHTML = '';
  const botones = opciones.map((t, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
    b.addEventListener('click', ev => { ev.stopPropagation(); if (opcionesActivas) { opcionesActivas.i = i; avanzar(); } });
    cont.appendChild(b); return b;
  });
  cont.hidden = false;
  const r = await new Promise(res => { opcionesActivas = { botones, i: 0, resolver: res }; marcarOpcion(); });
  cont.hidden = true; cont.innerHTML = '';
  caja.hidden = true; capa = null;
  return r;
}
$('dialogo').addEventListener('click', () => avanzar());

// ---------- Avisos ----------
let toastT = 0;
function toast(texto, icono) {
  const t = $('toast');
  t.innerHTML = (icono != null ? `<span class="ico" style="--i:${icono}"></span>` : '') + `<span>${esc(texto)}</span>`;
  t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600);
}
let lugarActual = '';
function lugar(t) {
  if (t === lugarActual) return; lugarActual = t;
  $('lugar').textContent = t; $('lugar').hidden = !t;
}

// ---------- Tarjetas de capítulo y fundidos ----------
async function tarjeta(titulo, sub, ms = 2600, quedarseNegro = false) {
  const el = $('tarjeta');
  capa = 'tarjeta';
  $('tTitulo').textContent = titulo; $('tSub').textContent = sub || '';
  el.hidden = false; el.classList.remove('ver'); void el.offsetWidth; el.classList.add('ver');
  await dormir(ms);
  if (!quedarseNegro) { el.classList.remove('ver'); await dormir(700); el.hidden = true; }
  capa = null;
}
function negro(visible, ms = 600) {
  const el = $('negro');
  el.style.transitionDuration = ms + 'ms';
  if (visible) { el.hidden = false; void el.offsetWidth; el.classList.add('ver'); }
  else { el.classList.remove('ver'); setTimeout(() => { if (!el.classList.contains('ver')) el.hidden = true; }, ms); }
  return dormir(ms);
}
function destello(color = '#fff', ms = 500) {
  const el = $('destello'); el.style.background = color;
  el.hidden = false; el.classList.remove('ver'); void el.offsetWidth; el.classList.add('ver');
  setTimeout(() => { el.hidden = true; }, ms);
}

// ---------- Documentos ----------
async function leer(clave) {
  const paginas = PM.DOCUMENTOS[clave] || [];
  const el = $('documento'); const prevCapa = capa;
  capa = 'doc'; el.hidden = false;
  for (let i = 0; i < paginas.length; i++) {
    $('docTexto').textContent = paginas[i];
    $('docPie').textContent = paginas.length > 1 ? `${i + 1} / ${paginas.length}` : '';
    $('docBtn').textContent = i < paginas.length - 1 ? 'Siguiente página' : 'Cerrar';
    await esperarSiguiente();
    PM.audio.menu();
  }
  el.hidden = true; capa = prevCapa;
}
$('docBtn').addEventListener('click', e => { e.stopPropagation(); avanzar(); });

// ---------- Inventario ----------
let menuResolver = null, menuSel = null;
function pintarMenu() {
  const items = PM.estado.items;
  $('mLista').innerHTML = items.length ? items.map(k => {
    const o = PM.OBJETOS[k];
    return `<button type="button" class="obj${k === menuSel ? ' sel' : ''}${PM.puesto && PM.puesto(k) ? ' puesto' : ''}" data-k="${esc(k)}" aria-label="${esc(o.n)}"><span class="ico" style="--i:${o.i}"></span></button>`;
  }).join('') : '<p class="vacio">No llevas nada.</p>';
  const o = menuSel && PM.OBJETOS[menuSel];
  $('mNombre').textContent = o ? o.n : 'Cosas';
  $('mDesc').textContent = o ? o.d + (o.equipo ? `\n\n${PM.statsTxt(menuSel)}${PM.puesto(menuSel) ? (o.art === 'la' ? '  ·  La traes puesta.' : '  ·  Lo traes puesto.') : ''}` : '') : 'Elige un objeto para verlo de cerca.';
  $('mLeer').hidden = !(o && o.leer);
  $('mUsar').hidden = !(o && o.usar);
  if (o && o.usar) $('mUsar').textContent = o.usarTxt ? o.usarTxt() : 'Usar';
  $('mObjetivo').textContent = (PM.objetivo ? PM.objetivo() : '') + (PM.vida ? `  ·  Vida ${PM.vida()}/${PM.PV_MAX}` : '') + (PM.stats ? (s => (s.atq ? `  ·  Ataque +${s.atq}` : '') + (s.def ? `  ·  Defensa +${s.def}` : '') + (s.regen ? `  ·  Recupera +${s.regen}/turno` : ''))(PM.stats()) : '');
  const ps = (PM.estado.pistas || []).map(k => PM.PISTAS[k]).filter(Boolean);
  $('mPistasT').textContent = ps.length ? 'Diario de Mateo' : '';
  $('mPistas').innerHTML = ps.map(t => `<li>${esc(t)}</li>`).join('');
}
function abrirMenu() {
  if (capa) return Promise.resolve();
  capa = 'menu'; PM.audio.menu();
  menuSel = PM.estado.items[0] || null; pintarMenu();
  $('menu').hidden = false;
  $('mCerrar').focus({ preventScroll: true });
  return new Promise(r => { menuResolver = r; });
}
function cerrarMenu() {
  $('menu').hidden = true; capa = null; PM.audio.menu();
  const r = menuResolver; menuResolver = null; r && r();
}
$('mLista').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  menuSel = b.dataset.k; PM.audio.menu(); pintarMenu();
});
$('mLeer').addEventListener('click', async () => {
  const o = PM.OBJETOS[menuSel]; if (!o || !o.leer) return;
  $('menu').hidden = true; await leer(o.leer); capa = 'menu'; $('menu').hidden = false;
  if (o.leer === 'foto') PM.estado.flags.pista_foto = true;
});
$('mCerrar').addEventListener('click', cerrarMenu);
$('mUsar').addEventListener('click', () => {
  const o = PM.OBJETOS[menuSel]; if (!o || !o.usar) return;
  toast(o.usar());
  if (!PM.estado.items.includes(menuSel)) menuSel = PM.estado.items[0] || null;
  pintarMenu();
});
// volver a la pantalla de título desde el menú de cosas
$('mTitulo').addEventListener('click', async ev => {
  ev.stopPropagation();
  cerrarMenu();
  const r = await elegir('¿Volver a la pantalla de título?', ['Guardar y volver al título', 'Volver sin guardar', 'Seguir jugando'], null);
  if (r === 2) return;
  if (r === 0) PM.guardar();
  PM.musica(null, 0, true);
  PM.mostrarTitulo();
});

// ---------- Pantalla de título ----------
function titulo(hayPartida) {
  capa = 'titulo';
  const el = $('titulo'); el.hidden = false;
  $('btnContinuar').hidden = !hayPartida;
  (hayPartida ? $('btnContinuar') : $('btnNueva')).focus({ preventScroll: true });
  return new Promise(r => {
    const fin = v => { el.hidden = true; capa = null; r(v); };
    $('btnNueva').onclick = () => fin('nueva');
    $('btnContinuar').onclick = () => fin('continuar');
    // menú de escenas
    const lista = $('listaEscenas'), panel = $('escenas');
    lista.innerHTML = '';
    (PM.ESCENAS || []).forEach((e, i) => {
      const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = `${i + 1}. ${e.titulo}`;
      b.onclick = () => { panel.hidden = true; fin('escena:' + i); };
      lista.appendChild(b);
    });
    panel.hidden = true;
    $('btnEscenas').onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) lista.firstChild?.focus(); };
    $('btnEscenasCerrar').onclick = () => { panel.hidden = true; $('btnEscenas').focus(); };
  });
}

// ---------- Candado de números: devuelve la combinación (texto) o null si lo deja ----------
let candadoK = null;
function candado(titulo, n, inicial = '') {
  const el = $('candado'), cont = $('kRuedas');
  $('kTitulo').textContent = titulo;
  const dig = Array.from({ length: n }, (_, i) => +(inicial[i] || 0));
  let sel = 0;
  cont.innerHTML = '';
  const ruedas = dig.map((_, i) => {
    const r = document.createElement('div'); r.className = 'rueda';
    const up = document.createElement('button'); up.type = 'button'; up.textContent = '▲';
    const sp = document.createElement('span');
    const dn = document.createElement('button'); dn.type = 'button'; dn.textContent = '▼';
    up.onclick = ev => { ev.stopPropagation(); sel = i; girar(1); };
    dn.onclick = ev => { ev.stopPropagation(); sel = i; girar(-1); };
    r.append(up, sp, dn); cont.appendChild(r); return { r, sp };
  });
  const pintar = () => ruedas.forEach((o, i) => { o.sp.textContent = dig[i]; o.r.classList.toggle('sel', i === sel); });
  const girar = d => { dig[sel] = (dig[sel] + d + 10) % 10; PM.audio.menu(); pintar(); };
  pintar();
  el.hidden = false; capa = 'candado';
  return new Promise(res => {
    const fin = v => { el.hidden = true; capa = null; candadoK = null; PM.input && (PM.input.ultimoUI = performance.now()); res(v); };
    $('kOk').onclick = ev => { ev.stopPropagation(); fin(dig.join('')); };
    $('kSalir').onclick = ev => { ev.stopPropagation(); fin(null); };
    candadoK = e => {
      if (/ArrowLeft|KeyA/.test(e.code)) { sel = (sel + n - 1) % n; pintar(); }
      else if (/ArrowRight|KeyD/.test(e.code)) { sel = (sel + 1) % n; pintar(); }
      else if (/ArrowUp|KeyW/.test(e.code)) girar(1);
      else if (/ArrowDown|KeyS/.test(e.code)) girar(-1);
      else if (/^Digit\d$/.test(e.code)) { dig[sel] = +e.code.slice(5); sel = Math.min(n - 1, sel + 1); PM.audio.menu(); pintar(); }
      else if (ACCION.includes(e.code)) fin(dig.join(''));
      else if (['Escape', 'KeyX'].includes(e.code)) fin(null);
      else return;
      e.preventDefault();
    };
  });
}

// ---------- Combate ----------
const combate = {
  mostrar(on) { $('combateUI').hidden = !on; capa = on ? 'combate' : null; if (!on) $('cEnemigo').hidden = true; },
  // barra de vida del enemigo (solo en los combates que se pueden ganar)
  enemigo(nombre, pv, max) {
    $('cEnemigo').hidden = false; $('eNombre').textContent = nombre;
    $('eBarra').style.width = Math.max(0, pv / max * 100) + '%';
  },
  // varios enemigos: una fila por cada uno (los muertos se tachan)
  enemigos(lista) {
    const el = $('cEnemigo'); el.hidden = false;
    if (lista.length === 1) { el.classList.remove('varios'); el.innerHTML = `<div id="eNombre">${esc(lista[0].n)}</div><div id="eBarraFondo"><div id="eBarra" style="width:${Math.max(0, lista[0].pv / lista[0].max * 100)}%"></div></div>`; return; }
    el.classList.add('varios');
    el.innerHTML = lista.map(m => `<div class="eFila${m.vivo ? '' : ' muerto'}"><span>${esc(m.n)}</span><div class="eBF"><div class="eB" style="width:${Math.max(0, m.pv / m.max * 100)}%"></div></div></div>`).join('');
  },
  estado(nombre, pv, max) {
    $('cNombre').textContent = nombre;
    $('cPV').textContent = `PV ${pv} / ${max}`;
    $('cBarra').style.width = Math.max(0, pv / max * 100) + '%';
    $('cBarra').classList.toggle('bajo', pv / max < 0.35);
  },
  async mensaje(t, esperar = true) {
    $('cComandos').hidden = true;
    $('cMsg').hidden = false;
    await escribir($('cMsg'), t);
    if (esperar) { $('cSigue').hidden = false; await esperarSiguiente(); $('cSigue').hidden = true; }
  },
  elegir(cmds) {
    const cont = $('cComandos'); cont.innerHTML = '';
    $('cMsg').hidden = true;
    const botones = cmds.map((t, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.addEventListener('click', ev => { ev.stopPropagation(); if (opcionesActivas) { opcionesActivas.i = i; avanzar(); } });
      cont.appendChild(b); return b;
    });
    cont.hidden = false;
    return new Promise(res => { opcionesActivas = { botones, i: 0, resolver: v => { cont.hidden = true; res(v); } }; marcarOpcion(); });
  },
};
$('combateUI').addEventListener('click', () => avanzar());
// forcejeo: presionar muchas veces en poco tiempo (Kevin te tiene bajo el agua)
let forcejeoK = null;
$('forcejeo').addEventListener('pointerdown', e => { e.preventDefault(); if (forcejeoK) forcejeoK(); });
combate.aire = (n, max) => {
  if (n == null) { $('cAire').hidden = true; return; }
  $('cAire').hidden = false; $('cAireB').style.width = Math.max(0, n / max * 100) + '%';
};
combate.forcejeo = (meta, ms) => new Promise(res => {
  const el = $('forcejeo'), antes = capa; let n = 0;
  el.hidden = false; capa = 'forcejeo'; $('fBarra').style.width = '0%';
  const fin = ok => { forcejeoK = null; el.hidden = true; capa = antes; clearTimeout(t); res(ok); };
  forcejeoK = () => { n++; PM.audio.golpe(); $('fBarra').style.width = Math.min(100, n / meta * 100) + '%'; if (n >= meta) fin(true); };
  const t = setTimeout(() => fin(false), ms);
});

PM.ui = { decir, elegir, candado, toast, lugar, tarjeta, negro, destello, leer, abrirMenu, titulo, combate, avanzar, cortar,
  ocupado: () => !!capa, capa: () => capa, dormir };
}
