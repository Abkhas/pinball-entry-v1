// flippers.js — the two flippers: snap timing, cradle, dead-flipper pass.
// A flipper is a rotating capsule around its pivot. snap() drives it from
// rest to up in SNAP_MS; the sweep is fast up, slower back down. Collision
// is swept-capsule: the ball is resolved against the flipper's current
// segment, and while snapping the ball gains impulse from the angular
// velocity at the contact point — the flipper PUSHES, never teleports.

export const SNAP_MS = 60;
export const RETURN_MS = 180;
export const FLIPPER_SNAP_DEG = 55;
export const FLIPPER_IMPULSE = 1500;

import { FLIPPER_LEN, FLIPPER_R } from './table.js';

export function createFlipper(pivot, restAngle, upAngle, side) {
  return {
    pivot: { x: pivot.x, y: pivot.y },
    restAngle, upAngle, side,
    angle: restAngle,
    angularVel: 0,
    held: false,
    snapping: false,
    t: 0,
  };
}

// Drive the flipper toward its held target: fast snap up, slower return.
// Returns the angular velocity applied this frame (rad/s).
export function updateFlipper(f, dtMs) {
  const target = f.held ? f.upAngle : f.restAngle;
  const dur = f.held ? SNAP_MS : RETURN_MS;
  const prev = f.angle;
  const step = (target - f.angle) * Math.min(1, dtMs / dur);
  f.angle += step;
  f.angularVel = (f.angle - prev) / Math.max(dtMs / 1000, 0.001);
  f.snapping = f.held && Math.abs(f.angularVel) > 2;
  return f.angularVel;
}

// The flipper's tip right now — where a struck ball leaves from.
export function flipperTip(f) {
  return {
    x: f.pivot.x + Math.cos(f.angle) * FLIPPER_LEN,
    y: f.pivot.y + Math.sin(f.angle) * FLIPPER_LEN,
  };
}

// The flipper as a segment (pivot to tip) for the capsule collision.
export function flipperSegment(f) {
  const tip = flipperTip(f);
  return [f.pivot.x, f.pivot.y, tip.x, tip.y];
}

// Resolve the ball against the flipper capsule. While the flipper snaps,
// add the contact point's tangential velocity so the ball is struck, not
// just bounced. Returns true on contact.
export function collideFlipper(ball, f) {
  const [ax, ay, bx, by] = flipperSegment(f);
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((ball.x - ax) * dx + (ball.y - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  const dist = Math.hypot(ball.x - cx, ball.y - cy);
  const min = 11 + FLIPPER_R;
  if (dist >= min || dist === 0) return false;
  const nx = (ball.x - cx) / dist, ny = (ball.y - cy) / dist;
  ball.x += nx * (min - dist);
  ball.y += ny * (min - dist);
  // Contact-point velocity of the rotating flipper: omega x r.
  const pvx = -f.angularVel * (cy - f.pivot.y);
  const pvy = f.angularVel * (cx - f.pivot.x);
  const rvx = ball.vx - pvx, rvy = ball.vy - pvy;
  const vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    ball.vx -= 1.55 * vn * nx;
    ball.vy -= 1.55 * vn * ny;
  }
  // Snapping flipper adds its own kick along the normal.
  if (f.snapping) {
    const kick = FLIPPER_IMPULSE * t;
    ball.vx += nx * kick * 0.12;
    ball.vy += ny * kick * 0.12 - 260;
  }
  return true;
}
