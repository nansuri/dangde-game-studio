// minigames/kasir.js — Kasir Cilik (Rupiah recognition, totals, change).
import { h, pick, randInt } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { choice } from './common.js';

const DENOMS = [
  { value: 500, cls: 'rp500' },
  { value: 1000, cls: 'rp1000' },
  { value: 2000, cls: 'rp2000' },
  { value: 5000, cls: 'rp5000' },
  { value: 10000, cls: 'rp10000' },
];

const ITEMS = [
  { name: 'Buku Tulis', emoji: '📒', price: 3000 },
  { name: 'Pensil', emoji: '✏️', price: 2000 },
  { name: 'Penghapus', emoji: '🧽', price: 1000 },
  { name: 'Penggaris', emoji: '📏', price: 2000 },
  { name: 'Krayon', emoji: '🖍️', price: 5000 },
  { name: 'Susu', emoji: '🥛', price: 4000 },
  { name: 'Roti', emoji: '🍞', price: 6000 },
];

const rp = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
const moneyOpt = (value, correct) => ({ label: rp(value), correct, class: `money ${DENOMS.find((d) => d.value === value)?.cls || ''}` });

export function run(root, { tier }) {
  const level = levelOfTier(tier);
  if (level === 0) return recognizeMoney(root);
  if (level === 1) return totalPrice(root);
  return changeMoney(root);
}

function recognizeMoney(root) {
  const target = pick([1000, 2000, 5000, 10000]);
  const others = DENOMS.map((d) => d.value).filter((v) => v !== target);
  const options = [target, ...others.slice(0, 3)].map((v) => moneyOpt(v, v === target));
  return choice(root, {
    prompt: `Pilih uang ${rp(target)}!`,
    speakText: `Pilih uang ${rp(target)}!`,
    options: options.sort(() => Math.random() - 0.5),
    allowRetry: true,
    correctText: `Betul, itu uang ${rp(target)}! 🎉`,
  });
}

function totalPrice(root) {
  const [a, b] = pickPairs();
  const total = a.price + b.price;
  const stage = h('div', { class: 'visual-stage' },
    h('span', { class: 'price-tag' }, `${a.emoji} ${a.name}`, h('b', { text: rp(a.price) })),
    h('span', { style: { fontSize: '1.6rem' }, text: '➕' }),
    h('span', { class: 'price-tag' }, `${b.emoji} ${b.name}`, h('b', { text: rp(b.price) })),
  );
  const opts = new Set([total]);
  while (opts.size < 4) opts.add(total + randInt(-2, 3) * 1000);
  return choice(root, {
    stage,
    prompt: 'Berapa total harga yang harus dibayar?',
    speakText: `Berapa total harga ${a.name} dan ${b.name}?`,
    options: [...opts].map((v) => moneyOpt(v, v === total)),
    correctText: `Benar! Totalnya ${rp(total)}. 🎉`,
  });
}

function changeMoney(root) {
  const item = pick(ITEMS.filter((i) => i.price >= 4000));
  const bill = pick([10000, 20000].filter((v) => v > item.price));
  const change = bill - item.price;
  const stage = h('div', { class: 'visual-stage' },
    h('span', { class: 'price-tag' }, `${item.emoji} ${item.name}`, h('b', { text: rp(item.price) })),
    h('span', { style: { fontSize: '1.4rem' }, text: '💵 dibayar ' + rp(bill) }),
  );
  const opts = new Set([change]);
  while (opts.size < 4) opts.add(Math.max(500, change + randInt(-3, 3) * 500));
  return choice(root, {
    stage,
    prompt: `Pembeli membayar ${rp(bill)}. Berapa uang kembaliannya?`,
    speakText: `Pembeli membayar ${rp(bill)} untuk ${item.name} seharga ${rp(item.price)}. Berapa uang kembaliannya?`,
    options: [...opts].map((v) => moneyOpt(v, v === change)),
    correctText: `Tepat! Kembaliannya ${rp(change)}. 🎉`,
  });
}

function pickPairs() {
  const a = pick(ITEMS);
  let b = pick(ITEMS);
  while (b.name === a.name) b = pick(ITEMS);
  return [a, b];
}
