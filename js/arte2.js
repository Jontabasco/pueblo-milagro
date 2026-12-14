// Arte del Capítulo 1 extendido: patio, casa de la tía, orilla del monte y adornos de la fiesta.
// Las piezas vienen de las 13 hojas que el usuario generó en Gemini (assets/cap1/, prefijo c1_ en el juego).
{
const PM = window.PM;
const { img } = PM.arte;
PM.PIEZAS_CAP1 = ['altar_mayor', 'altar_tia', 'arbol_seco2', 'arco_panteon', 'aro', 'atril', 'banca_iglesia', 'banda', 'bandera', 'barda_adobe', 'barda_block', 'carretilla', 'castillo', 'columpios', 'comal', 'confesionario', 'cripta', 'cruz_fierro', 'cuarto_herr', 'cuarto_herr_a', 'escritorio_maestra', 'exvotos', 'fosa', 'foto_grupo', 'gallinero', 'lavadero', 'librero', 'libro_cofradia', 'loteria', 'macetas', 'pasto_agave', 'pila', 'pizarron', 'puerta_sacristia', 'puerta_trasera', 'puesto_dvd', 'puesto_fruta', 'puesto_hierbas', 'pulpito', 'pupitre', 'pupitre_mateo', 'reja_escuela', 'reja_mina', 'reloj_escuela', 'san_miguel', 'sillas_pila', 'suelo_escuela_pared', 'suelo_escuela_piso', 'suelo_iglesia_pared', 'suelo_iglesia_piso', 'suelo_panteon_cemento', 'suelo_panteon_tierra', 'suelo_patio_cemento', 'suelo_patio_tierra', 'tablero', 'tendedero', 'tinaco', 'tumba_azul', 'tumba_nino', 'tumbas_1980', 'veladoras'];
const c1 = (scene, k, x, y, depth = y, ox = 0.5, oy = 1) => img(scene, 'c1_' + k, x, y, depth, ox, oy);

// Tira de papel picado morado y blanco entre dos puntos (se dibuja con código: los colores de la hoja se perdían al quitar el magenta)
function papelPicado(scene, x0, y0, x1, y1, depth = 3000, caida = 10) {
  const g = scene.add.graphics().setDepth(depth);
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 16));
  const pt = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * caida];
  g.lineStyle(1, 0x2a2018, 0.9).beginPath(); g.moveTo(x0, y0);
  for (let i = 1; i <= 20; i++) g.lineTo(...pt(i / 20));
  g.strokePath();
  for (let i = 0; i < n; i++) {
    const [x, y] = pt((i + 0.5) / n);
    const col = i % 2 ? 0xece4d6 : 0x8a3aa8;
    g.fillStyle(col, 0.95).fillRect(Math.round(x - 5), Math.round(y), 10, 9);
    g.fillStyle(0x000000, 0.35).fillRect(Math.round(x - 2), Math.round(y + 3), 2, 2).fillRect(Math.round(x + 1), Math.round(y + 5), 2, 2);
    g.fillStyle(col, 0.95).fillTriangle(x - 5, y + 9, x - 2, y + 9, x - 3.5, y + 11).fillTriangle(x + 2, y + 9, x + 5, y + 9, x + 3.5, y + 11);
  }
  scene.tweens.add({ targets: g, y: 1, duration: 1400 + Math.random() * 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return g;
}

// Patio trasero de la casa (640 × 360). La casa queda a la derecha: su puerta de atrás es la de la pared izquierda de la sala.
function dibujarPatio(scene) {
  if (!scene.textures.exists('patio_fondo')) {
    const tx = scene.textures.createCanvas('patio_fondo', 640, 360), c = tx.context;
    c.imageSmoothingEnabled = false;
    const src = k => scene.textures.get('c1_suelo_' + k).getSourceImage();
    c.fillStyle = c.createPattern(src('patio_tierra'), 'repeat'); c.fillRect(0, 0, 640, 360);
    c.fillStyle = c.createPattern(src('patio_cemento'), 'repeat'); c.fillRect(520, 60, 104, 300);
    c.fillStyle = 'rgba(30,20,12,0.35)'; c.fillRect(518, 60, 2, 300);
    // pared trasera de la casa (vista desde arriba) con su puerta
    c.fillStyle = '#3d2c20'; c.fillRect(624, 0, 16, 360); c.fillStyle = '#56402e'; c.fillRect(626, 0, 12, 360);
    c.fillStyle = '#1a120c'; c.fillRect(624, 236, 16, 56); c.fillStyle = '#6b4a2e'; c.fillRect(624, 232, 16, 4); c.fillRect(624, 292, 16, 4);
    // bardas a los lados y abajo
    c.fillStyle = '#5c5a56'; c.fillRect(0, 0, 14, 360); c.fillRect(0, 346, 624, 14);
    c.fillStyle = '#76736c'; c.fillRect(2, 0, 10, 360); c.fillRect(0, 348, 624, 10);
    tx.refresh();
  }
  img(scene, 'patio_fondo', 0, 0, -1000, 0, 0);
  for (let x = 0; x < 624; x += 96) c1(scene, 'barda_block', x + 48, 62, 62);
  c1(scene, 'gallinero', 74, 150);
  scene.herramientas = c1(scene, PM.flag('desarmador_ok') ? 'cuarto_herr_a' : 'cuarto_herr', 210, 108);
  c1(scene, 'tinaco', 560, 96);
  c1(scene, 'lavadero', 560, 186);
  c1(scene, 'tendedero', 330, 214);
  c1(scene, 'macetas', 470, 334);
  c1(scene, 'pasto_agave', 60, 334);
  c1(scene, 'macetas', 120, 92);
}

// Casa de la tía Chayo: limpia, oscura, con su altar
function dibujarCasaTia(scene) {
  PM.arte.cuarto(scene, 'tia_fondo', 'pared_crema', 'cemento', 'abajo');
  img(scene, 'tia_fondo', 0, 0, -1000, 0, 0);
  const cs = (k, x, y, d = y, ox = 0.5, oy = 1) => img(scene, 'cs_' + k, x, y, d, ox, oy);
  cs('calendario', 470, 44, -500); cs('reloj', 330, 30, -500); cs('ventana', 400, 60, -500);
  c1(scene, 'altar_tia', 110, 100);
  cs('tele', 230, 100);
  cs('alacena', 540, 100); cs('estufa', 600, 104);
  cs('tapete', 320, 224, -600, 0.5, 0.5);
  cs('silla_a', 306, 204); cs('silla_b', 334, 204);
  cs('mesa', 320, 228);
  cs('silla_c', 306, 242); cs('silla_d', 334, 242);
  cs('silla_pl', 110, 250);
  cs('petate', 320, 322, -600, 0.5, 0.5);
}

// Orilla del monte, de noche: donde termina el Barrio Viejo y empieza el camino viejo a la mina (960 × 540)
PM.ORILLA_CLAROS = [[330, 214], [701, 466], [597, 300], [409, 314], [261, 86]];
PM.CAMINO_ORILLA = [[960, 470], [800, 440], [640, 380], [500, 300], [380, 220], [260, 150], [190, 90], [150, 0]];
const distCamino = (x, y) => {
  let m = 1e9; const C = PM.CAMINO_ORILLA;
  for (let i = 0; i < C.length - 1; i++) {
    const [ax, ay] = C[i], [bx, by] = C[i + 1], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return m;
};
PM.libreOrilla = (x, y) => distCamino(x, y) < 34 && y > 40;
function dibujarOrilla(scene) {
  if (!scene.textures.exists('orilla_fondo')) {
    const tx = scene.textures.createCanvas('orilla_fondo', 960, 540), c = tx.context;
    c.imageSmoothingEnabled = false;
    const src = k => scene.textures.get('bq_suelo_' + k).getSourceImage();
    c.fillStyle = c.createPattern(src('pasto'), 'repeat'); c.fillRect(0, 0, 960, 540);
    c.fillStyle = c.createPattern(src('tierra_piedras'), 'repeat');
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = c.createPattern(src('tierra'), 'repeat'); c.lineWidth = 58;
    c.beginPath(); PM.CAMINO_ORILLA.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    tx.refresh();
  }
  img(scene, 'orilla_fondo', 0, 0, -1000, 0, 0);
  const r = PM.rnd(77);
  const bq = (k, x, y, e = 1) => img(scene, 'bq_' + k, x, y, y, 0.5, 1, e);
  for (let i = 0; i < 150; i++) {
    const x = r() * 980 - 10, y = r() * 600;
    if (distCamino(x, y) < 70) continue;
    // sin árboles encima de la cruz ni de los escondites del prólogo (un árbol más abajo los tapa)
    if (PM.ORILLA_CLAROS.some(([cx, cy]) => Math.abs(x - cx) < 80 && y > cy && y - cy < 110)) continue;
    bq(['pino_alto', 'pino_medio', 'pino_chico', 'roble', 'arbusto', 'arbol_seco'][r() * 6 | 0], x, y);
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * 960, y = r() * 540, d = distCamino(x, y);
    if (d < 40 || d > 90) continue;
    bq(['helecho', 'pasto', 'espino', 'piedras', 'roca'][r() * 5 | 0], x, y);
  }
  // la cruz de 1980 y la barda donde termina el pueblo
  bq('cruz', 330, 214);
  c1(scene, 'barda_adobe', 900, 418); c1(scene, 'barda_adobe', 900, 540);
}

Object.assign(PM.arte, { c1, papelPicado, dibujarPatio, dibujarCasaTia, dibujarOrilla });
}
