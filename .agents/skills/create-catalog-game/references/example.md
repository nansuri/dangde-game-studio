# Example — "Arena Rumus" catalog card (end to end)

## Phase 1 output → `plan/game-arena-rumus.md` (filled by the user)

```md
# 🗂️ Spesifikasi Game Katalog Baru

## 1. Identitas
- id: arena-rumus
- Judul game: Arena Rumus
- Subjudul: Adu cepat berhitung
- Emoji: ➗

## 2. Cocok untuk usia
- [x] 7–13 Tahun (SD)
- [x] 14+ / Dewasa

## 3. Info di kartu
- Jumlah pemain: 2–4 Pemain
- Durasi: 10–15 menit

## 4. Status
- [x] Segera hadir (coming soon)

## 5. Deskripsi singkat
Adu cepat menjawab soal matematika dalam grup.
```

## Phase 2 output — `public/js/screens/home.js` (`CATALOG` array)

```js
{
  id: 'arena-rumus',
  title: 'Arena Rumus',
  subtitle: 'Adu cepat berhitung',
  emoji: '➗',
  ages: ['7-13', '14+'],
  players: '2–4 Pemain',
  duration: '10–15 menit',
  playable: false,
}
```

That's the whole change for a "coming soon" card. It will now appear in the catalog and under both
the `7–13 Tahun (SD)` and `14+ / Dewasa` age filters, showing the "Segera Hadir" toast when tapped.

---

## If it were playable

A playable card sets `playable: true`, and the click handler routes to the sandbox:

```js
playable: true,
```

Because the built-in handler calls `app.go('sandbox', { gameId })` (which configures *Trick or Answer*),
a genuinely different experience needs its own screen module in `public/js/screens/` and a routing
change in `home.js`. **Confirm that larger scope with the user before building it** — otherwise ship
the card as `playable: false`.
