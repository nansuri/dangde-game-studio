# 🐍🪜 Trick or Answer

*Ular Tangga Edukasi* — the flagship game of Dangde Games Studio.

| Field | Value |
| --- | --- |
| **Catalog ID** | `trick-or-answer` |
| **Subtitle** | Ular Tangga Edukasi |
| **Emoji** | 🐍🪜 |
| **Ages** | 4–6, 7–13, 14+ |
| **Players** | 2–6 Pemain |
| **Duration** | 10–20 menit |
| **Status** | ✅ Playable — featured & **Unggulan** 🔥 |

## What it is

A digital *snakes & ladders* game fully in Bahasa Indonesia. Players roll the dice, hop across the board, and every tile becomes a learning or party moment:

- **Kotak Tantangan** (~60%) — one of 15 educational mini-games.
- **Tangga Pintar** (~15%) — a ladder challenge.
- **Kotak Kejutan** (~15%) — a playful party/action card.
- **Kotak Istirahat** (~10%) — a safe resting spot.

Reach the finish tile first to win; a confetti **celebrations pop-up** announces the champion with a
short tune, then the end screen shows 1st–3rd place podiums and bonus badges.

## Modes

- **Main Bersama** — pass-and-play on one device.
- **Ruang Online** — join a room with a 4-character code.

## Configuration (Sandbox)

- Board size: `5×5`, `8×8`, `10×10`.
- 2–6 players with names, avatars, and an individual difficulty tier (`TK A`, `TK B`, `1 SD`, `2 SD`).
- Subject toggles and optional turn timers.

## Learn more

- Full PRD: [`../mvp-plan.md`](../mvp-plan.md)
- All 15 mini-games: [`../mini-games/trick-or-answer/`](../mini-games/trick-or-answer/README.md)

## Implementation notes

- Shared DOM-free engine: [`public/js/engine.js`](../../public/js/engine.js) (board, tiles, turns, dice, win).
- Screens: `public/js/screens/` (`sandbox`, `board`, `end`).
- Sandbox is reached via `app.go('sandbox', { gameId: 'trick-or-answer' })`.
