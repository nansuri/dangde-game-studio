# 💛 Aku Anak Baik

Social-emotional learning: choose the kind, polite, and empathetic response.

| Field | Value |
| --- | --- |
| **Module ID** | `anakBaik` |
| **Subject** | Karakter |
| **Registry color** | `#f9c74f` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`) |
| **Source** | [`public/js/minigames/anakBaik.js`](../../../public/js/minigames/anakBaik.js) |

## Learning goal

Practise *sopan santun*, empathy, sharing, apologising, and gratitude in everyday situations.

## How it plays

A short illustrated situation is shown and narrated (e.g. bumping into a friend, receiving a gift, a classmate falling over). The player picks one of three responses — the kind one earns a **Hati Emas** 💛.

## Tier scaling

This game does **not** branch by tier — the same scenario bank and 3 options are used for every age, so younger players hear the situation read aloud and older players read it.

## Content bank

6 scenarios, each with **1 good** response and **2 unkind distractors**, e.g.:

- Bumping a friend and dropping their books → *"Maaf ya, aku tidak sengaja. Ayo kubantu rapikan!"*
- Receiving a gift from Kakek → *"Terima kasih, Kek! Aku sayang Kakek."*
- Mum busy cooking → *"Ibu, aku bantu mengatur meja makan ya!"*

## Feedback & audio

- The whole scenario + question is narrated (`speakText`).
- Each option is speakable so pre-readers can hear the choices.
- Correct answers award *Hati Emas*; wrong answers reveal the kind response without scolding.

## Implementation notes

- Uses shared `choice()`; `run(root)` ignores `tier`/`mode` by design.
