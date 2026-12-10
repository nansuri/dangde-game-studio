// screens/macro/benteng.js — Benteng Juara.
//
// A competitive game-show arena. Claim hexagonal tiles by winning speed-and-
// accuracy mini-game duels. Neutral tiles need one challenge; opponent tiles
// need a duel (challenger attacks, defender answers back). Most tiles at the
// end of the last round wins.
import { h, clear } from '../../ui.js';
import * as audio from '../../audio.js';
import { playerSetup, runChallenge, pickGame, toEnd } from './common.js';

const RADIUS = 2;
const SIZE = 40;                    // hex circumradius (px)
const HEX_W = Math.sqrt(3) * SIZE;
const HEX_H = 2 * SIZE;
const NEIGHBORS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
const SUBJECTS = ['matematika', 'logika', 'bahasa', 'sains'];

const key = (q, r) => `${q},${r}`;

const CELLS = (() => {
  const cells = [];
  for (let q = -RADIUS; q <= RADIUS; q++) {
    const rMin = Math.max(-RADIUS, -q - RADIUS);
    const rMax = Math.min(RADIUS, -q + RADIUS);
    for (let r = rMin; r <= rMax; r++) cells.push({ q, r, key: key(q, r) });
  }
  return cells;
})();
const CELL_BY_KEY = new Map(CELLS.map((c) => [c.key, c]));

const pixelOf = (cell) => ({ x: HEX_W * (cell.q + cell.r / 2), y: SIZE * 1.5 * cell.r });

const GEO = {};
const BOARD_W = (() => {
  const pts = CELLS.map(pixelOf);
  const minX = Math.min(...pts.map((p) => p.x)) - HEX_W / 2;
  const minY = Math.min(...pts.map((p) => p.y)) - HEX_H / 2;
  const w = Math.max(...pts.map((p) => p.x)) + HEX_W / 2 - minX;
  const hgt = Math.max(...pts.map((p) => p.y)) + HEX_H / 2 - minY;
  pts.forEach((p, i) => { GEO[CELLS[i].key] = { left: p.x - HEX_W / 2 - minX, top: p.y - HEX_H / 2 - minY }; });
  return { w, hgt };
})();
const BOARD_W_PX = BOARD_W.w;
const BOARD_H_PX = BOARD_W.hgt;

export function renderBenteng(root, _params, app) {
  playerSetup(root, {
    emoji: '🏰',
    title: 'Benteng Juara',
    subtitle: 'Jawab kuis cepat untuk merebut wilayah. Kuasai benteng terbanyak dan jadilah juara!',
    min: 2, max: 6, tier: '1 SD',
    renderExtra: (st, rerender) => {
      if (!st.extra.rounds) st.extra.rounds = 8;
      const options = [
        { id: 6, emoji: '⚡', title: 'Cepat', sub: '6 ronde' },
        { id: 8, emoji: '🎯', title: 'Seru', sub: '8 ronde' },
        { id: 10, emoji: '🔥', title: 'Hebat', sub: '10 ronde' },
      ];
      return h('div', null,
        h('div', { class: 'section-title', text: '⏱️ Jumlah Ronde' }),
        h('div', { class: 'mode-toggle' }, ...options.map((r) => h('button', {
          class: `mode-card ${st.extra.rounds === r.id ? 'active' : ''}`,
          onclick: () => { st.extra.rounds = r.id; audio.sfx.click(); rerender(); },
        }, h('div', { class: 'emoji', text: r.emoji }), h('strong', { text: r.title }), h('small', { text: r.sub })))),
      );
    },
    narrate: 'Benteng Juara! Jawab kuis cepat untuk merebut wilayah dari lawan.',
    narrateId: 'introBenteng',
    onStart: ({ players, extra }) => startGame(root, app, players, extra.rounds || 8),
  });
}

function basesFor(n) {
  const outer = CELLS.filter((c) => Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(c.q + c.r)) === RADIUS);
  const sorted = outer.slice().sort(
    (a, b) => Math.atan2(pixelOf(a).y, pixelOf(a).x) - Math.atan2(pixelOf(b).y, pixelOf(b).x),
  );
  const picks = [];
  for (let i = 0; i < n; i++) {
    picks.push(sorted[Math.round((i * sorted.length) / n) % sorted.length].key);
  }
  return picks;
}

function startGame(root, app, players, maxRounds) {
  const state = {
    owners: {},
    stars: players.map(() => 0),
    bom: players.map(() => 1),
    shieldTokens: players.map(() => 1),
    shield: players.map(() => 0),
    armed: false,
    turn: 0,
    round: 1,
    maxRounds,
    busy: false,
    finished: false,
    note: 'Sentuh wilayah yang berkedip untuk menyerang!',
    noteKind: '',
  };
  const bases = basesFor(players.length);
  bases.forEach((k, i) => { state.owners[k] = i; });
  const baseSet = new Set(bases);

  clear(root);
  const host = h('div', { class: 'macro' });
  root.append(host);
  render();

  function neighborsOf(k) {
    const c = CELL_BY_KEY.get(k);
    if (!c) return [];
    return NEIGHBORS.map(([dq, dr]) => key(c.q + dq, c.r + dr)).filter((kk) => CELL_BY_KEY.has(kk));
  }

  function legalTargets(pi) {
    const targets = new Set();
    for (const c of CELLS) {
      if (state.owners[c.key] !== pi) continue;
      for (const nb of neighborsOf(c.key)) {
        if (state.owners[nb] !== pi) targets.add(nb);
      }
    }
    return [...targets];
  }

  function render() {
    clear(host);
    const cur = players[state.turn];
    const targets = new Set(state.busy || state.finished ? [] : legalTargets(state.turn));
    const counts = players.map((_, i) => CELLS.filter((c) => state.owners[c.key] === i).length);

    host.append(
      h('div', { class: 'macro-topbar' },
        h('div', { class: 'turn-pill' },
          h('span', { class: 'dot', style: { background: cur.color } }),
          h('span', { text: state.finished ? '🏁 Pertempuran selesai!' : `Giliran: ${cur.name} ${cur.avatar}` }),
        ),
        h('div', { class: 'macro-scores' }, ...players.map((p, i) => h('div', {
          class: `score-pill ${!state.finished && i === state.turn ? 'active' : ''}`,
          style: { borderColor: !state.finished && i === state.turn ? p.color : 'transparent' },
        }, h('span', { text: p.avatar }), h('span', { text: p.name }), h('span', { class: 'stars', text: `🟪${counts[i]}` })))),
      ),
      h('p', { class: 'center muted', text: `Ronde ${Math.min(state.round, state.maxRounds)} / ${state.maxRounds}` }),
      h('div', { class: 'hex-board', style: { width: `${BOARD_W_PX}px`, height: `${BOARD_H_PX}px` } },
        ...CELLS.map((c) => hexEl(c, targets)),
      ),
      h('div', { class: 'macro-actions' },
        state.finished
          ? [
            h('button', { class: 'btn primary big', text: '🔁 Main Lagi', onclick: () => app.go('benteng', {}) }),
            h('button', { class: 'btn ghost big', text: '🏠 Beranda', onclick: () => app.go('home') }),
          ]
          : powerButtons(),
      ),
      h('div', { class: `feedback center ${state.noteKind}`, text: state.note }),
    );
  }

  function hexEl(cell, targets) {
    const owner = state.owners[cell.key];
    const geo = GEO[cell.key];
    const legal = targets.has(cell.key);
    const style = { left: `${geo.left}px`, top: `${geo.top}px`, width: `${HEX_W}px`, height: `${HEX_H}px` };
    if (owner != null) style.background = players[owner].color;
    return h('button', {
      class: `hex ${owner != null ? 'owned' : ''} ${baseSet.has(cell.key) ? 'base' : ''} ${legal ? 'legal' : ''}`,
      style,
      disabled: !legal || state.busy || state.finished,
      title: owner != null ? players[owner].name : 'Wilayah netral',
      onclick: () => tryClaim(cell.key),
    }, h('span', { class: 'hex-label', text: owner != null ? players[owner].avatar : '' }));
  }

  function powerButtons() {
    const me = state.turn;
    const btns = [];
    if (state.bom[me] > 0) {
      btns.push(h('button', {
        class: `btn ${state.armed ? 'accent' : 'ghost'}`,
        text: state.armed ? '💣 Bom siap!' : `💣 Bom Bintang (${state.bom[me]})`,
        disabled: state.busy,
        onclick: () => { state.armed = !state.armed; audio.sfx.click(); render(); },
      }));
    }
    if (state.shieldTokens[me] > 0 && state.shield[me] <= 0) {
      btns.push(h('button', {
        class: 'btn ghost', text: `🛡️ Perisai (${state.shieldTokens[me]})`, disabled: state.busy,
        onclick: () => {
          state.shieldTokens[me] -= 1;
          state.shield[me] = 2;
          state.note = `🛡️ Perisai melindungi wilayah ${players[me].name} selama 2 ronde!`;
          state.noteKind = '';
          audio.sfx.click();
          render();
        },
      }));
    }
    return btns.length ? btns : h('span', { class: 'muted', text: 'Tidak ada kekuatan spesial tersisa.' });
  }

  async function tryClaim(cellKey) {
    if (state.busy || state.finished) return;
    const me = state.turn;
    const owner = state.owners[cellKey];
    if (owner === me) return;
    state.busy = true;
    const p = players[me];
    const gameId = pickGame(SUBJECTS);

    if (owner == null) {
      state.note = `Wilayah netral! Jawab tantangan, ${p.name}.`;
      state.noteKind = '';
      render();
      const ok = await runChallenge(gameId, { tier: p.tier, mode: 'ladder', timer: 20 });
      if (ok) {
        const usedBom = captureWithBom(cellKey, me);
        state.noteKind = 'correct';
        state.note = usedBom
          ? '💣 Bom Bintang meledak! Wilayah sekitar ikut dikuasai!'
          : `Wilayah berhasil dikuasai ${p.name}! 🎉`;
      } else {
        state.note = 'Belum tepat, wilayah belum dikuasai. Coba lagi!';
        state.noteKind = 'wrong';
        audio.sfx.wrong();
      }
    } else {
      const def = owner;
      state.note = `Duel! ${p.name} menantang ${players[def].name}. Jawab dulu ya!`;
      state.noteKind = '';
      render();
      const atk = await runChallenge(gameId, { tier: p.tier, mode: 'ladder', timer: 20 });
      if (!atk) {
        state.note = 'Serangan meleset, benteng tetap bertahan!';
        state.noteKind = 'wrong';
        audio.sfx.wrong();
      } else if (state.shield[def] > 0) {
        state.note = `🛡️ Perisai ${players[def].name} menahan serangan!`;
        state.noteKind = 'wrong';
      } else {
        state.note = `Sekarang ${players[def].name} bertahan. Jawab tantangannya!`;
        state.noteKind = '';
        render();
        const dfd = await runChallenge(gameId, { tier: players[def].tier, mode: 'ladder', timer: 20 });
        if (dfd) {
          state.note = `Benteng ${players[def].name} berhasil dipertahankan!`;
          state.noteKind = 'wrong';
        } else {
          const usedBom = captureWithBom(cellKey, me);
          state.noteKind = 'correct';
          state.note = usedBom
            ? '💣 Bom Bintang meledak! Wilayah sekitar ikut dikuasai!'
            : `Wilayah direbut oleh ${p.name}! 🎉`;
        }
      }
    }

    state.busy = false;
    if (!checkEnd()) nextTurn();
    render();
  }

  function captureWithBom(cellKey, me) {
    state.owners[cellKey] = me;
    state.stars[me] += 1;
    const usedBom = state.armed && state.bom[me] > 0;
    if (usedBom) {
      state.bom[me] -= 1;
      state.armed = false;
      for (const nb of neighborsOf(cellKey)) {
        if (state.owners[nb] == null) { state.owners[nb] = me; state.stars[me] += 1; }
      }
    }
    audio.sfx.star();
    return usedBom;
  }

  function checkEnd() {
    const free = CELLS.some((c) => state.owners[c.key] == null);
    if (!free || state.round > state.maxRounds) { finish(); return true; }
    return false;
  }

  function nextTurn() {
    if (state.finished) return;
    const n = players.length;
    let next = state.turn;
    let guard = 0;
    do {
      next = (next + 1) % n;
      if (next === 0) {
        state.round += 1;
        state.shield = state.shield.map((s) => Math.max(0, s - 1));
      }
      guard += 1;
    } while (legalTargets(next).length === 0 && guard <= n * 2);
    state.turn = next;
    state.armed = false;
  }

  function finish() {
    state.finished = true;
    const counts = players.map((_, i) => CELLS.filter((c) => state.owners[c.key] === i).length);
    const winnerIdx = counts.reduce((best, v, i) => (v > counts[best] ? i : best), 0);
    state.note = `🏆 ${players[winnerIdx].name} menguasai wilayah terbanyak!`;
    state.noteKind = 'correct';
    audio.sfx.win();
    audio.speak(`${players[winnerIdx].name} menguasai wilayah terbanyak! Selamat!`);
    const list = players.map((p, i) => ({ ...p, stars: counts[i], pos: counts[i] }));
    setTimeout(() => toEnd(app, list, { name: 'benteng', params: {} }), 1400);
  }
}
