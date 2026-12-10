// Central registry of the 15 mini-games. Pure data so it can be imported
// by both the browser renderers and the Node.js room server.

export const MINIGAMES = [
  { id: 'kebun', title: 'Kebun Binatang Pintar', emoji: '🦁', subject: 'matematika', color: '#ffd166' },
  { id: 'kasir', title: 'Kasir Cilik', emoji: '🛒', subject: 'matematika', color: '#06d6a0' },
  { id: 'doa', title: 'Petualangan Doa', emoji: '🤲', subject: 'agama', color: '#9b5de5' },
  { id: 'wudhu', title: 'Ayo Berwudhu', emoji: '💧', subject: 'agama', color: '#4cc9f0' },
  { id: 'sholat', title: 'Belajar Sholat', emoji: '🕌', subject: 'agama', color: '#2ec4b6' },
  { id: 'anakBaik', title: 'Aku Anak Baik', emoji: '💛', subject: 'karakter', color: '#f9c74f' },
  { id: 'labirin', title: 'Labirin Pintar', emoji: '🐰', subject: 'logika', color: '#f8961e' },
  { id: 'kata', title: 'Susun Kata', emoji: '🔤', subject: 'bahasa', color: '#ef476f' },
  { id: 'mewarnai', title: 'Studio Mewarnai', emoji: '🎨', subject: 'seni', color: '#ff70a6' },
  { id: 'jamWaktu', title: 'Jam & Waktu Ceria', emoji: '🕰️', subject: 'matematika', color: '#7b8cff' },
  { id: 'pahlawanSampah', title: 'Pahlawan Sampah', emoji: '♻️', subject: 'sains', color: '#52b788' },
  { id: 'nusantara', title: 'Kenali Nusantara', emoji: '🇮🇩', subject: 'seni', color: '#ef8354' },
  { id: 'polaBentuk', title: 'Detektif Pola & Bentuk', emoji: '🔺', subject: 'logika', color: '#f6bd60' },
  { id: 'tubuhSehat', title: 'Tubuhku Sehat', emoji: '🧠', subject: 'sains', color: '#f28482' },
  { id: 'tebakSuara', title: 'Tebak Suara & Alat Musik', emoji: '🎵', subject: 'seni', color: '#9b5de5' },
];

export const MINIGAME_IDS = MINIGAMES.map((g) => g.id);

export const SUBJECTS = [...new Set(MINIGAMES.map((g) => g.subject))];

export const SUBJECT_LABELS = {
  matematika: 'Matematika',
  agama: 'Agama',
  karakter: 'Karakter',
  sains: 'Sains & Lingkungan',
  logika: 'Logika',
  bahasa: 'Bahasa',
  seni: 'Seni & Motorik',
};

// Age tiers used across the platform.
export const AGE_TIERS = [
  { id: '1-3', label: '1–3 Tahun', emoji: '🍼' },
  { id: '4-6', label: '4–6 Tahun (TK)', emoji: '🧩' },
  { id: '7-13', label: '7–13 Tahun (SD)', emoji: '🎒' },
  { id: '14+', label: '14+ / Dewasa', emoji: '🎉' },
];
