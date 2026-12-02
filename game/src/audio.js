// Bloomfield Acres — tiny synthesised sounds, no audio files.
// One job: every blip the game makes, built from oscillators at run time.

let ctx = null;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

/** One short tone: frequency slides from `from` to `to` over `seconds`. */
function tone(from, to, seconds, type, gainValue) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(from, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), ac.currentTime + seconds);
  gain.gain.setValueAtTime(gainValue || 0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds + 0.02);
}

export const sounds = {
  plant(state) { if (!state.muted) tone(320, 180, 0.12, 'triangle', 0.09); },
  water(state) { if (!state.muted) tone(900, 300, 0.25, 'sine', 0.06); },
  harvest(state) {
    if (state.muted) return;
    tone(523, 523, 0.1, 'sine', 0.08);
    setTimeout(() => tone(784, 784, 0.14, 'sine', 0.08), 90);
  },
  coin(state) {
    if (state.muted) return;
    tone(988, 988, 0.09, 'square', 0.05);
    setTimeout(() => tone(1319, 1319, 0.16, 'square', 0.05), 80);
  },
  weed(state) { if (!state.muted) tone(200, 90, 0.15, 'sawtooth', 0.05); },
  error(state) { if (!state.muted) tone(160, 120, 0.15, 'square', 0.05); },
  day(state) {
    if (state.muted) return;
    tone(392, 392, 0.12, 'triangle', 0.07);
    setTimeout(() => tone(523, 523, 0.18, 'triangle', 0.07), 120);
  },
};
