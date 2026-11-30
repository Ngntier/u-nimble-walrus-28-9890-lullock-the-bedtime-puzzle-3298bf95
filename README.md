# u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Ngntier/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Ngntier/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock — a bedtime puzzle that dims you to sleep. A complete, original, playable web app for desktop Chrome. No install, no network, no score, no timer, no fail state — one slow session for an adult switching off at the end of the day.

## The session

A sleepy moon hangs in a dusk sky, ringed by eight moon petals. Each petal has its own star waiting on the ring. Turn the ring slowly — drag it with the mouse, or hold ← / → — until a petal's notch meets its star and it settles there, glowing gold.

Every petal that settles does two things: the room grows a little darker, and the low hum grows a little quieter. The stars come out as the night deepens. When the last petal rests, the puzzle is done and the session closes on a short breathing cue: three slow breaths, five seconds in and five seconds out, following a circle that grows and shrinks. Then: *Goodnight.*

## Run it

```sh
node serve.ts
```

then open http://localhost:8080. Everything the app loads is a file under `game/` — there are no network requests, no fonts to fetch, no libraries.

## Controls

- **Drag the ring** with the mouse (or a finger) to turn it.
- **← / →** (or **A / D**) turn the ring at its gentle fixed pace.
- **Space / click** begins; **R** begins again after goodnight.
- **M** toggles the sound. The hum starts on your first touch, and each settled petal rings one soft bell note, quieter as the room quiets.

## Files

- `game/index.html` — the page: one canvas, one status line, one module.
- `game/src/main.js` — boot and the one loop; the four screens.
- `game/src/puzzle.js` — the ring, the petals, and settling.
- `game/src/render.js` — the dusk sky, moon, ring, breathing cue.
- `game/src/audio.js` — the synthesized hum and bell notes (Web Audio).
- `game/src/input.js` — drag and keyboard.
- `game/src/config.js` — tuning: pacing, palette, the wind-down curve.
- `game/src/random.js` — the seeded random source.
- `game/src/shots.js` — the staged screenshot scenes.
- `main.ts` — hands `game/` and `screenshots/` in as `/output/dossier.json`.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=nelit-ganti&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
