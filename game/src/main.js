// Boot and the one loop: input is read every frame, the puzzle advances in
// fixed 1/60 s steps, and the renderer paints what is there. The session
// moves through four screens: title, play, breathing, goodnight. Turning the
// ring settles petals; settling the last one opens the breathing cue, and
// three slow breaths close the session.
//
// ?seed=N fixes the petal offsets and the stars. ?shot=start|dim|breathe
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.

import { createRandom } from './random.js';
import { createLullaby } from './audio.js';
import { createPuzzle, easeGlow, turnRing } from './puzzle.js';
import { ACTION_BEGIN, ACTION_RESTART, ACTION_TOGGLE_SOUND, createInput } from './input.js';
import { breathPhase, createRenderer, SCREEN_BREATH, SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;
/** Seconds of quiet after the last petal settles before the breathing cue. */
const BREATH_DELAY_SECONDS = 1.2;
/** Fixed step, seconds, matching the puzzle's gentle pace. */
const STEP_SECONDS = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const renderer = createRenderer(canvas, createRandom(seed ^ 0x9e3779b9));
const lullaby = createLullaby();

const session = {
  random,
  puzzle: createPuzzle(random),
  screen: SCREEN_TITLE,
  breathStartedAt: 0,
  breathSettledAt: 0,
  lastBreathRising: true,
  now: performance.now(),
  muted: false,
};

function fitCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function runShot(name) {
  stageShot(name, session);
  let painted = 0;
  function paint() {
    renderer.draw(session);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    session.puzzle = createPuzzle(createRandom(Math.floor(Math.random() * 4294967296)));
    session.screen = SCREEN_PLAY;
    lullaby.begin();
    lullaby.setCalm(0);
    announce('Lullock. Turn the ring slowly, and settle each petal on its star.');
  }

  function openBreathing(now) {
    session.screen = SCREEN_BREATH;
    session.breathStartedAt = now;
    session.lastBreathRising = true;
    lullaby.breatheSwell(true);
    announce('Every petal is resting. Breathe in… and out… three slow breaths.');
  }

  function closeSession() {
    session.screen = SCREEN_DONE;
    announce('Goodnight. The room is dark, the hum is quiet, and you are done.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_TOGGLE_SOUND) {
      session.muted = lullaby.toggleMuted();
      announce(session.muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_BEGIN && (session.screen === SCREEN_TITLE || session.screen === SCREEN_DONE)) {
      beginSession();
    } else if (actions & ACTION_RESTART && session.screen !== SCREEN_TITLE) {
      beginSession();
    }
  }

  function step() {
    if (session.screen !== SCREEN_PLAY) return;
    const turned = input.direction(STEP_SECONDS);
    if (turned !== 0) {
      const settled = turnRing(session.puzzle, turned);
      for (const petal of settled) {
        lullaby.chime(session.puzzle.settledCount - 1);
        lullaby.setCalm(session.puzzle.calm);
      }
      if (settled.length > 0) {
        announce(session.puzzle.settledCount === 8
          ? 'The last petal is resting.'
          : `${session.puzzle.settledCount} of 8 petals resting.`);
      }
      if (session.puzzle.settledCount === 8 && session.breathSettledAt === 0) {
        session.breathSettledAt = session.now;
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    session.now = now;
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (session.screen === SCREEN_PLAY || session.screen === SCREEN_TITLE) {
      while (accumulator >= STEP_SECONDS && (session.screen === SCREEN_PLAY || session.screen === SCREEN_TITLE)) {
        step();
        accumulator -= STEP_SECONDS;
      }
      easeGlow(session.puzzle, STEP_SECONDS);
    } else {
      accumulator = 0;
    }
    if (session.screen === SCREEN_PLAY && session.breathSettledAt > 0 && (now - session.breathSettledAt) / 1000 >= BREATH_DELAY_SECONDS) {
      session.breathSettledAt = 0;
      openBreathing(now);
    }
    if (session.screen === SCREEN_BREATH) {
      const phase = breathPhase(Math.max(0, (now - session.breathStartedAt) / 1000));
      if (phase.done) closeSession();
      else if (phase.rising !== session.lastBreathRising) {
        session.lastBreathRising = phase.rising;
        lullaby.breatheSwell(phase.rising);
      }
    }
    renderer.draw(session);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) lullaby.setCalm(session.puzzle.calm);
  });

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
