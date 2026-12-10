---
name: Create Catalog Game
description: Add a new game card to the Dangde Games Studio home catalog. Use when the user wants to add a new game/title to the home lobby or catalog, or mentions a "docs/game-*.md" spec. Runs a two-phase workflow: first scaffold an easy fill-in spec into docs/, then implement the catalog card.
---

# Create Catalog Game

Adds an entry to the home lobby catalog (`CATALOG` in `public/js/screens/home.js`).
A catalog game is either a **playable title** (opens the sandbox / a screen) or a
**"coming soon" placeholder**.

Key facts:
- The catalog is a plain array in `public/js/screens/home.js`.
- Cards render with age badges, player count, duration and a play button.
- Playable cards currently route to the sandbox (`app.go('sandbox', { gameId })`).
  A brand-new playable *experience* needs its own screen — confirm scope with the user first.

## Phase detection

- **Phase 1 (scaffold)** — user wants to start a new catalog game, no filled spec yet.
- **Phase 2 (implement)** — a filled spec exists (`docs/game-*.md`), or they say "implement …".
- If unclear, ask which phase they want.

---

## Phase 1 — Scaffold the fill-in template

1. Read `.agents/skills/create-catalog-game/references/template.md`.
2. Derive a kebab-case slug (e.g. `arena-lawan-kata`).
3. Write it to **`docs/game-<slug>.md`**, pre-filling anything the user already said.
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
     ages: ['7-13', '14+'],               // ids from AGE_TIERS in data/minigames.js
     players: '2–6 Pemain',
     duration: '10–15 menit',
     playable: false,                     // true only if it opens a real screen
     hot: false,                          // optional "🔥 Unggulan" badge
   },
   ```

3. **If `playable: true`:** the current handler calls `app.go('sandbox', { gameId })`. The sandbox
   is built around *Trick or Answer*. If the new title is a different experience, you must add a screen
   in `public/js/screens/` and route to it — confirm this scope with the user before building it.
   If unsure, ship it as `playable: false` ("Segera Hadir").
4. **If `playable: false`:** nothing else needed; tapping the card shows the "coming soon" toast.
5. Verify: `node --check public/js/screens/home.js`, `node scripts/smoke.mjs`, and boot the server.
   Confirm the card appears (and respects the age filter).
6. Report the change.

### Rules

- `ages` must use existing ids: `'1-3' | '4-6' | '7-13' | '14+'`.
- Keep `title`/`subtitle` short and in Bahasa Indonesia.
- Don't add dependencies or change the card layout unless asked.

### Definition of done

- [ ] `CATALOG` entry added with a unique `id` and valid `ages`.
- [ ] `playable` correct; if `true`, routing works.
- [ ] `home.js` parses; `scripts/smoke.mjs` passes; server boots.
- [ ] Report lists the change and which age filter shows the card.

---

## References

- `references/template.md` — the fill-in spec written to `docs/` in Phase 1.
- `references/example.md` — a full worked example.
- `../../HANDOVER.md` — architecture and conventions.
