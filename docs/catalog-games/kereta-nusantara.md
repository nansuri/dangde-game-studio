# 🚂 Petualangan Kereta Nusantara (catalog card)

A planned V2 title — currently **coming soon**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `kereta-nusantara` |
| **Subtitle** | Jelajah Rel Nusantara |
| **Emoji** | 🚂 |
| **Ages** | 4–6, 7–13 |
| **Players** | 2–6 Pemain |
| **Duration** | 15–25 menit |
| **Status** | ✅ Playable (`screen: 'kereta'`) |

## Concept

Players ride a colourful wooden train across an illustrated map of the archipelago (Sumatera → Jawa → Kalimantan → Sulawesi → Bali & Nusa Tenggara → Papua). Instead of rolling dice, they fuel the train and lay track by solving mini-game challenges.

## Core loop

- **Board:** a scenic route of `12` (Short Trip) or `24` (Grand Tour) island stations.
- **Pilih Jalur:** each turn the player picks between **Jalur Aman** (easy mini-game → +1 station, +1 Tiket Emas) and **Jalur Ekspres** (hard/timed → +2 stations, +2 Tiket Emas; fail = stall).
- **Modes:** *Mode Wisata Keluarga* (co-op — one shared train reaches Papua before sunset, 15 turns) or *Mode Balap Kereta* (versus — first to the final station with ≥5 Tiket Emas).
- **Station events:** landmarks (*Candi Borobudur*, *Danau Toba*, *Raja Ampat*) trigger *Kenali Nusantara* / *Studio Mewarnai* to unlock a Postcard Souvenir.

## Learn more

- Full PRD: [`new-games.md`](./new-games.md) (§2)
- Reuses mini-games: [`../mini-games/trick-or-answer/nusantara.md`](../mini-games/trick-or-answer/nusantara.md), [`../mini-games/trick-or-answer/mewarnai.md`](../mini-games/trick-or-answer/mewarnai.md)

## Implementation notes

- Card is defined in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js) with `playable: true` and `screen: 'kereta'`.
- Screen module: [`public/js/screens/macro/kereta.js`](../../public/js/screens/macro/kereta.js), registered in the `SCREENS` map in [`public/js/app.js`](../../public/js/app.js).
- Reuses the shared macro helpers (`playerSetup`, `runChallenge`, `pickGame`, `toEnd`) in [`public/js/screens/macro/common.js`](../../public/js/screens/macro/common.js) to launch the mini-games in a modal.
- Styles: [`public/css/macro-games.css`](../../public/css/macro-games.css).
