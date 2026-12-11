// minigames/nusantara.js — Kenali Nusantara (culture and national symbols).
import { h, pick, shuffle } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { art } from '../data/art.js';
import { choice, artFigure } from './common.js';

export const CULTURE = [
  { art: art('rumah-gadang'), name: 'Rumah Gadang', origin: 'Sumatera Barat' },
  { art: art('angklung'), name: 'Angklung', origin: 'Jawa Barat' },
  { art: art('wayang'), name: 'Wayang Kulit', origin: 'Jawa Tengah' },
  { art: art('rendang'), name: 'Rendang', origin: 'Sumatera Barat' },
];

export function run(root, { tier, mode }) {
  const level = levelOfTier(tier);
  if (level === 0) {
    const askFlag = Math.random() < 0.5;
    return choice(root, {
      stage: h('div', { class: 'visual-stage' }, h('div', { class: 'enclosure postcard' }, artFigure(askFlag ? art('flag-id') : art('angklung')), h('div', { class: 'label', text: askFlag ? 'Bendera Indonesia' : 'Alat musik tradisional' }))),
      prompt: askFlag ? 'Apa warna bendera Indonesia?' : 'Gambar ini adalah alat musik apa?',
      speakText: askFlag ? 'Apa warna bendera Indonesia?' : 'Gambar ini adalah alat musik apa?',
      speakId: askFlag ? 'promptNusantaraBendera' : 'promptNusantaraAlat',
      options: askFlag
        ? shuffle([{ label: 'Merah dan putih', correct: true }, { label: 'Biru dan putih', correct: false }, { label: 'Hijau dan kuning', correct: false }])
        : shuffle([{ label: 'Angklung', correct: true }, { label: 'Gitar', correct: false }, { label: 'Drum', correct: false }]),
      allowRetry: true,
      correctText: 'Hebat! Indonesia punya budaya yang indah!',
    });
  }
  const item = pick(CULTURE);
  const origins = shuffle([...new Set(CULTURE.map((x) => x.origin).filter((origin) => origin !== item.origin))]);
  return choice(root, {
    stage: h('div', { class: 'visual-stage' }, h('div', { class: 'enclosure postcard' }, artFigure(item.art), h('div', { class: 'label', text: item.name }))),
    prompt: `${item.name} berasal dari daerah mana?`,
    speakText: `${item.name} berasal dari daerah mana?`,
    options: shuffle([item.origin, ...origins.slice(0, mode === 'ladder' ? 3 : 2)]).map((origin) => ({ label: origin, correct: origin === item.origin })),
    correctText: `Benar! ${item.name} berasal dari ${item.origin}.`,
  });
}
