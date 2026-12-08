// audio.js — original synthesised sounds only (WebAudio, no samples, no
// commercial music): flipper snap, bumper thock, ramp chime, lock clunk,
// eruption fanfare, drain sigh. Nothing loads from the network; the context
// starts on the first user gesture.

export const FLIPPER_FREQ = 320;
export const BUMPER_FREQ = 180;
export const RAMP_FREQ = 660;
export const JACKPOT_FREQ = 990;

let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function setMuted(m) { muted = m; }

// One short oscillator blip: frequency, duration, waveform, gain.
export function blip(freq, durMs, type, gain) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'square';
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain || 0.08, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + durMs / 1000);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + durMs / 1000 + 0.02);
}

export function flipperSound() { blip(FLIPPER_FREQ, 60, 'square', 0.06); }
export function bumperSound() { blip(BUMPER_FREQ, 90, 'triangle', 0.12); }
export function rampSound() { blip(RAMP_FREQ, 140, 'sine', 0.1); blip(RAMP_FREQ * 1.5, 180, 'sine', 0.08); }
export function lockSound() { blip(220, 120, 'sawtooth', 0.1); blip(330, 160, 'sawtooth', 0.08); }
export function jackpotSound() {
  blip(JACKPOT_FREQ, 200, 'sine', 0.12);
  setTimeout(() => blip(JACKPOT_FREQ * 1.25, 240, 'sine', 0.12), 90);
  setTimeout(() => blip(JACKPOT_FREQ * 1.5, 320, 'sine', 0.12), 180);
}
export function drainSound() { blip(140, 300, 'sine', 0.1); }
export function targetSound() { blip(520, 70, 'square', 0.08); }
