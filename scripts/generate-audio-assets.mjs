/**
 * Generate the local narration (and, optionally, sound effects).
 *
 * This is a build-time task. It never runs in the browser and never ships a
 * provider key to children. Review generated files before committing them.
 *
 * Providers (choose with --provider):
 *   gtts        (default) free, no key, any OS  -> public/audio/voice/<id>.mp3
 *   say         free, offline, macOS only       -> public/audio/voice/<id>.m4a
 *   elevenlabs  paid, needs a key               -> public/audio/voice/<id>.mp3
 *
 * Lines may be Indonesian or Arabic. Arabic lines (the doa) are read by an
 * Arabic voice so the recitation is correct; per-provider voice mapping below.
 *
 * Usage:
 *   npm run audio:generate                     # free (Google Translate TTS)
 *   npm run audio:generate -- --provider=say   # free + offline on macOS
 *   npm run audio:generate -- --slow           # gtts: slower, clearer narration
 *   npm run audio:generate -- --only=greetHome # regenerate only some ids (comma-separated)
 *   ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... npm run audio:generate -- --provider=elevenlabs --sounds
 *   npm run audio:generate -- --manifest-only  # refresh audioAssetManifest.js from files on disk (no download)
 *   npm run sw
 *
 * Sound effects are bundled as short local recordings by scripts/fetch-sfx.mjs
 * (`npm run sfx:fetch`). The ElevenLabs provider can also synthesise them with
 * --sounds. Either way, run this script (or --manifest-only) afterwards so the
 * generated manifest lists them; without any sfx the games use their built-in
 * WebAudio/voice fallbacks.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DOA } from '../public/js/data/doa.js';
import { speechKey, speechSlug, speechPlain } from '../public/js/data/speechKey.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const VOICE_DIR = path.join(ROOT, 'public', 'audio', 'voice');
const SOUND_DIR = path.join(ROOT, 'public', 'audio', 'sfx');
const MANIFEST = path.join(ROOT, 'public', 'js', 'audioAssetManifest.js');

const args = process.argv.slice(2);
const flag = (name, dflt = null) => {
  const hit = args.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return dflt;
  const eq = hit.indexOf('=');
  return eq === -1 ? true : hit.slice(eq + 1);
};

const PROVIDER = String(flag('provider', 'gtts')).toLowerCase();
const VOICE_OVERRIDE = flag('voice', null); // --voice forces one voice for every language
const SLOW = Boolean(flag('slow', false));
const WITH_SOUNDS = Boolean(flag('sounds', false));
const ONLY = flag('only', null); // --only=a,b → regenerate a subset of narration ids
const DRY = Boolean(flag('dry', false)); // --dry → print what would be generated, write nothing
const MANIFEST_ONLY = Boolean(flag('manifest-only', false)); // --manifest-only → refresh the manifest from local files only (no network)
const EXT = { gtts: 'mp3', say: 'm4a', elevenlabs: 'mp3' }[PROVIDER];
if (!EXT) {
  console.error(`Unknown --provider "${PROVIDER}". Use one of: gtts, say, elevenlabs.`);
  process.exit(1);
}

/** Per-language voice for the offline macOS provider. */
const SAY_VOICES = { id: 'Damayanti', ar: 'Majed' };

/** Fixed Indonesian narration ids used across the game (see audio.narrate). */
const VOICE_LINES = {
  // shared feedback / outcomes
  correct: 'Hebat! Jawabanmu benar!',
  tryAgain: 'Hampir benar. Coba lagi ya!',
  greatJob: 'Bagus sekali! Kamu pintar!',
  yourTurn: 'Sekarang giliran kamu!',
  timeUp: 'Waktunya habis. Tidak apa-apa, coba lagi nanti ya.',
  listen: 'Dengarkan baik-baik, lalu pilih jawabanmu.',
  cleanEarth: 'Hore! Bumi jadi bersih. Terima kasih, pahlawan sampah!',
  mazeWin: 'Hore! Kelinci menemukan wortelnya!',
  colorWin: 'Hebat! Gambarmu sudah selesai dan cantik!',
  wordWin: 'Hebat! Kamu berhasil menyusun katanya!',
  // fixed mini-game prompts
  promptTebakSuara: 'Dengarkan suara ini, lalu pilih gambar yang tepat.',
  promptTubuhSehatMakanan: 'Pilih makanan yang baik untuk bekal sehat!',
  promptPolaBentuk: 'Perhatikan polanya. Bentuk apa yang paling tepat untuk mengisi tanda tanya?',
  promptJamWaktu: 'Lihat jamnya baik-baik. Jarum jam menunjukkan pukul berapa?',
  promptKebunBanding: 'Kandang mana yang lebih banyak hewannya?',
  promptNusantaraBendera: 'Apa warna bendera Indonesia?',
  promptNusantaraAlat: 'Gambar ini adalah alat musik apa?',
  promptSholat: 'Gerakan sholat apa ini? Perhatikan gambarnya baik-baik.',
  promptSholatUrut: 'Urutkan gerakan sholat dengan benar.',
  promptWudhu: 'Susun langkah-langkah wudhu dengan urutan yang benar. Mulai dari niat sampai membasuh kaki.',
  promptPahlawanSampah: 'Jadilah pahlawan sampah. Pilih barang, lalu pilih tempat sampah yang tepat.',
  promptLabirin: 'Bantu kelinci menemukan wortel. Gunakan tombol arah atas, bawah, kiri, atau kanan.',
  // screen greetings
  greetHome: 'Halo teman Dangde! Selamat datang di Dangde Games Studio! Ayo pilih usia pemain, lalu tekan mulai petualangan!',
  greetHomeListen: 'Halo teman Dangde! Selamat datang! Pilih permainan yang kamu suka, lalu kita bermain sambil belajar!',
  greetMenu: 'Halo teman Dangde! Pilih mulai permainan untuk memulai petualanganmu.',
  greetSandbox: 'Mari siapkan petualanganmu. Pilih cara bermain, pemain, lalu ukuran papan yang kamu suka.',
  // macro-game introductions
  introKiko: 'Ayo adopsi hewan peliharaan! Rawat dia dengan makan, mandi, bermain, dan istirahat.',
  introDetektif: 'Selamat datang di kantor Detektif Cilik! Ada tiga misi menantimu hari ini.',
  introPulauBintang: 'Selamat datang, penjelajah cilik! Kembalikan bintang cahaya ke enam pulau.',
  introKereta: 'Petualangan Kereta Nusantara! Pilih mode dan panjang rute, lalu tekan gas!',
  introKebunAjaib: 'Selamat datang di Kebun Ajaib! Sentuh tempat yang menyala, lalu rawat bersama-sama.',
  introPasar: 'Pasar Raya Ceria! Lengkapi daftar belanjamu dan jangan lupa mampir ke Bank Mini ya.',
  introBenteng: 'Benteng Juara! Jawab kuis cepat untuk merebut wilayah dari lawan.',
};

/** Arabic recitation lines — sourced from the shared doa data so it never drifts. */
const ARABIC_LINES = Object.fromEntries(DOA.map((d) => [d.id, d.arabic]));

/** Real-world sound ids (tebakSuara). Bundled as short recordings by
 *  scripts/fetch-sfx.mjs (see public/audio/sfx/CREDITS.md); the ElevenLabs
 *  provider can also synthesise them with --sounds. */
const SOUND_PROMPTS = {
  cat: 'A single friendly domestic cat meowing twice, clean close recording, no music.',
  train: 'A cheerful child-friendly train whistle and distant railway rhythm, no music.',
  frog: 'A single friendly frog croaking near a pond, clean recording, no music.',
  rain: 'Gentle rain falling with a soft distant rumble, calming, no music.',
  angklung: 'A short bright Indonesian angklung musical phrase, clean isolated instrument, no music bed.',
  guitar: 'A short warm acoustic guitar strum, clean isolated instrument, no music bed.',
};

/** Fixed spoken lines that should always play from a recording, never device TTS.
 *  Data-driven sets are read from the app modules so their text can't drift.
 *  Lines that embed a runtime number or player name are intentionally excluded —
 *  those still fall back to TTS (see public/audio/README.md). */
async function collectSpeechLines() {
  const lines = [];
  const add = (...xs) => { for (const x of xs) if (typeof x === 'string' && x.trim()) lines.push(x); };
  const tryImport = async (p) => {
    try { return await import(p); } catch (e) { console.warn(`⚠ speech source skipped: ${p} (${e.message})`); return null; }
  };

  // Hand-written UI / feedback lines that no data module owns.
  add(
    'Suara dinyalakan',
    'Kotak istirahat. Aman!',
    'Tidak apa-apa, coba lagi ya!',
    'Tidak apa-apa, coba sekali lagi ya!',
    'Waktu habis!',
    'Waktu habis. Ayo coba lagi ya!',
    'Hore! Kereta keluarga sampai tujuan bersama!',
    'Hore! Pesta kebun ajaib! Semua sudah dirawat!',
    ...Array.from({ length: 6 }, (_, i) => `Dadu ${i + 1}`),   // board die result
    ...Array.from({ length: 4 }, (_, i) => `Putar ${i + 1}`),  // Pasar spin result
  );

  const engine = await tryImport('../public/js/engine.js');
  engine?.TRICKS?.forEach((t) => add(t.text));

  const tebak = await tryImport('../public/js/minigames/tebakSuara.js');
  tebak?.SOUNDS?.forEach((s) => add(s.sound));

  const kata = await tryImport('../public/js/minigames/kata.js');
  if (kata) {
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') add(kata.soundOf(ch));
    kata.WORDS?.forEach((w) => add(
      `Susun kata. Kata ini adalah ${w.w}.`,
      `Kata ini adalah ${w.w}. Huruf apa yang hilang?`,
    ));
  }

  const mewarnai = await tryImport('../public/js/minigames/mewarnai.js');
  if (mewarnai) {
    mewarnai.COLORS?.forEach((c) => add(c.name));
    const promptFor = (regions) => `Warnai sesuai perintah: ${regions.map((r) => `${r.target} (${mewarnai.regionLabel(r.id)})`).join(', ')}!`;
    mewarnai.SCENES?.forEach((s) => add(promptFor(s.regions), promptFor(s.regions.slice(0, 3))));
  }

  const wudhu = await tryImport('../public/js/minigames/wudhu.js');
  wudhu?.STEPS?.forEach((s) => add(s.label));

  const sholat = await tryImport('../public/js/minigames/sholat.js');
  sholat?.POSTURES?.forEach((p) => add(p.name));

  const kebun = await tryImport('../public/js/minigames/kebun.js');
  kebun?.ANIMALS?.forEach((a) => add(`Ada berapa ${a.name} di kandang ini?`));

  const tubuh = await tryImport('../public/js/minigames/tubuhSehat.js');
  tubuh?.SENSES?.forEach((s) => add(`Untuk mengenali ${s.thing}, kita memakai apa?`));

  const pola = await tryImport('../public/js/minigames/polaBentuk.js');
  pola?.SHAPES?.forEach((s) => add(`${s.object} berbentuk apa?`));

  const nus = await tryImport('../public/js/minigames/nusantara.js');
  nus?.CULTURE?.forEach((c) => add(`${c.name} berasal dari daerah mana?`));

  const jam = await tryImport('../public/js/minigames/jamWaktu.js');
  jam?.ROUTINES?.forEach((r) => add(`Saat ${r.time}, kegiatan apa yang cocok?`));

  DOA.forEach((d) => add(`Doa apa yang kita baca ${d.situation}?`));
  const doa = await tryImport('../public/js/minigames/doa.js');
  doa?.PHRASES?.forEach((p) => add(`Lengkapi doa ini. ${p.start}`));

  const anak = await tryImport('../public/js/minigames/anakBaik.js');
  anak?.SCENARIOS?.forEach((s) => add(`${s.text} ${s.question}`, s.good, ...s.bad));

  // Kasir: the fixed "which note is this?" prompt for each denomination asked.
  const rpId = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
  [1000, 2000, 5000, 10000].forEach((v) => add(`Pilih uang ${rpId(v)}!`));

  const kiko = await tryImport('../public/js/screens/macro/kiko.js');
  if (kiko) {
    kiko.PRAISE?.forEach((x) => add(x));
    kiko.PETS?.forEach((p) => {
      add(`Hore! ${p.short} senang. Kamu dapat ${kiko.REWARD} koin bintang!`);
      kiko.SHOP?.forEach((it) => add(`${it.name} untuk ${p.short}!`));
    });
  }

  const kereta = await tryImport('../public/js/screens/macro/kereta.js');
  kereta?.LANDMARKS?.forEach((l) => add(`${l.name}. ${l.fact}`));

  const kebunAjaib = await tryImport('../public/js/screens/macro/kebunAjaib.js');
  kebunAjaib?.PRAISE?.forEach((x) => add(x));

  const pasar = await tryImport('../public/js/screens/macro/pasar.js');
  pasar?.STALLS?.forEach((s) => add(`Di ${s.name} belum ada barang di daftarmu.`));

  const pulau = await tryImport('../public/js/screens/macro/pulauBintang.js');
  if (pulau) {
    pulau.ISLANDS?.forEach((i) => add(`Hebat! Kamu mengalahkan bos ${i.guardian}!`));
    for (let l = 1; l <= 5; l += 1) {
      for (let stars = 1; stars <= 3; stars += 1) add(`Level ${l} selesai! Kamu dapat ${stars} bintang.`);
    }
  }

  // De-duplicate by normalized key, keeping the first occurrence's wording.
  const seen = new Set();
  return lines.filter((t) => {
    const k = speechKey(t);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const SPEECH_LINES = await collectSpeechLines();

const LINES = [
  ...Object.entries(VOICE_LINES).map(([id, text]) => ({ id, text, lang: 'id' })),
  ...Object.entries(ARABIC_LINES).map(([id, text]) => ({ id, text, lang: 'ar' })),
];

// ---------------------------------------------------------------- providers

/** Split text into the <=200 char pieces the public gTTS endpoint accepts. */
function chunk(text, max = 190) {
  const out = [];
  let cur = '';
  for (const word of text.split(/\s+/)) {
    if (cur && (cur + ' ' + word).length > max) { out.push(cur); cur = word; }
    else cur = cur ? `${cur} ${word}` : word;
  }
  if (cur) out.push(cur);
  return out.length ? out : [text];
}

/** Free, no key, any OS. Unofficial Google Translate TTS endpoint. */
async function gtts(text, lang) {
  const buffers = [];
  for (const part of chunk(text)) {
    const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob'
      + `&tl=${lang}&ttsspeed=${SLOW ? 0.7 : 1}&q=${encodeURIComponent(part)}`;
    // The endpoint occasionally rate-limits a long build; retry with backoff.
    let res = null;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Dangde Games Studio build script)' } });
      if (res.ok) break;
      await sleep(400 * (attempt + 1));
    }
    if (!res || !res.ok) throw new Error(`gTTS ${res && res.status} ${res && res.statusText}`);
    buffers.push(Buffer.from(await res.arrayBuffer()));
  }
  return Buffer.concat(buffers);
}

/** Free, offline, macOS only. Uses the built-in per-language voice. */
function sayToFile(text, outFile, lang) {
  if (process.platform !== 'darwin') throw new Error('--provider=say requires macOS');
  const voice = VOICE_OVERRIDE || SAY_VOICES[lang] || SAY_VOICES.id;
  const tmp = path.join(os.tmpdir(), `dangde-tts-${process.pid}-${Date.now()}.aiff`);
  try {
    execFileSync('say', ['-v', voice, '-o', tmp, text], { stdio: 'inherit' });
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', tmp, outFile], { stdio: 'inherit' });
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

/** Paid, needs a key. Optional provider retained for high-quality voices. */
async function elevenlabs(url, body) {
  const key = process.env.ELEVENLABS_API_KEY;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`);
  return Buffer.from(await response.arrayBuffer());
}

// -------------------------------------------------------------------- main

if (!MANIFEST_ONLY && PROVIDER === 'elevenlabs' && (!process.env.ELEVENLABS_API_KEY || !process.env.ELEVENLABS_VOICE_ID)) {
  console.error('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID before generating audio.');
  process.exit(1);
}

fs.mkdirSync(VOICE_DIR, { recursive: true });
fs.mkdirSync(SOUND_DIR, { recursive: true });

if (DRY) {
  console.log(`DRY RUN — provider "${PROVIDER}".`);
  console.log(`  narration ids : ${LINES.length}`);
  console.log(`  fixed lines   : ${SPEECH_LINES.length}`);
  SPEECH_LINES.forEach((t) => console.log(`    · ${speechSlug(t)}  ←  ${t}`));
  process.exit(0);
}

const onlyIds = ONLY ? new Set(String(ONLY).split(',').map((s) => s.trim()).filter(Boolean)) : null;
if (onlyIds) {
  const known = new Set([...LINES.map((l) => l.id), ...SPEECH_LINES.map((t) => speechKey(t)), ...SPEECH_LINES.map((t) => speechSlug(t))]);
  const unknown = [...onlyIds].filter((id) => !known.has(id));
  if (unknown.length) { console.error(`--only has unknown id(s): ${unknown.join(', ')}`); process.exit(1); }
}

if (MANIFEST_ONLY) console.log('Manifest-only run: rebuilding audioAssetManifest.js from the files already on disk (no download).');
else console.log(`Generating ${onlyIds ? onlyIds.size : LINES.length} of ${LINES.length} narration lines with provider "${PROVIDER}"…`);

const voiceAssets = {};
for (const { id, text, lang } of LINES) {
  // Keep the manifest complete even on a partial (--only) run.
  voiceAssets[id] = `/audio/voice/${id}.${EXT}`;
  if (MANIFEST_ONLY) continue;
  if (onlyIds && !onlyIds.has(id)) continue;
  const out = path.join(VOICE_DIR, `${id}.${EXT}`);
  if (PROVIDER === 'gtts') fs.writeFileSync(out, await gtts(text, lang));
  else if (PROVIDER === 'say') sayToFile(text, out, lang);
  else fs.writeFileSync(out, await elevenlabs(
    `https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVENLABS_VOICE_ID}?output_format=mp3_44100_128`,
    { text, model_id: 'eleven_multilingual_v2', language_code: lang, voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true } },
  ));
  console.log(`✔ ${lang} voice: ${id}`);
}

// ---- Real-world sound effects (public/audio/sfx) --------------------------
// Bundled from Wikimedia Commons by scripts/fetch-sfx.mjs (credited in
// public/audio/sfx/CREDITS.md); the ElevenLabs provider can also synthesise
// them with --sounds. Any file already on disk is listed, so the manifest
// stays in sync whether the clips were fetched or generated.
const soundAssets = {};
if (WITH_SOUNDS && !MANIFEST_ONLY) {
  if (PROVIDER !== 'elevenlabs') {
    console.log('ℹ --sounds needs --provider=elevenlabs; leaving the bundled sfx/ files in place.');
  } else {
    for (const [id, text] of Object.entries(SOUND_PROMPTS)) {
      const out = path.join(SOUND_DIR, `${id}.mp3`);
      fs.writeFileSync(out, await elevenlabs(
        'https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',
        { text, model_id: 'eleven_text_to_sound_v2', duration_seconds: 2.5 },
      ));
      fs.rmSync(path.join(SOUND_DIR, `${id}.m4a`), { force: true }); // avoid a stale duplicate
      console.log(`✔ sound: ${id}`);
    }
  }
}
for (const id of Object.keys(SOUND_PROMPTS)) {
  const ext = ['m4a', 'mp3', 'wav'].find((e) => fs.existsSync(path.join(SOUND_DIR, `${id}.${e}`)));
  if (ext) soundAssets[id] = `/audio/sfx/${id}.${ext}`;
}
const missingSounds = Object.keys(SOUND_PROMPTS).filter((id) => !soundAssets[id]);
if (missingSounds.length) {
  console.log(`ℹ No bundled sfx for: ${missingSounds.join(', ')} — those keep the voice/WebAudio fallback. Run: node scripts/fetch-sfx.mjs`);
}

// -------- Fixed spoken lines (keyed by text, see public/js/data/speechKey.js) ----
// These let the app play a recording for any fixed line without a per-call-site id.
const speechAssets = {};
if (!MANIFEST_ONLY) console.log(`Generating ${SPEECH_LINES.length} fixed spoken line(s)…`);
for (const text of SPEECH_LINES) {
  const key = speechKey(text);
  const slug = speechSlug(text);
  speechAssets[key] = `/audio/voice/${slug}.${EXT}`;
  if (MANIFEST_ONLY) continue;
  if (onlyIds && !onlyIds.has(key) && !onlyIds.has(slug)) continue;
  const spoken = speechPlain(text); // strip emoji so providers don't read them
  const out = path.join(VOICE_DIR, `${slug}.${EXT}`);
  if (PROVIDER === 'gtts') fs.writeFileSync(out, await gtts(spoken, 'id'));
  else if (PROVIDER === 'say') sayToFile(spoken, out, 'id');
  else fs.writeFileSync(out, await elevenlabs(
    `https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVENLABS_VOICE_ID}?output_format=mp3_44100_128`,
    { text: spoken, model_id: 'eleven_multilingual_v2', language_code: 'id', voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true } },
  ));
  console.log(`✔ id line: ${slug}`);
  await sleep(120);
}

fs.writeFileSync(
  MANIFEST,
  '// AUTO-GENERATED by scripts/generate-audio-assets.mjs — do not edit by hand.\n'
  + `// Provider: ${PROVIDER}. All paths are local; never add remote URLs here.\n`
  + `export const VOICE_ASSETS = ${JSON.stringify(voiceAssets, null, 2)};\n`
  + `export const SOUND_ASSETS = ${JSON.stringify(soundAssets, null, 2)};\n`
  + `export const SPEECH_ASSETS = ${JSON.stringify(speechAssets, null, 2)};\n`,
);
console.log('✔ audio manifest updated; now run: npm run sw');
