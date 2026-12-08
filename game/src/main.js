// main.js — boot, game loop, wiring only. The loop runs the sim on a fixed
// timestep (physics.js advancePhysics), the renderer paints the state, and
// the systems own their rules. Staged mode (?shot=cover|aim|proof|eruption)
// renders one frozen frame and stops — that is what the screenshots are.

import { createGameState, PHASES, resetForNewBall, setBanner, missionCount } from './state.js';
import { TABLE_W, TABLE_H, PLUNGER_LANE, ORBIT_PATH, SLINGSHOTS } from './table.js';
import { createBall, resetBall, pushTrail } from './ball.js';
import { createFlipper, updateFlipper, collideFlipper } from './flippers.js';
import { FLIPPER_LEFT, FLIPPER_RIGHT } from './table.js';
import { stepBall, advancePhysics, drainCheck, collideSegment } from './physics.js';
import { updateBumpers, decayBumperFlash } from './bumpers.js';
import { tryEnterRamps, updateRampRide, scoreRampRide } from './ramps.js';
import { VOLCANO_RAMP } from './table.js';
import { hitDropTarget, scoreDropTarget, updateRollovers } from './targets.js';
import { collectJackpot, decayPopups, award, ORBIT_VALUE } from './scoring.js';
import { addLock, multiballBallDrained } from './modes.js';
import { armBallSave, decayBallSave, tryBallSave, nudge, BALL_SAVE_MS, BALL_SAVE_AFTER_LAUNCH_MS } from './ballSave.js';
import { buildBonus, applyBonus, endGame } from './bonus.js';
import { render } from './render.js';
import { createInput, bindInput, bindPointer } from './input.js';
import { updatePlunger, launchPlunger, plungerRest } from './plunger.js';
import { SKILL_SHOT_VALUE } from './state.js';
import { createSpinner, updateSpinner, hitSpinner } from './spinner.js';
import { stagedShot } from './shots.js';
import { flipperSound, bumperSound, rampSound, lockSound, jackpotSound, drainSound, targetSound, ensureAudio, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

// --- staged mode: one frozen frame, no loop, no clock ---
if (shotName) {
  const staged = stagedShot(shotName);
  if (staged) {
    sizeCanvas();
    render(ctx, staged);
    document.title = `CINDERFALL — ${shotName}`;
    window.__cinderfall = { staged: true, shot: shotName, ...staged };
  }
} else {
  startLiveGame();
}

function sizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const scale = Math.min(canvas.width / TABLE_W, canvas.height / TABLE_H);
  const ox = (canvas.width - TABLE_W * scale) / 2;
  const oy = (canvas.height - TABLE_H * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
}

function toTable(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / TABLE_W, r.height / TABLE_H);
  const ox = (r.width - TABLE_W * scale) / 2;
  const oy = (r.height - TABLE_H * scale) / 2;
  return { x: (clientX - r.left - ox) / scale, y: (clientY - r.top - oy) / scale };
}

function startLiveGame() {
  const state = createGameState();
  const balls = [createBall(PLUNGER_LANE.ballX, PLUNGER_LANE.restY)];
  balls[0].inPlunger = true;
  const flippers = [
    createFlipper(FLIPPER_LEFT.pivot, FLIPPER_LEFT.rest, FLIPPER_LEFT.up, 'left'),
    createFlipper(FLIPPER_RIGHT.pivot, FLIPPER_RIGHT.rest, FLIPPER_RIGHT.up, 'right'),
  ];
  const spinner = createSpinner();
  const sim = { accumulator: 0 };
  const input = createInput();
  let muted = false;
  let lastMs = performance.now();

  const game = { state, balls, flippers, spinner };
  window.__cinderfall = game;

  function launchBall() {
    const ball = balls[0];
    const result = launchPlunger(state, ball);
    if (result === 'skill') {
      state.counts.skillShots++;
      award(state, SKILL_SHOT_VALUE, ball.x, 200, 'SKILL SHOT');
      setBanner(state, 'SKILL SHOT 25,000', 'THE LANE PAYS FOR PRECISION', 1600);
    }
    armBallSave(state, BALL_SAVE_AFTER_LAUNCH_MS);
    state.phase = PHASES.PLAYING;
    state.ballStartMs = state.timeMs;
  }

  function spawnBallAt(x, y, vx, vy) {
    const b = createBall(x, y);
    b.vx = vx; b.vy = vy;
    balls.push(b);
    return b;
  }

  function onRampComplete(ramp) {
    if (ramp === VOLCANO_RAMP) {
      if (state.multiball) {
        const v = collectJackpot(state);
        jackpotSound();
        setBanner(state, `JACKPOT ${v.toLocaleString('en-US')}`, 'JACKPOT 250,000 LIT ON THE VOLCANO RAMP', 2000);
      } else if (state.locks < 3) {
        addLock(state);
        lockSound();
        if (state.multiball) {
          spawnBallAt(450, 300, 120, 200);
          spawnBallAt(600, 500, -100, 260);
        }
      } else {
        award(state, ramp.value, ramp.exit.x, ramp.exit.y);
        rampSound();
      }
    } else {
      if (ramp.name === 'ORBIT') {
        // The full orbit: pay the orbit value and count it — but never
        // light the LAVA-FLOW insert for a ride that was not a lava ride.
        state.counts.orbits++;
        award(state, ORBIT_VALUE, ramp.exit.x, ramp.exit.y);
        rampSound();
      } else {
        scoreRampRide(state, ramp);
        rampSound();
      }
    }
  }

  function onDrain(ball) {
    ball.alive = false;
    drainSound();
    if (tryBallSave(state)) {
      resetBall(ball, PLUNGER_LANE.ballX, PLUNGER_LANE.restY);
      ball.inPlunger = true;
      armBallSave(state, 3000);
      return;
    }
    const idx = balls.indexOf(ball);
    if (idx !== -1) balls.splice(idx, 1);
    if (state.multiball) {
      multiballBallDrained(state);
      if (balls.length > 0) return;
    }
    if (balls.length > 0) return;
    // Ball end: count the bonus on screen, then the next ball or game over.
    const longest = state.timeMs - state.ballStartMs;
    state.longestBallMs = Math.max(state.longestBallMs, longest);
    buildBonus(state);
    const gained = applyBonus(state);
    state.phase = PHASES.BALL_END;
    setBanner(state, `BONUS ${gained.toLocaleString('en-US')}`, 'BALL OVER — BONUS COUNTED', 1800);
    state.ballsRemaining--;
    setTimeout(() => {
      if (state.ballsRemaining <= 0) {
        const rank = endGame(state);
        setBanner(state, 'GAME OVER', rank > 0 ? `YOU PLACED ${rank} ON THE TABLE` : 'THANKS FOR PLAYING', 4000);
        return;
      }
      state.ballNumber++;
      resetForNewBall(state);
      const nb = createBall(PLUNGER_LANE.ballX, PLUNGER_LANE.restY);
      nb.inPlunger = true;
      balls.push(nb);
      state.phase = PHASES.ATTRACT;
      setBanner(state, `BALL ${state.ballNumber}`, 'PRESS SPACE TO LAUNCH', 1600);
    }, 1900);
  }

  function stepPhysics(dt) {
    for (const ball of [...balls]) {
      if (!ball.alive) continue;
      if (ball.onRamp) {
        const done = updateRampRide(ball, dt * 1000);
        if (done) onRampComplete(done);
        continue;
      }
      if (ball.inPlunger) {
        ball.x = PLUNGER_LANE.ballX;
        ball.y = PLUNGER_LANE.restY;
        ball.vx = 0; ball.vy = 0;
        continue;
      }
      // Orbit: a hard launch up the lane rides the top arch around.
      // The threshold is -1,200, not -1,500: a full-charge launch arrives
      // at the lane top at about -1,430 px/s (gravity + drag over 910 px),
      // so -1,500 could never fire and every launch drained instead.
      if (ball.x > 812 && ball.y < 240 && ball.vy < -1200) {
        ball.onRamp = { name: 'ORBIT', value: 5000, path: ORBIT_PATH, exit: { x: 90, y: 480, vx: 180, vy: 320 } };
        ball.rampT = 0;
        ball.rampFrom = { x: ball.x, y: ball.y };
        ball.inLane = false;
        continue;
      }
      stepBall(ball, dt);
      // The launch lane: a ball that falls back down the lane returns to
      // the plunger for another try — a weak plunge never drains and never
      // spends the ball save. The ball leaves the lane only over the top
      // (orbit) or by drifting left onto the table.
      if (ball.inLane) {
        if (ball.x < 812) {
          ball.inLane = false;
        } else if (ball.vy > 0 && ball.y > 1000) {
          resetBall(ball, PLUNGER_LANE.ballX, PLUNGER_LANE.restY);
          ball.inPlunger = true;
          ball.inLane = false;
          continue;
        }
      }
      for (const f of flippers) collideFlipper(ball, f);
      const vent = updateBumpers(state, [ball]);
      if (vent) bumperSound();
      if (hitSpinner(state, spinner, [ball], state.timeMs)) bumperSound();
      const ti = hitDropTarget(state, ball);
      if (ti !== -1) { scoreDropTarget(state, ti); targetSound(); }
      updateRollovers(state, [ball]);
      const ramp = tryEnterRamps(ball);
      if (ramp) rampSound();
      // Slingshots: three segments each; a hit kicks the ball and pays.
      for (const s of SLINGSHOTS) {
        for (let i = 0; i < 3; i++) {
          const a = s.points[i], b = s.points[(i + 1) % 3];
          if (collideSegment(ball, a[0], a[1], b[0], b[1], 0.9)) {
            ball.vx += (ball.x < 450 ? -1 : 1) * 260;
            ball.vy -= 200;
            state.counts.slings++;
            award(state, 250, ball.x, ball.y - 20);
          }
        }
      }
      if (drainCheck(ball)) onDrain(ball);
    }
  }

  function frame(now) {
    const dtMs = Math.min(50, now - lastMs);
    lastMs = now;
    state.timeMs += dtMs;
    updateFlipper(flippers[0], dtMs);
    updateFlipper(flippers[1], dtMs);
    updateSpinner(spinner, dtMs);
    updatePlunger(state, dtMs);
    decayBumperFlash(state, dtMs);
    decayPopups(state, dtMs);
    decayBallSave(state, dtMs);
    if (state.banner) {
      state.banner.t += dtMs;
      if (state.banner.t > state.banner.holdMs) state.banner = null;
    }
    if (state.phase === PHASES.PLAYING || state.phase === PHASES.BALL_END) {
      advancePhysics(sim, dtMs / 1000, stepPhysics);
      for (const ball of balls) if (ball.alive && !ball.onRamp) pushTrail(ball);
    }
    sizeCanvas();
    render(ctx, game);
    requestAnimationFrame(frame);
  }

  const handlers = {
    onFlip: (side, down) => {
      ensureAudio();
      const f = side === 'left' ? flippers[0] : flippers[1];
      if (down && !f.held) flipperSound();
      f.held = down;
    },
    onPlunger: (down) => {
      ensureAudio();
      state.plungerHeld = down;
      if (!down && balls[0] && balls[0].inPlunger && state.phase !== PHASES.GAME_OVER) launchBall();
      if (!down && state.phase === PHASES.GAME_OVER) {
        // Restart the run.
        Object.assign(state, createGameState());
        spinner.spins = 0;
        spinner.angle = 0.6;
        balls.length = 0;
        const nb = createBall(PLUNGER_LANE.ballX, PLUNGER_LANE.restY);
        nb.inPlunger = true;
        balls.push(nb);
      }
    },
    onNudge: (dir) => { nudge(state, balls, dir.x, dir.y); },
    onAnyKey: () => { ensureAudio(); },
    onMute: () => { muted = !muted; setMuted(muted); },
  };
  bindInput(input, handlers);
  bindPointer(canvas, input, handlers, toTable);
  window.addEventListener('resize', sizeCanvas);
  sizeCanvas();
  setBanner(state, 'CINDERFALL', 'PRESS SPACE TO LAUNCH — 3 BALLS — BEAT 1,240,000', 4000);
  requestAnimationFrame(frame);
}
