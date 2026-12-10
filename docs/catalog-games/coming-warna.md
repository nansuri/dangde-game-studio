# 🎨 Studio Mewarnai (catalog card)

A planned stand-alone game card — currently **coming soon**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `coming-warna` |
| **Subtitle** | Kenali Warna |
| **Emoji** | 🎨 |
| **Ages** | 1–3, 4–6 |
| **Players** | 1–6 Pemain |
| **Duration** | 5–15 menit |
| **Status** | 🚧 Coming soon (`playable: false`) |

## Plan

A relaxed colour-recognition and colouring game for toddlers and TK, extending the *Studio Mewarnai* mini-game from *Trick or Answer* with free-play colouring.

## Learn more

- Mini-game reference: [`../mini-games/trick-or-answer/mewarnai.md`](../mini-games/trick-or-answer/mewarnai.md)

## Implementation notes

- Card is defined in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js).
- Tapping a `playable: false` card shows a *"Game ini segera hadir! 🚧"* toast.
