// ball.js — the ball: position, velocity, weight, motion trail and drop
// shadow. The trail is the sim's memory — three fading ghosts along a
// curved path prove the ball has velocity history, not a teleported dot.
// The shadow, displaced down-right, gives the ball volume on the table.

export const BALL_TRAIL_LEN = 14;
export const BALL_SHADOW_DX = 4;
export const BALL_SHADOW_DY = 5;
export const BALL_LAUNCH_SPEED = 2350;

export function createBall(x, y) {
  return {
    x, y, vx: 0, vy: 0,
    trail: [],
    onRamp: null,      // ramp object while riding a ramp, else null
    rampT: 0,          // 0..1 progress along the ramp path
    rampFrom: null,    // path point where the ride started
    inPlunger: false,  // ball sits in the launch lane
    inLane: false,     // ball is travelling up/down the launch lane
    alive: true,
    spawnMs: 0,
  };
}

export function resetBall(ball, x, y) {
  ball.x = x; ball.y = y; ball.vx = 0; ball.vy = 0;
  ball.trail = [];
  ball.onRamp = null;
  ball.rampT = 0;
  ball.inPlunger = false;
  ball.inLane = false;
  ball.alive = true;
}

// Record the ball's position each frame for the trail; keep the last
// BALL_TRAIL_LEN samples so the renderer can fade them along the path.
export function pushTrail(ball) {
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > BALL_TRAIL_LEN) ball.trail.shift();
}

// A staged trail for a screenshot: ghosts along a curved path behind the
// ball, so a frozen frame still reads as motion. Points are given oldest
// first; the renderer fades them in order.
export function setStagedTrail(ball, points) {
  ball.trail = points.map((p) => ({ x: p[0], y: p[1] }));
}

// Ball speed in px/s — the HUD's "weight" readout and the combo logic use it.
export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

// True when the ball is moving slowly enough to cradle on a flipper.
export function ballIsCradled(ball, flipperTip) {
  if (!flipperTip) return false;
  const d = Math.hypot(ball.x - flipperTip.x, ball.y - flipperTip.y);
  return d < 26 && ballSpeed(ball) < 220;
}
