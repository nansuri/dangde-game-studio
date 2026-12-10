# 🔺 Detektif Pola & Bentuk

Spot shapes in real objects and complete repeating patterns.

| Field | Value |
| --- | --- |
| **Module ID** | `polaBentuk` |
| **Subject** | Logika |
| **Registry color** | `#f6bd60` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`) |
| **Source** | [`public/js/minigames/polaBentuk.js`](../../../public/js/minigames/polaBentuk.js) |

## Learning goal

Identify 2D shapes (*lingkaran*, *segitiga*, *persegi*) in everyday objects and predict what comes next in a pattern.

## How it plays

- **Cari Bentuk** — an object is shown (*"roda sepeda berbentuk apa?"*); pick the shape.
- **Lengkapi Pola** — a sequence with a `❓` slot is shown; pick the item that completes the pattern.

## Tier scaling

| Tier | Level | Challenge |
| --- | --- | --- |
| TK A / TK B | 0 | **Shape match** — 3 shape options, retry allowed. |
| 1 SD | 1 | **Complete the pattern** — 3 options. |
| 2 SD | 2 | **Complete the pattern** — 3 options. |

Ladder mode uses 4 pattern options.

## Content bank

- Shapes ↔ objects: Lingkaran ● (roda sepeda 🚲), Segitiga ▲ (atap rumah 🏠), Persegi ■ (jendela 🪟).
- Patterns: 🔴🔵🔴🔵❓ · ▲●■▲●❓ · 🟡🟡🟢🟡🟡❓.

## Feedback & audio

- Correct: *"Benar! Roda sepeda berbentuk lingkaran."* / *"Pola lengkap! Kamu detektif pola yang hebat!"*
- Shape-hunt questions (TK) allow a retry.

## Implementation notes

- Uses shared `choice()`; pattern options are drawn from shapes not already used as the answer.
