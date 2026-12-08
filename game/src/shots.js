// shots.js — the four staged screenshots: one consistent save state, one
// game's story. The numbers are exact and staged deterministically — no
// randomness, no clock — so re-captures are byte-identical and every number
// agrees across shots. Score 128,400 -> 308,000 -> 512,000 -> 812,900;
// ball 1 -> 2 -> 2 -> 3; multiplier x2 -> x3 -> x4 -> x5; the multiball
// shot carries the biggest jump (the JACKPOT, 250,000).

import { createGameState, PHASES } from './state.js';
import { createBall, setStagedTrail } from './ball.js';
import { createFlipper } from './flippers.js';
import { FLIPPER_LEFT, FLIPPER_RIGHT } from './table.js';

export const SHOT_NAMES = ['cover', 'aim', 'proof', 'eruption'];

// Shared base: the same run, the same table, the same high-score table.
// Each shot then moves the story forward — never backward.
function baseState() {
  const s = createGameState();
  s.phase = PHASES.PLAYING;
  s.highScores = [
    { name: 'KILN', score: 1240000 },
    { name: 'SLAG', score: 980500 },
    { name: 'ASH', score: 640000 },
    { name: 'YOU', score: 0 },
    { name: 'CINDER', score: 320000 },
    { name: 'SPARK', score: 96000 },
  ];
  return s;
}

function flippersFor(leftAngle, rightAngle, leftHeld, rightHeld) {
  const l = createFlipper(FLIPPER_LEFT.pivot, FLIPPER_LEFT.rest, FLIPPER_LEFT.up, 'left');
  const r = createFlipper(FLIPPER_RIGHT.pivot, FLIPPER_RIGHT.rest, FLIPPER_RIGHT.up, 'right');
  l.angle = leftAngle; r.angle = rightAngle;
  l.held = leftHeld; r.held = rightHeld;
  return [l, r];
}

// Shot 1 — COVER. Full table, ball mid-flight toward the lit VOLCANO ramp,
// left flipper snapped up, a bumper flashing "+250", JACKPOT lit on the
// volcano ramp, score 128,400, BALL 1/3, multiplier x2.
export function stagedCover() {
  const state = baseState();
  state.score = 128400;
  state.ballNumber = 1;
  state.ballsRemaining = 3;
  state.multiplier = 2;
  state.missionsDone = [true, false, false, false, false, false];
  state.activeMission = 1;
  state.locks = 0;
  state.dropBank = [true, true, true, true, false, false];
  state.rollovers = [true, false, false];
  state.rampLit = { volcano: 2, lava: 0 };
  state.combo = 4;
  state.counts = { ramps: 1, bumpers: 22, targets: 4, skillShots: 0, orbits: 0, slings: 2 };
  state.flashes.bumper = 0;
  state.flashes.bumperT = 200;
  state.popups = [{ x: 300, y: 420, text: '+250', color: '#ffb347', life: 0.8, maxLife: 1 }];
  const ball = createBall(280, 560);
  ball.vx = -120; ball.vy = -420;
  setStagedTrail(ball, [[432, 1050], [390, 930], [340, 810], [300, 680]]);
  const flippers = flippersFor(FLIPPER_LEFT.up, FLIPPER_RIGHT.rest, true, false);
  return { state, balls: [ball], flippers };
}

// Shot 2 — AIM / CONTROL. Left flipper caught mid-snap, ball just leaving
// the tip toward the lit LAVA-FLOW arrow, drop bank half-down, skill lane
// lit, ball save counting down, "+5,000" frozen mid-rise. 308,000, BALL 2/3, x3.
export function stagedAim() {
  const state = baseState();
  state.score = 308000;
  state.ballNumber = 2;
  state.ballsRemaining = 2;
  state.multiplier = 3;
  state.missionsDone = [true, true, false, false, false, false];
  state.activeMission = 2;
  state.locks = 1;
  state.dropBank = [true, true, true, true, true, false];
  state.rollovers = [true, true, false];
  state.rampLit = { volcano: 1, lava: 1 };
  state.skillShotLit = true;
  state.ballSaveActive = true;
  state.ballSaveMs = 7000;
  state.combo = 6;
  state.comboBest = 6;
  state.counts = { ramps: 3, bumpers: 48, targets: 5, skillShots: 1, orbits: 1, slings: 4 };
  state.popups = [{ x: 500, y: 1010, text: '+5,000', color: '#ffd76a', life: 0.85, maxLife: 1 }];
  state.aimGuide = { x1: 455, y1: 1065, x2: 665, y2: 640 };
  const ball = createBall(455, 1065);
  ball.vx = 260; ball.vy = -380;
  setStagedTrail(ball, [[428, 1092], [438, 1080], [447, 1072]]);
  const flippers = flippersFor(-0.1, FLIPPER_RIGHT.rest, true, false);
  return { state, balls: [ball], flippers };
}

// Shot 3 — PROOF. The big-number panel over the dimmed table: score,
// multiplier ladder, missions with names, shot counts, the bonus arithmetic
// done on screen (48,500 x 4 = 194,000), and the high-score table with YOU
// 4th chasing 3rd. 512,000, BALL 2/3, x4, MISSIONS 3/6, LOCK 2/3.
export function stagedProof() {
  const state = baseState();
  state.score = 512000;
  state.ballNumber = 2;
  state.ballsRemaining = 2;
  state.multiplier = 4;
  state.multiplierProgress = 1;
  state.missionsDone = [true, true, true, false, false, false];
  state.activeMission = 3;
  state.locks = 2;
  state.dropBank = [true, true, true, true, true, true];
  state.rollovers = [true, true, true];
  state.rampLit = { volcano: 2, lava: 1 };
  state.ballsSaved = 2;
  state.comboBest = 7;
  state.longestBallMs = 48000;
  state.counts = { ramps: 4, bumpers: 60, targets: 3, skillShots: 1, orbits: 2, slings: 6 };
  state.proof = true;
  state.bonus = {
    base: 48500,
    multiplier: 4,
    total: 194000,
    lines: [
      { label: 'MISSIONS 3/6', value: 30000 },
      { label: 'LOCKS 2/3', value: 10000 },
      { label: 'BALLS SAVED 2', value: 5000 },
      { label: 'COMBO BEST x7', value: 3500 },
    ],
  };
  state.highScores = [
    { name: 'KILN', score: 1240000 },
    { name: 'SLAG', score: 980500 },
    { name: 'ASH', score: 640000 },
    { name: 'YOU', score: 512000 },
    { name: 'CINDER', score: 320000 },
    { name: 'SPARK', score: 96000 },
  ];
  const ball = createBall(450, 500);
  ball.vx = 0; ball.vy = 0;
  setStagedTrail(ball, []);
  const flippers = flippersFor(FLIPPER_LEFT.rest, FLIPPER_RIGHT.rest, false, false);
  return { state, balls: [ball], flippers };
}

// Shot 4 — ERUPTION MULTIBALL. Two balls live in different states, JACKPOT
// lit at 5x, LOCK 3/3 complete, ball save running, bonus countdown visible.
// 812,900, BALL 3/3, x5: 512,000 + JACKPOT 250,000 + 50,900 multiball bonus.
export function stagedEruption() {
  const state = baseState();
  state.score = 812900;
  state.ballNumber = 3;
  state.ballsRemaining = 1;
  state.multiplier = 5;
  state.missionsDone = [true, true, true, true, false, false];
  state.activeMission = 4;
  state.locks = 3;
  state.multiball = true;
  state.multiballBalls = 2;
  state.eruptionLit = true;
  state.jackpotCollected = true;
  state.dropBank = [true, true, true, true, false, false];
  state.rollovers = [true, false, true];
  state.rampLit = { volcano: 2, lava: 1 };
  state.ballSaveActive = true;
  state.ballSaveMs = 5000;
  state.ballsSaved = 2;
  state.combo = 9;
  state.comboBest = 9;
  state.counts = { ramps: 9, bumpers: 96, targets: 8, skillShots: 1, orbits: 3, slings: 9 };
  state.banner = { text: 'ERUPTION — MULTIBALL', sub: 'JACKPOT 250,000 LIT ON THE VOLCANO RAMP', t: 1000, holdMs: 2400 };
  state.popups = [
    { x: 255, y: 150, text: 'JACKPOT 250,000', color: '#ffe9a8', life: 0.9, maxLife: 1 },
    { x: 600, y: 440, text: '+50,900', color: '#ffd76a', life: 0.8, maxLife: 1 },
  ];
  state.showBonusStrip = true;
  state.bonus = { base: 12500, multiplier: 3, total: 37500, lines: [] };
  const ball1 = createBall(300, 400);
  ball1.vx = 180; ball1.vy = -520;
  setStagedTrail(ball1, [[255, 260], [270, 300], [282, 345], [292, 375]]);
  const ball2 = createBall(360, 1078);
  ball2.vx = 0; ball2.vy = 0;
  setStagedTrail(ball2, [[330, 1095], [345, 1088]]);
  const flippers = flippersFor(FLIPPER_LEFT.up, FLIPPER_RIGHT.rest, true, false);
  return { state, balls: [ball1, ball2], flippers };
}

// Build the staged frame for `?shot=cover|aim|proof|eruption`. Returns null
// for a live game (no ?shot= param).
export function stagedShot(name) {
  if (name === 'cover') return stagedCover();
  if (name === 'aim') return stagedAim();
  if (name === 'proof') return stagedProof();
  if (name === 'eruption') return stagedEruption();
  return null;
}
