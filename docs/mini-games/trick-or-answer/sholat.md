# 🕌 Belajar Sholat

Identify prayer postures (*gerakan sholat*) and arrange them in order.

| Field | Value |
| --- | --- |
| **Module ID** | `sholat` |
| **Subject** | Agama |
| **Registry color** | `#2ec4b6` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`) / tap-to-order (`orderChallenge()`) |
| **Source** | [`public/js/minigames/sholat.js`](../../../public/js/minigames/sholat.js) |

## Learning goal

Recognise the movements of sholat, their names, and their order within a *rakaat*.

## How it plays

- **Tebak Gerakan (identify)** — a posture emoji + description is shown; the player taps its name.
- **Urutkan Gerakan (sequence)** — the player arranges consecutive postures in the correct order.

## Tier scaling

| Tier | Level | Behaviour |
| --- | --- | --- |
| TK A / TK B | 0 | **Identify** only. |
| 1 SD | 1 | **Identify**, or **sequence** when in `mode === 'ladder'`. |
| 2 SD | 2 | 50% identify, 50% sequence (5 steps); always sequence in ladder mode. |

## Content bank

Takbiratul Ihram 🙌, Rukuk 🙇, I'tidal 🧍, Sujud 🙏, Duduk di Antara Dua Sujud 🧎, Salam 🙋 — each with a short description.

## Feedback & audio

- Identify: 3 name cards; wrong tap reveals the answer with voice explanation.
- Sequence: two attempts, then a worked example hints the order
  (*Takbiratul Ihram → Rukuk → I'tidal → Sujud*).

## Implementation notes

- Combines the shared `choice()` and `orderChallenge()` helpers.
- The identify stage uses an `enclosure` card so the posture emoji renders large.
