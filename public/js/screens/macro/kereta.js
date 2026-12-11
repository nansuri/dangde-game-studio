// screens/macro/kereta.js — Petualangan Kereta Nusantara.
//
// Ride a train across an illustrated map of Indonesia. Each turn the player
// chooses a route: Jalur Aman (untimed, +1 station) or Jalur Ekspres (timed,
// +2 stations). Solve the mini-game to move. Two modes: Balap Kereta (versus)
// and Wisata Keluarga (one shared train, beat the turn budget).
import { h, clear } from '../../ui.js';
import * as audio from '../../audio.js';
import { playerSetup, runChallenge, pickGame, toEnd, sleep } from './common.js';

export const LANDMARKS = [
  { emoji: '🕌', name: 'Banda Aceh', fact: 'Kota paling barat di Indonesia, di ujung Sumatera.' },
  { emoji: '🌋', name: 'Danau Toba', fact: 'Danau vulkanik terbesar di dunia, di Sumatera Utara.' },
  { emoji: '🌉', name: 'Palembang', fact: 'Kota dengan Jembatan Ampera di atas Sungai Musi.' },
  { emoji: '🏛️', name: 'Candi Borobudur', fact: 'Candi Buddha terbesar di dunia, di Jawa Tengah.' },
  { emoji: '🌅', name: 'Gunung Bromo', fact: 'Gunung berapi terkenal di Jawa Timur.' },
  { emoji: '🏝️', name: 'Pantai Kuta', fact: 'Pantai terkenal di pulau Bali.' },
  { emoji: '🦎', name: 'Pulau Komodo', fact: 'Rumah kadal terbesar di dunia.' },
  { emoji: '🐒', name: 'Hutan Kalimantan', fact: 'Hutan hujan rumah bagi orangutan.' },
  { emoji: '🏞️', name: 'Tana Toraja', fact: 'Daerah pegunungan indah di Sulawesi Selatan.' },
  { emoji: '🌊', name: 'Danau Sentani', fact: 'Danau yang indah di tanah Papua.' },
  { emoji: '🐠', name: 'Raja Ampat', fact: 'Surga bawah laut di Papua Barat.' },
  { emoji: '🏝️', name: 'Wakatobi', fact: 'Taman laut yang cantik di Sulawesi Tenggara.' },
];

const SHORT = 12;
const GRAND = 24;
const SUBJECTS = ['matematika', 'bahasa', 'logika', 'sains', 'seni'];

export function renderKereta(root, _params, app) {
  playerSetup(root, {
    emoji: '🚂',
    title: 'Petualangan Kereta Nusantara',
    subtitle: 'Jawab tantangan di setiap stasiun dan kumpulkan Tiket Emas!',
    min: 2, max: 6, tier: 'TK B',
    modes: [
      { id: 'balap', emoji: '🏁', title: 'Balap Kereta', sub: 'Siapa cepat sampai tujuan, dia juara!' },
      { id: 'keluarga', emoji: '🧺', title: 'Wisata Keluarga', sub: 'Satu kereta bersama, sampai sebelum langkah habis' },
    ],
    renderExtra: (st, rerender) => {
      if (!st.extra.stations) st.extra.stations = SHORT;
      const options = [
        { id: SHORT, emoji: '🚏', title: 'Perjalanan Singkat', sub: '12 stasiun' },
        { id: GRAND, emoji: '🗺️', title: 'Jelajah Hebat', sub: '24 stasiun' },
      ];
      return h('div', null,
        h('div', { class: 'section-title', text: '🛤️ Panjang Rute' }),
        h('div', { class: 'mode-toggle' }, ...options.map((r) => h('button', {
          class: `mode-card ${st.extra.stations === r.id ? 'active' : ''}`,
          onclick: () => { st.extra.stations = r.id; audio.sfx.click(); rerender(); },
        }, h('div', { class: 'emoji', text: r.emoji }), h('strong', { text: r.title }), h('small', { text: r.sub })))),
      );
    },
    narrate: 'Petualangan Kereta Nusantara! Pilih mode dan panjang rute, lalu tekan gas!',
    narrateId: 'introKereta',
    onStart: ({ players, mode, extra }) => startGame(root, app, players, mode, extra.stations || SHORT),
  });
}

function startGame(root, app, players, mode, stationCount) {
  const coop = mode === 'keluarga';
  const route = Array.from({ length: stationCount }, (_, i) => LANDMARKS[i % LANDMARKS.length]);
  const last = route.length - 1;

  const state = {
    coop,
    pos: players.map(() => 0),
    shared: 0,
    stars: players.map(() => 0),
    turn: 0,
    budget: coop ? Math.ceil(stationCount * 1.4) : 0,
    current: 0,
    busy: false,
    finished: false,
    note: 'Tekan "Jalur Aman" atau "Jalur Ekspres" untuk berangkat!',
  };

  clear(root);
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();

  function stationOf(i) { return coop ? state.shared : state.pos[i]; }

  function render() {
    clear(host);
    const evDone = state.finished;
    const cur = players[state.turn];
    state.current = coop ? state.shared : state.pos[state.turn];

    host.append(
      h('div', { class: 'macro-topbar' },
        h('div', { class: 'turn-pill' },
          h('span', { class: 'dot', style: { background: cur.color } }),
          h('span', { text: evDone ? '🏁 Perjalanan selesai' : `Giliran: ${cur.name} ${cur.avatar}` }),
        ),
        h('div', { class: 'macro-scores' }, ...players.map((p, i) => h('div', {
          class: `score-pill ${!evDone && i === state.turn ? 'active' : ''}`,
          style: { borderColor: !evDone && i === state.turn ? p.color : 'transparent' },
        }, h('span', { text: p.avatar }), h('span', { text: p.name }), h('span', { class: 'stars', text: `⭐${state.stars[i]}` })))),
      ),
      coop ? h('p', { class: 'center muted', text: `🧺 Langkah tersisa: ${Math.max(0, state.budget)} · sampai stasiun ${last + 1}` }) : null,
      h('div', { class: 'train-scroll' },
        h('div', { class: 'train-track' },
          ...route.map((lm, i) => stationEl(lm, i, last)),
        ),
      ),
      h('div', { class: 'macro-actions' },
        evDone
          ? [
            h('button', { class: 'btn primary big', text: '🔁 Main Lagi', onclick: () => app.go('kereta', {}) }),
            h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
          ]
          : [
            h('button', { class: 'btn primary big', text: '🛡️ Jalur Aman (+1)', disabled: state.busy, onclick: () => playTurn('aman') }),
            h('button', { class: 'btn accent big', text: '⚡ Jalur Ekspres (+2)', disabled: state.busy, onclick: () => playTurn('ekspres') }),
          ],
      ),
      h('div', { class: `feedback center ${state.noteKind || ''}`, text: state.note }),
    );

    if (state.current > 0) {
      const node = host.querySelector(`.station[data-i="${state.current}"]`);
      try { node?.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch { /* jsdom */ }
    }
  }

  function stationEl(lm, i, lastIdx) {
    const tokens = [];
    players.forEach((p, pi) => {
      if (stationOf(pi) === i) {
        tokens.push(h('span', {
          class: `train-token ${pi === state.turn && !state.finished ? 'active' : ''}`,
          style: { background: p.color }, text: p.avatar, title: p.name,
        }));
      }
    });
    return h('div', {
      class: `station ${i === 0 ? 'start' : ''} ${i === lastIdx ? 'finish' : ''} ${i === state.current ? 'here' : ''}`,
      dataset: { i },
    },
      h('div', { class: 'station-emoji', text: lm.emoji }),
      h('div', { class: 'station-name', text: lm.name }),
      h('div', { class: 'station-tokens' }, tokens),
    );
  }

  async function playTurn(kind) {
    if (state.busy || state.finished) return;
    state.busy = true;
    const i = state.turn;
    const p = players[i];
    const hard = kind === 'ekspres';
    state.note = hard ? '⚡ Jalur Ekspres! Jawab cepat ya…' : '🛡️ Jalur Aman. Santai saja…';
    render();

    const ok = await runChallenge(pickGame(SUBJECTS), {
      tier: p.tier,
      mode: hard ? 'ladder' : 'normal',
      timer: hard ? 15 : 0,
    });
    state.busy = false;

    if (ok) {
      const amount = hard ? 2 : 1;
      advance(i, amount);
      state.stars[i] += hard ? 2 : 1;
      state.note = hard
        ? `⚡ Hebat! ${p.name} maju ${amount} stasiun dan dapat 2 tiket emas!`
        : `🛡️ Aman! ${p.name} maju 1 stasiun.`;
      state.noteKind = 'correct';
      audio.sfx.star();
    } else {
      state.note = `Belum tepat, ${p.name} berhenti di stasiun ini. Semangat! 💪`;
      state.noteKind = 'wrong';
      audio.sfx.wrong();
    }

    const done = checkFinish();
    if (!done) nextTurn();
    render();
  }

  function advance(i, amount) {
    if (coop) state.shared = Math.min(last, state.shared + amount);
    else state.pos[i] = Math.min(last, state.pos[i] + amount);
    const at = stationOf(i);
    const lm = route[at];
    if (lm) audio.speak(`${lm.name}. ${lm.fact}`);
  }

  function checkFinish() {
    if (coop) {
      if (state.shared >= last) { winCoop(); return true; }
      return false;
    }
    const winnerIdx = state.pos.findIndex((pos) => pos >= last);
    if (winnerIdx >= 0) { finishVersus(winnerIdx); return true; }
    return false;
  }

  function nextTurn() {
    if (coop) {
      state.budget -= 1;
      if (state.budget <= 0) {
        state.finished = true;
        state.note = '⏳ Waktu habis! Kereta belum sampai tujuan. Ayo coba lagi ya!';
        state.noteKind = 'wrong';
        audio.speak('Waktu habis. Ayo coba lagi ya!');
        return;
      }
    }
    state.turn = (state.turn + 1) % players.length;
  }

  function finishVersus(winnerIdx) {
    state.finished = true;
    state.note = `🏁 ${players[winnerIdx].name} sampai di tujuan dan menjadi juara!`;
    state.noteKind = 'correct';
    audio.sfx.win();
    audio.speak(`${players[winnerIdx].name} sampai di stasiun terakhir! Selamat!`);
    const list = players.map((p, i) => ({ ...p, pos: state.pos[i], stars: state.stars[i] }));
    setTimeout(() => toEnd(app, list, { name: 'kereta', params: {} }), 1300);
  }

  function winCoop() {
    state.finished = true;
    state.note = '🎉 Hore! Kereta keluarga sampai tujuan bersama!';
    state.noteKind = 'correct';
    audio.sfx.win();
    audio.speak('Hore! Kereta keluarga sampai tujuan bersama!');
    const list = players.map((p, i) => ({ ...p, pos: last, stars: state.stars[i] }));
    setTimeout(() => toEnd(app, list, { name: 'kereta', params: {} }), 1300);
  }
}
