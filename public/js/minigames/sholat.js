// minigames/sholat.js — Belajar Sholat (identify posture + sequence).
import { h, shuffle, randInt } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { art } from '../data/art.js';
import { choice, orderChallenge, artFigure } from './common.js';

export const POSTURES = [
  { name: 'Takbiratul Ihram', art: art('posture-takbir'), desc: 'Berdiri tegak sambil mengangkat kedua tangan' },
  { name: 'Rukuk', art: art('posture-rukuk'), desc: 'Membungkuk dengan kedua tangan memegang lutut' },
  { name: "I'tidal", art: art('posture-itidal'), desc: 'Berdiri kembali tegak setelah rukuk' },
  { name: 'Sujud', art: art('posture-sujud'), desc: 'Menempelkan dahi dan telapak tangan ke lantai' },
  { name: 'Duduk di Antara Dua Sujud', art: art('posture-duduk'), desc: 'Duduk dengan tenang di antara dua sujud' },
  { name: 'Salam', art: art('posture-salam'), desc: 'Menoleh ke kanan lalu ke kiri' },
];

export function run(root, { tier, mode }) {
  const level = levelOfTier(tier);
  // Ladder mode or 2 SD sometimes uses the sequence challenge (harder).
  if (mode === 'ladder' || (level === 2 && Math.random() < 0.5)) {
    return sequenceChallenge(root, level === 2 ? 5 : 4);
  }
  return identify(root);
}

function identify(root) {
  const correct = POSTURES[randInt(0, POSTURES.length - 1)];
  const others = shuffle(POSTURES.filter((p) => p.name !== correct.name)).slice(0, 2);
  const options = shuffle([correct, ...others]).map((p) => ({
    label: p.name,
    art: p.art,
    correct: p.name === correct.name,
  }));
  return choice(root, {
    stage: h('div', { class: 'visual-stage' },
      h('div', { class: 'enclosure', style: { minWidth: '220px' } },
        artFigure(correct.art),
        h('div', { class: 'label', text: correct.desc }),
      ),
    ),
    prompt: 'Gerakan sholat apa ini?',
    speakText: 'Gerakan sholat apa ini? Perhatikan gambarnya baik-baik.',
    speakId: 'promptSholat',
    options,
    correctText: `Benar! ${correct.name}. 🎉`,
  });
}

function sequenceChallenge(root, count) {
  const start = randInt(0, POSTURES.length - count);
  const items = POSTURES.slice(start, start + count);
  return orderChallenge(root, {
    prompt: 'Urutkan gerakan sholat berikut!',
    speakText: 'Urutkan gerakan sholat dengan benar.',
    speakId: 'promptSholatUrut',
    items,
    maxVisible: count,
    hint: 'Contoh urutan: Takbiratul Ihram, lalu Rukuk, I\'tidal, dan Sujud.',
  });
}
