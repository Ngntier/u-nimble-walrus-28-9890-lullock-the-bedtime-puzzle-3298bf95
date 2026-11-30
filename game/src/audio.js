// The sound of the room: a soft low hum that starts on the first touch and
// a single bell note each time a petal settles. Everything is synthesized
// with the Web Audio API — no audio files, no network. The hum grows
// quieter as the room dims, and the bell notes grow softer too, so the
// session ends quieter than it began.

import { DIM_MAX, QUIET_MAX } from './config.js';

/** Pentatonic notes, one per petal, climbing as the puzzle settles. */
const CHIME_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

/**
 * The lullaby: a low pad of three detuned sines through a slow filter, plus
 * one bell per settled petal. Created lazily, on the player's first gesture,
 * because browsers will not let a page sing before it is touched.
 */
export function createLullaby() {
  let context = null;
  let padGain = null;
  let muted = false;
  let calm = 0;

  function ensureContext() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.4;
      padGain = context.createGain();
      padGain.gain.value = 0;
      padGain.connect(filter);
      filter.connect(context.destination);
      // A low F major wash: F3, C4, F4, each breathing at its own slow rate.
      const voices = [174.61, 261.63, 349.23];
      voices.forEach((frequency, index) => {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.detune.value = index === 1 ? 4 : -3;
        const voiceGain = context.createGain();
        voiceGain.gain.value = index === 0 ? 0.5 : 0.3;
        const lfo = context.createOscillator();
        lfo.frequency.value = 0.07 + index * 0.03;
        const lfoGain = context.createGain();
        lfoGain.gain.value = 0.12;
        lfo.connect(lfoGain);
        lfoGain.connect(voiceGain.gain);
        voice.connect(voiceGain);
        voiceGain.connect(padGain);
        voice.start();
        lfo.start();
      });
      return true;
    } catch {
      return false;
    }
  }

  /** How loud the room is now: the hum fades as the calm deepens. */
  function roomLevel() {
    return muted ? 0 : 0.16 * (1 - QUIET_MAX * calm);
  }

  return {
    /** Start the hum (call from a click or key press). */
    begin() {
      if (!ensureContext()) return;
      if (context.state === 'suspended') void context.resume();
      padGain.gain.setTargetAtTime(roomLevel(), context.currentTime, 1.2);
    },
    /** Tell the sound how settled the puzzle is; the hum follows, slowly. */
    setCalm(value) {
      calm = value;
      if (context && padGain) padGain.gain.setTargetAtTime(roomLevel(), context.currentTime, 1.5);
    },
    /** One soft bell for a petal settling; later bells are quieter. */
    chime(step) {
      if (!ensureContext() || muted) return;
      const now = context.currentTime;
      const bell = context.createOscillator();
      bell.type = 'sine';
      bell.frequency.value = CHIME_NOTES[Math.min(step, CHIME_NOTES.length - 1)];
      const bellGain = context.createGain();
      const level = 0.22 * (1 - DIM_MAX * calm);
      bellGain.gain.setValueAtTime(0, now);
      bellGain.gain.linearRampToValueAtTime(level, now + 0.02);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      bell.connect(bellGain);
      bellGain.connect(context.destination);
      bell.start(now);
      bell.stop(now + 2.5);
    },
    /** A slow swell under each breath in, fading as the breath leaves. */
    breatheSwell(rising) {
      if (!ensureContext() || muted) return;
      const now = context.currentTime;
      const swell = context.createOscillator();
      swell.type = 'sine';
      swell.frequency.value = 130.81;
      const swellGain = context.createGain();
      swellGain.gain.setValueAtTime(0.0001, now);
      swellGain.gain.linearRampToValueAtTime(rising ? 0.05 : 0.0001, now + 4.5);
      swell.connect(swellGain);
      swellGain.connect(context.destination);
      swell.start(now);
      swell.stop(now + 5);
    },
    toggleMuted() {
      muted = !muted;
      if (context && padGain) padGain.gain.setTargetAtTime(roomLevel(), context.currentTime, 0.4);
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
