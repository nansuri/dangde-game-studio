// ui.js — tiny DOM helpers + toast/modal utilities used across screens.

/** Create an element: h('div', {class:'x', onclick: fn}, child1, child2). */
export function h(tag, props = null, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === 'class' || key === 'className') el.className = value;
      else if (key === 'html') el.innerHTML = value;
      else if (key === 'text') el.textContent = value;
      else if (key === 'style' && typeof value === 'object') Object.assign(el.style, value);
      else if (key === 'dataset' && typeof value === 'object') Object.assign(el.dataset, value);
      else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
      else if (key in el) el[key] = value;
      else el.setAttribute(key, value);
    }
  }
  appendChildren(el, children);
  return el;
}

function appendChildren(el, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

export function frag(...children) {
  const f = document.createDocumentFragment();
  appendChildren(f, children);
  return f;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function toast(message, kind = '') {
  const root = document.getElementById('toast-root');
  const node = h('div', { class: `toast ${kind}`, text: message });
  root.append(node);
  setTimeout(() => {
    node.style.transition = 'opacity .3s ease';
    node.style.opacity = '0';
    setTimeout(() => node.remove(), 320);
  }, 2200);
}

/**
 * Show a short, centred "moment" (a big emoji + headline) that pops in, then
 * auto-dismisses — tapping it closes early. Returns a Promise that resolves
 * once it has closed. `kind`: 'good' | 'star' | 'warn' | 'info'.
 */
export function showMoment({ emoji = '✨', title = '', detail = '', kind = 'good', duration = 1400 } = {}) {
  return new Promise((resolve) => {
    const overlay = h('div', { class: 'moment-overlay', role: 'status', 'aria-live': 'polite' },
      h('div', { class: `moment-card ${kind}` },
        h('div', { class: 'moment-emoji', 'aria-hidden': 'true', text: emoji }),
        title ? h('div', { class: 'moment-title', text: title }) : null,
        detail ? h('div', { class: 'moment-detail', text: detail }) : null,
        h('div', { class: 'moment-hint', text: 'Ketuk untuk lanjut' }),
      ),
    );
    document.body.append(overlay);
    let done = false;
    let timer = null;
    const close = () => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      overlay.classList.add('closing');
      setTimeout(() => { overlay.remove(); resolve(); }, 180);
    };
    timer = setTimeout(close, duration);
    overlay.addEventListener('click', close);
  });
}

// Monotonic id so a modal's deferred teardown can tell whether it still owns
// `#modal-root`. Without this, a modal opened right after another closes (e.g.
// the two back-to-back questions of a ladder streak) gets wiped by the first
// modal's 200 ms close animation — the pop-up vanishes mid-question and play
// hangs. Only the newest modal may tear the root down.
let modalSeq = 0;

/**
 * Open a modal. `build(api)` returns DOM content; api = { close() }.
 * resolveOnClose is optional — returns a Promise that resolves when closed.
 */
export function openModal(build, { dismissible = false } = {}) {
  const root = document.getElementById('modal-root');
  const id = ++modalSeq;
  let latest = build;
  let closing = false;

  const finishClose = () => {
    if (id !== modalSeq) return; // a newer modal owns the root now
    clear(root);
    root.classList.remove('open');
    document.body.classList.remove('modal-open');
    document.removeEventListener('keydown', onKey);
  };

  const api = {
    close() {
      if (closing) return;
      closing = true;
      if (id !== modalSeq) return; // superseded; leave the newer modal alone
      // Animate the backdrop out, then tear down (calm, not abrupt).
      const backdrop = root.querySelector('.modal-backdrop');
      if (!backdrop) { finishClose(); return; }
      document.removeEventListener('keydown', onKey);
      backdrop.classList.add('closing');
      setTimeout(finishClose, 200);
    },
    replace(nextBuild) {
      latest = nextBuild;
      render();
    },
  };
  function render() {
    clear(root);
    const backdrop = h('div', { class: 'modal-backdrop' }, h('div', { class: 'modal' }, latest(api)));
    if (dismissible) {
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) api.close(); });
    }
    root.append(backdrop);
    root.classList.add('open');
    document.body.classList.add('modal-open');
  }
  function onKey(e) { if (dismissible && e.key === 'Escape') api.close(); }
  document.addEventListener('keydown', onKey);
  render();
  return api;
}

export function avatarPicker(current, onChange) {
  const AVATARS = ['🦁', '🐯', '🐼', '🐸', '🦊', '🐵', '🐰', '🐨', '🐷', '🦄', '🐙', '🐬'];
  const btn = h('button', { class: 'avatar-pick', title: 'Ganti karakter', type: 'button', text: current });
  btn.addEventListener('click', () => {
    let i = AVATARS.indexOf(btn.textContent);
    i = (i + 1) % AVATARS.length;
    btn.textContent = AVATARS[i];
    onChange(AVATARS[i]);
  });
  return btn;
}

export const AVATARS = ['🦁', '🐯', '🐼', '🐸', '🦊', '🐵', '🐰', '🐨', '🐷', '🦄', '🐙', '🐬'];
