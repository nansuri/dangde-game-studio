# 🦁 Kebun Binatang Pintar

Counting, comparing quantities, and simple word problems with Indonesian animals.

| Field | Value |
| --- | --- |
| **Module ID** | `kebun` |
| **Subject** | Matematika |
| **Registry color** | `#ffd166` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`) |
| **Source** | [`public/js/minigames/kebun.js`](../../../public/js/minigames/kebun.js) |

## Learning goal

Count objects (1–10), compare two groups (*lebih banyak* / *lebih sedikit* / *sama dengan*), and solve one-step visual addition and subtraction word problems.

## How it plays

The stage shows one or two animal enclosures populated with emoji fauna. The player reads/hears the prompt and taps the matching numeral or comparison, then a short correct/wrong message appears and play continues.

## Tier scaling

| Tier | Level | Challenge |
| --- | --- | --- |
| TK A / TK B | 0 | **Count.** One enclosure with 1–10 animals → tap the matching numeral (4 options, retry allowed). |
| 1 SD | 1 | **Compare.** Two enclosures A & B → either "which is *lebih banyak*?" or pick the sign `>` / `<` / `=`. |
| 2 SD | 2 | **Word problem.** Subtraction (7 monkeys, 3 climb away → how many left?) or addition (a + b). 4 numeric options. |

`mode === 'ladder'` still uses the 2 SD word-problem variant.

## Content bank

Animals: gajah 🐘, orangutan 🦧, komodo 🦎, burung cendrawasih 🦜, monyet 🐒, harimau 🐯, kelinci 🐰, ayam 🐔, ikan 🐟.

## Feedback & audio

- TK counting uses `allowRetry: true` → a gentle second try before revealing the answer.
- SD variants are single-attempt; a wrong tap reveals the correct option.
- Correct answers celebrate with `+1 Bintang` on the board.

## Implementation notes

- Uses the shared `choice()` helper from `common.js`.
- Comparison picks two different animals so the enclosures are visually distinct.
