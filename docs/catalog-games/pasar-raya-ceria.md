# 🛒 Pasar Raya Ceria (catalog card)

A planned V2 title — currently **coming soon**.

| Field | Value |
| --- | --- |
| **Catalog ID** | `pasar-raya-ceria` |
| **Subtitle** | Belanja & Berhitung |
| **Emoji** | 🛒 |
| **Ages** | 4–6, 7–13 |
| **Players** | 2–4 Pemain |
| **Duration** | 10–20 menit |
| **Status** | ✅ Playable (`screen: 'pasar'`) |

## Concept

Junior shoppers race around a lively Indonesian neighbourhood market (*Pasar & Toko Kelontong*) with a basket and a starting wallet of **Rp20.000**.

## Core loop

- **Setup:** each player gets a **Daftar Belanja** of `4–6` items across different stalls.
- **Board:** a circular market loop of `16` stalls (*Toko Buah*, *Toko Alat Tulis*, *Warung Sembako*, *Toko Mainan*, *Bank Mini*).
- **Turn:** spin a `1–4` spinner. At a stall that stocks a listed item, a mini-game fires (prioritising *Kasir Cilik*, *Kebun Binatang Pintar*, *Tubuhku Sehat*, *Pahlawan Sampah*). Pass → pay Rupiah, bag the item, tick the list; fail → *"Maaf, coba lagi putaran berikutnya!"* (no money lost).
- **Bank Mini:** landing/passing triggers any mini-game and awards +Rp5.000 pocket money.
- **Win:** first to collect every listed item and return to the **Kasir Utama**.

## Learn more

- Full PRD: [`new-games.md`](./new-games.md) (§3)
- Reuses mini-games: [`kasir.md`](../mini-games/trick-or-answer/kasir.md), [`kebun.md`](../mini-games/trick-or-answer/kebun.md), [`tubuhSehat.md`](../mini-games/trick-or-answer/tubuhSehat.md), [`pahlawanSampah.md`](../mini-games/trick-or-answer/pahlawanSampah.md)

## Implementation notes

- Card is defined in the `CATALOG` array in [`public/js/screens/home.js`](../../public/js/screens/home.js) with `playable: true` and `screen: 'pasar'`.
- Screen module: [`public/js/screens/macro/pasar.js`](../../public/js/screens/macro/pasar.js), registered in the `SCREENS` map in [`public/js/app.js`](../../public/js/app.js).
- Reuses the shared macro helpers (`playerSetup`, `runChallenge`, `pickGame`, `toEnd`) in [`public/js/screens/macro/common.js`](../../public/js/screens/macro/common.js) to launch the mini-games in a modal.
- Styles: [`public/css/macro-games.css`](../../public/css/macro-games.css).
