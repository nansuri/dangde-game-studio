// minigames/tebakSuara.js — Tebak Suara & Alat Musik (audio-first quiz).
import { h, pick, shuffle } from '../ui.js';
import * as audio from '../audio.js';
import { levelOfTier } from '../engine.js';
import { art } from '../data/art.js';
import { choice } from './common.js';

export const SOUNDS = [
  { name: 'Kucing', art: art('kucing'), asset: 'cat', sound: 'Miaw, miaw!' },
  { name: 'Kereta api', art: art('kereta-api'), asset: 'train', sound: 'Tuut, tuut! Cak cak cak!' },
  { name: 'Katak', art: art('katak'), asset: 'frog', sound: 'Krok, krok, krok!' },
  { name: 'Hujan', art: art('hujan'), asset: 'rain', sound: 'Syuusss... tik tik tik.' },
  { name: 'Angklung', art: art('angklung'), asset: 'angklung', sound: 'Ting, tung, ting! Ini suara angklung.' },
  { name: 'Gitar', art: art('gitar'), asset: 'guitar', sound: 'Jreng, jreng! Ini suara gitar.' },
];

export function run(root, { tier, mode }) {
  const level = levelOfTier(tier);
  const pool = level === 0 ? SOUNDS.slice(0, 4) : SOUNDS;
  const item = pick(pool);
  const count = mode === 'ladder' ? 4 : level === 0 ? 3 : 3;
  const options = shuffle([item, ...shuffle(pool.filter((x) => x !== item)).slice(0, count - 1)]);
  const listen = () => {
    audio.sfx.listen();
    audio.sound(item.asset, () => audio.speak(item.sound, { rate: 0.8, pitch: item.name === 'Katak' ? 0.85 : 1.1 }));
  };
  const stage = h('div', { class: 'visual-stage sound-stage' },
    h('button', { class: 'listen-button', title: 'Dengarkan suara lagi', onclick: listen },
      h('span', { text: '🔊' }), h('strong', { text: 'Dengarkan Suara' }), h('small', { text: 'Tekan untuk mengulang' }),
    ),
  );
  setTimeout(listen, 250);
  return choice(root, {
    stage,
    prompt: 'Suara apakah itu?',
    speakText: 'Dengarkan suara ini, lalu pilih gambar yang tepat.',
    speakId: 'promptTebakSuara',
    options: options.map((x) => ({ label: x.name, art: x.art, correct: x === item })),
    allowRetry: level === 0,
    correctText: `Benar! Itu suara ${item.name.toLowerCase()}!`,
  });
}
