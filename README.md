# 🎲 Dangde Games Studio

Portal game anak & keluarga Indonesia (web). Game unggulan MVP: **Trick or Answer** (*Ular Tangga Edukasi*) — ular tangga edukatif 2–6 pemain dalam Bahasa Indonesia, dengan 15 mini-game pembelajaran TK–2 SD.

Dibangun dengan **stack sederhana tanpa build step**: Node.js (static server + WebSocket) dan JavaScript vanilla (ES Modules) di browser.

---

## ✨ Fitur (sesuai PRD MVP)

- **Home Lobby & Katalog** — filter usia (`1–3`, `4–6`, `7–13`, `14+ / Dewasa`, `Semua Umur`) dan kartu game dengan badge usia, jumlah pemain, dan durasi.
- **Host Sandbox** — pilih mode:
  - *Main Bersama (Pass-and-Play)* di satu perangkat.
  - *Ruang Online* via kode ruangan 4 huruf (mis. `ABCD`).
  - Setup 2–6 pemain (nama, avatar, dan **Difficulty Tier** per pemain: `TK A`, `TK B`, `1 SD`, `2 SD`).
  - Konfigurasi papan: ukuran `5×5`, `8×8`, `10×10`; toggle mini-game; timer `Off / 30s / 60s`.
- **Papan Trick or Answer**
  - Sistem koordinat sesuai PRD: kolom angka `1..N` dari kiri, baris huruf `A..` dari bawah, start `A1` (kiri-bawah) dengan lintasan zig-zag (*boustrophedon*).
  - 4 jenis kotak: **Kotak Tantangan** (~60%), **Tangga Pintar** (~15%), **Kotak Kejutan** (~15%), **Kotak Istirahat** (~10%).
  - Lempar dadu, animasi langkah, +1 bintang saat benar, mundur 1 kotak saat salah, tangga butuh 2 soal beruntun, kartu kejutan (maju/mundur/tukar posisi/lempar lagi).
  - Kondisi menang: mencapai kotak akhir. Layar akhir dengan podium 1–3 dan lencana spesial.
- **15 Mini-Game**: Kebun Binatang Pintar, Kasir Cilik, Petualangan Doa, Ayo Berwudhu, Belajar Sholat, Aku Anak Baik, Labirin Pintar, Susun Kata, Studio Mewarnai, Jam & Waktu Ceria, Pahlawan Sampah, Kenali Nusantara, Detektif Pola & Bentuk, Tubuhku Sehat, Tebak Suara & Alat Musik.
- **4 Game Katalog V2 (sudah bisa dimainkan)**: **Petualangan Kereta Nusantara** (jelajah peta stasiun, pilih Jalur Aman/Ekspres), **Pasar Raya Ceria** (belanja sesuai daftar + Bank Mini), **Kebun Ajaib Dangde** (rawat kebun bersama, tanpa kalah, untuk 1–3 tahun), dan **Benteng Juara** (rebut wilayah heksagon lewat duel kuis cepat). Semuanya memakai ulang 15 mini-game di atas.
- **Audio & Aksesibilitas**: narasi otomatis Bahasa Indonesia — memakai aset MP3 lokal bila tersedia, jika tidak memakai TTS perangkat (Web Speech API) — tombol *Ulangi Suara*, efek suara lembut (tanpa buzzer keras), toggle suara.
- **Online multi-perangkat**: server otoritatif untuk giliran, dadu, dan papan; mini-game dijalankan di perangkat pemain aktif.
- **Bisa dimainkan offline (PWA)**: setelah dibuka sekali, mode *Main Bersama* berjalan tanpa internet.
- **Privasi**: tanpa pelacak iklan pihak ketiga, tanpa akun, tanpa data pribadi (mode tamu/lokal).

---

## 🚀 Menjalankan lokal (dev)

Butuh **Node.js ≥ 18**.

Cara tercepat dengan skrip:

```bash
chmod +x run-local.sh
./run-local.sh          # pasang dependency (bila perlu) + jalankan server
# buka http://localhost:8080
```

Atau manual:

```bash
npm install
npm start
# buka http://localhost:8080
```

### Perintah `run-local.sh`

```bash
./run-local.sh start    # pasang deps + jalankan server        [default]
./run-local.sh dev      # mode auto-reload (node --watch)
./run-local.sh install  # hanya pasang dependencies
./run-local.sh stop     # hentikan server di port tersebut
./run-local.sh help     # bantuan
```

Ganti port / bind address:

```bash
PORT=3000 ./run-local.sh
HOST=127.0.0.1 PORT=8080 ./run-local.sh start
```

---

## 📱 Optimasi iPad & Tablet

Platform dioptimalkan untuk dimainkan di iPad (dan tablet/HP pada umumnya):

- **Layout papan 2 kolom** di layar lebar (tablet landscape / desktop): papan besar di kiri, panel kontrol + skor di kanan — semuanya terlihat tanpa menggeser layar.
- **Papan selalu persegi & pas layar**: ukuran dibatasi tinggi viewport (`svh`) sehingga tidak terpotong atau gepeng di orientasi mana pun.
- **Target sentuh besar** (min. 48–64px) mengikuti panduan aksesibilitas anak (PRD: min `64x64px`).
- **Perilaku sentuh native**: `touch-action: manipulation` (tanpa zoom dobel-ketuk), tanpa seleksi teks / menu long-press, dan *hover* dimatikan di perangkat sentuh agar tidak "nyangkut".
- **Safe-area aware**: padding mengikuti `env(safe-area-inset-*)` untuk iPad berponi/rounded corner.
- **Modal** mengisi layar dan scroll di dalamnya tanpa menggeser halaman; latar belakang dikunci saat modal terbuka.
- **Bisa dipasang (PWA)**: buka di Safari → **Bagikan → Tambahkan ke Layar Utama**. Aplikasi berjalan *full-screen* dengan ikon sendiri.
- Menghormati preferensi **Reduce Motion** pengguna.

Ikon PWA dapat dibuat ulang dengan:

```bash
node scripts/generate-icons.mjs   # menulis public/icons/*.png
```

---

## 📴 Main Offline (tanpa internet)

Aplikasi bisa dimainkan **tanpa koneksi internet** berkat *Service Worker* bawaan (PWA) — tanpa dependency atau build tambahan.

- **Mode *Main Bersama* (pass-and-play) berjalan 100% offline** — seluruh logika papan, dadu, dan mini-game ada di perangkat.
- **Mode *Ruang Online* tetap butuh server** (WebSocket), karena memang untuk beberapa perangkat sekaligus.

Cara kerja: saat pertama kali dibuka, semua berkas aplikasi (HTML, CSS, JS, ikon) disimpan di cache perangkat. Setelah itu aplikasi tetap terbuka dan berjalan walau tanpa internet.

> **Penting — syarat HTTPS.** Service Worker hanya aktif di **HTTPS** atau **`http://localhost`**. Di `http://<IP-server>:8080` (HTTP biasa) service worker tidak aktif: aplikasi tetap jalan, tetapi tetap butuh server. Untuk pengalaman offline di iPad/HP, akses lewat HTTPS (lihat reverse proxy di bawah).

Regenerasi daftar cache setelah mengubah/menambah berkas di `public/`:

```bash
npm run sw    # menulis ulang public/sw.js
```

> Saat mengembangkan lokal, cache bisa membuat perubahan "terlambat" muncul (satu kali muat ulang). Bila perlu, bersihkan service worker di **DevTools → Application → Service Workers → Unregister**, atau centang **Bypass for network**.

---

## 🐳 Deploy dengan Docker (server kamu)

Cara termudah — cukup jalankan `deploy.sh`:

```bash
chmod +x deploy.sh
./deploy.sh           # build image + jalankan container (default port 8090)
```

Lalu buka `http://<IP-server-kamu>:8090`.

> Port default Docker adalah **8090** (bukan 8080) supaya tidak bentrok dengan server dev lokal (`npm start` / `run-local.sh`) yang default di `8080`.

### Port otomatis (tidak bentrok)

`deploy.sh` mencari **port host yang bebas** secara otomatis. Kalau port yang diminta
(default `8090`) sedang dipakai server lain, script akan memilih port berikutnya yang kosong
(mis. `8091`) dan menampilkannya di ringkasan deploy — jadi tidak pernah gagal karena
"port already allocated".

```bash
./deploy.sh port              # lihat saja port bebas yang akan dipakai (tanpa deploy)
./deploy.sh up                # pakai 8090, atau port bebas berikutnya
HOST_PORT=80 ./deploy.sh up   # mulai dari port 80
AUTO_PORT=false ./deploy.sh up   # jangan auto-ganti: gagal jika port terpakai
```

Perintah `health`/`status`/`logs` otomatis tahu port yang sedang dipakai container.

### Perintah lain

```bash
./deploy.sh up        # build & (re)start container        [default]
./deploy.sh rebuild   # build ulang tanpa cache & restart
./deploy.sh down      # hentikan & hapus container
./deploy.sh restart   # restart container
./deploy.sh logs      # lihat log (tail)
./deploy.sh status    # status container + health
./deploy.sh health    # cek endpoint /healthz
./deploy.sh port      # tampilkan port host yang akan dipakai
./deploy.sh shell     # masuk ke dalam container
./deploy.sh clean     # hapus container + image
```

### Variabel konfigurasi

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `HOST_PORT` | `8090` | Port host yang diinginkan (auto-ganti jika terpakai) |
| `AUTO_PORT` | `true` | `true`: cari port bebas berikutnya; `false`: gagal jika terpakai |
| `PORT_SCAN_LIMIT` | `50` | Berapa port yang dicoba saat auto-ganti |
| `HOST_BIND` | *(kosong = semua interface)* | Mis. `127.0.0.1` untuk hanya localhost |
| `CONTAINER_PORT` | `8090` | Port aplikasi di dalam container |
| `IMAGE_NAME` | `dangde-games-studio` | Nama image |
| `IMAGE_TAG` | `latest` | Tag image |
| `CONTAINER_NAME` | `dangde-games-studio` | Nama container |
| `RESTART_POLICY` | `unless-stopped` | Kebijakan restart Docker |
| `ENV_FILE` | *(kosong)* | Path file env opsional (`--env-file`) |
| `DOCKER_NETWORK` | *(kosong)* | Attach ke network Docker yang sudah ada |

Contoh:

```bash
ENV_FILE=.env HOST_PORT=3000 RESTART_POLICY=always ./deploy.sh up
HOST_BIND=127.0.0.1 ./deploy.sh up   # hanya bisa diakses dari localhost
```

> Catatan: expose ke publik tetap disarankan lewat reverse proxy (Nginx/Caddy) dengan HTTPS,
> bukan langsung membuka port aplikasi ke internet.

### Alternatif: Docker Compose

```bash
HOST_PORT=8090 docker compose up -d --build
docker compose logs -f
docker compose down
```

### Setelah deploy (reverse proxy / HTTPS)

Aplikasi berjalan sebagai HTTP biasa di `HOST_PORT`. Untuk produksi, letakkan di belakang reverse proxy seperti **Nginx** atau **Caddy** dan aktifkan HTTPS.

- Penting: WebSocket (mode *Ruang Online*) harus di-proxy. Contoh Nginx:

```nginx
location / {
    proxy_pass http://127.0.0.1:8090;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

- Caddy (otomatis HTTPS + WebSocket):

```
gamestudio.contoh.com {
    reverse_proxy 127.0.0.1:8090
}
```

---

## 🧱 Struktur Proyek

```
server.js                 # Static server + WebSocket rooms (Node)
Dockerfile                # Image produksi (node:20-alpine, non-root)
docker-compose.yml        # Jalankan via compose
deploy.sh                 # Skrip deploy Docker satu-perintah
run-local.sh              # Jalankan lokal tanpa Docker
public/
  index.html
  manifest.webmanifest     # Metadata PWA (nama, ikon, standalone)
  sw.js                    # Service worker offline (di-generate: npm run sw)
  icons/                   # Ikon PWA / apple-touch-icon (PNG)
  audio/                   # Narasi & SFX lokal (MP3) + musik latar (music/); lihat audio/README.md
  css/styles.css
  css/macro-games.css      # Gaya untuk layar macro-game (V2)
  js/
    app.js                # Router & shell aplikasi (peta SCREENS)
    engine.js             # Game engine bersama (dipakai browser & server)
    ui.js                 # Helper DOM, modal, toast
    audio.js              # Narasi (aset lokal -> TTS id-ID) + SFX WebAudio + musik latar (putar/duck/toggle)
    audioAssets.js        # Pemutar aset lokal (voice, sfx, dan lagu latar)
    audioAssetManifest.js # Peta id -> /audio/*.mp3|.m4a (di-generate: npm run audio:generate)
    musicAssets.js        # Peta id -> /audio/music/* (di-generate: npm run music:generate)
    net.js                # Klien WebSocket
    data/minigames.js     # Registry 15 mini-game
    minigames/            # Implementasi 15 mini-game + common helper
    screens/              # home, sandbox, board, end + macro/ (4 game V2 + 3 game Main Sendiri)
scripts/
  generate-icons.mjs      # Generator ikon PWA (tanpa dependency)
  generate-audio-assets.mjs  # Generator narasi lokal (gratis: gTTS/macOS say; ElevenLabs opsional)
  fetch-sfx.mjs           # Unduh 6 efek suara Tebak Suara dari Wikimedia -> public/audio/sfx/ (npm run sfx:fetch)
  generate-music.mjs      # Generator musik latar offline (synth JS -> m4a; npm run music:generate)
  generate-sw.mjs         # Generator precache service worker (offline)
  smoke.mjs               # Uji asap DOM dengan jsdom (dev)
docs/
  mvp-plan.md             # PRD asli (sumber kebutuhan produk)
  mini-games/trick-or-answer/   # 1 dokumen .md per mini-game + README (indeks)
  catalog-games/          # 1 dokumen .md per kartu katalog beranda + README
```

### Arsitektur singkat

- `engine.js` bebas DOM sehingga dipakai **dua-duanya**: di browser untuk *pass-and-play*, dan di Node.js untuk mode online (server memegang aturan giliran/dadu/papan).
- Di mode online, server mengirim *snapshot* (`view()`) via WebSocket; setiap klien mencerminkan state dan hanya pemain aktif yang menjalankan mini-game lalu mengirim hasil.

---

## 🔌 Environment Variables

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `PORT` | `8080` | Port aplikasi untuk `npm start` / `run-local.sh` (Docker memakai `8090`) |
| `HOST` | `0.0.0.0` | Bind address |

Endpoint health: `GET /healthz` → `ok`.

---

## 🧑💻 Untuk pengembang & agent

Handover lengkap ada di **`.agents/`** dan aturan singkat di **`AGENTS.md`** (root).

- **`.agents/README.md`** — cara pakai & workflow skill.
- **`.agents/HANDOVER.md`** — arsitektur, peta file, cara memperluas & verifikasi.
- **`AGENTS.md`** — aturan wajib (tanpa build step, 1 dependency, konten Bahasa Indonesia, iPad-first).
- **`docs/`** — dokumen produk: `mvp-plan.md` (PRD) dan 1 dokumen `.md` per mini-game (`mini-games/trick-or-answer/`) maupun per kartu katalog (`catalog-games/`).

Ada 2 skill bawaan untuk menambah konten dengan mudah (isi template → agent yang kerjakan):

| Skill | Panggil | Fungsi |
| --- | --- | --- |
| Create Mini-Game | `@create-minigame` | Tambah mini-game pembelajaran (kotak tantangan) |
| Create Catalog Game | `@create-catalog-game` | Tambah kartu game di katalog beranda |

Alur: panggil skill → dibuatkan template di `docs/` → kamu isi → panggil lagi → agent mengimplementasikan.

Untuk developer:

```bash
# Uji asap (render semua layar + mini-game)
npm install --no-save jsdom && node scripts/smoke.mjs

# Regenerasi ikon PWA
npm run icons

# Regenerasi narasi lokal (GRATIS, tanpa kunci API)
# gtts = Google Translate TTS (default, butuh internet); say = macOS offline
# hasilkan MP3 + peta id, lalu: npm run sw
npm run audio:generate
# npm run audio:generate -- --provider=say          # suara Damayanti, offline (macOS)
# ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... npm run audio:generate -- --provider=elevenlabs --sounds

# Unduh efek suara Tebak Suara (GRATIS, dari Wikimedia Commons; butuh macOS afconvert)
# Butuh: node scripts/generate-audio-assets.mjs --manifest-only  lalu  npm run sw
npm run sfx:fetch

# Regenerasi musik latar (GRATIS, offline, tanpa kunci API)
# Synth JS murni -> WAV -> m4a (macOS afconvert), lalu: npm run sw
npm run music:generate

# Regenerasi daftar cache service worker (offline)
npm run sw
```

---

## 📝 Catatan / Batasan MVP

- Audio narasi bersifat **hibrida**: aplikasi memakai aset MP3 narasi lokal (`public/audio/`) bila ada, dan otomatis **jatuh ke Web Speech API** bawaan browser bila belum ada. **Hanya satu suara bicara pada satu waktu** — narasi baru selalu menghentikan narasi sebelumnya (baik aset maupun TTS), jadi tidak tumpang tindih. Ketersediaan suara Bahasa Indonesia bergantung pada perangkat/OS; jika tidak ada, teks tetap dibacakan dengan suara default. Narasi terekam dibuat **gratis** dengan `npm run audio:generate` (default: Google Translate TTS tanpa kunci; `-- --provider=say` = suara Indonesia bawaan macOS, offline; ElevenLabs tetap opsional). Tinjau hasilnya, lalu `npm run sw`.
- **Efek suara asli** untuk mini-game *Tebak Suara & Alat Musik* (kucing, kereta, katak, hujan, angklung, gitar) kini berupa klip pendek terekam di `public/audio/sfx/`, bukan suara narator membaca "miaw-miaw". Diunduh **gratis** dari Wikimedia Commons dengan `npm run sfx:fetch` (butuh `afconvert` macOS), lalu `node scripts/generate-audio-assets.mjs --manifest-only` dan `npm run sw`. Kredit/lisensi tiap klip ada di `public/audio/sfx/CREDITS.md` (umumnya CC0; klip *angklung* CC BY-SA 3.0).
- **Musik latar** ceria bergaya kuis anak diputar di seluruh aplikasi (beranda dan semua permainan), otomatis **mengecil saat narasi** bicara, dan bisa dimatikan lewat tombol **🎵** di bar atas atau menu **☰** (pilihannya diingat di perangkat). Lagu ini di-*generate* **gratis & offline** (synth JavaScript murni, tanpa dependensi) dengan `npm run music:generate` menjadi `public/audio/music/` — ganti melodi/BPM lewat skrip itu, lalu `npm run sw`. Musik mulai setelah sentuhan pertama (kebijakan autoplay browser).
- **Tampilan** kini memakai bahasa desain yang lebih tenang dan lapang: token warna/jarak/gerak ada di `:root` (warna utama teal `#2f8f7b`, aksen terakota `#e08a5f`), dengan bilah atas **lengket (sticky)**, transisi halus saat berpindah layar, kartu yang muncul **bertahap**, serta modal yang memudar saat dibuka/ditutup. Semua animasi otomatis dimatikan bila perangkat memilih *reduced motion*. Sesuaikan tampilan dari blok **"Calm refresh"** di akhir `public/css/styles.css`.
- Room online disimpan **in-memory** (hilang saat container restart) dan belum ada fitur reconnect. Untuk produksi multi-instance, tambahkan sticky session atau store eksternal.
- Tujuh game katalog kini **playable**: empat game V2 (Kereta Nusantara, Pasar Raya Ceria, Kebun Ajaib, Benteng Juara) dan tiga game **Main Sendiri** (Teman Kiko, Petualangan Pulau Bintang, Misi Harian Detektif Cilik — progres disimpan lokal). Tiga kartu lain (Kebun Binatang Pintar, Susun Kata, Studio Mewarnai) masih "segera hadir" — kontennya sudah ada sebagai mini-game di dalam *Trick or Answer*.
