# Example — catalog cards (end to end)

Two worked examples: a **"coming soon" placeholder** and a **playable title**.

---

## A. "Coming soon" card — "Arena Rumus"

### Phase 1 output → `docs/catalog-games/arena-rumus.md` (filled by the user)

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
```

### Phase 2 output — `public/js/screens/home.js` (`CATALOG` array)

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

That's the whole change. It appears under the `7–13` and `14+` age filters and
shows the "Segera Hadir" toast when tapped.

---

## B. Playable card — "Arena Lawan Kata"

A playable card wraps the existing mini-game library. It needs three things:
a catalog entry, a route, and a screen module.

### 1. `CATALOG` entry (`public/js/screens/home.js`)

```js
{
  id: 'arena-lawan-kata',
  title: 'Arena Lawan Kata',
  subtitle: 'Adu cepat antonim',
  emoji: '🔄',
  ages: ['7-13', '14+'],
  players: '2–4 Pemain',
  duration: '10–15 menit',
  playable: true,
  screen: 'arena-lawan-kata',   // route name
}
```

### 2. Register the route (`public/js/app.js`)

```js
import { renderArenaLawanKata } from './screens/macro/arenaLawanKata.js';

const SCREENS = {
  /* … existing … */
  'arena-lawan-kata': renderArenaLawanKata,
};
```

### 3. The screen (`public/js/screens/macro/arenaLawanKata.js`)

```js
import { playerSetup, runChallenge, pickGame, toEnd } from './common.js';
import * as audio from '../../audio.js';

export function renderArenaLawanKata(root, _params, app) {
  playerSetup(root, {
    emoji: '🔄',
    title: 'Arena Lawan Kata',
    subtitle: 'Adu cepat lawan kata dalam 5 ronde!',
    min: 2, max: 4, tier: '1 SD',
    onStart: ({ players }) => start(root, app, players),
  });
}

function start(root, app, players) {
  const round = { n: 1, max: 5 };
  // …render your board into `root`, then on each player's turn:…
  async function takeTurn(player) {
    const ok = await runChallenge(pickGame(['bahasa']), { tier: player.tier, timer: 20 });
    if (ok) player.stars = (player.stars || 0) + 1;
    // …advance turns; when done:…
    // toEnd(app, players, { name: 'arena-lawan-kata', params: {} });
  }
}
```

`playerSetup` gives you the whole "choose players / mode" panel, `runChallenge`
runs any of the 15 mini-games in a modal, and `toEnd` reuses the shared podium.

### 4. Styles + smoke

- Add any new classes to `public/css/macro-games.css` (never `styles.css`).
- Add a case to `scripts/smoke.mjs` so the setup + board render under jsdom.

> Playable games are a real feature, not just a card: expect a screen module, a
> route, styles, and smoke coverage. If the user only wants the card for now,
> ship it as `playable: false`.
