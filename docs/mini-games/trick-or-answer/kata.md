# 🔤 Susun Kata

Build and spell everyday Indonesian words.

| Field | Value |
| --- | --- |
| **Module ID** | `kata` |
| **Subject** | Bahasa |
| **Registry color** | `#ef476f` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (missing letter) / tap-to-build (scramble) |
| **Source** | [`public/js/minigames/kata.js`](../../../public/js/minigames/kata.js) |

## Learning goal

Indonesian phonics, letter recognition, and spelling basic vocabulary.

## How it plays

- **Huruf Hilang (missing letter)** — a picture + a partly hidden word (`B O _ O`) and four letter choices.
- **Susun Kata (scramble)** — letter tiles must be tapped into slots to spell the word; each letter is spoken by name and the finished word is read aloud.

## Tier scaling

| Tier | Level | Behaviour |
| --- | --- | --- |
| TK A / TK B | 0 | **Missing letter** (3–5 letter words, 4 options, retry allowed). |
| 1 SD | 1 | **Scramble** (words ≥ 4 letters). |
| 2 SD | 2 | **Scramble** (words ≥ 5 letters) **plus 1–2 distractor letters**. |

Ladder mode always uses the scramble variant.

## Content bank

12 words with emoji: BOLA ⚽, BUKU 📚, APEL 🍎, MATA 👁️, TAS 🎒, SUSU 🥛, KUCING 🐱, SEPEDA 🚲, BEBEK 🦆, PAYUNG ☂️, GAJAH 🐘, PISANG 🍌.

## Feedback & audio

- Tapping a letter speaks its Indonesian name (`A, B, C…`); a correct word is spelled letter-by-letter.
- Scramble allows two tries, with a **⬅️ Hapus Huruf** undo button; on the second failure the correct spelling is shown.

## Implementation notes

- Missing-letter uses shared `choice()`; scramble is a custom builder that resolves like the other games.
- Letter phonetics come from the `soundOf()` map.
