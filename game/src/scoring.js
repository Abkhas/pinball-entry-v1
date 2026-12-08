// scoring.js — the score: the multiplier ladder, combos, popups and the
// JACKPOT. Every point on the table has a printed value and a lit state;
// the score the HUD shows is always the sum of the visible causes. The
// multiplier is a streak you can lose: it steps up on LAVA-FLOW rides and
// resets to x1 when a ball drains.

export const JACKPOT_BASE = 250000;
export const COMBO_STEP = 500;
export const ORBIT_VALUE = 5000;

import { addPopup } from './state.js';

// Pay `base` points times the current multiplier and pop the value at the
// cause. Returns the points actually added.
export function award(state, base, x, y, label) {
  const value = base * state.multiplier;
  state.score += value;
  if (x !== undefined) addPopup(state, x, y, `+${value.toLocaleString('en-US')}`, '#ffd76a');
  return value;
}

// The multiplier ladder: x1 -> x5. LAVA-FLOW rides step it up; a drain
// resets it. The HUD shows the ladder with the current step marked.
export function stepMultiplier(state) {
  if (state.multiplier < 5) state.multiplier++;
}

export function resetMultiplier(state) {
  state.multiplier = 1;
  state.multiplierProgress = 0;
}

// A combo: consecutive scoring hits without the ball touching a flipper.
// Each combo step adds COMBO_STEP times the multiplier to the next award.
export function comboBonus(state) {
  return state.combo * COMBO_STEP * state.multiplier;
}

// The JACKPOT: a flat 250,000 on the VOLCANO ramp, collected during
// ERUPTION multiball while the multiplier ladder sits at x5. Flat, not
// times the multiplier — the staged score story (512,000 + BONUS 194,000
// + JACKPOT 250,000 = 956,000) is the code's own arithmetic, so the two
// agree: the proof bonus lands at ball 2's end, ball 3 starts at 706,000.
export function collectJackpot(state) {
  const value = JACKPOT_BASE;
  state.score += value;
  state.jackpotCollected = true;
  state.eruptionLit = false;
  state.rampLit.volcano = 1;
  addPopup(state, 255, 150, `JACKPOT +${value.toLocaleString('en-US')}`, '#ffe9a8');
  return value;
}

// Decay popup lifetimes; the renderer fades them as life falls.
export function decayPopups(state, dtMs) {
  for (const p of state.popups) p.life -= dtMs / 900;
  state.popups = state.popups.filter((p) => p.life > 0);
}

// The score as a grouped string for the HUD: 812,900 — never a bare digit run.
export function formatScore(n) {
  return Math.floor(n).toLocaleString('en-US');
}
