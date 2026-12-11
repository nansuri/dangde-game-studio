// audio.js — Narration (Web Speech TTS in Bahasa Indonesia) + gentle SFX +
// background music + the end-of-game celebration tune.
// The PRD requires auto-narration and positive reinforcement; no harsh buzzers.
import {
  hasVoiceAsset, playSoundAsset, playVoiceAsset, playSpeechAsset, preloadAudioAssets, stopAudioAssets, isVoicePlaying,
  musicIds, playMusicAsset, setMusicVolume, isMusicPlaying, stopMusicAsset,
} from './audioAssets.js';

let enabled = true;
let preferredVoice = null;
let speechTimer = null;
let musicTimer = null;
// A single "voice channel": recorded assets and device TTS must never play over
// each other. Every new request bumps this token, which also invalidates any
// in-flight TTS phrase chain so a cancelled line can't resume.
let voiceToken = 0;

// Background music is a separate, persistent channel from the short celebration
// tune: it keeps playing across screens and is toggled by its own preference.
const MUSIC_KEY = 'dangde.music';
const MUSIC_VOLUME = 0.5;
let musicOn = readMusicPref();
let duckTimer = null;

function musicStore() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
  } catch { /* ignore */ }
  return null;
}

function readMusicPref() {
  const ls = musicStore();
  if (!ls) return true;
  try {
    const v = ls.getItem(MUSIC_KEY);
    return v === null ? true : v === '1';
  } catch { return true; }
}

function writeMusicPref(on) {
  const ls = musicStore();
  if (!ls) return;
  try { ls.setItem(MUSIC_KEY, on ? '1' : '0'); } catch { /* ignore */ }
}

function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices();
  // A real Indonesian voice is best, but some tablets expose it only as
  // "Bahasa Indonesia" or use a regional id-* language tag.
  preferredVoice = voices.find((v) => /^id([-_]|$)/i.test(v.lang))
    || voices.find((v) => /bahasa indonesia|indonesia/i.test(`${v.name} ${v.lang}`))
    || voices.find((v) => /^ms([-_]|$)/i.test(v.lang))
    || voices.find((v) => /google|microsoft|samantha/i.test(v.name))
    || null;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function setAudioEnabled(v) {
  enabled = !!v;
  if (!enabled) {
    stopSpeaking();          // cancels TTS + any local voice/sfx playback
    stopCelebrationMusic();
    stopBackgroundMusic();
  } else if (musicOn) {
    startBackgroundMusic();
  }
}
export function isAudioEnabled() {
  return enabled;
}

function pickIndonesianVoice() {
  if (!preferredVoice) loadVoices();
  return preferredVoice;
}

function friendlyText(text) {
  return String(text)
    .replace(/[🎉🎲⭐✨🧩]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Dip the background music so narration stays clear, then bring it back. */
function duckMusic(ms = 2200) {
  if (!isMusicPlaying()) return;
  setMusicVolume(MUSIC_VOLUME * 0.3);
  clearTimeout(duckTimer);
  duckTimer = setTimeout(() => { if (isMusicPlaying()) setMusicVolume(MUSIC_VOLUME); }, ms);
}

/**
 * Speak kid-friendly Indonesian narration. Prefers a pre-generated clip for this
 * exact line (see data/speechKey.js) and otherwise uses device TTS. Interrupts any
 * voice line already playing so two voices never overlap.
 */
export function speak(text, options = {}) {
  if (!enabled || !text) return;
  stopSpeaking();                 // one voice at a time
  const token = voiceToken;
  // A recorded clip wins over TTS; if it is missing OR blocked by the autoplay
  // policy, fall back to TTS (guarded so a stale fallback can't talk over a newer line).
  if (playSpeechAsset(text, () => { if (token === voiceToken) speakTts(text, options); })) {
    duckMusic(Math.min(9000, 900 + friendlyText(text).length * 60));
    return;
  }
  speakTts(text, options);
}

/** Device-TTS fallback: split into short phrases for clarity on tablets. */
function speakTts(text, { rate = 0.88, pitch = 1.12, volume = 1, delay = 80 } = {}) {
  if (!enabled || !text) return;
  if (!('speechSynthesis' in window)) return;
  const token = voiceToken;
  duckMusic(Math.min(9000, 900 + friendlyText(text).length * 60));
  try {
    const words = friendlyText(text);
    // Short phrases make browser TTS noticeably clearer for early readers and
    // avoid the long-utterance cut-off seen in mobile Safari.
    const phrases = words.match(/[^.!?;:]+[.!?;:]?/g)?.map((p) => p.trim()).filter(Boolean) || [words];
    let i = 0;
    const sayNext = () => {
      if (!enabled || token !== voiceToken || i >= phrases.length) return;
      const u = new SpeechSynthesisUtterance(phrases[i++]);
      u.lang = 'id-ID';
      u.rate = rate;
      u.pitch = pitch;
      u.volume = volume;
      const voice = pickIndonesianVoice();
      if (voice) { u.voice = voice; u.lang = voice.lang; }
      u.onend = () => { if (token === voiceToken && i < phrases.length) speechTimer = setTimeout(sayNext, 100); };
      window.speechSynthesis.speak(u);
    };
    // Defer a beat so the cancel() above settles (mobile Safari/Chrome drop an
    // utterance queued in the same tick as cancel()).
    speechTimer = setTimeout(sayNext, delay);
  } catch { /* ignore */ }
}

/** Stop the current voice line — recorded asset and TTS — and cancel any queued phrase. */
export function stopSpeaking() {
  voiceToken += 1;
  clearTimeout(speechTimer);
  speechTimer = null;
  stopAudioAssets();
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

/** True while a voice line (recorded asset or TTS) is playing. */
export function isSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) return true;
  return isVoicePlaying();
}

/**
 * Play a pre-generated local narration when one exists, otherwise use device TTS.
 * Asset IDs are intentionally short and fixed so they can be generated, reviewed,
 * and committed as part of the game rather than sent to a provider at play time.
 */
export function narrate(id, fallbackText, options = {}) {
  if (!enabled) return;
  stopSpeaking();
  const token = voiceToken;
  duckMusic(2600);
  // Prefer the recorded asset; fall back to TTS if it is missing OR blocked by
  // the autoplay policy (guarded so a stale fallback can't talk over a newer line).
  if (id && hasVoiceAsset(id) && playVoiceAsset(id, () => {
    if (token === voiceToken) speak(fallbackText, options);
  })) return;
  speak(fallbackText, options);
}

/** Use a recorded effect when available; retain a gentle WebAudio fallback. */
export function sound(id, fallback) {
  if (!enabled) return;
  if (!playSoundAsset(id)) fallback?.();
}

// --- Simple WebAudio SFX (no external assets) ---
let ctx = null;
function audioCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}
function tone(freq, duration, type = 'sine', gain = 0.08, delay = 0) {
  if (!enabled) return;
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(g);
  g.connect(ac.destination);
  const start = ac.currentTime + delay;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function arpeggio(notes, { step = 0.09, duration = 0.13, type = 'sine', gain = 0.055 } = {}) {
  notes.forEach((note, i) => tone(note, duration, type, gain, i * step));
}

export const sfx = {
  click: () => tone(520, 0.08, 'triangle', 0.05),
  select: () => { tone(560, 0.07, 'triangle', 0.045); tone(740, 0.08, 'triangle', 0.04, 0.055); },
  question: () => { tone(392, 0.09, 'sine', 0.035); tone(523, 0.11, 'sine', 0.035, 0.08); },
  hop: (i = 0) => tone(440 + i * 40, 0.09, 'sine', 0.06),
  dice: () => { tone(300, 0.06, 'square', 0.05); tone(420, 0.06, 'square', 0.05, 0.07); },
  correct: () => { tone(660, 0.12, 'sine', 0.08); tone(880, 0.16, 'sine', 0.08, 0.12); tone(1180, 0.2, 'sine', 0.07, 0.26); },
  wrong: () => { tone(330, 0.16, 'sine', 0.06); tone(280, 0.2, 'sine', 0.05, 0.14); },
  star: () => { tone(900, 0.1, 'triangle', 0.06); tone(1350, 0.14, 'triangle', 0.06, 0.1); },
  ladder: () => { for (let i = 0; i < 5; i++) tone(500 + i * 120, 0.1, 'sine', 0.05, i * 0.07); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'sine', 0.09, i * 0.15)); },
  trick: () => { tone(700, 0.1, 'triangle', 0.07); tone(500, 0.12, 'triangle', 0.07, 0.1); tone(900, 0.15, 'triangle', 0.07, 0.22); },
  celebrate: () => arpeggio([523, 659, 784, 1046], { step: 0.08, duration: 0.18, type: 'triangle', gain: 0.065 }),
  clock: () => { tone(880, 0.06, 'sine', 0.045); tone(880, 0.06, 'sine', 0.045, 0.18); },
  recycle: () => arpeggio([440, 554, 659], { step: 0.07, type: 'sine', gain: 0.045 }),
  culture: () => arpeggio([523, 622, 698, 784], { step: 0.075, duration: 0.12, type: 'triangle', gain: 0.045 }),
  listen: () => { tone(660, 0.12, 'sine', 0.04); tone(990, 0.14, 'sine', 0.04, 0.11); },
  // A rising "ta-daa!" for the end-of-game congratulation.
  fanfare: () => {
    tone(523, 0.22, 'triangle', 0.07);
    tone(659, 0.22, 'triangle', 0.07, 0.12);
    tone(784, 0.22, 'triangle', 0.07, 0.24);
    tone(1046, 0.3, 'triangle', 0.08, 0.42);
    tone(1318, 0.5, 'triangle', 0.06, 0.66);
  },
};

// --- Celebration music (WebAudio, no external assets) --------------------
// A short, cheerful loop scheduled with the same oscillator helper as the SFX.
// Melodies are [frequency, beats] pairs; 0 Hz is a rest.
const MELODIES = {
  celebrate: {
    tempo: 132,
    type: 'triangle',
    gain: 0.05,
    notes: [
      [523, 1], [659, 1], [784, 1], [1046, 1],
      [880, 1], [784, 1], [1046, 2],
      [784, 1], [880, 1], [1046, 1], [1175, 1],
      [1046, 2], [0, 2],
      [784, 1], [880, 1], [1046, 1], [1318, 1],
      [1175, 1], [1046, 1], [880, 1], [784, 1],
      [880, 1], [784, 1], [659, 2],
      [523, 1], [659, 1], [784, 1], [1046, 1],
      [1046, 4],
    ],
  },
};

/** Play the looping end-of-game celebration tune (short-lived; separate from the
 * app-wide background music). Ducks the background track while it plays. */
export function playCelebrationMusic(id = 'celebrate') {
  if (!enabled) return;
  const ac = audioCtx();
  if (!ac) return;
  stopCelebrationMusic();
  const mel = MELODIES[id];
  if (!mel) return;
  setMusicVolume(MUSIC_VOLUME * 0.3); // step aside for the fanfare
  const beat = 60 / mel.tempo;
  const cycle = mel.notes.reduce((sum, n) => sum + n[1], 0) * beat;
  const schedule = () => {
    if (!enabled || !ctx) return;
    let t = 0;
    for (const [freq, beats] of mel.notes) {
      const dur = beats * beat;
      if (freq > 0) tone(freq, dur * 0.9, mel.type, mel.gain, t);
      t += dur;
    }
    musicTimer = setTimeout(schedule, cycle * 1000);
  };
  schedule();
}

/** Stop the celebration tune and restore the background music level. */
export function stopCelebrationMusic() {
  if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; }
  if (isMusicPlaying()) setMusicVolume(MUSIC_VOLUME);
}

// --- Background music (the looping theme, played app-wide) -------------------

/** Start the looping background track, if sound + the music preference allow. */
export function startBackgroundMusic() {
  if (!enabled || !musicOn) return;
  const id = musicIds()[0];
  if (!id) return;
  playMusicAsset(id, { loop: true, volume: MUSIC_VOLUME });
}

export function stopBackgroundMusic() {
  clearTimeout(duckTimer);
  stopMusicAsset();
}

export function isMusicEnabled() {
  return musicOn;
}

/** Toggle the background-music preference (persisted) and start/stop it now. */
export function setMusicEnabled(on) {
  musicOn = !!on;
  writeMusicPref(musicOn);
  if (musicOn) startBackgroundMusic();
  else stopBackgroundMusic();
  return musicOn;
}

/** Resume audio context on first user gesture (mobile autoplay policy). */
export function unlockAudio() {
  const ac = audioCtx();
  if (ac && ac.state === 'suspended') ac.resume();
  if ('speechSynthesis' in window) loadVoices();
  preloadAudioAssets();
  startBackgroundMusic();
}
