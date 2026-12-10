// screens/home.js — Home lobby & game catalog with age filter.
import { h } from '../ui.js';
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
];

export function renderHome(root, _params, app) {
  const state = app.state;

  const hero = h('div', { class: 'hero' },
    h('h1', null, 'Selamat datang di ', h('span', { style: { color: 'var(--primary)' }, text: 'Dangde' }), ' 🎉'),
    h('p', { text: 'Portal game seru untuk anak, keluarga, dan guru. Mulai petualangan belajar hari ini!' }),
  );

  const filters = [{ id: 'all', label: 'Semua Umur', emoji: '🌈' }, ...AGE_TIERS];
  const ageBar = h('div', { class: 'age-bar' });
  for (const f of filters) {
    ageBar.append(h('button', {
      class: `age-chip ${state.ageFilter === f.id ? 'active' : ''}`,
      onclick: () => {
        state.ageFilter = f.id;
        audio.sfx.click();
        for (const c of ageBar.children) c.classList.toggle('active', c.dataset.id === f.id);
        renderCards();
      },
      dataset: { id: f.id },
    }, h('span', { text: f.emoji }), h('span', { text: f.label })));
  }

  const cardsWrap = h('div', { class: 'grid-cards' });

  function renderCards() {
    cardsWrap.replaceChildren();
    const list = CATALOG.filter((g) => state.ageFilter === 'all' || g.ages.includes(state.ageFilter));
    if (!list.length) {
      cardsWrap.append(h('p', { class: 'muted center', style: { gridColumn: '1 / -1' }, text: 'Belum ada game untuk kategori ini.' }));
      return;
    }
    for (const game of list) {
      cardsWrap.append(gameCard(game, app));
    }
  }

  renderCards();

  root.append(hero, ageBar, sectionTitle('📚 Katalog Game'), cardsWrap, miniGamesPreview());
  audio.speak('Selamat datang di Dangde Games Studio');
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
        app.go('sandbox', { gameId: game.id });
      } else {
        import('../ui.js').then(({ toast }) => toast('Game ini segera hadir! 🚧'));
      }
    },
  },
    h('div', { class: 'cover', text: game.emoji }),
    h('h3', { text: game.title }),
    h('p', { class: 'muted', style: { margin: 0 }, text: game.subtitle }),
    meta,
    h('button', { class: `btn ${game.playable ? 'primary' : 'ghost'} block`, text: game.playable ? '▶ Mainkan' : 'Segera Hadir' }),
  );
}

function ageLabel(ages) {
  return ages.map((a) => AGE_TIERS.find((t) => t.id === a)?.label.split(' ')[0] ?? a).join(', ');
}

function miniGamesPreview() {
  const wrap = h('div', { class: 'grid-cards' });
  for (const mg of MINIGAMES) {
    wrap.append(h('div', { class: 'game-card', style: { cursor: 'default', gap: '8px' } },
      h('div', { class: 'cover', style: { height: '78px', fontSize: '40px', background: `linear-gradient(140deg, ${mg.color}, #ffffff)` }, text: mg.emoji }),
      h('h3', { style: { fontSize: '1.05rem' }, text: mg.title }),
      h('div', { class: 'meta' }, h('span', { class: 'badge', text: mg.subject })),
    ));
  }
  return h('div', null, sectionTitle('🎮 9 Mini-Game Pembelajaran'), wrap);
}
