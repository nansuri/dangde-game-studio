# 🤲 Petualangan Doa

Matching daily Islamic prayers to their context and completing familiar prayer phrases.

| Field | Value |
| --- | --- |
| **Module ID** | `doa` |
| **Subject** | Agama |
| **Registry color** | `#9b5de5` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`) |
| **Source** | [`public/js/minigames/doa.js`](../../../public/js/minigames/doa.js) |

## Learning goal

Memorise *doa harian* (everyday prayers) and connect each prayer to the right daily moment.

## How it plays

Two question styles are used:

- **Tebak Situasi (context match)** — the prayer text (Arabic + Latin) is shown and the player picks which *doa* fits the described situation.
- **Lengkapi Doa (phrase completion)** — the beginning of a prayer is shown and the player taps the correct completing phrase.

## Tier scaling

| Tier | Level | Behaviour |
| --- | --- | --- |
| TK A / TK B | 0 | Always **context match** (easier, with the full prayer visible). |
| 1 SD | 1 | 60% context match, 40% phrase completion. |
| 2 SD | 2 | 60% context match, 40% phrase completion. |

## Content bank

**Doa (7):** Sebelum Makan, Sesudah Makan, Sebelum Tidur, Bangun Tidur, Masuk Kamar Mandi, Keluar Rumah, Sebelum Belajar — each with Arabic, Latin transliteration, and Indonesian meaning.

**Phrases (3):** *Bismika Allahumma ahya…* / *Allahumma baarik lanaa…* / *Rabbi zidnii…* — completing with the correct tail.

## Feedback & audio

- The prayer is narrated on open; the **🔊 Ulangi Suara** bar replays it.
- Options can be spoken (`speak`) so pre-readers can preview each choice.
- A correct tap plays the full recitation reward before returning to the board.

## Implementation notes

- Uses shared `choice()`; correct/wrong never uses a harsh buzzer.
