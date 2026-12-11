// minigames/tubuhSehat.js — Tubuhku Sehat (senses and healthy food).
import { h, pick, shuffle } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { art } from '../data/art.js';
import { choice, artFigure } from './common.js';

export const SENSES = [
  { thing: 'bunga harum', emoji: '🌸', answer: 'Hidung', body: '👃' },
  { thing: 'bunyi drum', art: art('drum'), answer: 'Telinga', body: '👂' },
  { thing: 'madu manis', emoji: '🍯', answer: 'Lidah', body: '👅' },
  { thing: 'pelangi indah', emoji: '🌤️', answer: 'Mata', body: '👀' },
];
const FOODS = [
  { name: 'Nasi dan ikan', emoji: '🍚🐟', healthy: true }, { name: 'Sayur bayam', emoji: '🥬', healthy: true }, { name: 'Pisang', emoji: '🍌', healthy: true }, { name: 'Permen berlebihan', emoji: '🍬', healthy: false }, { name: 'Minuman bersoda', emoji: '🥤', healthy: false },
];

export function run(root, { tier, mode }) {
  const level = levelOfTier(tier);
  if (level < 2) {
    const item = pick(SENSES);
    return choice(root, {
      stage: h('div', { class: 'visual-stage' }, h('div', { class: 'enclosure' }, item.art ? artFigure(item.art) : h('div', { style: { fontSize: '4rem' }, text: item.emoji }), h('div', { class: 'label', text: item.thing }))),
      prompt: `Untuk mengenali ${item.thing}, kita memakai apa?`,
      speakText: `Untuk mengenali ${item.thing}, kita memakai apa?`,
      options: shuffle(SENSES.map((x) => ({ label: x.answer, emoji: x.body, correct: x === item }))),
      allowRetry: true,
      correctText: `Benar! Kita memakai ${item.answer.toLowerCase()}.`,
    });
  }
  const item = pick(FOODS.filter((x) => x.healthy));
  const options = shuffle([item, ...FOODS.filter((x) => !x.healthy).slice(0, mode === 'ladder' ? 2 : 2)]);
  return choice(root, {
    stage: h('div', { class: 'visual-stage' }, h('div', { class: 'enclosure lunchbox' }, h('div', { style: { fontSize: '4rem' }, text: '🍱' }), h('div', { class: 'label', text: 'Bekal sehat' }))),
    prompt: 'Pilih makanan yang baik untuk bekal sehat!',
    speakText: 'Pilih makanan yang baik untuk bekal sehat!',
    speakId: 'promptTubuhSehatMakanan',
    options: options.map((x) => ({ label: x.name, emoji: x.emoji, correct: x === item })),
    correctText: 'Pilihan sehat! Tubuhmu senang.',
  });
}
