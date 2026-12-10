// minigames/doa.js — Petualangan Doa (context match + phrase completion).
import { h, pick, shuffle } from '../ui.js';
import { levelOfTier } from '../engine.js';
import { choice } from './common.js';

const DOA = [
  { title: 'Doa Sebelum Makan', situation: 'sebelum makan', arabic: 'اَللّٰهُمَّ بَارِكْ لَنَا فِيْمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ', latin: 'Allahumma baarik lanaa fiimaa rozaqtanaa wa qinaa ‘adzaaban naar', meaning: 'Ya Allah, berkahilah kami pada rezeki yang Engkau berikan dan jagalah kami dari siksa api neraka.' },
  { title: 'Doa Sesudah Makan', situation: 'sesudah makan', arabic: 'اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِيْنَ', latin: 'Alhamdulillahilladzii ath‘amanaa wa saqaanaa wa ja‘alanaa muslimiin', meaning: 'Segala puji bagi Allah yang telah memberi kami makan dan minum serta menjadikan kami muslim.' },
  { title: 'Doa Sebelum Tidur', situation: 'sebelum tidur', arabic: 'بِسْمِكَ اللّٰهُمَّ أَحْيَا وَبِسْمِكَ أَمُوْتُ', latin: 'Bismika Allahumma ahyaa wa bismika amuut', meaning: 'Dengan nama-Mu ya Allah aku hidup dan dengan nama-Mu aku mati.' },
  { title: 'Doa Bangun Tidur', situation: 'bangun tidur', arabic: 'اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَاِلَيْهِ النُّشُوْرُ', latin: 'Alhamdulillahilladzii ahyaanaa ba‘da maa amaatanaa wa ilaihin nusyuur', meaning: 'Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami, dan kepada-Nya kami dibangkitkan.' },
  { title: 'Doa Masuk Kamar Mandi', situation: 'masuk kamar mandi', arabic: 'اَللّٰهُمَّ اِنِّيْ أَعُوْذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', latin: 'Allahumma innii a‘uudzu bika minal khubutsi wal khabaa‘its', meaning: 'Ya Allah, aku berlindung kepada-Mu dari setan laki-laki dan setan perempuan.' },
  { title: 'Doa Keluar Rumah', situation: 'keluar rumah', arabic: 'بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ', latin: 'Bismillahi tawakkaltu ‘alallah', meaning: 'Dengan nama Allah, aku bertawakal kepada Allah.' },
  { title: 'Doa Sebelum Belajar', situation: 'sebelum belajar', arabic: 'رَبِّ زِدْنِيْ عِلْمًا', latin: 'Rabbi zidnii ‘ilmaa', meaning: 'Tuhanku, tambahkanlah ilmu kepadaku.' },
];

const PHRASES = [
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
