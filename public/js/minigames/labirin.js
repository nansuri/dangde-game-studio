// minigames/labirin.js — Labirin Pintar (spatial reasoning & directions).
import { h, clear } from '../ui.js';
import * as audio from '../audio.js';
import { levelOfTier } from '../engine.js';

const DIRS = {
  up: { dr: -1, dc: 0, label: 'atas' },
  down: { dr: 1, dc: 0, label: 'bawah' },
  left: { dr: 0, dc: -1, label: 'kiri' },
  right: { dr: 0, dc: 1, label: 'kanan' },
};

export function run(root, { tier }) {
  const level = levelOfTier(tier);
  const size = level === 0 ? 5 : 7;
  const walls = genMaze(size, level === 0 ? 0.24 : 0.3);

  return new Promise((resolve) => {
    let pos = { r: 0, c: 0 };
    let resets = 0;
    const goal = { r: size - 1, c: size - 1 };

    const gridEl = h('div', { class: 'maze-grid', style: { gridTemplateColumns: `repeat(${size}, 1fr)` } });
    const info = h('div', { class: 'feedback' });
    const feedback = h('div', { class: 'feedback' });

    function render() {
      clear(gridEl);
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          let cls = 'maze-cell';
          if (walls[r][c]) cls += ' wall';
          if (r === goal.r && c === goal.c) cls += ' goal';
          if (r === 0 && c === 0) cls += ' start';
          const cell = h('div', { class: cls });
          if (r === pos.r && c === pos.c) cell.textContent = '🐰';
          else if (r === goal.r && c === goal.c) cell.textContent = '🥕';
          else if (walls[r][c]) cell.textContent = '';
          else cell.textContent = '';
          cell.style.cursor = 'pointer';
          cell.addEventListener('click', () => tryMove(Math.sign(r - pos.r), Math.sign(c - pos.c)));
          gridEl.append(cell);
        }
      }
    }

    function tryMove(dr, dc) {
      // only adjacent, single-step moves
      if (Math.abs(dr) + Math.abs(dc) !== 1) return;
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) return;
      if (walls[nr][nc]) { audio.sfx.wrong(); feedback.textContent = 'Aduh, ada tembok! Cari jalan lain 🙂'; feedback.className = 'feedback wrong'; return; }
      pos = { r: nr, c: nc };
      audio.sfx.hop((nr + nc) % 5);
      feedback.textContent = '';
      render();
      if (pos.r === goal.r && pos.c === goal.c) {
        audio.sfx.celebrate();
        audio.narrate('mazeWin', 'Hore! Kelinci menemukan wortelnya!');
        feedback.textContent = 'Hore! Kelinci menemukan wortel! 🥕🎉';
        feedback.className = 'feedback correct';
        setTimeout(() => resolve(true), 1000);
      }
    }

    const dpad = h('div', { class: 'dpad' },
      h('div', { class: 'spacer' }),
      h('button', { text: '⬆️', onclick: () => tryMove(-1, 0) }),
      h('div', { class: 'spacer' }),
      h('button', { text: '⬅️', onclick: () => tryMove(0, -1) }),
      h('button', { text: '🐰', disabled: true }),
      h('button', { text: '➡️', onclick: () => tryMove(0, 1) }),
      h('div', { class: 'spacer' }),
      h('button', { text: '⬇️', onclick: () => tryMove(1, 0) }),
      h('div', { class: 'spacer' }),
    );

    const resetBtn = h('button', {
      class: 'btn ghost', text: '🔄 Ulang dari Awal',
      onclick: () => {
        resets += 1;
        pos = { r: 0, c: 0 };
        render();
        info.textContent = `Ulang ke-${resets} dari 2`;
        if (resets >= 2) {
          feedback.textContent = 'Coba lagi lain kali ya! 🙂';
          feedback.className = 'feedback wrong';
          setTimeout(() => resolve(false), 900);
        }
      },
    });

    const speakText = 'Bantu kelinci menemukan wortel. Gunakan tombol arah atas, bawah, kiri, atau kanan.';
    audio.sfx.question();
    audio.speak(speakText);
    render();
    root.append(h('div', { class: 'mini-game-shell maze-game' },
      h('div', { class: 'mini-game-topline' }, h('span', { text: '🐰 Petualangan Labirin' }), h('span', { text: 'Temukan wortel' })),
      h('div', { class: 'prompt', text: 'Bantu 🐰 menemukan 🥕!' }),
      narrate(),
      gridEl,
      dpad,
      h('div', { class: 'footer-actions' }, resetBtn),
      info,
      feedback,
    ));
  });

  function narrate() {
    return h('div', { class: 'row', style: { justifyContent: 'center', marginBottom: '6px' } },
      h('button', { class: 'btn ghost', text: '🔊 Ulangi Suara', onclick: () => audio.speak('Gunakan tombol arah untuk memindahkan kelinci ke arah wortel.') }),
    );
  }
}

function genMaze(size, wallProb) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const walls = Array.from({ length: size }, () => Array(size).fill(false));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if ((r === 0 && c === 0) || (r === size - 1 && c === size - 1)) continue;
        if (Math.random() < wallProb) walls[r][c] = true;
      }
    }
    if (solvable(walls, size)) return walls;
  }
  return Array.from({ length: size }, () => Array(size).fill(false));
}

function solvable(walls, size) {
  const seen = Array.from({ length: size }, () => Array(size).fill(false));
  const queue = [[0, 0]];
  seen[0][0] = true;
  while (queue.length) {
    const [r, c] = queue.shift();
    if (r === size - 1 && c === size - 1) return true;
    for (const { dr, dc } of Object.values(DIRS)) {
      const nr = r + dr; const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
      if (seen[nr][nc] || walls[nr][nc]) continue;
      seen[nr][nc] = true;
      queue.push([nr, nc]);
    }
  }
  return false;
}
