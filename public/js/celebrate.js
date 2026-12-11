// celebrate.js — the end-of-game congratulation pop-up.
//
// A full-screen confetti + trophy overlay with a celebration tune, shown the
// moment a match finishes (before the podium is revealed behind it). Child-safe:
// one big "Lihat Papan Juara" tap, no timers that punish, and everything stops
// the instant it is dismissed or the player navigates away.
import { h } from './ui.js';
import * as audio from './audio.js';
import { art } from './data/art.js';

const CONFETTI_COLORS = ['#e08a5f', '#ecc06a', '#3f9d7c', '#4a7fb5', '#7a6cc4', '#c96a8a'];

/** A layer of falling confetti pieces (pure CSS animation; aria-hidden). */
function confettiLayer(count = 46) {
  const layer = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < count; i++) {
    const round = Math.random() < 0.4;
    const size = 7 + Math.random() * 9;
    layer.append(h('span', {
      class: `confetti-piece${round ? ' round' : ''}`,
      style: {
        left: `${(Math.random() * 100).toFixed(1)}%`,
        width: `${size.toFixed(1)}px`,
        height: `${(round ? size : size * 0.5).toFixed(1)}px`,
        background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        animationDelay: `${(Math.random() * 1.2).toFixed(2)}s`,
        animationDuration: `${(2.6 + Math.random() * 2).toFixed(2)}s`,
      },
    }));
  }
  return layer;
}

/**
 * Show the congratulation pop-up. Resolves with the tapped action:
 * 'primary' (see the podium) or 'replay'. Plays the fanfare + looping music.
 *
 * @param {object}  o
 * @param {object?} o.winner  { name, avatar, stars } — the 1st-place player.
 * @param {boolean} o.replay  show a "Main Lagi" button.
 */
export function showCelebration({ winner = null, replay = false } = {}) {
  return new Promise((resolve) => {
    let closed = false;
    const onKey = (e) => {
      // Self-heal if navigation swept the overlay away (app.go removes pop-ups).
      if (!overlay.isConnected) { document.removeEventListener('keydown', onKey); return; }
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        close('primary');
      }
    };
    const close = (result) => {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey);
      audio.stopCelebrationMusic();
      overlay.classList.add('closing');
      setTimeout(() => { overlay.remove(); resolve(result); }, 220);
    };

    const overlay = h('div', {
      class: 'celebrate-overlay',
      role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'celebrate-title',
    },
      confettiLayer(),
      h('div', { class: 'celebrate-card' },
        h('div', { class: 'celebrate-trophy', 'aria-hidden': 'true' },
          art('piala')
            ? h('span', { class: 'celebrate-trophy-art', html: art('piala') })
            : h('span', { class: 'celebrate-trophy-emoji', text: '🏆' }),
        ),
        h('h2', { id: 'celebrate-title', class: 'celebrate-title', text: 'Selamat!' }),
        h('div', { class: 'celebrate-sub', text: 'Permainan selesai' }),
        winner
          ? h('div', { class: 'celebrate-winner' },
            h('span', { class: 'celebrate-avatar', 'aria-hidden': 'true', text: winner.avatar || '🎉' }),
            h('span', { text: `${winner.name || 'Pemain'} Juara 1!` }),
          )
          : null,
        winner
          ? h('div', { class: 'celebrate-stars', text: `⭐ ${winner.stars || 0} bintang` })
          : null,
        h('div', { class: 'celebrate-actions' },
          h('button', {
            class: 'btn primary big', 'aria-label': 'Lihat papan juara',
            onclick: () => close('primary'),
          }, '🏆 Lihat Papan Juara'),
          replay
            ? h('button', { class: 'btn ghost big', onclick: () => close('replay') }, '🔁 Main Lagi')
            : null,
        ),
      ),
    );

    document.body.append(overlay);
    document.addEventListener('keydown', onKey);
    audio.sfx.fanfare();
    audio.playCelebrationMusic();
    overlay.querySelector('.celebrate-actions .btn.primary')?.focus?.();
  });
}
