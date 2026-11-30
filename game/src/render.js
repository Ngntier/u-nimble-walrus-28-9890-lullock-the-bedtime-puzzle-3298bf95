// The painting: a dusk sky, a quiet moon, and one slow ring of petals.
// Everything is drawn on one canvas with plain 2D shapes — no images, no
// fonts to fetch — so the picture is the same offline as on. The scene dims
// as petals settle (a dark veil drawn over the picture, never over the
// words), and the stars come out as the room darkens.

import { BREATHS, BREATH_IN_SECONDS, BREATH_OUT_SECONDS, DIM_MAX, PALETTE, PETALS } from './config.js';
import { wrapAngle } from './puzzle.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_DONE = 'done';

/** Mix two hex colours by `amount` (0 = first, 1 = second). */
function mix(hexA, hexB, amount) {
  const read = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
  const [rA, gA, bA] = read(hexA);
  const [rB, gB, bB] = read(hexB);
  const pick = (a, b) => Math.round(a + (b - a) * amount);
  return `rgb(${pick(rA, rB)}, ${pick(gA, gB)}, ${pick(bA, bB)})`;
}

/** A four-point star, the marker each petal is looking for. */
function drawStar(ctx, x, y, radius, colour) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let point = 0; point < 8; point += 1) {
    const angle = (point / 8) * Math.PI * 2 - Math.PI / 2;
    const reach = point % 2 === 0 ? radius : radius * 0.32;
    const px = x + Math.cos(angle) * reach;
    const py = y + Math.sin(angle) * reach;
    if (point === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** One moon petal: a soft teardrop pointing away from the moon. */
function drawPetal(ctx, x, y, angle, length, width, fill, glow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  ctx.shadowColor = fill;
  ctx.shadowBlur = glow > 0 ? 14 + glow * 22 : 6;
  ctx.fillStyle = fill;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(0, -length / 2);
  ctx.bezierCurveTo(width / 2, -length / 4, width / 2, length / 4, 0, length / 2);
  ctx.bezierCurveTo(-width / 2, length / 4, -width / 2, -length / 4, 0, -length / 2);
  ctx.fill();
  ctx.restore();
  // The notch: a small pale dot at the petal's tip, the part that meets its star.
  ctx.save();
  ctx.fillStyle = 'rgba(255, 250, 230, 0.9)';
  ctx.beginPath();
  ctx.arc(x + Math.cos(angle) * (length / 2 + 4), y + Math.sin(angle) * (length / 2 + 4), 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The breathing circle: it grows as you breathe in, shrinks as you breathe out. */
export function breathPhase(elapsed) {
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const inCycle = elapsed % cycle;
  const rising = inCycle < BREATH_IN_SECONDS;
  const part = rising ? inCycle / BREATH_IN_SECONDS : (inCycle - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS;
  const breath = Math.floor(elapsed / cycle) + 1;
  return { rising, part, breath, done: breath > BREATHS };
}

/**
 * The renderer: holds the canvas, the seeded stars and the layout, and paints
 * one frame of `session` ({ puzzle, screen, breathStartedAt, now }).
 */
export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  const stars = Array.from({ length: 110 }, () => ({
    x: random(),
    y: random() * 0.85,
    radius: 0.6 + random() * 1.6,
    phase: random() * Math.PI * 2,
  }));

  function layout() {
    const width = canvas.width;
    const height = canvas.height;
    const small = Math.min(width, height);
    return {
      width,
      height,
      cx: width / 2,
      cy: height * 0.46,
      moonR: small * 0.19,
      ringR: small * 0.31,
      petalLength: small * 0.075,
      petalWidth: small * 0.042,
    };
  }

  function drawText(text, x, y, size, colour, alpha = 1, weight = 400) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colour;
    ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawSky(calm, width, height) {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, mix(PALETTE.skyTop, PALETTE.nightTop, calm));
    gradient.addColorStop(1, mix(PALETTE.skyBottom, PALETTE.nightBottom, calm));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  function drawStars(calm, width, height, now) {
    for (const star of stars) {
      const twinkle = 0.75 + 0.25 * Math.sin(now / 900 + star.phase);
      ctx.globalAlpha = (0.12 + 0.8 * calm) * twinkle;
      ctx.fillStyle = '#f4eeda';
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(lay, calm, now) {
    const { cx, cy, moonR } = lay;
    const halo = ctx.createRadialGradient(cx, cy, moonR * 0.4, cx, cy, moonR * 2.6);
    halo.addColorStop(0, PALETTE.moonHalo);
    halo.addColorStop(1, 'rgba(246, 227, 180, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, moonR * 2.6, 0, Math.PI * 2);
    ctx.fill();
    const face = ctx.createRadialGradient(cx - moonR * 0.3, cy - moonR * 0.3, moonR * 0.1, cx, cy, moonR);
    face.addColorStop(0, '#fdf6dd');
    face.addColorStop(1, PALETTE.moon);
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(cx, cy, moonR, 0, Math.PI * 2);
    ctx.fill();
    // Sleepy craters, faint as the night deepens.
    ctx.globalAlpha = 0.16 * (1 - calm * 0.5);
    ctx.fillStyle = '#d9c491';
    for (const [dx, dy, r] of [[-0.3, -0.15, 0.16], [0.25, 0.2, 0.12], [0.05, -0.4, 0.09]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * moonR, cy + dy * moonR, r * moonR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Closed eyes and a small smile: the moon is falling asleep too.
    ctx.strokeStyle = 'rgba(120, 100, 70, 0.55)';
    ctx.lineWidth = Math.max(2, moonR * 0.03);
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + side * moonR * 0.38, cy - moonR * 0.05, moonR * 0.14, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy + moonR * 0.28, moonR * 0.16, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  function drawRingAndPetals(lay, puzzle, now) {
    const { cx, cy, ringR, petalLength, petalWidth } = lay;
    ctx.save();
    ctx.strokeStyle = PALETTE.ring;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    for (const petal of puzzle.petals) {
      const angle = petal.home;
      const x = cx + Math.cos(angle) * ringR;
      const y = cy + Math.sin(angle) * ringR;
      drawStar(ctx, x, y, 9, petal.settled ? PALETTE.settled : 'rgba(232, 217, 168, 0.45)');
    }
    for (const petal of puzzle.petals) {
      const angle = petal.settled ? petal.home : wrapAngle(petal.home + puzzle.ringAngle + petal.offset);
      const x = cx + Math.cos(angle) * ringR;
      const y = cy + Math.sin(angle) * ringR;
      const fill = petal.settled ? PALETTE.settled : PALETTE.petal;
      drawPetal(ctx, x, y, angle, petalLength, petalWidth, fill, petal.glow);
    }
  }

  /** The dimming veil: the room darkens, the words stay readable. */
  function drawDim(calm, width, height) {
    if (calm <= 0) return;
    ctx.fillStyle = `rgba(4, 6, 16, ${(DIM_MAX * calm).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }

  function drawHud(lay, puzzle, muted) {
    const { width, height } = lay;
    const small = Math.min(width, height);
    drawText('L U L L O C K', width / 2, height * 0.055, Math.round(small * 0.032), PALETTE.text, 0.9, 600);
    const resting = puzzle.settledCount;
    const progress = resting === PETALS
      ? 'every petal is resting — the room is dark, the hum is quiet'
      : `${resting} of ${PETALS} petals resting · the room grows darker · the hum grows softer`;
    drawText(progress, width / 2, height * 0.93, Math.round(small * 0.026), PALETTE.textDim, 0.95);
    drawText('drag the ring, or ← → to turn it · M for sound ' + (muted ? '(off)' : '(on)'), width / 2, height * 0.965, Math.round(small * 0.02), PALETTE.textDim, 0.7);
  }

  function drawTitle(lay, puzzle) {
    const { width, height, cx, cy } = lay;
    const small = Math.min(width, height);
    ctx.fillStyle = 'rgba(5, 7, 18, 0.45)';
    ctx.fillRect(0, 0, width, height);
    drawText('Lullock', cx, cy - small * 0.34, Math.round(small * 0.085), PALETTE.text, 1, 600);
    drawText('a bedtime puzzle that dims you to sleep', cx, cy - small * 0.24, Math.round(small * 0.03), PALETTE.textDim, 1);
    drawText('Turn the ring slowly. Settle each petal on its star.', cx, cy + small * 0.36, Math.round(small * 0.028), PALETTE.text, 1);
    drawText('No score. No timer. Nothing to win.', cx, cy + small * 0.42, Math.round(small * 0.026), PALETTE.textDim, 1);
    drawText('Click or press Space to begin', cx, cy + small * 0.5, Math.round(small * 0.026), PALETTE.settled, 1, 600);
  }

  function drawBreath(lay, session) {
    const { width, height, cx, cy } = lay;
    const small = Math.min(width, height);
    ctx.fillStyle = 'rgba(4, 6, 16, 0.55)';
    ctx.fillRect(0, 0, width, height);
    const elapsed = (session.now - session.breathStartedAt) / 1000;
    const phase = breathPhase(Math.max(0, elapsed));
    const base = small * 0.16;
    const radius = base + phase.part * small * 0.13;
    const alpha = phase.rising ? 0.25 + phase.part * 0.55 : 0.8 - phase.part * 0.55;
    ctx.save();
    ctx.globalAlpha = Math.max(0.15, alpha);
    ctx.strokeStyle = PALETTE.breathe;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = Math.max(0.04, alpha * 0.22);
    ctx.fillStyle = PALETTE.breathe;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawText(phase.rising ? 'breathe in…' : 'breathe out…', cx, cy, Math.round(small * 0.045), PALETTE.text, 1, 600);
    drawText(`breath ${Math.min(phase.breath, BREATHS)} of ${BREATHS} — slow, all the way down`, cx, cy + small * 0.24, Math.round(small * 0.024), PALETTE.textDim, 1);
  }

  function drawDone(lay) {
    const { width, height, cx, cy } = lay;
    const small = Math.min(width, height);
    ctx.fillStyle = 'rgba(4, 6, 16, 0.6)';
    ctx.fillRect(0, 0, width, height);
    drawText('Goodnight.', cx, cy - small * 0.06, Math.round(small * 0.07), PALETTE.text, 1, 600);
    drawText('The room is dark, the hum is quiet, and you are done.', cx, cy + small * 0.05, Math.round(small * 0.028), PALETTE.textDim, 1);
    drawText('Press R or click to begin again', cx, cy + small * 0.13, Math.round(small * 0.024), PALETTE.settled, 1);
  }

  return {
    /** Paint one frame of the session. */
    draw(session) {
      const lay = layout();
      const { width, height } = lay;
      const calm = session.puzzle.calm;
      const now = session.now;
      drawSky(calm, width, height);
      drawStars(calm, width, height, now);
      drawMoon(lay, calm, now);
      drawRingAndPetals(lay, session.puzzle, now);
      drawDim(calm, width, height);
      if (session.screen === SCREEN_TITLE) drawTitle(lay, session.puzzle);
      else if (session.screen === SCREEN_BREATH) drawBreath(lay, session);
      else if (session.screen === SCREEN_DONE) drawDone(lay);
      else drawHud(lay, session.puzzle, session.muted);
    },
  };
}
