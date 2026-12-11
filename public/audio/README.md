# Local audio assets

Narration is generated **locally at build time** and stored in `voice/`, sound
effects are bundled into `sfx/`, and the background music in `music/`. Nothing is
sent to a provider at play time — the app
always serves these files from its own origin, then falls back to device Web Speech /
WebAudio when a file is missing.

Generate a fresh set (free, no API key) and register it:

```bash
npm run audio:generate            # default: Google Translate TTS (needs internet)
npm run audio:generate -- --provider=say    # free + offline, macOS built-in voice
npm run audio:generate -- --slow            # gtts: slower, clearer for young kids
npm run audio:generate -- --only=greetHome  # redo a subset of ids (comma-separated); manifest stays complete
npm run audio:generate -- --manifest-only   # rebuild only the manifest from files already on disk (no download)
npm run sw                                  # precache the new files for offline play
```

`npm run audio:generate` writes `public/audio/voice/<id>.mp3` (plus one
`<slug>.mp3` per fixed spoken line — see below), rewrites
`public/js/audioAssetManifest.js`, and prints the ids it produced.

## Fixed spoken lines (prefer a recording by text)

Many lines are short, fixed phrases owned by game data (animal names, colour
names, letters, wudhu/sholat steps, board trick cards, macro feedback…). Rather
than give each one a hand-picked id, the generator collects every **fixed line**
from the app modules and records it, keyed by the *text itself*
([`public/js/data/speechKey.js`](../../public/js/data/speechKey.js) normalizes emoji,
spacing and case). At play time `audio.speak('…')` transparently prefers the matching
recording and only falls back to device TTS when there is none.

```bash
node scripts/generate-audio-assets.mjs --dry   # list every line that would be recorded
```

Lines built at play time from a number or a player name (e.g. `Dadu 3`, `<name> juara
pertama!`, score totals) are **not** recorded — they always use TTS. Everything fixed
is stored in the generated `SPEECH_ASSETS` export.

## One voice at a time

At play time the app never mixes a recorded clip with device TTS. `narrate()` and `speak()`
in `audio.js` each stop whatever is currently speaking first (they cancel TTS, pause the
current clip, and invalidate any queued TTS phrase), so a new line always replaces the old
one instead of overlapping it. Recorded clips are preferred; if a clip is missing **or**
blocked by the browser's autoplay policy, the app falls back to TTS automatically.

## Providers

| `--provider` | Cost | Offline | Output | Notes |
| --- | --- | --- | --- | --- |
| `gtts` (default) | free | no (build-time) | `.mp3` | Unofficial Google Translate TTS endpoint; no key |
| `say` | free | yes | `.m4a` | macOS only; per-language voice (`id`→`Damayanti`, `ar`→`Majed`); `--voice=...` forces one |
| `elevenlabs` | paid | no | `.mp3` | Needs `ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID`; add `--sounds` for SFX |

## Languages

Lines may be Indonesian or Arabic. Arabic ids start with `doa` and are sourced from
[`public/js/data/doa.js`](../../public/js/data/doa.js) (shared with the mini-game, so the
text never drifts). They are read by an **Arabic** voice — `gtts` uses `tl=ar`, `say` uses
`Majed` — so the recitation is correct instead of being read by the Indonesian voice.

## Sound effects

The six real-world sounds used by *Tebak Suara* (`cat`, `train`, `frog`, `rain`,
`angklung`, `guitar`) are **bundled** as short local `.m4a` recordings in
`public/audio/sfx/`, so the quiz plays the actual sound instead of a voice reading
the onomatopoeia. They are fetched at build time from Wikimedia Commons by
[`scripts/fetch-sfx.mjs`](../../scripts/fetch-sfx.mjs):

```bash
npm run sfx:fetch                 # re-download + trim + encode all six (needs macOS afconvert)
npm run sfx:fetch cat frog        # only some ids
node scripts/fetch-sfx.mjs --check # list sources/licenses, download nothing
node scripts/generate-audio-assets.mjs --manifest-only   # refresh SOUND_ASSETS from the files present
npm run sw                        # precache them for offline play
```

Credit and license for each clip live in [`sfx/CREDITS.md`](sfx/CREDITS.md) — mostly
CC0, with the real angklung recording under CC BY-SA 3.0. The ElevenLabs provider can
still synthesise them instead (`--provider=elevenlabs --sounds`). If a file is missing,
the game keeps its built-in WebAudio/voice fallback.

## Background music

The cheerful, Kahoot-style loop that plays throughout the app lives in `public/audio/music/`
and is **synthesised offline** (no deps, no network) by
[`scripts/generate-music.mjs`](../../scripts/generate-music.mjs):

```bash
npm run music:generate                        # -> public/audio/music/dangde-theme.m4a
npm run music:generate -- --name=party --bpm=132 --bars=16
npm run sw                                    # precache it for offline play
```

It renders a WAV in pure JS and, on macOS, encodes a small AAC `.m4a` with the built-in
`afconvert` (other OSes keep the WAV). The generator also rewrites
`public/js/musicAssets.js`, the `id → /audio/music/<file>` map the app reads — never
hand-edit it. The track loops under everything, ducks automatically when narration
speaks, and can be toggled with the 🎵 button in the top bar (remembered in
`localStorage`).

## Adding a new narration line

For a short fixed phrase (feedback, a prompt, a label), just write it in the game and
add a `speak('…')`/`narrate(null, '…')` call — then add a matching source to
`collectSpeechLines()` in [`scripts/generate-audio-assets.mjs`](../../scripts/generate-audio-assets.mjs)
if it isn't already derived from game data. Run `npm run audio:generate` (use
`--dry` first to preview) and then `npm run sw`.

For a longer, hand-authored line — or one you want a stable id for — add the text to
`VOICE_LINES` in the same script and call `audio.narrate('<id>', '<fallback text>')` at the
call site, then regenerate and run `npm run sw`. Never hand-edit the generated manifest.

For Arabic, add the entry to [`public/js/data/doa.js`](../../public/js/data/doa.js) and it is
picked up automatically (`id` + `arabic`); pass `speakId`/`narrateId` from the call site so
the recorded recitation plays, with the latin reading as the fallback.
