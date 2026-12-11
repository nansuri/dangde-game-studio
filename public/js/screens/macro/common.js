// screens/macro/common.js — shared building blocks for the V2 macro-games.
//
// A "macro-game" is a catalog title with its own board screen that *wraps* the
// existing mini-game library. It renders its board here in `screens/macro/`
// and launches mini-games in a modal through `runChallenge()` — a DOM-only
// sibling of the runner used by the Trick or Answer board.
//
// Keep this file DOM-only (it is never imported by the Node server).
import { h, clear, openModal, AVATARS } from '../../ui.js';
import * as audio from '../../audio.js';
import { runMiniGame, metaOf } from '../../minigames/index.js';
import { MINIGAMES, SUBJECT_LABELS } from '../../data/minigames.js';

export const PLAYER_COLORS = ['#2f8f7b', '#e08a5f', '#4a7fb5', '#d3a54c', '#7a6cc4', '#c96a8a'];

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const NAMES = ['Pemain 1', 'Pemain 2', 'Pemain 3', 'Pemain 4', 'Pemain 5', 'Pemain 6'];

export function defaultPlayers(n) {
  return Array.from({ length: n }, (_, i) => ({ id: i, name: NAMES[i], avatar: AVATARS[i % AVATARS.length] }));
}

/**
 * Shared "who is playing?" setup panel.
 *
 * opts = {
 *   emoji, title, subtitle,
 *   min, max,                    // player-count range
 *   tier,                        // difficulty tier passed to every mini-game
 *   modes,                       // optional [{ id, emoji, title, sub }]
 *   renderExtra(st, rerender),   // optional extra options; read/write st.extra
 *   startLabel,
 *   narrate,                     // spoken intro
 *   onStart({ players, mode, extra }),
 * }
 */
export function playerSetup(root, opts) {
  const {
    emoji = '🎮', title, subtitle = '',
    min = 2, max = 6,
    tier = 'TK B',
    modes = null,
    renderExtra = null,
    startLabel = '▶ Mulai Bermain',
    narrate = null,
    narrateId = null,
    onStart,
  } = opts;

  const st = {
    players: defaultPlayers(min),
    mode: modes ? modes[0].id : null,
    extra: {},
  };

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

    if (modes) {
      host.append(
        h('div', { class: 'section-title', text: '🎲 Mode Bermain' }),
        h('div', { class: 'mode-toggle' }, ...modes.map((m) => h('button', {
          class: `mode-card ${st.mode === m.id ? 'active' : ''}`,
          onclick: () => { st.mode = m.id; audio.sfx.click(); render(); },
        },
          h('div', { class: 'emoji', text: m.emoji }),
          h('strong', { text: m.title }),
          h('small', { text: m.sub }),
        ))),
      );
    }

    if (renderExtra) {
      const node = renderExtra(st, render);
      if (node) host.append(node);
    }

    host.append(
      h('div', { class: 'section-title', text: `👥 Daftar Pemain (${min}–${max})` }),
      h('div', { class: 'players-list' }, ...st.players.map((p, i) => playerRow(st, p, i, render, min))),
    );

    if (st.players.length < max) {
      host.append(h('button', {
        class: 'btn ghost', text: '➕ Tambah Pemain',
        onclick: () => {
          const idx = st.players.length;
          st.players.push({ id: idx, name: NAMES[idx], avatar: AVATARS[idx % AVATARS.length] });
          audio.sfx.click();
          render();
        },
      }));
    }

    host.append(h('div', { class: 'macro-actions' },
      h('button', {
        class: 'btn primary big', text: startLabel,
        onclick: () => {
          audio.sfx.click();
          const players = st.players.map((p, i) => ({
            id: i,
            name: (p.name || '').trim() || `Pemain ${i + 1}`,
            avatar: p.avatar,
            tier,
            color: PLAYER_COLORS[i % PLAYER_COLORS.length],
          }));
          onStart({ players, mode: st.mode, extra: st.extra });
        },
      }),
    ));

    if (narrate) audio.narrate(narrateId, narrate);
  }
}

function playerRow(st, p, i, rerender, min) {
  const avatarBtn = h('button', {
    class: 'avatar-pick', type: 'button', text: p.avatar, title: 'Ganti karakter',
    onclick: () => {
      p.avatar = AVATARS[(AVATARS.indexOf(p.avatar) + 1) % AVATARS.length];
      avatarBtn.textContent = p.avatar;
      audio.sfx.click();
    },
  });
  const nameInput = h('input', {
    type: 'text', value: p.name, maxlength: 16, placeholder: 'Nama pemain',
    oninput: (e) => { p.name = e.target.value; },
  });
  const remove = h('button', {
    class: 'btn remove-btn', text: '🗑', title: 'Hapus', disabled: st.players.length <= min,
    onclick: () => { st.players.splice(i, 1); audio.sfx.click(); rerender(); },
  });
  return h('div', { class: 'player-row' }, avatarBtn, nameInput, remove);
}

/**
 * Run a mini-game inside a modal. Resolves true when solved.
 * `timer` (seconds) adds an optional countdown; 0 = untimed.
 */
export function runChallenge(gameId, { tier = 'TK B', mode = 'normal', timer = 0, title = null } = {}) {
  return new Promise((resolve) => {
    const meta = metaOf(gameId);
    let settled = false;
    let timerIv = null;

    openModal((modalApi) => {
      const container = h('div');
      const timerEl = h('div', { class: 'feedback center', style: { color: 'var(--warning)' } });

      Promise.resolve()
        .then(() => runMiniGame(gameId, container, { tier, mode }))
        .then((ok) => {
          if (settled) return;
          settled = true;
          if (timerIv) clearInterval(timerIv);
          setTimeout(() => { modalApi.close(); resolve(!!ok); }, 420);
        })
        .catch(() => {
          if (settled) return;
          settled = true;
          if (timerIv) clearInterval(timerIv);
          modalApi.close();
          resolve(false);
        });

      if (timer > 0) {
        let remaining = timer;
        timerEl.textContent = `⏱️ ${remaining}s`;
        timerIv = setInterval(() => {
          remaining -= 1;
          timerEl.textContent = `⏱️ ${remaining}s`;
          if (remaining <= 0) {
            clearInterval(timerIv);
            if (!settled) { settled = true; audio.speak('Waktu habis!'); modalApi.close(); resolve(false); }
          }
        }, 1000);
      }

      return h('div', null,
        h('div', { class: 'modal-head' },
          h('div', { class: 'modal-title' },
            h('span', { style: { fontSize: '1.6rem' }, text: meta.emoji }),
            h('span', { text: title || meta.title }),
          ),
          meta.subject ? h('div', { class: 'row' },
            h('span', { class: 'badge', text: SUBJECT_LABELS[meta.subject] || meta.subject }),
          ) : null,
        ),
        timer > 0 ? timerEl : null,
        container,
      );
    });
  });
}

/** Pick a random mini-game id, optionally limited to subjects / excluding ids. */
export function pickGame(subjects, { exclude = [] } = {}) {
  const wanted = subjects ? MINIGAMES.filter((g) => subjects.includes(g.subject)) : MINIGAMES.slice();
  const base = wanted.length ? wanted : MINIGAMES.slice();
  const avail = base.filter((g) => !exclude.includes(g.id));
  const list = avail.length ? avail : base;
  return list[Math.floor(Math.random() * list.length)].id;
}

/**
 * Send a finished macro-game to the shared podium screen.
 * `players` = [{ id, name, avatar, tier, color, stars, pos }]
 * `replay` = { name, params } — what "Main Lagi" should re-open (optional).
 */
export function toEnd(app, players, replay = null) {
  const view = {
    players: players.map((p) => ({
      id: p.id, name: p.name, avatar: p.avatar, tier: p.tier,
      pos: p.pos || 0, stars: p.stars || 0, finished: true, rank: 0,
    })),
    finished: true,
  };
  view.players
    .sort((a, b) => b.stars - a.stars || b.pos - a.pos || a.id - b.id)
    .forEach((p, i) => { p.rank = i + 1; });
  view.podium = view.players.slice(0, 3);
  view.winnerId = view.players[0] ? view.players[0].id : null;
  app.go('end', { view, replay });
}
