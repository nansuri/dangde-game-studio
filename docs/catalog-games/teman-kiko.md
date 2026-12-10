# 🐾 Teman Kiko (catalog card)

One of the three **Main Sendiri** (single-player) titles specified in [`mode-main-sendiri.md`](./mode-main-sendiri.md) — currently **playable**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `teman-kiko` |
| **Subtitle** | Rawat Hewan Peliharaan |
| **Emoji** | 🐾 |
| **Ages** | 1–3, 4–6 |
| **Players** | 1 Pemain |
| **Duration** | 5–10 menit |
| **Status** | ✅ Playable (`screen: 'kiko'`) |

## Concept

A gentle virtual-pet game for the youngest players. The child adopts an Indonesian animal and looks after it, with no losing and no timer.

## Core loop

- **Adopt:** pick Kiko (Orangutan), Bobi (Gajah Sumatera) or Mimi (Cendrawasih), plus an age band (→ mini-game tier).
- **Four needs:** 🍎 Lapar, 🧼 Mandi, ⚽ Main, 🌙 Ngantuk. Tapping a need opens a themed mini-game; finishing it satisfies that need and earns **+10 Koin Bintang**.
- **Toko Kiko:** spend coins on hats, glasses, balloons and treats; owned items appear on the pet.
- **No punishment:** a missed answer just waits — the pet never runs away. A full set of needs can be reset with **Hari Baru**.

## Implementation notes

- Card: `CATALOG` in [`public/js/screens/home.js`](../../public/js/screens/home.js). Screen: [`public/js/screens/macro/kiko.js`](../../public/js/screens/macro/kiko.js), registered in `SCREENS` in [`public/js/app.js`](../../public/js/app.js).
- Shared solo helpers: [`public/js/screens/macro/solo.js`](../../public/js/screens/macro/solo.js) (setup, star rows, progress store).
- **Auto-save:** coins, owned items and the chosen pet are kept in `localStorage` (`dangde:solo:kiko`). Guest/local only — nothing leaves the device.
- Needs map onto existing mini-games: *Lapar* → `kebun`/`kasir`/`tubuhSehat`, *Mandi* → `wudhu`/`pahlawanSampah`, *Main* → `mewarnai`/`labirin`/`tebakSuara`/`kata`, *Ngantuk* → `doa`.
- Styles: [`public/css/macro-games.css`](../../public/css/macro-games.css).
