// screens/macro/kebunAjaib.js — Kebun Ajaib Dangde.
//
// A gentle, co-op sensory sandbox for the youngest players (1–3 & 4–6).
// No dice, no losing, no timer: tap a glowing garden spot, finish a
// toddler-friendly mini-game, and fill the Meteran Pelangi together.
import { h, clear } from '../../ui.js';
import * as audio from '../../audio.js';
import { playerSetup, runChallenge } from './common.js';

const SPOTS = [
  { emoji: '🐘', name: 'Gajah Kecil Haus', gameId: 'kebun' },
  { emoji: '🌻', name: 'Bunga Matahari', gameId: 'mewarnai' },
  { emoji: '🌳', name: 'Rumah Pohon', gameId: 'polaBentuk' },
  { emoji: '🐸', name: 'Kolam Katak', gameId: 'tebakSuara' },
  { emoji: '🧺', name: 'Piknik Keluarga', gameId: 'anakBaik' },
  { emoji: '🌈', name: 'Awan Pelangi', gameId: 'tubuhSehat' },
];

export const PRAISE = ['Hebat! 🎉', 'Pintar sekali! ⭐', 'Yeay, berhasil! 🎈', 'Bagus banget! 💛'];

export function renderKebunAjaib(root, _params, app) {
  playerSetup(root, {
    emoji: '🌻',
    title: 'Kebun Ajaib Dangde',
    subtitle: 'Rawat hewan dan tanaman ajaib. Tidak ada yang kalah — semua bersenang-senang!',
    min: 1, max: 4, tier: 'TK A',
    startLabel: '🌱 Masuk Kebun',
    narrate: 'Selamat datang di Kebun Ajaib! Sentuh tempat yang menyala, lalu rawat bersama-sama.',
    narrateId: 'introKebunAjaib',
    onStart: ({ players }) => startGarden(root, app, players),
  });
}

function startGarden(root, app, players) {
  const state = {
    filled: SPOTS.map(() => false),
    turn: 0,
    busy: false,
    party: false,
  };

  clear(root);
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();

  function render() {
    clear(host);
    const done = state.filled.filter(Boolean).length;
    const cur = players[state.turn];

    host.append(
      h('div', { class: 'macro-topbar' },
        h('div', { class: 'turn-pill' },
          h('span', { class: 'dot', style: { background: cur.color } }),
          h('span', { text: `Sekarang menyiram: ${cur.name} ${cur.avatar}` }),
        ),
      ),
      h('div', { class: 'rainbow-meter', 'aria-label': `Meteran pelangi ${done} dari ${SPOTS.length}` },
        h('span', { class: 'rainbow-label', text: `🌈 Meteran Pelangi ${done}/${SPOTS.length}` }),
        h('div', { class: 'rainbow-track' },
          h('div', { class: 'rainbow-fill', style: { width: `${(done / SPOTS.length) * 100}%` } }),
        ),
      ),
      state.party ? partyPanel() : h('div', { class: 'garden-grid' }, ...SPOTS.map((s, i) => spotEl(s, i))),
      state.party ? null : h('div', { class: 'feedback center', text: state.note || 'Sentuh tempat yang menyala ya! ✨' }),
    );
  }

  function spotEl(spot, i) {
    const filled = state.filled[i];
    return h('button', {
      class: `garden-spot ${filled ? 'filled' : ''}`,
      disabled: filled || state.busy || state.party,
      onclick: () => nurture(i),
    },
      h('div', { class: 'spot-emoji', text: spot.emoji }),
      h('div', { class: 'spot-name', text: spot.name }),
      h('div', { class: 'spot-state', text: filled ? '✅ sudah dirawat' : '✨ sentuh aku' }),
    );
  }

  function partyPanel() {
    return h('div', { class: 'party' },
      h('div', { class: 'party-emoji', text: '🎉🌈🐘🌻🎈' }),
      h('h2', { text: 'Pesta Kebun Ajaib!' }),
      h('p', { class: 'muted', text: 'Kebun sudah ceria kembali. Terima kasih sudah merawat bersama!' }),
      h('div', { class: 'macro-actions' },
        h('button', {
          class: 'btn primary big', text: '🌱 Kebun Baru',
          onclick: () => { audio.sfx.click(); state.filled = SPOTS.map(() => false); state.party = false; state.turn = 0; state.note = ''; render(); },
        }),
        h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
      ),
    );
  }

  async function nurture(i) {
    if (state.busy || state.filled[i] || state.party) return;
    state.busy = true;
    const spot = SPOTS[i];
    const player = players[state.turn];
    state.note = `${spot.emoji} ${spot.name} — bantu ${player.name} ya!`;
    render();

    const ok = await runChallenge(spot.gameId, { tier: 'TK A', mode: 'normal', title: spot.name });
    state.busy = false;

    if (ok) {
      state.filled[i] = true;
      audio.sfx.celebrate();
      state.note = `${PRAISE[Math.floor(Math.random() * PRAISE.length)]} ${spot.name} sudah dirawat!`;
      audio.speak(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      if (state.filled.every(Boolean)) {
        state.party = true;
        audio.sfx.win();
        audio.speak('Hore! Pesta kebun ajaib! Semua sudah dirawat!');
      } else {
        state.turn = (state.turn + 1) % players.length;
      }
    } else {
      state.note = 'Belum tepat, tidak apa-apa. Sentuh lagi dan coba sekali lagi ya! 🙂';
      audio.speak('Tidak apa-apa, coba sekali lagi ya!');
    }
    render();
  }
}
