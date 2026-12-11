# 🎵 Tebak Suara & Alat Musik

An audio-first quiz: hear it, then pick who or what made the sound.

| Field | Value |
| --- | --- |
| **Module ID** | `tebakSuara` |
| **Subject** | Seni & Motorik |
| **Registry color** | `#9b5de5` |
| **Ages** | TK – 2 SD |
| **Interaction** | Audio-first multiple choice (`choice()`) |
| **Source** | [`public/js/minigames/tebakSuara.js`](../../../public/js/minigames/tebakSuara.js) |

## Learning goal

Auditory discrimination — recognise animals, vehicles, weather, and Indonesian instruments from sound alone.

## How it plays

A large **🔊 Dengarkan Suara** button plays a short sound clip (auto-plays shortly after the modal opens and can be replayed any time). The player taps the matching picture card.

## Tier scaling

| Tier | Level | Sound pool | Options |
| --- | --- | --- | --- |
| TK A / TK B | 0 | first 4 sounds | 3, retry allowed |
| 1 SD | 1 | all 6 sounds | 3 |
| 2 SD | 2 | all 6 sounds | 3 |

Ladder mode shows 4 options.

## Content bank

Kucing 🐱 · Kereta api 🚂 · Katak 🐸 · Hujan 🌧️ · Angklung 🎋 · Gitar 🎸 (each a short recorded clip; the onomatopoeia shown in the source, e.g. *"Miaw, miaw!"*, is only the fallback).

## Feedback & audio

- Each item plays a **real recording** bundled in `public/audio/sfx/` (cat, train, frog, rain, angklung, guitar) — see `public/audio/sfx/CREDITS.md` for sources/licenses. Only if a clip is missing does it fall back to a spoken onomatopoeia (tuned per sound, e.g. the frog is spoken lower).
- Correct: *"Benar! Itu suara katak!"*
- TK allows a retry so pre-readers are never stuck.

## Implementation notes

- Uses shared `choice()` with a custom `stage` holding the listen button.
- Sounds come from local assets (`audio.sound(id, …)`), keeping the app offline-friendly; the six files are fetched at build time with `npm run sfx:fetch`.
