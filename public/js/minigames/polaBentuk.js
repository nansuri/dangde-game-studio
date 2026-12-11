// minigames/polaBentuk.js — Detektif Pola & Bentuk (shapes and patterns).
import { h, pick, shuffle } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { choice } from './common.js';

export const SHAPES = [
  { name: 'Lingkaran', emoji: '●', object: 'roda sepeda', scene: '🚲' },
  { name: 'Segitiga', emoji: '▲', object: 'atap rumah', scene: '🏠' },
  { name: 'Persegi', emoji: '■', object: 'jendela', scene: '🪟' },
];
const PATTERNS = [
  { items: ['🔴', '🔵', '🔴', '🔵', '❓'], answer: '🔴' },
  { items: ['▲', '●', '■', '▲', '●', '❓'], answer: '■' },
  { items: ['🟡', '🟡', '🟢', '🟡', '🟡', '❓'], answer: '🟢' },
];

export function run(root, { tier, mode }) {
  const level = levelOfTier(tier);
  if (level === 0) {
    const item = pick(SHAPES);
    return choice(root, {
      stage: h('div', { class: 'visual-stage shape-scene' }, h('span', { text: item.scene }), h('span', { class: 'shape-card', text: item.emoji })),
      prompt: `${item.object} berbentuk apa?`,
      speakText: `${item.object} berbentuk apa?`,
      options: shuffle(SHAPES.map((x) => ({ label: x.name, emoji: x.emoji, correct: x === item }))),
      allowRetry: true,
      correctText: `Benar! ${item.object} berbentuk ${item.name.toLowerCase()}.`,
    });
  }
  const pattern = pick(PATTERNS);
  const all = shuffle([...new Set(PATTERNS.flatMap((x) => x.items.filter((v) => v !== '❓')).filter((x) => x !== pattern.answer))]);
  return choice(root, {
    stage: h('div', { class: 'pattern-track' }, ...pattern.items.map((item) => h('span', { class: item === '❓' ? 'pattern-empty' : '', text: item }))),
    prompt: 'Bentuk apa yang melengkapi pola ini?',
    speakText: 'Perhatikan polanya. Bentuk apa yang paling tepat untuk mengisi tanda tanya?',
    speakId: 'promptPolaBentuk',
    options: shuffle([pattern.answer, ...all.slice(0, mode === 'ladder' ? 3 : 2)]).map((x) => ({ label: x, correct: x === pattern.answer })),
    correctText: 'Pola lengkap! Kamu detektif pola yang hebat!',
  });
}
