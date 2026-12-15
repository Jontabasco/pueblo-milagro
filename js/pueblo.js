// El pueblo armado con las piezas generadas por el usuario (assets/pueblo/*.png):
// plaza de día y de noche, carretera, entrada y la gente de la plaza.
{
const PM = window.PM;
const { tex, img } = PM.arte;

PM.PIEZAS_PUEBLO = ['banca', 'farol', 'jardinera', 'poste', 'agave', 'nopal', 'laurel', 'carrito', 'bote', 'cubeta', 'bici',
  'cono', 'letrero', 'km', 'mesa', 'bugambilia', 'iglesia', 'clinica', 'kiosco', 'tienda', 'casa_azul', 'casa_ocre',
  'casa_rosa', 'casa_adobe', 'arco', 'capillita', 'parada', 'carpa', 'camion', 'tienda2'];
PM.GENTE = ['rojo_corre1', 'rojo_corre2', 'rojo_patea', 'rojo_frente', 'rojo_espalda', 'rojo_festeja',
  'verde_corre1', 'verde_corre2', 'verde_patea', 'verde_frente', 'verde_espalda', 'verde_festeja',
  'nina_corre1', 'nina_corre2', 'nina_frente1', 'nina_frente2', 'nina_espalda1', 'nina_espalda2',
  'gallina_camina1', 'gallina_camina2', 'gallina_aletea', 'gallina_picotea', 'gallina_frente', 'gallina_espalda',
  'senora_barre1', 'senora_barre2', 'senora_quieta1', 'senora_quieta2', 'perro_parado', 'perro_dormido',
  'senor_lee1', 'senor_lee2', 'palomas1', 'palomas2', 'pelota1',
  // gente del domingo (tianguis, misa) y de la fiesta del 2000; _sentado = de espaldas
  'abuela_bolsa', 'abuela_bolsa_sentado', 'joven_gorra', 'joven_gorra_sentado', 'senora_canasta', 'senora_canasta_sentado', 'viejo_baston', 'viejo_baston_sentado'];
PM.SUELOS_PUEBLO = ['empedrado', 'losa_plaza', 'asfalto', 'banqueta', 'tierra', 'pasto_seco'];

const pz = (scene, k, x, y, depth = y, ox = 0.5, oy = 1) => img(scene, 'pb_' + k, x, y, depth, ox, oy);

// Pinta un suelo grande con las texturas repetibles. fn recibe (c, pat, r)
function suelo(scene, key, w, h, semilla, fn) {
  if (!scene.textures.exists(key)) {
    const tx = scene.textures.createCanvas(key, w, h), c = tx.context, r = PM.rnd(semilla);
    const pats = {};
    const pat = k => pats[k] || (pats[k] = c.createPattern(scene.textures.get('pb_suelo_' + k).getSourceImage(), 'repeat'));
    c.imageSmoothingEnabled = false;
    fn(c, pat, r);
    tx.refresh();
  }
  img(scene, key, 0, 0, -1000, 0, 0);
}
// Rectángulo con orillas un poco irregulares
function parche(c, pat, r, k, x, y, w, h, irreg = 0) {
  c.fillStyle = pat(k); c.fillRect(x, y, w, h);
  if (!irreg) return;
  for (let i = 0; i < (w + h) / 3; i++) {
    const lado = r() * 4 | 0, t = r();
    const px = lado < 2 ? x + t * w : (lado === 2 ? x : x + w), py = lado < 2 ? (lado ? y + h : y) : y + t * h;
    c.beginPath(); c.arc(px, py, 3 + r() * irreg, 0, 6.28); c.fill();
  }
}
function manchas(c, pat, r, k, n, zona, rad = 26) {
  c.fillStyle = pat(k);
  for (let i = 0; i < n; i++) {
    const [x0, y0, w, h] = zona, x = x0 + r() * w, y = y0 + r() * h;
    c.beginPath(); for (let j = 0; j < 4; j++) { const a = r() * 6.28, d = r() * rad * 0.5; c.moveTo(x + Math.cos(a) * d + rad, y + Math.sin(a) * d); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rad * (0.4 + r() * 0.6), 0, 6.28); }
    c.fill();
  }
}
function bordeOscuro(c, x, y, w, h) {
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, y, w, 2); c.fillRect(x, y, 2, h);
  c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x, y + h - 2, w, 2); c.fillRect(x + w - 2, y, 2, h);
}

// ---------- Plaza (1280 × 720) ----------
PM.PLAZA = {
  arboles: [[196, 224], [452, 222], [985, 224], [118, 712], [330, 708], [940, 708], [1190, 714], [1232, 420]],
  faroles: [[262, 318], [1000, 318], [262, 606], [1000, 606]],
  bancas: [[300, 440], [470, 606], [810, 606], [1150, 470]],
  jardineras: [[370, 372], [370, 562], [910, 372], [910, 562]],
  bugambilias: [[384, 232], [520, 236], [760, 236], [1012, 236]],
};
function dibujarPlaza(scene, noche) {
  suelo(scene, 'pz2_suelo', 1280, 720, 7, (c, pat, r) => {
    c.fillStyle = pat('pasto_seco'); c.fillRect(0, 0, 1280, 720);
    manchas(c, pat, r, 'tierra', 8, [0, 300, 1280, 420], 16);
    // patios de tierra del Barrio Viejo
    parche(c, pat, r, 'tierra', 0, 226, 168, 420, 6);
    // calles empedradas
    parche(c, pat, r, 'empedrado', 0, 226, 1280, 74, 3);
    parche(c, pat, r, 'empedrado', 166, 226, 82, 494, 3);
    parche(c, pat, r, 'empedrado', 1010, 226, 72, 456, 3);
    parche(c, pat, r, 'empedrado', 166, 612, 916, 70, 3);
    parche(c, pat, r, 'empedrado', 520, 612, 240, 108, 2);
    // banqueta y plaza
    parche(c, pat, r, 'banqueta', 242, 292, 776, 326);
    bordeOscuro(c, 242, 292, 776, 326);
    parche(c, pat, r, 'losa_plaza', 254, 304, 752, 302);
    // banqueta frente a la clínica y la tienda
    parche(c, pat, r, 'banqueta', 780, 214, 520, 14);
    // sombras de las fachadas sobre la calle
    c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(0, 226, 1280, 6);
  });
  // Monte detrás del pueblo
  arbolesAtras(scene, PM.rnd(5), 0, 1280, 20, 150);
  // Edificios del lado norte, de frente a la plaza
  pz(scene, 'casa_ocre', 85, 228);
  pz(scene, 'casa_adobe', 300, 226);
  pz(scene, 'iglesia', 640, 236);
  pz(scene, 'tienda', 860, 228);
  pz(scene, 'clinica', 1150, 232);
  // Barrio Viejo: la casa azul (la de Mateo) en medio
  pz(scene, 'casa_azul', 85, 400);
  pz(scene, 'casa_rosa', 85, 572);
  // Plaza
  pz(scene, 'kiosco', 640, 472);
  for (const [x, y] of PM.PLAZA.jardineras) pz(scene, 'jardinera', x, y);
  for (const [x, y] of PM.PLAZA.faroles) pz(scene, 'farol', x, y);
  for (const [x, y] of PM.PLAZA.bancas) if (!(x === 300 && !noche)) pz(scene, 'banca', x, y);
  for (const [x, y] of PM.PLAZA.arboles) pz(scene, 'laurel', x, y);
  for (const [x, y] of PM.PLAZA.bugambilias) pz(scene, 'bugambilia', x, y);
  pz(scene, 'poste', 1256, 610); pz(scene, 'poste', 160, 690);
  pz(scene, 'bote', 1100, 318); pz(scene, 'bici', 1206, 332); pz(scene, 'nopal', 1236, 690); pz(scene, 'agave', 40, 694);
  pz(scene, 'agave', 470, 712); pz(scene, 'nopal', 1070, 708);
  if (!noche) { pz(scene, 'carrito', 850, 664); pz(scene, 'cubeta', 540, 270); }
}
const plazaSolidos = (f) => {
  const s = [
    [18, 150, 134, 72], [240, 150, 122, 70], [548, 66, 184, 152], [790, 118, 140, 96], [1040, 96, 224, 128],
    [20, 316, 130, 78], [28, 474, 114, 92],
    [576, 404, 128, 62],
  ];
  for (const [x, y] of PM.PLAZA.jardineras) s.push([x - 50, y - 34, 100, 28]);
  for (const [x, y] of PM.PLAZA.arboles) s.push([x - 9, y - 8, 18, 10]);
  for (const [x, y] of PM.PLAZA.faroles) s.push([x - 4, y - 6, 8, 6]);
  for (const [x, y] of PM.PLAZA.bancas) s.push([x - 24, y - 16, 48, 12]);
  for (const [x, y] of PM.PLAZA.bugambilias) s.push([x - 14, y - 10, 28, 10]);
  s.push([826, 652, 50, 12, () => !f('noche')]);
  s.push([1092, 310, 16, 8], [1184, 322, 44, 10], [1250, 602, 12, 8]);
  // límite sur fuera de la calle
  s.push([0, 706, 520, 14], [760, 706, 520, 14]);
  return s;
};
const lucesPlaza = () => [...PM.PLAZA.faroles.map(([x, y]) => [x, y - 64, 110]), [640, 200, 60]];

// ---------- La gente de la plaza ----------
// Figurantes: sprites sueltos con su propio comportamiento. El motor los trata como personajes:
// se les puede hablar, se ordenan por profundidad y se pausan mientras platican.
class Figurante {
  constructor(scene, o) {
    this.scene = scene; this.id = o.id; this.def = { hablar: o.hablar, voltea: true };
    this.sombra = scene.add.ellipse(o.x, o.y - 1, o.sombra || 14, 5, 0x000000, 0.28);
    this.sprite = scene.add.image(o.x, o.y, 'pb_g_' + o.cuadro).setOrigin(0.5, 1);
    this.paso = 0; this.pausa = false; this.encima = o.encima || 0;
    if (o.solido) { this.zona = scene.add.zone(o.x, o.y - 4, o.solido, 10); scene.physics.add.existing(this.zona, true); scene.solidos.add(this.zona); }
    scene.actores.push(this); if (o.hablar) scene.npcs[o.id] = this;
  }
  get x() { return this.sprite.x; } get y() { return this.sprite.y; }
  cuadro(k, flip = this.sprite.flipX) { this.sprite.setTexture('pb_g_' + k).setFlipX(flip); }
  mirarHacia(x) { if (this.alMirar) this.alMirar(x); }
  setDir() {} pose() {}
  actualizar(t, dt) {
    if (this.muerto) return;
    if (!this.pausa && this.vida) this.vida(t, dt || 16);
    this.sombra.setPosition(this.x, this.y - 1).setDepth(this.y - 1).setVisible(this.sprite.visible && this.sprite.alpha > 0.5);
    this.sprite.setDepth(this.y + this.encima);
  }
  quitar() { this.sprite.destroy(); this.sombra.destroy(); this.zona?.destroy(); this.muerto = true; }
}
PM.Figurante = Figurante;
const L = (q, t) => { const [h, c] = q.split(':'); return { q: h, c: c || 'neutral', t }; };

function gentePlaza(s) {
  if (PM.flag('noche')) return;
  const f = PM.flag, set = k => { PM.estado.flags[k] = true; };
  const cerca = (o, d) => s.jug && Math.hypot(s.jug.x - o.x, s.jug.y - o.y) < d;

  // 1. Dos niños pasándose la pelota junto al kiosco
  const yP = 452, xa = 790, xb = 932;
  const pelota = s.add.image(xa + 10, yP, 'pb_g_pelota1').setOrigin(0.5, 1);
  const ninos = [];
  const hablarNinos = async (c) => {
    ninos.forEach(n => { n.pausa = true; n.cuadro(n.pre + '_frente', false); });
    if (!f('hablo_ninos')) {
      await c.decir(
        L('nino_rojo', '¿Usted es el de la casa azul? Mi abuela dice que ahí espantan.'),
        L('nino_verde', '¡No le digas eso, menso!'),
        L('nino_rojo', 'Pues es lo que dice...'),
        L('nino_verde', 'Ya nos vamos a meter. En la noche no salimos.'),
        L('nino_verde', 'El señor de la cofradía dice que el monte está despierto.'),
      );
      set('hablo_ninos');
    } else await c.decir(L('nino_rojo', '¿Juega? ...No, mejor no. Ya casi oscurece.'));
    ninos.forEach(n => { n.pausa = false; });
  };
  for (const [pre, x, flip] of [['verde', xa, true], ['rojo', xb, false]]) {
    const n = new Figurante(s, { id: 'nino_' + pre, x, y: yP, cuadro: pre + '_frente', solido: 14, hablar: hablarNinos });
    n.pre = pre; n.flip = flip; n.sprite.setFlipX(flip); ninos.push(n);
  }
  // la pelota va y viene; quien la recibe corre dos pasos y patea
  let lado = 0, tEst = 0, estado = 'patea';
  ninos[0].vida = (t, dt) => {
    tEst += dt;
    const [a, b] = lado ? [ninos[1], ninos[0]] : [ninos[0], ninos[1]];
    if (estado === 'patea') {
      a.cuadro(a.pre + '_patea', a.flip); pelota.setVisible(false);
      b.cuadro(b.pre + '_frente', b.flip);
      if (tEst > 260) { estado = 'rueda'; tEst = 0; a.cuadro(a.pre + '_frente', a.flip); pelota.setVisible(true); }
    } else if (estado === 'rueda') {
      const p = Math.min(1, tEst / 900), x0 = a.x + (a.flip ? 12 : -12), x1 = b.x + (b.flip ? 12 : -12);
      pelota.setPosition(x0 + (x1 - x0) * p, yP - Math.abs(Math.sin(p * Math.PI * 2)) * 6).setDepth(yP + 1);
      b.cuadro(b.pre + (p > 0.55 ? (Math.floor(tEst / 140) % 2 ? '_corre1' : '_corre2') : '_frente'), b.flip);
      if (p >= 1) { estado = Math.random() < 0.2 ? 'festeja' : 'patea'; tEst = 0; lado ^= 1; }
    } else if (estado === 'festeja') {
      b.cuadro(b.pre + '_festeja', b.flip); a.cuadro(a.pre + '_frente', a.flip);
      if (tEst > 900) { estado = 'patea'; tEst = 0; }
    }
  };
  ninos[0].vidaPropia = ninos[0].vida;
  ninos[1].vida = () => {};
  const pausaNinos = () => ninos.some(n => n.pausa);
  ninos[0].vida = (t, dt) => { if (!pausaNinos()) ninos[0].vidaPropia(t, dt); };

  // 2. La niña persigue a la gallina alrededor de una jardinera
  const [jx, jy] = PM.PLAZA.jardineras[1], cx = jx, cy = jy - 18, rx = 96, ry = 52;
  const gallina = new Figurante(s, { id: 'gallina', x: cx + rx, y: cy, cuadro: 'gallina_camina1', sombra: 10 });
  const nina = new Figurante(s, { id: 'nina', x: cx, y: cy + ry, cuadro: 'nina_corre1', hablar: async c => {
    nina.pausa = gallina.pausa = true;
    nina.cuadro('nina_frente1', false); gallina.cuadro('gallina_picotea');
    if (!f('hablo_nina')) {
      await c.decir(
        L('nina', '¡Pinta! ¡Vente para acá! ...Siempre se me escapa.'),
        L('nina', 'Mi mamá dice que las gallinas sienten cuando va a temblar.'),
        L('nina', 'Anoche no se callaron. Ni una. Toda la noche mirando para el monte.'),
      );
      set('hablo_nina');
    } else await c.decir(L('nina', '¡Ayúdeme a agarrarla! ...Bueno, no. Ella sola se cansa.'));
    nina.pausa = gallina.pausa = false;
  } });
  let ang = 0;
  const elegirCuadro = (pre, dx, dy, t, run) => {
    const k = Math.floor(t / 150) % 2 ? 1 : 2;
    if (Math.abs(dx) >= Math.abs(dy) * 0.8) return [run + k, dx > 0];
    return [dy > 0 ? pre + '_frente' + (pre === 'nina' ? k : '') : pre + '_espalda' + (pre === 'nina' ? k : ''), false];
  };
  gallina.vida = (t, dt) => {
    // si Mateo se acerca, la niña se detiene a verlo (y la gallina aprovecha para picotear)
    if (nina.pausa || cerca(nina, 50)) {
      nina.cuadro('nina_frente' + (Math.floor(t / 600) % 2 + 1), false); gallina.cuadro('gallina_picotea');
      return;
    }
    const v = 0.0011 * (1 + 0.35 * Math.sin(t / 900));
    const ox = gallina.x, oy = gallina.y;
    ang += v * dt;
    gallina.sprite.setPosition(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry);
    const [k, fl] = elegirCuadro('gallina', gallina.x - ox, gallina.y - oy, t, 'gallina_camina');
    gallina.cuadro(Math.sin(t / 700) > 0.93 ? 'gallina_aletea' : k, fl);
    const a2 = ang - 0.85, nx = cx + Math.cos(a2) * (rx + 6), ny = cy + Math.sin(a2) * (ry + 6);
    const [k2, fl2] = elegirCuadro('nina', nx - nina.x, ny - nina.y, t, 'nina_corre');
    nina.sprite.setPosition(nx, ny); nina.cuadro(k2, fl2);
  };
  nina.vida = () => {};

  // 3. Señora barriendo frente a la iglesia
  const senora = new Figurante(s, { id: 'senora', x: 470, y: 270, cuadro: 'senora_barre1', solido: 14, hablar: async c => {
    senora.pausa = true; senora.cuadro('senora_quieta1', s.jug.x > senora.x);
    if (!f('hablo_senora')) {
      await c.decir(
        L('senora', 'Buenas tardes. Disculpe el polvo.'),
        L('senora', 'Barro aquí todos los días, aunque ya casi nadie viene. Para la fiesta de San Miguel todo tiene que estar limpio.'),
        L('mateo', '¿Cuándo es la fiesta?'),
        L('senora', 'A fin de mes. Dicen que este año va a ser grande. Como la del dos mil.'),
        L('senora', '...Usted era muy chiquito. No se ha de acordar.'),
      );
      set('hablo_senora');
    } else await c.decir(L('senora', 'Ándele, joven. Que la Virgen lo acompañe.'));
    senora.pausa = false;
  } });
  const sx0 = senora.x;
  senora.vida = t => {
    const fase = t / 4200, x = sx0 + Math.sin(fase * Math.PI * 2) * 26, dir = Math.cos(fase * Math.PI * 2) > 0;
    senora.sprite.x = x; senora.zona?.setPosition(x, senora.y - 4); senora.zona?.body.updateFromGameObject();
    senora.cuadro(Math.floor(t / 380) % 2 ? 'senora_barre1' : 'senora_barre2', dir);
  };

  // 4. Señor leyendo el periódico en una banca
  const [bx, by] = PM.PLAZA.bancas[0];
  pz(s, 'banca', bx, by);
  // sentado en la banca: se dibuja encima de ella
  const senor = new Figurante(s, { id: 'senor', x: bx, y: by - 3, cuadro: 'senor_lee1', sombra: 0, encima: 6, hablar: async c => {
    senor.pausa = true;
    if (!f('hablo_senor')) {
      await c.decir(
        L('senor', '"Tercera semana sin casos nuevos en la región", dice aquí. Y luego cierran la carretera. ¿Quién los entiende?'),
        L('senor', 'Usted es el muchacho de los Álvarez, ¿verdad? Tiene la cara de su papá.'),
        L('mateo', '¿Conoció a mi papá?'),
        L('senor', 'Todos lo conocimos. Buen hombre. Se fue pal otro lado, dicen.'),
        L('senor', '...Eso dicen.'),
      );
      set('hablo_senor');
    } else await c.decir(L('senor', 'Aquí no pasa nada, joven. Nunca pasa nada.'));
    senor.pausa = false;
  } });
  senor.vida = t => senor.cuadro(Math.floor(t / 2600) % 2 ? 'senor_lee2' : 'senor_lee1', false);
  senor.def.voltea = false;

  // 5. Perro echado junto a la tienda: si te acercas, se levanta
  const perro = new Figurante(s, { id: 'perro', x: 946, y: 286, cuadro: 'perro_dormido', solido: 20, hablar: async c => {
    perro.cuadro('perro_parado', s.jug.x > perro.x);
    await c.decir('Un perro flaco. Te mira fijo y gruñe muy bajito.', 'No es a ti. Está mirando hacia el monte.');
  } });
  perro.vida = () => perro.cuadro(cerca(perro, 56) ? 'perro_parado' : 'perro_dormido', s.jug ? s.jug.x > perro.x : false);

  // 6. Palomas: salen volando si te acercas
  for (const [px, py] of [[548, 560], [760, 292]]) {
    const pal = new Figurante(s, { id: 'palomas', x: px, y: py, cuadro: 'palomas1', sombra: 0 });
    let volando = false;
    pal.vida = t => {
      if (volando) return;
      pal.cuadro(Math.floor(t / 520) % 2 ? 'palomas1' : 'palomas2', false);
      if (cerca(pal, 48)) {
        volando = true; PM.audio.paso && PM.audio.paso();
        s.tweens.add({ targets: pal.sprite, y: py - 110, x: px + (Math.random() < 0.5 ? -60 : 60), alpha: 0, scaleY: 0.7, duration: 900, ease: 'Quad.easeOut',
          onComplete: () => s.time.delayedCall(9000, () => {
            if (pal.muerto) return;
            pal.sprite.setPosition(px, py).setScale(1);
            s.tweens.add({ targets: pal.sprite, alpha: 1, duration: 800, onComplete: () => { volando = false; } });
          }) });
      }
    };
  }
}

// Fila de árboles detrás de los edificios: quedan por detrás (su base está más arriba)
function arbolesAtras(s, r, x0, x1, y0, y1, hueco = () => false) {
  const tipos = ['pino_alto', 'pino_medio', 'roble', 'pino_medio', 'pino_chico'];
  for (let x = x0 - 20; x < x1 + 20; x += 34 + r() * 26) {
    if (hueco(x)) continue;
    const y = y0 + r() * (y1 - y0);
    img(s, 'bq_' + tipos[r() * tipos.length | 0], x, y, y - 200);
  }
}

// ---------- Carretera (1280 × 720) ----------
const enBosque = (s, r, libre, densidad = 0.3) => {
  const arboles = ['pino_alto', 'pino_alto', 'pino_medio', 'pino_medio', 'pino_chico', 'roble'];
  for (let y = 0; y < 790; y += 44) for (let x = -20; x < 1320; x += 46) {
    const jx = x + (r() - 0.5) * 30, jy = y + (r() - 0.5) * 24;
    if (r() < densidad || libre(jx, jy)) continue;
    img(s, 'bq_' + arboles[r() * arboles.length | 0], jx, jy, jy);
  }
};
function dibujarCarretera(scene) {
  const r = PM.rnd(23);
  suelo(scene, 'ca2_suelo', 1280, 720, 23, (c, pat, r) => {
    c.fillStyle = pat('pasto_seco'); c.fillRect(0, 0, 1280, 720);
    manchas(c, pat, r, 'tierra', 10, [0, 0, 1280, 720], 16);
    parche(c, pat, r, 'tierra', 500, 0, 280, 720, 7);
    parche(c, pat, r, 'asfalto', 560, 0, 160, 720);
    c.fillStyle = '#d9d6cc'; c.fillRect(564, 0, 3, 720); c.fillRect(713, 0, 3, 720);
    c.fillStyle = '#d6b23e'; for (let y = 6; y < 720; y += 44) c.fillRect(638, y, 4, 24);
    // banqueta del paradero y de la tiendita
    parche(c, pat, r, 'banqueta', 200, 596, 336, 92);
    bordeOscuro(c, 200, 596, 336, 92);
    // marcas de llantas y baches
    c.fillStyle = 'rgba(20,20,24,0.25)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(580 + r() * 120, r() * 720, 6 + r() * 10, 3 + r() * 4, 0, 0, 6.28); c.fill(); }
  });
  pz(scene, 'parada', 458, 652);
  pz(scene, 'tienda2', 286, 644);
  pz(scene, 'carpa', 812, 384);
  pz(scene, 'letrero', 500, 362);
  pz(scene, 'km', 752, 566);
  [[530, 120], [530, 470], [750, 250]].forEach(([x, y]) => pz(scene, 'poste', x, y));
  [[880, 520], [384, 300], [900, 160], [400, 520]].forEach(([x, y]) => pz(scene, 'agave', x, y));
  [[920, 610], [366, 420]].forEach(([x, y]) => pz(scene, 'nopal', x, y));
  enBosque(scene, r, (x, y) => (x > 340 && x < 940) || (x > 180 && x < 560 && y > 520 && y < 720));
}

// ---------- Entrada del pueblo (1280 × 720) ----------
function dibujarEntrada(scene) {
  const r = PM.rnd(31);
  suelo(scene, 'en2_suelo', 1280, 720, 31, (c, pat, r) => {
    c.fillStyle = pat('pasto_seco'); c.fillRect(0, 0, 1280, 720);
    manchas(c, pat, r, 'tierra', 10, [0, 0, 1280, 720], 16);
    parche(c, pat, r, 'tierra', 520, 400, 240, 320, 7);
    parche(c, pat, r, 'asfalto', 576, 420, 128, 300);
    c.fillStyle = '#d6b23e'; for (let y = 440; y < 720; y += 44) c.fillRect(638, y, 4, 24);
    c.fillStyle = '#d9d6cc'; c.fillRect(579, 420, 3, 300); c.fillRect(698, 420, 3, 300);
    parche(c, pat, r, 'empedrado', 576, 0, 128, 424, 2);
    parche(c, pat, r, 'empedrado', 150, 168, 990, 46, 3);
    parche(c, pat, r, 'banqueta', 200, 160, 900, 10);
    // tierra pisada frente a la capillita
    c.fillStyle = pat('tierra'); c.beginPath(); c.ellipse(820, 490, 64, 26, 0, 0, 6.28); c.fill();
  });
  arbolesAtras(scene, PM.rnd(9), 0, 1280, 10, 96, x => x > 556 && x < 724);
  pz(scene, 'casa_adobe', 300, 170);
  pz(scene, 'casa_rosa', 470, 170);
  pz(scene, 'tienda2', 812, 170);
  pz(scene, 'casa_ocre', 990, 170);
  // cartel viejo pegado en la pared de la casa rosa
  tex(scene, 'cartel', 18, 22, g => { g.fillStyle(0xe8dcb8).fillRect(0, 0, 18, 22); g.fillStyle(0xb2402e).fillRect(2, 2, 14, 5); g.fillStyle(0x6b5c40).fillRect(3, 10, 12, 2).fillRect(3, 14, 9, 2); });
  img(scene, 'cartel', 512, 140, 171);
  // arco de bienvenida: se pasa por debajo
  pz(scene, 'arco', 640, 424);
  const t = scene.add.text(640, 424 - 204 + 34, 'PUEBLO MILAGRO', { fontFamily: '"Pixelify Sans", monospace', fontSize: '13px', color: '#5b3f28' }).setOrigin(0.5).setDepth(425);
  t.setResolution(2);
  pz(scene, 'capillita', 820, 482);
  [[540, 262], [740, 622]].forEach(([x, y]) => pz(scene, 'poste', x, y));
  [[420, 520], [890, 600], [460, 300], [880, 280]].forEach(([x, y]) => pz(scene, 'agave', x, y));
  [[430, 640], [900, 380]].forEach(([x, y]) => pz(scene, 'nopal', x, y));
  pz(scene, 'cono', 560, 690); pz(scene, 'bote', 726, 220);
  enBosque(scene, r, (x, y) => y < 236 || (x > 340 && x < 940), 0.4);
}

Object.assign(PM.arte, { dibujarPlaza, dibujarCarretera, dibujarEntrada, gentePlaza, plazaSolidos, lucesPlaza, pz, suelo, parche, manchas, bordeOscuro, arbolesAtras });
}
