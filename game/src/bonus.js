// bonus.js — the bonus countdown, game over and the high-score table.
// A game that can END: the last ball drains, the bonus counts down on
// screen with the arithmetic shown, the score is entered into the table,
// and the table shows the score still chasing the entry above it.

export const BONUS_PER_MISSION = 10000;
export const BONUS_PER_LOCK = 5000;
export const BONUS_PER_BALL_SAVED = 2500;

import { formatScore } from './scoring.js';
import { missionCount } from './state.js';

// Build the bonus lines for the ball-end count: each line is a cause with
// its value, and the lines add up to the total. The proof screen shows
// this arithmetic done on screen.
export function buildBonus(state) {
  const missions = missionCount(state);
  const lines = [
    { label: `MISSIONS ${missions}/6`, value: missions * BONUS_PER_MISSION },
    { label: `LOCKS ${state.locks}/3`, value: state.locks * BONUS_PER_LOCK },
    { label: `BALLS SAVED ${state.ballsSaved}`, value: state.ballsSaved * BONUS_PER_BALL_SAVED },
    { label: `COMBO BEST x${state.comboBest}`, value: state.comboBest * 500 },
  ];
  const base = lines.reduce((s, l) => s + l.value, 0);
  const total = base * state.multiplier;
  state.bonus = { base, multiplier: state.multiplier, total, lines };
  return state.bonus;
}

// Apply the counted bonus to the score.
export function applyBonus(state) {
  state.score += state.bonus.total;
  return state.bonus.total;
}

// End the game: insert the score into the high-score table, keep the top
// five, and report the rank the score reached (0 = not on the table).
export function endGame(state) {
  const entry = { name: 'YOU', score: state.score };
  const table = [...state.highScores, entry].sort((a, b) => b.score - a.score).slice(0, 5);
  state.highScores = table;
  const rank = table.indexOf(entry) + 1;
  state.phase = 'gameOver';
  return rank;
}

// Where the current score sits against the table: "4th, chasing 3rd".
export function chaseText(state) {
  const sorted = [...state.highScores].sort((a, b) => b.score - a.score);
  for (let i = 0; i < sorted.length; i++) {
    if (state.score >= sorted[i].score) {
      if (i === 0) return 'NEW HIGH SCORE — TOP OF THE TABLE';
      const above = sorted[i - 1];
      return `YOU ARE ${ordinal(i + 1)}, CHASING ${above.name} AT ${formatScore(above.score)}`;
    }
  }
  const last = sorted[sorted.length - 1];
  return `CHASING ${last.name} AT ${formatScore(last.score)}`;
}

function ordinal(n) {
  return n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;
}
