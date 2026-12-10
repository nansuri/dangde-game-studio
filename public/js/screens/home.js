// screens/home.js — Home lobby & game catalog with age filter.
import { h, openModal } from '../ui.js';
import * as audio from '../audio.js';
import { MINIGAMES, AGE_TIERS } from '../data/minigames.js';

const CATALOG = [
  {
    id: 'trick-or-answer',
    title: 'Trick or Answer',
    subtitle: 'Ular Tangga Edukasi',
    emoji: '🐍🪜',
    ages: ['4-6', '7-13', '14+'],
    players: '2–6 Pemain',
    duration: '10–20 menit',
    playable: true,
    hot: true,
  },
  {
    id: 'coming-kebun',
    title: 'Kebun Binatang Pintar',
    subtitle: 'Berhitung & Bandingkan',
    emoji: '🦁',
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
    ages: ['1-3', '4-6'],
    players: '1–6 Pemain',
    duration: '5–15 menit',
    playable: false,
  },
  {
    id: 'kereta-nusantara',
    title: 'Petualangan Kereta Nusantara',
    subtitle: 'Jelajah Rel Nusantara',
    emoji: '🚂',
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
    ages: ['1-3', '4-6'],
    players: '1 Pemain',
    duration: '5–10 menit',
    playable: true,
    screen: 'kiko',
  },
  {
    id: 'pulau-bintang',
    title: 'Petualangan Pulau Bintang',
    subtitle: 'Jelajah 6 Pulau Tematik',
    emoji: '🏝️',
    ages: ['4-6', '7-13'],
    players: '1 Pemain',
    duration: '10–20 menit',
    playable: true,
    screen: 'pulau-bintang',
  },
  {
    id: 'detektif-cilik',
    title: 'Misi Harian Detektif Cilik',
    subtitle: 'Misi Harian & Buku Stiker',
    emoji: '🕵️',
    ages: ['4-6', '7-13', '14+'],
    players: '1 Pemain',
    duration: '5–10 menit',
    playable: true,
    screen: 'detektif',
  },
];

export function renderHome(root, _params, app) {
  const state = app.state;

  const hero = h('div', { class: 'hero' },
    h('div', { class: 'hero-sparkles', text: '✨ ☁️ ⭐' }),
    h('div', { class: 'hero-copy' },
      h('span', { class: 'eyebrow', text: '🎈 Waktunya bermain sambil belajar' }),
      h('h1', null, 'Halo, teman Dangde! ', h('span', { style: { color: 'var(--primary)' }, text: 'Siap berpetualang?' })),
      h('p', { text: 'Pilih permainan, ajak keluarga, lalu kumpulkan bintang sebanyak-banyaknya!' }),
      h('div', { class: 'hero-actions' },
        h('button', { class: 'btn primary big', text: '🚀 Mulai Petualangan', onclick: () => app.go('sandbox', { gameId: 'trick-or-answer' }) }),
        h('button', { class: 'btn ghost', text: '🔊 Dengarkan sapaan', onclick: () => audio.narrate('greetHomeListen', 'Halo, teman Dangde! Pilih permainan yang kamu suka, lalu mari bermain sambil belajar.') }),
      ),
    ),
    h('div', { class: 'hero-mascots', 'aria-hidden': 'true' },
      h('span', { text: '🦁' }), h('span', { text: '🐸' }), h('span', { text: '🦄' }),
    ),
  );

  const filters = [{ id: 'all', label: 'Semua', emoji: '✨' }, ...AGE_TIERS];
  const ageBar = h('div', { class: 'age-bar dashboard-age-bar' });
  for (const f of filters) {
    ageBar.append(h('button', {
      class: `age-chip ${state.ageFilter === f.id ? 'active' : ''}`,
      onclick: () => {
        state.ageFilter = f.id;
        audio.sfx.click();
        for (const c of ageBar.children) c.classList.toggle('active', c.dataset.id === f.id);
      },
      dataset: { id: f.id },
    }, h('span', { text: f.emoji }), h('span', { text: f.label })));
  }

  const featured = CATALOG[0];

  root.append(
    hero,
    h('section', { class: 'dashboard-actions', 'aria-label': 'Pilihan utama' },
      h('div', { class: 'quick-start-card' },
        h('span', { class: 'quick-start-emoji', text: '🐍🪜' }),
        h('div', { class: 'quick-start-copy' }, h('span', { class: 'eyebrow', text: 'PILIHAN HARI INI' }), h('h2', { text: featured.title }), h('p', { text: 'Ular tangga edukasi untuk dimainkan bersama.' })),
        h('button', { class: 'btn primary', text: 'Main Sekarang', onclick: () => app.go('sandbox', { gameId: featured.id }) }),
      ),
      h('button', { class: 'browse-card', onclick: () => openCatalog(app, state) },
        h('span', { text: '🧩' }), h('strong', { text: 'Jelajahi Game' }), h('small', { text: 'Lihat semua pilihan' }),
      ),
    ),
    h('section', { class: 'age-picker' }, sectionTitle('⭐ Siapa yang akan bermain?'), h('p', { class: 'muted', text: 'Pilih usia untuk menemukan permainan yang cocok.' }), ageBar),
    h('section', { class: 'dashboard-tip' }, h('span', { text: '💡' }), h('div', null, h('strong', { text: 'Tip untuk orang tua' }), h('p', { text: 'Main bersama membuat waktu belajar terasa lebih seru.' }))),
  );
  audio.narrate('greetHome', 'Halo, teman Dangde. Pilih usia pemain atau tekan mulai petualangan untuk bermain ular tangga edukasi.');
}

function sectionTitle(text) {
  return h('div', { class: 'section-title', style: { marginTop: '22px' }, text });
}

function gameCard(game, app) {
  const meta = h('div', { class: 'meta' },
    h('span', { class: 'badge age', text: `Usia ${ageLabel(game.ages)}` }),
    h('span', { class: 'badge', text: `👥 ${game.players}` }),
    h('span', { class: 'badge', text: `⏱ ${game.duration}` }),
    game.hot ? h('span', { class: 'badge hot', text: '🔥 Unggulan' }) : null,
  );
  return h('div', {
    class: 'game-card',
    onclick: () => {
      audio.sfx.click();
      if (game.playable) {
        app.go(game.screen || 'sandbox', { gameId: game.id });
      } else {
        import('../ui.js').then(({ toast }) => toast('Game ini segera hadir! 🚧'));
      }
    },
  },
    h('div', { class: `cover cover-${game.playable ? 'featured' : 'soon'}`, text: game.emoji }),
    h('h3', { text: game.title }),
    h('p', { class: 'muted', style: { margin: 0 }, text: game.subtitle }),
    meta,
    h('button', { class: `btn ${game.playable ? 'primary' : 'ghost'} block`, text: game.playable ? '▶ Yuk, Mainkan!' : 'Segera Hadir' }),
  );
}

function openCatalog(app, state) {
  openModal((modal) => {
    const list = CATALOG.filter((g) => state.ageFilter === 'all' || g.ages.includes(state.ageFilter));
    return h('div', { class: 'catalog-drawer' },
      h('div', { class: 'menu-head' },
        h('div', null, h('span', { class: 'eyebrow', text: '🎮 KATALOG' }), h('h2', { text: 'Pilih permainanmu' })),
        h('button', { class: 'btn icon ghost', text: '✕', title: 'Tutup katalog', onclick: () => modal.close() }),
      ),
      h('p', { class: 'muted', text: state.ageFilter === 'all' ? 'Semua permainan yang tersedia.' : 'Pilihan untuk usia yang kamu pilih.' }),
      h('div', { class: 'grid-cards catalog-grid' }, list.length
        ? list.map((game) => gameCard(game, { go: (...args) => { modal.close(); app.go(...args); } }))
        : h('p', { class: 'muted center', text: 'Belum ada permainan untuk usia ini.' })),
      h('div', { class: 'catalog-mini-note' }, h('span', { text: '🌟' }), h('span', { text: `${MINIGAMES.length} mini-game pembelajaran tersedia di dalam Trick or Answer.` })),
    );
  }, { dismissible: true });
}

function ageLabel(ages) {
  return ages.map((a) => AGE_TIERS.find((t) => t.id === a)?.label.split(' ')[0] ?? a).join(', ');
}
