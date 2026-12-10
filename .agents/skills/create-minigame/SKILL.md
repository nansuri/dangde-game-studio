---
name: Create Mini-Game
description: Add a new interactive learning mini-game (an answer-tile game) to Dangde Games Studio. Use when the user wants to create, add, or design a new mini-game, level, or question type for the board, or mentions a "docs/minigame-*.md" spec. Runs a two-phase workflow: first scaffold an easy fill-in spec into docs/, then implement it into the codebase.
---

# Create Mini-Game

Adds a mini-game to `public/js/minigames/` and registers it so it can appear on
**Kotak Tantangan** (answer tiles) and in the sandbox toggle list.

Key facts:
- Mini-games are **self-contained modules**: `run(root, { tier, mode }) -> Promise<boolean>`.
- **No build step, no new dependencies.** Vanilla ES Modules.
- End-user content is **Bahasa Indonesia**; interactions are **tap-based** (iPad-first).
- The board modal is opened by `screens/board.js`; the mini-game just renders into `root`.

## Phase detection

Decide which phase the user wants:

- **Phase 1 (scaffold)** — they want to *start* a new mini-game and there is no filled spec yet.
- **Phase 2 (implement)** — a filled spec exists (they point to `docs/minigame-*.md`, or say "implement …").
- If unclear, ask: *"Do you want me to write the template for you to fill, or implement an existing spec?"*

---

## Phase 1 — Scaffold the fill-in template

1. Read `.agents/skills/create-minigame/references/template.md`.
2. Derive a short kebab-case slug from the user's idea (e.g. `warna-bentuk`, `hitung-buah`).
3. Write the template to **`docs/minigame-<slug>.md`**, replacing the `TENTUKAN`/idea lines with
   anything the user already told you. Leave the rest as clear prompts to fill.
4. Reply concisely: the exact file path, a one-line "fill these fields", and:
   > After you fill it, invoke `@create-minigame` again (or say "implement docs/minigame-<slug>.md").
5. **Stop. Do not implement yet.**

Keep the template tiny. The user should never need to write code.

---

## Phase 2 — Implement

Read these first:
- `.agents/skills/create-minigame/references/example.md` (a complete worked example)
- `.agents/HANDOVER.md` §5 (the mini-game contract)

Then:

1. **Read the filled spec** from `docs/`. If a field is blank, choose a sensible, simple default and
   state the assumption in your final report.
2. **Pick the `id`** (kebab-case, unique). Default to the spec's id or the slug.
3. **Register** in `public/js/data/minigames.js` — add to `MINIGAMES`:
   `{ id, title, emoji, subject, color }`
   (`subject` ∈ `matematika | agama | karakter | logika | bahasa | seni`; `color` is a hex used on the home preview).
4. **Create** `public/js/minigames/<id>.js` implementing the contract below.
5. **Register the runner** in `public/js/minigames/index.js`:
   import `run` from `./<id>.js` and add `{ [id]: run }` to `RUNNERS`.
6. **Verify** (see the checklist) — `node --check`, `scripts/smoke.mjs`, server boot.
7. **Report**: files changed, the id, and how to try it (Sandbox → land on a question tile).

### The contract

```js
// public/js/minigames/<id>.js
export function run(root, { tier, mode }) -> Promise<boolean>
```

- `root` — render here only (the modal body).
- `tier` — `'TK A' | 'TK B' | '1 SD' | '2 SD'` → `levelOfTier(tier)` = `0 | 1 | 2`.
- `mode` — `'normal'` (answer tile) or `'ladder'` (harder; board runs it twice for the streak).
- Resolve `true` (correct) or `false` (wrong), **after** ~1s of feedback so the child sees it.

### Skeleton — multiple choice (most games)

```js
// public/js/minigames/contoh.js — Contoh Pintar
import { h, randInt, pick, shuffle } from '../ui.js';
import * as audio from '../audio.js';
import { levelOfTier } from '../engine.js';
import { choice } from './common.js';

export function run(root, { tier }) {
  const level = levelOfTier(tier);           // 0 = TK, 1 = 1 SD, 2 = 2 SD
  // ...build a question for `level`...

  return choice(root, {
    stage: h('div', { class: 'visual-stage' }, /* visuals, optional */),
    prompt: 'Pertanyaan dalam Bahasa Indonesia?',
    speakText: 'Pertanyaan yang dibacakan ke anak?',   // narration (defaults to prompt)
    options: [                                          // one must be correct:true
      { label: 'Pilihan A', correct: false },
      { label: 'Pilihan B', correct: true, emoji: '🎉' },
    ],
    allowRetry: level === 0,        // TK gets 2 tries; SD gets 1
    correctText: 'Hebat! Benar! 🎉',
  });
}
```

### Skeleton — custom interaction (when choice isn't enough)

```js
export function run(root, { tier }) {
  return new Promise((resolve) => {
    clear(root);
    const feedback = h('div', { class: 'feedback' });
    audio.speak('Instruksi untuk anak.');   // dynamic text (device TTS); for a fixed line use audio.narrate(id, text)
    // ...build UI, attach tap handlers...
    function onCorrect() {
      feedback.textContent = 'Benar! 🎉'; feedback.className = 'feedback correct';
      audio.sfx.correct();
      setTimeout(() => resolve(true), 1100);
    }
    function onWrong() {
      feedback.textContent = 'Coba lagi ya 🙂'; feedback.className = 'feedback wrong';
      audio.sfx.wrong();
      setTimeout(() => resolve(false), 1400);
    }
    root.append(h('div', { class: 'prompt', text: 'Instruksi singkat.' }), /* … */ feedback);
  });
}
```

### Shared building blocks (reuse these — don't reinvent)

- `choice(root, opts)` — multiple-choice with correct/wrong feedback, retries, narration.
- `orderChallenge(root, opts)` — tap-to-order sequence (used by Wudhu/Sholat).
- `narrateBar(text)` — a "🔊 Ulangi Suara" replay button.
- `audio.narrate(id, fallback)` — plays a recorded line if available, else device TTS; `audio.speak(text)` — device TTS for dynamic text.
- `audio.sound(id, fallback)` — recorded SFX if available, else the `fallback`; `audio.sfx.correct() / wrong() / star() / click() / hop()`.
- `levelOfTier(tier)` from `engine.js`.
- CSS classes to inherit the iPad look: `.prompt`, `.options`/`.option`, `.visual-stage`,
  `.enclosure`, `.feedback`, `.money`, `.phrase-card`, `.slots`/`.slot`, `.tray`/`.tray-card`,
  `.letter-tiles`/`.letter`, `.answer-slot`, `.color-palette`/`.swatch`, `.dpad`, `.maze-grid`.

### Rules

- No new dependencies, no build step, no frameworks.
- Tap only (no drag) — iPad/touch first. Big tap targets.
- Always narrate: `audio.narrate(id, fallback)` for fixed lines or `audio.speak(text)` for dynamic text, and re-offer a replay button for longer prompts.
- Recorded narration ids live in `VOICE_LINES` (optional SFX in `SOUND_PROMPTS`) in `scripts/generate-audio-assets.mjs`; add new ids there, then `npm run audio:generate` (free by default) and `npm run sw`.
- Wrong answers: explain the right one gently; never harsh. 2 tries for TK, 1 for SD.
- Keep one mini-game = one file; put content arrays at the top of the file.
- Don't edit `engine.js` unless the spec truly needs a new mechanic — prefer staying in the game module.

### Definition of done

- [ ] `MINIGAMES` entry added with a unique `id`.
- [ ] `public/js/minigames/<id>.js` created with `run(root, { tier, mode })`.
- [ ] Registered in `public/js/minigames/index.js` `RUNNERS`.
- [ ] Tier differences implemented (TK vs SD), `mode === 'ladder'` handled (harder or fine as-is).
- [ ] `node --check` passes for changed files.
- [ ] `node scripts/smoke.mjs` passes (renders the new game).
- [ ] Server boots (`PORT=8123 node server.js` → `/healthz` = ok).
- [ ] Report lists files changed + how to try it.

### If verification is unavailable

`scripts/smoke.mjs` needs `jsdom` (`npm install --no-save jsdom`). If you cannot install it
(offline / no permission), still run `node --check` on every changed file and the boot test, and
say explicitly in your report that the DOM smoke test was skipped.

---

## References

- `references/template.md` — the fill-in spec written to `docs/` in Phase 1.
- `references/example.md` — a full example spec + its implementation.
- `../../HANDOVER.md` — architecture and conventions.
