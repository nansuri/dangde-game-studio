// screens/macro/pulauBintang.js — Petualangan Pulau Bintang (story adventure map).
//
// A solo level-based adventure: travel 6 themed islands of the Dangde
// archipelago and bring back the lost Bintang Cahaya. Each island has 5 levels
// (the 5th is a boss), and each level is 3 back-to-back mini-games (the boss
// uses 4 mixed ones). Stars (1–3) reward careful play; 1 star unlocks the next
// level, and beating a boss unlocks that island's badge in the collection.
import { h, clear } from '../../ui.js';
import * as audio from '../../audio.js';
import { runChallenge } from './common.js';
import { soloSetup, loadStore, saveStore, starsFor, starRow, pickGames } from './solo.js';

const LEVELS_PER_ISLAND = 5;   // the 5th level is the island boss
const LEVEL_LEN = 3;
const BOSS_LEN = 4;

export const ISLANDS = [
  { id: 'angka', emoji: '🔢', name: 'Pulau Angka & Logika', color: '#7f96bf', subjects: ['matematika', 'logika'], guardian: 'Penjaga Angka' },
  { id: 'akhlak', emoji: '🤲', name: 'Pulau Akhlak & Ibadah', color: '#8f86c9', subjects: ['agama', 'karakter'], guardian: 'Penjaga Doa' },
  { id: 'keluarga', emoji: '🏠', name: 'Pulau Keluarga & Kota', color: '#6cc19a', subjects: ['karakter', 'bahasa'], guardian: 'Penjaga Rumah' },
  { id: 'kata', emoji: '📖', name: 'Pulau Kata & Dongeng', color: '#cf7f7f', subjects: ['bahasa', 'seni'], guardian: 'Penjaga Cerita' },
  { id: 'alam', emoji: '🌿', name: 'Pulau Alam & Kesehatan', color: '#7fb99a', subjects: ['sains', 'karakter'], guardian: 'Penjaga Hutan' },
  { id: 'budaya', emoji: '🎭', name: 'Pulau Budaya & Seni', color: '#df9c86', subjects: ['seni', 'bahasa'], guardian: 'Penjaga Budaya' },
];

export function renderPulauBintang(root, _params, app) {
  soloSetup(root, {
    emoji: '🏝️',
    title: 'Petualangan Pulau Bintang',
    subtitle: 'Kembalikan Bintang Cahaya ke 6 pulau tematik.',
    tiers: ['4-6', '7-13'],
    startLabel: '⛵ Berlayar!',
    narrate: 'Selamat datang, penjelajah cilik! Kembalikan bintang cahaya ke enam pulau.',
    narrateId: 'introPulauBintang',
    onStart: ({ tier }) => startAdventure(root, app, tier),
  });
}

function startAdventure(root, app, tier) {
  const saved = loadStore('pulau', { stars: {} });
  const state = {
    tier,
    stars: (saved.stars && typeof saved.stars === 'object') ? saved.stars : {},
    view: 'map',        // 'map' | 'island'
    island: 0,
    playing: null,      // { island, level, step, total, misses }
    result: null,       // { island, level, stars, misses }
  };

  clear(root);
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();

  function keyOf(i, l) { return `${i}-${l}`; }
  function starOf(i, l) { return Number(state.stars[keyOf(i, l)]) || 0; }
  function islandStars(i) { return Array.from({ length: LEVELS_PER_ISLAND }, (_, l) => starOf(i, l)).reduce((a, b) => a + b, 0); }
  function islandUnlocked(i) { return i === 0 || starOf(i - 1, LEVELS_PER_ISLAND - 1) >= 1; }
  function levelUnlocked(i, l) { return l === 0 ? true : starOf(i, l - 1) >= 1; }
  function hasBadge(i) { return starOf(i, LEVELS_PER_ISLAND - 1) >= 1; }

  function persist() {
    saveStore('pulau', { tier: state.tier, stars: state.stars });
  }

  function render() {
    clear(host);
    host.append(header());
    if (state.playing) { host.append(playingPanel()); return; }
    if (state.result) { host.append(resultPanel()); return; }
    host.append(state.view === 'map' ? mapView() : islandView());
  }

  function header() {
    return h('div', { class: 'macro-topbar' },
      h('div', { class: 'turn-pill' },
        h('span', { class: 'dot', style: { background: '#7aa9cf' } }),
        h('span', { text: `Penjelajah · ${tier}` }),
      ),
      h('div', { class: 'row' },
        h('span', { class: 'badge', text: `⭐ ${Object.values(state.stars).reduce((a, b) => a + Number(b || 0), 0)} bintang` }),
        h('span', { class: 'badge', text: `🏅 ${ISLANDS.filter((_, i) => hasBadge(i)).length}/6 lencana` }),
      ),
    );
  }

  function mapView() {
    return h('div', { class: 'island-grid' }, ...ISLANDS.map((isl, i) => islandCard(isl, i)));
  }

  function islandCard(isl, i) {
    const unlocked = islandUnlocked(i);
    const stars = islandStars(i);
    return h('button', {
      class: `island-card ${unlocked ? '' : 'locked'} ${hasBadge(i) ? 'badged' : ''}`,
      style: { borderColor: unlocked ? isl.color : 'transparent' },
      disabled: !unlocked,
      onclick: () => { state.island = i; state.view = 'island'; audio.sfx.click(); render(); },
    },
      h('div', { class: 'island-emoji', text: unlocked ? isl.emoji : '🔒' }),
      h('strong', { text: isl.name }),
      h('div', { class: 'island-stars', text: `⭐ ${stars}/${LEVELS_PER_ISLAND * 3}` }),
      hasBadge(i) ? h('div', { class: 'island-badge', text: '🏅 Lencana' }) : null,
      unlocked ? null : h('small', { class: 'muted', text: 'Selesaikan pulau sebelumnya' }),
    );
  }

  function islandView() {
    const isl = ISLANDS[state.island];
    return h('div', null,
      h('div', { class: 'puzzle-progress' },
        h('button', { class: 'btn ghost', text: '← Peta', onclick: () => { state.view = 'map'; audio.sfx.click(); render(); } }),
        h('strong', { text: `${isl.emoji} ${isl.name}` }),
      ),
      h('div', { class: 'level-grid' }, ...Array.from({ length: LEVELS_PER_ISLAND }, (_, l) => levelNode(isl, l))),
    );
  }

  function levelNode(isl, l) {
    const isBoss = l === LEVELS_PER_ISLAND - 1;
    const unlocked = levelUnlocked(state.island, l);
    const stars = starOf(state.island, l);
    return h('button', {
      class: `level-node ${isBoss ? 'boss' : ''} ${unlocked ? '' : 'locked'} ${stars ? 'cleared' : ''}`,
      disabled: !unlocked,
      onclick: () => { if (unlocked) playLevel(state.island, l); },
    },
      h('div', { class: 'level-emoji', text: isBoss ? '👑' : unlocked ? '⭐' : '🔒' }),
      h('div', { class: 'level-name', text: isBoss ? `Bos ${isl.guardian}` : `Level ${l + 1}` }),
      h('div', { class: 'level-sub', text: isBoss ? `${BOSS_LEN} tantangan campuran` : `${LEVEL_LEN} tantangan` }),
      stars ? starRow(stars) : null,
    );
  }

  function playingPanel() {
    const p = state.playing;
    const isl = ISLANDS[p.island];
    return h('div', { class: 'result-panel' },
      h('div', { class: 'party-emoji', text: isl.emoji }),
      h('h2', { text: `Tantangan ${p.step + 1} dari ${p.total}` }),
      h('p', { class: 'muted', text: `${isl.name} · Level ${p.level + 1}${p.level === LEVELS_PER_ISLAND - 1 ? ' (Bos)' : ''}` }),
      h('div', { class: 'feedback center', text: 'Selesaikan tantangan di jendela ya! 🎮' }),
    );
  }

  function resultPanel() {
    const r = state.result;
    const isl = ISLANDS[r.island];
    const boss = r.level === LEVELS_PER_ISLAND - 1;
    const last = r.island === ISLANDS.length - 1 && boss;
    return h('div', { class: 'result-panel' },
      h('div', { class: 'party-emoji', text: '🎉' }),
      h('h2', { text: last ? 'Semua Bintang Cahaya kembali!' : 'Level selesai!' }),
      h('p', { class: 'muted', text: `${isl.name} · ${boss ? `Bos ${isl.guardian}` : `Level ${r.level + 1}`}` }),
      starRow(r.stars),
      boss && r.stars >= 1 ? h('p', { class: 'badge hot', text: `🏅 Lencana ${isl.name} terbuka!` }) : null,
      h('div', { class: 'macro-actions' },
        h('button', {
          class: 'btn primary big',
          text: (r.level + 1 < LEVELS_PER_ISLAND) ? '➡️ Lanjut Level' : '🌍 Lihat Peta',
          onclick: () => {
            audio.sfx.click();
            state.result = null;
            if (r.level + 1 < LEVELS_PER_ISLAND && levelUnlocked(r.island, r.level + 1)) {
              playLevel(r.island, r.level + 1);
            } else {
              state.view = 'map';
              render();
            }
          },
        }),
        h('button', {
          class: 'btn ghost big', text: '🔁 Ulangi',
          onclick: () => { audio.sfx.click(); const { island, level } = state.result; state.result = null; playLevel(island, level); },
        }),
        h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
      ),
    );
  }

  async function playLevel(i, l) {
    const isl = ISLANDS[i];
    const boss = l === LEVELS_PER_ISLAND - 1;
    const games = pickGames(isl.subjects, boss ? BOSS_LEN : LEVEL_LEN);
    state.result = null;
    state.playing = { island: i, level: l, step: 0, total: games.length, misses: 0 };
    render();

    for (let k = 0; k < games.length; k++) {
      state.playing.step = k;
      render();
      // eslint-disable-next-line no-await-in-loop
      let ok = await runChallenge(games[k], { tier: state.tier, mode: 'normal' });
      while (!ok) {
        state.playing.misses += 1;
        render();
        // eslint-disable-next-line no-await-in-loop
        ok = await runChallenge(games[k], { tier: state.tier, mode: 'normal' });
      }
    }

    const stars = starsFor(state.playing.misses);
    const k = keyOf(i, l);
    if (stars > (Number(state.stars[k]) || 0)) {
      state.stars[k] = stars;
      persist();
    }
    state.result = { island: i, level: l, stars, misses: state.playing.misses };
    state.playing = null;
    audio.sfx.win();
    audio.speak(boss
      ? `Hebat! Kamu mengalahkan bos ${isl.guardian}!`
      : `Level ${l + 1} selesai! Kamu dapat ${stars} bintang.`);
    render();
  }
}
