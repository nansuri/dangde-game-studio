/**
 * scripts/smoke.mjs — DOM smoke test for the frontend.
 *
 * Renders every screen and every mini-game under jsdom and fails (exit 1) on any
 * render error. This is a DEV tool only; it is not part of the shipped app
 * (the Docker image copies only package.json, server.js and public/).
 *
 * Setup (jsdom is intentionally NOT a project dependency):
 *   npm install --no-save jsdom
 * Run:
 *   node scripts/smoke.mjs
 */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';

const dom = new JSDOM(
  `<!DOCTYPE html><html><body>
     <div id="app"></div><div id="modal-root"></div><div id="toast-root"></div>
   </body></html>`,
  { pretendToBeVisual: true, url: 'http://localhost/' },
);

const { window } = dom;
globalThis.window = window;
globalThis.document = window.document;
globalThis.Node = window.Node;
globalThis.HTMLElement = window.HTMLElement;
globalThis.SVGElement = window.SVGElement;
try { Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true }); } catch { /* ignore */ }
try { Object.defineProperty(globalThis, 'location', { value: window.location, configurable: true }); } catch { /* ignore */ }

const errors = [];
const origError = console.error;
console.error = (...a) => { errors.push(a.join(' ')); origError(...a); };

const newRoot = () => window.document.createElement('div');
const app = { state: { ageFilter: 'all' }, go() {} };
let failures = 0;
const check = (name, cond) => { if (cond) { console.log(`  ok   ${name}`); } else { console.log(`  FAIL ${name}`); failures++; } };

console.log('\n— screens —');
const { Game } = await import('../public/js/engine.js');
const { renderHome } = await import('../public/js/screens/home.js');
const { renderSandbox } = await import('../public/js/screens/sandbox.js');
const { renderBoard } = await import('../public/js/screens/board.js');
const { renderEnd } = await import('../public/js/screens/end.js');

const homeRoot = newRoot();
renderHome(homeRoot, {}, app);
check('home has quick start', !!homeRoot.querySelector('.quick-start-card'));
check('home has catalog launcher', !!homeRoot.querySelector('.browse-card'));
check('home has age filter', homeRoot.querySelectorAll('.age-chip').length > 0);
check('home shows game library', homeRoot.querySelectorAll('.dashboard-grid .game-card').length >= 8);
check('home shows coming soon', homeRoot.querySelectorAll('.coming-grid .game-card').length >= 1);
check('home shows trust stats', homeRoot.querySelectorAll('.stat-chip').length >= 3);
check('home has scroll target for Mulai Petualangan', !!homeRoot.querySelector('#game-library'));
check('home illustrations render (dashboard is no longer emoji)', homeRoot.querySelectorAll('.art-svg').length >= 20);
check('every game card cover shows an illustration',
  homeRoot.querySelectorAll('.game-card .cover .art-figure .art-svg').length === homeRoot.querySelectorAll('.game-card').length);
check('every age chip carries an illustration',
  homeRoot.querySelectorAll('.age-chip .art-svg').length === homeRoot.querySelectorAll('.age-chip').length);
check('hero mascots are illustrated', homeRoot.querySelectorAll('.hero-mascots .art-svg').length === 3);

// "🚀 Mulai Petualangan" should scroll to the library, not navigate away.
let navCount = 0;
const realGo = app.go;
app.go = (...args) => { navCount++; return realGo.apply(app, args); };
homeRoot.querySelector('.hero-actions .btn.primary')?.click();
check('Mulai Petualangan scrolls instead of navigating', navCount === 0);
app.go = realGo;

const home13 = [...homeRoot.querySelectorAll('.age-chip')].find((c) => c.dataset.id === '1-3');
if (home13) home13.click();
check('age filter narrows the library', homeRoot.querySelectorAll('.dashboard-grid .game-card').length < 8);
app.state.ageFilter = 'all';

const sbRoot = newRoot();
renderSandbox(sbRoot, {}, app);
check('sandbox has player rows', sbRoot.querySelectorAll('.player-row').length >= 2);
check('sandbox has play modes', sbRoot.querySelectorAll('.mode-card').length === 2);

console.log('\n— parent guide —');
{
  const { renderParents } = await import('../public/js/screens/parents.js');
  const { MINIGAMES, SUBJECTS } = await import('../public/js/data/minigames.js');
  const { PARENT_GUIDE, PARENT_GUIDE_BY_ID } = await import('../public/js/data/parentGuide.js');
  const prRoot = newRoot();
  renderParents(prRoot, {}, app);

  const cards = [...prRoot.querySelectorAll('.mg-guide-card')];
  check('parent guide lists every mini-game', cards.length === MINIGAMES.length);
  check('every mini-game shows at least one sub-mini-game',
    cards.length === MINIGAMES.length && cards.every((c) => c.querySelectorAll('.subgame').length >= 1));
  check('every mini-game has a parent-guide entry',
    MINIGAMES.every((m) => (PARENT_GUIDE_BY_ID[m.id]?.levels?.length || 0) >= 1)
    && Object.keys(PARENT_GUIDE_BY_ID).length === MINIGAMES.length);
  check('each sub-mini-game names its level and what it teaches',
    cards.every((c) => [...c.querySelectorAll('.subgame')].every((s) =>
      !!s.querySelector('.subgame-name')?.textContent && !!s.querySelector('.subgame-detail')?.textContent
      && !!s.querySelector('.badge.age')?.textContent)));
  check('each sub-mini-game states its questions per round and variation count',
    PARENT_GUIDE.flatMap((g) => g.levels).every((l) => !!l.soal && !!l.variasi)
    && cards.every((c) => [...c.querySelectorAll('.subgame')].every((s) => {
      const stats = [...s.querySelectorAll('.subgame-stat .subgame-stat-value')].map((el) => el.textContent.trim());
      return stats.length === 2 && stats.every(Boolean);
    })));
  check('parent guide has a subject filter', prRoot.querySelectorAll('.guide-filter .age-chip').length === SUBJECTS.length + 1);

  // Saring menurut mata pelajaran mempersempit daftar.
  const pick = prRoot.querySelector('.guide-filter .age-chip[data-id="agama"]');
  pick?.click();
  const shown = [...prRoot.querySelectorAll('.mg-guide-card')];
  check('subject filter narrows the guide',
    shown.length > 0 && shown.length < MINIGAMES.length
    && MINIGAMES.filter((m) => m.subject === 'agama').length === shown.length);
  prRoot.querySelector('.guide-filter .age-chip[data-id="all"]')?.click();
  check('clearing the filter restores every card',
    prRoot.querySelectorAll('.mg-guide-card').length === MINIGAMES.length);
}

const cfg = {
  gridN: 8, timer: 'off', enabledGames: [],
  players: [
    { id: 0, name: 'Ana', avatar: '🐼', tier: 'TK B' },
    { id: 1, name: 'Budi', avatar: '🐯', tier: '1 SD' },
  ],
};
const game = new Game(cfg, 999);
const boardRoot = newRoot();
const cleanup = renderBoard(boardRoot, { mode: 'local', game }, app);
check('board renders all tiles', boardRoot.querySelectorAll('.tile').length === 64);
const firstTile = boardRoot.querySelector('.tile');
check('board tiles carry illustrated SVG art', boardRoot.querySelectorAll('.tile .tile-svg').length === 64);
check('board tiles are labelled for screen readers',
  !!firstTile && /·/.test(firstTile.getAttribute('aria-label') || ''));
const startTile = boardRoot.querySelector('.tile-start');
const finishTile = boardRoot.querySelector('.tile-finish');
check('board marks exactly one start and one finish tile',
  boardRoot.querySelectorAll('.tile-start').length === 1 && boardRoot.querySelectorAll('.tile-finish').length === 1);
check('start tile is A1 and labelled Mulai',
  !!startTile && /Mulai/.test(startTile.getAttribute('aria-label') || ''));
check('finish tile is the last tile and labelled Selesai',
  !!finishTile && /Selesai/.test(finishTile.getAttribute('aria-label') || ''));
check('board tiles show a path-direction arrow',
  boardRoot.querySelectorAll('.tile .tile-dir').length === 62 &&
  !!boardRoot.querySelector('.tile-dir.dir-right') &&
  !!boardRoot.querySelector('.tile-dir.dir-left'));
check('board renders pawns', boardRoot.querySelectorAll('.pawn').length === 2);
check('board has roll control', !!boardRoot.querySelector('.controls .btn'));

// Rolling opens the centred dice pop-up (assert the pre-roll frame; cleanup cancels it).
boardRoot.querySelector('.controls .btn').click();
const diceOverlay = document.body.querySelector('.dice-overlay');
check('dice pop-up opens on roll', !!diceOverlay);
check('dice pop-up shows a 3x3 pip die', diceOverlay?.querySelectorAll('.dice-pop-die .pip').length === 9);
check('dice pop-up is tumbling', !!diceOverlay?.querySelector('.dice-pop-die.rolling'));
check('dice pop-up names the roller', /Giliran/.test(diceOverlay?.querySelector('.dice-pop-eyebrow')?.textContent || ''));

const endView = game.view();
const endRoot = newRoot();
renderEnd(endRoot, { view: endView }, app);
check('end shows podium', endRoot.querySelectorAll('.podium .place').length > 0);
{
  const overlay = document.body.querySelector('.celebrate-overlay');
  check('end shows a congratulation pop-up', !!overlay);
  check('congratulation pop-up has confetti + trophy',
    !!overlay && overlay.querySelectorAll('.confetti-piece').length > 0 && !!overlay.querySelector('.celebrate-trophy'));
  check('congratulation pop-up names the champion',
    !!overlay && /Juara 1/.test(overlay.querySelector('.celebrate-winner')?.textContent || ''));
  check('congratulation pop-up has a see-podium button',
    !!overlay?.querySelector('.celebrate-actions .btn.primary'));
  overlay?.querySelector('.celebrate-actions .btn.primary')?.click();
  check('tapping the pop-up starts dismissing it',
    document.body.querySelector('.celebrate-overlay')?.classList.contains('closing'));
  document.body.querySelectorAll('.celebrate-overlay').forEach((el) => el.remove());
}
{
  const audio = await import('../public/js/audio.js');
  const assets = await import('../public/js/audioAssets.js');
  check('audio exposes the celebration fanfare + tune',
    typeof audio.sfx?.fanfare === 'function'
    && typeof audio.playCelebrationMusic === 'function'
    && typeof audio.stopCelebrationMusic === 'function');
  check('audio exposes background-music controls',
    typeof audio.startBackgroundMusic === 'function'
    && typeof audio.stopBackgroundMusic === 'function'
    && typeof audio.setMusicEnabled === 'function'
    && typeof audio.isMusicEnabled === 'function');
  check('a background-music track is bundled + mapped',
    assets.musicIds().includes('dangde-theme') && assets.hasMusicAsset('dangde-theme'));
  const wasOn = audio.isMusicEnabled();
  const offOk = audio.setMusicEnabled(false) === false && audio.isMusicEnabled() === false;
  const onOk = audio.setMusicEnabled(true) === true && audio.isMusicEnabled() === true;
  audio.setMusicEnabled(wasOn);
  check('music preference toggles cleanly', offOk && onOk);
}

cleanup();
check('board cleanup tears down the dice pop-up', !document.body.querySelector('.dice-overlay'));

console.log('\n— moment pop-up —');
const { showMoment } = await import('../public/js/ui.js');
{
  const closed = showMoment({ emoji: '🪜', title: 'Naik Tangga!', detail: 'Ana melesat ke atas!', kind: 'good' });
  const overlay = document.body.querySelector('.moment-overlay');
  check('moment overlay appears', !!overlay);
  check('moment shows emoji, title and detail',
    overlay?.querySelector('.moment-emoji')?.textContent === '🪜'
    && overlay?.querySelector('.moment-title')?.textContent === 'Naik Tangga!'
    && overlay?.querySelector('.moment-detail')?.textContent === 'Ana melesat ke atas!');
  check('moment carries its tone', !!overlay?.querySelector('.moment-card.good') && overlay?.getAttribute('aria-live') === 'polite');
  overlay?.click(); // tap to continue closes early
  await closed;
  check('moment closes on tap', !document.body.querySelector('.moment-overlay'));
}

console.log('\n— modal teardown race —');
{
  const { openModal } = await import('../public/js/ui.js');
  const root = document.getElementById('modal-root');
  const tag = (cls) => { const d = document.createElement('div'); d.className = cls; return d; };
  const a = openModal(() => tag('modal-a'));
  check('modal A renders', !!root.querySelector('.modal-a'));
  a.close(); // schedules teardown ~200ms later
  const b = openModal(() => tag('modal-b')); // e.g. the ladder's 2nd question
  check('a modal opened right after closing another still shows', !!root.querySelector('.modal-b'));
  await new Promise((r) => setTimeout(r, 320)); // let A's stale teardown fire
  check('closing a modal does not wipe the newer one',
    !!root.querySelector('.modal-b') && !!root.querySelector('.modal-backdrop') && root.classList.contains('open'));
  b.close();
  await new Promise((r) => setTimeout(r, 260));
  check('the newest modal still tears down cleanly',
    !root.querySelector('.modal-b') && !root.classList.contains('open'));
}

console.log('\n— mini-games —');
const { MINIGAMES } = await import('../public/js/data/minigames.js');
const { runMiniGame } = await import('../public/js/minigames/index.js');
for (const mg of MINIGAMES) {
  const r = newRoot();
  let threw = false;
  try {
    const p = runMiniGame(mg.id, r, { tier: '1 SD', mode: 'normal' });
    p.catch(() => {});
  } catch (e) { threw = true; console.log('   ', e.message); }
  check(`${mg.id} renders`, !threw && r.childNodes.length > 0);
}

// Art pass: ambiguous emoji were replaced by hand-drawn inline SVG (data/art.js).
{
  const { ART, art, clockSVG } = await import('../public/js/data/art.js');
  check('art registry exposes illustrations', Object.keys(ART).length >= 15 && /<svg/.test(art('angklung')));
  check('art returns empty for an unknown id', art('tidak-ada') === '');
  check('clock art draws an analog face with hands', /<line/.test(clockSVG(7, 0)) && /<circle/.test(clockSVG(7, 0)));
  const artGames = [
    ['sholat', await import('../public/js/minigames/sholat.js')],
    ['jamWaktu', await import('../public/js/minigames/jamWaktu.js')],
    ['nusantara', await import('../public/js/minigames/nusantara.js')],
    ['tebakSuara', await import('../public/js/minigames/tebakSuara.js')],
  ];
  for (const [name, mod] of artGames) {
    const r = newRoot();
    try { mod.run(r, { tier: '2 SD', mode: 'normal' }); } catch { /* ignore */ }
    check(`${name} renders inline-SVG art`, r.querySelectorAll('.art-svg').length > 0);
  }
}

// Regression: Susun Kata must drop the letter into the slot, not stringify its {ch,i} record.
{
  const { run: runKata } = await import('../public/js/minigames/kata.js');
  const r = newRoot();
  runKata(r, { tier: '7-13', mode: 'ladder' })?.catch(() => {});
  r.querySelector('.letter')?.click();
  const slot = r.querySelector('.answer-slot');
  check('susun kata fills the slot with a letter (no [object Object])',
    !!slot && slot.textContent.length === 1 && !r.textContent.includes('[object'));
}

console.log('\n— macro-games —');
const { renderKereta } = await import('../public/js/screens/macro/kereta.js');
const { renderPasar } = await import('../public/js/screens/macro/pasar.js');
const { renderKebunAjaib } = await import('../public/js/screens/macro/kebunAjaib.js');
const { renderBenteng } = await import('../public/js/screens/macro/benteng.js');
const { renderPasangRasa } = await import('../public/js/screens/macro/pasangRasa.js');
const macroCases = [
  { name: 'kereta', render: renderKereta, board: '.train-track', child: '.station', count: 12 },
  { name: 'pasar', render: renderPasar, board: '.market-grid', child: '.stall', count: 16 },
  { name: 'kebun-ajaib', render: renderKebunAjaib, board: '.garden-grid', child: '.garden-spot', count: 6 },
  { name: 'benteng', render: renderBenteng, board: '.hex-board', child: '.hex', count: 19 },
  { name: 'pasang-rasa', render: renderPasangRasa, board: '.taste-grid', child: '.taste-card', count: 6 },
];
for (const mc of macroCases) {
  const r = newRoot();
  let threw = false;
  try { mc.render(r, {}, app); } catch (e) { threw = true; console.log('   ', e.message); }
  const startBtn = r.querySelector('.macro-actions .btn');
  check(`${mc.name} setup renders`, !threw && !!startBtn);
  if (startBtn) startBtn.click();
  const els = r.querySelector(`${mc.board}`)?.querySelectorAll(mc.child);
  check(`${mc.name} board renders`, (els?.length || 0) >= mc.count);
}

console.log('\n— solo (main sendiri) games —');
const { renderKiko } = await import('../public/js/screens/macro/kiko.js');
const { renderPulauBintang } = await import('../public/js/screens/macro/pulauBintang.js');
const { renderDetektif } = await import('../public/js/screens/macro/detektif.js');
const soloCases = [
  { name: 'kiko', render: renderKiko, board: '.pet-needs', child: '.pet-need', count: 4 },
  { name: 'pulau-bintang', render: renderPulauBintang, board: '.island-grid', child: '.island-card', count: 6 },
  { name: 'detektif', render: renderDetektif, board: '.mission-list', child: '.mission-card', count: 3 },
];
for (const sc of soloCases) {
  const r = newRoot();
  let threw = false;
  try { sc.render(r, {}, app); } catch (e) { threw = true; console.log('   ', e.message); }
  const startBtn = r.querySelector('.macro-actions .btn');
  check(`${sc.name} setup renders`, !threw && !!startBtn);
  if (startBtn) startBtn.click();
  const els = r.querySelector(sc.board)?.querySelectorAll(sc.child);
  check(`${sc.name} board renders`, (els?.length || 0) >= sc.count);
}

console.log('\n— helpers —');
const { choice, orderChallenge } = await import('../public/js/minigames/common.js');
const c1 = newRoot();
const cp = choice(c1, { prompt: 'x', speakText: '', options: [{ label: 'a', correct: false }, { label: 'b', correct: true }] });
c1.querySelectorAll('.option')[1].click();
check('choice resolves true on correct', (await cp) === true);

const c2 = newRoot();
const cp2 = choice(c2, { prompt: 'x', speakText: '', options: [{ label: 'a', correct: false }, { label: 'b', correct: false }] });
c2.querySelectorAll('.option')[0].click();
check('choice resolves false on wrong', (await cp2) === false);

const o1 = newRoot();
const op = orderChallenge(o1, { prompt: 'x', speakText: '', items: [{ label: 'satu', emoji: '1' }, { label: 'dua', emoji: '2' }] });
for (const want of ['satu', 'dua']) {
  const card = [...o1.querySelectorAll('.tray-card')].find((c) => c.textContent.includes(want));
  card.click();
}
o1.querySelector('.btn.primary').click();
check('orderChallenge resolves true on correct order', (await op) === true);

console.log('\n— engine —');
const { coordOf, indexOf } = await import('../public/js/engine.js');
check('A1 maps to index 0', indexOf('A1', 5) === 0);
check('5x5 finish is E5', coordOf(24, 5) === 'E5');
check('8x8 finish is H1', coordOf(63, 8) === 'H1');
check('10x10 finish is J1', coordOf(99, 10) === 'J1');

console.log('\n— topbar —');
{
  const audio = await import('../public/js/audio.js');
  await import('../public/js/app.js');
  window.dispatchEvent(new window.Event('DOMContentLoaded'));
  const bar = document.getElementById('app').querySelector('.topbar');
  const musicBtn = bar?.querySelector('.btn.icon[aria-label="Musik latar"]');
  check('topbar has a background-music toggle', !!musicBtn);
  const before = musicBtn?.getAttribute('aria-pressed');
  musicBtn?.click();
  const after = musicBtn?.getAttribute('aria-pressed');
  check('music toggle flips its pressed state', before !== after && after === String(audio.isMusicEnabled()));
  musicBtn?.click(); // restore
}

console.log('\n— voice channel (asset vs TTS) —');
{
  // Fake media + TTS so we can prove a recorded clip and speech never overlap.
  const spoken = [];
  const cancelled = [];
  globalThis.SpeechSynthesisUtterance = function (t) { this.text = t; };
  window.speechSynthesis = {
    speaking: false,
    getVoices: () => [],
    cancel() { cancelled.push(1); },
    speak(u) { spoken.push(u.text); },
  };
  const played = [];
  globalThis.Audio = function (src) {
    this.src = src; this.paused = true; this.ended = false; this.currentTime = 0; this.volume = 1;
    this.play = () => { this.paused = false; played.push(src); return Promise.resolve(); };
    this.pause = () => { this.paused = true; };
    this.addEventListener = () => {};
  };
  const audio = await import('../public/js/audio.js');
  const assets = await import('../public/js/audioAssets.js');
  audio.setAudioEnabled(true);

  // A recorded clip plays...
  audio.narrate('correct', 'Hebat! Jawabanmu benar!');
  check('recorded narration plays when an asset exists',
    assets.isVoicePlaying() && played.some((s) => s.endsWith('/correct.mp3')));
  // ...and a TTS line must stop it rather than talk over it.
  audio.speak('Sekarang giliranmu');
  check('TTS interrupts the recorded clip (never both at once)', !assets.isVoicePlaying());

  // Back-to-back TTS keeps only the last line (stale phrase chains are dropped).
  spoken.length = 0;
  audio.speak('satu');
  audio.speak('dua');
  await new Promise((r) => setTimeout(r, 180));
  check('back-to-back TTS speaks only the latest line', spoken.length === 1 && spoken[0] === 'dua');

  // A recorded clip must likewise cancel in-flight TTS.
  spoken.length = 0;
  const cancelledBefore = cancelled.length;
  audio.speak('tiga');
  audio.narrate('tryAgain', 'Coba lagi ya');
  check('recorded narration cancels in-flight TTS',
    cancelled.length > cancelledBefore && spoken.length === 0 && assets.isVoicePlaying());

  check('audio exposes isSpeaking()', typeof audio.isSpeaking === 'function');

  // Fixed lines are keyed by their text so any recorded clip is preferred without
  // a per-call-site id (see data/speechKey.js).
  const speech = await import('../public/js/data/speechKey.js');
  const manifest = await import('../public/js/audioAssetManifest.js');
  check('speech manifest maps fixed lines to local clips',
    Object.keys(manifest.SPEECH_ASSETS || {}).length > 50
    && Object.values(manifest.SPEECH_ASSETS).every((p) => p.startsWith('/audio/voice/')));
  check('speechKey normalizes emoji, case and spacing',
    speech.speechKey('Hore! 🎉  Anak Hebat') === 'hore! anak hebat');
  check('a fixed line resolves to its clip',
    Boolean(manifest.SPEECH_ASSETS[speech.speechKey('Kotak istirahat. Aman!')]));
  played.length = 0;
  audio.speak('Kotak istirahat. Aman!');
  check('speak() plays the recorded clip for a fixed line',
    assets.isVoicePlaying() && played.some((s) => s.includes('/audio/voice/') && s.endsWith('.mp3')));

  audio.stopSpeaking();

  // The six real Tebak Suara sounds must ship as local files, not TTS onomatopoeia.
  const sfxIds = ['cat', 'train', 'frog', 'rain', 'angklung', 'guitar'];
  const PUBLIC = new URL('../public/', import.meta.url);
  check('every Tebak Suara sound is bundled in the manifest',
    sfxIds.every((id) => (manifest.SOUND_ASSETS?.[id] || '').startsWith('/audio/sfx/')));
  check('every bundled sound-effect file exists on disk',
    sfxIds.every((id) => {
      const rel = manifest.SOUND_ASSETS?.[id];
      return rel && fs.existsSync(new URL(rel.replace(/^\//, ''), PUBLIC));
    }));
  check('playSoundAsset plays a bundled effect',
    assets.playSoundAsset('cat'));

  audio.setMusicEnabled(false); // keep the rest of the run quiet
}

check('no console.error occurred', errors.length === 0);

console.log(`\n${failures === 0 ? '✅ SMOKE PASSED' : `❌ SMOKE FAILED (${failures})`}\n`);
process.exit(failures === 0 ? 0 : 1);
