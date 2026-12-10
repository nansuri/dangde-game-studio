# 🦁 Kebun Binatang Pintar (catalog card)

A planned stand-alone game card — currently **coming soon**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `coming-kebun` |
| **Subtitle** | Berhitung & Bandingkan |
| **Emoji** | 🦁 |
| **Ages** | 1–3, 4–6 |
| **Players** | 1–4 Pemain |
| **Duration** | 5–10 menit |
| **Status** | 🚧 Coming soon (`playable: false`) |

## Plan

A dedicated counting-and-comparing game for the youngest players (toddlers and TK), built from the same animal-counting content that already powers the *Kebun Binatang Pintar* mini-game inside *Trick or Answer*.

## Learn more

- Mini-game reference: [`../mini-games/trick-or-answer/kebun.md`](../mini-games/trick-or-answer/kebun.md)

## Implementation notes

- Card is defined in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js).
- Tapping a `playable: false` card shows a *"Game ini segera hadir! 🚧"* toast.
