// screens/macro/detektif.js — Misi Harian Detektif Cilik (daily missions + sticker book).
//
// A 5-minute daily routine: three missions (Pagi / Siang / Sore) drawn from the
// mini-game library. Finish all three to open a surprise sticker packet, then
// place the stickers in a themed album. A 60-second "Tantangan Kilat" mode gives
// older players (14+) a personal best to beat. Progress is saved per day.
import { h, clear, pick, openModal } from '../../ui.js';
import * as audio from '../../audio.js';
import { runChallenge, pickGame } from './common.js';
import { metaOf } from '../../minigames/index.js';
import { soloSetup, loadStore, saveStore, todayKey } from './solo.js';

const MISSIONS = [
  { id: 'pagi', emoji: '🌅', title: 'Misi Pagi', sub: 'Pemanasan logika & angka', subjects: ['matematika', 'logika'] },
  { id: 'siang', emoji: '☀️', title: 'Misi Siang', sub: 'Akhlak, ibadah & keluarga', subjects: ['agama', 'karakter'] },
  { id: 'sore', emoji: '🌇', title: 'Misi Sore', sub: 'Kreativitas & cerita', subjects: ['seni', 'bahasa'] },
];

const THEMES = [
  { id: 'kebun', emoji: '🦁', name: 'Kebun Binatang' },
  { id: 'taman', emoji: '🌳', name: 'Taman Kota' },
  { id: 'pantai', emoji: '🏖️', name: 'Pantai Nusantara' },
  { id: 'rumah', emoji: '🏠', name: 'Rumah Keluarga' },
];

const STICKERS = [
  { emoji: '🐯', name: 'Harimau', theme: 'kebun' },
  { emoji: '🦧', name: 'Orangutan', theme: 'kebun' },
  { emoji: '🦜', name: 'Cendrawasih', theme: 'kebun' },
  { emoji: '🐘', name: 'Gajah', theme: 'kebun' },
  { emoji: '🌳', name: 'Pohon Rindang', theme: 'taman' },
  { emoji: '🌷', name: 'Bunga', theme: 'taman' },
  { emoji: '⛲', name: 'Air Mancur', theme: 'taman' },
  { emoji: '🦋', name: 'Kupu-kupu', theme: 'taman' },
  { emoji: '🐚', name: 'Kerang', theme: 'pantai' },
  { emoji: '🐠', name: 'Ikan Warna', theme: 'pantai' },
  { emoji: '⛵', name: 'Perahu', theme: 'pantai' },
  { emoji: '🌊', name: 'Ombak', theme: 'pantai' },
  { emoji: '🏠', name: 'Rumah', theme: 'rumah' },
  { emoji: '🛋️', name: 'Sofa', theme: 'rumah' },
  { emoji: '🐱', name: 'Kucing', theme: 'rumah' },
  { emoji: '🧸', name: 'Boneka', theme: 'rumah' },
];

const TABS = [
  { id: 'misi', emoji: '🗂️', label: 'Misi Hari Ini' },
  { id: 'stiker', emoji: '📖', label: 'Buku Stiker' },
  { id: 'kilat', emoji: '⚡', label: 'Tantangan Kilat' },
];

export function renderDetektif(root, _params, app) {
  soloSetup(root, {
    emoji: '🕵️',
    title: 'Misi Harian Detektif Cilik',
    subtitle: 'Selesaikan 3 misi setiap hari dan kumpulkan stiker.',
    tiers: ['4-6', '7-13', '14+'],
    startLabel: '🔍 Buka Kantor Detektif',
    narrate: 'Selamat datang di kantor Detektif Cilik! Ada tiga misi menantimu hari ini.',
    narrateId: 'introDetektif',
    onStart: ({ tier }) => startAgency(root, app, tier),
  });
}

function startAgency(root, app, tier) {
  const saved = loadStore('detektif', {
    date: '', missions: null, packetOpened: false,
    stickers: [], placed: {}, highScore: 0,
  });
  const state = {
    tier,
    tab: 'misi',
    date: saved.date || '',
    missions: saved.missions || null,
    packetOpened: !!saved.packetOpened,
    stickers: Array.isArray(saved.stickers) ? saved.stickers : [],
    placed: (saved.placed && typeof saved.placed === 'object') ? saved.placed : {},
    highScore: Number(saved.highScore) || 0,
    theme: 'kebun',
    busy: false,
    attack: null,
    attackResult: null,
    note: 'Pilih misi hari ini, ya!',
  };
  ensureToday();

  clear(root);
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();

  function persist() {
    saveStore('detektif', {
      date: state.date, missions: state.missions, packetOpened: state.packetOpened,
      stickers: state.stickers, placed: state.placed, highScore: state.highScore,
    });
  }

  function ensureToday() {
    const today = todayKey();
    if (state.date === today && state.missions) return;
    state.date = today;
    state.missions = {};
    for (const m of MISSIONS) state.missions[m.id] = { done: false, game: pickGame(m.subjects) };
    state.packetOpened = false;
    persist();
  }

  function allMissionsDone() { return MISSIONS.every((m) => state.missions[m.id].done); }

  function render() {
    clear(host);
    host.append(header(), tabBar());
    if (state.attack) { host.append(attackPanel()); return; }
    if (state.attackResult) { host.append(attackResultPanel()); return; }
    host.append(state.tab === 'misi' ? missionView() : state.tab === 'stiker' ? stickerView() : attackView());
    host.append(h('div', { class: 'feedback center', text: state.note }));
  }

  function header() {
    const done = MISSIONS.filter((m) => state.missions[m.id].done).length;
    return h('div', { class: 'macro-topbar' },
      h('div', { class: 'turn-pill' },
        h('span', { class: 'dot', style: { background: '#ef476f' } }),
        h('span', { text: `Detektif Cilik · ${tier}` }),
      ),
      h('div', { class: 'row' },
        h('span', { class: 'badge', text: `🗂️ ${done}/3 misi` }),
        h('span', { class: 'badge', text: `📖 ${state.stickers.length} stiker` }),
      ),
    );
  }

  function tabBar() {
    return h('div', { class: 'solo-tabs' }, ...TABS.map((t) => h('button', {
      class: `tab-chip ${state.tab === t.id ? 'active' : ''}`,
      onclick: () => { state.tab = t.id; audio.sfx.click(); render(); },
    },
      h('span', { text: t.emoji }),
      h('span', { text: t.label }),
    )));
  }

  function missionView() {
    const cards = MISSIONS.map(missionCard);
    return h('div', { class: 'mission-list' },
      ...cards,
      allMissionsDone()
        ? h('div', { class: 'feedback center correct', text: state.packetOpened ? '🌅 Selesai! Besok ada misi baru ya.' : 'Keren! Amplop stiker sudah terbuka.' })
        : null,
    );
  }

  function missionCard(m) {
    const ms = state.missions[m.id];
    const game = metaOf(ms.game);
    return h('button', {
      class: `mission-card ${ms.done ? 'done' : ''}`,
      disabled: ms.done || state.busy,
      onclick: () => doMission(m),
    },
      h('div', { class: 'mission-emoji', text: m.emoji }),
      h('div', { class: 'mission-copy' },
        h('strong', { text: m.title }),
        h('small', { class: 'muted', text: m.sub }),
        h('small', { class: 'mission-game', text: `${game.emoji} ${game.title}` }),
      ),
      h('span', { class: 'mission-state', text: ms.done ? '✅' : '▶' }),
    );
  }

  async function doMission(m) {
    const ms = state.missions[m.id];
    if (ms.done || state.busy) return;
    state.busy = true;
    state.note = `${m.emoji} ${m.title}: selesaikan tantangan di jendela!`;
    render();

    const ok = await runChallenge(ms.game, { tier: state.tier, mode: 'normal', title: m.title });
    state.busy = false;

    if (ok) {
      ms.done = true;
      persist();
      audio.sfx.star();
      state.note = `Hebat! ${m.title} selesai. 🎉`;
      if (allMissionsDone() && !state.packetOpened) openPacket();
    } else {
      state.note = 'Belum tepat, tidak apa-apa. Coba misi ini lagi ya! 🙂';
      audio.speak('Tidak apa-apa, coba lagi ya!');
    }
    render();
  }

  function openPacket() {
    const reward = [];
    for (let i = 0; i < 3; i++) {
      const pack = STICKERS.filter((s) => !reward.includes(s));
      const s = pick(pack.length ? pack : STICKERS);
      reward.push(s);
      state.stickers.push(s.emoji);
    }
    state.packetOpened = true;
    persist();
    audio.sfx.win();
    openModal((modal) => h('div', { class: 'result-panel' },
      h('div', { class: 'party-emoji', text: '✉️🎉' }),
      h('h2', { text: 'Amplop Stiker Terbuka!' }),
      h('p', { class: 'muted', text: 'Kamu menyelesaikan semua misi hari ini. Ini hadiahmu:' }),
      h('div', { class: 'sticker-grid' }, ...reward.map((s) => h('div', { class: 'sticker', title: s.name, text: s.emoji }))),
      h('div', { class: 'macro-actions' },
        h('button', { class: 'btn primary big', text: '📖 Buka Buku Stiker', onclick: () => { modal.close(); state.tab = 'stiker'; render(); } }),
        h('button', { class: 'btn ghost big', text: 'Tutup', onclick: () => modal.close() }),
      ),
    ), { dismissible: true });
  }

  function stickerView() {
    const collected = new Set(state.stickers);
    const owned = STICKERS.filter((s) => collected.has(s.emoji));
    const theme = THEMES.find((t) => t.id === state.theme) || THEMES[0];
    const scene = state.placed[theme.id] || [];

    return h('div', { class: 'sticker-book' },
      h('div', { class: 'theme-chips' }, ...THEMES.map((t) => h('button', {
        class: `tab-chip ${state.theme === t.id ? 'active' : ''}`,
        onclick: () => { state.theme = t.id; audio.sfx.click(); render(); },
      }, h('span', { text: t.emoji }), h('span', { text: t.name })))),
      h('div', { class: 'sticker-scene' },
        h('span', { class: 'scene-bg', text: theme.emoji }),
        scene.length
          ? h('div', { class: 'scene-items' }, ...scene.map((emoji, i) => h('button', {
            class: 'scene-sticker', text: emoji, title: 'Hapus dari pemandangan',
            onclick: () => { scene.splice(i, 1); state.placed[theme.id] = scene; persist(); audio.sfx.click(); render(); },
          })))
          : h('div', { class: 'muted center', text: 'Sentuh stiker di bawah untuk menempelkannya ke sini.' }),
      ),
      h('div', { class: 'section-title', text: `📖 Stiker Koleksimu (${owned.length}/${STICKERS.length})` }),
      owned.length
        ? h('div', { class: 'sticker-grid' }, ...owned.map((s) => h('button', {
          class: 'sticker', title: `${s.name} — sentuh untuk menempel`,
          onclick: () => {
            const arr = state.placed[theme.id] || (state.placed[theme.id] = []);
            arr.push(s.emoji);
            persist();
            audio.sfx.click();
            render();
          },
        }, s.emoji)))
        : h('p', { class: 'muted center', text: 'Belum ada stiker. Selesaikan misi harian untuk mendapatkannya!' }),
    );
  }

  function attackView() {
    return h('div', { class: 'result-panel' },
      h('div', { class: 'party-emoji', text: '⚡' }),
      h('h2', { text: 'Tantangan Kilat 60 Detik' }),
      h('p', { class: 'muted', text: 'Selesaikan sebanyak mungkin mini-game dalam satu menit. Pecahkan rekor pribadimu!' }),
      h('p', { class: 'coin-pill', text: `🏆 Rekor terbaik: ${state.highScore} mini-game` }),
      h('div', { class: 'macro-actions' },
        h('button', { class: 'btn primary big', text: '⚡ Mulai Kilat', onclick: startTimeAttack }),
        h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
      ),
    );
  }

  function attackPanel() {
    return h('div', { class: 'result-panel' },
      h('div', { class: 'party-emoji', text: '⏱️' }),
      h('h2', { text: `${state.attack.remaining || 60} detik` }),
      h('p', { class: 'muted', text: `Skor sementara: ${state.attack.score} mini-game` }),
      h('div', { class: 'feedback center', text: 'Cepat selesaikan tantangan! ⚡' }),
    );
  }

  function attackResultPanel() {
    const r = state.attackResult;
    return h('div', { class: 'result-panel' },
      h('div', { class: 'party-emoji', text: '🏆' }),
      h('h2', { text: `Skor kamu: ${r.score}` }),
      h('p', { class: 'muted', text: `Rekor terbaik: ${state.highScore} mini-game` }),
      h('div', { class: 'macro-actions' },
        h('button', { class: 'btn primary big', text: '🔁 Coba Lagi', onclick: () => { state.attackResult = null; startTimeAttack(); } }),
        h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
      ),
    );
  }

  async function startTimeAttack() {
    const total = 60;
    const start = Date.now();
    let score = 0;
    audio.sfx.select();
    state.attackResult = null;
    state.attack = { remaining: total, score: 0 };
    render();

    while (Date.now() - start < total * 1000) {
      const remaining = Math.max(3, Math.ceil((total * 1000 - (Date.now() - start)) / 1000));
      state.attack = { remaining, score };
      render();
      // eslint-disable-next-line no-await-in-loop
      const ok = await runChallenge(pickGame(null), { tier: '2 SD', mode: 'normal', timer: Math.min(20, remaining) });
      if (ok) { score += 1; audio.sfx.star(); }
    }

    if (score > state.highScore) state.highScore = score;
    state.attack = null;
    state.attackResult = { score };
    persist();
    audio.sfx.win();
    audio.speak(`Waktu habis! Skor kamu ${score}. Rekor terbaikmu ${state.highScore}.`);
    render();
  }
}
