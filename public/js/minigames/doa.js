// minigames/doa.js — Petualangan Doa (context match + phrase completion).
import { h, pick, shuffle } from '../ui.js';
import * as audio from '../audio.js';
import { levelOfTier } from '../engine.js';
import { DOA } from '../data/doa.js';
import { choice } from './common.js';

export const PHRASES = [
  { start: 'Bismika Allahumma ahya...', complete: '...wa bismika amuut', meaning: '"Dengan nama-Mu aku hidup dan dengan nama-Mu aku mati."' },
  { start: 'Allahumma baarik lanaa...', complete: '...fiimaa rozaqtanaa', meaning: '"Ya Allah berkahilah rezeki yang Engkau berikan kepada kami."' },
  { start: 'Rabbi zidnii...', complete: '...‘ilmaa', meaning: '"Tuhanku, tambahkanlah ilmu kepadaku."' },
];

export function run(root, { tier }) {
  const level = levelOfTier(tier);
  if (level === 0 || Math.random() < 0.6) return contextMatch(root);
  return phraseComplete(root);
}

function contextMatch(root) {
  const correct = pick(DOA);
  const others = shuffle(DOA.filter((d) => d.title !== correct.title)).slice(0, 2);
  const options = shuffle([correct, ...others]).map((d) => ({
    label: d.title.replace('Doa ', ''),
    emoji: '🤲',
    correct: d.title === correct.title,
    speak: d.title,
  }));
  return choice(root, {
    stage: h('div', { class: 'visual-stage' },
      h('div', { class: 'phrase-card', style: { cursor: 'default', maxWidth: '340px' } },
        h('div', { class: 'arabic', text: correct.arabic }),
        h('div', { class: 'latin', text: correct.latin }),
        h('button', {
          class: 'btn ghost', text: '🔊 Dengarkan Doa', style: { marginTop: '10px' },
          // Plays the recorded Arabic recitation; falls back to the latin reading.
          onclick: () => audio.narrate(correct.id, correct.latin),
        }),
      ),
    ),
    prompt: `Doa apa yang kita baca ${correct.situation}?`,
    speakText: `Doa apa yang kita baca ${correct.situation}?`,
    options,
    correctText: `Benar! ${correct.title}. 🎉`,
  });
}

function phraseComplete(root) {
  const correct = pick(PHRASES);
  const others = shuffle(PHRASES.filter((p) => p.complete !== correct.complete)).slice(0, 2);
  const options = shuffle([correct, ...others]).map((p) => ({
    label: p.complete,
    correct: p.complete === correct.complete,
    speak: p.meaning,
  }));
  return choice(root, {
    prompt: `Lengkapi doa ini:\n"${correct.start}"`,
    speakText: `Lengkapi doa ini. ${correct.start}`,
    options,
    correctText: 'Tepat! Doa lengkap. 🎉',
  });
}
