// server.js — Tiny zero-build static server + WebSocket rooms for online play.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { Game } from './public/js/engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// App code (HTML/CSS/JS) changes on every deploy and is NOT fingerprinted — there
// is no build step — so it must always be revalidated. Otherwise the browser (and
// the service worker's precache) can hide updates for up to an hour. Only true
// static assets (icons, images, audio, fonts) get a long-lived cache.
const LONG_CACHE_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico',
  '.mp3', '.m4a', '.ogg', '.wav', '.woff', '.woff2',
]);

function cacheControlFor(filePath) {
  if (path.basename(filePath) === 'sw.js') return 'no-cache';
  const ext = path.extname(filePath).toLowerCase();
  return LONG_CACHE_EXT.has(ext) ? 'public, max-age=86400' : 'no-cache';
}

function sendFile(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  fs.stat(filePath, (statErr, stat) => {
    if (statErr || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 — Tidak ditemukan');
      return;
    }
    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    const lastModified = stat.mtime.toUTCString();
    const cacheControl = cacheControlFor(filePath);

    // Cheap revalidation: a 304 keeps "no-cache" assets fresh without re-sending
    // the body.
    const ims = req.headers['if-modified-since'];
    const fresh = req.headers['if-none-match'] === etag
      || (!req.headers['if-none-match'] && ims
        && Math.floor(new Date(ims).getTime() / 1000) >= Math.floor(stat.mtimeMs / 1000));
    if (fresh) {
      res.writeHead(304, { 'Cache-Control': cacheControl, 'ETag': etag, 'Last-Modified': lastModified });
      res.end();
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 — Tidak ditemukan');
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': cacheControl,
        'ETag': etag,
        'Last-Modified': lastModified,
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(data);
    });
  });
}

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
    return;
  }
  let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(PUBLIC_DIR, path.normalize(urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403');
    return;
  }
  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isFile()) {
      sendFile(req, res, filePath);
    } else if (!err && stat.isDirectory()) {
      sendFile(req, res, path.join(filePath, 'index.html'));
    } else {
      // SPA fallback
      sendFile(req, res, path.join(PUBLIC_DIR, 'index.html'));
    }
  });
});

// ---------------------------------------------------------------------------
// Online rooms
// ---------------------------------------------------------------------------
const rooms = new Map(); // code -> room

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusing chars
function makeCode() {
  let code;
  do {
    code = '';
    const bytes = randomBytes(4);
    for (let i = 0; i < 4; i++) code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  } while (rooms.has(code));
  return code;
}

function makePlayerId() {
  return 'p_' + randomBytes(4).toString('hex');
}

function roomLobby(room) {
  return {
    t: 'lobby',
    code: room.code,
    hostId: room.hostId,
    started: room.started,
    players: room.players.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar, tier: p.tier })),
    config: room.config,
  };
}

function broadcast(room, msg) {
  const data = JSON.stringify(msg);
  for (const p of room.players) {
    if (p.ws && p.ws.readyState === 1) p.ws.send(data);
  }
}

function sendTo(player, msg) {
  if (player && player.ws && player.ws.readyState === 1) player.ws.send(JSON.stringify(msg));
}

function gameView(room) {
  return room.game ? room.game.view() : null;
}

const wss = new WebSocketServer({ server, maxPayload: 64 * 1024 });

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  let room = null;
  let me = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (!msg || typeof msg.t !== 'string') return;

    switch (msg.t) {
      case 'create': {
        const code = makeCode();
        const id = makePlayerId();
        room = {
          code,
          hostId: id,
          players: [],
          config: null,
          game: null,
          started: false,
          createdAt: Date.now(),
        };
        me = { id, name: clean(msg.name, 'Tuan Rumah'), avatar: msg.avatar || '🦁', tier: msg.tier || 'TK B', ws };
        room.players.push(me);
        rooms.set(code, room);
        sendTo(me, { t: 'joined', you: id, code });
        broadcast(room, roomLobby(room));
        break;
      }
      case 'join': {
        const code = String(msg.code || '').toUpperCase().trim();
        const r = rooms.get(code);
        if (!r) { sendTo({ ws }, { t: 'error', message: 'Kode ruangan tidak ditemukan.' }); return; }
        if (r.started) { sendTo({ ws }, { t: 'error', message: 'Permainan sudah dimulai.' }); return; }
        if (r.players.length >= 6) { sendTo({ ws }, { t: 'error', message: 'Ruangan sudah penuh (maks 6).' }); return; }
        const id = makePlayerId();
        room = r;
        me = { id, name: clean(msg.name, 'Pemain'), avatar: msg.avatar || '🐯', tier: msg.tier || 'TK B', ws };
        r.players.push(me);
        sendTo(me, { t: 'joined', you: id, code });
        broadcast(r, roomLobby(r));
        break;
      }
      case 'config': {
        if (!room || me.id !== room.hostId || room.started) return;
        room.config = msg.config || null;
        broadcast(room, roomLobby(room));
        break;
      }
      case 'start': {
        if (!room || me.id !== room.hostId || room.started) return;
        const baseConfig = room.config || { gridN: 5, enabledGames: [], timer: 'off' };
        const players = room.players.map((p, i) => ({
          id: p.id, name: p.name, avatar: p.avatar, tier: p.tier,
        }));
        room.game = new Game({ ...baseConfig, players }, Date.now());
        room.started = true;
        broadcast(room, { t: 'started', view: gameView(room) });
        break;
      }
      case 'roll': {
        if (!room || !room.game) return;
        if (room.game.turn !== turnIndex(room, me.id)) return;
        const result = room.game.roll();
        if (!result) return;
        broadcast(room, { t: 'rolled', playerId: me.id, roll: result, view: gameView(room) });
        break;
      }
      case 'landed': {
        if (!room || !room.game) return;
        if (room.game.turn !== turnIndex(room, me.id)) return;
        const ev = room.game.resolveLanding();
        if (!ev) return;
        broadcast(room, { t: 'event', event: ev, view: gameView(room) });
        break;
      }
      case 'answer': {
        if (!room || !room.game) return;
        if (room.game.turn !== turnIndex(room, me.id)) return;
        const res = room.game.submitAnswer(!!msg.correct);
        if (!res) return;
        broadcast(room, { t: 'result', result: { ...res, kind: 'answer' }, view: gameView(room) });
        break;
      }
      case 'ladder': {
        if (!room || !room.game) return;
        if (room.game.turn !== turnIndex(room, me.id)) return;
        const res = room.game.submitLadder(!!msg.correct);
        if (!res) return;
        broadcast(room, { t: 'result', result: { ...res, kind: 'ladder' }, view: gameView(room) });
        break;
      }
      case 'leave': {
        leaveRoom();
        break;
      }
      case 'ping': {
        sendTo(me, { t: 'pong' });
        break;
      }
      default:
        break;
    }
  });

  ws.on('close', leaveRoom);
  ws.on('error', leaveRoom);

  function leaveRoom() {
    if (!room || !me) return;
    const idx = room.players.findIndex((p) => p.id === me.id);
    if (idx >= 0) room.players.splice(idx, 1);
    if (room.hostId === me.id && room.players.length) room.hostId = room.players[0].id;
    if (room.players.length === 0) {
      rooms.delete(room.code);
    } else {
      broadcast(room, roomLobby(room));
    }
    room = null;
    me = null;
  }
});

function turnIndex(room, id) {
  return room.players.findIndex((p) => p.id === id);
}

function clean(str, fallback) {
  const s = String(str || '').replace(/[<>&"']/g, '').trim().slice(0, 16);
  return s || fallback;
}

// Heartbeat to drop dead sockets.
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { ws.terminate(); continue; }
    ws.isAlive = false;
    try { ws.ping(); } catch { /* ignore */ }
  }
  // GC stale empty rooms (older than 2h)
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [code, r] of rooms) {
    if (r.players.length === 0 && r.createdAt < cutoff) rooms.delete(code);
  }
}, 30000);

server.listen(PORT, HOST, () => {
  console.log(`🎲 Dangde Games Studio berjalan di http://${HOST}:${PORT}`);
});
