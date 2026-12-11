// data/parentGuide.js — parent-facing descriptions of the 15 learning
// mini-games and the sub-levels ("sub-mini-games") each one contains.
//
// Pure data, keyed by the same `id` as MINIGAMES in `data/minigames.js`. The
// levels mirror what each `run(root, { tier, mode })` actually does: `tier`
// (TK A / TK B / 1 SD / 2 SD) picks the variant via `levelOfTier()`, and the
// ladder streak uses the harder variant. Keep this list in sync when a
// mini-game gains or changes a variant.
//
// Each level also carries two plain-language counts for parents, so they can
// see how much practice a level holds:
//   soal    — how many questions/tasks the child answers in one round ("babak").
//   variasi — how many different questions that level can draw from, or "acak"
//             when they are generated (random numbers/shapes/mazes).
// Both are read straight off the module data (e.g. SOUNDS.length, STEPS.length);
// update them here if the data changes.

export const PARENT_GUIDE = [
  {
    id: 'kebun',
    skill: 'Berhitung, membandingkan, dan soal cerita',
    summary: 'Anak menghitung hewan di kandang, membandingkan jumlahnya, lalu menyelesaikan soal cerita sederhana.',
    levels: [
      { name: 'Menghitung hewan', tiers: 'TK', detail: 'Menghitung 1–10 hewan di kandang.', soal: '1 soal', variasi: 'acak' },
      { name: 'Membandingkan kandang', tiers: '1 SD', detail: 'Memilih kandang yang lebih banyak, atau menentukan tanda >, <, =.', soal: '1 soal', variasi: 'acak' },
      { name: 'Soal cerita', tiers: '2 SD', detail: 'Penjumlahan dan pengurangan lewat cerita hewan.', soal: '1 soal', variasi: 'acak' },
    ],
  },
  {
    id: 'kasir',
    skill: 'Mengenal uang Rupiah dan berhitung',
    summary: 'Anak berlatih mengenali pecahan uang, menjumlahkan harga, dan menghitung kembalian.',
    levels: [
      { name: 'Mengenal uang Rupiah', tiers: 'TK', detail: 'Memilih pecahan uang sesuai nominal (Rp1.000–Rp10.000).', soal: '1 soal', variasi: '4 pecahan uang' },
      { name: 'Total belanja', tiers: '1 SD', detail: 'Menjumlahkan harga dua barang.', soal: '1 soal', variasi: 'acak' },
      { name: 'Uang kembalian', tiers: '2 SD', detail: 'Menghitung kembalian dari uang yang dibayarkan.', soal: '1 soal', variasi: 'acak' },
    ],
  },
  {
    id: 'doa',
    skill: 'Doa harian dan maknanya',
    summary: 'Anak mengenal doa sehari-hari lewat gambar, teks arab, dan terjemahan, lalu memilih doa yang tepat.',
    levels: [
      { name: 'Doa sesuai keadaan', tiers: 'TK', detail: 'Memilih doa yang tepat untuk setiap situasi.', soal: '1 soal', variasi: '7 doa' },
      { name: 'Melengkapi doa', tiers: '1–2 SD', detail: 'Melengkapi potongan kalimat doa.', soal: '1 soal', variasi: '3 potongan doa' },
    ],
  },
  {
    id: 'wudhu',
    skill: 'Urutan gerakan wudhu',
    summary: 'Anak menyusun langkah wudhu dengan urutan yang benar, dari niat sampai membasuh kaki.',
    levels: [
      { name: '4 langkah wudhu', tiers: 'TK', detail: 'Menyusun urutan 4 langkah pertama.', soal: '1 soal', variasi: '1 urutan' },
      { name: '6 langkah wudhu', tiers: '1–2 SD', detail: 'Menyusun urutan lengkap dari niat sampai membasuh kaki.', soal: '1 soal', variasi: '1 urutan' },
    ],
  },
  {
    id: 'sholat',
    skill: 'Mengenal gerakan sholat',
    summary: 'Anak mengenali nama gerakan sholat dari gambarnya, lalu menyusunnya berurutan.',
    levels: [
      { name: 'Mengenal gerakan', tiers: 'TK–1 SD', detail: 'Memilih nama gerakan sholat dari gambarnya.', soal: '1 soal', variasi: '6 gerakan' },
      { name: 'Mengurutkan gerakan', tiers: '2 SD / tangga', detail: 'Menyusun 4–5 gerakan sholat dengan urutan benar.', soal: '1 soal', variasi: '2–3 urutan' },
    ],
  },
  {
    id: 'anakBaik',
    skill: 'Sikap baik dan sopan santun (sosial-emosional)',
    summary: 'Anak memilih tindakan yang baik dalam tujuh situasi sehari-hari. Setiap pilihan dibacakan agar bisa diikuti anak yang belum lancar membaca.',
    levels: [
      { name: 'Memilih sikap baik', tiers: 'Semua usia', detail: '7 situasi sehari-hari dengan satu jawaban terbaik.', soal: '1 soal', variasi: '7 situasi' },
    ],
  },
  {
    id: 'labirin',
    skill: 'Arah dan penalaran ruang',
    summary: 'Anak membantu kelinci menemukan wortel dengan memilih arah atas, bawah, kiri, atau kanan.',
    levels: [
      { name: 'Labirin 5×5', tiers: 'TK', detail: 'Papan kecil dengan sedikit tembok.', soal: '1 soal', variasi: 'labirin acak' },
      { name: 'Labirin 7×7', tiers: '1–2 SD', detail: 'Papan lebih besar dengan lebih banyak tembok.', soal: '1 soal', variasi: 'labirin acak' },
    ],
  },
  {
    id: 'kata',
    skill: 'Huruf, suku kata, dan ejaan',
    summary: 'Anak berlatih mengenal huruf dan menyusun kata dari huruf-huruf acak.',
    levels: [
      { name: 'Huruf yang hilang', tiers: 'TK–1 SD', detail: 'Memilih huruf yang hilang dari sebuah kata.', soal: '1 soal', variasi: '8 kata' },
      { name: 'Menyusun kata', tiers: '1–2 SD / tangga', detail: 'Menyusun huruf acak jadi kata; tingkat 2 SD dapat huruf pengganggu.', soal: '1 soal', variasi: '6–11 kata' },
    ],
  },
  {
    id: 'mewarnai',
    skill: 'Mengenal warna dan motorik halus',
    summary: 'Anak memilih warna lalu mewarnai gambar sesuai perintah.',
    levels: [
      { name: 'Warnai 3 bagian', tiers: 'TK', detail: 'Mewarnai sebagian gambar sesuai perintah warna.', soal: '3 bagian', variasi: '2 gambar' },
      { name: 'Warnai gambar lengkap', tiers: '1–2 SD', detail: 'Mewarnai semua bagian gambar dengan warna yang benar.', soal: '4–5 bagian', variasi: '2 gambar' },
    ],
  },
  {
    id: 'jamWaktu',
    skill: 'Waktu dan rutinitas harian',
    summary: 'Anak mencocokkan kegiatan dengan waktunya, lalu belajar membaca jarum jam.',
    levels: [
      { name: 'Kegiatan sesuai waktu', tiers: 'TK', detail: 'Memilih kegiatan yang cocok untuk pagi, siang, sore, atau malam.', soal: '1 soal', variasi: '4 kegiatan' },
      { name: 'Membaca jam', tiers: '1–2 SD / tangga', detail: 'Membaca jarum jam (mis. 07.00, setengah sembilan).', soal: '1 soal', variasi: '3–4 jam' },
    ],
  },
  {
    id: 'pahlawanSampah',
    skill: 'Memilah sampah dan peduli lingkungan',
    summary: 'Anak memilah barang bekas ke tempat sampah yang tepat.',
    levels: [
      { name: '2 jenis sampah', tiers: 'TK', detail: 'Memilah barang ke tempat organik dan daur ulang.', soal: '2 barang', variasi: '4 jenis sampah' },
      { name: '3 jenis sampah', tiers: '1–2 SD / tangga', detail: 'Menambah kategori Berbahaya (B3) dengan lebih banyak barang.', soal: '3 barang', variasi: '5 jenis sampah' },
    ],
  },
  {
    id: 'nusantara',
    skill: 'Budaya dan simbol Indonesia',
    summary: 'Anak mengenal simbol Indonesia dan mencocokkan budaya dengan daerah asalnya.',
    levels: [
      { name: 'Simbol Indonesia', tiers: 'TK', detail: 'Bendera Indonesia dan alat musik tradisional.', soal: '1 soal', variasi: '2 simbol' },
      { name: 'Asal daerah budaya', tiers: '1–2 SD / tangga', detail: 'Mencocokkan budaya (Rumah Gadang, Angklung, dan lainnya) dengan daerah asalnya.', soal: '1 soal', variasi: '4 budaya' },
    ],
  },
  {
    id: 'polaBentuk',
    skill: 'Bentuk dan pola',
    summary: 'Anak mencocokkan benda dengan bentuknya, lalu menemukan gambar yang melengkapi pola.',
    levels: [
      { name: 'Mengenal bentuk', tiers: 'TK', detail: 'Mencocokkan benda dengan bentuknya (lingkaran, segitiga, persegi).', soal: '1 soal', variasi: '3 bentuk' },
      { name: 'Melengkapi pola', tiers: '1–2 SD / tangga', detail: 'Menemukan gambar yang melengkapi pola.', soal: '1 soal', variasi: '3 pola' },
    ],
  },
  {
    id: 'tubuhSehat',
    skill: 'Pancaindera dan makanan sehat',
    summary: 'Anak mencocokkan benda dengan indera yang dipakai, lalu memilih makanan sehat untuk tubuh.',
    levels: [
      { name: 'Pancaindera', tiers: 'TK–1 SD', detail: 'Mencocokkan benda dengan indera yang dipakai untuk mengenalinya.', soal: '1 soal', variasi: '4 indera' },
      { name: 'Bekal sehat', tiers: '2 SD / tangga', detail: 'Memilih makanan yang baik untuk tubuh.', soal: '1 soal', variasi: '3 makanan sehat' },
    ],
  },
  {
    id: 'tebakSuara',
    skill: 'Pendengaran dan alat musik',
    summary: 'Anak mendengarkan suara lebih dulu, lalu memilih gambar yang tepat.',
    levels: [
      { name: 'Suara hewan & alam', tiers: 'TK', detail: 'Mengenali suara hewan dan alam (kucing, katak, hujan).', soal: '1 soal', variasi: '4 suara' },
      { name: 'Alat musik & lingkungan', tiers: '1–2 SD / tangga', detail: 'Menambah suara alat musik (angklung, gitar) dengan lebih banyak pilihan.', soal: '1 soal', variasi: '6 suara' },
    ],
  },
];

export const PARENT_GUIDE_BY_ID = Object.fromEntries(PARENT_GUIDE.map((g) => [g.id, g]));
