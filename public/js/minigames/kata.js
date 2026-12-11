// minigames/kata.js — Susun Kata (phonics, syllables, spelling).
import { h, clear, pick, randInt, shuffle } from '../ui.js';
import * as audio from '../audio.js';
import { levelOfTier } from '../engine.js';
import { choice } from './common.js';

export const WORDS = [
  { w: 'BOLA', emoji: '⚽' },
  { w: 'BUKU', emoji: '📚' },
  { w: 'APEL', emoji: '🍎' },
  { w: 'MATA', emoji: '👁️' },
  { w: 'TAS', emoji: '🎒' },
  { w: 'SUSU', emoji: '🥛' },
  { w: 'KUCING', emoji: '🐱' },
  { w: 'SEPEDA', emoji: '🚲' },
  { w: 'BEBEK', emoji: '🦆' },
  { w: 'PAYUNG', emoji: '☂️' },
  { w: 'GAJAH', emoji: '🐘' },
  { w: 'PISANG', emoji: '🍌' },
];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function run(root, { tier, mode }) {
  const level = levelOfTier(tier);
  if (mode === 'ladder' || level >= 1) return scramble(root, level);
  return missingLetter(root);
}

function missingLetter(root) {
  const word = pick(WORDS.filter((w) => w.w.length >= 3 && w.w.length <= 5));
  const idx = randInt(0, word.w.length - 1);
  const target = word.w[idx];
  const shown = word.w.split('').map((ch, i) => (i === idx ? '_' : ch)).join(' ');
  const opts = new Set([target]);
  while (opts.size < 4) opts.add(pick(LETTERS));
  return choice(root, {
    stage: h('div', { class: 'visual-stage' },
      h('div', { style: { fontSize: '4rem' }, text: word.emoji }),
      h('div', { style: { fontSize: '1.6rem', fontWeight: '800', letterSpacing: '.2em' }, text: shown }),
    ),
    prompt: `Huruf apa yang hilang? (${word.w.length} huruf)`,
    speakText: `Kata ini adalah ${word.w}. Huruf apa yang hilang?`,
    options: [...opts].map((l) => ({ label: l, correct: l === target })),
    allowRetry: true,
    correctText: `Benar! ${word.w} 🎉`,
  });
}

function scramble(root, level) {
  return new Promise((resolve) => {
    clear(root);
    const word = pick(WORDS.filter((w) => (level >= 2 ? w.w.length >= 5 : w.w.length >= 4)));
    const answer = word.w.split('');
    let pool = shuffle(answer.map((ch) => ch));
    // add 1–2 distractor letters for 2 SD
    if (level >= 2) pool = shuffle([...pool, pick(LETTERS), pick(LETTERS)]);
    let placed = [];
    let tries = 0;
    let locked = false;

    const slotsEl = h('div', { class: 'answer-slots' });
    const lettersEl = h('div', { class: 'letter-tiles' });
    const feedback = h('div', { class: 'feedback' });

    function renderSlots() {
      clear(slotsEl);
      for (let i = 0; i < answer.length; i++) {
        slotsEl.append(h('div', { class: `answer-slot ${placed[i] ? 'filled' : ''}` }, placed[i] ? placed[i].ch : ''));
      }
    }

    function renderLetters() {
      clear(lettersEl);
      pool.forEach((ch, i) => {
        const used = placed.some((p) => p && p.i === i);
        const btn = h('button', { class: `letter ${used ? 'used' : ''}` });
        btn.textContent = ch.toUpperCase();
        btn.addEventListener('click', () => {
          if (locked || used || placed.length >= answer.length) return;
          audio.speak(soundOf(ch));
          placed.push({ ch, i });
          renderSlots();
          renderLetters();
          if (placed.length === answer.length) check();
        });
        lettersEl.append(btn);
      });
    }

    function check() {
      const guess = placed.map((p) => p.ch);
      const ok = guess.join('') === word.w;
      if (ok) {
        locked = true;
        feedback.textContent = `Benar! ${word.w} ${word.emoji} 🎉`;
        feedback.className = 'feedback correct';
        audio.sfx.celebrate();
        audio.narrate('wordWin', `Hebat! Kata ${word.w} berhasil disusun. ${syllables(word.w)}.`);
        setTimeout(() => resolve(true), 1300);
        return;
      }
      tries += 1;
      audio.sfx.wrong();
      if (tries >= 2) {
        locked = true;
        feedback.textContent = `Jawaban yang benar: ${word.w}`;
        feedback.className = 'feedback wrong';
        setTimeout(() => resolve(false), 1600);
        return;
      }
      feedback.textContent = 'Hampir! Coba susun lagi ya 🙂';
      feedback.className = 'feedback wrong';
      setTimeout(() => { placed = []; renderSlots(); renderLetters(); feedback.textContent = ''; }, 1200);
    }

    // Undo button
    const undo = h('button', {
      class: 'btn ghost', text: '⬅️ Hapus Huruf',
      onclick: () => { if (locked || !placed.length) return; placed.pop(); renderSlots(); renderLetters(); },
    });

    const speakText = `Susun kata. Kata ini adalah ${word.w}.`;
    audio.sfx.question();
    audio.speak(speakText);
    renderSlots();
    renderLetters();
    root.append(h('div', { class: 'mini-game-shell word-game' },
      h('div', { class: 'mini-game-topline' }, h('span', { text: '🔤 Susun Kata' }), h('span', { text: `${answer.length} huruf` })),
      h('div', { class: 'row', style: { justifyContent: 'center', marginBottom: '4px' } },
        h('button', { class: 'btn ghost', text: '🔊 Ulangi Suara', onclick: () => audio.speak(speakText) }),
      ),
      h('div', { class: 'prompt' }, `${word.emoji} Susun kata ini!`),
      slotsEl,
      lettersEl,
      h('div', { class: 'footer-actions' }, undo),
      feedback,
    ));
  });
}

function syllables(word) {
  return word.split('').join('-');
}

export function soundOf(ch) {
  const map = { A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', F: 'ef', G: 'ge', H: 'ha', I: 'i', J: 'je', K: 'ka', L: 'el', M: 'em', N: 'en', O: 'o', P: 'pe', Q: 'ki', R: 'er', S: 'es', T: 'te', U: 'u', V: 've', W: 'we', X: 'eks', Y: 'ye', Z: 'zet' };
  return map[ch.toUpperCase()] || ch;
}
