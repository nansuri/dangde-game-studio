// audioAssets.js — local, optional narration and sound-effect asset playback.
import { VOICE_ASSETS, SOUND_ASSETS } from './audioAssetManifest.js';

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

export function hasVoiceAsset(id) {
  return Boolean(VOICE_ASSETS[id]);
}

export function playVoiceAsset(id) {
  const audio = makeAudio(VOICE_ASSETS[id]);
  if (!audio) return false;
  try {
    audio.pause();
    audio.currentTime = 0;
    audio.play().catch(() => {});
    return true;
  } catch { return false; }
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

/** Warm the browser cache after the first user gesture; never fetch unknown assets. */
export function preloadAudioAssets() {
  [...Object.values(VOICE_ASSETS), ...Object.values(SOUND_ASSETS)].forEach(makeAudio);
}

export function stopAudioAssets() {
  for (const audio of cache.values()) {
    try { audio.pause(); audio.currentTime = 0; } catch { /* ignore */ }
  }
}
