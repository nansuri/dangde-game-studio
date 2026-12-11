# 🗂️ Spesifikasi Game Katalog Baru

> Isi bagian di bawah dengan bahasa sehari-hari. **Tidak perlu menulis kode.**
> Kalau tidak yakin, tulis "terserah".
>
> Setelah selesai, kembali ke chat dan minta agent: **"implement docs/catalog-games/pasang-rasa.md"**.
>
> *Sebagian sudah diisi otomatis dari materi cetak "Pasang Rasa!" di `~/Downloads/Untitled (1)` — periksa dan koreksi yang bertanda **⚠️ konfirmasi**.*

## 1. Identitas

- **id** (huruf kecil, tanpa spasi, boleh tanda `-`): `pasang-rasa`
- **Judul game**: `Pasang Rasa!`
- **Subjudul** (1 baris pendek menggambarkan game): `Cocokkan rasa & makanan`
- **Emoji** (1 karakter, jadi gambar sampul): `😋`

## 2. Cocok untuk usia (boleh centang lebih dari satu)

- [ ] 1–3 Tahun
- [X] 4–6 Tahun (TK) <!-- ⚠️ konfirmasi: mungkin perlu bantuan orang tua karena ada membaca nama makanan -->
- [x] 7–13 Tahun (SD)
- [x] 14+ / Dewasa <!-- ⚠️ konfirmasi: cocok untuk malam keluarga / kelas -->

## 3. Info di kartu

- **Jumlah pemain**: `2–6 Pemain`
- **Durasi**: `10–20 menit` <!-- ⚠️ konfirmasi; 24 kartu makanan -->

## 4. Status

- [x] **Sudah bisa dimainkan** → jelaskan singkat cara membukanya: `layar sendiri (route 'pasang-rasa')` <!-- ⚠️ konfirmasi: kalau hanya mau kartunya dulu, pilih "Segera hadir" -->
- [ ] **Segera hadir** (coming soon)

> Kalau memilih **"Sudah bisa dimainkan"**, agent akan membuat layar game-nya
> sendiri (board, giliran, tantangan) di `public/js/screens/macro/` dan
> menambah rutenya. Kalau **"Segera hadir"**, cukup kartunya saja.

## 5. Deskripsi singkat

`Pasang Rasa! adalah permainan mencari pasangan: setiap kartu makanan harus dipasangkan dengan kartu rasa yang paling menonjol (Manis, Asam, Asin, Pahit, Pedas, Gurih). Pemain bergiliran memilih kartu makanan, meletakkannya di dekat kartu rasa yang cocok, lalu menjelaskan pilihannya. Jawaban benar bernilai 1 poin.`

---

## 6. Aturan main (dari materi cetak — bahan implementasi)

- **Jumlah kartu:** 12 kartu rasa (2 set × 6 rasa) + 24 kartu makanan.
- **Persiapan:** bagikan kartu rasa (satu per kategori untuk tiap pemain). Untuk ronde singkat, cukup pakai 12 kartu; kartu bisa dipakai bergantian antar kelompok.
- **Giliran:** pemain mengambil satu kartu makanan, meletakkannya di dekat kartu rasa yang paling cocok, dan menjelaskan alasannya.
- **Cek jawaban:** pemain lain mencocokkan nomor kartu dengan kunci jawaban. Tebakan benar = **1 poin**. Kartu yang sudah dimainkan disisihkan.
- **Menang:** saat kartu makanan habis, pemain dengan poin terbanyak menang.

### Kunci jawaban (nomor kartu makanan → rasa)

| Rasa | Makanan |
| --- | --- |
| **Manis** | 001 Madu · 008 Es krim vanila · 014 Martabak manis · 020 Permen kapas |
| **Asam** | 003 Lemon · 011 Jeruk nipis · 013 Belimbing wuluh · 024 Mangga muda |
| **Asin** | 002 Telur asin · 007 Ikan asin · 017 Pretzel asin · 023 Popcorn asin |
| **Pahit** | 006 Pare mentah · 010 Kopi hitam tanpa gula · 016 Cokelat 100% kakao · 021 Daun pepaya rebus |
| **Pedas** | 004 Cabai rawit · 009 Ayam geprek · 018 Sambal bawang · 019 Mi pedas |
| **Gurih** | 005 Ayam panggang · 012 Bakso sapi · 015 Kaldu ayam · 022 Jamur shiitake panggang |

### Catatan desain (digital)

- Sumber visual: ilustrasi A4 di `~/Downloads/Untitled (1)` (kartu rasa, kartu makanan, panduan + kunci). Perlu ilustrasi/SVG ringan versi web (lihat `public/js/data/art.js` sebagai pola) — jangan bergantung pada file Downloads saat runtime.
- Interaksi utama: **tap** (pilih makanan → tap rasa), target besar, iPad-first.
- Beri umpan balik positif (tidak ada buzzer keras). Bisa memakai modal tantangan bersama (`runChallenge`) atau duel rasa ala layar macro yang sudah ada.
- Semua teks Bahasa Indonesia.
