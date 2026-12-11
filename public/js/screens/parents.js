// screens/parents.js — "Panduan Orang Tua": a read-only reference that lists
// every learning mini-game and the sub-levels (sub-mini-games) inside it.
//
// Parent-facing and child-safe: no account, no links out, no tracking. The copy
// is fully data-driven from MINIGAMES + PARENT_GUIDE so it can't drift from the
// games themselves.
import { h, clear } from '../ui.js';
import { MINIGAMES, SUBJECTS, SUBJECT_LABELS } from '../data/minigames.js';
import { PARENT_GUIDE_BY_ID } from '../data/parentGuide.js';

const SUBJECT_EMOJI = {
  matematika: '🔢',
  agama: '🕌',
  karakter: '💛',
  sains: '🌱',
  logika: '🧩',
  bahasa: '🔤',
  seni: '🎨',
};

export function renderParents(root, _params, _app) {
  let subject = 'all';

  const intro = h('section', { class: 'guide-intro' },
    h('span', { class: 'eyebrow', text: '👪 UNTUK ORANG TUA' }),
    h('h1', { text: 'Panduan Orang Tua' }),
    h('p', { text: 'Setiap permainan berisi mini-game belajar. Berikut daftar semua mini-game beserta tingkatan (sub-mini-game) di dalamnya, supaya Bapak/Ibu tahu apa yang sedang dilatih anak.' }),
    h('div', { class: 'guide-facts' },
      fact(String(MINIGAMES.length), 'mini-game belajar'),
      fact(String(SUBJECTS.length), 'mata pelajaran'),
      fact('0', 'iklan & data pribadi', 'safe'),
    ),
    h('p', { class: 'guide-note', text: 'Tingkat kesulitan mengikuti Kelas/usia yang dipilih saat menyiapkan pemain (TK, 1 SD, atau 2 SD). Pada kotak tangga, pertanyaan memakai versi yang lebih menantang dan dimainkan dua babak berturut-turut.' }),
  );

  const filterBar = h('div', { class: 'age-bar guide-filter', role: 'group', 'aria-label': 'Saring menurut mata pelajaran' });
  const grid = h('div', { class: 'mg-guide-grid' });
  const countPill = h('span', { class: 'count-pill' });

  root.append(
    intro,
    h('section', { class: 'guide-list' },
      h('div', { class: 'library-head' },
        h('div', { class: 'section-title' }, h('span', { text: '🧩' }), h('span', { text: 'Daftar Mini-Game & Sub-Mini-Game' })),
        countPill,
      ),
      filterBar,
      grid,
    ),
    h('section', { class: 'dashboard-tip guide-tip' },
      h('span', { text: '💡' }),
      h('div', null,
        h('strong', { text: 'Cara membaca daftar ini' }),
        h('p', { text: 'Tiap kartu adalah satu mini-game. Di bawahnya tercantum tingkatan yang muncul otomatis sesuai tingkat pemain — mulai dari yang paling mudah sampai yang paling menantang.' }),
        h('p', { text: 'Satu "babak" = sekali sub-mini-game muncul. 📝 menunjukkan jumlah soal tiap babak, dan 🎲 menunjukkan berapa banyak variasi soal yang tersedia ("acak" berarti soalnya dibuat berbeda setiap kali main).' }),
      ),
    ),
  );

  const filters = [{ id: 'all', label: 'Semua', emoji: '✨' }, ...SUBJECTS.map((s) => ({ id: s, label: SUBJECT_LABELS[s] || s, emoji: SUBJECT_EMOJI[s] || '📚' }))];
  for (const f of filters) {
    filterBar.append(h('button', {
      class: `age-chip ${subject === f.id ? 'active' : ''}`,
      dataset: { id: f.id },
      onclick: () => selectSubject(f.id),
    }, h('span', { class: 'guide-chip-emoji', text: f.emoji }), h('span', { text: f.label })));
  }

  renderGrid();

  function selectSubject(id) {
    subject = id;
    for (const chip of filterBar.children) chip.classList.toggle('active', chip.dataset.id === id);
    renderGrid();
  }

  function renderGrid() {
    const list = subject === 'all' ? MINIGAMES : MINIGAMES.filter((m) => m.subject === subject);
    clear(grid);
    grid.append(...list.map(guideCard));
    countPill.textContent = `${list.length} mini-game`;
  }
}

function fact(value, label, kind = '') {
  return h('span', { class: `stat-chip ${kind}`.trim() }, h('strong', { text: value }), h('span', { text: ` ${label}` }));
}

function subgameStat(icon, value, title) {
  return h('span', { class: 'subgame-stat', title },
    h('span', { class: 'subgame-stat-icon', 'aria-hidden': 'true', text: icon }),
    h('span', { class: 'subgame-stat-value', text: value }),
  );
}

function guideCard(mg) {
  const guide = PARENT_GUIDE_BY_ID[mg.id] || { skill: '', summary: '', levels: [] };
  const levels = guide.levels || [];
  const subjectLabel = SUBJECT_LABELS[mg.subject] || mg.subject;
  return h('article', { class: 'mg-guide-card', style: { '--mg-accent': mg.color || 'var(--primary)' } },
    h('header', { class: 'mg-guide-head' },
      h('span', { class: 'mg-guide-emoji', 'aria-hidden': 'true', text: mg.emoji }),
      h('div', { class: 'mg-guide-titles' },
        h('h3', { text: mg.title }),
        h('div', { class: 'mg-guide-meta' },
          h('span', { class: 'badge' }, h('span', { text: `${SUBJECT_EMOJI[mg.subject] || '📚'} ${subjectLabel}` })),
          h('span', { class: 'mg-guide-count', text: `${levels.length} sub-mini-game` }),
        ),
      ),
    ),
    guide.summary ? h('p', { class: 'mg-guide-summary', text: guide.summary }) : null,
    guide.skill ? h('p', { class: 'mg-guide-skill' }, h('strong', { text: 'Yang dilatih: ' }), h('span', { text: guide.skill })) : null,
    h('ol', { class: 'subgame-list' }, ...levels.map((l, i) => h('li', { class: 'subgame' },
      h('span', { class: 'subgame-index', 'aria-hidden': 'true', text: String(i + 1) }),
      h('div', { class: 'subgame-body' },
        h('div', { class: 'subgame-top' },
          h('strong', { class: 'subgame-name', text: l.name }),
          h('span', { class: 'badge age', text: l.tiers }),
        ),
        h('p', { class: 'subgame-detail', text: l.detail }),
        (l.soal || l.variasi) ? h('div', { class: 'subgame-stats' },
          l.soal ? subgameStat('📝', l.soal, 'Jumlah soal tiap babak') : null,
          l.variasi ? subgameStat('🎲', l.variasi, l.variasi === 'acak' || l.variasi.includes('acak') ? 'Soal acak: dibuat berbeda setiap kali main' : 'Banyak variasi soal yang tersedia') : null,
        ) : null,
      ),
    ))),
  );
}
