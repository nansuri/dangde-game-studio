// app.js — application shell, router, and shared state.
import { h, clear, toast, openModal } from './ui.js';
import * as audio from './audio.js';
import { OnlineSession } from './net.js';
import { renderHome } from './screens/home.js';
import { renderSandbox } from './screens/sandbox.js';
import { renderBoard } from './screens/board.js';
import { renderEnd } from './screens/end.js';
import { renderParents } from './screens/parents.js';
import { renderKereta } from './screens/macro/kereta.js';
import { renderPasar } from './screens/macro/pasar.js';
import { renderKebunAjaib } from './screens/macro/kebunAjaib.js';
import { renderBenteng } from './screens/macro/benteng.js';
import { renderKiko } from './screens/macro/kiko.js';
import { renderPulauBintang } from './screens/macro/pulauBintang.js';
import { renderDetektif } from './screens/macro/detektif.js';
import { renderPasangRasa } from './screens/macro/pasangRasa.js';

// Screen registry. Catalog cards route here via their `screen` field.
const SCREENS = {
  home: renderHome,
  sandbox: renderSandbox,
  board: renderBoard,
  end: renderEnd,
  parents: renderParents,
  kereta: renderKereta,
  pasar: renderPasar,
  'kebun-ajaib': renderKebunAjaib,
  benteng: renderBenteng,
  kiko: renderKiko,
  'pulau-bintang': renderPulauBintang,
  detektif: renderDetektif,
  'pasang-rasa': renderPasangRasa,
};

export const app = {
  state: {
    ageFilter: 'all',
    matchConfig: null,
    game: null,
    online: null,
    lastResult: null,
  },
  root: null,
  host: null,
  _cleanup: null,

  go(name, params = {}) {
    if (typeof this._cleanup === 'function') {
      try { this._cleanup(); } catch (e) { console.error(e); }
    }
    this._cleanup = null;
    audio.stopSpeaking();
    audio.stopCelebrationMusic();

    // Safety: close any open modal and unlock page scroll on navigation.
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) { clear(modalRoot); modalRoot.classList.remove('open'); }
    document.body.classList.remove('modal-open');

    // Safety: dismiss any lingering centre pop-ups (dice roll / moment / celebration).
    document.querySelectorAll('.dice-overlay, .moment-overlay, .celebrate-overlay').forEach((el) => el.remove());

    // Start each screen at the top so the transition reads cleanly.
    const scroller = document.scrollingElement || document.documentElement;
    if (scroller) scroller.scrollTop = 0;

    clear(this.root);
    this.host = h('div', { class: 'screen' });
    renderTopbar(this.root, name, this);
    this.root.append(this.host);

    const screen = SCREENS[name];
    if (!screen) { this.go('home'); return; }
    this._cleanup = screen(this.host, params, this) || null;
  },

  setAgeFilter(id) {
    this.state.ageFilter = id;
  },
};

function renderTopbar(root, screenName, appRef) {
  const st = appRef.state;
  const brand = h('div', { class: 'brand', onclick: () => appRef.go('home') },
    h('div', { class: 'logo', text: '🎲' }),
    h('div', null,
      h('div', { text: 'Dangde Games Studio' }),
      h('div', { class: 'muted', style: { fontSize: '.7rem', fontWeight: '600' }, text: 'Game anak & keluarga Indonesia' }),
    ),
  );

  const audioBtn = h('button', {
    class: 'btn icon',
    title: 'Suara',
    'aria-label': 'Suara (narasi dan efek)',
    text: audio.isAudioEnabled() ? '🔊' : '🔇',
    onclick: () => {
      const next = !audio.isAudioEnabled();
      audio.setAudioEnabled(next);
      audioBtn.textContent = next ? '🔊' : '🔇';
      if (next) audio.speak('Suara dinyalakan');
    },
  });

  const musicBtn = h('button', {
    class: `btn icon${audio.isMusicEnabled() ? '' : ' off'}`,
    title: audio.isMusicEnabled() ? 'Musik latar: nyala' : 'Musik latar: mati',
    'aria-label': 'Musik latar',
    'aria-pressed': String(audio.isMusicEnabled()),
    text: '🎵',
    onclick: () => {
      const next = audio.setMusicEnabled(!audio.isMusicEnabled());
      musicBtn.classList.toggle('off', !next);
      musicBtn.setAttribute('aria-pressed', String(next));
      musicBtn.title = next ? 'Musik latar: nyala' : 'Musik latar: mati';
    },
  });

  const menuBtn = h('button', {
    class: 'btn icon menu-button', title: 'Buka menu', 'aria-label': 'Buka menu', text: '☰',
    onclick: () => openMainMenu(appRef),
  });
  const actions = h('div', { class: 'topbar-actions' }, audioBtn, musicBtn, menuBtn);
  if (screenName !== 'home') {
    actions.prepend(h('button', {
      class: 'btn ghost',
      text: '← Beranda',
      onclick: () => appRef.go('home'),
    }));
  }

  root.append(h('div', { class: 'topbar' }, brand, actions));
}

function openMainMenu(appRef) {
  openModal((modal) => h('nav', { class: 'main-menu', 'aria-label': 'Menu utama' },
    h('div', { class: 'menu-head' },
      h('div', null, h('span', { class: 'eyebrow', text: '🎲 MENU DANGDE' }), h('h2', { text: 'Mau ke mana, teman?' })),
      h('button', { class: 'btn icon ghost', text: '✕', title: 'Tutup menu', onclick: () => modal.close() }),
    ),
    menuLink('🏠', 'Beranda', 'Lihat permainan pilihan', () => appRef.go('home'), modal),
    menuLink('🚀', 'Mulai permainan', 'Atur pemain dan papan', () => appRef.go('sandbox', { gameId: 'trick-or-answer' }), modal),
    menuLink('👪', 'Panduan orang tua', 'Semua mini-game & sub-mini-game beserta manfaatnya', () => appRef.go('parents'), modal),
    menuLink('🔊', 'Dengarkan sapaan', 'Nyalakan narasi singkat', () => audio.narrate('greetMenu', 'Halo teman Dangde! Pilih mulai permainan untuk memulai petualanganmu.'), modal, false),
    menuLink('🎵', audio.isMusicEnabled() ? 'Matikan musik latar' : 'Nyalakan musik latar', 'Lagu ceria saat bermain', () => {
      const next = audio.setMusicEnabled(!audio.isMusicEnabled());
      if (next) audio.sfx.select();
    }, modal),
    h('div', { class: 'menu-note', text: '🌟 Bermain bersama, belajar bersama.' }),
  ), { dismissible: true });
}

function menuLink(emoji, title, sub, action, modal, close = true) {
  return h('button', {
    class: 'menu-link',
    onclick: () => { if (close) modal.close(); action(); },
  }, h('span', { class: 'menu-link-emoji', text: emoji }), h('span', null,
    h('strong', { text: title }), h('small', { text: sub }),
  ), h('span', { class: 'menu-arrow', text: '›' }));
}

// Unlock audio on the first interaction (mobile autoplay policy). Keep trying a
// few gestures: on iPad the very first tap can be consumed before the looping
// music is allowed to start, and a one-shot listener would leave it silent.
let unlockAttempts = 0;
function tryUnlockAudio() {
  audio.unlockAudio();
  const done = audio.isMusicPlaying() || !audio.isMusicEnabled() || ++unlockAttempts >= 6;
  if (done) {
    document.removeEventListener('pointerdown', tryUnlockAudio);
    document.removeEventListener('touchstart', tryUnlockAudio);
  }
}
document.addEventListener('pointerdown', tryUnlockAudio);
document.addEventListener('touchstart', tryUnlockAudio, { passive: true });

window.addEventListener('DOMContentLoaded', () => {
  app.root = document.getElementById('app');
  app.go('home');
});

// Expose for debugging.
window.__dangde = app;
window.__toast = toast;

// Clean up socket when the tab closes.
window.addEventListener('beforeunload', () => {
  try { app.state.online?.close(); } catch { /* ignore */ }
});
