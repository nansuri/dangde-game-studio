// data/doa.js — the doa list used by "Petualangan Doa".
//
// Pure data (no DOM) so both the browser mini-game and the build-time audio
// generator (scripts/generate-audio-assets.mjs) can import it and stay in sync.
// `id` is the stable narration id: the matching Arabic recitation is generated
// into public/audio/voice/<id>.mp3 and played by audio.narrate(id, latin).
export const DOA = [
  { id: 'doaSebelumMakan', title: 'Doa Sebelum Makan', situation: 'sebelum makan', arabic: 'اَللّٰهُمَّ بَارِكْ لَنَا فِيْمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ', latin: 'Allahumma baarik lanaa fiimaa rozaqtanaa wa qinaa ‘adzaaban naar', meaning: 'Ya Allah, berkahilah kami pada rezeki yang Engkau berikan dan jagalah kami dari siksa api neraka.' },
  { id: 'doaSesudahMakan', title: 'Doa Sesudah Makan', situation: 'sesudah makan', arabic: 'اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِيْنَ', latin: 'Alhamdulillahilladzii ath‘amanaa wa saqaanaa wa ja‘alanaa muslimiin', meaning: 'Segala puji bagi Allah yang telah memberi kami makan dan minum serta menjadikan kami muslim.' },
  { id: 'doaSebelumTidur', title: 'Doa Sebelum Tidur', situation: 'sebelum tidur', arabic: 'بِسْمِكَ اللّٰهُمَّ أَحْيَا وَبِسْمِكَ أَمُوْتُ', latin: 'Bismika Allahumma ahyaa wa bismika amuut', meaning: 'Dengan nama-Mu ya Allah aku hidup dan dengan nama-Mu aku mati.' },
  { id: 'doaBangunTidur', title: 'Doa Bangun Tidur', situation: 'bangun tidur', arabic: 'اَلْحَمْدُ لِلّٰهِ الَّذِيْ أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَاِلَيْهِ النُّشُوْرُ', latin: 'Alhamdulillahilladzii ahyaanaa ba‘da maa amaatanaa wa ilaihin nusyuur', meaning: 'Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami, dan kepada-Nya kami dibangkitkan.' },
  { id: 'doaMasukKamarMandi', title: 'Doa Masuk Kamar Mandi', situation: 'masuk kamar mandi', arabic: 'اَللّٰهُمَّ اِنِّيْ أَعُوْذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', latin: 'Allahumma innii a‘uudzu bika minal khubutsi wal khabaa‘its', meaning: 'Ya Allah, aku berlindung kepada-Mu dari setan laki-laki dan setan perempuan.' },
  { id: 'doaKeluarRumah', title: 'Doa Keluar Rumah', situation: 'keluar rumah', arabic: 'بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ', latin: 'Bismillahi tawakkaltu ‘alallah', meaning: 'Dengan nama Allah, aku bertawakal kepada Allah.' },
  { id: 'doaSebelumBelajar', title: 'Doa Sebelum Belajar', situation: 'sebelum belajar', arabic: 'رَبِّ زِدْنِيْ عِلْمًا', latin: 'Rabbi zidnii ‘ilmaa', meaning: 'Tuhanku, tambahkanlah ilmu kepadaku.' },
];
