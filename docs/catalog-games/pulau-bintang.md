# 🏝️ Petualangan Pulau Bintang (catalog card)

One of the three **Main Sendiri** (single-player) titles specified in [`mode-main-sendiri.md`](./mode-main-sendiri.md) — currently **playable**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `pulau-bintang` |
| **Subtitle** | Jelajah 6 Pulau Tematik |
| **Emoji** | 🏝️ |
| **Ages** | 4–6, 7–13 |
| **Players** | 1 Pemain |
| **Duration** | 10–20 menit |
| **Status** | ✅ Playable (`screen: 'pulau-bintang'`) |

## Concept

A story-driven adventure map: travel six themed islands, beat each island's guardian and bring the lost **Bintang Cahaya** home.

## Core loop

- **6 islands:** Angka & Logika, Akhlak & Ibadah, Keluarga & Kota, Kata & Dongeng, Alam & Kesehatan, Budaya & Seni.
- **5 levels per island**; the 5th is the **Bos** (guardian) using 4 mixed mini-games. Normal levels use 3 back-to-back mini-games.
- **Stars (1–3):** awarded from the number of wrong answers in a level. **1 star** unlocks the next level; beating a boss unlocks that island's **lencana** (badge) in the collection.
- Islands unlock in order, so the difficulty ramps gently.

## Implementation notes

- Card: `CATALOG` in [`public/js/screens/home.js`](../../public/js/screens/home.js). Screen: [`public/js/screens/macro/pulauBintang.js`](../../public/js/screens/macro/pulauBintang.js), registered in `SCREENS` in [`public/js/app.js`](../../public/js/app.js).
- Shared solo helpers: [`public/js/screens/macro/solo.js`](../../public/js/screens/macro/solo.js) (`pickGames`, `starsFor`, `starRow`, progress store).
- **Auto-save:** earned stars persist in `localStorage` (`dangde:solo:pulau`). Guest/local only.
- Islands draw from the existing mini-game library via subject groups (`matematika`, `logika`, `agama`, `karakter`, `bahasa`, `seni`, `sains`); the PRD's extra subjects are mapped onto the closest available mini-games.
- Styles: [`public/css/macro-games.css`](../../public/css/macro-games.css).
