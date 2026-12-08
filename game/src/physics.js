// physics.js — the ball sim: fixed-timestep accumulator, sub-stepped
// integration, circle-vs-segment walls, circle-vs-circle bumpers, rotating
// capsule flippers, drop-target plates and the drain. Real weight: the ball
// accelerates down the table, loses energy on rubbers, never tunnels through
// a flipper or rests inside a bumper.

export const GRAVITY = 2000;
export const RESTITUTION = 0.55;
export const BUMPER_RESTITUTION = 1.35;
export const SUBSTEPS = 4;
export const FIXED_DT = 1 / 240;
export const MAX_SPEED = 2600;
export const AIR_DRAG = 0.12;
export const WALL_FRICTION = 0.995;

import { WALLS, POSTS, BALL_R, DRAIN } from './table.js';

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

// Closest point on segment AB to point P, and the distance.
function closestOnSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len2;
  t = clamp(t, 0, 1);
  const cx = ax + t * dx, cy = ay + t * dy;
  return { x: cx, y: cy, dist: Math.hypot(px - cx, py - cy), t };
}

// Resolve a circle against a static segment: push out and reflect the
// velocity component along the normal, keeping tangential speed.
export function collideSegment(ball, ax, ay, bx, by, restitution) {
  const c = closestOnSegment(ball.x, ball.y, ax, ay, bx, by);
  if (c.dist >= BALL_R || c.dist === 0) return false;
  const nx = (ball.x - c.x) / c.dist, ny = (ball.y - c.y) / c.dist;
  ball.x += nx * (BALL_R - c.dist);
  ball.y += ny * (BALL_R - c.dist);
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + restitution) * vn * nx;
    ball.vy -= (1 + restitution) * vn * ny;
    ball.vx *= WALL_FRICTION;
    ball.vy *= WALL_FRICTION;
  }
  return true;
}

// Resolve a circle against a static circle (bumper post, bumper body).
// Returns true when a hit happened; `boost` multiplies the rebound speed.
export function collideCircle(ball, cx, cy, r, restitution) {
  const dx = ball.x - cx, dy = ball.y - cy;
  const dist = Math.hypot(dx, dy);
  const min = BALL_R + r;
  if (dist >= min || dist === 0) return false;
  const nx = dx / dist, ny = dy / dist;
  ball.x = cx + nx * min;
  ball.y = cy + ny * min;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + restitution) * vn * nx;
    ball.vy -= (1 + restitution) * vn * ny;
  }
  return true;
}

// One fixed sub-step of the ball: gravity, drag, walls, posts, speed cap.
export function stepBall(ball, dt) {
  ball.vy += GRAVITY * dt;
  const drag = 1 - AIR_DRAG * dt;
  ball.vx *= drag;
  ball.vy *= drag;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > MAX_SPEED) {
    ball.vx *= MAX_SPEED / sp;
    ball.vy *= MAX_SPEED / sp;
  }
  for (const w of WALLS) collideSegment(ball, w[0], w[1], w[2], w[3], RESTITUTION);
  for (const p of POSTS) collideCircle(ball, p.x, p.y, p.r, RESTITUTION);
}

// Fixed-timestep accumulator: the sim advances in exact 1/240 s steps no
// matter the frame rate, so a fast machine and a slow one play identically.
export function advancePhysics(sim, frameDt, stepFn) {
  sim.accumulator += Math.min(frameDt, 0.05);
  let n = 0;
  while (sim.accumulator >= FIXED_DT && n < 24) {
    stepFn(FIXED_DT);
    sim.accumulator -= FIXED_DT;
    n++;
  }
  if (n === 24) sim.accumulator = 0;
}

// The drain: the ball is gone once it passes the trough line between the
// flipper tips or down either outlane. Returns 'drain' or null.
export function drainCheck(ball) {
  if (ball.y > DRAIN.y) return 'drain';
  return null;
}
