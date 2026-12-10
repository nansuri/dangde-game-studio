# 🇮🇩 Kenali Nusantara

Discover Indonesian culture, symbols, and where things come from.

| Field | Value |
| --- | --- |
| **Module ID** | `nusantara` |
| **Subject** | Seni & Motorik |
| **Registry color** | `#ef8354` |
| **Ages** | TK – 2 SD |
| **Interaction** | Multiple choice (`choice()`) |
| **Source** | [`public/js/minigames/nusantara.js`](../../../public/js/minigames/nusantara.js) |

## Learning goal

Recognise national symbols and traditional culture, and match cultural items to their region of origin.

## How it plays

- **National symbols / instruments** — a flag or instrument card is shown; pick the right answer.
- **Origin match** — a cultural postcard is shown (e.g. *Rumah Gadang*); pick the region it comes from.

## Tier scaling

| Tier | Level | Challenge |
| --- | --- | --- |
| TK A / TK B | 0 | 50% flag colours (*"Apa warna bendera Indonesia?"*), 50% instrument (*"Gambar ini alat musik apa?"*) — 3 options, retry. |
| 1 SD | 1 | Match a cultural item to its origin — 3 options. |
| 2 SD | 2 | Match a cultural item to its origin — 3 options. |

Ladder mode uses 4 origin options.

## Content bank

Rumah Gadang 🏠 (Sumatera Barat) · Angklung 🎋 (Jawa Barat) · Wayang Kulit 🎭 (Jawa Tengah) · Rendang 🍛 (Sumatera Barat).

## Feedback & audio

- Correct answers reinforce the fact: *"Benar! Rumah Gadang berasal dari Sumatera Barat."*
- TK symbol questions allow a retry.

## Implementation notes

- Uses shared `choice()`; the postcard stage reuses the shared `enclosure postcard` styling.
