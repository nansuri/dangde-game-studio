# 🧠 Tubuhku Sehat

Explore the five senses and choose healthy food.

| Field | Value |
| --- | --- |
| **Module ID** | `tubuhSehat` |
| **Subject** | Sains & Lingkungan |
| **Registry color** | `#f28482` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`) |
| **Source** | [`public/js/minigames/tubuhSehat.js`](../../../public/js/minigames/tubuhSehat.js) |

## Learning goal

Understand the five senses (*pancaindra*) and tell healthy food (*4 Sehat 5 Sempurna*) from excessive treats.

## How it plays

- **Pancaindra** — a sensory thing is shown (*bunga harum*, *bunyi drum*); pick the sense/body part used.
- **Bekal Sehat** — pack a lunchbox by choosing the healthy food.

## Tier scaling

| Tier | Level | Challenge |
| --- | --- | --- |
| TK A / TK B | 0 | **Senses match** (4 options, retry). |
| 1 SD | 1 | **Senses match** (4 options, retry). |
| 2 SD | 2 | **Bekal Sehat** — pick the healthy food (3 options). |

Ladder mode uses the healthy-food variant.

## Content bank

- Senses: bunga harum 🌸 → Hidung 👃 · bunyi drum 🥁 → Telinga 👂 · madu manis 🍯 → Lidah 👅 · pelangi ⛅ → Mata 👀.
- Foods: Nasi dan ikan 🍚🐟, Sayur bayam 🥬, Pisang 🍌 *(healthy)*; Permen berlebihan 🍬, Minuman bersoda 🥤 *(unhealthy)*.

## Feedback & audio

- Senses: *"Benar! Kita memakai hidung."*
- Food: *"Pilihan sehat! Tubuhmu senang."*

## Implementation notes

- Uses shared `choice()`; the healthy-food question always draws 2 unhealthy distractors so the choice is meaningful.
