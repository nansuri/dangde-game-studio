# Catalog Games

Every card shown in the home lobby's **Jelajahi Game** catalog. The list lives in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js).

Cards with `playable: true` open their own screen (the `screen` field names a route in [`public/js/app.js`](../../public/js/app.js)); cards with `playable: false` show a *"Game ini segera hadir! 🚧"* toast and are marked **Segera Hadir**.

| Card | Subtitle | Emoji | Ages | Players | Duration | Status |
| --- | --- | --- | --- | --- | --- | --- |
| [Trick or Answer](./trick-or-answer.md) | Ular Tangga Edukasi | 🐍🪜 | 4–6, 7–13, 14+ | 2–6 | 10–20 menit | ✅ Playable (flagship) |
| [Kebun Binatang Pintar](./coming-kebun.md) | Berhitung & Bandingkan | 🦁 | 1–3, 4–6 | 1–4 | 5–10 menit | 🚧 Coming soon |
| [Susun Kata](./coming-kata.md) | Belajar Suku Kata | 🔤 | 4–6, 7–13 | 1–4 | 5–10 menit | 🚧 Coming soon |
| [Studio Mewarnai](./coming-warna.md) | Kenali Warna | 🎨 | 1–3, 4–6 | 1–6 | 5–15 menit | 🚧 Coming soon |
| [Petualangan Kereta Nusantara](./kereta-nusantara.md) | Jelajah Rel Nusantara | 🚂 | 4–6, 7–13 | 2–6 | 15–25 menit | ✅ Playable |
| [Pasar Raya Ceria](./pasar-raya-ceria.md) | Belanja & Berhitung | 🛒 | 4–6, 7–13 | 2–4 | 10–20 menit | ✅ Playable |
| [Kebun Ajaib Dangde](./kebun-ajaib.md) | Rawat Hewan & Tanaman | 🌻 | 1–3, 4–6 | 1–4 | 5–10 menit | ✅ Playable |
| [Benteng Juara](./benteng-juara.md) | Kuis Rebut Wilayah | 🏰 | 7–13, 14+ | 2–6 | 15–25 menit | ✅ Playable |
| [Teman Kiko](./teman-kiko.md) | Rawat Hewan Peliharaan | 🐾 | 1–3, 4–6 | 1 | 5–10 menit | ✅ Playable |
| [Petualangan Pulau Bintang](./pulau-bintang.md) | Jelajah 6 Pulau Tematik | 🏝️ | 4–6, 7–13 | 1 | 10–20 menit | ✅ Playable |
| [Misi Harian Detektif Cilik](./detektif-cilik.md) | Misi Harian & Buku Stiker | 🕵️ | 4–6, 7–13, 14+ | 1 | 5–10 menit | ✅ Playable |
| [Pasang Rasa!](./pasang-rasa.md) | Cocokkan Rasa & Makanan | 😋 | 4–6, 7–13, 14+ | 2–6 | 10–20 menit | ✅ Playable |

> **Note:** the three *coming soon* cards above (Kebun Binatang Pintar, Susun Kata, Studio Mewarnai) are stand-alone plans; versions of them already exist as mini-games **inside** *Trick or Answer* — see [`../mini-games/trick-or-answer/`](../mini-games/trick-or-answer/README.md).
>
> The four V2 titles are specified in [`new-games.md`](./new-games.md) and are **playable**: each wraps the same mini-game library in a new multiplayer mechanic, with its own screen in [`public/js/screens/macro/`](../../public/js/screens/macro/).
>
> The three **Main Sendiri** (single-player) titles are specified in [`mode-main-sendiri.md`](./mode-main-sendiri.md) and are **playable**: each wraps the same mini-game library in a solo, auto-saving experience with its own screen in [`public/js/screens/macro/`](../../public/js/screens/macro/) and shared helpers in [`solo.js`](../../public/js/screens/macro/solo.js).

## Adding a catalog card

Use the `@create-catalog-game` skill (see [`.agents/skills/create-catalog-game`](../../.agents/skills/create-catalog-game/SKILL.md)). A new card is added to the `CATALOG` array in `public/js/screens/home.js`.
