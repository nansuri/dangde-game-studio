# 🕵️ Misi Harian Detektif Cilik (catalog card)

One of the three **Main Sendiri** (single-player) titles specified in [`mode-main-sendiri.md`](./mode-main-sendiri.md) — currently **playable**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `detektif-cilik` |
| **Subtitle** | Misi Harian & Buku Stiker |
| **Emoji** | 🕵️ |
| **Ages** | 4–6, 7–13, 14+ |
| **Players** | 1 Pemain |
| **Duration** | 5–10 menit |
| **Status** | ✅ Playable (`screen: 'detektif'`) |

## Concept

A short daily routine that rewards coming back: three missions, a surprise sticker packet, and a sticker album to fill.

## Core loop

- **3 daily missions** — 🌅 Pagi (logika & angka), ☀️ Siang (akhlak & keluarga), 🌇 Sore (kreativitas & cerita). Each mission is one mini-game drawn from the matching subjects.
- **Sticker packet:** finish all three missions to open a packet of **3 random stickers** (one packet per day).
- **Buku Stiker:** four themed scenes (Kebun Binatang, Taman Kota, Pantai Nusantara, Rumah Keluarga). Tap a collected sticker to place it, tap a placed sticker to remove it.
- **Tantangan Kilat (14+):** a 60-second challenge — complete as many mini-games as you can and beat your personal best.

## Implementation notes

- Card: `CATALOG` in [`public/js/screens/home.js`](../../public/js/screens/home.js). Screen: [`public/js/screens/macro/detektif.js`](../../public/js/screens/macro/detektif.js), registered in `SCREENS` in [`public/js/app.js`](../../public/js/app.js).
- Shared solo helpers: [`public/js/screens/macro/solo.js`](../../public/js/screens/macro/solo.js) (`todayKey`, progress store).
- **Auto-save:** mission state for the day, collected stickers, placed stickers and the time-attack high score persist in `localStorage` (`dangde:solo:detektif`). Missions regenerate automatically when the date changes. Guest/local only.
- Time attack uses the `timer` option of `runChallenge` so every mini-game closes on time.
- Styles: [`public/css/macro-games.css`](../../public/css/macro-games.css).
