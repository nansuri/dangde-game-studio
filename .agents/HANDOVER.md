# Agent Handover — Dangde Games Studio

Full context for continuing work on this project. Read `AGENTS.md` (root) first for the
non-negotiables, then this file. The original product requirements are in `docs/mvp-plan.md`.

---

## 1. TL;DR

- **What:** A web portal of kids' learning games, in Bahasa Indonesia, iPad-first.
- **Flagship:** *Trick or Answer* — an educational Snakes & Ladders for 2–6 players.
- **Stack:** Node.js (static server + WebSocket) + vanilla ES Modules + plain CSS. **No build step.**
  The only runtime dependency is `ws`.
- **Play modes:** pass-and-play on one device, and online rooms via a 4-letter code.
- **Extend by:** adding a mini-game (answer-tile game) or a catalog card — see the skills.

---

## 2. Run & deploy

| Goal | Command |
| --- | --- |
| Run locally (no Docker) | `./run-local.sh` (or `PORT=3000 ./run-local.sh`) |
| Auto-reload dev | `./run-local.sh dev` |
| Docker (server) | `./deploy.sh up` (host port default `8090`, auto-picks a free one) |
| Preview deploy port | `./deploy.sh port` |
| Plain node | `npm start` |
| Health check | `GET /healthz` → `ok` |

Environment: `PORT` (default `8080`), `HOST` (default `0.0.0.0`).

`deploy.sh` resolves a **free host port automatically** (default `HOST_PORT=8090`, deliberately
different from the local dev server on `8080`; bumped up to `PORT_SCAN_LIMIT` times when busy;
`AUTO_PORT=false` to fail instead). `CONTAINER_PORT` defaults to `8090` too (the app's own default
for `npm start` stays `8080`). `health`/`status`/`logs` follow the running container's published
port. `HOST_BIND=127.0.0.1` binds localhost only.

---

## 3. File map

```
server.js                     # HTTP static server + WebSocket "Ruang Online" rooms
Dockerfile / docker-compose.yml / deploy.sh / run-local.sh
AGENTS.md                     # short always-on rules
.agents/                      # this handover kit + skills
public/
  index.html                  # app shell + PWA meta + service-worker registration
  manifest.webmanifest        # PWA metadata
  sw.js                       # GENERATED offline service worker (npm run sw)
  icons/                      # PWA icons (regenerate: node scripts/generate-icons.mjs)
  audio/                      # local narration (voice/) + sfx + background music (music/); see audio/README.md
  css/styles.css              # all styles: design tokens (:root), components, a "Calm refresh" block (surfaces + motion) and the iPad/touch layer at the bottom
  css/macro-games.css         # styles for the V2 macro-game + Main Sendiri screens
  js/
    app.js                    # router + shell; SCREENS map; app.go(name, params); topbar + ☰ main menu
    engine.js                 # SHARED, DOM-FREE game engine (browser + node)
    ui.js                     # DOM helpers: h, clear, openModal, toast, showMoment, shuffle, randInt, pick, AVATARS
    celebrate.js              # end-of-game congratulation pop-up: showCelebration() = confetti + trophy + music
    audio.js                  # narration + sfx + music; narrate()/sound() prefer local assets, else Web Speech/WebAudio; startBackgroundMusic()/setMusicEnabled()
    audioAssets.js            # plays local voice/sfx + the looping music track (own element); reads the manifest
    audioAssetManifest.js     # GENERATED voice/sfx id -> /audio/* map (npm run audio:generate)
    musicAssets.js            # GENERATED music id -> /audio/music/* map (npm run music:generate)
    net.js                    # WebSocket client (OnlineSession)
    data/minigames.js         # registry of all 15 mini-games
    data/parentGuide.js       # parent-facing copy + each mini-game's sub-levels, with soal-per-babak & variasi counts
    data/art.js               # hand-drawn inline-SVG illustrations (ART map, art(), clockSVG()) used instead of emoji
    minigames/
      common.js               # choice(...), orderChallenge(...), narrateBar(...), artFigure(...)
      index.js                # RUNNERS map id -> run(root, opts); runMiniGame(id, root, opts)
      <id>.js                 # one module per mini-game
    screens/
      home.js                 # dashboard: hero + featured row + age-filtered game library (CATALOG array)
      sandbox.js              # guided match setup (players, board, play mode, online lobby)
      board.js                # the board game screen (the core)
      end.js                  # victory podium + badges; opens the congratulation pop-up (celebrate.js)
      parents.js              # "Panduan Orang Tua": lists every mini-game + its sub-mini-games, each with soal/babak & variasi (screen: 'parents')
      macro/                  # catalog titles with their own screens, wrapping the mini-game library
        common.js             # playerSetup(), runChallenge(), pickGame(), toEnd()
        kereta.js             # Petualangan Kereta Nusantara (screen: 'kereta')
        pasar.js              # Pasar Raya Ceria (screen: 'pasar')
        kebunAjaib.js         # Kebun Ajaib Dangde (screen: 'kebun-ajaib')
        benteng.js            # Benteng Juara (screen: 'benteng')
        solo.js               # shared helpers for the single-player (Main Sendiri) titles
        kiko.js               # Teman Kiko (screen: 'kiko')
        pulauBintang.js       # Petualangan Pulau Bintang (screen: 'pulau-bintang')
        detektif.js           # Misi Harian Detektif Cilik (screen: 'detektif')
scripts/
  generate-icons.mjs          # PWA icon generator (no deps)
  generate-audio-assets.mjs   # build-time narration generator, free by default (npm run audio:generate)
  fetch-sfx.mjs               # bundles the 6 Tebak Suara sound effects from Wikimedia (npm run sfx:fetch)
  generate-music.mjs          # offline background-music synth -> public/audio/music/*.m4a (npm run music:generate)
  generate-sw.mjs             # offline service-worker precache generator
  smoke.mjs                   # jsdom DOM smoke test (dev only)
docs/
  mvp-plan.md                 # original PRD (historical; describes the first 9 games)
  mini-games/trick-or-answer/ # one .md per mini-game + README.md index
    additional-games-dec.md   # design notes for modules 5.10-5.15
  catalog-games/              # one .md per home-catalog card + README.md index
```

---

## 4. Data flow

### Pass-and-play (local)
`home` → `sandbox` (build config) → `new Game(config)` → `board` drives the engine directly:
`game.roll()` → animate → `game.resolveLanding()` → run mini-game → `game.submitAnswer(ok)` /
`game.submitLadder(ok)` → next turn. `game.view()` is the single source of truth for rendering.

### Online ("Ruang Online")
The **server is authoritative**. It holds a `Game` instance per room.
Flow: client `roll` → server rolls, broadcasts `rolled{roll, view}` → all clients animate →
active client sends `landed` → server `resolveLanding()`, broadcasts `event{event, view}` →
active client runs the mini-game and sends `answer`/`ladder` → server broadcasts `result{result, view}`.
Every message carries an updated `view`. Each client mirrors it with `game.applyView(view)`.
Mini-game *rendering* always happens on the active player's device; only the **outcome** is sent.

### The engine contract (`public/js/engine.js`)
- **Must stay DOM-free** so the Node server can import it.
- Board: `createBoard(n, rng)`; coordinates via `coordOf(index, n)` / `indexOf(coord, n)`.
  Columns `1..N` left→right, rows `A..` bottom→top, start `A1` (bottom-left), zig-zag path.
- Tiles: `TILE.ANSWER` (~60%), `TILE.LADDER` (~15%), `TILE.TRICK` (~15%), `TILE.SAFE` (~10%).
- Turns: `roll()`, `resolveLanding()`, `submitAnswer(correct)`, `submitLadder(correct)`.
- Win: reaching/passing the last tile (Boustrophedon). Podium ranked by stars → position.
- `view()` serializes state; `applyView(view)` mirrors it (online).

### UI shell & modals
- **Topbar** (`app.js`): brand, audio toggle, and a ☰ **main menu** (`openMainMenu`) with quick links
  (Beranda / Mulai permainan / Dengarkan sapaan). Every non-home screen also gets a back button.
- **Home dashboard** (`screens/home.js`) is now a **game-library hub**: hero (greeting + trust
  stats) → featured quick-start row → a live **age-filtered library grid** of `CATALOG` cards →
  a compact "Segera Hadir" strip → parent tip. The age chips (`selectAge` → `renderLibrary`) filter
  the grid in place and also seed `openCatalog(app, state)`, which opens the same cards in a modal
  (reachable from ☰ and the "Jelajahi Semua" card). Each card carries a `theme` gradient + a
  playable/solo/soon tag.
- **Sandbox** (`screens/sandbox.js`): guided 3-step setup (Pemain → Papan → Main!) with choice sections.
- **Macro-games** (`screens/macro/`): the catalog titles with their own board screens. Each
  *wraps* the mini-game library instead of using the engine. A `CATALOG` card routes to one via its
  `screen` field (`app.go(game.screen, { gameId })`); the shared `common.js` supplies the player-setup
  panel, `runChallenge()` (runs any mini-game in a modal), `pickGame()` and `toEnd()`. They are
  pass-and-play only (no online rooms).
  - Four multiplayer **V2** titles (`kereta`, `pasar`, `kebun-ajaib`, `benteng`).
  - Three single-player **Main Sendiri** titles (`kiko`, `pulau-bintang`, `detektif`) built on the
    shared `solo.js` helpers (age picker, star rows, and a `localStorage` progress store).
- **Board** (`screens/board.js`): rolling shows a **centred dice pop-up** (`.dice-overlay` /
  `.dice-pop` / `.dice-pop-die`). The die is drawn with CSS pips on a 3×3 grid (`.pip` / `.pip.on`,
  positions from `DICE_PIPS` in `board.js`) — it tumbles, lands on the value, announces `Dadu N`, then
  auto-closes and can be tapped to continue. The same `animateDice(value, who)` serves local and online
  rolls; screen cleanup clears its timers and removes the overlay.
- **Turn-event notices** (ladder climb, star earned, rest box) use `showMoment()` from `ui.js` — a
  centred card (`.moment-overlay` / `.moment-card`, `kind`: `good` | `star` | `warn` | `info`) that pops
  in and auto-dismisses (tap to continue). `board.js` wraps it in `flash()` so the same line is mirrored
  in the side log (`infoEl`). Navigating away sweeps stray `.dice-overlay` / `.moment-overlay` in `app.go`.
- **End-of-game celebration** (`public/js/celebrate.js`): when a match finishes, `screens/end.js`
  opens `showCelebration({ winner, replay })` — a full-screen `.celebrate-overlay` with falling
  `.confetti-piece` (CSS `confettiFall`, hidden under `prefers-reduced-motion`) over a `.celebrate-card`
  (animated trophy + `Selamat!` + winner chip + stars). It plays `audio.sfx.fanfare()` then the looping
  `audio.playMusic('celebrate')`, resolving `'primary'` (see podium) or `'replay'`; the tune stops on
  dismiss/navigation. The `piala` trophy is inline SVG from `data/art.js` (emoji fallback).
- **Board tiles** (`screens/board.js` + `styles.css`): each tile is a raised "card" (per-type gradient,
  top sheen, `border-radius: 22%`, soft shadow) with **inline-SVG art** (`TILE_ART` — a question badge,
  ladder, gift and star) instead of emoji, plus an `aria-label` (`TILE_LABEL`).
  Every ordinary tile also shows a **path-direction chevron** (`.tile-dir` + `TILE_CHEVRON`, rotated by
  `tileDir(row,col,n)` to `dir-right`/`dir-left`/`dir-up`) so the Boustrophedon flow is visible; the first
  and last tiles are marked as **milestones** (`.tile-start` green pennant + `.tile-cap` "Mulai",
  `.tile-finish` checkered flag + "Selesai"). 10×10 boards add `.board-dense` (labels hidden, larger art).
  Art is inline SVG, so no assets/build and it stays sharp and offline-safe.
- Modals use `openModal(render, { dismissible })` from `ui.js`, which also locks background scroll
  (`body.modal-open`). The new modal header pattern is `.menu-head` + an ✕ button.

### Narration & sound
- **One voice channel.** Recorded assets and device TTS must never talk over each other. `narrate()`
  and `speak()` each call `stopSpeaking()` first, which `cancel()`s TTS, pauses the current recorded
  clip and bumps a `voiceToken` so a cancelled phrase-chain can't resume. If an asset is present but
  its `play()` is blocked by the autoplay policy, `narrate()` falls back to TTS (guarded so a late
  fallback can't clash with a newer line). `isSpeaking()` reports the current state. This is why an
  item-tap in `orderChallenge` (TTS) cleanly cuts the prompt clip, and the praise clip cuts the next
  prompt instead of overlapping it.
- **Hybrid narration.** `narrate(id, fallbackText)` plays a reviewed local MP3
  (`public/audio/voice/<id>.mp3`) when the manifest has it, otherwise falls back to on-device TTS
  (`speak`). `sound(id, fallback)` does the same for recorded SFX (`public/audio/sfx/<id>.m4a`).
- The id → file map is **generated**: `public/js/audioAssetManifest.js` (`VOICE_ASSETS`, `SOUND_ASSETS`, `SPEECH_ASSETS`).
  It can ship empty so the app works TTS-only with no binaries; the committed set is filled in.
- Assets are produced **at build time** by `scripts/generate-audio-assets.mjs` (`npm run audio:generate`).
  Providers: `gtts` (default, free, no key, any OS → `.mp3`), `say` (free, offline, macOS → `.m4a`),
  `elevenlabs` (paid key; `-- --sounds` also makes SFX). `-- --manifest-only` just rebuilds the manifest
  from the files already on disk (no network). Review, then `npm run sw`. No key ever reaches the browser.
- The six **Tebak Suara sound effects** (`cat`, `train`, `frog`, `rain`, `angklung`, `guitar`) are real,
  short local recordings in `public/audio/sfx/` (`.m4a`), bundled from Wikimedia Commons by
  `scripts/fetch-sfx.mjs` (`npm run sfx:fetch`) and credited in `public/audio/sfx/CREDITS.md`. Without a
  file the game falls back to a spoken onomatopoeia, so keep them present for the audio-first quiz.
- Lines can be **Indonesian or Arabic**. Arabic doa ids (`doa*`) come from the shared pure-data module
  `public/js/data/doa.js` and are read by an Arabic voice (`gtts` `tl=ar`, `say` `Majed`); the mini-game
  uses `narrate(correct.id, correct.latin)` so the recitation is correct and the latin text is the fallback.
- Fixed prompts pass a stable id through `choice`/`orderChallenge` (`speakId`) or `playerSetup` (`narrateId`);
  strings with dynamic bits (numbers, names) intentionally stay on device TTS.
- Device TTS fallback: `audio.js` picks the best Indonesian voice (`id` → Indonesian name → Malay `ms` →
  broadly-available fallback) and `speak()` chunks long text into short phrases for mobile/Safari clarity.
- `unlockAudio()` (first `pointerdown`) resumes the audio context and preloads assets; the mute toggle
  (`setAudioEnabled`) and `stopSpeaking()` also stop local playback.
- **Background music.** A looping, Kahoot-style track (`public/audio/music/dangde-theme.m4a`) plays
  app-wide. It is **synthesised offline** by `scripts/generate-music.mjs` (`npm run music:generate`,
  pure-JS synth → WAV → `afconvert` AAC on macOS; no deps/network) and mapped in the generated
  `public/js/musicAssets.js`. `audio.js` owns the state: `startBackgroundMusic()` / `stopBackgroundMusic()`
  / `isMusicEnabled()` / `setMusicEnabled(on)` (preference in `localStorage['dangde.music']`, default on).
  The track lives in its own `<audio>` element — **not** the shared asset cache — so narration/SFX
  (`stopAudioAssets`) never cut it; instead `speak()`/`narrate()` **duck** it. It starts on first gesture
  and survives navigation (only the short end-of-game tune is stopped by `app.go`). Toggle: the 🎵 top-bar
  button and the ☰ menu entry. The end-of-game tune is `playCelebrationMusic()` (WebAudio `MELODIES`).
- Every mini-game narrates its prompt or ships a replay control. Shared SFX: `click`, `select`, `question`,
  `hop`, `dice`, `correct`, `wrong`, `star`, `ladder`, `trick`, `celebrate`, `clock`, `recycle`, `culture`,
  `listen`. Never add a harsh failure sound.

### Offline (service worker) & caching
- `public/sw.js` is **generated** by `scripts/generate-sw.mjs` (`npm run sw`). Never hand-edit it.
- Strategy: precache the whole shell on install, fetching with `cache: 'reload'` so a fresh deploy is
  never seeded from a stale HTTP cache; then **network-first** for navigations *and* assets, with the
  cache as the offline fallback. Filenames are not fingerprinted (no build step), so network-first keeps
  the app fresh instead of serving the previous deploy's JS for one load.
- Registered in `index.html`; `server.js` serves `/sw.js` with `Cache-Control: no-cache`.
- `server.js` serves app code (`.html/.js/.css/.json/.webmanifest`) with **`Cache-Control: no-cache`** plus
  `ETag`/`Last-Modified` for cheap 304 revalidation; only true assets (icons/images/audio/fonts) get a long
  `max-age`. Never re-add a blanket `max-age` to the unhashed JS/CSS — it hides catalog/screen updates.
- **Pass-and-play works offline; online rooms do not** (they need the WebSocket server).
- Service workers only run on **HTTPS or `http://localhost`** — a plain `http://<ip>:port` deploy will
  not register one. Regenerate + commit `sw.js` after adding/renaming files in `public/`.
- If a browser shows stale UI after a change: hard-reload, or DevTools → Application → Service Workers →
  Unregister. A Docker deploy must be rebuilt (`./deploy.sh up`) to pick up new files.

---

## 5. The mini-game contract

A mini-game is a module `public/js/minigames/<id>.js` exporting:

```js
export function run(root, { tier, mode }) -> Promise<boolean>
```

- `root` — a DOM element to render into (the modal body).
- `tier` — `'TK A' | 'TK B' | '1 SD' | '2 SD'`; use `levelOfTier(tier)` → `0 | 1 | 2`.
- `mode` — `'normal'` (answer tile) or `'ladder'` (harder; the board runs it twice for a streak).
- **Resolve `true` = correct, `false` = wrong.** Resolve *after* a short feedback delay (~1s) so the child sees the result.

Rules:
- Render only inside `root`. Use the shared helpers, don't touch the page shell.
- Narrate with `audio.narrate(id, fallbackText)` for fixed lines (asset-first, TTS fallback) or `audio.speak(text)` for dynamic text. Use `audio.sfx.*()`.
- New fixed narration ids live in `VOICE_LINES` (and optional SFX in `SOUND_PROMPTS`) in `scripts/generate-audio-assets.mjs`; add there, then `npm run audio:generate` and `npm run sw`. When you only reword an existing line, redo just that clip with `npm run audio:generate -- --only=<id>` (comma-separated; the manifest stays complete) — keep its `narrate(id, fallback)` text in sync.
- **Short fixed lines** are collected automatically from game data by `collectSpeechLines()` and keyed by text (`public/js/data/speechKey.js` → generated `SPEECH_ASSETS`), so `speak('…')` plays a recording with no id. Preview with `node scripts/generate-audio-assets.mjs --dry`. Lines built from runtime numbers/names stay on TTS.
- Never harsh buzzers; wrong answers explain the right one gently.
- Tap-based interactions only (no drag) for iPad/touch.
- Prefer `choice(...)` / `orderChallenge(...)` from `common.js`; write custom DOM only when needed.
- **Illustrate content, don't emoji it.** When a thing is ambiguous as an emoji (prayer postures, clock faces, traditional instruments), draw it: add an entry to `public/js/data/art.js` and render it with `artFigure(art('id'))` (or `opt.art` / `item.art` in `choice`/`orderChallenge`). Emoji stays the fallback (`item.emoji`) so an unart'd item still renders. Clocks use `clockSVG(hour, minute)`. Keep the SVG a full `<svg viewBox="0 0 100 100" class="art-svg">` string; CSS sizes the container (`.art-figure`, `.big-art`).

Register in two places:
1. `public/js/data/minigames.js` → add to `MINIGAMES` (`{ id, title, emoji, subject, color }`).
2. `public/js/minigames/index.js` → import and add to `RUNNERS`.

### The 15 games (by area)

| Area | Games |
| --- | --- |
| Matematika & Logika | `kebun`, `kasir`, `labirin`, `jamWaktu`, `polaBentuk` |
| Agama & Budi Pekerti | `doa`, `wudhu`, `sholat`, `anakBaik` |
| Bahasa | `kata` |
| Sains & Lingkungan | `pahlawanSampah`, `tubuhSehat` |
| Seni & Budaya | `mewarnai`, `nusantara`, `tebakSuara` |

The six games added in December are `jamWaktu`, `pahlawanSampah`, `nusantara`, `polaBentuk`,
`tubuhSehat`, and `tebakSuara` (design notes: `docs/mini-games/trick-or-answer/additional-games-dec.md`).
Per-game reference docs live in `docs/mini-games/trick-or-answer/`.

---

## 6. Where to add what

| I want to… | Do this |
| --- | --- |
| Add a learning mini-game | Use skill `@create-minigame` (or follow §5). |
| Add a home-catalog card | Use skill `@create-catalog-game` (edit `CATALOG` in `screens/home.js`; items render in the dashboard library grid **and** the catalog modal via `openCatalog`). Add a `theme: [from, to]` gradient for the cover and an `art: '<id>'` cover illustration (keep `emoji` as the fallback). |
| Add an illustration (cover, icon, mascot) | Draw an inline SVG in `public/js/data/art.js` (`ART`) and render it with `glyph(id, emoji)` in `screens/home.js` or `artFigure(art(id))` in mini-games; the emoji stays the fallback. No image files and no build step — see the "Illustrate content, don't emoji it" rule in §5. |
| Add a **playable** catalog game | Use skill `@create-catalog-game`: add the card with `playable: true` + a `screen` name, create `screens/macro/<name>.js` (reuse `common.js`), register it in `SCREENS` in `app.js`, add styles to `macro-games.css`, and extend `scripts/smoke.mjs`. |
| Document a game (reference doc) | Add `docs/mini-games/trick-or-answer/<id>.md` or `docs/catalog-games/<id>.md`, matching the existing files. |
| Change the home hero / dashboard | `renderHome()` + `CATALOG` in `screens/home.js`. |
| Change the topbar or ☰ main menu | `renderTopbar()` / `openMainMenu()` in `app.js` (incl. the 🔊 sound and 🎵 music toggles). |
| Improve narration / Indonesian voice | `audio.js` (`narrate`/`sound`, `speak`, `loadVoices`, `friendlyText`); record reviewed assets via `scripts/generate-audio-assets.mjs`. |
| Change board size/tile mix | `createBoard()` in `engine.js`; presets in `GRID_PRESETS`. |
| Add a trick card | `TRICKS` array in `engine.js` (then handle any new `effect` in `applyTrick`). |
| Change scoring/win rules | `Game` methods in `engine.js`. |
| Add stickers/badges | `BADGES` in `screens/end.js`. |
| Change the end-of-game celebration | `showCelebration()` in `celebrate.js` (+ its `.celebrate-*` styles) and the `.then()` branch in `screens/end.js`; sounds live in `audio.js` (`sfx.fanfare`, `playCelebrationMusic`/`MELODIES`). |
| Change or add background music | Tune the synth in `scripts/generate-music.mjs` → `npm run music:generate` → `npm run sw`. Playback/toggle lives in `audio.js` (`startBackgroundMusic`, `setMusicEnabled`) + `audioAssets.js`. |
| Change the dashboard welcome voice | Edit the `greetHome`/`greetHomeListen` text in `scripts/generate-audio-assets.mjs` (keep `screens/home.js` in sync), then `npm run audio:generate -- --only=greetHome,greetHomeListen` and `npm run sw`. |
| Add SFX or a one-shot tune | WebAudio: `sfx` / `MELODIES` + a `play…` function in `audio.js`. Recorded: add an id to `SOUND_PROMPTS` (`scripts/generate-audio-assets.mjs`) and a source row to `scripts/fetch-sfx.mjs`, then `npm run sfx:fetch`, `node scripts/generate-audio-assets.mjs --manifest-only`, `npm run sw`, and call `audio.sound(id, fallback)`. |
| Change offline caching / PWA | `scripts/generate-sw.mjs` → `npm run sw` (never edit `public/sw.js`). |
| Tune tablet layout/touch | the "iPad / tablet & touch optimizations" block in `styles.css`. |
| Add an online server message | `server.js` `wsc.on('message')` switch + a handler in `screens/board.js`. |

---

## 7. Conventions & style

- ES Modules, 2-space indent, semicolons, single quotes. Match the surrounding file.
- DOM building uses the `h(tag, props, ...children)` helper. Props: `class`, `text`, `onclick`, `style`, `dataset`.
- Mini-game modules are small generators; keep content arrays at the top of the file.
- `common.js` wraps choice/ordering games in `.mini-game-shell` (a `.mini-game-topline` header, a
  `.game-stage`, the narrated `.prompt`, `.options`/`.option`, and `.feedback`). Custom games
  (`labirin`, `kata`, `mewarnai`, `pahlawanSampah`, `tebakSuara`) keep their own themed layouts but must
  retain a replay control.
- CSS classes to reuse: `.prompt`, `.options`/`.option`, `.visual-stage`, `.enclosure`, `.feedback`,
  `.slots`/`.slot`, `.tray`/`.tray-card`, `.letter-tiles`/`.letter`, `.color-palette`/`.swatch`,
  `.dpad`, `.money`, `.phrase-card`, `.mini-game-shell`, `.maze-grid`, `.recycle-bins`, `.listen-button`.
  Prefer these so new games inherit the iPad styling.
- Shell/dashboard classes (in the "Playful dashboard and guided setup refresh" / "Dashboard refresh"
  blocks at the end of `styles.css`): `.hero` / `.hero-copy` / `.hero-mascots` / `.hero-actions` /
  `.hero-stats` / `.stat-chip`, `.eyebrow`, `.quick-start-card` / `.quick-start-cta`, `.browse-card`,
  `.library-section` / `.library-head` / `.count-pill` / `.dashboard-grid` / `.library-empty`,
  `.coming-section` / `.coming-grid`, `.game-card` / `.game-card-body` / `.cover-tag`, `.setup-progress` /
  `.setup-step`, `.choice-section`, `.mode-card`, `.age-chip`, `.main-menu` / `.menu-link`, `.catalog-drawer`,
  `.dice-overlay` / `.dice-pop` / `.dice-pop-die` (the centred roll pop-up),
  `.moment-overlay` / `.moment-card` / `.moment-emoji` / `.moment-title` (centred turn-event notices).
- **Design system & motion.** Colours, radii, shadows and motion live as tokens in `:root`
  (`--primary` teal, `--accent` terracotta, `--line`, `--shadow-card`, `--ease`, `--t-*`). The
  "Calm refresh" block at the end of `styles.css` (and its twin at the end of `macro-games.css`)
  refines the earlier rules — quiet surfaces, a sticky topbar, and gentle motion: `.screen` rises in
  on navigation, `.grid-cards > *` stagger in, `.modal-backdrop.closing` fades the modal out. Prefer
  tokens over hard-coded colours, and remember `@media (prefers-reduced-motion: reduce)` zeroes all
  animation/transition durations.
- Keep everything in Bahasa Indonesia for the end user.

---

## 8. Verification checklist (always)

```bash
# 1. Parse every module
for f in $(find public server.js -name '*.js'); do node --check "$f" || exit 1; done

# 2. Engine sanity (optional quick check)
node --input-type=module -e "import('./public/js/engine.js').then(m=>{const g=new m.Game({gridN:5,players:[{name:'A'},{name:'B'}]},1);console.log('ok', g.board.total)})"

# 3. Server boots
PORT=8123 node server.js & sleep 1; curl -fsS http://127.0.0.1:8123/healthz; kill %1

# 4. DOM smoke test (renders every screen + mini-game)
npm install --no-save jsdom && node scripts/smoke.mjs

# 5. Offline cache list current (run after adding/renaming files in public/)
npm run sw

# 6. Whitespace / leftover conflict markers
git diff --check
```

For a new mini-game, `scripts/smoke.mjs` automatically covers it once registered.
Also click through it once in the Sandbox if you can.
To test offline, use `http://localhost` or HTTPS (service workers don't run over plain HTTP on an IP).

---

## 9. Known limitations / good next tasks

- Online rooms are **in-memory** (lost on restart); no reconnect, and a mid-game leaver can stall turns.
- `Ruang Online` uses polling-free WebSocket only; no NAT/relay concerns for LAN/one-server deploys.
- Offline caching covers **pass-and-play only**; online rooms need the server. Service workers require
  HTTPS (or localhost), so the plain-HTTP Docker deploy needs a TLS reverse proxy to be offline-capable.
- *Trick or Answer* plus the four V2 macro-games (Kereta Nusantara, Pasar Raya Ceria, Kebun Ajaib,
  Benteng Juara) and the three Main Sendiri titles (Teman Kiko, Petualangan Pulau Bintang, Misi Harian
  Detektif Cilik) are fully playable. The **15** mini-games are shared modules reused by all of them.
  Three catalog cards (Kebun Binatang Pintar, Susun Kata, Studio Mewarnai) remain "coming soon"
  placeholders. The macro-games are **pass-and-play only** — no online rooms; the Main Sendiri titles are
  single-player with `localStorage` progress.
- Narration is **hybrid**: local clips when present (`public/audio/`), else on-device Web Speech.
  Device TTS quality depends on the tablet's Indonesian voice. Clips are generated **free** with
  `npm run audio:generate` (default `gtts`; `--provider=say` offline on macOS) — no paid provider needed.
- `scripts/smoke.mjs` covers the dashboard (`.quick-start-card`, `.browse-card`, `.age-chip`, the
  `.dashboard-grid` library, `.coming-grid`, `.stat-chip` and the age-filter interaction), the centered
  `.dice-overlay` roll pop-up and the `showMoment()` notice card, the board tiles (SVG art, direction
  chevrons, and the single start/finish milestone),
  renders all 15 mini-games, the four macro-game screens, the three Main Sendiri screens, the shared
  helpers and the engine; it passes end-to-end (`npm install --no-save jsdom && node scripts/smoke.mjs`
  → ✅ SMOKE PASSED).
- The design doc `docs/mvp-plan.md` still says "9 mini-games" — that is the original PRD; the shipped
  game has 15 (see `docs/mini-games/trick-or-answer/`). Draft plans for additional modules exist but are
  not implemented.
- Ideas: a parental gate for settings, difficulty auto-scaling, sticker album, generating + committing the
  reviewed narration/SFX MP3s, score persistence, Cloudflare cache-purge in `deploy.sh` (plus a Cache Rule
  that bypasses `/sw.js`).
