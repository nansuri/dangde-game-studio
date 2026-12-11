// minigames/wudhu.js — Ayo Berwudhu (sequence the wudhu steps).
import { levelOfTier } from '../engine.js';
import { orderChallenge } from './common.js';

export const STEPS = [
  { label: 'Niat & Basuh Tangan', emoji: '🤲', mini: 'rukun' },
  { label: 'Berkumur', emoji: '💧' },
  { label: 'Membasuh Muka', emoji: '😊' },
  { label: 'Tangan sampai Siku', emoji: '💪', mini: 'sampai siku' },
  { label: 'Mengusap Kepala', emoji: '👋' },
  { label: 'Membasuh Kaki', emoji: '🦶' },
];

export function run(root, { tier }) {
  const level = levelOfTier(tier);
  const count = level === 0 ? 4 : 6;
  return orderChallenge(root, {
    prompt: 'Susun urutan wudhu yang benar!',
    speakText: 'Susun langkah-langkah wudhu dengan urutan yang benar. Mulai dari niat sampai membasuh kaki.',
    speakId: 'promptWudhu',
    items: STEPS,
    maxVisible: count,
    hint: 'Ingat: basuh muka dulu, baru tangan sampai siku, lalu usap kepala, terakhir kaki.',
  });
}
