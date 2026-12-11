/**
 * fetch-sfx.mjs — bundle the six short sound effects for the "Tebak Suara &
 * Alat Musik" mini-game.
 *
 * The game plays a real recording for each sound id (cat, train, frog, rain,
 * angklung, guitar); without one it falls back to a spoken onomatopoeia, which
 * is not a real sound. This build-time script downloads small, license-clean
 * recordings from Wikimedia Commons, decodes them with the built-in macOS
 * `afconvert`, trims each to a short, loud, fade-edged clip, and writes
 * `public/audio/sfx/<id>.m4a`. It also (re)writes `public/audio/sfx/CREDITS.md`
 * with the attribution each clip needs.
 *
 * Nothing here runs in the browser or at runtime. Re-run only to refresh a
 * clip; generated files are committed. Afterwards:
 *
 *   node scripts/generate-audio-assets.mjs --manifest-only
 *   npm run sw
 *
 * Usage:
 *   node scripts/fetch-sfx.mjs              # fetch/refresh all six
 *   node scripts/fetch-sfx.mjs cat frog     # only some ids
 *   node scripts/fetch-sfx.mjs --check      # list sources, download nothing
 *
 * Requires macOS `afconvert` (ships with the OS — no external dependency).
 * Sources are CC0 except angklung (CC BY-SA 3.0, credited below).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const OUT_DIR = path.join(ROOT, 'public', 'audio', 'sfx');
const API = 'https://commons.wikimedia.org/w/api.php';
const UA = { 'User-Agent': 'DangdeGamesStudio-sfx/1.0 (local dev build)' };

const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const wanted = args.filter((a) => !a.startsWith('--'));

/**
 * id → source. `window` trims a long recording to a short clip:
 *   { seconds, mode: 'energy' }      pick the loudest window (50% overlap)
 *   { seconds, mode: 'start', at }   take a fixed window starting at `at` seconds
 * With no `window`, the whole (already short) file is kept.
 */
const SOURCES = {
  cat: {
    title: 'File:Meow of a Siamese cat - freemaster2.wav',
    author: 'freemaster2',
    license: 'CC0 1.0',
  },
  train: {
    title: 'File:The horn of a Bluebird railcar.ogg',
    author: 'NIRVAAN222222',
    license: 'CC0 1.0',
  },
  frog: {
    title: 'File:Pig Frogs 10 seconds - 220608 2764.wav',
    author: 'Navydad3',
    license: 'CC0 1.0',
    window: { seconds: 5, mode: 'energy' },
  },
  rain: {
    title: 'File:Light Rain Distant Thunder July 5th 2016.wav',
    author: 'kvgarlic (Freesound)',
    license: 'CC0 1.0',
    window: { seconds: 8, mode: 'start', at: 22 },
  },
  angklung: {
    title: 'File:Manuk dadali (angklung).ogg',
    author: 'Spider9385',
    license: 'CC BY-SA 3.0',
    window: { seconds: 5, mode: 'energy' },
  },
  guitar: {
    title: 'File:Audio files of spanish guitar chords 05.wav',
    author: 'Wilfredo Rodríguez (Wilfredor)',
    license: 'CC0 1.0',
    window: { seconds: 4, mode: 'energy' },
  },
};

const pageUrl = (title) => 'https://commons.wikimedia.org/wiki/' + encodeURI(title.replace(/ /g, '_'));

/** Pick a source we can actually decode: the WAV original, else the MP3 transcode. */
async function sourceUrl(title) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', titles: title,
    prop: 'videoinfo', viprop: 'url|derivatives',
  });
  const res = await fetch(`${API}?${params}`, { headers: UA });
  if (!res.ok) throw new Error(`Commons API ${res.status}`);
  const json = await res.json();
  const page = Object.values(json.query?.pages || {})[0];
  const info = page?.videoinfo?.[0];
  if (!info) throw new Error(`no videoinfo for ${title}`);
  const original = (info.url || '').split('?')[0];
  if (/\.wav$/i.test(original)) return original;
  // afconvert/Browsers can't read Ogg; the MP3 transcode is universally decodable.
  const mp3 = (info.derivatives || []).find((d) => /\.mp3$/i.test((d.src || '').split('?')[0]));
  return mp3 ? mp3.src : original;
}

async function download(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`download ${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

function afconvert(input, output, extra) {
  execFileSync('afconvert', [...extra, input, output], { stdio: ['ignore', 'ignore', 'inherit'] });
}

/** Decode any afconvert-readable file to 16-bit PCM WAV, then read it as mono samples. */
function decodeToMono(file) {
  const wav = path.join(os.tmpdir(), `dangde-sfx-${process.pid}-${Date.now()}.wav`);
  try {
    afconvert(file, wav, ['-f', 'WAVE', '-d', 'LEI16']);
    const buf = fs.readFileSync(wav);
    let off = 12;
    let fmt = null;
    let data = null;
    while (off + 8 <= buf.length) {
      const id = buf.toString('ascii', off, off + 4);
      const size = buf.readUInt32LE(off + 4);
      const body = off + 8;
      if (id === 'fmt ') {
        fmt = {
          channels: buf.readUInt16LE(body + 2),
          sampleRate: buf.readUInt32LE(body + 4),
          bits: buf.readUInt16LE(body + 14),
        };
      } else if (id === 'data') {
        data = buf.subarray(body, body + size);
      }
      off = body + size + (size % 2);
    }
    if (!fmt || !data) throw new Error('WAV missing fmt/data chunk');
    if (fmt.bits !== 16) throw new Error(`expected 16-bit PCM, got ${fmt.bits}-bit`);
    const { channels, sampleRate } = fmt;
    const frames = Math.floor(data.length / (channels * 2));
    const mono = new Int16Array(frames);
    for (let i = 0; i < frames; i += 1) {
      let sum = 0;
      for (let c = 0; c < channels; c += 1) sum += data.readInt16LE((i * channels + c) * 2);
      mono[i] = Math.round(sum / channels);
    }
    return { samples: mono, sampleRate };
  } finally {
    fs.rmSync(wav, { force: true });
  }
}

function pickStart(samples, sampleRate, window) {
  if (!window) return 0;
  const n = Math.round(window.seconds * sampleRate);
  if (window.mode === 'start') return Math.round((window.at || 0) * sampleRate);
  let best = 0;
  let bestRms = -1;
  const step = Math.max(1, Math.floor(n / 2));
  for (let s = 0; s + n <= samples.length; s += step) {
    let sum = 0;
    for (let i = s; i < s + n; i += 1) sum += samples[i] * samples[i];
    const rms = Math.sqrt(sum / n);
    if (rms > bestRms) { bestRms = rms; best = s; }
  }
  return best;
}

function slice(samples, start, count, sampleRate, fadeMs = 25) {
  start = Math.max(0, Math.min(start, Math.max(0, samples.length - count)));
  const end = Math.min(samples.length, start + count);
  const out = Int16Array.from(samples.subarray(start, end));
  const fade = Math.min(Math.round((fadeMs / 1000) * sampleRate), Math.floor(out.length / 2));
  for (let i = 0; i < fade; i += 1) {
    const g = i / fade;
    out[i] = Math.round(out[i] * g);
    const j = out.length - 1 - i;
    out[j] = Math.round(out[j] * g);
  }
  return out;
}

/** Scale a clip so its loudest peak sits just below full scale, for even loudness. */
function normalize(samples, target = 0.95) {
  let peak = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const v = Math.abs(samples[i]);
    if (v > peak) peak = v;
  }
  if (!peak) return samples;
  const gain = (target * 32768) / peak;
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i += 1) {
    out[i] = Math.max(-32768, Math.min(32767, Math.round(samples[i] * gain)));
  }
  return out;
}

function writeWav(samples, sampleRate) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i += 1) data.writeInt16LE(samples[i], i * 2);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);          // PCM
  header.writeUInt16LE(1, 22);          // mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

/** Encode a short mono clip to AAC (.m4a) — the app ships music as .m4a too. */
function encodeM4a(samples, sampleRate, outFile) {
  const wav = path.join(os.tmpdir(), `dangde-sfx-${process.pid}-${Date.now()}.wav`);
  try {
    fs.writeFileSync(wav, writeWav(samples, sampleRate));
    afconvert(wav, outFile, ['-f', 'm4af', '-d', 'aac', '-b', '64000']);
  } finally {
    fs.rmSync(wav, { force: true });
  }
}

function writeCredits(entries) {
  const rows = entries.map((e) => `| \`${e.id}\` | [${e.title.replace(/^File:/, '')}](${pageUrl(e.title)}) | ${e.author} | ${e.license} |`);
  const body = `# Kredit & lisensi suara (Tebak Suara)

Klip pendek di folder ini dipakai mini-game **Tebak Suara & Alat Musik** sebagai
bunyi aslinya (bukan suara narator). Semua berkas diunduh dari Wikimedia Commons
oleh \`scripts/fetch-sfx.mjs\`; jangan sunting manual — jalankan ulang skripnya.

| id | berkas sumber | pembuat | lisensi |
|----|---------------|---------|---------|
${rows.join('\n')}

Sebagian besar **CC0 1.0** (public domain, tanpa syarat). Klip **\`angklung\`**
berlisensi **CC BY-SA 3.0** karena itulah rekaman angklung asli yang tersedia
secara bebas: wajib dicantumkan kreditnya (tabel di atas) dan berkasnya tetap
berada di bawah lisensi CC BY-SA 3.0. Tidak ada tautan keluar yang dibuka untuk
anak-anak; kredit ini bersifat informatif.
`;
  fs.writeFileSync(path.join(OUT_DIR, 'CREDITS.md'), body);
}

// --------------------------------------------------------------------- main

if (wanted.length) {
  const unknown = wanted.filter((id) => !SOURCES[id]);
  if (unknown.length) {
    console.error(`Unknown sound id(s): ${unknown.join(', ')}. Known: ${Object.keys(SOURCES).join(', ')}`);
    process.exit(1);
  }
}
const ids = wanted.length ? wanted : Object.keys(SOURCES);

if (CHECK) {
  for (const id of ids) {
    const s = SOURCES[id];
    console.log(`${id.padEnd(8)} ${s.license.padEnd(12)} ${s.title}  — ${s.author}`);
  }
  process.exit(0);
}

if (process.platform !== 'darwin') {
  console.error('fetch-sfx needs macOS `afconvert` to decode/encode audio. Run it on a Mac, then commit public/audio/sfx/.');
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

for (const id of ids) {
  const source = SOURCES[id];
  const url = await sourceUrl(source.title);
  console.log(`↓ ${id}: ${source.title}`);
  const raw = await download(url);
  const rawFile = path.join(os.tmpdir(), `dangde-sfx-src-${process.pid}-${id}${path.extname(new URL(url).pathname) || '.bin'}`);
  fs.writeFileSync(rawFile, raw);
  try {
    const { samples, sampleRate } = decodeToMono(rawFile);
    const count = source.window ? Math.round(source.window.seconds * sampleRate) : samples.length;
    const start = pickStart(samples, sampleRate, source.window);
    const clip = normalize(slice(samples, start, count, sampleRate));
    const outFile = path.join(OUT_DIR, `${id}.m4a`);
    encodeM4a(clip, sampleRate, outFile);
    const kb = (fs.statSync(outFile).size / 1024).toFixed(0);
    console.log(`   ✔ ${path.relative(ROOT, outFile)}  ${(clip.length / sampleRate).toFixed(1)}s  ${kb}KB`);
  } finally {
    fs.rmSync(rawFile, { force: true });
  }
}

// Round-trip through the generator so the manifest lists exactly what is present.
writeCredits(Object.entries(SOURCES).map(([id, s]) => ({ id, ...s })));
console.log('✔ sound effects written; now run: node scripts/generate-audio-assets.mjs --manifest-only && npm run sw');
