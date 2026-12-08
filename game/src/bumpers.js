// bumpers.js — the three EMBER VENTS and the two EMBER SPARK mini-bumpers:
// pop bumpers that flash, kick the ball and pay their value times the
// multiplier. A bumper hit is cause and effect in one frame: ball touches,
// ring flashes, "+150" pops, an insert lights. Bumpers are the table's
// heartbeat, never its top scorer.

export const POP_BUMPER_HITS = 150;
export const SPARK_HITS = 100;
export const BUMPER_FLASH_MS = 220;
export const BUMPER_KICK = 1.35;

import { EMBER_VENTS, EMBER_SPARKS } from './table.js';
import { collideCircle, BUMPER_RESTITUTION } from './physics.js';
import { addPopup } from './state.js';

// Resolve every live ball against every vent. On a hit: kick the ball,
// flash the ring, pay the popup and count the hit. Returns the vent hit
// (or null) so the caller can play the sound.
export function updateBumpers(state, balls) {
  let hitVent = null;
  for (const ball of balls) {
    if (!ball.alive || ball.onRamp) continue;
    for (const vent of EMBER_VENTS) {
      if (collideCircle(ball, vent.x, vent.y, vent.r, BUMPER_RESTITUTION)) {
        const sp = Math.hypot(ball.vx, ball.vy);
        const boosted = Math.max(sp * BUMPER_KICK, 520);
        ball.vx *= boosted / Math.max(sp, 1);
        ball.vy *= boosted / Math.max(sp, 1);
        state.flashes.bumper = vent.id;
        state.flashes.bumperT = BUMPER_FLASH_MS;
        state.counts.bumpers++;
        state.combo++;
        state.comboBest = Math.max(state.comboBest, state.combo);
        const value = POP_BUMPER_HITS * state.multiplier;
        state.score += value;
        addPopup(state, vent.x, vent.y - vent.r - 8, `+${value}`, '#ffb347');
        hitVent = vent;
      }
    }
    // The EMBER SPARK mini-bumpers: same kick and flash, smaller value —
    // mid-table density that pays, placed where the table was empty.
    for (const spark of EMBER_SPARKS) {
      if (collideCircle(ball, spark.x, spark.y, spark.r, BUMPER_RESTITUTION)) {
        const sp = Math.hypot(ball.vx, ball.vy);
        const boosted = Math.max(sp * BUMPER_KICK, 480);
        ball.vx *= boosted / Math.max(sp, 1);
        ball.vy *= boosted / Math.max(sp, 1);
        state.flashes.spark = spark.id;
        state.flashes.sparkT = BUMPER_FLASH_MS;
        state.counts.bumpers++;
        state.combo++;
        state.comboBest = Math.max(state.comboBest, state.combo);
        const value = SPARK_HITS * state.multiplier;
        state.score += value;
        addPopup(state, spark.x, spark.y - spark.r - 8, `+${value}`, '#ffb347');
        hitVent = spark;
      }
    }
  }
  return hitVent;
}

// Decay the flash timers; the renderer reads flashes.bumperT / sparkT to
// draw the rings.
export function decayBumperFlash(state, dtMs) {
  if (state.flashes.bumperT > 0) state.flashes.bumperT -= dtMs;
  if (state.flashes.sparkT > 0) state.flashes.sparkT -= dtMs;
  if (state.flashes.rampT > 0) state.flashes.rampT -= dtMs;
  if (state.flashes.targetT > 0) state.flashes.targetT -= dtMs;
}
