// minigames/jamWaktu.js — Jam & Waktu Ceria (time and daily routines).
import { h, pick, shuffle } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { choice } from './common.js';

const ROUTINES = [
  { sky: '🌅', time: 'pagi', activity: 'Sarapan', emoji: '🥣' },
  { sky: '☀️', time: 'siang', activity: 'Makan siang', emoji: '🍱' },
  { sky: '🌇', time: 'sore', activity: 'Bermain', emoji: '⚽' },
  { sky: '🌙', time: 'malam', activity: 'Tidur', emoji: '🛏️' },
];
const CLOCKS = [
  { time: '07.00', face: '🕖', words: 'tujuh tepat' },
  { time: '08.30', face: '🕣', words: 'setengah sembilan' },
  { time: '12.00', face: '🕛', words: 'dua belas tepat' },
  { time: '15.30', face: '🕞', words: 'setengah empat' },
];

export function run(root, { tier, mode }) {
  const level = levelOfTier(tier);
  if (level === 0) {
    const item = pick(ROUTINES);
    return choice(root, {
      stage: h('div', { class: 'visual-stage' }, h('div', { class: 'enclosure clock-stage' }, h('div', { class: 'clock-sky', text: item.sky }), h('div', { class: 'label', text: `Waktu ${item.time}` }))),
      prompt: `Saat ${item.time}, kegiatan apa yang cocok?`,
      speakText: `Saat ${item.time}, kegiatan apa yang cocok?`,
      options: shuffle([{ label: item.activity, emoji: item.emoji, correct: true }, ...ROUTINES.filter((x) => x !== item).slice(0, 2).map((x) => ({ label: x.activity, emoji: x.emoji, correct: false }))]),
      allowRetry: true,
      correctText: `Benar! Saat ${item.time} kita bisa ${item.activity.toLowerCase()}.`,
    });
  }
  const item = pick(CLOCKS);
  const choices = mode === 'ladder' || level === 2 ? CLOCKS : CLOCKS.slice(0, 3);
  return choice(root, {
    stage: h('div', { class: 'visual-stage' }, h('div', { class: 'enclosure clock-stage' }, h('div', { class: 'clock-face', text: item.face }), h('div', { class: 'label', text: 'Baca jamnya' }))),
    prompt: `Jarum jam menunjukkan pukul berapa?`,
    speakText: 'Lihat jamnya baik-baik. Jarum jam menunjukkan pukul berapa?',
    speakId: 'promptJamWaktu',
    options: shuffle(choices.map((x) => ({ label: x.time, hint: x.words, correct: x.time === item.time }))),
    correctText: `Tepat! Ini pukul ${item.words}.`,
  });
}
