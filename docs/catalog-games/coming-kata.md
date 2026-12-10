# 🔤 Susun Kata (catalog card)

A planned stand-alone game card — currently **coming soon**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `coming-kata` |
| **Subtitle** | Belajar Suku Kata |
| **Emoji** | 🔤 |
| **Ages** | 4–6, 7–13 |
| **Players** | 1–4 Pemain |
| **Duration** | 5–10 menit |
| **Status** | 🚧 Coming soon (`playable: false`) |

## Plan

A focused word-building game for early readers, drawing on the syllable and spelling content of the *Susun Kata* mini-game inside *Trick or Answer*.

## Learn more

- Mini-game reference: [`../mini-games/trick-or-answer/kata.md`](../mini-games/trick-or-answer/kata.md)

## Implementation notes

- Card is defined in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js).
- Tapping a `playable: false` card shows a *"Game ini segera hadir! 🚧"* toast.
