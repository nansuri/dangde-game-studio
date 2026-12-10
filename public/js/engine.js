// engine.js — Shared, deterministic game engine for "Trick or Answer".
// This module has NO DOM dependencies so it can run both in the browser
// (pass-and-play) and on the Node.js server (online rooms).

import { MINIGAME_IDS } from './data/minigames.js';

export const TILE = {
  ANSWER: 'answer',
  LADDER: 'ladder',
  TRICK: 'trick',
  SAFE: 'safe',
};

export const GRID_PRESETS = [5, 8, 10];
export const TIERS = ['TK A', 'TK B', '1 SD', '2 SD'];

/** Small, fast, seedable PRNG (xorshift32). */
export function rngFactory(seed) {
  let s = seed >>> 0;
  if (s === 0) s = 0x9e3779b9;
  return function next() {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function rowLetter(row) {
  return String.fromCharCode(65 + row);
}

/** Path index (0-based, A1 = 0) -> board coordinate, e.g. (0, 5) -> "A1". */
export function coordOf(index, n) {
  const row = Math.floor(index / n);
  const pos = index % n;
  const col = row % 2 === 0 ? pos + 1 : n - pos; // boustrophedon zig-zag
  return rowLetter(row) + col;
}

/** Board coordinate -> path index. Returns -1 for invalid input. */
export function indexOf(coord, n) {
  const m = /^([A-Z])(\d+)$/i.exec(String(coord).trim());
  if (!m) return -1;
  const row = m[1].toUpperCase().charCodeAt(0) - 65;
  const col = parseInt(m[2], 10);
  if (row < 0 || row >= n || col < 1 || col > n) return -1;
  const pos = row % 2 === 0 ? col - 1 : n - col;
  return row * n + pos;
}

export function levelOfTier(tier) {
  switch (tier) {
    case '1 SD': return 1;
    case '2 SD': return 2;
    default: return 0; // TK A / TK B
  }
}

/** Generate a board with the PRD tile mix: ~60% answer, ~15% ladder, ~15% trick, ~10% safe. */
export function createBoard(n, rng) {
  const total = n * n;
  const tiles = new Array(total).fill(TILE.ANSWER);

  // --- Ladders (Tangga Pintar) ---
  const ladders = [];
  const targetLadders = Math.max(2, Math.round(total * 0.15));
  const usedBases = new Set([0]);
  const usedTops = new Set();
  let guard = 0;
  while (ladders.length < targetLadders && guard++ < 3000) {
    const base = 1 + Math.floor(rng() * (total - 4));
    const span = Math.max(3, Math.round(n * 1.6));
    const top = base + 3 + Math.floor(rng() * span);
    if (top > total - 2) continue;
    if (usedBases.has(base) || usedTops.has(base) || usedBases.has(top) || usedTops.has(top)) continue;
    usedBases.add(base);
    usedTops.add(top);
    ladders.push({ base, top });
  }

  // --- Remaining tiles: answer / trick / safe ---
  const remaining = [];
  for (let i = 0; i < total; i++) {
    if (i === 0) continue;
    if (usedBases.has(i)) continue; // ladder bases keep the LADDER type
    remaining.push(i);
  }
  const trickCount = Math.round(remaining.length * 0.18);
  const safeCount = Math.round(remaining.length * 0.12);
  const pool = [];
  for (let i = 0; i < trickCount; i++) pool.push(TILE.TRICK);
  for (let i = 0; i < safeCount; i++) pool.push(TILE.SAFE);
  while (pool.length < remaining.length) pool.push(TILE.ANSWER);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  remaining.forEach((idx, k) => { tiles[idx] = pool[k]; });

  tiles[0] = TILE.SAFE;

  const ladderMap = {};
  ladders.forEach((l) => {
    ladderMap[l.base] = l.top;
    tiles[l.base] = TILE.LADDER;
  });

  return { n, total, tiles, ladders, ladderMap };
}

// ---------------------------------------------------------------------------
// Kotak Kejutan (Trick cards)
// ---------------------------------------------------------------------------
export const TRICKS = [
  { text: 'Maju 2 langkah sambil menirukan suara hewan!', effect: 'move', amount: 2, emoji: '🐘' },
  { text: 'Tepuk tangan 3 kali, lalu maju 2 langkah!', effect: 'move', amount: 2, emoji: '👏' },
  { text: 'Mundur 2 langkah!', effect: 'move', amount: -2, emoji: '🙈' },
  { text: 'Maju 1 langkah!', effect: 'move', amount: 1, emoji: '🐇' },
  { text: 'Mundur 1 langkah!', effect: 'move', amount: -1, emoji: '🐢' },
  { text: 'Maju 3 langkah sambil bilang "hore"!', effect: 'move', amount: 3, emoji: '🎉' },
  { text: 'Tukar posisi dengan pemain tepat di belakangmu!', effect: 'swapBehind', emoji: '🔄' },
  { text: 'Tukar posisi dengan pemain di depanmu!', effect: 'swapAhead', emoji: '🔁' },
  { text: 'Lempar dadu sekali lagi!', effect: 'again', emoji: '🎲' },
  { text: 'Kembali ke kotak awal A1!', effect: 'toStart', emoji: '↩️' },
];

function pickTrick(rng) {
  return { ...TRICKS[Math.floor(rng() * TRICKS.length)] };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------------------------------------------------------------------------
// Game
// ---------------------------------------------------------------------------
export class Game {
  constructor(config = {}, seed = Date.now()) {
    const gridN = GRID_PRESETS.includes(config.gridN) ? config.gridN : 5;
    this.config = {
      gridN,
      timer: config.timer || 'off',
      exactFinish: !!config.exactFinish,
      enabledGames: Array.isArray(config.enabledGames) && config.enabledGames.length
        ? config.enabledGames.slice()
        : MINIGAME_IDS.slice(),
    };
    this.rng = rngFactory((seed >>> 0) || 1);
    this.board = createBoard(gridN, this.rng);
    this.players = (config.players || []).map((p, i) => ({
      id: p.id != null ? p.id : i,
      name: p.name || `Pemain ${i + 1}`,
      avatar: p.avatar || '🐯',
      tier: p.tier || 'TK B',
      pos: 0,
      stars: 0,
      correct: 0,
      wrong: 0,
      finished: false,
      rank: 0,
    }));
    this.turn = 0;
    this.phase = 'idle'; // idle | await_landing | await_answer | await_ladder | done
    this.pendingTarget = 0;
    this.lastRoll = 0;
    this.extraRoll = false;
    this.finished = false;
    this.winner = null;
    this.podium = [];
    this.seed = seed >>> 0;
  }

  get current() {
    return this.players[this.turn];
  }

  get n() {
    return this.board.n;
  }

  /** Roll the dice and compute the movement path. */
  roll() {
    if (this.finished || this.phase !== 'idle') return null;
    const value = 1 + Math.floor(this.rng() * 6);
    const p = this.current;
    const total = this.board.total;
    const path = [];
    let target = p.pos + value;
    let win = false;

    if (target >= total - 1) {
      target = total - 1;
      win = true;
      for (let i = p.pos + 1; i <= total - 1; i++) path.push(i);
    } else {
      for (let i = p.pos + 1; i <= target; i++) path.push(i);
    }

    this.lastRoll = value;
    this.pendingTarget = target;

    if (win) {
      p.pos = total - 1;
      this.phase = 'idle';
      this.finishPlayer(p);
      return { value, path, target, win: true, player: p.id };
    }

    this.phase = 'await_landing';
    return { value, path, target, win: false, player: p.id };
  }

  /** Resolve the tile the player landed on. */
  resolveLanding() {
    if (this.phase !== 'await_landing') return null;
    const p = this.current;
    p.pos = this.pendingTarget;
    const tile = this.board.tiles[p.pos];
    const coord = coordOf(p.pos, this.n);

    if (tile === TILE.SAFE) {
      this.phase = 'idle';
      const extraRoll = this.endTurn();
      return { type: 'safe', pos: p.pos, coord, nextTurn: this.turn, extraRoll };
    }

    if (tile === TILE.LADDER) {
      this.phase = 'await_ladder';
      return { type: 'ladder', pos: p.pos, coord, top: this.board.ladderMap[p.pos] };
    }

    if (tile === TILE.TRICK) {
      return this.applyTrick(p, coord);
    }

    // Answer tile
    const ids = this.config.enabledGames.length ? this.config.enabledGames : MINIGAME_IDS;
    const gameId = ids[Math.floor(this.rng() * ids.length)];
    this.phase = 'await_answer';
    return { type: 'answer', pos: p.pos, coord, gameId };
  }

  applyTrick(p, coord) {
    const card = pickTrick(this.rng);
    let win = false;

    switch (card.effect) {
      case 'move': {
        p.pos = clamp(p.pos + card.amount, 0, this.board.total - 1);
        if (p.pos >= this.board.total - 1) win = true;
        break;
      }
      case 'toStart':
        p.pos = 0;
        break;
      case 'swapBehind': {
        const behind = this.players
          .filter((q) => q.id !== p.id && q.pos < p.pos)
          .sort((a, b) => b.pos - a.pos)[0];
        if (behind) { const t = behind.pos; behind.pos = p.pos; p.pos = t; card.swappedWith = behind.name; }
        break;
      }
      case 'swapAhead': {
        const ahead = this.players
          .filter((q) => q.id !== p.id && q.pos > p.pos)
          .sort((a, b) => a.pos - b.pos)[0];
        if (ahead) { const t = ahead.pos; ahead.pos = p.pos; p.pos = t; card.swappedWith = ahead.name; }
        break;
      }
      case 'again':
        this.extraRoll = true;
        break;
      default:
        break;
    }

    this.phase = 'idle';
    if (win) {
      this.finishPlayer(p);
      return { type: 'trick', card, pos: p.pos, coord, win: true };
    }
    const extraRoll = this.endTurn();
    return { type: 'trick', card, pos: p.pos, coord, nextTurn: this.turn, extraRoll };
  }

  /** Submit the outcome of an answer-tile mini-game. */
  submitAnswer(correct) {
    if (this.phase !== 'await_answer') return null;
    const p = this.current;
    if (correct) {
      p.stars += 1;
      p.correct += 1;
    } else {
      p.wrong += 1;
      p.pos = Math.max(0, p.pos - 1); // move back 1, never below A1
    }
    this.phase = 'idle';
    const extraRoll = this.endTurn();
    return { correct, pos: p.pos, coord: coordOf(p.pos, this.n), stars: p.stars, nextTurn: this.turn, extraRoll };
  }

  /** Submit the outcome of a ladder 2-question streak. */
  submitLadder(correct) {
    if (this.phase !== 'await_ladder') return null;
    const p = this.current;
    let climbed = false;
    if (correct) {
      p.stars += 1;
      p.correct += 1;
      const top = this.board.ladderMap[p.pos];
      if (top != null) { p.pos = top; climbed = true; }
    } else {
      p.wrong += 1;
    }
    this.phase = 'idle';
    const extraRoll = this.endTurn();
    return { correct, climbed, pos: p.pos, coord: coordOf(p.pos, this.n), stars: p.stars, nextTurn: this.turn, extraRoll };
  }

  endTurn() {
    if (this.finished) return false;
    if (this.extraRoll) {
      this.extraRoll = false;
      this.phase = 'idle';
      return true; // same player rolls again
    }
    const count = this.players.length;
    let idx = this.turn;
    for (let k = 0; k < count; k++) {
      idx = (idx + 1) % count;
      if (!this.players[idx].finished) break;
    }
    this.turn = idx;
    this.phase = 'idle';
    return false;
  }

  finishPlayer(p) {
    if (this.finished) return;
    p.finished = true;
    this.finished = true;
    this.winner = p;
    this.phase = 'done';
    const sorted = [...this.players].sort(
      (a, b) => b.stars - a.stars || b.pos - a.pos || a.id - b.id,
    );
    sorted.forEach((pl, i) => { pl.rank = i + 1; });
    this.podium = sorted.slice(0, 3);
  }

  /** Serializable snapshot used for network sync + rendering. */
  view() {
    return {
      n: this.board.n,
      total: this.board.total,
      tiles: this.board.tiles,
      ladders: this.board.ladders,
      ladderMap: this.board.ladderMap,
      players: this.players.map((p) => ({
        id: p.id, name: p.name, avatar: p.avatar, tier: p.tier,
        pos: p.pos, stars: p.stars, finished: p.finished, rank: p.rank,
      })),
      turn: this.turn,
      phase: this.phase,
      finished: this.finished,
      extraRoll: this.extraRoll,
      lastRoll: this.lastRoll,
      winnerId: this.winner ? this.winner.id : null,
      podium: this.podium.map((p) => ({
        id: p.id, name: p.name, avatar: p.avatar, stars: p.stars, rank: p.rank,
      })),
      config: {
        gridN: this.board.n,
        timer: this.config.timer,
        exactFinish: this.config.exactFinish,
        enabledGames: this.config.enabledGames,
      },
    };
  }

  /** Update local mirror from a server snapshot (online mode). */
  applyView(v) {
    this.board = {
      n: v.n,
      total: v.total,
      tiles: v.tiles.slice(),
      ladders: v.ladders.slice(),
      ladderMap: { ...v.ladderMap },
    };
    this.players = v.players.map((p) => ({ ...p }));
    this.turn = v.turn;
    this.phase = v.phase;
    this.finished = v.finished;
    this.extraRoll = v.extraRoll;
    const w = this.players.find((p) => p.id === v.winnerId);
    this.winner = w || null;
    this.podium = (v.podium || []).slice();
    this.config = { ...this.config, ...v.config };
  }
}
