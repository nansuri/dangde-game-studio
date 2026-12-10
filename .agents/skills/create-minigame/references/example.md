# Example — "Lawan Kata Pintar" (end to end)

This shows the exact output of the two-phase workflow.

---

## Phase 1 output → `docs/minigame-lawan-kata.md` (filled by the user)

```md
# 🎮 Spesifikasi Mini-Game Baru

## 1. Identitas
- id: lawan-kata
- Nama tampilan: Lawan Kata Pintar
- Emoji: 🔄
- Mata pelajaran: bahasa

## 2. Tujuan belajar
- Anak akan belajar: mengenal pasangan kata berlawanan (antonim).

## 3. Cara bermain
- Pertanyaan: "Lawan kata dari BESAR adalah?"
- Cara menjawab: pilih kartu kata
- Benar jika: memilih kata lawan yang tepat

## 4. Beda tingkat
- TK: 2 pilihan, pakai gambar/emoji (besar 🐘 vs kecil 🐜)
- 1 SD: 3 pilihan kata
- 2 SD: 4 pilihan kata, kata lebih sulit

## 5. Suara
- Dibacakan: "Lawan kata dari besar adalah ..."
- Benar: "Tepat! Besar lawannya kecil."
- Salah: "Belum tepat, lawannya kecil ya."

## 6. Contoh isi
1. BESAR → KECIL
2. PANAS → DINGIN
3. ATAS → BAWAH

## 7. Menang / kalah
- Menang jika: menjawab benar
- Kesempatan: TK 2 kali, SD 1 kali
```

---

## Phase 2 output — the implementation

### 1. `public/js/data/minigames.js` (add one line to `MINIGAMES`)

```js
{ id: 'lawanKata', title: 'Lawan Kata Pintar', emoji: '🔄', subject: 'bahasa', color: '#4cc9f0' },
```

### 2. `public/js/minigames/lawanKata.js` (new file)

```js
// minigames/lawanKata.js — Lawan Kata Pintar (antonim).
import { h, pick, shuffle } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { choice } from './common.js';

// Each pair: [word, opposite, emoji]
const PAIRS = [
  ['BESAR', 'KECIL', '🐘'],
  ['PANAS', 'DINGIN', '🔥'],
  ['ATAS', 'BAWAH', '⬆️'],
  ['TINGGI', 'PENDEK', '🌲'],
  ['CEPAT', 'LAMBAT', '🐇'],
  ['TERANG', 'GELAP', '💡'],
  ['BERSIH', 'KOTOR', '🧼'],
  ['JAUH', 'DEKAT', '📏'],
];

export function run(root, { tier }) {
  const level = levelOfTier(tier);           // 0 = TK, 1 = 1 SD, 2 = 2 SD
  const [word, opposite, emoji] = pick(PAIRS);
  const others = shuffle(PAIRS.filter((p) => p[1] !== opposite)).slice(0, level === 0 ? 1 : level === 1 ? 2 : 3);

  const options = shuffle([
    { label: opposite, correct: true },
    ...others.map((p) => ({ label: p[1], correct: false })),
  ]);

  return choice(root, {
    stage: h('div', { class: 'visual-stage' },
      h('div', { class: 'enclosure', style: { minWidth: '200px' } },
        h('div', { style: { fontSize: '2.4rem' }, text: emoji }),
        h('div', { class: 'label', text: word }),
      ),
    ),
    prompt: `Lawan kata dari "${word}" adalah?`,
    speakText: `Lawan kata dari ${word} adalah apa?`,
    options,
    allowRetry: level === 0,                  // TK boleh 2 kali
    correctText: `Tepat! ${word} lawannya ${opposite}. 🎉`,
    wrongText: `Belum tepat, lawannya ${opposite} ya.`,
  });
}
```

### 3. `public/js/minigames/index.js` (register)

```js
import { run as lawanKata } from './lawanKata.js';
// ...
export const RUNNERS = { kebun, kasir, doa, wudhu, sholat, anakBaik, labirin, kata, mewarnai, lawanKata };
```

### 4. Verify

```bash
for f in $(find public/js server.js -name '*.js'); do node --check "$f" || exit 1; done
npm install --no-save jsdom && node scripts/smoke.mjs
```

Done. The game now shows up in the sandbox toggle list and can appear on any **Kotak Tantangan**.

---

## Notes on the implementation

- It reuses `choice()` so it inherits narration, retry logic, feedback, and the iPad-friendly `.option` styling.
- Tier scaling is done by the number of distractors (2 / 3 / 4 choices).
- Content lives in a simple `PAIRS` array at the top — easy to extend.
- No new dependencies, no build step.
