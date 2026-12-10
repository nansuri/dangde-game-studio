---
name: Create Catalog Game
description: Add a new game card to the Dangde Games Studio home catalog — either a "coming soon" placeholder or a fully playable title with its own screen. Use when the user wants to add a new game/title to the home lobby or catalog, or mentions a "docs/game-*.md" / "docs/catalog-games/*.md" spec. Runs a two-phase workflow: first scaffold an easy fill-in spec into docs/, then implement the card (and, if playable, its screen).
---

# Create Catalog Game

Adds an entry to the home lobby catalog (`CATALOG` in `public/js/screens/home.js`).
A catalog game is either:

- a **playable title** — opens its own screen, or
- a **"coming soon" placeholder** — shows the *"Game ini segera hadir! 🚧"* toast.

Key facts:
- The catalog is a plain array in `public/js/screens/home.js`.
- Cards render with age badges, player count, duration and a play button.
- A playable card carries a `screen` field naming a route registered in
  `public/js/app.js` (`SCREENS`). `app.go(game.screen, { gameId })` opens it.
- *Trick or Answer* itself is playable via the `sandbox` screen. Every **other**
  playable macro-game lives in `public/js/screens/macro/` and reuses the shared
  helpers in `screens/macro/common.js` — no new engine needed.

## Phase detection

- **Phase 1 (scaffold)** — user wants to start a new catalog game, no filled spec yet.
- **Phase 2 (implement)** — a filled spec exists (`docs/game-*.md`,
  `docs/catalog-games/*.md`), or they say "implement …".
- If unclear, ask which phase they want.

---

## Phase 1 — Scaffold the fill-in template

1. Read `.agents/skills/create-catalog-game/references/template.md`.
2. Derive a kebab-case slug (e.g. `arena-lawan-kata`).
3. Write it to **`docs/catalog-games/<slug>.md`** (or `docs/game-<slug>.md`),
   pre-filling anything the user already said.
4. Reply with the path and: *"Fill it in, then invoke `@create-catalog-game` again."*
5. **Stop. Do not implement yet.**

---

## Phase 2 — Implement

1. Read the filled spec; fill blanks with sensible defaults and note assumptions.
2. Edit the `CATALOG` array in `public/js/screens/home.js`. Add an object:

   ```js
   {
     id: 'arena-lawan-kata',              // unique, kebab-case
     title: 'Arena Lawan Kata',
     subtitle: 'Adu cepat antonim',
     emoji: '🔄',
     theme: ['#ff8fab', '#9b5de5'],       // [from, to] cover gradient
     ages: ['7-13', '14+'],               // ids from AGE_TIERS in data/minigames.js
     players: '2–6 Pemain',
     duration: '10–15 menit',
     playable: true,                      // false = "coming soon" placeholder
     screen: 'arena-lawan-kata',          // route name (playable only)
     solo: false,                         // true = single-player ("👤 1 Pemain" tag)
     hot: false,                          // optional "🔥 Unggulan" badge
   },
   ```

   The card renders in the dashboard library grid (and the catalog modal) automatically;
   the age chips filter it in place. `theme` is required for a pleasant cover.

3. **If `playable: false`:** nothing else is needed — tapping the card shows the
   "coming soon" toast. Go to step 6.
4. **If `playable: true`:** build the experience (see the checklist below).
5. **If the game should reuse *Trick or Answer*:** set `playable: true` and omit
   `screen` (it defaults to the `sandbox` route).
6. Verify, then report.

### Building a playable screen

1. **Create the screen module** `public/js/screens/macro/<name>.js`:

   ```js
   import { playerSetup, runChallenge, pickGame, toEnd } from './common.js';

   export function renderArenaLawanKata(root, _params, app) {
     playerSetup(root, {
       emoji: '🔄', title: 'Arena Lawan Kata', subtitle: '…',
       min: 2, max: 6, tier: '1 SD',
       onStart: ({ players, mode, extra }) => start(root, app, players),
     });
   }
   ```

2. **Register the route** in `public/js/app.js` — add the renderer to `SCREENS`
   (the key must equal the card's `screen` value). Import it at the top.
3. **Reuse `common.js`** instead of duplicating logic:
   - `playerSetup(root, opts)` — the shared "who is playing / which mode" panel.
   - `runChallenge(gameId, { tier, mode, timer })` — runs any of the 15 mini-games
     in a modal and resolves `true`/`false`.
   - `pickGame(['matematika', …])` — picks a random mini-game by subject.
   - `toEnd(app, players, { name, params })` — sends the result to the shared podium.
4. **Add styles** in `public/css/macro-games.css` (do **not** touch `styles.css`).
5. **Add smoke coverage** in `scripts/smoke.mjs` (render the setup, click start,
   assert the board renders).
6. Keep content Bahasa Indonesia and touch-friendly; the biggest tap targets win.

### Rules

- `ages` must use existing ids: `'1-3' | '4-6' | '7-13' | '14+'`.
- Keep `title`/`subtitle` short and in Bahasa Indonesia.
- No new runtime dependencies (standard library + `ws` only). No build step.
- Don't change the card layout or `styles.css` unless asked.
- If you add/rename files under `public/`, run `npm run sw` and commit the
  regenerated `public/sw.js`.

### Definition of done

- [ ] `CATALOG` entry added with a unique `id` and valid `ages`.
- [ ] `playable`/`screen` correct; tapping the card opens the right screen.
- [ ] (`playable`) screen registered in `app.js`, styles added, smoke coverage added.
- [ ] Every JS file parses (`node --check`); `scripts/smoke.mjs` passes; server boots.
- [ ] Report lists the change and which age filter shows the card.

---

## References

- `references/template.md` — the fill-in spec written to `docs/` in Phase 1.
- `references/example.md` — a full worked example (placeholder **and** playable).
- `../HANDOVER.md` — architecture and conventions.
