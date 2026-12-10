// minigames/pahlawanSampah.js — sort everyday waste with big tap targets.
import { h, clear, pick, shuffle } from '../ui.js';
import * as audio from '../audio.js';
import { levelOfTier } from '../engine.js';
import { narrateBar } from './common.js';

const WASTE = [
  { name: 'Kulit pisang', emoji: '🍌', bin: 'organik' },
  { name: 'Daun kering', emoji: '🍂', bin: 'organik' },
  { name: 'Botol plastik', emoji: '🧴', bin: 'daur ulang' },
  { name: 'Kertas bekas', emoji: '📄', bin: 'daur ulang' },
  { name: 'Baterai bekas', emoji: '🔋', bin: 'b3' },
];
const BINS = { organik: { label: 'Organik', emoji: '🟢' }, 'daur ulang': { label: 'Daur Ulang', emoji: '🟡' }, b3: { label: 'Berbahaya', emoji: '🔴' } };

export function run(root, { tier, mode }) {
  const level = levelOfTier(tier);
  const bins = level === 0 ? ['organik', 'daur ulang'] : ['organik', 'daur ulang', 'b3'];
  const items = shuffle(WASTE.filter((item) => bins.includes(item.bin))).slice(0, mode === 'ladder' ? Math.min(4, bins.length + 1) : level === 0 ? 2 : 3);
  const speakText = 'Jadilah pahlawan sampah. Pilih barang, lalu pilih tempat sampah yang tepat.';
  return new Promise((resolve) => {
    clear(root);
    let index = 0;
    let wrong = 0;
    const itemEl = h('div', { class: 'waste-item' });
    const feedback = h('div', { class: 'feedback' });
    const binsEl = h('div', { class: 'recycle-bins' });
    function renderItem() {
      const item = items[index];
      if (!item) { audio.sfx.recycle(); audio.narrate('cleanEarth', 'Bumi jadi bersih! Kamu pahlawan sampah!'); feedback.textContent = 'Bumi jadi bersih! Kamu pahlawan sampah! ♻️'; feedback.className = 'feedback correct'; setTimeout(() => resolve(true), 1100); return; }
      itemEl.replaceChildren(h('span', { text: item.emoji }), h('strong', { text: item.name }), h('small', { text: `Barang ${index + 1} dari ${items.length}` }));
      clear(binsEl);
      bins.forEach((bin) => binsEl.append(h('button', { class: `recycle-bin ${bin}`, onclick: () => choose(bin) }, h('span', { text: BINS[bin].emoji }), h('strong', { text: BINS[bin].label }))));
    }
    function choose(bin) {
      const item = items[index];
      if (bin === item.bin) { audio.sfx.recycle(); feedback.textContent = 'Tepat! Lanjutkan ya!'; feedback.className = 'feedback correct'; index += 1; setTimeout(renderItem, 420); return; }
      wrong += 1; audio.sfx.wrong(); feedback.textContent = `Hampir! ${item.name} masuk ${BINS[item.bin].label}.`; feedback.className = 'feedback wrong';
      if (wrong >= (level === 0 ? 2 : 1)) setTimeout(() => resolve(false), 1400);
    }
    audio.narrate('promptPahlawanSampah', speakText); renderItem();
    root.append(h('div', { class: 'mini-game-shell recycle-game' },
      h('div', { class: 'mini-game-topline' }, h('span', { text: '♻️ Misi Hijau' }), h('span', { text: 'Jaga bumi' })),
      narrateBar(speakText, 'promptPahlawanSampah'), h('div', { class: 'prompt', text: 'Pilah sampah ke tempat yang tepat!' }), itemEl, binsEl, feedback,
    ));
  });
}
