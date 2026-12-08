// table.js — CINDERFALL's playfield geometry: walls, lanes, ramps, bumpers,
// drop targets, flippers, the drain. Every feature is a named constant with
// real coordinates; physics collides against these, the renderer draws them.
// Table space is 900 x 1280 (portrait), HUD band on top, apron at the bottom.

export const TABLE_W = 900;
export const TABLE_H = 1280;
export const HUD_H = 92;
export const BALL_R = 11;

// --- the two named ramps: drawn paths with a mouth, a value and an exit ---
export const VOLCANO_RAMP = {
  name: 'VOLCANO',
  value: 25000,
  jackpot: true,
  crater: { x: 255, y: 235, r: 72 },
  mouth: { x: 170, y: 640 },
  path: [
    { x: 170, y: 640 }, { x: 148, y: 520 }, { x: 158, y: 400 },
    { x: 198, y: 300 }, { x: 222, y: 312 },
  ],
  exit: { x: 360, y: 300, vx: 320, vy: 180 },
};
export const LAVA_FLOW_RAMP = {
  name: 'LAVA-FLOW',
  value: 15000,
  jackpot: false,
  mouth: { x: 665, y: 640 },
  path: [
    { x: 665, y: 640 }, { x: 702, y: 520 }, { x: 700, y: 400 },
    { x: 660, y: 310 },
  ],
  exit: { x: 560, y: 330, vx: -300, vy: 200 },
};

// The orbit the plunger feeds: up the right lane, around the top arch,
// down the left side, out above the bumpers.
export const ORBIT_PATH = [
  { x: 843, y: 220 }, { x: 760, y: 140 }, { x: 580, y: 108 },
  { x: 418, y: 104 }, { x: 250, y: 130 }, { x: 130, y: 200 },
  { x: 70, y: 330 }, { x: 90, y: 480 },
];

// --- pop bumpers: the three EMBER VENTS, clustered mid-table ---
export const EMBER_VENTS = [
  { id: 0, x: 300, y: 480, r: 42, label: 'VENT 1' },
  { id: 1, x: 450, y: 425, r: 42, label: 'VENT 2' },
  { id: 2, x: 600, y: 480, r: 42, label: 'VENT 3' },
];
export const POP_BUMPER_VALUE = 150;

// --- the EMBER WHEEL spinner and the EMBER SPARK mini-bumpers: the
// mid-table density the cover was missing. The band y 700-860, between
// the CINDER bank and the slingshots, was a large dark stretch of empty
// basalt; the wheel, the two sparks and the lit lane guides below fill it
// with aimed shots. All three are real physics, not decoration: the
// wheel is a rotating capsule the ball strikes, the sparks are circle
// bumpers that kick and pay, the guides are drawn from this geometry.
export const SPINNER = { x: 450, y: 770, halfLen: 30, value: 500 };
export const SPINNER_VALUE = 500;
export const EMBER_SPARKS = [
  { id: 0, x: 185, y: 790, r: 26, label: 'SPARK 1' },
  { id: 1, x: 715, y: 790, r: 26, label: 'SPARK 2' },
];
export const SPARK_VALUE = 100;

// Lit lane guides: glowing chevron lanes from the drop bank down toward
// the slingshots, so the mid-table reads as aimed shots, not empty basalt.
export const LANE_GUIDES = [
  { x: 250, y0: 712, y1: 848, label: 'EMBER LANE' },
  { x: 650, y0: 712, y1: 848, label: 'EMBER LANE' },
];

// --- drop-target bank: C-I-N-D-E-R, a basalt shelf with ember letters ---
export const CINDER_BANK = {
  letters: 'CINDER',
  y: 655,
  plateW: 72,
  plateH: 38,
  gap: 12,
  x0: 195,
  value: 5000,
};
export function cinderPlateX(i) {
  return CINDER_BANK.x0 + i * (CINDER_BANK.plateW + CINDER_BANK.gap);
}

// --- top rollover lanes ---
export const ROLLOVERS = [
  { id: 0, x: 255, y: 345, r: 16, letter: 'A' },
  { id: 1, x: 418, y: 318, r: 16, letter: 'B' },
  { id: 2, x: 581, y: 345, r: 16, letter: 'C' },
];
export const ROLLOVER_VALUE = 1000;

// --- slingshots above the flippers ---
export const SLINGSHOTS = [
  { id: 0, points: [[110, 860], [292, 902], [132, 1012]] },
  { id: 1, points: [[790, 860], [608, 902], [768, 1012]] },
];
export const SLINGSHOT_VALUE = 250;

// --- flippers: pivots, length, rest and snapped angles ---
export const FLIPPER_LEN = 112;
export const FLIPPER_R = 13;
export const FLIPPER_LEFT = { pivot: { x: 330, y: 1095 }, rest: 0.56, up: -0.42 };
export const FLIPPER_RIGHT = { pivot: { x: 570, y: 1095 }, rest: Math.PI - 0.56, up: Math.PI + 0.42 };

// --- plunger lane (right edge) and the drain ---
export const PLUNGER_LANE = { x0: 818, x1: 868, topY: 200, ballX: 843, restY: 1150 };
export const DRAIN = { x0: 400, x1: 500, y: 1195 };
export const OUTLANE_LEFT = { x0: 32, x1: 120 };
export const OUTLANE_RIGHT = { x0: 780, x1: 868 };

// --- walls: line segments the ball collides with (ax, ay, bx, by) ---
function archSegments() {
  const segs = [];
  const cx = 418, cy = 380, rx = 386, ry = 288;
  let prev = null;
  for (let i = 0; i <= 20; i++) {
    const t = Math.PI + (i / 20) * Math.PI;
    const p = { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) };
    if (prev) segs.push([prev.x, prev.y, p.x, p.y]);
    prev = p;
  }
  return segs;
}

export const WALLS = [
  ...archSegments(),
  [32, 380, 32, 940], [804, 380, 804, 940],
  [32, 940, 110, 1010], [804, 940, 790, 1010],
  [120, 950, 120, 1090], [780, 950, 780, 1090],
  [120, 1090, 298, 1078], [780, 1090, 602, 1078],
  [812, 200, 812, 940], [868, 200, 868, 1280],
  [32, 940, 32, 1280], [32, 1280, 868, 1280],
  [300, 1150, 400, 1182], [600, 1150, 500, 1182],
];

// Outlane divider posts (small circles the ball can bounce off).
export const POSTS = [
  { x: 120, y: 940, r: 7 }, { x: 780, y: 940, r: 7 },
  { x: 298, y: 1078, r: 6 }, { x: 602, y: 1078, r: 6 },
];

// Inlane / outlane channel markers for the renderer.
export const LANE_LABELS = [
  { x: 76, y: 1000, text: 'OUT', side: 'left' },
  { x: 824, y: 1000, text: 'OUT', side: 'right' },
];
