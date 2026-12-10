// minigames/index.js — registry mapping mini-game id -> runner.
import { run as kebun } from './kebun.js';
import { run as kasir } from './kasir.js';
import { run as doa } from './doa.js';
import { run as wudhu } from './wudhu.js';
import { run as sholat } from './sholat.js';
import { run as anakBaik } from './anakBaik.js';
import { run as labirin } from './labirin.js';
import { run as kata } from './kata.js';
import { run as mewarnai } from './mewarnai.js';
import { MINIGAMES } from '../data/minigames.js';

export const RUNNERS = { kebun, kasir, doa, wudhu, sholat, anakBaik, labirin, kata, mewarnai };

export function metaOf(id) {
  return MINIGAMES.find((g) => g.id === id) || { id, title: id, emoji: '🎮' };
}

/** Runs a mini-game inside `root`. Returns a Promise<boolean> (correct?). */
export function runMiniGame(id, root, opts = {}) {
  const runner = RUNNERS[id];
  if (!runner) return Promise.resolve(true); // unknown game = free pass
  return runner(root, opts);
}
