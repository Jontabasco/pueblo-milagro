// Arte provisional dibujado con código. Cuando lleguen los fondos generados, cada mapa
// solo cambia su función de fondo por una imagen; las colisiones y eventos se conservan.
{
const PM = window.PM;
PM.rnd = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Dibuja una textura una sola vez y la reutiliza
function tex(scene, key, w, h, fn) {
  if (!scene.textures.exists(key)) {
    const g = scene.make.graphics({ add: false });
    fn(g);
    g.generateTexture(key, w, h);
    g.destroy();
  }
  return key;
}
const img = (scene, key, x, y, depth, ox = 0.5, oy = 1, esc = 1) =>
  scene.add.image(x, y, key).setOrigin(ox, oy).setDepth(depth).setScale(esc);

// ---------- Utilería compartida (origen abajo al centro) ----------
function props(scene) {
  tex(scene, 'pino', 40, 66, g => {
    g.fillStyle(0x000000, 0.28).fillEllipse(24, 62, 34, 8);
    g.fillStyle(0x3b2a1a).fillRect(17, 48, 6, 16);
    [[20, 4, 10, 18], [20, 14, 15, 30], [20, 26, 19, 46]].forEach(([cx, top, half, base], i) => {
      g.fillStyle([0x1f3a24, 0x23422a, 0x274a2d][i]).fillTriangle(cx, top, cx - half, base, cx + half, base);
      g.fillStyle(0x35603a).fillTriangle(cx, top + 2, cx - half + 4, base - 2, cx - 2, base - 3);
    });
  });
  tex(scene, 'pino_n', 40, 66, g => {
    g.fillStyle(0x000000, 0.35).fillEllipse(24, 62, 34, 8);
    g.fillStyle(0x1d1612).fillRect(17, 48, 6, 16);
    [[20, 4, 10, 18], [20, 14, 15, 30], [20, 26, 19, 46]].forEach(([cx, top, half, base], i) => {
      g.fillStyle([0x0d1a17, 0x10201b, 0x13261f][i]).fillTriangle(cx, top, cx - half, base, cx + half, base);
      g.fillStyle(0x23403a).fillTriangle(cx, top + 2, cx - half + 4, base - 2, cx - 2, base - 3);
    });
  });
  tex(scene, 'roble', 48, 60, g => {
    g.fillStyle(0x000000, 0.25).fillEllipse(28, 56, 38, 9);
    g.fillStyle(0x4a3320).fillRect(21, 36, 6, 21);
    g.fillStyle(0x2d4220).fillCircle(24, 24, 20);
    g.fillStyle(0x3b5728).fillCircle(20, 20, 15);
    g.fillStyle(0x56763a).fillCircle(15, 15, 7);
  });
  tex(scene, 'roble_n', 48, 60, g => {
    g.fillStyle(0x000000, 0.35).fillEllipse(28, 56, 38, 9);
    g.fillStyle(0x1d1612).fillRect(21, 36, 6, 21);
    g.fillStyle(0x0f1a16).fillCircle(24, 24, 20);
    g.fillStyle(0x15261e).fillCircle(20, 20, 15);
    g.fillStyle(0x223a30).fillCircle(15, 15, 7);
  });
  tex(scene, 'farol', 12, 44, g => {
    g.fillStyle(0x000000, 0.25).fillEllipse(8, 42, 12, 4);
    g.fillStyle(0x2b2622).fillRect(5, 10, 2, 33).fillRect(2, 41, 8, 3);
    g.fillStyle(0x2b2622).fillRect(1, 0, 10, 10);
    g.fillStyle(0xf0dc9c).fillRect(3, 2, 6, 6);
  });
  tex(scene, 'banca', 40, 16, g => {
    g.fillStyle(0x000000, 0.2).fillRect(3, 12, 38, 4);
    g.fillStyle(0x3a2f27).fillRect(3, 6, 3, 8).fillRect(34, 6, 3, 8);
    g.fillStyle(0x6b4a2e).fillRect(0, 0, 40, 4).fillRect(0, 6, 40, 3);
    g.fillStyle(0x84603d).fillRect(0, 0, 40, 1);
  });
  tex(scene, 'carrito', 40, 36, g => {
    g.fillStyle(0x000000, 0.25).fillEllipse(22, 33, 40, 7);
    g.fillStyle(0x222222).fillCircle(8, 30, 5).fillCircle(32, 30, 5);
    g.fillStyle(0x9aa3a8).fillRect(2, 12, 36, 16);
    g.fillStyle(0xc5ccd0).fillRect(2, 12, 36, 3);
    g.fillStyle(0x7d868c).fillEllipse(20, 10, 22, 8);
    g.fillStyle(0xb7c0c5).fillEllipse(20, 8, 22, 8);
    g.fillStyle(0xffffff, 0.5).fillCircle(16, 3, 2).fillCircle(22, 1, 2);
    g.fillStyle(0x8a2b2b).fillRect(6, 18, 28, 6);
  });
  tex(scene, 'agave', 30, 22, g => {
    g.fillStyle(0x000000, 0.2).fillEllipse(16, 20, 26, 5);
    g.fillStyle(0x5f8a7a);
    [[15, 2], [5, 8], [25, 8], [2, 14], [28, 14], [10, 4], [20, 4]].forEach(([x, y]) => g.fillTriangle(15, 20, x, y, x + 3, y + 1));
    g.fillStyle(0x86ad9c).fillTriangle(15, 20, 15, 2, 17, 4);
  });
  tex(scene, 'poste', 14, 90, g => {
    g.fillStyle(0x000000, 0.2).fillEllipse(9, 88, 10, 4);
    g.fillStyle(0x4d3a28).fillRect(5, 4, 4, 86);
    g.fillStyle(0x3b2c1f).fillRect(0, 10, 14, 3);
  });
  tex(scene, 'cono', 12, 14, g => {
    g.fillStyle(0x000000, 0.25).fillEllipse(7, 13, 12, 3);
    g.fillStyle(0xe2611c).fillTriangle(6, 0, 1, 12, 11, 12);
    g.fillStyle(0xffffff).fillRect(3, 6, 6, 2);
    g.fillStyle(0x3a3a3a).fillRect(0, 11, 12, 2);
  });
  tex(scene, 'roca', 34, 22, g => {
    g.fillStyle(0x000000, 0.25).fillEllipse(18, 19, 32, 6);
    g.fillStyle(0x4a4d55).fillEllipse(16, 12, 30, 18);
    g.fillStyle(0x666a73).fillEllipse(12, 9, 18, 10);
  });
  tex(scene, 'roca_n', 34, 22, g => {
    g.fillStyle(0x000000, 0.3).fillEllipse(18, 19, 32, 6);
    g.fillStyle(0x23262e).fillEllipse(16, 12, 30, 18);
    g.fillStyle(0x343844).fillEllipse(12, 9, 18, 10);
  });
  tex(scene, 'luz', 128, 128, g => {
    for (let r = 64; r > 0; r -= 2) { g.fillStyle(0xffffff, Math.min(1, (1 - r / 64) * 1.6) * 0.09 + 0.01); g.fillCircle(64, 64, r); }
  });
  tex(scene, 'niebla', 256, 96, g => {
    for (let i = 0; i < 12; i++) { g.fillStyle(0xc8d3dc, 0.05); g.fillEllipse(128, 48, 256 - i * 18, 96 - i * 6); }
  });
}

// ---------- Bosque de la pesadilla (1280 × 720) ----------
PM.CAMINO_BOSQUE = [[640, 740], [640, 600], [800, 500], [820, 420], [720, 330], [520, 270], [360, 200], [280, 150]];
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
PM.distCamino = (x, y, cam) => {
  let d = 1e9;
  for (let i = 0; i < cam.length - 1; i++) d = Math.min(d, distSeg(x, y, ...cam[i], ...cam[i + 1]));
  return d;
};
// Piezas del bosque generadas por el usuario (assets/bosque/*.png)
PM.PIEZAS_BOSQUE = ['pino_alto', 'pino_medio', 'pino_chico', 'roble', 'arbusto', 'arbol_seco', 'tocon', 'tronco',
  'roca_grande', 'roca', 'piedras', 'helecho', 'pasto', 'espino', 'cruz', 'tablas', 'mina'];
PM.SUELOS_BOSQUE = ['pasto', 'helechos', 'hojarasca', 'tierra', 'tierra_piedras', 'lodo'];
function dibujarBosque(scene) {
  props(scene);
  const r = PM.rnd(11), cam = PM.CAMINO_BOSQUE;
  if (!scene.textures.exists('bq_fondo')) {
    const tx = scene.textures.createCanvas('bq_fondo', 1280, 720), c = tx.context;
    const pat = k => c.createPattern(scene.textures.get('bq_suelo_' + k).getSourceImage(), 'repeat');
    const mancha = (x, y, rad, k, n = 6) => {
      c.fillStyle = pat(k); c.beginPath();
      for (let i = 0; i < n; i++) { const a = r() * 6.28, d = r() * rad * 0.6; c.moveTo(x + Math.cos(a) * d + rad * 0.6, y + Math.sin(a) * d); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rad * (0.5 + r() * 0.5), 0, 6.28); }
      c.fill();
    };
    c.fillStyle = pat('pasto'); c.fillRect(0, 0, 1280, 720);
    for (let i = 0; i < 26; i++) { const x = r() * 1280, y = r() * 720; if (PM.distCamino(x, y, cam) > 70) mancha(x, y, 60 + r() * 60, 'helechos'); }
    for (let i = 0; i < 20; i++) { const x = r() * 1280, y = r() * 720; if (PM.distCamino(x, y, cam) > 90) mancha(x, y, 50 + r() * 50, 'hojarasca'); }
    // claro de la mina
    c.fillStyle = pat('tierra'); c.beginPath(); c.ellipse(268, 168, 125, 84, 0, 0, 6.28); c.fill();
    // camino: tierra con orillas irregulares, piedritas al centro
    c.fillStyle = pat('tierra');
    for (let i = 0; i < cam.length - 1; i++) {
      const [ax, ay] = cam[i], [bx, by] = cam[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 5);
      for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; c.beginPath(); c.arc(x + (r() - 0.5) * 10, y + (r() - 0.5) * 10, 34 + r() * 8, 0, 6.28); c.fill(); }
    }
    for (let i = 0; i < 2600; i++) {
      const x = r() * 1280, y = r() * 720, d = Math.min(PM.distCamino(x, y, cam), Math.hypot((x - 268) / 1.5, y - 168) + 30);
      if (d > 36 && d < 50) { c.fillStyle = pat(r() < 0.5 ? 'tierra' : 'pasto'); c.fillRect(x | 0, y | 0, 3, 3); }
    }
    c.fillStyle = pat('tierra_piedras');
    for (let i = 0; i < cam.length - 1; i++) {
      const [ax, ay] = cam[i], [bx, by] = cam[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 18);
      for (let k = 0; k <= n; k++) if (r() < 0.55) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; c.beginPath(); c.arc(x + (r() - 0.5) * 20, y + (r() - 0.5) * 20, 10 + r() * 12, 0, 6.28); c.fill(); }
    }
    c.fillStyle = pat('lodo'); c.beginPath(); c.ellipse(800, 470, 36, 20, 0.3, 0, 6.28); c.ellipse(560, 300, 28, 14, -0.2, 0, 6.28); c.fill();
    // tenis perdido en el lodo
    c.fillStyle = '#d8d8d0'; c.fillRect(806, 452, 9, 4); c.fillStyle = '#a8a8a0'; c.fillRect(806, 455, 10, 2); c.fillStyle = '#6a2020'; c.fillRect(808, 452, 3, 1);
    tx.refresh();
  }
  img(scene, 'bq_fondo', 0, 0, -1000, 0, 0);
  const pieza = (k, x, y, ox = 0.5) => img(scene, 'bq_' + k, x, y, y, ox, 1);
  // la mina y su claro
  pieza('mina', 262, 176).setDepth(120); // por debajo de lo que sale de la boca de la mina
  pieza('tablas', 340, 206); pieza('roca_grande', 132, 196); pieza('roca', 392, 150); pieza('piedras', 190, 228);
  pieza('cruz', 722, 296);
  // árboles: todo lo que no es camino ni claro
  const arboles = [['pino_alto', 0.36], ['pino_medio', 0.3], ['pino_chico', 0.1], ['roble', 0.14], ['arbol_seco', 0.1]];
  const elegir = () => { let v = r(); for (const [k, p] of arboles) { if ((v -= p) < 0) return k; } return 'pino_alto'; };
  for (let y = 10; y < 800; y += 46) for (let x = -20; x < 1320; x += 50) {
    const jx = x + (r() - 0.5) * 34, jy = y + (r() - 0.5) * 26;
    const d = PM.distCamino(jx, jy, cam), claro = Math.hypot((jx - 268) / 1.3, jy - 168) < 125 || Math.hypot((jx - 268) / 1.3, jy - 90 - 168) < 115;
    // la copa (más arriba que la base) tampoco debe tapar el camino
    if (d < 66 || claro || PM.distCamino(jx, jy - 60, cam) < 62 || PM.distCamino(jx, jy - 115, cam) < 52) continue;
    pieza(elegir(), jx, jy);
  }
  // detalles a la orilla del camino
  for (let i = 0; i < 260; i++) {
    const x = r() * 1280, y = r() * 720, d = PM.distCamino(x, y, cam);
    if (d < 44 || d > 92 || Math.hypot((x - 268) / 1.3, y - 168) < 120) continue;
    const k = ['helecho', 'helecho', 'pasto', 'espino', 'piedras', 'arbusto', 'pasto'][r() * 7 | 0];
    pieza(k, x, y);
  }
  [[566, 360, 'tronco'], [905, 560, 'tocon'], [500, 470, 'roca'], [690, 640, 'tronco'], [455, 150, 'tocon']].forEach(([x, y, k]) => {
    if (PM.distCamino(x, y, cam) > 50) pieza(k, x, y);
  });
}
PM.libreBosque = (x, y) => PM.distCamino(x, y, PM.CAMINO_BOSQUE) < 46 || Math.hypot(x - 270, y - 160) < 105;

// ---------- Interiores (640 × 360): piezas generadas por el usuario (assets/casa/) ----------
PM.PIEZAS_CASA = ['altar', 'mesa', 'silla_a', 'silla_b', 'silla_c', 'silla_d', 'sillon', 'sofa', 'estufa', 'alacena', 'tele', 'reloj',
  'calendario', 'fotos', 'ventana', 'petate', 'tapete', 'garrafon', 'silla_pl', 'cama_m', 'cama_g', 'ropero', 'repisa', 'escritorio',
  'dibujo1', 'dibujo2', 'dibujo3', 'ventana_r', 'tapete_r', 'tapete_2', 'mochila', 'buro', 'baldosa', 'baldosa_a',
  'suelo_barro', 'suelo_barro_gastado', 'suelo_cemento', 'suelo_pared_turquesa', 'suelo_pared_crema', 'suelo_vigas'];
const PARED = 64; // alto de la pared del fondo
// Fondo del cuarto: piso, pared del fondo, muros laterales y huecos de las puertas
function cuarto(scene, key, pared, piso, puerta, extra) {
  if (scene.textures.exists(key)) return;
  const tx = scene.textures.createCanvas(key, 640, 360), c = tx.context;
  c.imageSmoothingEnabled = false;
  const src = k => scene.textures.get('cs_suelo_' + k).getSourceImage();
  c.fillStyle = c.createPattern(src(piso), 'repeat'); c.fillRect(0, 0, 640, 360);
  if (extra) extra(c, src);
  // la pared se repite volteando un tramo sí y otro no, para que no se note el patrón
  for (let x = 0, i = 0; x < 640; x += PARED, i++) {
    if (i % 2) { c.save(); c.translate(x + PARED, 0); c.scale(-1, 1); c.drawImage(src(pared), 0, 0, PARED, PARED); c.restore(); }
    else c.drawImage(src(pared), x, 0, PARED, PARED);
  }
  // sombra de la pared sobre el piso y viga arriba
  const gr = c.createLinearGradient(0, PARED, 0, PARED + 18); gr.addColorStop(0, 'rgba(20,12,8,0.55)'); gr.addColorStop(1, 'rgba(20,12,8,0)');
  c.fillStyle = gr; c.fillRect(0, PARED, 640, 18);
  c.fillStyle = '#2e2118'; c.fillRect(0, PARED - 2, 640, 2);
  const v = src('vigas'); for (let x = 0; x < 640; x += 60) c.drawImage(v, 0, 0, 120, 14, x, 0, 60, 7);
  c.fillStyle = '#1e1610'; c.fillRect(0, 7, 640, 1);
  // muros vistos desde arriba (izquierda, derecha y abajo)
  const muro = (x, y, w, h) => { c.fillStyle = '#3d2c20'; c.fillRect(x, y, w, h); c.fillStyle = '#56402e'; c.fillRect(x + 2, y + 2, w - 4, h - 4); c.fillStyle = '#2a1e15'; c.fillRect(x + 4, y + 4, w - 8, h - 8); };
  muro(0, 0, 16, 360); muro(624, 0, 16, 360); muro(0, 344, 640, 16);
  const hueco = (x, y, w, h) => { c.fillStyle = c.createPattern(src(piso), 'repeat'); c.fillRect(x, y, w, h); c.fillStyle = 'rgba(15,10,6,0.6)'; c.fillRect(x, y, w, h); };
  // la puerta entre cuartos: en la sala a la derecha, en la recámara a la izquierda
  if (puerta === 'derecha') {
    hueco(624, 140, 16, 64); c.fillStyle = '#6b4a2e'; c.fillRect(624, 136, 16, 4); c.fillRect(624, 204, 16, 4);
    hueco(296, 344, 48, 16); c.fillStyle = '#0c0806'; c.fillRect(296, 354, 48, 6); c.fillStyle = '#6b4a2e'; c.fillRect(292, 344, 4, 16); c.fillRect(344, 344, 4, 16);
    // puerta de atrás, al patio, en la pared izquierda
    hueco(0, 236, 16, 56); c.fillStyle = '#6b4a2e'; c.fillRect(0, 232, 16, 4); c.fillRect(0, 292, 16, 4);
  } else if (puerta === 'abajo') {
    // casa de la tía: solo la puerta a la calle, abajo al centro
    hueco(296, 344, 48, 16); c.fillStyle = '#0c0806'; c.fillRect(296, 354, 48, 6); c.fillStyle = '#6b4a2e'; c.fillRect(292, 344, 4, 16); c.fillRect(344, 344, 4, 16);
  } else {
    hueco(0, 140, 16, 64); c.fillStyle = '#6b4a2e'; c.fillRect(0, 136, 16, 4); c.fillRect(0, 204, 16, 4);
    // la puerta del cuarto de mamá y papá, abajo: cerrada con llave
    c.fillStyle = '#4a321f'; c.fillRect(300, 344, 40, 16); c.fillStyle = '#6b4a2e'; c.fillRect(302, 346, 36, 12);
    c.fillStyle = '#3a2716'; c.fillRect(319, 346, 2, 12); c.fillStyle = '#c9a85a'; c.fillRect(330, 351, 3, 3);
  }
  // telarañas
  c.strokeStyle = 'rgba(220,214,204,0.45)'; c.lineWidth = 1;
  [[16, PARED, 1], [624, PARED, -1]].forEach(([x, y, sx]) => { for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(x, y, i * 6, 0, 6.28); c.stroke(); } c.beginPath(); c.moveTo(x, y); c.lineTo(x + 22 * sx, y + 22); c.stroke(); });
  tx.refresh();
}
const cs = (scene, k, x, y, depth = y, ox = 0.5, oy = 1) => img(scene, 'cs_' + k, x, y, depth, ox, oy);
const pegado = (scene, k, x, y) => cs(scene, k, x, y, -500);      // cosas colgadas en la pared
const tapete = (scene, k, x, y) => cs(scene, k, x, y, -600, 0.5, 0.5); // cosas en el piso
function dibujarSala(scene) {
  cuarto(scene, 'sa_fondo', 'pared_turquesa', 'barro', 'derecha', (c, src) => {
    // la cocina tiene piso de cemento
    c.fillStyle = c.createPattern(src('cemento'), 'repeat'); c.fillRect(408, 0, 216, 132);
    c.fillStyle = 'rgba(40,30,24,0.5)'; c.fillRect(406, 64, 2, 68); c.fillRect(406, 130, 218, 2);
  });
  img(scene, 'sa_fondo', 0, 0, -1000, 0, 0);
  pegado(scene, 'calendario', 142, 44);
  pegado(scene, 'fotos', 218, 44);
  pegado(scene, 'ventana', 330, 60);
  pegado(scene, 'reloj', 394, 30);
  // constancia de servicio social de Elena, enmarcada
  const g = scene.add.graphics().setDepth(-500);
  g.fillStyle(0x3a2716).fillRect(262, 18, 18, 14).fillStyle(0xe9e0c8).fillRect(264, 20, 14, 10).fillStyle(0x8a7a60).fillRect(266, 22, 10, 1).fillRect(266, 25, 8, 1).fillRect(266, 28, 6, 1);
  cs(scene, 'altar', 72, 96);
  cs(scene, 'tele', 220, 100);
  cs(scene, 'estufa', 452, 104);
  cs(scene, 'alacena', 520, 100);
  cs(scene, 'garrafon', 556, 102);
  cs(scene, 'silla_pl', 582, 104);
  cs(scene, 'sofa', 96, 196);
  cs(scene, 'sillon', 152, 196);
  tapete(scene, 'tapete', 320, 220);
  cs(scene, 'silla_a', 306, 204); cs(scene, 'silla_b', 334, 204);
  cs(scene, 'mesa', 320, 228);
  cs(scene, 'silla_c', 306, 242); cs(scene, 'silla_d', 334, 242);
  tapete(scene, 'petate', 320, 322);
}
function dibujarRecamara(scene, abierta) {
  cuarto(scene, 're_fondo', 'pared_crema', 'barro_gastado', 'izquierda');
  img(scene, 're_fondo', 0, 0, -1000, 0, 0);
  pegado(scene, 'dibujo3', 160, 46); pegado(scene, 'dibujo2', 190, 50);
  pegado(scene, 'dibujo1', 511, 48);
  pegado(scene, 'ventana_r', 326, 60);
  cs(scene, 'ropero', 258, 100);
  cs(scene, 'repisa', 421, 98);
  tapete(scene, 'tapete_r', 320, 232);
  tapete(scene, 'tapete_2', 550, 230);
  cs(scene, 'buro', 598, 150);
  cs(scene, 'cama_m', 550, 200);
  cs(scene, 'escritorio', 440, 312);
  cs(scene, 'mochila', 236, 330);
  // el mosaico flojo asoma por la orilla de la cama de Gabriel
  scene.baldosa = cs(scene, abierta ? 'baldosa_a' : 'baldosa', 118, 336, -550);
  cs(scene, 'cama_g', 90, 330);
}

// ---------- Fondo de combate (640 × 360): el claro de la mina, de noche ----------
// Se arma con las piezas del bosque (assets/bosque/), oscurecidas para que la criatura resalte.
function fondoCombate(scene) {
  if (scene.textures.exists('fondo_combate')) return;
  const r = PM.rnd(61);
  const tx = scene.textures.createCanvas('fondo_combate', 640, 360), c = tx.context;
  c.imageSmoothingEnabled = false;
  const fuente = k => scene.textures.get('bq_' + k).getSourceImage();
  // dibuja una pieza oscurecida con un color de noche (origen abajo al centro)
  const tmp = document.createElement('canvas'), t = tmp.getContext('2d');
  const pieza = (k, x, y, esc, oscuro, color = '4,7,16', flip = false) => {
    const im = fuente(k), w = Math.round(im.width * esc), h = Math.round(im.height * esc);
    tmp.width = w; tmp.height = h; t.imageSmoothingEnabled = false;
    t.save(); if (flip) { t.translate(w, 0); t.scale(-1, 1); } t.drawImage(im, 0, 0, w, h); t.restore();
    t.globalCompositeOperation = 'source-atop'; t.fillStyle = `rgba(${color},${oscuro})`; t.fillRect(0, 0, w, h);
    t.globalCompositeOperation = 'source-over';
    c.drawImage(tmp, Math.round(x - w / 2), Math.round(y - h));
  };
  // cielo
  const cielo = c.createLinearGradient(0, 0, 0, 200);
  cielo.addColorStop(0, '#03050b'); cielo.addColorStop(1, '#121a26');
  c.fillStyle = cielo; c.fillRect(0, 0, 640, 200);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(210,220,240,${0.2 + r() * 0.6})`; c.fillRect(r() * 640 | 0, r() * 130 | 0, 1, 1); }
  for (let rad = 70; rad > 0; rad -= 3) { c.fillStyle = `rgba(190,205,225,${0.012})`; c.beginPath(); c.arc(510, 46, rad, 0, 6.28); c.fill(); }
  c.fillStyle = '#d9e0ea'; c.beginPath(); c.arc(510, 46, 13, 0, 6.28); c.fill();
  c.fillStyle = '#b9c3d0'; c.beginPath(); c.arc(506, 43, 3, 0, 6.28); c.arc(514, 51, 2, 0, 6.28); c.fill();
  // cerros lejanos
  c.fillStyle = '#0b111a'; c.beginPath(); c.moveTo(0, 150);
  for (let x = 0; x <= 640; x += 16) c.lineTo(x, 130 + Math.sin(x / 70) * 14 + Math.sin(x / 23) * 4);
  c.lineTo(640, 200); c.lineTo(0, 200); c.fill();
  // suelo: tierra y lodo
  c.fillStyle = c.createPattern(fuente('suelo_tierra'), 'repeat'); c.fillRect(0, 175, 640, 185);
  c.fillStyle = c.createPattern(fuente('suelo_lodo'), 'repeat');
  c.beginPath(); c.ellipse(330, 300, 210, 46, 0, 0, 6.28); c.fill();
  c.fillStyle = c.createPattern(fuente('suelo_hojarasca'), 'repeat');
  c.fillRect(0, 175, 640, 22);
  // fila de pinos del fondo, casi negros
  for (let x = -20; x < 680; x += 34 + r() * 16) pieza(['pino_alto', 'pino_medio', 'pino_alto'][r() * 3 | 0], x, 196 + r() * 8, 0.75 + r() * 0.2, 0.86);
  // la mina, atrás a la izquierda: de ahí salió la criatura
  pieza('mina', 168, 226, 0.95, 0.45);
  pieza('tablas', 236, 238, 0.9, 0.5); pieza('piedras', 104, 240, 0.8, 0.55);
  pieza('cruz', 520, 236, 1, 0.5); pieza('roca', 590, 246, 1, 0.55); pieza('tocon', 440, 232, 0.9, 0.55);
  // oscurece el suelo hacia los lados y deja un claro de luna al centro
  c.fillStyle = 'rgba(4,7,16,0.55)'; c.fillRect(0, 175, 640, 185);
  const claro = c.createRadialGradient(330, 285, 10, 330, 285, 230);
  claro.addColorStop(0, 'rgba(150,170,200,0.18)'); claro.addColorStop(1, 'rgba(150,170,200,0)');
  c.fillStyle = claro; c.fillRect(0, 160, 640, 200);
  // pinos grandes en los costados y helechos al frente
  pieza('pino_alto', 26, 330, 1.7, 0.72); pieza('pino_medio', 112, 300, 1.2, 0.68);
  pieza('pino_alto', 618, 340, 1.8, 0.74, '4,7,16', true); pieza('arbol_seco', 548, 300, 1.1, 0.66);
  for (let x = 0; x < 640; x += 38) if (x < 150 || x > 480) pieza(['helecho', 'pasto', 'espino'][r() * 3 | 0], x + r() * 20, 362, 1.4 + r() * 0.5, 0.8);
  // niebla baja
  for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(170,185,205,0.035)'; c.beginPath(); c.ellipse(320, 236, 400 - i * 30, 26 - i * 2, 0, 0, 6.28); c.fill(); }
  // viñeta
  const v = c.createRadialGradient(320, 200, 160, 320, 200, 420);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.7)');
  c.fillStyle = v; c.fillRect(0, 0, 640, 360);
  tx.refresh();
}

PM.arte = { props, dibujarBosque, dibujarSala, dibujarRecamara, fondoCombate, tex, img, cuarto };
}
