# 🕰️ Jam & Waktu Ceria

Read the clock and connect times of day to daily routines.

| Field | Value |
| --- | --- |
| **Module ID** | `jamWaktu` |
| **Subject** | Matematika |
| **Registry color** | `#7b8cff` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`) |
| **Source** | [`public/js/minigames/jamWaktu.js`](../../../public/js/minigames/jamWaktu.js) |

## Learning goal

Read analog clocks (*tepat* and *setengah*) and relate times of day to routines.

## How it plays

- **Routine match** — a sky/time-of-day card is shown; pick the activity that fits.
- **Read the clock** — an analog clock face is shown; pick the matching time.

## Tier scaling

| Tier | Level | Challenge |
| --- | --- | --- |
| TK A / TK B | 0 | **Routine match.** "Saat pagi, kegiatan apa yang cocok?" → Sarapan (3 options, retry). |
| 1 SD | 1 | **Read the clock** — 3 time options, each with a word hint (*"tujuh tepat"*). |
| 2 SD | 2 | **Read the clock** — 4 time options. |

Ladder mode uses the 4-option clock variant.

## Content bank

- Routines: 🌅 pagi → Sarapan, ☀️ siang → Makan siang, 🌇 sore → Bermain, 🌙 malam → Tidur.
- Clocks: 07.00 (*tujuh tepat*), 08.30 (*setengah sembilan*), 12.00 (*dua belas tepat*), 15.30 (*setengah empat*).

## Feedback & audio

- The routine variant narrates and confirms the activity, e.g. *"Saat pagi kita bisa sarapan."*
- Clock answers confirm the spoken form: *"Tepat! Ini pukul setengah sembilan."*

## Implementation notes

- Uses shared `choice()`; each clock option can carry a `hint` rendered under the label.
