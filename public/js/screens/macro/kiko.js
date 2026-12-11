// screens/macro/kiko.js — Teman Kiko: Hewan Peliharaan Pintar (virtual pet care).
//
// A gentle solo game for 1–3 & 4–6. The child adopts an Indonesian animal and
// meets its four daily needs (Lapar / Mandi / Main / Ngantuk) by finishing themed
// mini-games. Every success earns Koin Bintang to spend in Kiko's shop. There is
// no losing: an unmet need simply waits, and the pet never runs away.
import { h, clear, pick, openModal } from '../../ui.js';
import * as audio from '../../audio.js';
import { runChallenge } from './common.js';
import { soloSetup, loadStore, saveStore } from './solo.js';

export const PETS = [
  { id: 'kiko', emoji: '🦧', short: 'Kiko', kind: 'Orangutan', fact: 'Orangutan pintar dan suka buah manis!' },
  { id: 'bobi', emoji: '🐘', short: 'Bobi', kind: 'Gajah Sumatera', fact: 'Gajah mandi dengan belalainya yang panjang.' },
  { id: 'mimi', emoji: '🦜', short: 'Mimi', kind: 'Cendrawasih', fact: 'Burung cendrawasih suka menari cantik.' },
];

const NEEDS = [
  { id: 'lapar', emoji: '🍎', label: 'Lapar', hint: 'Kiko lapar. Ayo cari makan enak!', games: ['kebun', 'kasir', 'tubuhSehat'] },
  { id: 'mandi', emoji: '🧼', label: 'Mandi', hint: 'Kiko kotor. Ayo mandi busa!', games: ['wudhu', 'pahlawanSampah'] },
  { id: 'main', emoji: '⚽', label: 'Main', hint: 'Kiko bosan. Ayo bermain bersama!', games: ['mewarnai', 'labirin', 'tebakSuara', 'kata'] },
  { id: 'ngantuk', emoji: '🌙', label: 'Ngantuk', hint: 'Kiko mengantuk. Waktunya istirahat tenang.', games: ['doa'] },
];

export const SHOP = [
  { id: 'topi', emoji: '🎩', name: 'Topi Lucu', price: 20 },
  { id: 'kacamata', emoji: '🕶️', name: 'Kacamata Keren', price: 30 },
  { id: 'balon', emoji: '🎈', name: 'Balon Warna', price: 30 },
  { id: 'syal', emoji: '🧣', name: 'Syal Hangat', price: 40 },
  { id: 'bola', emoji: '⚽', name: 'Bola Mainan', price: 40 },
  { id: 'kue', emoji: '🍰', name: 'Kue Manis', price: 50 },
];

export const REWARD = 10;
export const PRAISE = ['Hore, dia senang sekali! 🎉', 'Pintar! Dia makin ceria! ⭐', 'Yeay, kamu hebat! 🎈'];

export function renderKiko(root, _params, app) {
  soloSetup(root, {
    emoji: '🐾',
    title: 'Teman Kiko',
    subtitle: 'Adopsi hewan khas Indonesia, rawat, dan belikan hadiah lucu.',
    tiers: ['1-3', '4-6'],
    startLabel: '🏡 Adopsi & Rawat',
    renderExtra: (st, rerender) => {
      if (!st.extra.pet) st.extra.pet = PETS[0].id;
      return h('div', null,
        h('div', { class: 'section-title', text: '🐒 Pilih Teman' }),
        h('div', { class: 'mode-toggle' }, ...PETS.map((p) => h('button', {
          class: `mode-card ${st.extra.pet === p.id ? 'active' : ''}`,
          onclick: () => { st.extra.pet = p.id; audio.sfx.click(); rerender(); },
        },
          h('div', { class: 'emoji', text: p.emoji }),
          h('strong', { text: p.short }),
          h('small', { text: p.kind }),
        ))),
      );
    },
    narrate: 'Ayo adopsi hewan peliharaan! Rawat dia dengan makan, mandi, bermain, dan istirahat.',
    narrateId: 'introKiko',
    onStart: ({ tier, extra }) => startPet(root, app, tier, extra.pet),
  });
}

function startPet(root, app, tier, petId) {
  const pet = PETS.find((p) => p.id === petId) || PETS[0];
  const saved = loadStore('kiko', { coins: 0, items: [] });
  const state = {
    pet,
    tier,
    coins: Number(saved.coins) || 0,
    items: Array.isArray(saved.items) ? saved.items : [],
    done: { lapar: false, mandi: false, main: false, ngantuk: false },
    busy: false,
    note: `Halo! Aku ${pet.short} si ${pet.kind}. ${pet.fact}`,
  };

  function persist() {
    saveStore('kiko', { pet: pet.id, coins: state.coins, items: state.items });
  }

  clear(root);
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();

  function allDone() {
    return NEEDS.every((n) => state.done[n.id]);
  }

  function render() {
    clear(host);
    const done = NEEDS.filter((n) => state.done[n.id]).length;
    const happy = state.done.main && state.done.lapar && state.done.mandi && state.done.ngantuk;

    host.append(
      h('div', { class: 'macro-topbar' },
        h('div', { class: 'turn-pill' },
          h('span', { class: 'dot', style: { background: '#2f8f7b' } }),
          h('span', { text: `${pet.short} si ${pet.kind}` }),
        ),
        h('div', { class: 'row' },
          h('span', { class: 'coin-pill', text: `⭐ ${state.coins} Koin` }),
          h('button', { class: 'btn small', text: '🛍️ Toko', onclick: openShop }),
        ),
      ),
      h('section', { class: 'pet-scene' },
        h('div', { class: 'pet-accessories' }, ...state.items.map((id) => {
          const it = SHOP.find((s) => s.id === id);
          return it ? h('span', { class: 'pet-accessory', title: it.name, text: it.emoji }) : null;
        })),
        h('div', { class: `pet-avatar ${happy ? 'happy' : ''}`, text: pet.emoji }),
        h('div', { class: 'pet-mood', text: happy ? `${pet.short} sangat bahagia! 🥰` : `Butuh ${4 - done} hal lagi hari ini.` }),
      ),
      h('div', { class: 'pet-needs' }, ...NEEDS.map(needEl)),
      h('div', { class: 'macro-actions' },
        allDone()
          ? h('button', { class: 'btn ghost big', text: '🌅 Hari Baru', onclick: newDay })
          : null,
        h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
      ),
      h('div', { class: 'feedback center', text: state.note }),
    );
  }

  function needEl(need) {
    const done = state.done[need.id];
    return h('button', {
      class: `pet-need ${done ? 'done' : ''}`,
      disabled: done || state.busy,
      onclick: () => meetNeed(need),
    },
      h('div', { class: 'need-emoji', text: need.emoji }),
      h('div', { class: 'need-label', text: need.label }),
      h('div', { class: 'need-state', text: done ? '✅ sudah' : '✨ sentuh aku' }),
    );
  }

  async function meetNeed(need) {
    if (state.busy || state.done[need.id]) return;
    state.busy = true;
    state.note = need.hint;
    render();

    const ok = await runChallenge(pick(need.games), { tier: state.tier, mode: 'normal', title: need.label });
    state.busy = false;

    if (ok) {
      state.done[need.id] = true;
      state.coins += REWARD;
      persist();
      const praise = pick(PRAISE);
      state.note = `${praise} ${pet.short} dapat +${REWARD} Koin Bintang!`;
      audio.sfx.celebrate();
      audio.speak(`Hore! ${pet.short} senang. Kamu dapat ${REWARD} koin bintang!`);
    } else {
      state.note = `Tidak apa-apa, ${pet.short} tetap sayang kamu. Coba lagi ya! 🙂`;
      audio.speak('Tidak apa-apa, coba sekali lagi ya!');
    }
    render();
  }

  function newDay() {
    state.done = { lapar: false, mandi: false, main: false, ngantuk: false };
    state.note = 'Hari baru! Ayo rawat Kiko lagi ya. 🌅';
    audio.sfx.click();
    render();
  }

  function openShop() {
    audio.sfx.click();
    openModal((modal) => shopBody(modal), { dismissible: true });
  }

  function shopBody(modal) {
    const list = h('div', { class: 'list-grid' });
    for (const it of SHOP) {
      const owned = state.items.includes(it.id);
      const canBuy = !owned && state.coins >= it.price;
      list.append(h('div', { class: `list-item ${owned ? 'got' : ''}` },
        h('span', { class: 'station-emoji', text: it.emoji }),
        h('div', { style: { flex: '1' } },
          h('strong', { text: it.name }),
          h('small', { class: 'muted', text: owned ? 'Sudah dimiliki' : `Harga ${it.price} koin` }),
        ),
        owned
          ? h('span', { class: 'list-check', text: '✅' })
          : h('button', {
            class: `btn small ${canBuy ? 'primary' : 'ghost'}`, text: canBuy ? 'Beli' : 'Kurang',
            disabled: !canBuy, onclick: () => buy(it, modal),
          }),
      ));
    }
    return h('div', null,
      h('div', { class: 'modal-head' },
        h('div', { class: 'modal-title' },
          h('span', { style: { fontSize: '1.6rem' }, text: '🛍️' }),
          h('span', { text: 'Toko Kiko' }),
        ),
        h('div', { class: 'row' },
          h('span', { class: 'badge', text: `⭐ ${state.coins} Koin` }),
          h('button', { class: 'btn icon ghost', text: '✕', title: 'Tutup toko', onclick: () => modal.close() }),
        ),
      ),
      h('p', { class: 'muted', text: 'Belanjakan Koin Bintang untuk hadiah Kiko.' }),
      list,
    );
  }

  function buy(it, modal) {
    if (state.items.includes(it.id) || state.coins < it.price) return;
    state.coins -= it.price;
    state.items.push(it.id);
    persist();
    audio.sfx.star();
    audio.speak(`${it.name} untuk ${pet.short}!`);
    modal.replace((m) => shopBody(m));
    render();
  }
}
