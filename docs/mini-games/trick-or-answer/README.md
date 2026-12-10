# Mini-Games — *Trick or Answer*

The 15 educational mini-games that fire when a pawn lands on a **Kotak Tantangan** (Answer Tile) in *Trick or Answer*. Everything here is **Bahasa Indonesia** and targets the **TK – 2 SD** curriculum.

> The original product brief for these games lives in [`../../mvp-plan.md`](../../mvp-plan.md) (§5) and [`./additional-games-dec.md`](./additional-games-dec.md) (modules 5.10–5.15).

## How a mini-game plugs in

1. Landing on an answer tile rolls a random eligible mini-game.
2. The game renders inside the shared modal over the board and **resolves `true`** (correct) or **`false`** (incorrect), which decides the star / step-back outcome.
3. Every game is a module in `public/js/minigames/<id>.js` exporting a single `run(root, { tier, mode })` function.

Each game receives:

| Param | Meaning |
| --- | --- |
| `tier` | The player's difficulty: `TK A`, `TK B`, `1 SD`, or `2 SD`. |
| `mode` | `'ladder'` when the question is part of a Ladder Tile streak; otherwise pass-and-play. |

`tier` is converted to a numeric level by `levelOfTier()` in `public/js/engine.js`:

| Tier | Level | Typical difficulty |
| --- | --- | --- |
| TK A / TK B | `0` | recognition, counting, matching |
| 1 SD | `1` | comparison, totals, ordering |
| 2 SD | `2` | word problems, change, spelling, patterns |

`mode === 'ladder'` usually nudges a game to a harder variant (extra options, more steps).

## All 15 mini-games

| # | Game | Subject | Interaction | Tiers |
| --- | --- | --- | --- | --- |
| 5.1 | [🦁 Kebun Binatang Pintar](./kebun.md) | Matematika | Multiple choice | count → compare → word problems |
| 5.2 | [🛒 Kasir Cilik](./kasir.md) | Matematika | Multiple choice | money → total → change |
| 5.3 | [🤲 Petualangan Doa](./doa.md) | Agama | Multiple choice | context match / phrase complete |
| 5.4 | [💧 Ayo Berwudhu](./wudhu.md) | Agama | Tap to order | 4 steps → 6 steps |
| 5.5 | [🕌 Belajar Sholat](./sholat.md) | Agama | Multiple choice / order | identify → sequence |
| 5.6 | [💛 Aku Anak Baik](./anakBaik.md) | Karakter | Multiple choice | same scenarios, all ages |
| 5.7 | [🐰 Labirin Pintar](./labirin.md) | Logika | Maze + d-pad | 5×5 → 7×7 |
| 5.8 | [🔤 Susun Kata](./kata.md) | Bahasa | Multiple choice / build | missing letter → scramble |
| 5.9 | [🎨 Studio Mewarnai](./mewarnai.md) | Seni | Tap-to-color | 3 regions → all |
| 5.10 | [🕰️ Jam & Waktu Ceria](./jamWaktu.md) | Matematika | Multiple choice | routine → read clock |
| 5.11 | [♻️ Pahlawan Sampah](./pahlawanSampah.md) | Sains | Tap-to-sort | 2 bins → 3 bins |
| 5.12 | [🇮🇩 Kenali Nusantara](./nusantara.md) | Seni | Multiple choice | symbols → origins |
| 5.13 | [🔺 Detektif Pola & Bentuk](./polaBentuk.md) | Logika | Multiple choice | shape match → patterns |
| 5.14 | [🧠 Tubuhku Sehat](./tubuhSehat.md) | Sains | Multiple choice | senses → healthy food |
| 5.15 | [🎵 Tebak Suara & Alat Musik](./tebakSuara.md) | Seni | Audio-first choice | animals → instruments |

## Curriculum coverage

| Subject | Mini-games |
| --- | --- |
| **Matematika** | Kebun Binatang Pintar • Kasir Cilik • Jam & Waktu Ceria |
| **Logika** | Labirin Pintar • Detektif Pola & Bentuk |
| **Agama** | Petualangan Doa • Ayo Berwudhu • Belajar Sholat |
| **Karakter** | Aku Anak Baik |
| **Bahasa** | Susun Kata |
| **Sains & Lingkungan** | Pahlawan Sampah • Tubuhku Sehat |
| **Seni & Motorik** | Studio Mewarnai • Kenali Nusantara • Tebak Suara & Alat Musik |

## Shared building blocks

All games are built from a few helpers in [`public/js/minigames/common.js`](../../../public/js/minigames/common.js):

- `choice()` — multiple choice. Resolves `true` on a correct tap; `allowRetry: true` grants a second try.
- `orderChallenge()` — tap cards into slots and press **Periksa Urutan**; two attempts, then reveals the answer.
- `narrateBar()` — the **🔊 Ulangi Suara** replay button.

Feedback is always **positive**: wrong answers use gentle wording, reveal the right answer, and never use harsh buzzers.

## Adding a new mini-game

Use the `@create-minigame` skill (see [`.agents/skills/create-minigame`](../../../.agents/skills/create-minigame/SKILL.md)). A new game must be registered in:

- `public/js/data/minigames.js` (`MINIGAMES` — id, title, emoji, subject, color)
- `public/js/minigames/index.js` (`RUNNERS` — id → `run`)

Then run `npm run sw` so the offline cache picks up the new file.
