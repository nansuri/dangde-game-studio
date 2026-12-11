// screens/macro/solo.js — shared building blocks for the single-player
// ("Main Sendiri") catalog titles: Teman Kiko, Petualangan Pulau Bintang and
// Misi Harian Detektif Cilik.
//
// DOM-only: this file is never imported by the Node server. Progress is kept in
// localStorage (guest/local only — never sent anywhere), so a child can return
// and continue where they left off.
import { h, clear } from '../../ui.js';
import * as audio from '../../audio.js';
import { pickGame } from './common.js';

const KEY = 'dangde:solo:';

export const AGE_EMOJI = { '1-3': '🍼', '4-6': '🧩', '7-13': '🎒', '14+': '🎉' };
export const AGE_LABEL = { '1-3': '1–3 Tahun', '4-6': '4–6 Tahun (TK)', '7-13': '7–13 Tahun (SD)', '14+': '14+ / Dewasa' };
export const TIER_BY_AGE = { '1-3': 'TK A', '4-6': 'TK B', '7-13': '1 SD', '14+': '2 SD' };

function storage() {
  try {
    // Prefer the window store (browser + jsdom); only then the global, which
    // in Node is an experimental accessor that warns when touched.
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
  } catch { /* ignore */ }
  return null;
}

/** Load persisted progress merged over `fallback`. Never throws. */
export function loadStore(id, fallback) {
  const s = storage();
  const base = { ...fallback };
  if (!s) return base;
  try {
    const raw = s.getItem(KEY + id);
    return raw ? { ...base, ...JSON.parse(raw) } : base;
  } catch { return base; }
}

/** Persist progress. Never throws (storage may be blocked or full). */
export function saveStore(id, value) {
  const s = storage();
  if (!s) return;
  try { s.setItem(KEY + id, JSON.stringify(value)); } catch { /* ignore */ }
}

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 1–3 stars from the number of wrong answers across a level. */
export function starsFor(misses) {
  if (misses <= 0) return 3;
  if (misses === 1) return 2;
  return 1;
}

export function starRow(n, max = 3) {
  const row = h('div', { class: 'star-row', 'aria-label': `${n} dari ${max} bintang` });
  for (let i = 0; i < max; i++) row.append(h('span', { class: i < n ? 'star on' : 'star', text: i < n ? '⭐' : '☆' }));
  return row;
}

/** Pick `n` distinct mini-game ids from a subject list (best effort). */
export function pickGames(subjects, n) {
  const used = [];
  for (let i = 0; i < n; i++) used.push(pickGame(subjects, { exclude: used }));
  return used;
}

/**
 * Solo setup: a title, an age-band picker, optional extra options, a start button.
 * opts = { emoji, title, subtitle, tiers, renderExtra(st, rerender), startLabel,
 *          narrate, onStart({ tier, ageBand, extra }) }
 */
export function soloSetup(root, opts) {
  const {
    emoji = '🎮', title, subtitle = '',
    tiers = ['1-3', '4-6'],
    renderExtra = null,
    startLabel = '▶ Mulai Bermain',
    narrate = null,
    narrateId = null,
    onStart,
  } = opts;

  const st = { ageBand: tiers[0], extra: {} };
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();

  function render() {
    clear(host);
    host.append(h('section', { class: 'macro-hero' },
      h('div', { class: 'macro-hero-emoji', text: emoji }),
      h('div', { class: 'macro-hero-copy' },
        h('h2', { text: title }),
        subtitle ? h('p', { class: 'muted', text: subtitle }) : null,
      ),
    ));

    host.append(
      h('div', { class: 'section-title', text: '🎂 Pilih Usia' }),
      h('div', { class: 'mode-toggle' }, ...tiers.map((t) => h('button', {
        class: `mode-card ${st.ageBand === t ? 'active' : ''}`,
        onclick: () => { st.ageBand = t; audio.sfx.click(); render(); },
      },
        h('div', { class: 'emoji', text: AGE_EMOJI[t] || '🎈' }),
        h('strong', { text: AGE_LABEL[t] || t }),
      ))),
    );

    if (renderExtra) {
      const node = renderExtra(st, render);
      if (node) host.append(node);
    }

    host.append(h('div', { class: 'macro-actions' },
      h('button', {
        class: 'btn primary big', text: startLabel,
        onclick: () => {
          audio.sfx.click();
          onStart({ tier: TIER_BY_AGE[st.ageBand] || st.ageBand, ageBand: st.ageBand, extra: st.extra });
        },
      }),
    ));

    if (narrate) audio.narrate(narrateId, narrate);
  }
}
