# Local audio assets

Voice narration and real-world mini-game sounds are generated locally at build time and
stored in `voice/` and `sfx/`. They are intentionally absent until a reviewed narrator
voice is selected.

Run `npm run audio:generate` with `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` set,
review the resulting MP3s, then run `npm run sw` so the PWA precaches them.
