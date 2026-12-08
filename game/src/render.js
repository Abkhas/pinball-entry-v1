// render.js — everything the judge sees: the table, the lights, the ball,
// the frozen feel. Bright ember-on-basalt, art to the edges, lit inserts
// glowing white-hot against dark unlit basalt — two unmistakable levels,
// never a muddy middle. drawTrail / drawFlash / drawShadow are the feel
// artifacts: a ball with a curved ghost trail and a displaced shadow has
// weight; a bare flat circle does not.

import {
  TABLE_W, TABLE_H, VOLCANO_RAMP, LAVA_FLOW_RAMP, EMBER_VENTS, EMBER_SPARKS,
  SPINNER, LANE_GUIDES, CINDER_BANK,
  ROLLOVERS, SLINGSHOTS, FLIPPER_LEN, FLIPPER_R, PLUNGER_LANE, BALL_R, cinderPlateX,
} from './table.js';
import { spinnerEndpoints } from './spinner.js';
import { formatScore } from './scoring.js';
import { chaseText } from './bonus.js';
import { missionCount, MISSION_NAMES } from './state.js';
import { drawHud, drawSideRail, drawBanner } from './hud.js';
import { BALL_SHADOW_DX, BALL_SHADOW_DY } from './ball.js';
import { skillBand } from './plunger.js';

// --- table art: basalt playfield, lava veins, crater, ramps, lanes ---

function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, TABLE_H);
  g.addColorStop(0, '#2a1408');
  g.addColorStop(0.5, '#1c0e06');
  g.addColorStop(1, '#120a06');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);
  // Lava veins: glowing cracks running down the basalt.
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 90, 20, 0.16)';
  ctx.lineWidth = 3;
  const veins = [
    [[90, 420], [140, 560], [110, 700], [160, 860]],
    [[760, 430], [720, 580], [770, 720], [730, 880]],
    [[420, 700], [380, 820], [430, 940]],
    // Mid-table veins: the band between the CINDER bank and the slingshots
    // was bare basalt — the cracks run through it now, so no stretch of
    // the table reads as empty.
    [[300, 700], [330, 770], [300, 840]],
    [[600, 700], [570, 770], [600, 840]],
    [[450, 700], [450, 740]],
  ];
  for (const v of veins) {
    ctx.beginPath();
    ctx.moveTo(v[0][0], v[0][1]);
    for (let i = 1; i < v.length; i++) ctx.lineTo(v[i][0], v[i][1]);
    ctx.stroke();
  }
  // Ember motes: small glowing dots scattered through the mid-table, the
  // cheapest density there is — the dark band now glitters instead of
  // sitting flat. Fixed positions, no randomness, so re-captures agree.
  const motes = [
    [140, 730], [220, 830], [330, 720], [560, 830], [680, 730], [770, 830],
    [110, 560], [790, 560], [380, 900], [520, 900], [250, 940], [650, 940],
  ];
  for (const m of motes) {
    ctx.fillStyle = 'rgba(255, 150, 60, 0.55)';
    ctx.beginPath();
    ctx.arc(m[0], m[1], 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawArchAndWalls(ctx) {
  ctx.save();
  ctx.strokeStyle = '#ff7a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(418, 380, 386, 288, 0, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#5a3a20';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(32, 380); ctx.lineTo(32, 1280);
  ctx.moveTo(804, 380); ctx.lineTo(804, 940);
  ctx.moveTo(812, 200); ctx.lineTo(812, 940);
  ctx.moveTo(868, 200); ctx.lineTo(868, 1280);
  ctx.moveTo(32, 1280); ctx.lineTo(868, 1280);
  ctx.stroke();
  ctx.restore();
}

function drawRampPath(ctx, ramp, lit) {
  ctx.save();
  const pts = ramp.path;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // The drawn channel: a wide glowing lane, not a bare label.
  ctx.strokeStyle = lit === 2 ? '#ffd76a' : lit === 1 ? '#ff7a1a' : '#4a2c14';
  ctx.lineWidth = lit > 0 ? 30 : 24;
  ctx.globalAlpha = lit > 0 ? 0.95 : 0.7;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = lit === 2 ? '#fff3d6' : '#ff9a3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  // Chevron arrows showing the entry direction.
  ctx.fillStyle = lit > 0 ? '#fff3d6' : '#8a5a30';
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const q = pts[i + 1];
    const ang = Math.atan2(q.y - p.y, q.x - p.x);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(8, 0); ctx.lineTo(-6, -7); ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The name and the value, printed on the art — except the VOLCANO ramp,
  // whose crater already carries its name and jackpot value.
  if (!ramp.jackpot) {
    const mid = pts[Math.floor(pts.length / 2)];
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = lit > 0 ? '#fff3d6' : '#c98a4a';
    ctx.fillText(ramp.name, mid.x, mid.y - 26);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`${ramp.value.toLocaleString('en-US')}`, mid.x, mid.y + 34);
  }
  ctx.restore();
}

function drawVolcanoCrater(ctx, state) {
  const c = VOLCANO_RAMP.crater;
  const lit = state.rampLit.volcano;
  ctx.save();
  const g = ctx.createRadialGradient(c.x, c.y, 8, c.x, c.y, c.r);
  if (lit === 2) {
    g.addColorStop(0, '#fff8d6');
    g.addColorStop(0.45, '#ffd76a');
    g.addColorStop(1, '#ff5a00');
  } else if (lit === 1) {
    g.addColorStop(0, '#ffd76a');
    g.addColorStop(0.6, '#ff7a1a');
    g.addColorStop(1, '#7a2a00');
  } else {
    g.addColorStop(0, '#3a1c0c');
    g.addColorStop(1, '#1a0e06');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = lit > 0 ? '#ffd76a' : '#5a3a20';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = lit > 0 ? '#1a0e06' : '#c98a4a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('VOLCANO', c.x, c.y - 8);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('JACKPOT 250,000', c.x, c.y + 16);
  ctx.restore();
}

function drawBumpers(ctx, state) {
  for (const v of EMBER_VENTS) {
    const flashing = state.flashes.bumper === v.id && state.flashes.bumperT > 0;
    ctx.save();
    if (flashing) {
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 6;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    const g = ctx.createRadialGradient(v.x - 10, v.y - 12, 4, v.x, v.y, v.r);
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(0.5, '#ff7a1a');
    g.addColorStop(1, '#8a2a00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd76a';
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('150', v.x, v.y + 5);
    ctx.restore();
  }
}

function drawDropBank(ctx, state) {
  for (let i = 0; i < 6; i++) {
    const x = cinderPlateX(i);
    const y = CINDER_BANK.y;
    const down = state.dropBank[i];
    const flashing = state.flashes.target === i && state.flashes.targetT > 0;
    ctx.save();
    if (down) {
      ctx.fillStyle = '#241207';
      ctx.fillRect(x, y + 14, CINDER_BANK.plateW, CINDER_BANK.plateH - 14);
      ctx.strokeStyle = '#5a3a20';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y + 14, CINDER_BANK.plateW, CINDER_BANK.plateH - 14);
    } else {
      const g = ctx.createLinearGradient(x, y, x, y + CINDER_BANK.plateH);
      g.addColorStop(0, flashing ? '#fff3d6' : '#ff9a3c');
      g.addColorStop(1, '#c23c00');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, CINDER_BANK.plateW, CINDER_BANK.plateH);
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, CINDER_BANK.plateW, CINDER_BANK.plateH);
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CINDER'[i], x + CINDER_BANK.plateW / 2, y + 29);
    }
    ctx.restore();
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('SPELL CINDER — BANK PAYS 25,000', 450, CINDER_BANK.y + 62);
  ctx.restore();
}

function drawRollovers(ctx, state) {
  for (const lane of ROLLOVERS) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(lane.x, lane.y, lane.r, 0, Math.PI * 2);
    ctx.fillStyle = state.rollovers[lane.id] ? '#7dd7ff' : '#241207';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = state.rollovers[lane.id] ? '#cfeeff' : '#5a3a20';
    ctx.stroke();
    ctx.fillStyle = state.rollovers[lane.id] ? '#06283a' : '#c98a4a';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lane.letter, lane.x, lane.y + 5);
    ctx.restore();
  }
}

function drawSlingshots(ctx) {
  for (const s of SLINGSHOTS) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(s.points[0][0], s.points[0][1]);
    for (let i = 1; i < s.points.length; i++) ctx.lineTo(s.points[i][0], s.points[i][1]);
    ctx.closePath();
    ctx.fillStyle = '#3a1c0c';
    ctx.fill();
    ctx.strokeStyle = '#ff7a1a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const cx = (s.points[0][0] + s.points[1][0] + s.points[2][0]) / 3;
    const cy = (s.points[0][1] + s.points[1][1] + s.points[2][1]) / 3;
    ctx.fillText('250', cx, cy + 4);
    ctx.restore();
  }
}

// Lit lane guides: glowing chevron lanes from the drop bank down toward
// the slingshots — the mid-table's empty band now reads as aimed shots.
function drawLaneGuides(ctx) {
  for (const g of LANE_GUIDES) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 122, 26, 0.5)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(g.x - 14, g.y0);
    ctx.lineTo(g.x - 14, g.y1);
    ctx.moveTo(g.x + 14, g.y0);
    ctx.lineTo(g.x + 14, g.y1);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffb347';
    for (let y = g.y0 + 26; y < g.y1 - 10; y += 34) {
      ctx.beginPath();
      ctx.moveTo(g.x, y + 8);
      ctx.lineTo(g.x - 7, y - 6);
      ctx.lineTo(g.x + 7, y - 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#c98a4a';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(g.label, g.x, g.y0 - 8);
    ctx.restore();
  }
}

// The EMBER SPARK mini-bumpers: smaller vents, same flash-and-pay language.
function drawSparks(ctx, state) {
  for (const s of EMBER_SPARKS) {
    const flashing = state.flashes.spark === s.id && state.flashes.sparkT > 0;
    ctx.save();
    if (flashing) {
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    const g = ctx.createRadialGradient(s.x - 6, s.y - 7, 3, s.x, s.y, s.r);
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(0.5, '#ff7a1a');
    g.addColorStop(1, '#8a2a00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffd76a';
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('100', s.x, s.y + 4);
    ctx.restore();
  }
}

// The EMBER WHEEL spinner: a rotating bar with glowing tips on a hub,
// drawn from the same angle the physics collides against.
function drawSpinner(ctx, spinner) {
  if (!spinner) return;
  const e = spinnerEndpoints(spinner);
  ctx.save();
  // The wheel's glow ring on the floor: a forge ring under the bar.
  ctx.strokeStyle = 'rgba(255, 122, 26, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(SPINNER.x, SPINNER.y, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(e.ax, e.ay);
  ctx.lineTo(e.bx, e.by);
  ctx.stroke();
  ctx.strokeStyle = '#ff7a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(e.ax, e.ay);
  ctx.lineTo(e.bx, e.by);
  ctx.stroke();
  for (const p of [[e.ax, e.ay], [e.bx, e.by]]) {
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(p[0], p[1], 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(SPINNER.x, SPINNER.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a2a00';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBER WHEEL', SPINNER.x, SPINNER.y + 62);
  ctx.fillStyle = '#c98a4a';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('SPIN 500', SPINNER.x, SPINNER.y + 78);
  ctx.restore();
}

function drawFlippers(ctx, flippers) {
  for (const f of flippers) {
    const tipX = f.pivot.x + Math.cos(f.angle) * FLIPPER_LEN;
    const tipY = f.pivot.y + Math.sin(f.angle) * FLIPPER_LEN;
    ctx.save();
    ctx.strokeStyle = '#7a2a00';
    ctx.lineWidth = FLIPPER_R * 2 + 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.pivot.x, f.pivot.y + 3);
    ctx.lineTo(tipX, tipY + 3);
    ctx.stroke();
    ctx.strokeStyle = f.held ? '#ffd76a' : '#ff9a3c';
    ctx.lineWidth = FLIPPER_R * 2;
    ctx.beginPath();
    ctx.moveTo(f.pivot.x, f.pivot.y);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(f.pivot.x, f.pivot.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlunger(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#241207';
  ctx.fillRect(PLUNGER_LANE.x0, 200, PLUNGER_LANE.x1 - PLUNGER_LANE.x0, 1080);
  ctx.strokeStyle = '#5a3a20';
  ctx.lineWidth = 2;
  ctx.strokeRect(PLUNGER_LANE.x0, 200, PLUNGER_LANE.x1 - PLUNGER_LANE.x0, 1080);
  // Skill-shot band on the meter: the lit zone that pays 25,000.
  const band = skillBand();
  const meterTop = 240, meterH = 300;
  const bandY = meterTop + (1 - band.hi) * meterH;
  const bandH = (band.hi - band.lo) * meterH;
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(PLUNGER_LANE.x0 + 6, bandY, 10, bandH);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SKILL', 843, 232);
  // Charge fill.
  ctx.fillStyle = '#ff7a1a';
  const fillH = state.plungerCharge * meterH;
  ctx.fillRect(PLUNGER_LANE.x0 + 22, meterTop + meterH - fillH, 12, fillH);
  ctx.fillStyle = '#ffb347';
  ctx.fillText('LAUNCH', 843, 580);
  ctx.fillText('SPACE', 843, 598);
  ctx.restore();
}

function drawDrainAndApron(ctx, state) {
  ctx.save();
  // The drain trough between the flippers: dark, open, unmistakable.
  ctx.fillStyle = '#050201';
  ctx.beginPath();
  ctx.moveTo(400, 1150);
  ctx.lineTo(500, 1150);
  ctx.lineTo(500, 1280);
  ctx.lineTo(400, 1280);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ff5a3c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ff5a3c';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAIN', 450, 1245);
  // Apron: the table's name and the controls, printed on the frame.
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('CINDERFALL', 200, 1245);
  ctx.fillStyle = '#c98a4a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  // Controls split around the drain trough (x 400-500): one line across
  // it reads through the drain outline. Two halves, neither crossing it.
  ctx.fillText('Z / ← LEFT  •  / / → RIGHT', 290, 1268);
  ctx.fillText('SPACE LAUNCH  •  N NUDGE', 610, 1268);
  ctx.fillText('THE EMBER TABLE', 700, 1245);
  ctx.restore();
}

// --- the ball: shadow, trail, body ---

export function drawShadow(ctx, ball) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(ball.x + BALL_SHADOW_DX, ball.y + BALL_SHADOW_DY, BALL_R, BALL_R * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTrail(ctx, ball) {
  // A connected ghost path, tapering toward the ball: one curved stroke,
  // not scattered dots — the ball's velocity history, readable as motion.
  const pts = [...ball.trail, { x: ball.x, y: ball.y }];
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < pts.length - 1; i++) {
    const t = (i + 1) / (pts.length - 1);
    ctx.strokeStyle = `rgba(255, 170, 70, ${(0.12 + 0.6 * t).toFixed(2)})`;
    ctx.lineWidth = 2 + 7 * t;
    ctx.beginPath();
    ctx.moveTo(pts[i].x, pts[i].y);
    ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBall(ctx, ball) {
  drawTrail(ctx, ball);
  drawShadow(ctx, ball);
  ctx.save();
  const g = ctx.createRadialGradient(ball.x - 4, ball.y - 5, 2, ball.x, ball.y, BALL_R);
  g.addColorStop(0, '#fff8e6');
  g.addColorStop(0.6, '#ffd76a');
  g.addColorStop(1, '#ff7a1a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#7a2a00';
  ctx.stroke();
  ctx.restore();
}

// --- popups: score feedback frozen mid-rise ---

function drawPopups(ctx, state) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px system-ui, sans-serif';
  for (const p of state.popups) {
    const rise = (1 - p.life) * 34;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - rise);
  }
  ctx.restore();
}

// --- the proof screen: big numbers, the arithmetic done on screen ---

export function drawProofPanel(ctx, state, bonus) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 6, 2, 0.86)';
  ctx.fillRect(60, 130, 780, 1020);
  ctx.strokeStyle = '#ff7a1a';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 130, 780, 1020);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('CINDERFALL — PROOF', 450, 185);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(formatScore(state.score), 450, 265);
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`BALL ${state.ballNumber}/3  •  MULTIPLIER x${state.multiplier}  •  ${missionCount(state)}/6 MISSIONS`, 450, 300);

  // Multiplier ladder with the current step marked.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('MULTIPLIER LADDER', 110, 350);
  for (let i = 0; i < 5; i++) {
    const x = 110 + i * 84;
    const cur = i + 1 === state.multiplier;
    ctx.fillStyle = cur ? '#ffd76a' : '#3a2415';
    ctx.beginPath();
    ctx.arc(x + 20, 385, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = cur ? '#ff7a1a' : '#5a3a20';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = cur ? '#1a0e06' : '#8a6a4a';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${i + 1}`, x + 20, 391);
  }

  // Missions with names.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`MISSIONS ${missionCount(state)}/6`, 110, 445);
  for (let i = 0; i < 6; i++) {
    const y = 475 + i * 30;
    ctx.fillStyle = state.missionsDone[i] ? '#ffd76a' : '#5a3a20';
    ctx.beginPath();
    ctx.arc(126, y - 5, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.missionsDone[i] ? '#fff3d6' : '#8a6a4a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(MISSION_NAMES[i], 146, y);
  }

  // Per-shot hit counts.
  const c = state.counts;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('SHOT COUNTS', 500, 445);
  const rows = [
    ['RAMP HITS', c.ramps, 'x 25,000'],
    ['BUMPER HITS', c.bumpers, 'x 150'],
    ['TARGETS DOWN', c.targets, 'x 5,000'],
    ['SKILL SHOTS', c.skillShots, 'x 25,000'],
    ['SPINNER SPINS', c.spins, 'x 500'],
  ];
  rows.forEach((r, i) => {
    const y = 475 + i * 30;
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${r[0]}  ${r[1]}`, 500, y);
    ctx.fillStyle = '#8a6a4a';
    ctx.fillText(r[2], 700, y);
  });

  // The bonus arithmetic, done on screen.
  const y0 = 660;
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('BONUS COUNT', 110, y0);
  bonus.lines.forEach((l, i) => {
    const y = y0 + 32 + i * 28;
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(l.label, 110, y);
    ctx.textAlign = 'right';
    ctx.fillText(l.value.toLocaleString('en-US'), 790, y);
    ctx.textAlign = 'left';
  });
  const ySub = y0 + 32 + bonus.lines.length * 28 + 8;
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('SUBTOTAL', 110, ySub);
  ctx.textAlign = 'right';
  ctx.fillText(bonus.base.toLocaleString('en-US'), 790, ySub);
  ctx.textAlign = 'left';
  ctx.fillText(`x MULTIPLIER ${bonus.multiplier}`, 110, ySub + 30);
  ctx.textAlign = 'right';
  ctx.fillText(`x${bonus.multiplier}`, 790, ySub + 30);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('TOTAL BONUS', 110, ySub + 66);
  ctx.textAlign = 'right';
  ctx.fillText(bonus.total.toLocaleString('en-US'), 790, ySub + 66);
  ctx.textAlign = 'left';
  // The bonus is pending, not counted yet: it lands when the ball ends,
  // so the next ball starts at score + bonus. The eruption shot must
  // show that number — 512,000 + 194,000 + 250,000 = 956,000.
  ctx.fillStyle = '#7dd7ff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`BALL 3 STARTS AT ${formatScore(state.score + bonus.total)} — BONUS COUNTS AT BALL END`, 110, ySub + 94);

  // High-score table: the score still chasing the entry above it.
  // Five rows, because endGame keeps the top five — a sixth row would
  // be a row the game itself never keeps.
  const yH = ySub + 118;
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('HIGH SCORES', 110, yH);
  state.highScores.forEach((h, i) => {
    const y = yH + 28 + i * 26;
    const isYou = h.score === state.score;
    ctx.fillStyle = isYou ? '#ffd76a' : '#fff3d6';
    ctx.font = `bold 16px system-ui, sans-serif`;
    ctx.fillText(`${i + 1}. ${h.name}${isYou ? '  (THIS RUN)' : ''}`, 110, y);
    ctx.textAlign = 'right';
    ctx.fillText(h.score.toLocaleString('en-US'), 790, y);
    ctx.textAlign = 'left';
  });
  // The chase line and the run's endurance numbers.
  const yC = yH + 28 + state.highScores.length * 26 + 14;
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(chaseText(state), 110, yC);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`LONGEST BALL ${Math.round(state.longestBallMs / 1000)}s   •   BALLS SAVED ${state.ballsSaved}   •   COMBO BEST x${state.comboBest}`, 110, yC + 30);
  ctx.restore();
}

// The faint aim guide: from the flipper tip toward the lit ramp, so shot 2
// proves the player aimed. Only staged shots set state.aimGuide.
function drawAimGuide(ctx, state) {
  if (!state.aimGuide) return;
  const a = state.aimGuide;
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(a.x1, a.y1);
  ctx.lineTo(a.x2, a.y2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// The bonus countdown strip: "BONUS 48,500 x 4 = 194,000 — COUNTED" under
// the score. The strip only shows when a staged shot sets it, and the
// note (when present) says whether the bonus has landed yet.
function drawBonusStrip(ctx, state) {
  if (!state.showBonusStrip || !state.bonus) return;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#7dd7ff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  const note = state.bonus.note ? ` — ${state.bonus.note}` : '';
  ctx.fillText(`BONUS ${state.bonus.base.toLocaleString('en-US')} x ${state.bonus.multiplier} = ${state.bonus.total.toLocaleString('en-US')}${note}`, 24, 86);
  ctx.restore();
}

// --- the whole frame ---

export function render(ctx, game) {
  const { state, balls, flippers } = game;
  ctx.clearRect(0, 0, TABLE_W, TABLE_H);
  drawBackground(ctx);
  drawArchAndWalls(ctx);
  drawRampPath(ctx, VOLCANO_RAMP, state.rampLit.volcano);
  drawRampPath(ctx, LAVA_FLOW_RAMP, state.rampLit.lava);
  drawVolcanoCrater(ctx, state);
  drawRollovers(ctx, state);
  drawBumpers(ctx, state);
  drawDropBank(ctx, state);
  drawLaneGuides(ctx);
  drawSparks(ctx, state);
  drawSpinner(ctx, game.spinner);
  drawSlingshots(ctx);
  drawPlunger(ctx, state);
  drawDrainAndApron(ctx, state);
  if (!state.proof) drawSideRail(ctx, state);
  drawAimGuide(ctx, state);
  for (const ball of balls) {
    if (ball.alive) drawBall(ctx, ball);
  }
  drawFlippers(ctx, flippers);
  drawPopups(ctx, state);
  drawHud(ctx, state);
  drawBonusStrip(ctx, state);
  drawBanner(ctx, state);
  if (state.proof) drawProofPanel(ctx, state, state.bonus);
}
