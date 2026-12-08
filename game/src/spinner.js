// spinner.js — the EMBER WHEEL: a spinning bar in the mid-table that the
// ball strikes and spins. The wheel is a real rotating capsule the physics
// collides against (segment + hub circle), so the art and the sim cannot
// disagree: what the renderer draws at this angle is what the ball hits.
// Each strike pays SPINNER_VALUE times the multiplier, counts a spin and
// spins the wheel up; the wheel decays back to a slow idle turn. The
// wheel is the table's spinner analogue — a shot worth aiming for that no
// bumper can replace — and the visible spin count is one more meter the
// proof screen can show.

export const SPINNER_VALUE = 500;
export const SPINNER_HALF_LEN = 30;
export const SPINNER_HUB_R = 8;
export const SPINNER_IDLE_VEL = 0.35;
export const SPINNER_HIT_VEL = 7;
export const SPINNER_HIT_COOLDOWN_MS = 300;

import { SPINNER } from './table.js';
import { collideCircle, collideSegment } from './physics.js';
import { addPopup } from './state.js';

export function createSpinner() {
  return { angle: 0.6, spinVel: SPINNER_IDLE_VEL, spins: 0, lastHitMs: -10000 };
}

// Bar endpoints from the current angle: a rotating capsule, 60 px long.
export function spinnerEndpoints(spinner) {
  const dx = Math.cos(spinner.angle) * SPINNER_HALF_LEN;
  const dy = Math.sin(spinner.angle) * SPINNER_HALF_LEN;
  return { ax: SPINNER.x - dx, ay: SPINNER.y - dy, bx: SPINNER.x + dx, by: SPINNER.y + dy };
}

// Advance the wheel: it spins on its own momentum, decays toward the
// slow idle turn, never stops dead — a dead wheel reads as decoration.
export function updateSpinner(spinner, dtMs) {
  spinner.angle += spinner.spinVel * (dtMs / 1000);
  const decay = Math.pow(0.4, dtMs / 1000);
  spinner.spinVel = SPINNER_IDLE_VEL + (spinner.spinVel - SPINNER_IDLE_VEL) * decay;
}

// Resolve every live ball against the spinning bar and its hub. On a
// hit: deflect the ball, kick it with the bar's surface speed, pay the
// spin, count it, spin the wheel up. Returns the spinner on a hit.
export function hitSpinner(state, spinner, balls, timeMs) {
  if (timeMs - spinner.lastHitMs < SPINNER_HIT_COOLDOWN_MS) return null;
  const e = spinnerEndpoints(spinner);
  let hit = null;
  for (const ball of balls) {
    if (!ball.alive || ball.onRamp) continue;
    const struckBar = collideSegment(ball, e.ax, e.ay, e.bx, e.by, 0.9);
    const struckHub = !struckBar && collideCircle(ball, SPINNER.x, SPINNER.y, SPINNER_HUB_R, 0.9);
    if (struckBar || struckHub) {
      // The bar's surface moves: add a tangential kick along the spin.
      const tx = -Math.sin(spinner.angle), ty = Math.cos(spinner.angle);
      ball.vx += tx * spinner.spinVel * 40;
      ball.vy += ty * spinner.spinVel * 40;
      spinner.spinVel = Math.min(spinner.spinVel + SPINNER_HIT_VEL, 14);
      spinner.lastHitMs = timeMs;
      spinner.spins++;
      state.counts.spins++;
      const value = SPINNER_VALUE * state.multiplier;
      state.score += value;
      addPopup(state, SPINNER.x, SPINNER.y - 52, `+${value}`, '#ffd76a');
      hit = spinner;
    }
  }
  return hit;
}
