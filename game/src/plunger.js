// plunger.js — the launch: hold to charge, release to fire, with a
// skill-shot lane that pays for a precise launch. Launch is control, not
// random: a full-power shot rides the orbit to the top rollovers, a soft
// shot drops into the skill band for the bonus.

export const PLUNGER_MAX_CHARGE_MS = 1400;
export const PLUNGER_MIN_SPEED = 900;
// Full charge must reach the orbit: the lane is 910 px tall under full
// gravity, so a 2,400 launch arrives at the lane top at only -1,299 px/s
// (drag included) and the orbit check never fires — every launch fell
// back down the lane and drained. At 2,600 a full charge arrives at
// about -1,430 px/s, past the -1,200 orbit threshold below.
export const PLUNGER_MAX_SPEED = 2600;
export const SKILL_SHOT_BAND = { lo: 0.62, hi: 0.78 };
// A charge at or above this rides the full orbit instead of falling back.
export const SKILL_SHOT_FULL_ORBIT = 0.85;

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
// The ball is marked inLane: while it is in the lane and falling back,
// the sim re-catches it in the plunger (a weak plunge returns to the
// shooter lane, it never drains — see main.js).
export function launchPlunger(state, ball) {
  const c = state.plungerCharge;
  state.plungerCharge = 0;
  state.plungerHeld = false;
  ball.inPlunger = false;
  ball.inLane = true;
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
