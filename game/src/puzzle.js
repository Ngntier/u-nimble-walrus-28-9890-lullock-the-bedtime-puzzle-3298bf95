// The puzzle: one slow ring of moon petals turning around a quiet moon.
// Each petal has its own star marker on the fixed sky. Turn the ring until a
// petal's notch meets its star and it settles there, glowing, and stays.
// Settling a petal dims the room a little and quiets the hum a little; when
// the last petal rests, the puzzle is done and the breathing cue begins.
// There is no score, no timer and no way to fail: the ring only ever turns.

import { OFFSET_SPREAD_DEG, PETALS, TOLERANCE_DEG } from './config.js';
import { shuffled } from './random.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

/** Wrap an angle to (-PI, PI]. */
export function wrapAngle(angle) {
  let wrapped = angle % TAU;
  if (wrapped > Math.PI) wrapped -= TAU;
  if (wrapped <= -Math.PI) wrapped += TAU;
  return wrapped;
}

/**
 * A fresh puzzle from `random`: the ring starts at rest, each petal offset
 * from its star by its own amount, so the petals settle one at a time as the
 * ring is turned either way.
 */
export function createPuzzle(random) {
  const offsets = shuffled(OFFSET_SPREAD_DEG, random).map((degrees) => degrees * DEG);
  const petals = offsets.map((offset, index) => ({
    home: (index / PETALS) * TAU,
    offset,
    settled: false,
    glow: 0,
  }));
  return { ringAngle: 0, petals, settledCount: 0, calm: 0 };
}

/** How settled the session is, 0 at the first turn, 1 when every petal rests. */
export function calmOf(puzzle) {
  return puzzle.settledCount / PETALS;
}

/**
 * Turn the ring by `delta` radians and settle any petal whose notch has come
 * within tolerance of its star. Returns the petals that settled on this turn.
 */
export function turnRing(puzzle, delta) {
  puzzle.ringAngle = wrapAngle(puzzle.ringAngle + delta);
  const newly = [];
  for (const petal of puzzle.petals) {
    if (petal.settled) continue;
    const gap = Math.abs(wrapAngle(puzzle.ringAngle + petal.offset));
    if (gap <= TOLERANCE_DEG * DEG) {
      petal.settled = true;
      petal.glow = 1;
      puzzle.settledCount += 1;
      newly.push(petal);
    }
  }
  puzzle.calm = calmOf(puzzle);
  return newly;
}

/** The ring angle that would settle `petal` (its target, for staged scenes). */
export function settleAngle(petal) {
  return wrapAngle(-petal.offset);
}

/** Ease each settled petal's glow toward its resting shimmer. */
export function easeGlow(puzzle, step) {
  for (const petal of puzzle.petals) {
    const target = petal.settled ? 0.55 + 0.45 * Math.sin(performance.now() / 1400 + petal.home) : 0;
    petal.glow += (target - petal.glow) * Math.min(1, step * 2);
  }
}
