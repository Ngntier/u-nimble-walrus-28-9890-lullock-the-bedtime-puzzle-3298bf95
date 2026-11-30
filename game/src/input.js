// Hands on the ring: drag it with the mouse (or a finger), or hold the
// arrow keys to turn it at its gentle fixed pace. Space begins, R begins
// again, M quiets the sound. Nothing here hurries: a drag turns the ring
// exactly as far as the hand moves, and the keys turn it slowly on purpose.

import { RING_SPEED_DEG } from './config.js';

export const ACTION_BEGIN = 1;
export const ACTION_RESTART = 2;
export const ACTION_TOGGLE_SOUND = 4;

/** Read the pointer and keyboard, and hand the loop turns and actions. */
export function createInput(canvas) {
  let keys = new Set();
  let actions = 0;
  let dragging = false;
  let lastPointerAngle = 0;
  let pendingTurn = 0;

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height * 0.46;
    return Math.atan2(y, x);
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastPointerAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    pendingTurn += delta;
    lastPointerAngle = angle;
  });
  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_BEGIN;
      event.preventDefault();
    } else if (event.code === 'KeyR') {
      actions |= ACTION_RESTART;
    } else if (event.code === 'KeyM') {
      actions |= ACTION_TOGGLE_SOUND;
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });
  window.addEventListener('blur', () => {
    keys = new Set();
    dragging = false;
  });

  return {
    /** The ring's turn this frame, in radians: drag first, then the keys. */
    direction(step) {
      let turn = pendingTurn;
      pendingTurn = 0;
      const speed = (RING_SPEED_DEG * Math.PI) / 180;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) turn -= speed * step;
      if (keys.has('ArrowRight') || keys.has('KeyD')) turn += speed * step;
      return turn;
    },
    /** Actions pressed since the last read (begin, restart, sound). */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
