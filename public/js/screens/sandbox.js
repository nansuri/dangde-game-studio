// screens/sandbox.js — Host sandbox: play mode, players, board configuration.
import { h, clear, toast, AVATARS } from '../ui.js';
import * as audio from '../audio.js';
import { Game, GRID_PRESETS, TIERS } from '../engine.js';
import { MINIGAMES, SUBJECT_LABELS } from '../data/minigames.js';
import { OnlineSession } from '../net.js';

export function renderSandbox(root, params, app) {
  const st = {
    mode: 'local',
    gridN: 5,
    timer: 'off',
    enabled: new Set(MINIGAMES.map((g) => g.id)),
    players: [
      { name: 'Pemain 1', avatar: AVATARS[0], tier: 'TK B' },
      { name: 'Pemain 2', avatar: AVATARS[1], tier: '1 SD' },
    ],
    profile: { name: 'Aku', avatar: AVATARS[2], tier: '2 SD' },
    online: null, // { session, isHost, code, started }
  };

  const modeArea = h('div', { class: 'section' });
  const setupArea = h('div', { class: 'section' });
  const configArea = h('div', { class: 'section' });
  const startArea = h('div', { class: 'section' });

  root.append(
    h('div', { class: 'setup-progress', 'aria-label': 'Langkah menyiapkan permainan' },
      h('div', { class: 'setup-step active' }, h('span', { text: '1' }), h('b', { text: 'Pemain' })),
      h('div', { class: 'setup-line' }),
      h('div', { class: 'setup-step active' }, h('span', { text: '2' }), h('b', { text: 'Papan' })),
      h('div', { class: 'setup-line' }),
      h('div', { class: 'setup-step' }, h('span', { text: '3' }), h('b', { text: 'Main!' })),
    ),
    h('div', { class: 'panel' },
      h('h2', null, '🎯 Siapkan Petualanganmu'),
      h('p', { class: 'hint', text: 'Pilih cara bermain dan siapa saja yang ikut. Semua pilihan bisa disentuh dengan mudah.' }),
      h('div', { class: 'section-title', text: '🎲 Mode Bermain' }),
      modeArea,
      setupArea,
    ),
    h('div', { class: 'panel' },
      h('h2', null, '🧩 Pilih Tantanganmu'),
      configArea,
    ),
    startArea,
  );

  renderMode();
  renderSetup();
  renderConfig();
  renderStart();

  audio.narrate('greetSandbox', 'Mari siapkan petualanganmu. Pilih cara bermain, pemain, lalu ukuran papan yang kamu suka.');

  // ----- helpers -----
  function rerender() {
    renderSetup();
    renderConfig();
    renderStart();
  }

  function renderMode() {
    clear(modeArea);
    const modes = [
      { id: 'local', emoji: '🛋️', title: 'Main Bersama', sub: 'Bergantian di satu tablet atau komputer' },
      { id: 'online', emoji: '📡', title: 'Main Online', sub: 'Ajak teman dari perangkat lain dengan kode' },
    ];
    const wrap = h('div', { class: 'mode-toggle' });
    for (const m of modes) {
      wrap.append(h('button', {
        class: `mode-card ${st.mode === m.id ? 'active' : ''}`,
        onclick: () => { st.mode = m.id; audio.sfx.click(); renderMode(); rerender(); },
      },
        h('div', { class: 'emoji', text: m.emoji }),
        h('strong', { text: m.title }),
        h('small', { text: m.sub }),
      ));
    }
    modeArea.append(wrap);
  }

  function renderSetup() {
    clear(setupArea);
    if (st.mode === 'local') {
      setupArea.append(
        h('div', { class: 'section-title', text: '👥 Daftar Pemain (2–6)' }),
        h('div', { id: 'players-list' }),
      );
      const list = setupArea.querySelector('#players-list');
      st.players.forEach((p, i) => list.append(playerRow(p, i)));
      if (st.players.length < 6) {
        list.append(h('button', {
          class: 'btn ghost',
          text: '➕ Tambah Pemain',
          onclick: () => {
            st.players.push({
              name: `Pemain ${st.players.length + 1}`,
              avatar: AVATARS[st.players.length % AVATARS.length],
              tier: 'TK B',
            });
            audio.sfx.click();
            renderSetup();
          },
        }));
      }
    } else {
      renderOnlineSetup();
    }
  }

  function playerRow(p, i) {
    const avatarBtn = h('button', {
      class: 'avatar-pick', type: 'button', text: p.avatar,
      onclick: () => {
        const idx = (AVATARS.indexOf(p.avatar) + 1) % AVATARS.length;
        p.avatar = AVATARS[idx];
        avatarBtn.textContent = p.avatar;
        audio.sfx.click();
      },
    });
    const nameInput = h('input', {
      type: 'text', value: p.name, maxlength: 16, placeholder: 'Nama pemain',
      oninput: (e) => { p.name = e.target.value; },
    });
    const tierSel = h('select', { onchange: (e) => { p.tier = e.target.value; } },
      ...TIERS.map((t) => h('option', { value: t, selected: p.tier === t, text: t })),
    );
    const remove = h('button', {
      class: 'btn remove-btn', text: '🗑', title: 'Hapus', disabled: st.players.length <= 2,
      onclick: () => { st.players.splice(i, 1); renderSetup(); },
    });
    return h('div', { class: 'player-row' }, avatarBtn, nameInput, tierSel, remove);
  }

  // ---------- ONLINE ----------
  function renderOnlineSetup() {
    const o = st.online;
    if (!o) {
      const profileArea = h('div', { class: 'stack' });
      const nameInput = h('input', { class: 'big-input', type: 'text', value: st.profile.name, maxlength: 16, placeholder: 'Nama kamu', oninput: (e) => { st.profile.name = e.target.value; } });
      const avRow = h('div', { class: 'row' },
        ...AVATARS.map((a) => h('button', {
          class: `chip ${st.profile.avatar === a ? 'active' : ''}`,
          text: a,
          onclick: (e) => {
            st.profile.avatar = a;
            for (const c of e.currentTarget.parentElement.children) c.classList.toggle('active', c.textContent === a);
          },
        })),
      );
      const tierSel = h('select', { class: 'big-input', onchange: (e) => { st.profile.tier = e.target.value; } },
        ...TIERS.map((t) => h('option', { value: t, selected: st.profile.tier === t, text: `Kesulitan: ${t}` })),
      );
      const codeInput = h('input', { class: 'big-input', type: 'text', maxlength: 4, placeholder: 'Kode ruangan (mis. ABCD)', style: { textTransform: 'uppercase', letterSpacing: '.3em', textAlign: 'center' } });

      profileArea.append(
        h('div', { class: 'section-title', text: '🙂 Profil Kamu' }),
        nameInput, avRow, tierSel,
        h('button', { class: 'btn primary block', text: '🏠 Buat Ruangan Baru', onclick: () => createRoom() }),
        h('div', { class: 'row', style: { marginTop: '6px' } },
          h('div', { class: 'grow' }, codeInput),
          h('button', { class: 'btn accent', text: '🔗 Gabung', onclick: () => joinRoom(codeInput.value) }),
        ),
      );
      setupArea.append(profileArea);
      return;
    }

    // In lobby
    const lobby = h('div', { class: 'stack' });
    lobby.append(
      h('div', { class: 'section-title', text: '📡 Ruang Online' }),
      h('p', { class: 'muted', text: 'Bagikan kode ini ke teman-temanmu:' }),
      h('div', { class: 'room-code', text: o.code || '····' }),
      h('div', { class: 'lobby-list', id: 'lobby-list' }),
    );
    const list = lobby.querySelector('#lobby-list');
    const players = o.players || [];
    players.forEach((p, i) => {
      list.append(h('div', { class: 'lobby-item' },
        h('span', { text: p.avatar || '🐯' }),
        h('span', { text: p.name }),
        h('span', { class: 'tag', text: (p.id === o.hostId ? '👑 Tuan Rumah' : `Pemain ${i + 1}`) + ` · ${p.tier || ''}` }),
      ));
    });
    list.append(h('p', { class: 'muted center', text: `${players.length}/6 pemain` }));
    lobby.append(h('button', { class: 'btn ghost block', text: '🚪 Keluar Ruangan', onclick: () => leaveRoom() }));
    setupArea.append(lobby);
  }

  async function createRoom() {
    const session = new OnlineSession();
    try {
      await session.connect();
    } catch (e) { toast('Tidak dapat terhubung ke server', 'error'); return; }
    session.on('lobby', (m) => onLobby(m));
    session.on('started', (m) => onStarted(m));
    session.on('error', (m) => toast(m.message || 'Terjadi kesalahan', 'error'));
    session.on('joined', () => { });
    session.send('create', { name: st.profile.name, avatar: st.profile.avatar, tier: st.profile.tier });
    st.online = { session, isHost: true, code: null, players: [], hostId: null, started: false };
    renderSetup();
  }

  async function joinRoom(code) {
    code = String(code || '').toUpperCase().trim();
    if (code.length < 4) { toast('Masukkan kode 4 huruf', 'error'); return; }
    const session = new OnlineSession();
    try {
      await session.connect();
    } catch (e) { toast('Tidak dapat terhubung ke server', 'error'); return; }
    session.on('lobby', (m) => onLobby(m));
    session.on('started', (m) => onStarted(m));
    session.on('error', (m) => toast(m.message || 'Gagal bergabung', 'error'));
    session.send('join', { code, name: st.profile.name, avatar: st.profile.avatar, tier: st.profile.tier });
    st.online = { session, isHost: false, code, players: [], hostId: null, started: false };
    renderSetup();
  }

  function onLobby(m) {
    if (!st.online) return;
    st.online.code = m.code;
    st.online.players = m.players;
    st.online.hostId = m.hostId;
    st.online.isHost = m.hostId === st.online.session.you;
    st.online.started = m.started;
    if (m.config) {
      if (typeof m.config.gridN === 'number') st.gridN = m.config.gridN;
      if (Array.isArray(m.config.enabledGames)) st.enabled = new Set(m.config.enabledGames);
      if (m.config.timer) st.timer = m.config.timer;
    }
    renderSetup();
    renderConfig();
    renderStart();
  }

  function onStarted(m) {
    app.state.online = st.online.session;
    toast('Permainan dimulai! 🎉', 'success');
    app.go('board', { mode: 'online', session: st.online.session, view: m.view });
  }

  function leaveRoom() {
    try { st.online?.session.close(); } catch { /* ignore */ }
    st.online = null;
    renderSetup();
    renderConfig();
    renderStart();
  }

  function syncConfig() {
    if (st.mode === 'online' && st.online?.isHost && st.online.session) {
      st.online.session.send('config', {
        config: { gridN: st.gridN, timer: st.timer, enabledGames: [...st.enabled] },
      });
    }
  }

  // ---------- CONFIG ----------
  function renderConfig() {
    clear(configArea);
    const onlineLocked = st.mode === 'online' && st.online && !st.online.isHost;
    if (onlineLocked) {
      configArea.append(h('p', { class: 'muted', text: '👑 Hanya Tuan Rumah yang dapat mengubah konfigurasi.' }));
    }

    // Grid size
    const gridChips = h('div', { class: 'chips' });
    for (const n of GRID_PRESETS) {
      gridChips.append(h('button', {
        class: `chip ${st.gridN === n ? 'active' : ''}`,
        text: `${n}×${n} (${n * n} kotak)`,
        disabled: onlineLocked,
        onclick: () => { st.gridN = n; syncConfig(); renderConfig(); },
      }));
    }

    // Timer
    const timers = [['off', 'Off (santai)'], ['30', '30 detik'], ['60', '60 detik']];
    const timerChips = h('div', { class: 'chips' });
    for (const [val, label] of timers) {
      timerChips.append(h('button', {
        class: `chip ${st.timer === val ? 'active' : ''}`,
        text: label,
        disabled: onlineLocked,
        onclick: () => { st.timer = val; syncConfig(); renderConfig(); },
      }));
    }

    // Mini-games
    const gameChips = h('div', { class: 'chips' });
    for (const mg of MINIGAMES) {
      const active = st.enabled.has(mg.id);
      gameChips.append(h('button', {
        class: `chip check ${active ? 'active' : ''}`,
        title: `${mg.title} — ${SUBJECT_LABELS[mg.subject] || mg.subject}`,
        text: `${mg.emoji} ${mg.title}`,
        disabled: onlineLocked,
        onclick: () => {
          if (!onlineLocked) {
            if (st.enabled.has(mg.id)) st.enabled.delete(mg.id); else st.enabled.add(mg.id);
            if (st.enabled.size === 0) st.enabled.add(mg.id);
            syncConfig();
            renderConfig();
          }
        },
      }));
    }
    const selectAll = h('div', { class: 'row' },
      h('button', { class: 'btn ghost', text: '✓ Semua', disabled: onlineLocked, onclick: () => { st.enabled = new Set(MINIGAMES.map((g) => g.id)); syncConfig(); renderConfig(); } }),
      h('button', { class: 'btn ghost', text: '✗ Kosongkan', disabled: onlineLocked, onclick: () => { st.enabled = new Set([MINIGAMES[0].id]); syncConfig(); renderConfig(); } }),
    );

    configArea.append(
      h('div', { class: 'section choice-section' }, h('div', { class: 'section-title', text: '📐 Ukuran Papan' }), h('p', { class: 'choice-help', text: 'Papan kecil untuk bermain cepat, papan besar untuk petualangan panjang.' }), gridChips),
      h('div', { class: 'section choice-section' }, h('div', { class: 'section-title', text: '⏱️ Waktu Menjawab' }), h('p', { class: 'choice-help', text: 'Pilih santai agar semua orang bisa berpikir pelan-pelan.' }), timerChips),
      h('div', { class: 'section choice-section' }, h('div', { class: 'section-title', text: '🧩 Mini-Game Aktif' }), h('p', { class: 'choice-help', text: `${st.enabled.size} dari ${MINIGAMES.length} permainan dipilih. Tekan kartu untuk mengubahnya.` }), gameChips, selectAll),
    );
  }

  function renderStart() {
    clear(startArea);
    if (st.mode === 'local') {
      startArea.append(h('button', {
        class: 'btn primary big block',
        text: '🚀 Mulai Bermain',
        onclick: () => {
          if (st.players.length < 2) { toast('Minimal 2 pemain', 'error'); return; }
          const config = {
            gridN: st.gridN,
            timer: st.timer,
            enabledGames: [...st.enabled],
            players: st.players.map((p, i) => ({ id: i, name: p.name || `Pemain ${i + 1}`, avatar: p.avatar, tier: p.tier })),
          };
          app.state.matchConfig = config;
          const game = new Game(config, Date.now());
          app.state.game = game;
          app.state.online = null;
          app.go('board', { mode: 'local', game });
        },
      }));
    } else if (st.online) {
      if (st.online.isHost) {
        startArea.append(h('button', {
          class: 'btn primary big block',
          text: '🚀 Mulai Pertandingan',
          disabled: (st.online.players?.length || 0) < 2,
          onclick: () => {
            syncConfig();
            st.online.session.send('start');
          },
        }));
        if ((st.online.players?.length || 0) < 2) {
          startArea.append(h('p', { class: 'muted center', text: 'Menunggu pemain lain bergabung…' }));
        }
      } else {
        startArea.append(h('p', { class: 'muted center', text: '⏳ Menunggu Tuan Rumah memulai permainan…' }));
      }
    }
  }

  return () => {
    // On leaving the sandbox, drop any half-open room socket.
    if (st.mode === 'online' && st.online && !st.online.started && app.state.online !== st.online.session) {
      try { st.online.session.close(); } catch { /* ignore */ }
    }
  };
}
