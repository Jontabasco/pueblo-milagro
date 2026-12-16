// La escuela de noche suena: un fondo grave e inquietante (14_escuela_noche) y, encima, cosas que se oyen
// de repente y lejos: risas de niños, un murmullo de gente platicando, campanas, susurros.
// Salen al azar, separadas, bajito y desde un lado o el otro. Sonidos de Pixabay (uso libre), procesados
// con filtro y eco para que suenen lejos (assets/audio_escuela/).
{
const PM = window.PM;
const EVENTOS = [
  { k: ['en_risa1', 'en_risa2', 'en_risa3', 'en_risa4', 'en_risa5', 'en_risa6'], peso: 4, vol: [0.10, 0.2] },
  { k: ['en_murmullo1', 'en_murmullo2', 'en_murmullo3', 'en_murmullo4'], peso: 3, vol: [0.08, 0.15] },
  { k: ['en_campana1', 'en_campana2', 'en_campana3'], peso: 2, vol: [0.08, 0.16] },
  { k: ['en_susurro1'], peso: 1, vol: [0.08, 0.14] },
];
const PISTA = '14_escuela_noche';
let cargados = false, ultimo = null, siguiente = 0;
const cargar = () => {
  const s = PM.juego && PM.juego.scene.getScene('Carga'); if (!s || cargados) return;
  cargados = true;
  for (const e of EVENTOS) for (const k of e.k) if (!PM.juego.cache.audio.exists(k)) s.load.audio(k, `assets/audio_escuela/${k}.mp3`);
  if (!s.load.isLoading()) s.load.start();
};
const azar = ([a, b]) => a + Math.random() * (b - a);
const sonar = () => {
  const tot = EVENTOS.reduce((x, e) => x + e.peso, 0); let r = Math.random() * tot, ev = EVENTOS[0];
  for (const e of EVENTOS) { r -= e.peso; if (r <= 0) { ev = e; break; } }
  const ops = ev.k.filter(k => k !== ultimo && PM.juego.cache.audio.exists(k)); if (!ops.length) return;
  const k = ops[Math.floor(Math.random() * ops.length)]; ultimo = k;
  try { PM.juego.sound.play(k, { volume: azar(ev.vol), pan: azar([-0.8, 0.8]), rate: azar([0.9, 1.03]) }); } catch (e) {}
};
// la música de los mapas de la escuela, de noche
PM.musicaEscuelaNoche = () => {
  for (const [id, M] of Object.entries(PM.MAPAS)) {
    if (!(id.startsWith('escuela_') || id === 'zona_escolar') || M._noche) continue;
    const antes = M.musica; M._noche = true;
    M.musica = () => PM.ESC_NOCHE && PM.ESC_NOCHE.ne() ? PISTA : (typeof antes === 'function' ? antes() : antes || null);
  }
};
PM.musicaEscuelaNoche();
// cada segundo: si suena la pista de la escuela de noche, de vez en cuando, algo se oye
setInterval(() => {
  if (!PM.juego || !PM.musicaClave || PM.musicaClave() !== PISTA) { siguiente = 0; return; }
  cargar();
  const ahora = Date.now();
  if (!siguiente) { siguiente = ahora + azar([6000, 14000]); return; }
  if (ahora < siguiente) return;
  siguiente = ahora + azar([14000, 38000]);
  sonar();
}, 1000);
}
