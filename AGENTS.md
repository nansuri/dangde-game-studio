# AGENTS.md — Dangde Games Studio

Persistent guidance for any agent working in this repository. Keep it short and true.

## What this project is

A web gaming portal for Indonesian kids/families. Flagship title: **Trick or Answer** (ular tangga edukasi) with 15 learning mini-games, in Bahasa Indonesia. iPad-first, child-safe.

## Golden rules

1. **No build step, no bundler.** Vanilla ES Modules + plain CSS. Do **not** add a framework, TypeScript, or a bundler unless the user explicitly asks.
2. **One runtime dependency only** (`ws`). Prefer the standard library. Get approval before adding a dependency.
3. **Game content is Bahasa Indonesia.** Code comments/identifiers may be English.
4. **Child safety:** no third-party trackers, no outbound links without a parental gate, no account/email/personal data collection. Guest/local play only.
5. **iPad/touch first:** big tap targets, tap (not drag) interactions, narrate actions, positive reinforcement only (never harsh buzzers).
6. **Verify before claiming done** (see below). Never leave the app in a state that throws at import time.

## Commands

```bash
./run-local.sh            # install deps if needed + run at http://localhost:8080 (no Docker)
./run-local.sh dev        # auto-reload
./deploy.sh up            # Docker build + run (host port 8090; see README)
npm start                 # plain node server.js
npm run sw                # regenerate the offline service worker (public/sw.js)
npm run audio:generate    # (re)generate narration clips (see public/audio/README.md)
npm run sfx:fetch         # (re)fetch the Tebak Suara sound effects (scripts/fetch-sfx.mjs)
npm run music:generate    # (re)generate the background-music track (scripts/generate-music.mjs)
```

Port is set with `PORT` (default 8080 for `npm start`/`run-local.sh`; the Docker deploy defaults to `8090`). Health endpoint: `GET /healthz`.

## Architecture in one screen

- `server.js` — static file server + WebSocket rooms (online play). Imports the shared engine.
- `public/js/engine.js` — **shared, DOM-free game engine** (board generation, tiles, turns, dice, win/podium). Used by both the browser (pass-and-play) and the Node server (online). Keep it DOM-free.
- `public/js/app.js` — router/shell. `SCREENS` maps a route name → renderer; `app.go(name, params)`.
- `public/js/screens/` — `home`, `sandbox`, `board`, `end`, `parents` (the parent-facing mini-game/sub-mini-game guide), plus `macro/` (the four V2 catalog games and three Main Sendiri solo games; `solo.js` holds their shared helpers).
- `public/js/data/minigames.js` — the registry of all 15 mini-games (id/title/emoji/subject/color).
- `public/js/data/parentGuide.js` — parent-facing copy + the sub-levels ("sub-mini-games") of each mini-game, keyed by the same ids as `MINIGAMES`, plus each level's `soal` (questions per round) and `variasi` (how many questions it can draw from); rendered by `screens/parents.js`. Keep in sync when a mini-game gains a variant or its data changes.
- `public/js/data/art.js` — hand-drawn inline-SVG illustrations (`ART`, `art(id)`, `clockSVG(h,m)`) so kids aren't confused by ambiguous emoji; used by `common.js`, several mini-games, and the dashboard (`screens/home.js`).
- `public/js/data/doa.js` — the doa list (Arabic + latin + meaning), shared by the mini-game and the audio generator.
- `public/js/minigames/` — one module per mini-game + `common.js` helpers (`choice`, `orderChallenge`, `narrateBar`).
- `public/js/ui.js` — DOM helpers (`h`, `clear`, `openModal`, `toast`, `showMoment`, `shuffle`, `randInt`, `pick`, `AVATARS`).
- `public/js/celebrate.js` — the end-of-game congratulation pop-up (`showCelebration`): full-screen confetti + trophy overlay with a celebration tune, shown when a match finishes. Dismisses to reveal the podium.
- `public/js/audio.js` — narration + SFX + music. `narrate(id, fallback)`/`sound(id, fallback)` play local assets from `public/audio/` when present, else device Web Speech / WebAudio. Voice lines share **one channel**: `narrate`/`speak` always interrupt the previous line (recorded asset or TTS) so two voices never overlap, and a cancelled TTS phrase-chain can't resume. `startBackgroundMusic()`/`setMusicEnabled(on)` run the looping **background track** app-wide (ducked under narration; preference kept in `localStorage`); `sfx.fanfare()` + `playCelebrationMusic()` are the short end-of-game jingle. `audioAssets.js` + the generated `audioAssetManifest.js` (voice/sfx) and `musicAssets.js` (music) back the asset side; generate narration (free) with `npm run audio:generate` (`--provider=gtts` default, `--provider=say` offline on macOS, `elevenlabs` optional), the six real-world sound effects with `npm run sfx:fetch` (`scripts/fetch-sfx.mjs`, credited in `public/audio/sfx/CREDITS.md`), and the music with `npm run music:generate`. Fixed, data-driven lines are keyed by their **text** (`public/js/data/speechKey.js` → the generated `SPEECH_ASSETS`), so `speak()` auto-prefers a recording; only lines built from runtime numbers/names stay on TTS.
- `public/js/musicAssets.js` — **generated** id → `/audio/music/*` map (`MUSIC_ASSETS`) for the looping background track(s). Edit `scripts/generate-music.mjs`, then run `npm run music:generate`. Never hand-edit.
- `public/js/net.js` — WebSocket client for online rooms.
- `public/sw.js` — **generated** offline service worker (PWA). Edit `scripts/generate-sw.mjs`, then run `npm run sw`. Never hand-edit `sw.js`.
- `docs/` — product docs: `mvp-plan.md` (PRD), `mini-games/trick-or-answer/` (one `.md` per mini-game + `README.md` index), `catalog-games/` (one `.md` per catalog card + `README.md` index).

See **`.agents/HANDOVER.md`** for the full map and extension guide.

## Offline (PWA)

`public/sw.js` precaches the app shell so **pass-and-play works offline** (online rooms still need the server). Service workers only run on **HTTPS or `http://localhost`**. After adding/renaming files in `public/`, run `npm run sw` and commit the regenerated `public/sw.js`. `server.js` serves app code (HTML/JS/CSS/JSON) with `Cache-Control: no-cache` (only icons/images/audio/fonts get a long cache), so new catalog cards and screens appear without a hard refresh. If assets still look stale, unregister the worker from DevTools.

## Verify your change

Run all of these (fast):

```bash
# 1. Every JS module parses
for f in $(find public server.js -name '*.js'); do node --check "$f" || exit 1; done
# 2. Server boots
PORT=8123 node server.js & sleep 1; curl -fsS http://127.0.0.1:8123/healthz; kill %1
# 3. (recommended) DOM smoke test with jsdom
npm install --no-save jsdom && node scripts/smoke.mjs   # see scripts/ if present
```

If you add/change a mini-game, also load it in the Sandbox (board → land on a question tile) or run the jsdom smoke test.

If you add or rename files under `public/`, also refresh the offline cache list with `npm run sw` (and commit the regenerated `public/sw.js`).

## Extending the platform

Two skills are provided (invoke as `@create-minigame` / `@create-catalog-game`):

- **create-minigame** — add a new learning mini-game (answer-tile game).
- **create-catalog-game** — add a new card to the home catalog.

Workflow: invoke the skill → it drops a fill-in template in `docs/` → you fill it → invoke again → the agent implements it. See `.agents/README.md`.

## Don'ts

- Don't edit `docs/mvp-plan.md` unless asked; it's the source PRD.
- Don't commit `node_modules/`, `.env`, or secrets.
- Don't break the shared engine's DOM-free contract.
