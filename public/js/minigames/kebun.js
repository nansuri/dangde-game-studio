// minigames/kebun.js — Kebun Binatang Pintar (counting, comparing, word problems).
import { h, pick, randInt } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { choice } from './common.js';

export const ANIMALS = [
  { emoji: '🐘', name: 'gajah' },
  { emoji: '🦧', name: 'orangutan' },
  { emoji: '🦎', name: 'komodo' },
  { emoji: '🦜', name: 'burung cendrawasih' },
  { emoji: '🐒', name: 'monyet' },
  { emoji: '🐯', name: 'harimau' },
  { emoji: '🐰', name: 'kelinci' },
  { emoji: '🐔', name: 'ayam' },
  { emoji: '🐟', name: 'ikan' },
];

function enclosure(animal, count, label) {
  return h('div', { class: 'enclosure' },
    h('div', { class: 'animals', text: animal.emoji.repeat(count) }),
    h('div', { class: 'label', text: label }),
  );
}

export function run(root, { tier }) {
  const level = levelOfTier(tier);
  if (level === 0) return countQuestion(root);
  if (level === 1) return compareQuestion(root);
  return wordProblem(root);
}

function countQuestion(root) {
  const animal = pick(ANIMALS);
  const count = randInt(1, 10);
  const stage = h('div', { class: 'visual-stage' }, enclosure(animal, count, `Kandang ${animal.name}`));
  const distractors = new Set([count]);
  while (distractors.size < 4) distractors.add(randInt(1, 10));
  const options = [...distractors].map((n) => ({ label: String(n), correct: n === count }));
  return choice(root, {
    stage,
    prompt: `Ada berapa ${animal.name} di kandang ini?`,
    speakText: `Ada berapa ${animal.name} di kandang ini?`,
    options: options.sort(() => Math.random() - 0.5),
    allowRetry: true,
    correctText: `Benar! Ada ${count} ${animal.name}. 🎉`,
  });
}

function compareQuestion(root) {
  const a = pick(ANIMALS);
  let b = pick(ANIMALS);
  while (b.name === a.name) b = pick(ANIMALS);
  let ca = randInt(1, 10);
  let cb = randInt(1, 10);
  if (ca === cb) cb = cb === 10 ? cb - 1 : cb + 1;

  const stage = h('div', { class: 'visual-stage' },
    enclosure(a, ca, `Kandang A`),
    enclosure(b, cb, `Kandang B`),
  );

  if (Math.random() < 0.5) {
    const correct = ca > cb ? 'Kandang A' : 'Kandang B';
    return choice(root, {
      stage,
      prompt: 'Kandang mana yang lebih banyak?',
      speakText: 'Kandang mana yang lebih banyak hewannya?',
      speakId: 'promptKebunBanding',
      options: [
        { label: 'Kandang A', correct: correct === 'Kandang A' },
        { label: 'Kandang B', correct: correct === 'Kandang B' },
      ],
      correctText: `Benar! ${correct} lebih banyak. 🎉`,
    });
  }

  const correct = ca > cb ? '>' : '<';
  return choice(root, {
    stage,
    prompt: `${ca} __ ${cb}. Tanda apa yang tepat?`,
    speakText: `${ca} dibandingkan ${cb}. Tanda apa yang tepat?`,
    options: [
      { label: 'lebih banyak (>)', correct: correct === '>' },
      { label: 'lebih sedikit (<)', correct: correct === '<' },
      { label: 'sama dengan (=)', correct: false },
    ],
    correctText: 'Tepat sekali! 🎉',
  });
}

function wordProblem(root) {
  const animal = pick(ANIMALS);
  if (Math.random() < 0.5) {
    const total = randInt(5, 10);
    const leave = randInt(1, total - 2);
    const answer = total - leave;
    const stage = h('div', { class: 'visual-stage' }, enclosure(animal, total, `${total} ${animal.name}`));
    const opts = new Set([answer]);
    while (opts.size < 4) opts.add(randInt(1, total));
    return choice(root, {
      stage,
      prompt: `Ada ${total} ${animal.name}, ${leave} pergi memanjat pohon. Berapa sisa ${animal.name}?`,
      options: [...opts].map((n) => ({ label: String(n), correct: n === answer })),
      correctText: `Benar! Sisa ${answer} ${animal.name}. 🎉`,
      speakText: `Ada ${total} ${animal.name}, ${leave} pergi memanjat pohon. Berapa sisa ${animal.name}?`,
    });
  }
  const a = randInt(2, 6);
  const b = randInt(1, 5);
  const answer = a + b;
  const stage = h('div', { class: 'visual-stage' },
    enclosure(animal, a, `Datang ${a}`),
    h('div', { style: { fontSize: '2rem' }, text: '➕' }),
    enclosure(animal, b, `Datang ${b}`),
  );
  const opts = new Set([answer]);
  while (opts.size < 4) opts.add(randInt(a, a + b + 3));
  return choice(root, {
    stage,
    prompt: `Mula-mula ada ${a} ${animal.name}, lalu datang ${b} lagi. Berapa jumlah semuanya?`,
    speakText: `Mula-mula ada ${a} ${animal.name}, lalu datang ${b} lagi. Berapa jumlah semuanya?`,
    options: [...opts].map((n) => ({ label: String(n), correct: n === answer })),
    correctText: `Hebat! Jumlahnya ${answer}. 🎉`,
  });
}
