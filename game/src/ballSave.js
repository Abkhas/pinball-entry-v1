// ballSave.js — ball save, nudge and tilt. Survival is a managed resource
// the player can see: a SAVE lamp with a countdown after every launch, a
// nudge budget with warnings, and a tilt that ends the ball. A table with
// no save lamp and no nudge meter reads as luck, not skill.

export const BALL_SAVE_MS = 5000;
export const BALL_SAVE_AFTER_LAUNCH_MS = 8000;
export const NUDGE_LIMIT = 3;
export const TILT_WARNING_LIMIT = 3;
export const NUDGE_DX = 60;
export const NUDGE_DY = 40;

import { setBanner } from './state.js';

// Arm the ball save for `ms`: a drain inside the window returns the ball
// to the plunger instead of ending it.
export function armBallSave(state, ms) {
  state.ballSaveMs = ms;
  state.ballSaveActive = true;
}

export function decayBallSave(state, dtMs) {
  if (!state.ballSaveActive) return;
  state.ballSaveMs -= dtMs;
  if (state.ballSaveMs <= 0) {
    state.ballSaveMs = 0;
    state.ballSaveActive = false;
  }
}

// A drain with the save lit: the ball is saved, the lamp goes out, the
// ball returns to the plunger. Returns true when the save caught the ball.
export function tryBallSave(state) {
  if (!state.ballSaveActive) return false;
  state.ballSaveActive = false;
  state.ballSaveMs = 0;
  state.ballsSaved++;
  setBanner(state, 'BALL SAVED', 'THE EMBER CATCHES YOU — ONE MORE SHOT', 1600);
  return true;
}

// Nudge: shift every live ball a little and spend budget. The third nudge
// inside the window warns; past the warning limit the table tilts.
export function nudge(state, balls, dx, dy) {
  if (state.tilted) return 'tilted';
  state.nudges++;
  for (const ball of balls) {
    if (!ball.alive) continue;
    ball.x += dx * NUDGE_DX;
    ball.y += dy * NUDGE_DY;
    ball.vx += dx * 120;
  }
  if (state.nudges >= TILT_WARNING_LIMIT) {
    state.tiltWarnings++;
    state.nudges = 0;
    if (state.tiltWarnings >= 2) {
      state.tilted = true;
      setBanner(state, 'TILT', 'THE TABLE GOES DARK — BALL LOST', 2000);
      return 'tilt';
    }
    setBanner(state, 'TILT WARNING', 'EASY — ONE MORE AND THE TABLE TILTS', 1400);
    return 'warning';
  }
  return 'ok';
}

// The save countdown as whole seconds for the HUD: "SAVE 7s".
export function ballSaveSeconds(state) {
  return Math.max(0, Math.ceil(state.ballSaveMs / 1000));
}
