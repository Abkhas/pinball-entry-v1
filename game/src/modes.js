// modes.js — missions, locks and ERUPTION multiball. The consequence
// cascade: ramp rides light the multiplier, the multiplier raises bumper
// value, bumper hits feed the eruption meter, three locks open multiball,
// multiball lights the JACKPOT at 5x. Locks persist across balls; the
// multiball shot is a state only sustained play reaches.

export const LOCKS_NEEDED = 3;
export const ERUPTION_BALLS = 3;
export const LOCK_VALUE = 10000;
export const MISSION_LOCK_FEED = 1;

import { addPopup, setBanner, missionCount } from './state.js';

// A lock: the ball drops into a lock hole (here: the crater after three
// VOLCANO rides with the ramp lit). Each lock pays and lights one pip.
// The third lock opens ERUPTION multiball immediately.
export function addLock(state) {
  if (state.locks >= LOCKS_NEEDED || state.multiball) return false;
  state.locks++;
  const value = LOCK_VALUE * state.multiplier;
  state.score += value;
  addPopup(state, 255, 320, `LOCK ${state.locks}/${LOCKS_NEEDED} +${value.toLocaleString('en-US')}`, '#ffd76a');
  if (state.locks >= LOCKS_NEEDED) startMultiball(state);
  return true;
}

// ERUPTION multiball: three balls live, JACKPOT 250,000 lit on the VOLCANO
// ramp, multiplier ladder at x5, ball save running. The caller spawns the
// extra balls.
export function startMultiball(state) {
  state.multiball = true;
  state.multiballBalls = ERUPTION_BALLS;
  state.eruptionLit = true;
  state.multiplier = 5;
  state.ballSaveMs = 8000;
  state.ballSaveActive = true;
  setBanner(state, 'ERUPTION — MULTIBALL', 'JACKPOT LIT AT 5x ON THE VOLCANO RAMP', 2400);
}

// One multiball ball drained: the mode survives while two balls remain.
// When the last multiball ball drains, the mode ends and locks reset.
export function multiballBallDrained(state) {
  if (!state.multiball) return;
  state.multiballBalls--;
  if (state.multiballBalls <= 1) {
    state.multiball = false;
    state.multiballBalls = 0;
    state.locks = 0;
    state.eruptionLit = false;
    state.rampLit.volcano = 1;
  }
}

// Mission progress: each completed mission feeds one lock pip's worth of
// eruption meter (see targets.js completeMission). Six missions done with
// three locks lights the eruption on the next VOLCANO ride.
export function missionProgressText(state) {
  return `MISSIONS ${missionCount(state)}/6`;
}

export function locksText(state) {
  return `LOCK ${state.locks}/${LOCKS_NEEDED}`;
}
