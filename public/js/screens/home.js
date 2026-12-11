// screens/home.js — Home dashboard: featured game, a live age filter, and the
// full game library. Every card is a big tap target; nothing links out and no
// account/personal data is involved (child-safe by design).
import { h, clear, openModal, toast } from '../ui.js';
import * as audio from '../audio.js';
import { MINIGAMES, AGE_TIERS } from '../data/minigames.js';
import { art } from '../data/art.js';

/**
 * Render an illustration by id, falling back to its emoji when art.js has no
 * entry for it (art.js is the single source of truth for pictograms).
 * `cls` picks the size context: 'art-figure' (block artwork such as a cover)
 * or 'art-inline' (a small glyph sitting beside text).
 */
function glyph(id, emoji, cls = 'art-figure') {
  const svg = art(id);
  return svg
    ? h('span', { class: cls, html: svg, 'aria-hidden': 'true' })
    : h('span', { class: cls, text: emoji || '', 'aria-hidden': 'true' });
}
/** A small inline pictogram (replaces a leading emoji inside a label). */
const ico = (id, emoji) => glyph(id, emoji, 'art-inline');
/** Age-tier id -> illustration id (kept local so AGE_TIERS data stays emoji-only). */
const AGE_ART = { '1-3': 'ikon-botol', '4-6': 'ikon-puzzle', '7-13': 'ikon-tas', '14+': 'ikon-pesta' };

// `theme` = [from, to] gradient for the card cover; `solo` flags single-player.
const CATALOG = [
  {
    id: 'trick-or-answer',
    title: 'Trick or Answer',
    subtitle: 'Ular Tangga Edukasi',
    emoji: '🐍🪜',
    art: 'ular-tangga',
    theme: ['#6fb8a6', '#a9d5c4'],
    ages: ['4-6', '7-13', '14+'],
    players: '2–6 Pemain',
    duration: '10–20 menit',
    playable: true,
    hot: true,
  },
  {
    id: 'kereta-nusantara',
    title: 'Petualangan Kereta Nusantara',
    subtitle: 'Jelajah Rel & Kebudayaan',
    emoji: '🚂',
    art: 'kereta-api',
    theme: ['#7aa9cf', '#9fadd8'],
    ages: ['4-6', '7-13'],
    players: '2–6 Pemain',
    duration: '15–25 menit',
    playable: true,
    screen: 'kereta',
  },
  {
    id: 'pasar-raya-ceria',
    title: 'Pasar Raya Ceria',
    subtitle: 'Belanja & Berhitung',
    emoji: '🛒',
    art: 'keranjang',
    theme: ['#6cc19a', '#a1d6a6'],
    ages: ['4-6', '7-13'],
    players: '2–4 Pemain',
    duration: '10–20 menit',
    playable: true,
    screen: 'pasar',
  },
  {
    id: 'kebun-ajaib',
    title: 'Kebun Ajaib Dangde',
    subtitle: 'Rawat Hewan & Tanaman',
    emoji: '🌻',
    art: 'bunga-matahari',
    theme: ['#dcc06f', '#8cc3a3'],
    ages: ['1-3', '4-6'],
    players: '1–4 Pemain',
    duration: '5–10 menit',
    playable: true,
    screen: 'kebun-ajaib',
  },
  {
    id: 'benteng-juara',
    title: 'Benteng Juara',
    subtitle: 'Kuis Rebut Wilayah',
    emoji: '🏰',
    art: 'istana',
    theme: ['#8f86c9', '#7f96bf'],
    ages: ['7-13', '14+'],
    players: '2–6 Pemain',
    duration: '15–25 menit',
    playable: true,
    screen: 'benteng',
  },
  {
    id: 'teman-kiko',
    title: 'Teman Kiko',
    subtitle: 'Rawat Hewan Peliharaan',
    emoji: '🐾',
    art: 'cakar',
    theme: ['#df9c86', '#dfc07a'],
    ages: ['1-3', '4-6'],
    players: '1 Pemain',
    duration: '5–10 menit',
    playable: true,
    solo: true,
    screen: 'kiko',
  },
  {
    id: 'pulau-bintang',
    title: 'Petualangan Pulau Bintang',
    subtitle: 'Jelajah 6 Pulau Tematik',
    emoji: '🏝️',
    art: 'pulau',
    theme: ['#7aa9cf', '#7fc7a6'],
    ages: ['4-6', '7-13'],
    players: '1 Pemain',
    duration: '10–20 menit',
    playable: true,
    solo: true,
    screen: 'pulau-bintang',
  },
  {
    id: 'detektif-cilik',
    title: 'Misi Harian Detektif Cilik',
    subtitle: 'Misi Harian & Buku Stiker',
    emoji: '🕵️',
    art: 'detektif',
    theme: ['#9fadd8', '#8f86c9'],
    ages: ['4-6', '7-13', '14+'],
    players: '1 Pemain',
    duration: '5–10 menit',
    playable: true,
    solo: true,
    screen: 'detektif',
  },
  {
    id: 'pasang-rasa',
    title: 'Pasang Rasa!',
    subtitle: 'Cocokkan Rasa & Makanan',
    emoji: '😋',
    art: 'pasang-rasa',
    theme: ['#f2a6bd', '#f6d78c'],
    ages: ['4-6', '7-13', '14+'],
    players: '2–6 Pemain',
    duration: '10–20 menit',
    playable: true,
    screen: 'pasang-rasa',
  },
  {
    id: 'coming-kebun',
    title: 'Kebun Binatang Pintar',
    subtitle: 'Berhitung & Bandingkan',
    emoji: '🦁',
    art: 'singa',
    theme: ['#dfc07a', '#d3a54c'],
    ages: ['1-3', '4-6'],
    players: '1–4 Pemain',
    duration: '5–10 menit',
    playable: false,
  },
  {
    id: 'coming-kata',
    title: 'Susun Kata',
    subtitle: 'Belajar Suku Kata',
    emoji: '🔤',
    art: 'balok-huruf',
    theme: ['#cf7f7f', '#dfa181'],
    ages: ['4-6', '7-13'],
    players: '1–4 Pemain',
    duration: '5–10 menit',
    playable: false,
  },
  {
    id: 'coming-warna',
    title: 'Studio Mewarnai',
    subtitle: 'Kenali Warna',
    emoji: '🎨',
    art: 'palet',
    theme: ['#df9c86', '#dfc07a'],
    ages: ['1-3', '4-6'],
    players: '1–6 Pemain',
    duration: '5–15 menit',
    playable: false,
  },
];

const PLAYABLE = CATALOG.filter((g) => g.playable);

export function renderHome(root, _params, app) {
  const state = app.state;
  if (!state.ageFilter) state.ageFilter = 'all';

  const featured = CATALOG.find((g) => g.hot) || CATALOG[0];

  // ----- hero -----
  const hero = h('section', { class: 'hero' },
    h('div', { class: 'hero-sparkles', 'aria-hidden': 'true' }, ico('ikon-kedip', '✨'), ico('ikon-awan', '☁️'), ico('ikon-bintang', '⭐')),
    h('div', { class: 'hero-copy' },
      h('span', { class: 'eyebrow' }, ico('ikon-balon', '🎈'), h('span', { text: 'Waktunya bermain sambil belajar' })),
      h('h1', null, 'Halo, teman Dangde! ', h('span', { style: { color: 'var(--primary)' }, text: 'Mau main apa hari ini?' })),
      h('p', { text: `${PLAYABLE.length} permainan seru siap dimainkan — sendiri atau bersama keluarga. Pilih satu, lalu kumpulkan bintang!` }),
      h('div', { class: 'hero-actions' },
        h('button', { class: 'btn primary big', onclick: () => scrollToLibrary() }, ico('ikon-roket', '🚀'), h('span', { text: 'Mulai Petualangan' })),
        h('button', { class: 'btn ghost', onclick: () => audio.narrate('greetHomeListen', 'Halo teman Dangde! Selamat datang! Pilih permainan yang kamu suka, lalu kita bermain sambil belajar!') }, ico('ikon-speaker', '🔊'), h('span', { text: 'Dengarkan sapaan' })),
      ),
      h('div', { class: 'hero-stats' },
        h('span', { class: 'stat-chip' }, h('strong', { text: String(PLAYABLE.length) }), h('span', { text: ' game siap main' })),
        h('span', { class: 'stat-chip' }, h('strong', { text: String(MINIGAMES.length) }), h('span', { text: ' mini-game belajar' })),
        h('span', { class: 'stat-chip safe' }, h('strong', { text: '0' }), h('span', { text: ' iklan & data pribadi' })),
      ),
    ),
    h('div', { class: 'hero-mascots', 'aria-hidden': 'true' },
      glyph('singa', '🦁'), glyph('katak', '🐸'), glyph('unicorn', '🦄'),
    ),
  );

  // ----- featured row -----
  const featuredRow = h('section', { class: 'dashboard-actions', 'aria-label': 'Pilihan utama' },
    h('div', {
      class: 'quick-start-card',
      role: 'button', tabindex: '0',
      onclick: () => openGame(featured, app),
      onkeydown: (e) => activateOnKey(e, () => openGame(featured, app)),
    },
      h('div', { class: 'quick-start-emoji', style: { backgroundImage: `linear-gradient(140deg, ${featured.theme[0]}, ${featured.theme[1]})` } }, glyph(featured.art, featured.emoji)),
      h('div', { class: 'quick-start-copy' },
        h('span', { class: 'eyebrow' }, ico('ikon-bintang', '⭐'), h('span', { text: 'PILIHAN HARI INI' })),
        h('h2', { text: featured.title }),
        h('p', { text: `${featured.subtitle} · ${featured.players}` }),
      ),
      h('span', { class: 'btn primary quick-start-cta', text: '▶ Main Sekarang' }),
    ),
    h('button', { class: 'browse-card', onclick: () => openCatalog(app, state) },
      glyph('ikon-puzzle', '🧩'),
      h('strong', { text: 'Jelajahi Semua' }),
      h('small', { text: `${CATALOG.length} permainan & daftar lengkap` }),
    ),
  );

  // ----- library -----
  const libraryGrid = h('div', { class: 'grid-cards dashboard-grid' });
  const comingGrid = h('div', { class: 'grid-cards coming-grid' });
  const countPill = h('span', { class: 'count-pill' });
  const emptyState = h('div', { class: 'library-empty', hidden: true },
    glyph('ikon-kompas', '🧭'),
    h('p', { class: 'muted', text: 'Belum ada permainan untuk usia ini. Coba pilih usia lain ya!' }),
    h('button', { class: 'btn ghost small', text: 'Tampilkan semua', onclick: () => selectAge('all') }),
  );
  const comingSection = h('section', { class: 'coming-section' });

  const ageBar = h('div', { class: 'age-bar dashboard-age-bar' });
  const filters = [{ id: 'all', label: 'Semua', emoji: '✨', art: 'ikon-kedip' }, ...AGE_TIERS.map((t) => ({ ...t, art: AGE_ART[t.id] }))];
  for (const f of filters) {
    ageBar.append(h('button', {
      class: `age-chip ${state.ageFilter === f.id ? 'active' : ''}`,
      onclick: () => selectAge(f.id),
      dataset: { id: f.id },
    }, ico(f.art, f.emoji), h('span', { text: f.label })));
  }

  const librarySection = h('section', { class: 'library-section', id: 'game-library' },
    h('div', { class: 'library-head' },
      h('div', { class: 'section-title' }, ico('ikon-gamepad', '🎮'), h('span', { text: 'Mainkan Sekarang' })),
      countPill,
    ),
    h('p', { class: 'muted library-hint', text: 'Pilih usia untuk menampilkan permainan yang paling pas.' }),
    ageBar,
    libraryGrid,
    emptyState,
  );

  root.append(
    hero,
    featuredRow,
    librarySection,
    comingSection,
    h('section', { class: 'dashboard-tip' },
      glyph('ikon-lampu', '💡'),
      h('div', null,
        h('strong', { text: 'Tip untuk orang tua' }),
        h('p', { text: 'Main bersama membuat waktu belajar terasa lebih seru. Semua permainan berjalan tanpa akun dan tanpa iklan.' }),
      ),
    ),
  );

  renderLibrary();
  audio.narrate('greetHome', 'Halo teman Dangde! Selamat datang di Dangde Games Studio! Ayo pilih usia pemain, lalu tekan mulai petualangan!');

  // ----- helpers (hoisted) -----
  function matches(game) {
    return state.ageFilter === 'all' || game.ages.includes(state.ageFilter);
  }

  function scrollToLibrary() {
    audio.sfx.click();
    librarySection.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }

  function selectAge(id) {
    state.ageFilter = id;
    audio.sfx.click();
    for (const chip of ageBar.children) chip.classList.toggle('active', chip.dataset.id === id);
    renderLibrary();
  }

  function renderLibrary() {
    const playable = PLAYABLE.filter(matches);
    const coming = CATALOG.filter((g) => !g.playable && matches(g));

    clear(libraryGrid);
    libraryGrid.append(...playable.map((game) => gameCard(game, app)));
    countPill.textContent = `${playable.length} permainan`;
    emptyState.hidden = playable.length > 0;

    clear(comingGrid);
    comingGrid.append(...coming.map((game) => gameCard(game, app, { compact: true })));
    clear(comingSection);
    if (coming.length) {
      comingSection.append(
        h('div', { class: 'section-title' }, ico('ikon-proyek', '🚧'), h('span', { text: 'Segera Hadir' })),
        h('p', { class: 'muted library-hint', text: 'Sedang disiapkan — nantikan ya!' }),
        comingGrid,
      );
    }
  }
}

function ageLabel(ages) {
  return ages.map((a) => AGE_TIERS.find((t) => t.id === a)?.label.split(' ')[0] ?? a).join(', ');
}

function activateOnKey(event, fn) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    fn();
  }
}

function openGame(game, app) {
  audio.sfx.click();
  if (game.playable) app.go(game.screen || 'sandbox', { gameId: game.id });
  else toast('Game ini segera hadir! 🚧');
}

function gameCard(game, app, { compact = false } = {}) {
  const [from, to] = game.theme || ['#dcd1ff', '#ffc6dc'];
  const tag = game.hot
    ? h('span', { class: 'cover-tag hot' }, ico('ikon-api', '🔥'), h('span', { text: 'Unggulan' }))
    : !game.playable ? h('span', { class: 'cover-tag', text: 'Segera' })
      : game.solo ? h('span', { class: 'cover-tag solo' }, ico('ikon-anak', '👤'), h('span', { text: '1 Pemain' }))
        : null;
  const card = h('article', {
    class: `game-card ${game.playable ? '' : 'is-soon'} ${compact ? 'compact' : ''}`,
    role: 'button', tabindex: '0', 'aria-label': game.title,
    onclick: () => openGame(game, app),
    onkeydown: (e) => activateOnKey(e, () => openGame(game, app)),
  },
    h('div', { class: 'cover', style: { backgroundImage: `linear-gradient(135deg, ${from}, ${to})` } },
      glyph(game.art, game.emoji),
      tag,
    ),
    h('div', { class: 'game-card-body' },
      h('h3', { text: game.title }),
      h('p', { class: 'muted', text: game.subtitle }),
      h('div', { class: 'meta' },
        h('span', { class: 'badge age', text: ageLabel(game.ages) }),
        h('span', { class: 'badge' }, ico('ikon-grup', '👥'), h('span', { text: game.players })),
        h('span', { class: 'badge' }, ico('ikon-stopwatch', '⏱'), h('span', { text: game.duration })),
      ),
    ),
    game.playable
      ? h('span', { class: 'btn primary block', text: '▶ Mainkan' })
      : h('span', { class: 'btn ghost block' }, ico('ikon-proyek', '🚧'), h('span', { text: 'Segera Hadir' })),
  );
  return card;
}

function openCatalog(app, state) {
  openModal((modal) => {
    const list = CATALOG.filter((g) => state.ageFilter === 'all' || g.ages.includes(state.ageFilter));
    const proxy = { go: (...args) => { modal.close(); app.go(...args); } };
    return h('div', { class: 'catalog-drawer' },
      h('div', { class: 'menu-head' },
        h('div', null, h('span', { class: 'eyebrow' }, ico('ikon-gamepad', '🎮'), h('span', { text: 'KATALOG' })), h('h2', { text: 'Pilih permainanmu' })),
        h('button', { class: 'btn icon ghost', text: '✕', title: 'Tutup katalog', onclick: () => modal.close() }),
      ),
      h('p', { class: 'muted', text: state.ageFilter === 'all' ? 'Semua permainan yang tersedia.' : 'Pilihan untuk usia yang kamu pilih.' }),
      h('div', { class: 'grid-cards catalog-grid' }, list.length
        ? list.map((game) => gameCard(game, proxy))
        : h('p', { class: 'muted center', text: 'Belum ada permainan untuk usia ini.' })),
      h('div', { class: 'catalog-mini-note' }, ico('ikon-bintang', '🌟'), h('span', { text: `${MINIGAMES.length} mini-game pembelajaran tersedia di dalam Trick or Answer.` })),
    );
  }, { dismissible: true });
}
