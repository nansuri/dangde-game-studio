// audio.js — Narration (Web Speech TTS in Bahasa Indonesia) + gentle SFX.
// The PRD requires auto-narration and positive reinforcement; no harsh buzzers.

let enabled = true;
let voicesLoaded = false;

function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.getVoices();
  voicesLoaded = true;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function setAudioEnabled(v) {
  enabled = !!v;
  if (!enabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}
export function isAudioEnabled() {
  return enabled;
}

function pickIndonesianVoice() {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => /id[-_]?ID/i.test(v.lang)) || voices.find((v) => /indones/i.test(v.name)) || null;
}

/** Speak text in Bahasa Indonesia. Cancels any in-flight narration. */
export function speak(text, { rate = 0.95, pitch = 1.05 } = {}) {
  if (!enabled || !text || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'id-ID';
    u.rate = rate;
    u.pitch = pitch;
    const voice = pickIndonesianVoice();
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  } catch { /* ignore */ }
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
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

export const sfx = {
  click: () => tone(520, 0.08, 'triangle', 0.05),
  hop: (i = 0) => tone(440 + i * 40, 0.09, 'sine', 0.06),
  dice: () => { tone(300, 0.06, 'square', 0.05); tone(420, 0.06, 'square', 0.05, 0.07); },
  correct: () => { tone(660, 0.12, 'sine', 0.08); tone(880, 0.16, 'sine', 0.08, 0.12); tone(1180, 0.2, 'sine', 0.07, 0.26); },
  wrong: () => { tone(330, 0.16, 'sine', 0.06); tone(280, 0.2, 'sine', 0.05, 0.14); },
  star: () => { tone(900, 0.1, 'triangle', 0.06); tone(1350, 0.14, 'triangle', 0.06, 0.1); },
  ladder: () => { for (let i = 0; i < 5; i++) tone(500 + i * 120, 0.1, 'sine', 0.05, i * 0.07); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'sine', 0.09, i * 0.15)); },
  trick: () => { tone(700, 0.1, 'triangle', 0.07); tone(500, 0.12, 'triangle', 0.07, 0.1); tone(900, 0.15, 'triangle', 0.07, 0.22); },
};

/** Resume audio context on first user gesture (mobile autoplay policy). */
export function unlockAudio() {
  const ac = audioCtx();
  if (ac && ac.state === 'suspended') ac.resume();
  if ('speechSynthesis' in window) loadVoices();
}
