// screens/board.js — the Trick or Answer board (local pass-and-play + online).
import { h, clear, openModal, toast, showMoment } from '../ui.js';
import * as audio from '../audio.js';
import { Game, TILE } from '../engine.js';
import { runMiniGame, metaOf } from '../minigames/index.js';
import { MINIGAMES } from '../data/minigames.js';

const PLAYER_COLORS = ['#6c5ce7', '#ff70a6', '#06d6a0', '#ffb703', '#4cc9f0', '#ef476f'];

// Per-tile illustrated art as inline SVG — crisp at any size, no assets or build step.
const TILE_ART = {
  [TILE.ANSWER]: '<svg viewBox="0 0 24 24" class="tile-svg" aria-hidden="true" focusable="false">'
    + '<rect x="3" y="3" width="18" height="18" rx="6" fill="#06d6a0"/>'
    + '<rect x="3" y="3" width="18" height="18" rx="6" fill="none" stroke="#04b98a" stroke-width="1.2"/>'
    + '<path d="M9.4 9.2c0-1.9 1.1-3.1 2.6-3.1 1.5 0 2.6 1 2.6 2.6 0 1.5-.9 2.2-2.1 3-.7.5-.9 1-.9 1.9" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle cx="11.6" cy="16.4" r="1.15" fill="#ffffff"/></svg>',
  [TILE.LADDER]: '<svg viewBox="0 0 24 24" class="tile-svg" aria-hidden="true" focusable="false">'
    + '<g stroke="#c9821a" stroke-width="2.5" stroke-linecap="round">'
    + '<line x1="8.2" y1="3.2" x2="8.2" y2="20.8"/><line x1="15.8" y1="3.2" x2="15.8" y2="20.8"/>'
    + '<line x1="8.2" y1="8" x2="15.8" y2="8"/><line x1="8.2" y1="12.4" x2="15.8" y2="12.4"/>'
    + '<line x1="8.2" y1="16.8" x2="15.8" y2="16.8"/></g>'
    + '<g stroke="#ffdf9b" stroke-width="0.9" stroke-linecap="round">'
    + '<line x1="8.2" y1="8" x2="15.8" y2="8"/><line x1="8.2" y1="12.4" x2="15.8" y2="12.4"/>'
    + '<line x1="8.2" y1="16.8" x2="15.8" y2="16.8"/></g></svg>',
  [TILE.TRICK]: '<svg viewBox="0 0 24 24" class="tile-svg" aria-hidden="true" focusable="false">'
    + '<rect x="4" y="11.2" width="16" height="9" rx="1.8" fill="#ff5c9e"/>'
    + '<rect x="4" y="11.2" width="16" height="9" rx="1.8" fill="none" stroke="#e8488a" stroke-width="0.9"/>'
    + '<rect x="3" y="7.4" width="18" height="4.6" rx="1.6" fill="#ff86b6"/>'
    + '<rect x="10.7" y="7.4" width="2.6" height="12.8" fill="#ffd166"/>'
    + '<ellipse cx="9.7" cy="6.5" rx="2.7" ry="1.5" transform="rotate(-24 9.7 6.5)" fill="#ffd166"/>'
    + '<ellipse cx="14.3" cy="6.5" rx="2.7" ry="1.5" transform="rotate(24 14.3 6.5)" fill="#ffd166"/>'
    + '<circle cx="12" cy="7" r="1.5" fill="#ffb703"/></svg>',
  [TILE.SAFE]: '<svg viewBox="0 0 24 24" class="tile-svg" aria-hidden="true" focusable="false">'
    + '<circle cx="12" cy="12" r="9" fill="#e6e9ff"/>'
    + '<path d="M12 4.4l2.35 4.76 5.25.76-3.8 3.7.9 5.24L12 16.4l-4.7 2.46.9-5.24-3.8-3.7 5.25-.76z" fill="#ffc531" stroke="#f0a500" stroke-width="1" stroke-linejoin="round"/></svg>',
};

const TILE_LABEL = {
  [TILE.ANSWER]: 'Kotak pertanyaan',
  [TILE.LADDER]: 'Tangga',
  [TILE.TRICK]: 'Kotak kejutan',
  [TILE.SAFE]: 'Kotak istirahat',
};

// Milestone art: a green pennant on the start box, a checkered flag on the goal.
const TILE_START = '<svg viewBox="0 0 24 24" class="tile-svg" aria-hidden="true" focusable="false">'
  + '<line x1="7.2" y1="4.6" x2="7.2" y2="19.6" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/>'
  + '<path d="M7.2 5.4h10.6l-3 3.5 3 3.5H7.2z" fill="#06d6a0" stroke="#04b98a" stroke-width="0.8" stroke-linejoin="round"/>'
  + '<circle cx="7.2" cy="4.6" r="1.6" fill="#ffd166" stroke="#f0a500" stroke-width="0.6"/></svg>';
const TILE_FINISH = '<svg viewBox="0 0 24 24" class="tile-svg" aria-hidden="true" focusable="false">'
  + '<line x1="7.2" y1="4.6" x2="7.2" y2="19.6" stroke="#8a5a2b" stroke-width="2" stroke-linecap="round"/>'
  + '<rect x="7.2" y="5.4" width="10.6" height="7" fill="#ffffff" stroke="#cfc9e6" stroke-width="0.7"/>'
  + '<g fill="#2b2b3a">'
  + '<rect x="7.2" y="5.4" width="2.65" height="2.33"/><rect x="12.5" y="5.4" width="2.65" height="2.33"/>'
  + '<rect x="9.85" y="7.73" width="2.65" height="2.33"/><rect x="15.15" y="7.73" width="2.65" height="2.33"/>'
  + '<rect x="7.2" y="10.07" width="2.65" height="2.33"/><rect x="12.5" y="10.07" width="2.65" height="2.33"/>'
  + '</g></svg>';

// Direction of travel chevron (drawn pointing right, rotated by CSS per tile).
const TILE_CHEVRON = '<svg viewBox="0 0 24 24" class="tile-dir-svg" aria-hidden="true" focusable="false">'
  + '<path d="M9.5 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Which way the serpentine path leaves this tile: right, left, or up (end of a row). */
function tileDir(row, col, n) {
  if (row % 2 === 0) return col === n ? 'up' : 'right';
  return col === 1 ? 'up' : 'left';
}

export function renderBoard(root, params, app) {
  const online = params.mode === 'online' ? params.session : null;
  let game;
  if (params.mode === 'online') {
    game = new Game({ gridN: params.view.n, players: [] }, 1);
    game.applyView(params.view);
  } else {
    game = params.game;
  }

  const view = () => game.view();
  const myColor = (id) => PLAYER_COLORS[id % PLAYER_COLORS.length];

  let animOverride = null;   // { playerId, index }
  let busy = false;
  let unsubs = [];
  let closed = false;
  let diceOverlay = null;    // the centred roll pop-up (see animateDice)
  let diceIv = null;
  let diceHold = null;

  // ---- DOM scaffold ----
  const turnEl = h('div', { class: 'turn-pill' });
  const scoreEl = h('div', { class: 'scoreboard' });
  const boardEl = h('div', { class: 'board-grid' });
  const rollBtn = h('button', { class: 'btn primary big', text: '🎲 Kocok Dadu' });
  const infoEl = h('div', { class: 'feedback' });
  const waitingEl = h('div', { class: 'waiting-overlay', style: { display: 'none' } });
  const boardMain = h('div', { class: 'board-main' },
    h('div', { class: 'board-head' }, turnEl, scoreEl),
    h('div', { class: 'board-stage' }, boardEl, waitingEl),
  );
  const boardSide = h('div', { class: 'board-side' },
    h('div', { class: 'controls' }, rollBtn),
    infoEl,
  );
  const wrap = h('div', { class: 'board-wrap' }, boardMain, boardSide);
  root.append(wrap);

  rollBtn.addEventListener('click', () => {
    if (busy || game.finished) return;
    if (online) {
      if (!isMyTurn()) return;
      online.send('roll');
    } else {
      playLocalTurn();
    }
  });

  // ===================== RENDER =====================
  function render() {
    const v = view();
    // turn pill
    const cur = v.players[v.turn];
    clear(turnEl);
    if (v.finished) {
      const winner = v.players.find((p) => p.id === v.winnerId);
      turnEl.append(h('span', { text: '🏆' }), h('span', { text: `${winner ? winner.name : ''} menang!` }));
    } else {
      turnEl.append(
        h('span', { class: 'dot', style: { background: cur ? myColor(cur.id) : '#999' } }),
        h('span', { text: `Giliran: ${cur ? cur.name : ''} ${cur ? cur.avatar : ''}` }),
      );
    }

    // scoreboard
    clear(scoreEl);
    for (const p of v.players) {
      scoreEl.append(h('div', { class: `score-pill ${p.id === v.players[v.turn].id && !v.finished ? 'active' : ''}`, style: { borderColor: p.id === v.players[v.turn].id ? myColor(p.id) : 'transparent' } },
        h('span', { text: p.avatar }),
        h('span', { text: p.name }),
        h('span', { class: 'stars', text: `⭐${p.stars}` }),
      ));
    }

    // board grid (top row = highest row letter)
    clear(boardEl);
    boardEl.classList.toggle('board-dense', v.n >= 10);
    boardEl.style.gridTemplateColumns = `repeat(${v.n}, 1fr)`;
    for (let row = v.n - 1; row >= 0; row--) {
      for (let col = 1; col <= v.n; col++) {
        const index = indexOfCoord(row, col, v.n);
        const type = v.tiles[index];
        const isStart = index === 0;
        const isFinish = index === v.tiles.length - 1;
        const label = isStart ? 'Mulai' : isFinish ? 'Selesai' : (TILE_LABEL[type] || 'kotak');
        const art = isStart ? TILE_START : isFinish ? TILE_FINISH : (TILE_ART[type] || TILE_ART[TILE.ANSWER]);
        const tile = h('div', {
          class: `tile ${type}${isStart ? ' tile-start' : ''}${isFinish ? ' tile-finish' : ''}`,
          dataset: { index },
          role: 'img',
          'aria-label': `${coordLabel(row, col)} · ${label}`,
        },
          h('span', { class: 'coord', 'aria-hidden': 'true', text: coordLabel(row, col) }),
          h('span', { class: 'tile-art', html: art }),
        );
        if (isStart || isFinish) {
          tile.append(h('span', {
            class: `tile-cap ${isStart ? 'cap-start' : 'cap-finish'}`,
            'aria-hidden': 'true',
            text: isStart ? 'Mulai' : 'Selesai',
          }));
        } else {
          tile.append(h('span', {
            class: `tile-dir dir-${tileDir(row, col, v.n)}`,
            'aria-hidden': 'true',
            html: TILE_CHEVRON,
          }));
        }
        const pawns = h('div', { class: 'pawns' });
        for (const p of v.players) {
          let pos = p.pos;
          if (animOverride && animOverride.playerId === p.id) pos = animOverride.index;
          if (pos === index) {
            pawns.append(h('span', {
              class: `pawn ${p.id === v.players[v.turn].id ? 'active' : ''}`,
              style: { background: myColor(p.id) },
              text: p.avatar,
            }));
          }
        }
        tile.append(pawns);
        boardEl.append(tile);
      }
    }

    updateControls();
  }

  function updateControls() {
    const v = view();
    if (v.finished) {
      rollBtn.disabled = true;
      rollBtn.textContent = '🏁 Permainan Selesai';
      return;
    }
    const myTurn = online ? isMyTurn() : true;
    const canRoll = myTurn && v.phase === 'idle' && !busy;
    rollBtn.disabled = !canRoll;
    if (online && !myTurn) rollBtn.textContent = '⏳ Menunggu pemain lain';
    else if (v.phase === 'await_answer' || v.phase === 'await_ladder') rollBtn.textContent = '❓ Menjawab tantangan';
    else rollBtn.textContent = '🎲 Kocok Dadu';
  }

  function isMyTurn() {
    const v = view();
    const cur = v.players[v.turn];
    return !!cur && online && cur.id === online.you;
  }

  function showWaiting(text) {
    waitingEl.textContent = text;
    waitingEl.style.display = 'grid';
  }
  function hideWaiting() { waitingEl.style.display = 'none'; }

  // A centred "moment" for turn events, mirrored as a short line in the side log.
  function flash({ emoji, title, detail, kind = 'good', duration }) {
    infoEl.textContent = detail ? `${title} — ${detail}` : title;
    infoEl.className = `feedback ${kind === 'good' || kind === 'star' ? 'correct' : ''}`.trim();
    return showMoment({ emoji, title, detail, kind, duration });
  }

  // ===================== ANIMATION =====================
  // Roll the die in a big pop-up in the middle of the screen, then resolve once
  // the result has been shown (tap to continue early).
  function animateDice(value, who) {
    return new Promise((resolve) => {
      const pips = Array.from({ length: 9 }, () => h('span', { class: 'pip' }));
      const die = h('div', { class: 'dice-pop-die' }, pips);
      const eyebrow = h('div', { class: 'dice-pop-eyebrow', text: turnLabel(who) });
      const result = h('div', { class: 'dice-pop-result', 'aria-live': 'polite' });
      const hint = h('div', { class: 'dice-pop-hint' });
      const overlay = h('div', { class: 'dice-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kocok dadu' },
        h('div', { class: 'dice-pop' }, eyebrow, die, result, hint),
      );
      paintDie(pips, 1 + Math.floor(Math.random() * 6));
      document.body.append(overlay);
      diceOverlay = overlay;
      audio.sfx.dice();

      let settled = false;
      const close = () => {
        if (settled) return;
        settled = true;
        diceIv = null;
        if (diceHold) { clearTimeout(diceHold); diceHold = null; }
        overlay.classList.add('closing');
        setTimeout(() => {
          overlay.remove();
          if (diceOverlay === overlay) diceOverlay = null;
          resolve();
        }, 170);
      };

      // Tumble for a beat, then settle on the real value.
      die.classList.add('rolling');
      let ticks = 0;
      diceIv = setInterval(() => {
        paintDie(pips, 1 + Math.floor(Math.random() * 6));
        ticks += 1;
        if (ticks < 9) return;
        clearInterval(diceIv);
        diceIv = null;
        die.classList.remove('rolling');
        paintDie(pips, value);
        die.classList.add('landed');
        eyebrow.textContent = who ? `${who.avatar || '🎲'} ${who.name}`.trim() : 'Hasil dadu';
        result.textContent = `Dadu ${value}`;
        hint.textContent = 'Ketuk untuk lanjut';
        audio.speak(`Dadu ${value}`);
        diceHold = setTimeout(close, 1100);
        overlay.addEventListener('click', close);
      }, 75);
    });
  }

  function turnLabel(who) {
    return who ? `Giliran ${who.name} ${who.avatar || ''}`.trim() : 'Kocok dadu!';
  }

  async function animateMove(playerId, path, startPos) {
    for (let i = 0; i < path.length; i++) {
      animOverride = { playerId, index: path[i] };
      audio.sfx.hop(i);
      render();
      await sleep(190);
    }
    animOverride = null;
    render();
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ===================== LOCAL TURN =====================
  async function playLocalTurn() {
    if (busy) return;
    busy = true;
    updateControls();
    const mover = view().players[game.turn];
    const startPos = mover.pos;
    const roll = game.roll();
    if (!roll) { busy = false; updateControls(); return; }
    await animateDice(roll.value, mover);
    if (roll.win) {
      await animateMove(mover.id, roll.path, startPos);
      busy = false;
      return finish();
    }
    await animateMove(mover.id, roll.path, startPos);
    const ev = game.resolveLanding();
    render();
    await handleEvent(ev, mover, false);
    busy = false;
    render();
    if (game.finished) finish();
  }

  // ===================== EVENT HANDLING (shared) =====================
  async function handleEvent(ev, mover, isOnline) {
    if (!ev) return;
    if (ev.type === 'safe') {
      audio.speak('Kotak istirahat. Aman!');
      await flash({ emoji: '😴', title: `Kotak Istirahat ${ev.coord}`, detail: 'Aman! Tidak ada tantangan.', kind: 'info', duration: 1200 });
      return;
    }
    if (ev.type === 'trick') {
      await showTrickCard(ev.card);
      if (game.finished) return;
      return;
    }
    if (ev.type === 'answer') {
      if (isOnline && !isMyTurnFor(mover)) {
        showWaiting(`${mover.avatar} ${mover.name} sedang menjawab…`);
        return; // result will arrive via socket
      }
      const ok = await runMiniGameModal(ev.gameId, mover.tier, 'normal');
      if (isOnline) {
        online.send('answer', { correct: ok });
      } else {
        const res = game.submitAnswer(ok);
        render();
        await showAnswerFeedback(res, mover);
        if (game.finished) finish();
      }
      return;
    }
    if (ev.type === 'ladder') {
      if (isOnline && !isMyTurnFor(mover)) {
        showWaiting(`${mover.avatar} ${mover.name} menaiki tangga…`);
        return;
      }
      const a = await runMiniGameModal(ev.gameId || pickLadderGame(), mover.tier, 'ladder');
      const b = a ? await runMiniGameModal(ev.gameId || pickLadderGame(), mover.tier, 'ladder') : false;
      const ok = a && b;
      if (isOnline) {
        online.send('ladder', { correct: ok });
      } else {
        const res = game.submitLadder(ok);
        render();
        if (res.climbed) {
          audio.sfx.ladder();
          await flash({ emoji: '🪜', title: 'Naik Tangga!', detail: `${mover.name} melesat ke atas!`, kind: 'good' });
        } else {
          await flash({ emoji: '🪜', title: 'Belum berhasil', detail: 'Coba lagi nanti ya!', kind: 'info' });
        }
        if (game.finished) finish();
      }
      return;
    }
  }

  function isMyTurnFor(mover) {
    // online: mover is me if the mover's id equals my socket id
    return online && mover && mover.id === online.you;
  }

  function pickLadderGame() {
    const list = view().config.enabledGames.length ? view().config.enabledGames : MINIGAMES.map((g) => g.id);
    return list[Math.floor(Math.random() * list.length)];
  }

  function showAnswerFeedback(res, mover) {
    if (res.correct) {
      audio.sfx.star();
      return flash({ emoji: '⭐', title: 'Benar!', detail: `${mover.name} dapat 1 bintang!`, kind: 'star' });
    }
    return flash({ emoji: '💪', title: 'Belum tepat', detail: `${mover.name} mundur 1 kotak. Semangat!`, kind: 'warn' });
  }

  function showTrickCard(card) {
    return new Promise((resolve) => {
      audio.sfx.trick();
      audio.speak(card.text);
      const api = openModal((modalApi) => h('div', null,
        h('div', { class: 'modal-head' },
          h('div', { class: 'modal-title' }, h('span', { text: '🎁' }), h('span', { text: 'Kotak Kejutan!' })),
        ),
        h('div', { style: { textAlign: 'center', padding: '10px 0' } },
          h('div', { style: { fontSize: '4rem' }, text: card.emoji || '🎁' }),
          h('div', { class: 'prompt', text: card.text }),
        ),
        h('div', { class: 'footer-actions' },
          h('button', { class: 'btn primary big', text: 'Lanjut ➡️', onclick: () => { modalApi.close(); resolve(); } }),
        ),
      ));
    });
  }

  function runMiniGameModal(gameId, tier, mode) {
    return new Promise((resolve) => {
      const meta = metaOf(gameId);
      let timerIv = null;
      let settled = false;
      const timerSeconds = Number(view().config.timer) || 0;

      const api = openModal((modalApi) => {
        const container = h('div');
        const timerEl = h('div', { class: 'feedback', style: { color: 'var(--warning)' } });
        // Run the mini-game
        Promise.resolve(runMiniGame(gameId, container, { tier, mode })).then((ok) => {
          if (settled) return;
          settled = true;
          if (timerIv) clearInterval(timerIv);
          setTimeout(() => { modalApi.close(); resolve(ok); }, 350);
        });
        if (timerSeconds > 0) {
          let remaining = timerSeconds;
          timerEl.textContent = `⏱️ ${remaining}s`;
          timerIv = setInterval(() => {
            remaining -= 1;
            timerEl.textContent = `⏱️ ${remaining}s`;
            if (remaining <= 0) {
              clearInterval(timerIv);
              if (!settled) { settled = true; audio.narrate('timeUp', 'Waktunya habis. Tidak apa-apa, coba lagi nanti ya.'); modalApi.close(); resolve(false); }
            }
          }, 1000);
        }
        const subjectChip = h('span', { class: 'badge', text: meta.subject || '' });
        return h('div', null,
          h('div', { class: 'modal-head' },
            h('div', { class: 'modal-title' },
              h('span', { style: { fontSize: '1.6rem' }, text: meta.emoji }),
              h('span', { text: meta.title }),
            ),
            h('div', { class: 'row' }, subjectChip),
          ),
          timerEl,
          container,
        );
      });
    });
  }

  // ===================== ONLINE WIRING =====================
  if (online) {
    unsubs.push(online.on('rolled', async (m) => {
      hideWaiting();
      if (m.view) { game.applyView(m.view); render(); }
      const mover = view().players[view().turn];
      const startPos = mover.pos;
      await animateDice(m.roll.value, mover);
      if (m.roll.win) {
        await animateMove(mover.id, m.roll.path, startPos);
        return;
      }
      await animateMove(mover.id, m.roll.path, startPos);
      if (m.playerId === online.you) online.send('landed');
      else updateControls();
    }));

    unsubs.push(online.on('event', async (m) => {
      hideWaiting();
      if (m.view) { game.applyView(m.view); render(); }
      const mover = view().players[view().turn];
      await handleEvent(m.event, mover, true);
      updateControls();
    }));

    unsubs.push(online.on('result', async (m) => {
      hideWaiting();
      if (m.view) { game.applyView(m.view); render(); }
      const res = m.result;
      const mover = m.view.players.find((p) => p.id === m.result?.playerId) || null;
      const who = mover ? mover.name : 'Pemain';
      if (res.kind === 'answer') {
        if (res.correct) { audio.sfx.star(); await flash({ emoji: '⭐', title: 'Benar!', detail: `${who} dapat 1 bintang!`, kind: 'star' }); }
        else await flash({ emoji: '💪', title: 'Belum tepat', detail: `${who} mundur 1 kotak. Semangat!`, kind: 'warn' });
      } else if (res.kind === 'ladder') {
        if (res.climbed) { audio.sfx.ladder(); await flash({ emoji: '🪜', title: 'Naik Tangga!', detail: `${who} melesat ke atas!`, kind: 'good' }); }
        else await flash({ emoji: '🪜', title: 'Belum berhasil', detail: 'Coba lagi nanti ya!', kind: 'info' });
      }
      updateControls();
      if (game.finished) finish();
    }));

    unsubs.push(online.on('error', (m) => toast(m.message || 'Terjadi kesalahan', 'error')));
    unsubs.push(online.on('close', () => toast('Koneksi ke server terputus', 'error')));
  }

  // ===================== FINISH =====================
  function finish() {
    if (closed) return;
    audio.sfx.win();
    const winner = view().players.find((p) => p.id === view().winnerId);
    audio.speak(`${winner ? winner.name : 'Pemain'} menang! Selamat!`);
    setTimeout(() => { app.go('end', { view: view() }); }, 900);
  }

  render();
  if (online) {
    const v = view();
    const moverNote = v.phase === 'idle' && !isMyTurn() ? 'Menunggu giliran…' : '';
    updateControls();
    if (moverNote) showWaiting(moverNote);
  }
  infoEl.textContent = 'Tekan "Kocok Dadu" untuk mulai!';

  return () => {
    closed = true;
    if (diceIv) { clearInterval(diceIv); diceIv = null; }
    if (diceHold) { clearTimeout(diceHold); diceHold = null; }
    if (diceOverlay) { diceOverlay.remove(); diceOverlay = null; }
    document.querySelectorAll('.moment-overlay').forEach((el) => el.remove());
    for (const u of unsubs) { try { u(); } catch { /* ignore */ } }
    if (online) { try { online.close(); } catch { /* ignore */ } }
  };
}

// ---- helpers ----
/** Pip positions (0..8, row-major) per die face — drawn with CSS on a 3×3 grid. */
const DICE_PIPS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function paintDie(pips, value) {
  const on = DICE_PIPS[value] || DICE_PIPS[1];
  pips.forEach((pip, i) => pip.classList.toggle('on', on.includes(i)));
}

function indexOfCoord(row, col, n) {
  const pos = row % 2 === 0 ? col - 1 : n - col;
  return row * n + pos;
}
function coordLabel(row, col) {
  return String.fromCharCode(65 + row) + col;
}
