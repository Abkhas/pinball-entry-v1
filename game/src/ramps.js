// ramps.js — the two named ramps: VOLCANO (the jackpot ramp, crater mouth
// at the top of the table) and LAVA-FLOW (the multiplier ramp). A ramp is a
// drawn path with a mouth, lit lane arrows and a value — a label with no
// drawn path scores nothing, so the path IS the feature. A ball that enters
// a mouth with upward speed rides the path and exits with the ramp's
// velocity; riding the VOLCANO lights the JACKPOT, riding LAVA-FLOW steps
// the multiplier ladder.

export const RAMP_RIDE_MS = 850;
export const RAMP_LIT_ARMED = 1;
export const RAMP_LIT_JACKPOT = 2;

import { VOLCANO_RAMP, LAVA_FLOW_RAMP } from './table.js';
import { addPopup } from './state.js';

// Distance from a point to a ramp's mouth; entering means crossing the
// mouth circle while moving up the table.
function nearMouth(ball, ramp) {
  const d = Math.hypot(ball.x - ramp.mouth.x, ball.y - ramp.mouth.y);
  return d < 46 && ball.vy < -60;
}

// Start a ride: freeze the ball on the path, animate rampT 0..1 over
// RAMP_RIDE_MS, then release at the exit with the exit velocity.
export function tryEnterRamp(ball, ramp) {
  if (ball.onRamp || !nearMouth(ball, ramp)) return false;
  ball.onRamp = ramp;
  ball.rampT = 0;
  ball.rampFrom = { x: ball.x, y: ball.y };
  ball.vx = 0;
  ball.vy = 0;
  return true;
}

// Advance a riding ball along its ramp path (Catmull-Rom-free: piecewise
// linear through the path points, eased). Returns the ramp when the ride
// completes, else null.
export function updateRampRide(ball, dtMs) {
  if (!ball.onRamp) return null;
  const ramp = ball.onRamp;
  ball.rampT += dtMs / RAMP_RIDE_MS;
  if (ball.rampT >= 1) {
    ball.onRamp = null;
    ball.rampT = 0;
    ball.x = ramp.exit.x;
    ball.y = ramp.exit.y;
    ball.vx = ramp.exit.vx;
    ball.vy = ramp.exit.vy;
    return ramp;
  }
  const pts = [ball.rampFrom, ...ramp.path];
  const pos = pointAlong(pts, easeInOut(ball.rampT));
  ball.x = pos.x;
  ball.y = pos.y;
  return null;
}

function pointAlong(pts, t) {
  const n = pts.length - 1;
  const f = Math.max(0, Math.min(1, t)) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const u = f - i;
  return {
    x: pts[i].x + (pts[i + 1].x - pts[i].x) * u,
    y: pts[i].y + (pts[i + 1].y - pts[i].y) * u,
  };
}

function easeInOut(t) { return t * t * (3 - 2 * t); }

// Score a completed LAVA-FLOW ride: pay its value times the multiplier,
// light its insert, count it, and step the multiplier ladder. (A VOLCANO
// ride is a lock or a jackpot — modes.js decides that in main.js.)
export function scoreRampRide(state, ramp) {
  state.counts.ramps++;
  state.combo++;
  state.comboBest = Math.max(state.comboBest, state.combo);
  const value = ramp.value * state.multiplier;
  state.score += value;
  addPopup(state, ramp.exit.x, ramp.exit.y - 20, `+${value.toLocaleString('en-US')}`, '#ffd76a');
  state.flashes.ramp = ramp.name;
  state.flashes.rampT = 400;
  if (ramp === VOLCANO_RAMP) {
    // The VOLCANO ride is a lock or a jackpot, decided by modes.js in
    // main.js — scoreRampRide only ever pays the LAVA-FLOW ride. A VOLCANO
    // ride reaching here is a bug, so pay its face value and stop.
    return value;
  }
  state.rampLit.lava = RAMP_LIT_ARMED;
  state.multiplierProgress++;
  if (state.multiplierProgress >= 2 && state.multiplier < 5) {
    state.multiplier++;
    state.multiplierProgress = 0;
  }
  return value;
}

// Try both ramp mouths for a ball; returns the ramp entered or null.
export function tryEnterRamps(ball) {
  return tryEnterRamp(ball, VOLCANO_RAMP) ? VOLCANO_RAMP
    : tryEnterRamp(ball, LAVA_FLOW_RAMP) ? LAVA_FLOW_RAMP : null;
}
