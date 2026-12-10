// net.js — WebSocket client for online "Ruang Online" rooms.

export function wsUrl() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${location.host}`;
}

export class OnlineSession {
  constructor() {
    this.ws = null;
    this.listeners = new Map();
    this.you = null;
    this.code = null;
    this.connected = false;
    this._queue = [];
  }

  on(type, cb) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(cb);
    return () => this.off(type, cb);
  }

  off(type, cb) {
    this.listeners.get(type)?.delete(cb);
  }

  emit(type, data) {
    const set = this.listeners.get(type);
    if (set) for (const cb of set) { try { cb(data); } catch (e) { console.error(e); } }
  }

  connect() {
    if (this.ws && this.connected) return Promise.resolve();
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(wsUrl());
      } catch (e) { reject(e); return; }
      const timeout = setTimeout(() => reject(new Error('Koneksi timeout')), 8000);
      this.ws.addEventListener('open', () => {
        clearTimeout(timeout);
        this.connected = true;
        for (const m of this._queue) this.ws.send(JSON.stringify(m));
        this._queue = [];
        resolve();
      });
      this.ws.addEventListener('message', (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        if (msg.t === 'joined') { this.you = msg.you; this.code = msg.code; }
        this.emit(msg.t, msg);
        this.emit('*', msg);
      });
      this.ws.addEventListener('close', () => {
        this.connected = false;
        this.emit('close');
      });
      this.ws.addEventListener('error', () => {
        clearTimeout(timeout);
        reject(new Error('Tidak bisa terhubung ke server'));
      });
    });
  }

  send(type, payload = {}) {
    const msg = { t: type, ...payload };
    if (this.ws && this.connected) this.ws.send(JSON.stringify(msg));
    else this._queue.push(msg);
  }

  close() {
    try { this.ws?.close(); } catch { /* ignore */ }
    this.connected = false;
  }
}

/** Promise that resolves with the next matching message. */
export function once(session, type) {
  return new Promise((resolve) => {
    const off = session.on(type, (msg) => { off(); resolve(msg); });
  });
}
