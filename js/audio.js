// Sonido sintetizado con Web Audio: ambientes y efectos, sin archivos de audio.
{
const PM = window.PM;
let ctx = null, maestro = null, amb = null, ambNombre = null;
let mudo = false;
try { mudo = localStorage.getItem('pm-mudo') === '1'; } catch {}

function iniciar() {
  if (ctx) { ctx.resume?.(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    maestro = ctx.createGain();
    maestro.gain.value = mudo ? 0 : 0.8;
    maestro.connect(ctx.destination);
  } catch { ctx = null; }
}
function ruido(seg) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seg, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function tono(frec, dur, tipo = 'sine', vol = 0.2, cuando = 0, destino = maestro) {
  if (!ctx) return;
  const t = ctx.currentTime + cuando;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.value = frec;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(destino);
  o.start(t); o.stop(t + dur + 0.05);
}
function golpeRuido(dur, frec, vol) {
  if (!ctx) return;
  const s = ctx.createBufferSource(); s.buffer = ruido(dur);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = frec;
  const g = ctx.createGain(); const t = ctx.currentTime;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(maestro); s.start();
}

// Ambientes: capas de viento, zumbido grave, grillos
function crearAmbiente(nombre) {
  const g = ctx.createGain(); g.gain.value = 0; g.connect(maestro);
  const nodos = [];
  const viento = (vol, frec) => {
    const s = ctx.createBufferSource(); s.buffer = ruido(4); s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = frec; f.Q.value = 0.7;
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.07; lg.gain.value = frec * 0.5; lfo.connect(lg).connect(f.frequency);
    const v = ctx.createGain(); v.gain.value = vol;
    s.connect(f).connect(v).connect(g); s.start(); lfo.start(); nodos.push(s, lfo);
  };
  const zumbido = (vol, frecs) => {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
    const v = ctx.createGain(); v.gain.value = vol; f.connect(v).connect(g);
    for (const fr of frecs) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(); nodos.push(o); }
  };
  const grillos = vol => {
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 4300;
    const am = ctx.createOscillator(), ag = ctx.createGain(); am.type = 'square'; am.frequency.value = 18; ag.gain.value = 0.5;
    const env = ctx.createGain(); env.gain.value = 0.5; am.connect(ag).connect(env.gain);
    const v = ctx.createGain(); v.gain.value = vol; o.connect(env).connect(v).connect(g); o.start(); am.start(); nodos.push(o, am);
  };
  if (nombre === 'bosque') { viento(0.22, 500); grillos(0.005); }
  if (nombre === 'tarde') { viento(0.18, 700); }
  if (nombre === 'noche') { viento(0.12, 380); grillos(0.006); }
  if (nombre === 'interior') { viento(0.06, 260); zumbido(0.03, [43.6, 44, 65.4]); }
  if (nombre === 'combate') { zumbido(0.08, [41.2, 41.7, 61.7, 87.3]); viento(0.12, 300); }
  g.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
  return { g, nodos };
}

PM.audio = {
  iniciar,
  ambiente(nombre) {
    if (!ctx || nombre === ambNombre) return;
    ambNombre = nombre;
    if (amb) {
      const viejo = amb; const t = ctx.currentTime;
      viejo.g.gain.cancelScheduledValues(t); viejo.g.gain.setValueAtTime(viejo.g.gain.value, t);
      viejo.g.gain.linearRampToValueAtTime(0, t + 1.2);
      setTimeout(() => viejo.nodos.forEach(n => { try { n.stop(); } catch {} }), 1400);
    }
    amb = nombre ? crearAmbiente(nombre) : null;
  },
  blip() { tono(520 + Math.random() * 40, 0.03, 'square', 0.025); },
  paso() { golpeRuido(0.04, 900, 0.03); },
  item() { [523, 659, 784, 1046].forEach((f, i) => tono(f, 0.25, 'triangle', 0.12, i * 0.08)); },
  golpe() { golpeRuido(0.25, 1200, 0.5); tono(70, 0.3, 'sine', 0.4); },
  susto() { [92.5, 98, 138.6, 146.8].forEach(f => tono(f, 2.4, 'sawtooth', 0.06)); golpeRuido(0.6, 3000, 0.25); },
  latido() { tono(55, 0.18, 'sine', 0.5); tono(52, 0.2, 'sine', 0.4, 0.22); },
  campana() { [0, 2.1, 4.2].forEach(d => { [196, 392.7, 470, 588, 784].forEach((f, i) => tono(f, 3.5, 'sine', 0.08 / (i + 1), d)); }); },
  puerta() { golpeRuido(0.12, 600, 0.25); tono(120, 0.15, 'square', 0.04, 0.05); },
  menu() { tono(880, 0.05, 'square', 0.03); },
  mudo: () => mudo,
  alternarMudo() {
    mudo = !mudo;
    try { localStorage.setItem('pm-mudo', mudo ? '1' : '0'); } catch {}
    if (maestro) maestro.gain.value = mudo ? 0 : 0.8;
    if (PM.juego && PM.juego.sound) PM.juego.sound.mute = mudo;
    return mudo;
  },
};
}
