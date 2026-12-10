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
 * Open a modal. `build(api)` returns DOM content; api = { close() }.
 * resolveOnClose is optional — returns a Promise that resolves when closed.
 */
export function openModal(build, { dismissible = false } = {}) {
  const root = document.getElementById('modal-root');
  let latest = build;
  const api = {
    close() {
      clear(root);
      root.classList.remove('open');
      document.body.classList.remove('modal-open');
      document.removeEventListener('keydown', onKey);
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
