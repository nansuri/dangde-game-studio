// minigames/anakBaik.js — Aku Anak Baik (social-emotional learning).
import { h, pick, shuffle } from '../ui.js';
import { choice } from './common.js';

export const SCENARIOS = [
  {
    text: 'Kamu tidak sengaja menabrak teman sampai bukunya berjatuhan.',
    question: 'Apa yang kamu lakukan?',
    good: 'Maaf ya, aku tidak sengaja. Ayo kubantu rapikan!',
    bad: ['Pura-pura tidak melihat lalu pergi.', 'Tertawa dan mengejeknya.'],
  },
  {
    text: 'Kakek memberikanmu hadiah ulang tahun.',
    question: 'Bagaimana cara menerimanya?',
    good: 'Terima kasih, Kek! Aku sayang Kakek.',
    bad: ['Merebut hadiah tanpa berkata apa-apa.', 'Membuang hadiahnya karena tidak suka.'],
  },
  {
    text: 'Ibu sedang sibuk memasak di dapur.',
    question: 'Apa yang bisa kamu lakukan?',
    good: 'Ibu, aku bantu mengatur meja makan ya!',
    bad: ['Berteriak minta mainan sekarang.', 'Menumpahkan air dan pergi begitu saja.'],
  },
  {
    text: 'Kamu melihat temanmu terjatuh di lapangan.',
    question: 'Apa yang kamu lakukan?',
    good: 'Kamu tidak apa-apa? Ayo kubantu berdiri!',
    bad: ['Menertawakan teman yang jatuh.', 'Diam saja dan terus bermain.'],
  },
  {
    text: 'Gurumu menjelaskan pelajaran dengan sabar.',
    question: 'Bagaimana sikapmu?',
    good: 'Mendengarkan dengan tenang dan mengucap terima kasih.',
    bad: ['Berbicara sendiri saat guru menjelaskan.', 'Bermain ponsel tanpa minta izin.'],
  },
  {
    text: 'Adikmu ingin meminjam pensil warnamu.',
    question: 'Apa yang kamu lakukan?',
    good: 'Ini, silakan pinjam. Jangan lupa dikembalikan ya!',
    bad: ['Merebut pensil adik.', 'Menyembunyikan semua pensil.'],
  },
  {
    text: 'Kamu diberi kue oleh tetanggamu.',
    question: 'Apa yang kamu ucapkan?',
    good: 'Terima kasih, sudah berbaik hati memberi kue.',
    bad: ['Langsung pergi tanpa berkata apa-apa.', 'Meminta kue yang lebih besar.'],
  },
];

export function run(root) {
  const s = pick(SCENARIOS);
  const options = shuffle([
    { label: s.good, correct: true, emoji: '💛', speak: s.good },
    ...s.bad.map((b) => ({ label: b, correct: false, emoji: '🚫', speak: b })),
  ]);
  return choice(root, {
    stage: h('div', { class: 'visual-stage' },
      h('div', { class: 'enclosure', style: { minWidth: '280px', textAlign: 'left' } },
        h('div', { style: { fontSize: '1.8rem' }, text: '🖼️' }),
        h('div', { style: { fontWeight: '800' }, text: s.text }),
      ),
    ),
    prompt: s.question,
    speakText: `${s.text} ${s.question}`,
    options,
    speakOption: true,
    correctText: 'Pintar! Kamu mendapat Hati Emas 💛',
  });
}
