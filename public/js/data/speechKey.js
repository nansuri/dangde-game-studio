// speechKey.js — how a spoken line maps to its optional pre-generated voice clip.
//
// DOM-free so the game (browser) and the build script (Node) can share it. A line
// is keyed by its *text* (not a hand-picked id), which lets the generator record
// every fixed line in one pass while the app transparently prefers the recording
// and still falls back to device TTS for lines that change at play time (numbers,
// player names). See scripts/generate-audio-assets.mjs and public/audio/README.md.

// Emoji, pictographs, arrows and variation selectors are dropped, so the same
// phrase recorded without emoji still matches when spoken with one.
const PICTOGRAPH = /[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;

/** The spoken text with emoji/pictographs removed (original casing and punctuation). */
export function speechPlain(text) {
  return String(text)
    .replace(PICTOGRAPH, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Stable lookup key for a spoken line: emoji stripped, spaces collapsed, lowercased. */
export function speechKey(text) {
  return speechPlain(text).toLowerCase();
}

/** Filesystem-safe id for the generated clip of a line (slug + short hash). */
export function speechSlug(text) {
  const key = speechKey(text);
  const base = key
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  let h = 5381;
  for (let i = 0; i < key.length; i++) h = ((h << 5) + h + key.charCodeAt(i)) >>> 0;
  return `${base || 'line'}-${h.toString(36)}`;
}
