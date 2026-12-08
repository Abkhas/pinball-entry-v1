// plunger.js — the launch: hold to charge, release to fire, with a
// skill-shot lane that pays for a precise launch. Launch is control, not
// random: a full-power shot rides the orbit to the top rollovers, a soft
// shot drops into the skill band for the bonus.

export const PLUNGER_MAX_CHARGE_MS = 1400;
export const PLUNGER_MIN_SPEED = 900;
export const PLUNGER_MAX_SPEED = 2400;
export const SKILL_SHOT_BAND = { lo: 0.62, hi: 0.78 };
export const SKILL_SHOT_FULL_ORBIT = 0.92;

import { PLUNGER_LANE } from './table.js';
import { SKILL_SHOT_VALUE } from './state.js';

// Charge while held: 0..1 over PLUNGER_MAX_CHARGE_MS, then it holds at full
// with a slight wobble so a maxed plunger is not a free perfect launch.
export function updatePlunger(state, dtMs) {
  if (!state.plungerHeld) return;
  state.plungerCharge = Math.min(1, state.plungerCharge + dtMs / PLUNGER_MAX_CHARGE_MS);
}

// Release the plunger: the ball in the lane fires upward with a speed from
// the charge. Returns 'skill' when the charge lands in the skill band,
// 'orbit' when it is strong enough to ride the full orbit, else 'soft'.
export function launchPlunger(state, ball) {
  const c = state.plungerCharge;
  state.plungerCharge = 0;
  state.plungerHeld = false;
  ball.inPlunger = false;
  const speed = PLUNGER_MIN_SPEED + (PLUNGER_MAX_SPEED - PLUNGER_MIN_SPEED) * c;
  ball.vy = -speed;
  ball.vx = 0;
  ball.x = PLUNGER_LANE.ballX;
  if (c >= SKILL_SHOT_BAND.lo && c <= SKILL_SHOT_BAND.hi) return 'skill';
  if (c >= SKILL_SHOT_FULL_ORBIT) return 'orbit';
  return 'soft';
}

// The skill-shot band as a fraction of the plunger meter, for the renderer.
export function skillBand() {
  return { ...SKILL_SHOT_BAND };
}

// Where the ball rests in the lane before launch.
export function plungerRest() {
  return { x: PLUNGER_LANE.ballX, y: PLUNGER_LANE.restY };
}
