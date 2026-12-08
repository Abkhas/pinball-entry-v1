// targets.js — the drop-target bank C-I-N-D-E-R, the top rollover lanes
// and the orbit. Targets are progress you can SEE partway done: the bank
// reads C-I-N-D__ with two plates down, never all-or-nothing. Spelling the
// bank lights a mission and re-arms the lanes; lighting all three rollovers
// lights the VOLCANO ramp at jackpot value.

export const TARGET_BANK_VALUE = 5000;
export const BANK_COMPLETE_BONUS = 25000;
export const ROLLOVER_ALL_LIT_BONUS = 10000;

import { CINDER_BANK, ROLLOVERS, cinderPlateX } from './table.js';
import { addPopup, missionCount } from './state.js';
import { BALL_R } from './table.js';

// A plate is a vertical rectangle the ball hits from below or the side.
// Returns the plate index hit, or -1.
export function hitDropTarget(state, ball) {
  for (let i = 0; i < 6; i++) {
    if (state.dropBank[i]) continue;
    const x = cinderPlateX(i);
    const y = CINDER_BANK.y;
    const w = CINDER_BANK.plateW, h = CINDER_BANK.plateH;
    const cx = Math.max(x, Math.min(ball.x, x + w));
    const cy = Math.max(y, Math.min(ball.y, y + h));
    if (Math.hypot(ball.x - cx, ball.y - cy) < BALL_R) {
      // Push the ball out along the hit normal so it never rests in a plate.
      const dx = ball.x - cx, dy = ball.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      ball.x += (dx / d) * 2;
      ball.y += (dy / d) * 2;
      ball.vy = Math.abs(ball.vy) * 0.6 + 120;
      return i;
    }
  }
  return -1;
}

// Knock a plate down: pay its value, flash it, and check the bank. A full
// bank pays the completion bonus, lights the next mission and resets.
export function scoreDropTarget(state, i) {
  state.dropBank[i] = true;
  state.counts.targets++;
  state.combo++;
  const value = TARGET_BANK_VALUE * state.multiplier;
  state.score += value;
  state.flashes.target = i;
  state.flashes.targetT = 300;
  const x = cinderPlateX(i) + CINDER_BANK.plateW / 2;
  addPopup(state, x, CINDER_BANK.y - 14, `+${value.toLocaleString('en-US')}`, '#ff9a3c');
  if (state.dropBank.every(Boolean)) {
    state.score += BANK_COMPLETE_BONUS * state.multiplier;
    addPopup(state, 450, CINDER_BANK.y - 60, `BANK +${(BANK_COMPLETE_BONUS * state.multiplier).toLocaleString('en-US')}`, '#ffd76a');
    completeMission(state);
    state.dropBank = [false, false, false, false, false, false];
  }
  return value;
}

// Light the next unfinished mission in order. Returns its name or null.
export function completeMission(state) {
  for (let i = 0; i < 6; i++) {
    if (!state.missionsDone[i]) {
      state.missionsDone[i] = true;
      state.activeMission = Math.min(5, i + 1);
      return state.missionsDone;
    }
  }
  return null;
}

// Rollovers: a ball passing through a lane circle lights it. All three lit
// pays the bonus and lights the VOLCANO ramp at jackpot value.
export function updateRollovers(state, balls) {
  for (const ball of balls) {
    if (!ball.alive || ball.onRamp) continue;
    for (const lane of ROLLOVERS) {
      if (state.rollovers[lane.id]) continue;
      const d = Math.hypot(ball.x - lane.x, ball.y - lane.y);
      if (d < lane.r + BALL_R) {
        state.rollovers[lane.id] = true;
        const value = 1000 * state.multiplier;
        state.score += value;
        addPopup(state, lane.x, lane.y - 26, `+${value.toLocaleString('en-US')}`, '#7dd7ff');
        if (state.rollovers.every(Boolean)) {
          state.score += ROLLOVER_ALL_LIT_BONUS;
          state.rampLit.volcano = 2;
          addPopup(state, 450, 260, `ALL LANES +${ROLLOVER_ALL_LIT_BONUS.toLocaleString('en-US')}`, '#ffd76a');
          state.rollovers = [false, false, false];
        }
      }
    }
  }
}

// The bank as a string for the HUD: "C-I-N-D__" — letters down are dashes.
export function bankString(state) {
  return 'CINDER'.split('').map((ch, i) => (state.dropBank[i] ? ch : '—')).join('');
}
