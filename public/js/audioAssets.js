// audioAssets.js — local, optional narration, sound-effect and background-music playback.
// Namespace import with defaults: an older generated manifest may not yet export
// SPEECH_ASSETS, and the build script imports this module before it writes a new one.
import * as manifest from './audioAssetManifest.js';
import { MUSIC_ASSETS } from './musicAssets.js';
import { speechKey } from './data/speechKey.js';

const { VOICE_ASSETS = {}, SOUND_ASSETS = {}, SPEECH_ASSETS = {} } = manifest;

const cache = new Map();

function makeAudio(src) {
  if (typeof Audio === 'undefined' || !src) return null;
  let audio = cache.get(src);
  if (!audio) {
    audio = new Audio(src);
    audio.preload = 'auto';
    cache.set(src, audio);
  }
  return audio;
}

function playCached(src, onBlocked) {
  const audio = makeAudio(src);
  if (!audio) return false;
  try {
    audio.pause();
    audio.currentTime = 0;
    const p = audio.play();
    // If the browser blocks playback (autoplay policy), let the caller fall back
    // to device TTS instead of leaving the child in silence.
    if (p && typeof p.catch === 'function') p.catch(() => { if (onBlocked) onBlocked(); });
    return true;
  } catch { return false; }
}

export function hasVoiceAsset(id) {
  return Boolean(VOICE_ASSETS[id]);
}

export function playVoiceAsset(id, onBlocked) {
  return playCached(VOICE_ASSETS[id], onBlocked);
}

/** A recorded clip for a fixed spoken line, keyed by its text (see data/speechKey.js). */
export function hasSpeechAsset(text) {
  return Boolean(SPEECH_ASSETS[speechKey(text)]);
}

export function playSpeechAsset(text, onBlocked) {
  return playCached(SPEECH_ASSETS[speechKey(text)], onBlocked);
}

export function playSoundAsset(id) {
  const audio = makeAudio(SOUND_ASSETS[id]);
  if (!audio) return false;
  try {
    audio.pause();
    audio.currentTime = 0;
    audio.play().catch(() => {});
    return true;
  } catch { return false; }
}

/**
 * Warm a *small* set of assets after the first user gesture.
 *
 * We deliberately do NOT preload the whole narration library. Building an
 * `<audio preload="auto">` element per clip created ~295 media elements on the
 * first tap, which exhausts mobile-Safari's media budget — the app janks, tabs
 * get killed (blank screen), and the looping music loses the resource race and
 * never starts. Voice/speech clips are created lazily on first use and cached,
 * so they still play; they just warm up on demand instead of all at once.
 */
export function preloadAudioAssets() {
  // Only the handful of short, frequently replayed effects are worth warming.
  Object.values(SOUND_ASSETS).forEach(makeAudio);
}

export function stopAudioAssets() {
  for (const audio of cache.values()) {
    try { audio.pause(); audio.currentTime = 0; } catch { /* ignore */ }
  }
}

/** True while a recorded voice line is playing. */
export function isVoicePlaying() {
  for (const src of [...Object.values(VOICE_ASSETS), ...Object.values(SPEECH_ASSETS)]) {
    const audio = cache.get(src);
    if (audio && !audio.paused && !audio.ended) return true;
  }
  return false;
}

// --- Background music -------------------------------------------------------
// The looping track lives in its OWN element (not `cache`), so narration/SFX
// (which call stopAudioAssets) never cut the music off.

let musicEl = null;
let musicId = null;

export function musicIds() {
  return Object.keys(MUSIC_ASSETS);
}

export function hasMusicAsset(id) {
  return Boolean(MUSIC_ASSETS[id]);
}

/** Start (or restart) a looping track. Returns false when it can't play. */
export function playMusicAsset(id, { loop = true, volume = 0.5 } = {}) {
  const src = MUSIC_ASSETS[id];
  if (!src || typeof Audio === 'undefined') return false;
  try {
    if (!musicEl || musicId !== id) {
      musicEl = new Audio(src);
      musicEl.preload = 'auto';
      musicId = id;
    }
    musicEl.loop = loop;
    musicEl.volume = Math.max(0, Math.min(1, volume));
    const p = musicEl.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
    return true;
  } catch { return false; }
}

export function setMusicVolume(v) {
  if (!musicEl) return;
  try { musicEl.volume = Math.max(0, Math.min(1, v)); } catch { /* ignore */ }
}

export function isMusicPlaying() {
  try { return Boolean(musicEl && !musicEl.paused && !musicEl.ended); } catch { return false; }
}

export function stopMusicAsset() {
  if (!musicEl) return;
  try { musicEl.pause(); musicEl.currentTime = 0; } catch { /* ignore */ }
}
