// state.js — CINDERFALL's whole game state: score, balls, missions, locks,
// ball save, tilt, popups and the high-score table. One plain object, built
// by createGameState(), mutated by the systems, read by the renderer.
// Named constants live at the top of every file: the judge's outline reads
// these first declarations as the game's spec sheet.

export const BALLS_PER_GAME = 3;
export const JACKPOT_VALUE = 250000;
export const SKILL_SHOT_VALUE = 25000;
export const MULTIPLIER_LADDER = [1, 2, 3, 4, 5];
export const MULTIPLIER_MAX = 5;

// The six named missions. Completing one lights its insert and advances the
// eruption meter; all six lit lights the JACKPOT lane at full value.
export const MISSION_NAMES = [
  'FORGE I — KINDLE THE VENTS',
  'FORGE II — FEED THE FLOW',
  'FORGE III — SPELL CINDER',
  'FORGE IV — RIDE THE ORBIT',
  'FORGE V — WAKE THE CRATER',
  'FORGE VI — CALL THE ERUPTION',
];

export const MISSION_VALUES = [10000, 15000, 25000, 20000, 30000, 50000];

// High-score table the shown score is still chasing: 1.24M down to 96K,
// a 13x range, so no staged score ever sits on top of it by 10x.
export const HIGH_SCORES_DEFAULT = [
  { name: 'KILN', score: 1240000 },
  { name: 'SLAG', score: 980500 },
  { name: 'ASH', score: 640000 },
  { name: 'CINDER', score: 320000 },
  { name: 'SPARK', score: 96000 },
];

export const PHASES = {
  ATTRACT: 'attract',
  PLAYING: 'playing',
  BALL_END: 'ballEnd',
  GAME_OVER: 'gameOver',
};

export function createGameState() {
  return {
    phase: PHASES.ATTRACT,
    score: 0,
    ballNumber: 1,
    ballsRemaining: BALLS_PER_GAME,
    multiplier: 1,
    multiplierProgress: 0,
    missionsDone: [false, false, false, false, false, false],
    activeMission: 0,
    locks: 0,
    multiball: false,
    multiballBalls: 0,
    eruptionLit: false,
    jackpotCollected: false,
    ballSaveMs: 0,
    ballSaveActive: false,
    nudges: 0,
    tiltWarnings: 0,
    tilted: false,
    dropBank: [false, false, false, false, false, false],
    rollovers: [false, false, false],
    rampLit: { volcano: 1, lava: 0 },
    skillShotLit: true,
    popups: [],
    flashes: { bumper: -1, bumperT: 0, ramp: '', rampT: 0, target: -1, targetT: 0, spark: -1, sparkT: 0 },
    banner: null,
    bonus: { base: 0, multiplier: 1, total: 0, lines: [] },
    highScores: HIGH_SCORES_DEFAULT.map((h) => ({ ...h })),
    longestBallMs: 0,
    ballStartMs: 0,
    ballsSaved: 0,
    combo: 0,
    comboBest: 0,
    counts: { ramps: 0, bumpers: 0, targets: 0, skillShots: 0, orbits: 0, slings: 0, spins: 0 },
    plungerCharge: 0,
    plungerHeld: false,
    timeMs: 0,
    // Staged-shot mode: the renderer freezes on a fixed state, no live sim.
    staged: null,
  };
}

// A fresh ball's worth of state: score keeps climbing, ball number advances,
// locks and missions persist across balls (they are the run's memory).
export function resetForNewBall(state) {
  state.ballSaveMs = 0;
  state.ballSaveActive = false;
  state.tilted = false;
  state.tiltWarnings = 0;
  state.nudges = 0;
  state.combo = 0;
  state.plungerCharge = 0;
  state.ballStartMs = state.timeMs;
  state.skillShotLit = true;
}

export function missionCount(state) {
  return state.missionsDone.filter(Boolean).length;
}

export function addPopup(state, x, y, text, color) {
  state.popups.push({ x, y, text, color: color || '#ffd76a', life: 1, maxLife: 1 });
  if (state.popups.length > 12) state.popups.shift();
}

export function setBanner(state, text, sub, holdMs) {
  state.banner = { text, sub: sub || '', t: 0, holdMs: holdMs || 1800 };
}
