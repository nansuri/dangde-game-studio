# 🏰 Benteng Juara (catalog card)

A planned V2 title — currently **coming soon**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `benteng-juara` |
| **Subtitle** | Kuis Rebut Wilayah |
| **Emoji** | 🏰 |
| **Ages** | 7–13, 14+ |
| **Players** | 2–6 Pemain |
| **Duration** | 15–25 menit |
| **Status** | ✅ Playable (`screen: 'benteng'`) |

## Concept

A competitive game-show-style arena for older siblings, classrooms, and family game nights. Players claim hexagonal tiles by winning speed-and-accuracy mini-game duels.

## Core loop

- **Board:** a `19`- or `37`-tile honeycomb; each player starts in a corner base with their team colour.
- **Serang atau Perkuat:** tap an adjacent neutral or opponent hex. **Neutral** → a timed (`20s`) mini-game from the `2 SD` / `7–13` pool; **Opponent (Duel Mode)** → both players play the same rapid mini-game simultaneously (split-screen, or synced by Room Code) — fastest accurate player wins the tile.
- **Power-ups:** *Bom Bintang* (capture the target + 1 neighbour) and *Perisai* (lock a tile for 2 rounds).
- **Win:** after `10` rounds (or when all hexes are claimed), whoever controls the most hexes takes the podium.

## Learn more

- Full PRD: [`new-games.md`](./new-games.md) (§5)
- Reuses the full mini-game library: [`../mini-games/trick-or-answer/`](../mini-games/trick-or-answer/README.md)

## Implementation notes

- Card is defined in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js) with `playable: true` and `screen: 'benteng'`.
- Screen module: [`public/js/screens/macro/benteng.js`](../../public/js/screens/macro/benteng.js), registered in the `SCREENS` map in [`public/js/app.js`](../../public/js/app.js).
- The hex "duel" is played **sequentially pass-and-play** (challenger answers, then the defender answers the same challenge) rather than over the network — no new transport needed.
- Reuses the shared macro helpers (`playerSetup`, `runChallenge`, `pickGame`, `toEnd`) in [`public/js/screens/macro/common.js`](../../public/js/screens/macro/common.js).
- Styles: [`public/css/macro-games.css`](../../public/css/macro-games.css).
