# 🎮 Spesifikasi Mini-Game Baru

> Isi bagian di bawah dengan bahasa sehari-hari. **Tidak perlu menulis kode.**
> Kalau ada yang tidak yakin, tulis saja "terserah" — nanti diisi otomatis.
>
> Setelah selesai, kembali ke chat dan minta agent: **"implement docs/<nama-file-ini>.md"**.

## 1. Identitas

- **id** (huruf kecil, tanpa spasi, boleh tanda `-`): `TENTUKAN`
- **Nama tampilan** (Bahasa Indonesia): `TENTUKAN`
- **Emoji** (1 karakter): `TENTUKAN`
- **Mata pelajaran** (pilih satu: `matematika` / `agama` / `karakter` / `logika` / `bahasa` / `seni`): `TENTUKAN`

## 2. Tujuan belajar

- Anak akan belajar: `TENTUKAN (1 kalimat)`

## 3. Cara bermain

- Pertanyaan yang muncul ke anak: `TENTUKAN`
- Cara anak menjawab (pilih salah satu): `pilih kartu gambar` / `pilih angka` / `susun urutan` / `ketuk gambar`
- Jawaban dianggap benar jika: `TENTUKAN`

## 4. Beda tingkat kesulitan

- **TK A / TK B (mudah):** `TENTUKAN`
- **1 SD (sedang):** `TENTUKAN`
- **2 SD (sulit):** `TENTUKAN`

## 5. Suara (Bahasa Indonesia)

- Kalimat yang dibacakan ke anak: `TENTUKAN`
- Saat jawaban benar: `mis. "Hebat! Benar!"`
- Saat jawaban salah (harus lembut, tanpa suara keras): `mis. "Hampir! Coba lagi ya"`
- Opsional: kalau ingin narasi terekam, tentukan id-nya (mis. `correct`, `tryAgain`) — ditambahkan ke `VOICE_LINES` di `scripts/generate-audio-assets.mjs`, lalu `npm run audio:generate` (gratis secara default).

## 6. Contoh isi (3 soal)

1. `TENTUKAN`
2. `TENTUKAN`
3. `TENTUKAN`

## 7. Menang / kalah

- Menang jika: `TENTUKAN`
- Kesempatan menjawab: `mis. TK 2 kali, SD 1 kali`
