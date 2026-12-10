# Catalog Games

Every card shown in the home lobby's **Jelajahi Game** catalog. The list lives in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js).

Cards with `playable: true` open their Sandbox; cards with `playable: false` show a *"Game ini segera hadir! 🚧"* toast and are marked **Segera Hadir**.

| Card | Subtitle | Emoji | Ages | Players | Duration | Status |
| --- | --- | --- | --- | --- | --- | --- |
| [Trick or Answer](./trick-or-answer.md) | Ular Tangga Edukasi | 🐍🪜 | 4–6, 7–13, 14+ | 2–6 | 10–20 menit | ✅ Playable (flagship) |
| [Kebun Binatang Pintar](./coming-kebun.md) | Berhitung & Bandingkan | 🦁 | 1–3, 4–6 | 1–4 | 5–10 menit | 🚧 Coming soon |
| [Susun Kata](./coming-kata.md) | Belajar Suku Kata | 🔤 | 4–6, 7–13 | 1–4 | 5–10 menit | 🚧 Coming soon |
| [Studio Mewarnai](./coming-warna.md) | Kenali Warna | 🎨 | 1–3, 4–6 | 1–6 | 5–15 menit | 🚧 Coming soon |

> **Note:** the three *coming soon* cards are stand-alone plans. Versions of *Kebun Binatang Pintar*, *Susun Kata*, and *Studio Mewarnai* already exist as mini-games **inside** *Trick or Answer* — see [`../mini-games/trick-or-answer/`](../mini-games/trick-or-answer/README.md).

## Adding a catalog card

Use the `@create-catalog-game` skill (see [`.agents/skills/create-catalog-game`](../../.agents/skills/create-catalog-game/SKILL.md)). A new card is added to the `CATALOG` array in `public/js/screens/home.js`.
