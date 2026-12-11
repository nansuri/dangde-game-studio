// screens/macro/pasangRasa.js — Pasang Rasa!
//
// A taste-matching game for the whole family. Every food card belongs to one
// dominant taste (Manis, Asam, Asin, Pahit, Pedas, Gurih). Players take turns
// drawing a food card and tapping the taste they think fits best. A correct
// match scores 1 point; a miss reveals the right answer (never a harsh buzzer).
// Faithful to the printable "Pasang Rasa!" card game.
import { h, clear, shuffle } from '../../ui.js';
import * as audio from '../../audio.js';
import { playerSetup, toEnd } from './common.js';

/** The six tastes, with the pastel colours of the printed cards. */
export const TASTES = [
  { id: 'manis', name: 'Manis', emoji: '🍯', desc: 'Terasa seperti gula.', bg: '#f9d2dd', ink: '#a03058' },
  { id: 'asam', name: 'Asam', emoji: '🍋', desc: 'Terasa kecut.', bg: '#f7e6a6', ink: '#8a6a12' },
  { id: 'asin', name: 'Asin', emoji: '🧂', desc: 'Terasa seperti garam.', bg: '#cfe0f5', ink: '#2b5f92' },
  { id: 'pahit', name: 'Pahit', emoji: '☕', desc: 'Mirip kopi tanpa gula.', bg: '#ddd2f2', ink: '#5b3f93' },
  { id: 'pedas', name: 'Pedas', emoji: '🌶️', desc: 'Memberi sensasi panas.', bg: '#f9d0bd', ink: '#b1501f' },
  { id: 'gurih', name: 'Gurih', emoji: '🍗', desc: 'Mirip rasa kaldu.', bg: '#d7e6c2', ink: '#3f6b2b' },
];

/** The 24 food cards and their dominant taste (the answer key). */
export const FOODS = [
  { no: '001', name: 'Madu', emoji: '🍯', taste: 'manis' },
  { no: '002', name: 'Telur asin', emoji: '🥚', taste: 'asin' },
  { no: '003', name: 'Lemon', emoji: '🍋', taste: 'asam' },
  { no: '004', name: 'Cabai rawit', emoji: '🌶️', taste: 'pedas' },
  { no: '005', name: 'Ayam panggang', emoji: '🍗', taste: 'gurih' },
  { no: '006', name: 'Pare mentah', emoji: '🥒', taste: 'pahit' },
  { no: '007', name: 'Ikan asin', emoji: '🐟', taste: 'asin' },
  { no: '008', name: 'Es krim vanila', emoji: '🍦', taste: 'manis' },
  { no: '009', name: 'Ayam geprek', emoji: '🍛', taste: 'pedas' },
  { no: '010', name: 'Kopi hitam tanpa gula', emoji: '☕', taste: 'pahit' },
  { no: '011', name: 'Jeruk nipis', emoji: '🍋‍🟩', taste: 'asam' },
  { no: '012', name: 'Bakso sapi', emoji: '🍲', taste: 'gurih' },
  { no: '013', name: 'Belimbing wuluh', emoji: '🥝', taste: 'asam' },
  { no: '014', name: 'Martabak manis', emoji: '🥞', taste: 'manis' },
  { no: '015', name: 'Kaldu ayam', emoji: '🥣', taste: 'gurih' },
  { no: '016', name: 'Cokelat 100% kakao', emoji: '🍫', taste: 'pahit' },
  { no: '017', name: 'Pretzel asin', emoji: '🥨', taste: 'asin' },
  { no: '018', name: 'Sambal bawang', emoji: '🧄', taste: 'pedas' },
  { no: '019', name: 'Mi pedas', emoji: '🍜', taste: 'pedas' },
  { no: '020', name: 'Permen kapas', emoji: '🍬', taste: 'manis' },
  { no: '021', name: 'Daun pepaya rebus', emoji: '🥬', taste: 'pahit' },
  { no: '022', name: 'Jamur shiitake panggang', emoji: '🍄', taste: 'gurih' },
  { no: '023', name: 'Popcorn asin', emoji: '🍿', taste: 'asin' },
  { no: '024', name: 'Mangga muda', emoji: '🥭', taste: 'asam' },
];

export function renderPasangRasa(root, _params, app) {
  playerSetup(root, {
    emoji: '😋',
    title: 'Pasang Rasa!',
    subtitle: 'Cocokkan setiap makanan dengan rasa yang paling menonjol.',
    min: 2, max: 6, tier: '1 SD',
    modes: [
      { id: '12', emoji: '⚡', title: 'Ronde Singkat', sub: '12 kartu makanan' },
      { id: '24', emoji: '🎯', title: 'Lengkap', sub: '24 kartu makanan' },
    ],
    narrate: 'Pasang Rasa! Ambil satu kartu makanan, lalu tebak rasanya. Manis, asam, asin, pahit, pedas, atau gurih?',
    narrateId: 'introPasangRasa',
    onStart: ({ players, mode }) => startGame(root, app, players, Number(mode) || 12),
  });
}

function startGame(root, app, players, cardCount) {
  const deck = shuffle(FOODS).slice(0, Math.min(cardCount, FOODS.length));
  const state = {
    deck,
    index: 0,
    scores: players.map(() => 0),
    turn: 0,
    picked: null,
    revealed: false,
    finished: false,
    note: 'Pilih satu rasa untuk kartu makanan ini.',
    noteKind: '',
  };

  clear(root);
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();
  narrateFood();

  function currentFood() { return state.deck[state.index]; }

  function render() {
    clear(host);
    const cur = players[state.turn];
    const food = currentFood();

    host.append(
      h('div', { class: 'macro-topbar' },
        h('div', { class: 'turn-pill' },
          h('span', { class: 'dot', style: { background: cur.color } }),
          h('span', { text: state.finished ? '🏁 Semua kartu habis!' : `Giliran: ${cur.name} ${cur.avatar}` }),
        ),
        h('div', { class: 'macro-scores' }, ...players.map((p, i) => h('div', {
          class: `score-pill ${!state.finished && i === state.turn ? 'active' : ''}`,
          style: { borderColor: !state.finished && i === state.turn ? p.color : 'transparent' },
        },
          h('span', { text: p.avatar }),
          h('span', { text: p.name }),
          h('span', { class: 'stars', text: `⭐${state.scores[i]}` }),
        ))),
      ),
      h('div', { class: 'taste-progress-row' },
        h('span', { class: 'badge', text: food ? `🍽️ Kartu ${state.index + 1} / ${state.deck.length}` : `🍽️ ${state.deck.length} kartu selesai` }),
      ),
      foodStage(food),
      tastePanel(food),
      h('div', { class: 'macro-actions' },
        state.finished
          ? [
            h('button', { class: 'btn primary big', text: '🔁 Main Lagi', onclick: () => app.go('pasang-rasa', {}) }),
            h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
          ]
          : state.revealed
            ? h('button', { class: 'btn primary big', text: 'Lanjut ➡️', onclick: () => nextTurn() })
            : null,
      ),
      h('div', { class: `feedback center ${state.noteKind}`, text: state.note }),
    );
  }

  function foodStage(food) {
    return h('div', { class: 'food-stage' },
      food
        ? h('div', { class: 'food-card' },
          h('span', { class: 'food-no', text: `KARTU MAKANAN ${food.no}` }),
          h('span', { class: 'food-emoji', text: food.emoji }),
          h('strong', { class: 'food-name', text: food.name }),
        )
        : h('div', { class: 'food-card empty' },
          h('span', { class: 'food-emoji', text: '🎉' }),
          h('strong', { class: 'food-name', text: 'Semua kartu sudah dipasangkan!' }),
        ),
      h('p', { class: 'food-hint muted', text: food ? 'Menurutmu, makanan ini rasanya apa?' : 'Yeay, kamu hebat!' }),
    );
  }

  function tastePanel(food) {
    return h('div', { class: 'taste-grid' }, ...TASTES.map((t) => {
      const isPicked = state.picked === t.id;
      const isAnswer = !!food && food.taste === t.id;
      const cls = ['taste-card'];
      if (state.revealed && isAnswer) cls.push('answer');
      if (state.revealed && isPicked && isAnswer) cls.push('correct');
      if (state.revealed && isPicked && !isAnswer) cls.push('missed');
      return h('button', {
        class: cls.join(' '),
        style: { background: t.bg, color: t.ink },
        disabled: state.revealed || state.finished || !food,
        onclick: () => choose(t),
      },
        h('span', { class: 'taste-emoji', text: t.emoji }),
        h('strong', { class: 'taste-name', text: t.name }),
        h('small', { class: 'taste-desc', text: t.desc }),
      );
    }));
  }

  function choose(t) {
    const food = currentFood();
    if (!food || state.revealed || state.finished) return;
    state.picked = t.id;
    state.revealed = true;
    const p = players[state.turn];

    if (food.taste === t.id) {
      state.scores[state.turn] += 1;
      state.note = `✅ Tepat! ${food.name} rasanya ${t.name}. ${p.name} dapat 1 poin!`;
      state.noteKind = 'correct';
      audio.sfx.star();
      audio.speak(`Tepat! ${food.name} rasanya ${t.name}.`);
    } else {
      const right = TASTES.find((x) => x.id === food.taste);
      state.note = `Hampir! ${food.name} rasanya paling menonjol ${right.name}. Coba kartu berikutnya ya 🙂`;
      state.noteKind = 'wrong';
      audio.sfx.wrong();
      audio.speak(`Hampir! ${food.name} rasanya ${right.name}.`);
    }
    render();
  }

  function nextTurn() {
    state.picked = null;
    state.revealed = false;
    state.turn = (state.turn + 1) % players.length;
    state.index += 1;
    if (state.index >= state.deck.length) { finish(); return; }
    state.note = `Rasa apa untuk kartu ini, ${players[state.turn].name}?`;
    state.noteKind = '';
    render();
    narrateFood();
  }

  function finish() {
    state.finished = true;
    state.note = '🏆 Semua kartu makanan sudah dipasangkan!';
    state.noteKind = 'correct';
    audio.sfx.win();

    const ranked = players.map((p, i) => ({ ...p, pos: 0, stars: state.scores[i] }));
    const best = Math.max(...ranked.map((r) => r.stars));
    const winners = ranked.filter((r) => r.stars === best);
    audio.speak(winners.length === players.length
      ? 'Semua pemain hebat! Kalian seri!'
      : winners.length > 1
        ? `Seri! ${winners.map((w) => w.name).join(' dan ')} paling banyak benar!`
        : `${winners[0].name} paling banyak benar! Selamat!`);

    render();
    setTimeout(() => toEnd(app, ranked, { name: 'pasang-rasa', params: {} }), 1300);
  }

  function narrateFood() {
    const food = currentFood();
    if (!food) return;
    audio.speak(`Kartu makanan: ${food.name}. Rasanya apa?`);
  }
}
