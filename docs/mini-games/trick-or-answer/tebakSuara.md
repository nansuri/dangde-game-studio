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

A large **🔊 Dengarkan Suara** button plays a short sound onomatopoeia via speech synthesis (auto-plays shortly after the modal opens and can be replayed any time). The player taps the matching picture card.

## Tier scaling

| Tier | Level | Sound pool | Options |
| --- | --- | --- | --- |
| TK A / TK B | 0 | first 4 sounds | 3, retry allowed |
| 1 SD | 1 | all 6 sounds | 3 |
| 2 SD | 2 | all 6 sounds | 3 |

Ladder mode shows 4 options.

## Content bank

Kucing 🐱 (*"Miaw, miaw!"*) · Kereta api 🚂 · Katak 🐸 · Hujan 🌧️ · Angklung 🎋 · Gitar 🎸.

## Feedback & audio

- Pitch is tuned per sound (e.g. the frog is spoken lower) for playful variety.
- Correct: *"Benar! Itu suara katak!"*
- TK allows a retry so pre-readers are never stuck.

## Implementation notes

- Uses shared `choice()` with a custom `stage` holding the listen button.
- Sounds are synthesised with Web Speech (no audio asset downloads), keeping the app offline-friendly.
