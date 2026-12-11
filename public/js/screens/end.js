// screens/end.js — end-of-match podium & badges.
import { h } from '../ui.js';
import * as audio from '../audio.js';
import { showCelebration } from '../celebrate.js';

const BADGES = [
  { id: 'bintang', label: 'Bintang Matematika', emoji: '🌟', desc: 'Paling banyak mengumpulkan bintang' },
  { id: 'santun', label: 'Anak Paling Santun', emoji: '💛', desc: 'Selalu semangat mencoba' },
  { id: 'petualang', label: 'Petualang Ceria', emoji: '🎈', desc: 'Paling jauh melangkah di papan' },
  { id: 'berani', label: 'Pemberani', emoji: '🦁', desc: 'Tidak takut mencoba hal baru' },
];

export function renderEnd(root, params, app) {
  const view = params.view;
  const players = view.players || [];
  const podium = (view.podium && view.podium.length ? view.podium : [...players].sort((a, b) => (a.rank || 9) - (b.rank || 9))).slice(0, 3);

  const ordered = [podium[1], podium[0], podium[2]]; // 2nd, 1st, 3rd for visual
  const order = ['p2', 'p1', 'p3'];

  // "Main Lagi" re-opens the same match when we know it, else the setup screen.
  const replay = () => {
    audio.sfx.click();
    if (params.replay) app.go(params.replay.name, params.replay.params || {});
    else app.go('sandbox', {});
  };

  const podiumEl = h('div', { class: 'podium' });
  ordered.forEach((p, i) => {
    if (!p) return;
    const place = order[i];
    podiumEl.append(h('div', { class: `place ${place}` },
      h('div', { class: 'who' }, p.avatar, ' ', p.name),
      h('div', { class: 'avatar-circle' }, place === 'p1' ? '🥇' : place === 'p2' ? '🥈' : '🥉'),
      h('div', { class: 'stand' }, place === 'p1' ? '1' : place === 'p2' ? '2' : '3'),
      h('div', { class: 'stars', style: { color: '#f3a712', fontWeight: '800' }, text: `⭐ ${p.stars || 0}` }),
    ));
  });

  // badges
  const badgeEl = h('div', { class: 'grid-cards' });
  const byStars = [...players].sort((a, b) => b.stars - a.stars);
  const byPos = [...players].sort((a, b) => b.pos - a.pos);
  const winners = {
    bintang: byStars[0],
    santun: players[Math.min(1, players.length - 1)],
    petualang: byPos[0],
    berani: byStars[byStars.length - 1],
  };
  for (const b of BADGES) {
    const p = winners[b.id];
    badgeEl.append(h('div', { class: 'game-card', style: { cursor: 'default', gap: '6px' } },
      h('div', { class: 'cover', style: { height: '70px', fontSize: '36px' }, text: b.emoji }),
      h('h3', { style: { fontSize: '1rem' }, text: b.label }),
      h('p', { class: 'muted', style: { margin: 0 }, text: p ? `${p.avatar} ${p.name}` : '—' }),
      h('small', { class: 'muted', text: b.desc }),
    ));
  }

  root.append(
    h('div', { class: 'panel center' },
      h('h1', { style: { margin: '0 0 4px' } }, '🎉 Permainan Selesai!'),
      h('p', { class: 'muted', text: 'Selamat untuk semua pemain!' }),
      podiumEl,
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn primary big', text: '🔁 Main Lagi', onclick: replay }),
        h('button', { class: 'btn ghost big', text: '🏠 Kembali ke Beranda', onclick: () => { audio.sfx.click(); app.go('home'); } }),
      ),
    ),
    h('div', { class: 'panel' },
      h('h2', null, '🏅 Lencana Spesial'),
      badgeEl,
    ),
  );

  const winner = podium[0];
  // Congratulation pop-up (confetti + celebration music) over the podium; the
  // player taps "Lihat Papan Juara" to reveal the results behind it.
  showCelebration({ winner, replay: true }).then((action) => {
    if (action === 'replay') replay();
  });
  // Let the fanfare open before the winner is announced aloud.
  audio.speak(`Permainan selesai! ${winner ? winner.name + ' juara pertama!' : ''} Selamat semuanya!`, { delay: 1100 });

  return () => { audio.stopCelebrationMusic(); };
}
