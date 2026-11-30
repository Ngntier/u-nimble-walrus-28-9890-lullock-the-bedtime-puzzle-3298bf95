// The screenshot scenes behind ?shot=start|dim|breathe. Each one plays the
// real rules forward from a fresh puzzle — turning the ring in small steps
// through the same turnRing that a player's drag calls — so the frame is
// what a short session really looks like, and the same seed always gives
// the same frame.

import { PETALS } from './config.js';
import { createPuzzle, settleAngle, turnRing, wrapAngle } from './puzzle.js';
import { SCREEN_BREATH, SCREEN_PLAY } from './render.js';

/** Turn the ring toward `target` in small steps, settling petals on the way. Stops early once `count` petals rest. */
function turnTo(puzzle, target, count) {
  const step = 0.02;
  for (let guard = 0; guard < 2000; guard += 1) {
    if (puzzle.settledCount >= count) return;
    const gap = wrapAngle(target - puzzle.ringAngle);
    if (Math.abs(gap) < step) {
      turnRing(puzzle, gap);
      return;
    }
    turnRing(puzzle, Math.sign(gap) * step);
  }
}

/** Settle `count` petals, nearest targets first, by turning the ring to them. */
function settleCount(puzzle, count) {
  const targets = puzzle.petals
    .map((petal) => settleAngle(petal))
    .sort((a, b) => Math.abs(a) - Math.abs(b));
  for (const target of targets) {
    if (puzzle.settledCount >= count) return;
    turnTo(puzzle, target, count);
  }
}

/**
 * Set `session` to the named scene (start, dim or breathe; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, session) {
  session.puzzle = createPuzzle(session.random);
  if (name === 'breathe') {
    settleCount(session.puzzle, PETALS);
    session.screen = SCREEN_BREATH;
    // Midway through the first slow breath in: the circle is grown, the
    // words "breathe in…" are on screen.
    session.breathStartedAt = session.now - 3000;
    return SCREEN_BREATH;
  }
  if (name === 'dim') {
    settleCount(session.puzzle, 6);
    session.screen = SCREEN_PLAY;
    return SCREEN_PLAY;
  }
  settleCount(session.puzzle, 1);
  session.screen = SCREEN_PLAY;
  return SCREEN_PLAY;
}
