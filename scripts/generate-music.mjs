/**
 * scripts/generate-music.mjs — offline background-music generator.
 *
 * There is NO build step; like scripts/generate-icons.mjs this is a one-off
 * generator you run by hand when you want a new track:
 *
 *   node scripts/generate-music.mjs                 # -> public/audio/music/dangde-theme.m4a
 *   node scripts/generate-music.mjs --name=party --bpm=132 --bars=16
 *
 * It synthesises a cheerful, Kahoot-style loop entirely in JavaScript (no deps,
 * no network, nothing sent anywhere), writes a temporary WAV and, on macOS,
 * encodes it to a small AAC `.m4a` with the built-in `afconvert`. On other
 * platforms it keeps the WAV so the track still works (just larger).
 *
 * It also rewrites public/js/musicAssets.js — the id → file map the app reads —
 * from whatever tracks currently sit in public/audio/music/. Never hand-edit it.
 *
 * After running: `npm run sw` to precache the new track for offline play.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const MUSIC_DIR = path.join(ROOT, 'public', 'audio', 'music');
const MANIFEST = path.join(ROOT, 'public', 'js', 'musicAssets.js');

const args = process.argv.slice(2);
const flag = (name, dflt = null) => {
  const hit = args.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return dflt;
  const eq = hit.indexOf('=');
  return eq === -1 ? true : hit.slice(eq + 1);
};

const NAME = String(flag('name', 'dangde-theme'));
const BPM = Math.max(60, Math.min(200, Number(flag('bpm', 126))));
const BARS = Math.max(4, Number(flag('bars', 16)));
const SR = 44100;
const BEAT = 60 / BPM;
const STEP = BEAT / 4;               // one 16th note
const TOTAL = Math.round(BARS * 4 * BEAT * SR);

// ------------------------------------------------------------------ oscillators
const floor = Math.floor;
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const WAVES = {
  saw: (p) => 2 * (p - floor(p)) - 1,
  square: (p) => (p - floor(p) < 0.5 ? 1 : -1),
  triangle: (p) => 4 * Math.abs((p - floor(p)) - 0.5) - 1,
  sine: (p) => Math.sin(2 * Math.PI * p),
};

const L = new Float32Array(TOTAL);
const R = new Float32Array(TOTAL);

/** Add one enveloped, one-pole-lowpassed oscillator note. */
function note({ start, dur, freq, wave = 'saw', gain = 0.2, pan = 0, attack = 0.005, decay = 0.06, sustain = 0.7, release = 0.08, cutoff = 4000, detune = 0 }) {
  const s0 = Math.round(start * SR);
  const n = Math.round(dur * SR);
  if (n <= 0) return;
  const waveFn = WAVES[wave] || WAVES.saw;
  const gl = Math.cos((pan + 1) * Math.PI / 4);
  const gr = Math.sin((pan + 1) * Math.PI / 4);
  const a = 1 - Math.exp(-2 * Math.PI * cutoff / SR);
  const rel = Math.min(release, dur * 0.5);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const idx = s0 + i;
    if (idx >= TOTAL) break;
    const t = i / SR;
    let env;
    if (t < attack) env = t / attack;
    else if (t < attack + decay) env = 1 - (1 - sustain) * ((t - attack) / decay);
    else if (t < dur - rel) env = sustain;
    else env = sustain * Math.max(0, 1 - (t - (dur - rel)) / rel);
    if (env <= 0) continue;
    const f = freq * (1 + detune);
    lp += a * (waveFn(f * t) - lp);
    const v = lp * env * gain;
    L[idx] += v * gl;
    R[idx] += v * gr;
  }
}

// ------------------------------------------------------------------ percussion
function kick(start, gain = 0.95) {
  const s0 = Math.round(start * SR);
  const n = Math.round(0.20 * SR);
  for (let i = 0; i < n; i++) {
    const idx = s0 + i;
    if (idx >= TOTAL) break;
    const t = i / SR;
    const f = 44 + 130 * Math.exp(-t * 34);
    const v = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 20) * gain;
    L[idx] += v;
    R[idx] += v;
  }
}

function clap(start, gain = 0.5) {
  const s0 = Math.round(start * SR);
  const n = Math.round(0.18 * SR);
  const a = 1 - Math.exp(-2 * Math.PI * 1800 / SR);
  let lp = 0;
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const idx = s0 + i;
    if (idx >= TOTAL) break;
    const t = i / SR;
    const env = Math.exp(-t * 26) * (1 - Math.exp(-t * 900));
    const ns = Math.random() * 2 - 1;
    lp += a * (ns - lp);
    const hp = lp - prev;
    prev = lp;
    const v = (lp * 0.5 + hp * 0.5) * env * gain;
    L[idx] += v;
    R[idx] += v;
  }
}

function hat(start, { gain = 0.16, open = false } = {}) {
  const dur = open ? 0.20 : 0.05;
  const s0 = Math.round(start * SR);
  const n = Math.round(dur * SR);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const idx = s0 + i;
    if (idx >= TOTAL) break;
    const t = i / SR;
    const ns = Math.random() * 2 - 1;
    const hp = ns - prev;
    prev = ns;
    const v = hp * Math.exp(-t * (open ? 13 : 70)) * gain;
    L[idx] += v * 0.85;
    R[idx] += v;
  }
}

// ------------------------------------------------------------------ arrangement
// Bright major loop: I–V–vi–IV (C–G–Am–F), one chord per bar.
const PROG = [
  { root: 36, chord: [60, 64, 67] }, // C
  { root: 43, chord: [59, 62, 67] }, // G
  { root: 45, chord: [57, 60, 64] }, // Am
  { root: 41, chord: [57, 60, 65] }, // F
];
// Eight running-eighth bass notes per bar; each is the root or the octave.
const BASS_OCT = [0, 0, 12, 0, 0, 12, 0, 12];
// A bright eight-note hook, one line per bar of an 8-bar phrase (null = rest).
const LEAD = [
  [67, 67, 72, 72, 76, 72, 67, 69],
  [71, 71, 74, 74, 79, 74, 71, 69],
  [69, 72, 76, 76, 79, 76, 72, 69],
  [72, 71, 69, 67, 69, 71, 72, 74],
  [67, 67, 72, 72, 76, 72, 67, 69],
  [71, 71, 74, 74, 79, 74, 71, 69],
  [72, 71, 69, 67, 65, 64, 62, 60],
  [67, 72, 76, 79, 76, 72, 67, null],
];

const at = (bar, step) => (bar * 16 + step) * STEP;

for (let bar = 0; bar < BARS; bar++) {
  const prog = PROG[bar % PROG.length];
  const phraseBar = bar % 8;
  const isFillBar = phraseBar === 7;
  const isLastFill = bar === BARS - 1;

  // Drums: four-on-the-floor kick, claps on 2 & 4, hats on 8ths (+ ghost 16ths).
  for (let step = 0; step < 16; step++) {
    if (step % 4 === 0) kick(at(bar, step));
    if (isFillBar && step === 14) kick(at(bar, step), 0.7);
    if (step === 4 || step === 12) clap(at(bar, step), 0.42);
    if (step % 2 === 0) hat(at(bar, step), { gain: step % 4 === 0 ? 0.2 : 0.13 });
    if (step % 4 === 3) hat(at(bar, step), { gain: 0.07 });
    if (step === 14 && !isFillBar) hat(at(bar, step), { open: true, gain: 0.14 });
  }
  // A little snare fill on the last bar of each phrase (and the very end).
  if (isFillBar || isLastFill) {
    [[10, 0.2], [12, 0.26], [13, 0.3], [14, 0.36], [15, 0.44]].forEach(([step, g]) => clap(at(bar, step), g));
  }

  // Bass: driving eighths with octave pops.
  for (let e = 0; e < 8; e++) {
    note({ start: at(bar, e * 2), dur: STEP * 2 * 0.9, freq: midi(prog.root + BASS_OCT[e]), wave: 'saw', gain: 0.34, cutoff: 950, attack: 0.004, decay: 0.05, sustain: 0.5, release: 0.05 });
  }

  // Chord stabs on the off-beats ("and" of each beat).
  for (const step of [2, 6, 10, 14]) {
    prog.chord.forEach((m, i) => note({
      start: at(bar, step), dur: STEP * 1.6, freq: midi(m), wave: 'saw', gain: 0.075,
      cutoff: 3000, attack: 0.006, decay: 0.04, sustain: 0.28, release: 0.06, detune: i % 2 ? 0.004 : -0.004, pan: i === 0 ? -0.18 : (i === 2 ? 0.18 : 0),
    }));
  }

  // Lead hook (eighths), skipping nulls.
  const line = LEAD[phraseBar];
  for (let e = 0; e < 8; e++) {
    const m = line[e];
    if (m == null) continue;
    note({ start: at(bar, e * 2), dur: STEP * 1.9, freq: midi(m), wave: 'square', gain: 0.115, cutoff: 5200, attack: 0.006, decay: 0.05, sustain: 0.5, release: 0.07, pan: 0.08 });
  }
}

// ------------------------------------------------------------------ master
let peak = 0;
for (let i = 0; i < TOTAL; i++) {
  const a = Math.abs(L[i]);
  const b = Math.abs(R[i]);
  if (a > peak) peak = a;
  if (b > peak) peak = b;
}
const norm = peak > 0 ? 0.92 / peak : 1;
const fade = Math.round(0.006 * SR);
for (let i = 0; i < TOTAL; i++) {
  let k = norm;
  if (i < fade) k *= i / fade;
  if (i > TOTAL - fade) k *= Math.max(0, (TOTAL - i) / fade);
  L[i] *= k;
  R[i] *= k;
}

function writeWav(file, left, right) {
  const n = left.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  let o = 44;
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(left[i] * 32767))), o); o += 2;
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(right[i] * 32767))), o); o += 2;
  }
  fs.writeFileSync(file, buf);
  return buf.length;
}

fs.mkdirSync(MUSIC_DIR, { recursive: true });
const wavPath = path.join(MUSIC_DIR, `${NAME}.wav`);
const wavBytes = writeWav(wavPath, L, R);
const seconds = (TOTAL / SR).toFixed(1);

let file = `${NAME}.wav`;
if (process.platform === 'darwin') {
  try {
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '112000', '-q', '127', wavPath, path.join(MUSIC_DIR, `${NAME}.m4a`)], { stdio: 'ignore' });
    fs.rmSync(wavPath, { force: true });
    file = `${NAME}.m4a`;
  } catch {
    console.warn('ℹ afconvert failed — keeping the WAV (works, just larger).');
  }
} else {
  console.warn('ℹ Not macOS: keeping the WAV (works, just larger).');
}

// Rewrite the id -> file manifest from whatever tracks exist on disk.
const EXT_OK = /\.(m4a|mp3|ogg|wav)$/i;
const assets = {};
for (const f of fs.readdirSync(MUSIC_DIR).filter((f) => EXT_OK.test(f)).sort()) {
  assets[path.basename(f, path.extname(f))] = `/audio/music/${f}`;
}
fs.writeFileSync(
  MANIFEST,
  '// AUTO-GENERATED by scripts/generate-music.mjs — do not edit by hand.\n'
  + '// Local background-music tracks served from /audio/music/. Never add remote URLs.\n'
  + `export const MUSIC_ASSETS = ${JSON.stringify(assets, null, 2)};\n`,
);
const size = fs.statSync(path.join(MUSIC_DIR, file)).size;
console.log(`✔ music: ${file} (${seconds}s, ${BPM} BPM, ${(size / 1024).toFixed(0)} KB) — WAV was ${(wavBytes / 1024).toFixed(0)} KB`);
console.log(`✔ music manifest updated (${Object.keys(assets).length} track(s)); now run: npm run sw`);
