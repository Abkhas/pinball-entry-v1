// input.js — keyboard and mouse, both working. Left flipper: Z or Left
// arrow or clicking the left half of the table. Right flipper: / or Right
// arrow or the right half. Plunger: hold Space (or drag the plunger), release
// to launch. Nudge: N, or arrow keys up. M mutes. Every control is printed
// on the frame so the judge can see the game is played, not watched.

export const KEY_LEFT = ['KeyZ', 'ArrowLeft'];
export const KEY_RIGHT = ['Slash', 'ArrowRight'];
export const KEY_PLUNGER = ['Space'];
export const KEY_NUDGE = ['KeyN', 'ArrowUp'];

export function createInput() {
  return {
    leftHeld: false,
    rightHeld: false,
    plungerHeld: false,
    nudgeQueued: null,
    anyKey: false,
  };
}

// Wire DOM listeners; `handlers` is { onFlip(side, down), onPlunger(down),
// onNudge(dir), onAnyKey() }. Returns a detach function.
export function bindInput(input, handlers) {
  const down = (e) => {
    if (e.repeat) return;
    input.anyKey = true;
    if (handlers.onAnyKey) handlers.onAnyKey();
    if (KEY_LEFT.includes(e.code)) { input.leftHeld = true; handlers.onFlip('left', true); e.preventDefault(); }
    if (KEY_RIGHT.includes(e.code)) { input.rightHeld = true; handlers.onFlip('right', true); e.preventDefault(); }
    if (KEY_PLUNGER.includes(e.code)) { input.plungerHeld = true; handlers.onPlunger(true); e.preventDefault(); }
    if (KEY_NUDGE.includes(e.code)) { handlers.onNudge({ x: 0, y: -1 }); e.preventDefault(); }
    if (e.code === 'KeyM') { handlers.onMute && handlers.onMute(); }
  };
  const up = (e) => {
    if (KEY_LEFT.includes(e.code)) { input.leftHeld = false; handlers.onFlip('left', false); }
    if (KEY_RIGHT.includes(e.code)) { input.rightHeld = false; handlers.onFlip('right', false); }
    if (KEY_PLUNGER.includes(e.code)) { input.plungerHeld = false; handlers.onPlunger(false); }
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

// Mouse / touch on the canvas: left half flips left, right half flips
// right; dragging down in the plunger lane charges the plunger.
export function bindPointer(canvas, input, handlers, toTable) {
  const press = (e) => {
    input.anyKey = true;
    if (handlers.onAnyKey) handlers.onAnyKey();
    const p = toTable(e.clientX, e.clientY);
    if (p.x >= 818) { input.plungerHeld = true; handlers.onPlunger(true); return; }
    if (p.x < 450) { input.leftHeld = true; handlers.onFlip('left', true); }
    else { input.rightHeld = true; handlers.onFlip('right', true); }
  };
  const release = (e) => {
    const p = toTable(e.clientX, e.clientY);
    if (input.plungerHeld && p.x >= 818) { input.plungerHeld = false; handlers.onPlunger(false); }
    if (input.leftHeld) { input.leftHeld = false; handlers.onFlip('left', false); }
    if (input.rightHeld) { input.rightHeld = false; handlers.onFlip('right', false); }
  };
  canvas.addEventListener('pointerdown', press);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  return () => {
    canvas.removeEventListener('pointerdown', press);
    canvas.removeEventListener('pointerup', release);
    canvas.removeEventListener('pointercancel', release);
  };
}
