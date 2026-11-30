// Lullock tuning: geometry, palette, pacing and the wind-down curve.
// Everything here is chosen for slowness: nothing rushes, flashes or startles.

/** How many petals the ring carries; settling all of them ends the puzzle. */
export const PETALS = 8;
/** A petal settles when its notch is within this many degrees of its star. */
export const TOLERANCE_DEG = 6;
/** Keyboard rotation speed, degrees per second: a tired hand can follow it. */
export const RING_SPEED_DEG = 14;
/** How much darker the scene is once every petal rests (0 to 1). */
export const DIM_MAX = 0.55;
/** How much quieter the hum is once every petal rests (0 to 1). */
export const QUIET_MAX = 0.7;
/** Slow breaths that close the session. */
export const BREATHS = 3;
export const BREATH_IN_SECONDS = 5;
export const BREATH_OUT_SECONDS = 5;
/** The ring's starting offset spread, in degrees, before the seed shuffles it. */
export const OFFSET_SPREAD_DEG = [-150, -110, -70, -35, 5, 45, 90, 135];

export const PALETTE = {
  skyTop: '#232a52',
  skyBottom: '#0d1026',
  nightTop: '#0a0c22',
  nightBottom: '#05060f',
  moon: '#f6e3b4',
  moonHalo: 'rgba(246, 227, 180, 0.16)',
  petal: '#a9b4e8',
  petalEdge: '#7d89c4',
  settled: '#f2cd8a',
  star: '#e8d9a8',
  ring: 'rgba(200, 208, 240, 0.28)',
  text: '#e9e6f5',
  textDim: '#b9b6cf',
  breathe: 'rgba(233, 230, 245, 0.85)',
};
