# 🌻 Kebun Ajaib Dangde (catalog card)

A planned V2 title — currently **coming soon**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `kebun-ajaib` |
| **Subtitle** | Rawat Hewan & Tanaman |
| **Emoji** | 🌻 |
| **Ages** | 1–3, 4–6 |
| **Players** | 1–4 Pemain |
| **Duration** | 5–10 menit |
| **Status** | ✅ Playable (`screen: 'kebun-ajaib'`) |

## Concept

A zero-stress, co-op sensory sandbox for the youngest players (`1–3` and `4–6`), where competitive rules and moving backwards would cause frustration. Players care for a shared magical garden of baby animals, fruit trees, and blooming flowers.

## Core loop

- **No dice, no losing:** an interactive garden with `6` glowing spots (sleepy baby elephant, thirsty sunflower, treehouse, pond, picnic blanket, rainbow cloud).
- **Tap-to-nurture:** the active player taps a spot, which launches a toddler-friendly mini-game (*Studio Mewarnai*, *Tebak Suara & Alat Musik*, *Cuaca & Alam Sekitar*, *Kebun Binatang Pintar*, *Ekspresi & Perasaanku*) with **no timer and unlimited gentle retries**.
- **Reward:** completing a challenge fills the **Meteran Pelangi** (Rainbow Meter).
- **Party:** once all `6` spots are filled, the garden throws a musical dance party, then a new garden begins.

## Learn more

- Full PRD: [`new-games.md`](./new-games.md) (§4)
- Reuses mini-games: [`mewarnai.md`](../mini-games/trick-or-answer/mewarnai.md), [`tebakSuara.md`](../mini-games/trick-or-answer/tebakSuara.md), [`kebun.md`](../mini-games/trick-or-answer/kebun.md)

## Implementation notes

- Card is defined in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js) with `playable: true` and `screen: 'kebun-ajaib'`.
- Screen module: [`public/js/screens/macro/kebunAjaib.js`](../../public/js/screens/macro/kebunAjaib.js), registered in the `SCREENS` map in [`public/js/app.js`](../../public/js/app.js).
- Reuses the shared macro helpers (`playerSetup`, `runChallenge`) in [`public/js/screens/macro/common.js`](../../public/js/screens/macro/common.js). Deliberately no timer and unlimited gentle retries.
- Styles: [`public/css/macro-games.css`](../../public/css/macro-games.css).
