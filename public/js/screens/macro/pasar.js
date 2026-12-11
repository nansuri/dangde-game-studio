// screens/macro/pasar.js — Pasar Raya Ceria.
//
// Shoppers race around a neighbourhood market. A spin (1–4) moves you between
// stalls; landing on a stall that stocks an item on your list launches a
// mini-game. Solve it to buy the item. The Bank Mini tops up your wallet.
// First to collect every item on the list wins.
import { h, clear, shuffle } from '../../ui.js';
import * as audio from '../../audio.js';
import { playerSetup, runChallenge, pickGame, toEnd, sleep } from './common.js';

export const STALLS = [
  { emoji: '🍎', name: 'Toko Buah', subject: 'matematika', goods: { name: 'Apel', emoji: '🍎', price: 3000 } },
  { emoji: '🥕', name: 'Toko Sayur', subject: 'matematika', goods: { name: 'Wortel', emoji: '🥕', price: 2000 } },
  { emoji: '🍚', name: 'Warung Sembako', subject: 'matematika', goods: { name: 'Beras', emoji: '🍚', price: 4000 } },
  { emoji: '⚽', name: 'Toko Mainan', subject: 'matematika', goods: { name: 'Bola', emoji: '⚽', price: 5000 } },
  { emoji: '🐟', name: 'Pasar Ikan', subject: 'matematika', goods: { name: 'Ikan', emoji: '🐟', price: 4000 } },
  { emoji: '📚', name: 'Toko Buku', subject: 'bahasa', goods: { name: 'Buku', emoji: '📚', price: 4000 } },
  { emoji: '✏️', name: 'Toko Alat Tulis', subject: 'seni', goods: { name: 'Pensil', emoji: '✏️', price: 2000 } },
  { emoji: '🎸', name: 'Toko Alat Musik', subject: 'seni', goods: { name: 'Gitar', emoji: '🎸', price: 5000 } },
  { emoji: '💊', name: 'Apotek Sehat', subject: 'sains', goods: { name: 'Vitamin', emoji: '💊', price: 3000 } },
  { emoji: '🐠', name: 'Toko Hewan', subject: 'sains', goods: { name: 'Pakan Ikan', emoji: '🐠', price: 2000 } },
  { emoji: '👕', name: 'Toko Pakaian', subject: 'seni', goods: { name: 'Kaos', emoji: '👕', price: 4000 } },
  { emoji: '🍞', name: 'Toko Roti', subject: 'matematika', goods: { name: 'Roti', emoji: '🍞', price: 3000 } },
  { emoji: '🥛', name: 'Toko Susu', subject: 'sains', goods: { name: 'Susu', emoji: '🥛', price: 3000 } },
  { emoji: '🧼', name: 'Toko Kebersihan', subject: 'karakter', goods: { name: 'Sabun', emoji: '🧼', price: 2000 } },
  { emoji: '💐', name: 'Toko Bunga', subject: 'seni', goods: { name: 'Bunga', emoji: '💐', price: 3000 } },
];

const BANK = { emoji: '🏦', name: 'Bank Mini', bank: true };
const RING = [...STALLS, BANK];
const LIST_SIZE = 4;
const START_MONEY = 20000;
const BANK_BONUS = 5000;

const rp = (n) => 'Rp' + Number(n).toLocaleString('id-ID');

export function renderPasar(root, _params, app) {
  playerSetup(root, {
    emoji: '🛒',
    title: 'Pasar Raya Ceria',
    subtitle: 'Belanja sesuai daftar, jawab tantangan, dan jadi pembelanja tercepat!',
    min: 2, max: 4, tier: 'TK B',
    narrate: 'Pasar Raya Ceria! Lengkapi daftar belanjamu dan jangan lupa mampir ke Bank Mini ya.',
    narrateId: 'introPasar',
    renderExtra: (st) => {
      if (!st.extra.listSize) st.extra.listSize = LIST_SIZE;
      return h('p', { class: 'hint', text: `Setiap pemain dapat ${LIST_SIZE} barang di daftar belanja. Uang awal ${rp(START_MONEY)}.` });
    },
    onStart: ({ players, extra }) => startGame(root, app, players, extra.listSize || LIST_SIZE),
  });
}

function startGame(root, app, players, listSize) {
  const state = {
    pos: players.map(() => 0),
    wallet: players.map(() => START_MONEY),
    lists: players.map(() => makeList(listSize)),
    stars: players.map(() => 0),
    turn: 0,
    current: 0,
    busy: false,
    finished: false,
    note: 'Tekan "Putar!" untuk berkeliling pasar!',
    noteKind: '',
  };

  clear(root);
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();

  function render() {
    clear(host);
    const cur = players[state.turn];
    state.current = state.pos[state.turn];

    host.append(
      h('div', { class: 'macro-topbar' },
        h('div', { class: 'turn-pill' },
          h('span', { class: 'dot', style: { background: cur.color } }),
          h('span', { text: state.finished ? '🏁 Belanja selesai!' : `Giliran: ${cur.name} ${cur.avatar}` }),
        ),
        h('div', { class: 'macro-scores' }, ...players.map((p, i) => {
          const got = state.lists[i].filter((it) => it.got).length;
          return h('div', {
            class: `score-pill ${!state.finished && i === state.turn ? 'active' : ''}`,
            style: { borderColor: !state.finished && i === state.turn ? p.color : 'transparent' },
          },
            h('span', { text: p.avatar }), h('span', { text: p.name }),
            h('span', { class: 'stars', text: `🛍️${got}/${state.lists[i].length}` }),
            h('span', { class: 'muted', text: rp(state.wallet[i]) }));
        })),
      ),
      h('div', { class: 'market-grid' }, ...RING.map((stall, i) => stallEl(stall, i))),
      listPanel(cur, state.lists[state.turn]),
      h('div', { class: 'macro-actions' },
        state.finished
          ? [
            h('button', { class: 'btn primary big', text: '🔁 Main Lagi', onclick: () => app.go('pasar', {}) }),
            h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
          ]
          : h('button', { class: 'btn primary big', text: '🎡 Putar!', disabled: state.busy, onclick: () => spin() }),
      ),
      h('div', { class: `feedback center ${state.noteKind}`, text: state.note }),
    );
  }

  function stallEl(stall, i) {
    const tokens = players.map((p, pi) => (state.pos[pi] === i
      ? h('span', {
        class: `train-token ${pi === state.turn && !state.finished ? 'active' : ''}`,
        style: { background: p.color }, text: p.avatar, title: p.name,
      })
      : null));
    return h('div', {
      class: `stall ${stall.bank ? 'bank' : ''} ${i === state.current ? 'here' : ''}`,
      dataset: { i },
    },
      h('div', { class: 'station-emoji', text: stall.emoji }),
      h('div', { class: 'station-name', text: stall.name }),
      h('div', { class: 'station-tokens' }, tokens),
    );
  }

  function listPanel(player, list) {
    return h('div', { class: 'panel shop-list' },
      h('h2', null, `🧾 Daftar Belanja — ${player.avatar} ${player.name}`),
      h('div', { class: 'list-grid' }, ...list.map((it) => h('div', {
        class: `list-item ${it.got ? 'got' : ''}`,
      },
        h('span', { class: 'station-emoji', text: it.emoji }),
        h('div', { class: 'grow' }, h('strong', { text: it.name }), h('small', { class: 'muted', text: rp(it.price) })),
        h('span', { class: 'list-check', text: it.got ? '✅' : '⬜' }),
      ))),
    );
  }

  async function spin() {
    if (state.busy || state.finished) return;
    state.busy = true;
    const i = state.turn;
    const steps = 1 + Math.floor(Math.random() * 4);
    audio.sfx.dice();
    audio.speak(`Putar ${steps}`);
    for (let k = 0; k < steps; k++) {
      state.pos[i] = (state.pos[i] + 1) % RING.length;
      render();
      await sleep(170);
    }
    const stallIdx = state.pos[i];
    await resolveLanding(i, stallIdx);
    state.busy = false;
    if (!state.finished) nextTurn();
    render();
  }

  async function resolveLanding(i, stallIdx) {
    const p = players[i];
    const stall = RING[stallIdx];

    if (stall.bank) {
      state.note = '🏦 Di Bank Mini, jawab tantangan untuk uang tambahan!';
      render();
      const ok = await runChallenge(pickGame(['matematika', 'karakter']), { tier: p.tier, timer: 20 });
      if (ok) {
        state.wallet[i] += BANK_BONUS;
        state.stars[i] += 1;
        state.note = `🏦 Hebat! ${p.name} dapat uang tambahan ${rp(BANK_BONUS)}!`;
        state.noteKind = 'correct';
        audio.sfx.star();
      } else {
        state.note = 'Bank Mini sedang ramai. Coba lagi ya!';
        state.noteKind = 'wrong';
        audio.sfx.wrong();
      }
      return;
    }

    const list = state.lists[i];
    const item = list.find((it) => !it.got && it.stallIndex === stallIdx);
    if (!item) {
      state.note = `Di ${stall.name} belum ada barang di daftarmu. Lanjut berkeliling! 🚶`;
      state.noteKind = '';
      audio.speak(`Di ${stall.name} belum ada barang di daftarmu.`);
      return;
    }

    state.note = `🛒 Di ${stall.name}, jawab tantangan untuk membeli ${item.name}!`;
    render();
    const ok = await runChallenge(pickGame([stall.subject]), { tier: p.tier, timer: 20 });
    if (ok) {
      if (state.wallet[i] >= item.price) {
        state.wallet[i] -= item.price;
        item.got = true;
        state.stars[i] += 1;
        state.note = `🛒 Tepat! ${item.emoji} ${item.name} masuk keranjang ${p.name}!`;
        state.noteKind = 'correct';
        audio.sfx.star();
      } else {
        state.note = 'Uangmu belum cukup. Mampir ke Bank Mini dulu ya! 🏦';
        state.noteKind = 'wrong';
      }
    } else {
      state.note = `Belum tepat, ${item.name} belum dibeli. Coba lagi ya!`;
      state.noteKind = 'wrong';
      audio.sfx.wrong();
    }

    if (list.every((it) => it.got)) win(i);
  }

  function nextTurn() {
    state.turn = (state.turn + 1) % players.length;
  }

  function win(i) {
    state.finished = true;
    state.note = `🏆 Hore! ${players[i].name} selesai berbelanja lebih dulu!`;
    state.noteKind = 'correct';
    audio.sfx.win();
    audio.speak(`${players[i].name} selesai berbelanja lebih dulu! Selamat!`);
    const list = players.map((p, pi) => ({ ...p, pos: state.pos[pi], stars: state.stars[pi] }));
    setTimeout(() => toEnd(app, list, { name: 'pasar', params: {} }), 1300);
  }
}

function makeList(size) {
  const idx = shuffle(STALLS.map((_, i) => i)).slice(0, size);
  return idx.map((stallIndex) => ({
    stallIndex,
    name: STALLS[stallIndex].goods.name,
    emoji: STALLS[stallIndex].goods.emoji,
    price: STALLS[stallIndex].goods.price,
    got: false,
  }));
}
