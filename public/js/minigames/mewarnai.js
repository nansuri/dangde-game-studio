// minigames/mewarnai.js — Studio Mewarnai (color recognition, fast-paced).
import { h, clear } from '../ui.js';
import * as audio from '../audio.js';
import { levelOfTier } from '../engine.js';

export const COLORS = [
  { name: 'Merah', hex: '#e63946' },
  { name: 'Biru', hex: '#3a86ff' },
  { name: 'Kuning', hex: '#ffd166' },
  { name: 'Hijau', hex: '#06d6a0' },
  { name: 'Ungu', hex: '#9b5de5' },
  { name: 'Hitam', hex: '#333333' },
];

export const SCENES = [
  {
    title: '🚗 Mobil',
    svg: `
      <rect id="roof" x="55" y="24" width="120" height="44" rx="10" fill="#ffffff"/>
      <rect id="body" x="18" y="60" width="204" height="58" rx="14" fill="#ffffff"/>
      <rect id="window" x="95" y="40" width="66" height="26" rx="6" fill="#ffffff"/>
      <circle id="wheel1" cx="70" cy="126" r="17" fill="#ffffff"/>
      <circle id="wheel2" cx="182" cy="126" r="17" fill="#ffffff"/>`,
    regions: [
      { id: 'body', target: 'Merah' },
      { id: 'roof', target: 'Kuning' },
      { id: 'window', target: 'Biru' },
      { id: 'wheel1', target: 'Hitam' },
      { id: 'wheel2', target: 'Hitam' },
    ],
  },
  {
    title: '🍎 Buah',
    svg: `
      <circle id="apple" cx="70" cy="110" r="42" fill="#ffffff"/>
      <path id="leaf" d="M70 62 C60 40 92 34 100 52 C92 66 78 68 70 62 Z" fill="#ffffff"/>
      <path id="banana" d="M130 150 C150 120 195 110 215 118 C200 150 160 166 130 150 Z" fill="#ffffff"/>
      <rect id="table" x="20" y="164" width="210" height="14" rx="6" fill="#ffffff"/>`,
    regions: [
      { id: 'apple', target: 'Merah' },
      { id: 'leaf', target: 'Hijau' },
      { id: 'banana', target: 'Kuning' },
      { id: 'table', target: 'Hitam' },
    ],
  },
];

export function run(root, { tier }) {
  const level = levelOfTier(tier);
  const scene = SCENES[Math.floor(Math.random() * SCENES.length)];
  const regions = level === 0 ? scene.regions.slice(0, 3) : scene.regions;

  return new Promise((resolve) => {
    clear(root);
    const colorByName = Object.fromEntries(COLORS.map((c) => [c.name, c.hex]));
    let selected = COLORS[0].name;
    let done = false;

    const list = regions.map((r) => `${r.target} (${regionLabel(r.id)})`).join(', ');
    const promptText = `Warnai sesuai perintah: ${list}!`;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 240 190');
    svg.setAttribute('class', 'coloring-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Gambar untuk diwarnai');
    svg.innerHTML = scene.svg;

    const feedback = h('div', { class: 'feedback' });
    const progress = h('div', { class: 'feedback' });

    function updateProgress() {
      let ok = 0;
      for (const r of regions) {
        const el = svg.querySelector(`#${r.id}`);
        if (el && (el.getAttribute('fill') || '').toLowerCase() === colorByName[r.target].toLowerCase()) ok += 1;
      }
      progress.textContent = `Terwarnai benar: ${ok}/${regions.length}`;
      return ok === regions.length;
    }

    for (const r of regions) {
      const el = svg.querySelector(`#${r.id}`);
      if (!el) continue;
      el.addEventListener('click', () => {
        if (done) return;
        el.setAttribute('fill', colorByName[selected]);
        el.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 220 });
        audio.speak(selected);
        audio.sfx.click();
        if (updateProgress()) {
          done = true;
          audio.sfx.celebrate();
          audio.narrate('colorWin', 'Hebat! Gambarmu sudah selesai dan cantik!');
          feedback.textContent = 'Hebat! Gambar selesai dan rapi! 🎉🎨';
          feedback.className = 'feedback correct';
          setTimeout(() => resolve(true), 1100);
        }
      });
    }

    const palette = h('div', { class: 'color-palette' });
    COLORS.forEach((c) => {
      const sw = h('button', {
        class: `swatch ${selected === c.name ? 'active' : ''}`,
        style: { background: c.hex },
        title: c.name,
        'aria-label': c.name,
        onclick: () => {
          selected = c.name;
          audio.speak(c.name);
          for (const el of palette.children) el.classList.toggle('active', el.title === c.name);
        },
      });
      palette.append(sw);
    });

    audio.sfx.question();
    audio.speak(promptText);
    updateProgress();
    root.append(h('div', { class: 'mini-game-shell coloring-game' },
      h('div', { class: 'mini-game-topline' }, h('span', { text: '🎨 Studio Warna' }), h('span', { text: 'Pilih warna, lalu sentuh gambar' })),
      h('div', { class: 'row', style: { justifyContent: 'center', marginBottom: '4px' } },
        h('button', { class: 'btn ghost', text: '🔊 Ulangi Perintah', onclick: () => audio.speak(promptText) }),
      ),
      h('div', { class: 'prompt', text: promptText }),
      svg,
      palette,
      progress,
      feedback,
    ));
  });
}

export function regionLabel(id) {
  return ({
    body: 'badan', roof: 'atap', window: 'jendela', wheel1: 'roda', wheel2: 'roda',
    apple: 'buah apel', leaf: 'daun', banana: 'pisang', table: 'meja',
  })[id] || id;
}
