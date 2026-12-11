// minigames/common.js — shared building blocks for mini-game modals.
import { h, clear, shuffle } from '../ui.js';
import * as audio from '../audio.js';

/** A sized container for an inline-SVG illustration (see data/art.js). */
export function artFigure(html, cls = '') {
  return h('span', { class: `art-figure ${cls}`.trim(), html });
}

/** Icon for an order-challenge item: SVG art when present, else its emoji. */
function itemIcon(item, size = '1.6rem') {
  return item && item.art
    ? artFigure(item.art)
    : h('span', { style: { fontSize: size }, text: (item && item.emoji) || '' });
}

/** A "Ulangi Suara" narration bar. Uses the recorded asset for `speakId` when present. */
export function narrateBar(speakText, speakId = null) {
  if (!speakText) return null;
  return h('div', { class: 'row', style: { justifyContent: 'center', marginBottom: '4px' } },
    h('button', {
      class: 'btn ghost', text: '🔊 Ulangi Suara',
      onclick: () => audio.narrate(speakId, speakText),
    }),
  );
}

/**
 * Multiple-choice question. Resolves true when answered correctly
 * (within allowed tries), false otherwise.
 */
export function choice(root, {
  stage = null,
  prompt,
  speakText = prompt,
  speakId = null,
  options,
  allowRetry = false,
  speakOption = false,
  correctText = 'Hebat! Benar! 🎉',
  wrongText = 'Belum tepat. Ini jawaban yang benar ya!',
} = {}) {
  return new Promise((resolve) => {
    clear(root);
    if (speakText) { audio.sfx.question(); audio.narrate(speakId, speakText); }

    const buttons = [];
    const grid = h('div', { class: 'options' });
    const feedback = h('div', { class: 'feedback' });
    let tries = 0;
    let reading = false;
    const maxTries = allowRetry ? 2 : 1;

    function disableAll() { for (const b of buttons) b.disabled = true; }
    function revealCorrect() {
      options.forEach((o, i) => { if (o.correct) buttons[i].classList.add('correct'); });
    }

    options.forEach((opt, i) => {
      const btn = h('button', { class: `option ${opt.class || ''}` },
        opt.art ? h('span', { class: 'big-art', html: opt.art })
          : opt.emoji ? h('span', { class: 'big-emoji', text: opt.emoji }) : null,
        h('span', { text: opt.label }),
        opt.hint ? h('span', { class: 'hint', text: opt.hint }) : null,
      );
      btn.addEventListener('click', () => {
        if (btn.disabled || reading) return;
        audio.sfx.select();
        // Opt-in: read the tapped answer aloud first, then score it, so kids who
        // can't read yet hear every choice. The wait is a length estimate (the
        // same trick `duckMusic` uses) so the follow-up line never clips it.
        if (speakOption) {
          const line = opt.speak || opt.label;
          if (line) {
            reading = true;
            audio.speak(line);
            setTimeout(() => { reading = false; pick(); }, Math.min(6500, 600 + line.length * 50));
            return;
          }
        }
        pick();
      });

      function pick() {
        if (btn.disabled) return;
        if (opt.correct) {
          disableAll();
          btn.classList.add('correct');
          feedback.textContent = correctText;
          feedback.className = 'feedback correct';
          audio.sfx.celebrate();
          setTimeout(() => audio.narrate('correct', opt.speak || 'Hebat! Jawabanmu benar!'), 220);
          setTimeout(() => resolve(true), 1200);
        } else {
          tries += 1;
          btn.classList.add('wrong');
          btn.disabled = true;
          audio.sfx.wrong();
          if (tries >= maxTries) {
            disableAll();
            revealCorrect();
            feedback.textContent = wrongText;
            feedback.className = 'feedback wrong';
            const right = options.find((o) => o.correct);
            setTimeout(() => audio.narrate('tryAgain', right?.speak || wrongText), 260);
            setTimeout(() => resolve(false), 1800);
          } else {
            feedback.textContent = 'Hampir! Coba sekali lagi ya 🙂';
            feedback.className = 'feedback wrong';
          }
        }
      }
      buttons.push(btn);
      grid.append(btn);
    });

    root.append(h('div', { class: 'mini-game-shell choice-game' },
      h('div', { class: 'mini-game-topline' }, h('span', { text: '✨ Tantangan Pintar' }), h('span', { text: 'Pilih jawaban terbaik' })),
      stage ? h('div', { class: 'game-stage' }, stage) : null,
      narrateBar(speakText, speakId),
      h('div', { class: 'prompt', text: prompt }),
      grid,
      feedback,
    ));
  });
}

/**
 * Tap-to-order challenge (used by Wudhu & Sholat sequence).
 * `items` = [{label, art|emoji, mini}] in the CORRECT order.
 * Resolves true when the built order matches.
 */
export function orderChallenge(root, {
  prompt,
  speakText = prompt,
  speakId = null,
  items,
  maxVisible = items.length,
  hint = '',
} = {}) {
  return new Promise((resolve) => {
    clear(root);
    if (speakText) { audio.sfx.question(); audio.narrate(speakId, speakText); }

    const order = items.slice(0, maxVisible);
    const tray = shuffle(order);
    const placed = [];
    let locked = false;
    let attempts = 0;
    const maxAttempts = 2;

    const slots = h('div', { class: 'slots' });
    const trayEl = h('div', { class: 'tray' });
    const feedback = h('div', { class: 'feedback' });
    const checkBtn = h('button', { class: 'btn primary', text: '✅ Periksa Urutan', disabled: true });

    function renderSlots() {
      clear(slots);
      for (let i = 0; i < order.length; i++) {
        const item = placed[i];
        slots.append(h('div', { class: `slot ${item ? 'filled' : ''}` },
          item ? itemIcon(item) : null,
          h('div', { style: { fontSize: '.7rem' }, text: item ? item.label : String(i + 1) }),
        ));
      }
    }

    function renderTray() {
      clear(trayEl);
      for (const item of tray) {
        const used = placed.includes(item);
        const btn = h('button', { class: `tray-card ${used ? 'used' : ''}` },
          itemIcon(item, '1.5rem'),
          h('div', { text: item.label }),
          item.mini ? h('div', { class: 'mini', text: item.mini }) : null,
        );
        btn.addEventListener('click', () => {
          if (locked || used || placed.length >= order.length) return;
          audio.sfx.select();
          audio.speak(item.label, { rate: 0.82, pitch: 1.08 });
          placed.push(item);
          renderSlots();
          renderTray();
          if (placed.length === order.length) checkBtn.disabled = false;
        });
        trayEl.append(btn);
      }
    }

    function revealOrder() {
      clear(slots);
      for (let i = 0; i < order.length; i++) {
        slots.append(h('div', { class: 'slot ok' },
          itemIcon(order[i]),
          h('div', { style: { fontSize: '.7rem' }, text: order[i].label }),
        ));
      }
    }

    checkBtn.addEventListener('click', () => {
      if (locked || placed.length !== order.length) return;
      attempts += 1;
      const ok = placed.every((item, i) => item === order[i]);
      locked = true;
      if (ok) {
        audio.sfx.celebrate();
        feedback.textContent = 'Urutan benar! 🎉';
        feedback.className = 'feedback correct';
        setTimeout(() => audio.narrate('greatJob', 'Bagus sekali! Urutannya benar!'), 220);
        checkBtn.disabled = true;
        setTimeout(() => resolve(true), 1100);
        return;
      }
      audio.sfx.wrong();
      if (attempts >= maxAttempts) {
        feedback.textContent = hint || 'Belum tepat, ini urutan yang benar ya!';
        feedback.className = 'feedback wrong';
        setTimeout(() => audio.narrate('tryAgain', hint || 'Belum tepat, ini urutan yang benar ya.'), 220);
        revealOrder();
        setTimeout(() => resolve(false), 1900);
        return;
      }
      feedback.textContent = 'Belum tepat, coba susun lagi ya 🙂';
      feedback.className = 'feedback wrong';
      setTimeout(() => {
        placed.length = 0;
        locked = false;
        feedback.textContent = '';
        checkBtn.disabled = true;
        renderSlots();
        renderTray();
      }, 1300);
    });

    renderSlots();
    renderTray();
    root.append(h('div', { class: 'mini-game-shell order-game' },
      h('div', { class: 'mini-game-topline' }, h('span', { text: '🧩 Susun dengan Urut' }), h('span', { text: `${order.length} langkah` })),
      narrateBar(speakText, speakId), h('div', { class: 'prompt', text: prompt }), slots, trayEl, h('div', { class: 'footer-actions' }, checkBtn), feedback,
    ));
  });
}
