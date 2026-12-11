// data/art.js — hand-drawn inline-SVG illustrations used instead of emoji.
//
// Emoji render differently per device and are often ambiguous for young
// players (e.g. 🙇 for "rukuk", 🎋 for an angklung). These pictograms are
// clear, offline and child-safe, scale crisply at any size, and need no
// build step or image files.
//
// Usage:  h('span', { class: 'art-figure', html: art('angklung') })
//         h('span', { class: 'art-figure', html: clockSVG(7, 0) })

const wrap = (inner) =>
  `<svg viewBox="0 0 100 100" class="art-svg" aria-hidden="true" focusable="false">${inner}</svg>`;

// ---- shared palette / helpers -------------------------------------------
const SKIN = '#f5c9a2';
const SKIN_LINE = '#e0a877';
const ROBE = '#7c6cf0';
const ROBE_DARK = '#6455d6';
const PANTS = '#4a4270';
const PECI = '#333a63';
const FLOOR = 'rgba(60,50,120,.13)';

const floor = (cx = 50) => `<ellipse cx="${cx}" cy="90" rx="26" ry="4" fill="${FLOOR}"/>`;
const limb = (x1, y1, x2, y2, w, c) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

/** A friendly head wearing a peci (cap). `side` keeps one eye for profiles. */
function head(cx, cy, r = 11, side = false) {
  const cap = `<path d="M ${(cx - r - 0.6).toFixed(1)} ${(cy - 1.6).toFixed(1)} `
    + `a ${(r + 0.6).toFixed(1)} ${(r + 0.6).toFixed(1)} 0 0 1 ${(2 * (r + 0.6)).toFixed(1)} 0 z" fill="${PECI}"/>`;
  const eyes = side
    ? `<circle cx="${(cx + r * 0.34).toFixed(1)}" cy="${(cy + 1).toFixed(1)}" r="1.4" fill="#3a3f6b"/>`
    : `<circle cx="${(cx - r * 0.34).toFixed(1)}" cy="${(cy + 1).toFixed(1)}" r="1.4" fill="#3a3f6b"/>`
      + `<circle cx="${(cx + r * 0.34).toFixed(1)}" cy="${(cy + 1).toFixed(1)}" r="1.4" fill="#3a3f6b"/>`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="1.4"/>${cap}${eyes}`;
}

// ---- analog clock --------------------------------------------------------
function clockTicks(cx, cy) {
  let s = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    const r1 = big ? 30 : 33;
    const r2 = 37;
    const x1 = cx + r1 * Math.sin(a);
    const y1 = cy - r1 * Math.cos(a);
    const x2 = cx + r2 * Math.sin(a);
    const y2 = cy - r2 * Math.cos(a);
    s += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" `
      + `stroke="#c9c2f0" stroke-width="${big ? 3 : 1.6}" stroke-linecap="round"/>`;
  }
  return s;
}

/** Analog clock face for a given hour (0-23) and minute. */
export function clockSVG(hour, minute) {
  const cx = 50;
  const cy = 50;
  const hand = (val, len, w, color) => {
    const a = (val / 60) * Math.PI * 2;
    const x = cx + len * Math.sin(a);
    const y = cy - len * Math.cos(a);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(2)}" y2="${y.toFixed(2)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  const hourAngle = ((hour % 12) + minute / 60) * 5;
  const numbers = [[50, 20, '12'], [80, 52, '3'], [50, 84, '6'], [20, 52, '9']]
    .map(([x, y, n]) => `<text x="${x}" y="${y}" text-anchor="middle" dy="0.35em" font-size="13" font-weight="800" fill="#333a63">${n}</text>`)
    .join('');
  return wrap(
    `<circle cx="${cx}" cy="${cy}" r="42" fill="#ffffff" stroke="#7c6cf0" stroke-width="4"/>`
    + clockTicks(cx, cy)
    + numbers
    + hand(hourAngle, 22, 6.5, '#333a63')
    + hand(minute, 32, 4.5, '#e0574f')
    + `<circle cx="${cx}" cy="${cy}" r="4" fill="#333a63"/>`,
  );
}

// ---- the art registry ----------------------------------------------------
export const ART = {
  // ===== Gerakan sholat =====
  'posture-takbir': wrap(
    floor()
    + limb(46, 58, 44, 86, 9, PANTS) + limb(54, 58, 56, 86, 9, PANTS)
    + limb(50, 36, 50, 58, 20, ROBE)
    + limb(50, 40, 34, 22, 7, ROBE_DARK) + limb(50, 40, 66, 22, 7, ROBE_DARK)
    + `<circle cx="33" cy="21" r="3.6" fill="${SKIN}"/><circle cx="67" cy="21" r="3.6" fill="${SKIN}"/>`
    + head(50, 22),
  ),
  'posture-rukuk': wrap(
    floor(48)
    + limb(40, 58, 36, 86, 9, PANTS) + limb(50, 58, 50, 86, 9, PANTS)
    + limb(44, 56, 74, 46, 20, ROBE)
    + limb(68, 50, 52, 64, 7, ROBE_DARK) + limb(72, 52, 56, 66, 7, ROBE_DARK)
    + `<circle cx="52" cy="64" r="3.4" fill="${SKIN}"/><circle cx="56" cy="66" r="3.4" fill="${SKIN}"/>`
    + head(84, 42, 10, true),
  ),
  'posture-itidal': wrap(
    floor()
    + limb(46, 58, 44, 86, 9, PANTS) + limb(54, 58, 56, 86, 9, PANTS)
    + limb(50, 36, 50, 58, 20, ROBE)
    + limb(50, 40, 38, 64, 7, ROBE_DARK) + limb(50, 40, 62, 64, 7, ROBE_DARK)
    + `<circle cx="38" cy="65" r="3.4" fill="${SKIN}"/><circle cx="62" cy="65" r="3.4" fill="${SKIN}"/>`
    + head(50, 22),
  ),
  'posture-sujud': wrap(
    floor(50)
    + limb(40, 86, 26, 86, 9, PANTS)
    + limb(40, 84, 48, 68, 9, PANTS)
    + limb(48, 66, 72, 76, 18, ROBE)
    + limb(70, 76, 78, 86, 7, ROBE_DARK)
    + `<circle cx="78" cy="86" r="3.4" fill="${SKIN}"/>`
    + head(80, 78, 10, true),
  ),
  'posture-duduk': wrap(
    floor(52)
    + limb(44, 86, 66, 86, 9, PANTS)
    + limb(46, 86, 64, 78, 9, PANTS)
    + limb(48, 44, 50, 74, 18, ROBE)
    + limb(52, 50, 64, 74, 7, ROBE_DARK)
    + `<circle cx="64" cy="74" r="3.4" fill="${SKIN}"/>`
    + head(48, 32),
  ),
  'posture-salam': wrap(
    floor(52)
    + limb(44, 86, 66, 86, 9, PANTS)
    + limb(46, 86, 64, 78, 9, PANTS)
    + limb(48, 44, 50, 74, 18, ROBE)
    + limb(52, 50, 64, 74, 7, ROBE_DARK)
    + `<circle cx="64" cy="74" r="3.4" fill="${SKIN}"/>`
    + head(48, 32, 11, true)
    + `<path d="M 58 31 l 6 3 -6 3 z" fill="${SKIN}" stroke="${SKIN_LINE}" stroke-width="1"/>`
    + `<path d="M 36 14 a 16 11 0 0 1 24 2" fill="none" stroke="#06d6a0" stroke-width="2.4" stroke-linecap="round"/>`
    + `<path d="M 60 12 l 4 3 -4 3" fill="none" stroke="#06d6a0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  ),

  // ===== Alat musik =====
  angklung: wrap(
    `<rect x="26" y="10" width="6" height="76" rx="3" fill="#b8863b"/>`
    + `<rect x="68" y="10" width="6" height="76" rx="3" fill="#b8863b"/>`
    + `<rect x="26" y="10" width="48" height="7" rx="3.5" fill="#c8963f"/>`
    + `<rect x="36" y="22" width="9" height="56" rx="4.5" fill="#eccb85" stroke="#c99a4a" stroke-width="1.2"/>`
    + `<rect x="46" y="26" width="9" height="46" rx="4.5" fill="#eccb85" stroke="#c99a4a" stroke-width="1.2"/>`
    + `<rect x="56" y="22" width="9" height="36" rx="4.5" fill="#eccb85" stroke="#c99a4a" stroke-width="1.2"/>`
    + `<g stroke="#c99a4a" stroke-width="1.2"><line x1="36" y1="44" x2="45" y2="44"/><line x1="46" y1="46" x2="55" y2="46"/>`
    + `<line x1="36" y1="64" x2="45" y2="64"/><line x1="56" y1="44" x2="65" y2="44"/></g>`,
  ),
  gitar: wrap(
    `<rect x="45" y="14" width="9" height="42" rx="4" fill="#8a5a2b"/>`
    + `<rect x="42" y="6" width="15" height="12" rx="4" fill="#6b451f"/>`
    + `<circle cx="47" cy="11" r="1.3" fill="#eccb85"/><circle cx="53" cy="11" r="1.3" fill="#eccb85"/>`
    + `<circle cx="47" cy="15" r="1.3" fill="#eccb85"/><circle cx="53" cy="15" r="1.3" fill="#eccb85"/>`
    + `<g stroke="#c9a06a" stroke-width="1.2"><line x1="45" y1="26" x2="54" y2="26"/><line x1="45" y1="34" x2="54" y2="34"/><line x1="45" y1="42" x2="54" y2="42"/></g>`
    + `<ellipse cx="50" cy="50" rx="15" ry="13" fill="#d98b4a" stroke="#b56f34" stroke-width="2"/>`
    + `<ellipse cx="50" cy="68" rx="21" ry="18" fill="#d98b4a" stroke="#b56f34" stroke-width="2"/>`
    + `<circle cx="50" cy="62" r="8" fill="#4a2f17"/>`
    + `<rect x="42" y="80" width="16" height="4" rx="2" fill="#6b451f"/>`
    + `<g stroke="#f2e6cf" stroke-width="1.1"><line x1="48" y1="18" x2="48" y2="82"/><line x1="50" y1="18" x2="50" y2="82"/><line x1="52" y1="18" x2="52" y2="82"/></g>`,
  ),
  drum: wrap(
    `<path d="M28 42 L28 72 Q28 84 50 84 Q72 84 72 72 L72 42 Z" fill="#e0574f"/>`
    + `<rect x="26" y="36" width="48" height="9" rx="4.5" fill="#c4453e"/>`
    + `<ellipse cx="50" cy="40" rx="22" ry="8" fill="#f6e3c8" stroke="#c4453e" stroke-width="1.5"/>`
    + `<rect x="30" y="52" width="4" height="10" rx="2" fill="#b23b35"/><rect x="66" y="52" width="4" height="10" rx="2" fill="#b23b35"/>`
    + `<line x1="34" y1="20" x2="52" y2="38" stroke="#c9a06a" stroke-width="5" stroke-linecap="round"/>`
    + `<line x1="66" y1="20" x2="48" y2="38" stroke="#c9a06a" stroke-width="5" stroke-linecap="round"/>`
    + `<circle cx="34" cy="20" r="4" fill="#eccb85"/><circle cx="66" cy="20" r="4" fill="#eccb85"/>`,
  ),

  // ===== Kenali Nusantara =====
  'rumah-gadang': wrap(
    `<rect x="28" y="70" width="5" height="16" rx="2" fill="#a9764a"/>`
    + `<rect x="47" y="70" width="5" height="16" rx="2" fill="#a9764a"/>`
    + `<rect x="66" y="70" width="5" height="16" rx="2" fill="#a9764a"/>`
    + `<rect x="24" y="48" width="52" height="24" rx="3" fill="#e0b07a" stroke="#c08f57" stroke-width="1.5"/>`
    + `<rect x="30" y="56" width="12" height="16" rx="2" fill="#8a5a2b"/>`
    + `<rect x="58" y="56" width="12" height="16" rx="2" fill="#8a5a2b"/>`
    + `<path d="M6 28 C20 42 36 36 50 36 C64 36 80 42 94 28 C84 50 68 54 50 52 C32 54 16 50 6 28 Z" fill="#b8452f"/>`
    + `<path d="M14 36 C26 42 38 40 50 40 C62 40 74 42 86 36" fill="none" stroke="#8f3524" stroke-width="1.4"/>`,
  ),
  wayang: wrap(
    `<rect x="16" y="14" width="68" height="62" rx="8" fill="#fbf3d9" stroke="#c9a94a" stroke-width="3"/>`
    + `<g fill="#3a2418">`
    // head in profile facing right (long pointed nose)
    + `<path d="M47 33 q-3 -7 4 -9 q5 -1 7 3 q1 2 6 3 l-4 3 q-3 -1 -5 1 q-2 4 -5 3 q-3 -1 -3 -4 z"/>`
    // topknot
    + `<path d="M51 24 q2 -6 -1 -9 q5 2 4 9 z"/>`
    // neck
    + `<path d="M49 37 h4 v6 h-4 z"/>`
    // torso
    + `<path d="M45 43 q7 -3 12 0 q-1 11 -2 17 q-8 3 -11 0 q0 -9 1 -17 z"/>`
    // front arm reaching out
    + `<path d="M56 45 q11 2 15 10 l-3 2 q-5 -6 -13 -8 z"/>`
    // flared sarong
    + `<path d="M44 61 q8 4 15 0 q3 8 5 15 q-13 5 -26 0 q2 -7 6 -15 z"/>`
    + `</g>`
    + `<rect x="48" y="76" width="5" height="12" rx="2" fill="#8a5a2b"/>`,
  ),
  rendang: wrap(
    `<ellipse cx="50" cy="72" rx="34" ry="12" fill="#e6eaf3"/>`
    + `<ellipse cx="50" cy="70" rx="29" ry="10" fill="#f7f9fd"/>`
    + `<path d="M26 68 q6 -20 24 -20 q18 0 24 20 q-24 8 -48 0 z" fill="#8a4a22"/>`
    + `<ellipse cx="40" cy="58" rx="8" ry="6" fill="#a35a2a"/>`
    + `<ellipse cx="58" cy="56" rx="9" ry="7" fill="#9a5124"/>`
    + `<ellipse cx="50" cy="64" rx="8" ry="5" fill="#b06a35"/>`
    + `<path d="M62 52 q10 -10 18 -4 q-6 10 -18 4 z" fill="#3f9e52"/>`
    + `<path d="M30 56 q6 -3 10 1 q-5 5 -10 -1 z" fill="#e0574f"/>`,
  ),
  'flag-id': wrap(
    `<rect x="44" y="12" width="4" height="76" rx="2" fill="#8a5a2b"/>`
    + `<rect x="48" y="16" width="42" height="14" fill="#e0574f"/>`
    + `<rect x="48" y="30" width="42" height="14" fill="#ffffff" stroke="#e6e2f2" stroke-width="1"/>`,
  ),

  // ===== Tebak suara =====
  kucing: wrap(
    `<path d="M32 36 L28 14 L48 28 Z" fill="#f0a24b" stroke="#d98a34" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M68 36 L72 14 L52 28 Z" fill="#f0a24b" stroke="#d98a34" stroke-width="2" stroke-linejoin="round"/>`
    + `<circle cx="50" cy="52" r="24" fill="#f0a24b" stroke="#d98a34" stroke-width="2"/>`
    + `<circle cx="42" cy="50" r="3" fill="#3a3f6b"/><circle cx="58" cy="50" r="3" fill="#3a3f6b"/>`
    + `<path d="M50 58 l-3 3 h6 z" fill="#e0574f"/>`
    + `<path d="M50 61 q-5 5 -9 1 M50 61 q5 5 9 1" fill="none" stroke="#3a3f6b" stroke-width="1.6" stroke-linecap="round"/>`
    + `<g stroke="#d98a34" stroke-width="1.6" stroke-linecap="round"><line x1="26" y1="54" x2="14" y2="52"/><line x1="26" y1="60" x2="14" y2="62"/>`
    + `<line x1="74" y1="54" x2="86" y2="52"/><line x1="74" y1="60" x2="86" y2="62"/></g>`,
  ),
  'kereta-api': wrap(
    `<rect x="24" y="24" width="10" height="14" rx="3" fill="#2f7fd6"/>`
    + `<rect x="18" y="36" width="60" height="30" rx="8" fill="#4cc9f0" stroke="#2ba6cf" stroke-width="2"/>`
    + `<rect x="50" y="28" width="24" height="38" rx="6" fill="#2f7fd6"/>`
    + `<rect x="56" y="36" width="12" height="12" rx="3" fill="#eaf7ff"/>`
    + `<rect x="26" y="44" width="18" height="14" rx="3" fill="#eaf7ff"/>`
    + `<circle cx="32" cy="70" r="8" fill="#3a3f6b"/><circle cx="60" cy="70" r="8" fill="#3a3f6b"/>`
    + `<circle cx="32" cy="70" r="3" fill="#c9c2f0"/><circle cx="60" cy="70" r="3" fill="#c9c2f0"/>`,
  ),
  katak: wrap(
    `<ellipse cx="50" cy="66" rx="26" ry="18" fill="#59c26a" stroke="#3f9e52" stroke-width="2"/>`
    + `<circle cx="36" cy="40" r="10" fill="#59c26a" stroke="#3f9e52" stroke-width="2"/>`
    + `<circle cx="64" cy="40" r="10" fill="#59c26a" stroke="#3f9e52" stroke-width="2"/>`
    + `<circle cx="36" cy="40" r="4.5" fill="#ffffff"/><circle cx="64" cy="40" r="4.5" fill="#ffffff"/>`
    + `<circle cx="36" cy="41" r="2.2" fill="#2f3357"/><circle cx="64" cy="41" r="2.2" fill="#2f3357"/>`
    + `<path d="M34 68 q16 12 32 0" fill="none" stroke="#3f9e52" stroke-width="2.4" stroke-linecap="round"/>`,
  ),
  hujan: wrap(
    `<g fill="#dcecfb"><circle cx="34" cy="46" r="14"/><circle cx="52" cy="38" r="17"/><circle cx="68" cy="48" r="13"/><rect x="24" y="44" width="56" height="18" rx="9"/></g>`
    + `<g stroke="#4cc9f0" stroke-width="3" stroke-linecap="round"><line x1="36" y1="70" x2="32" y2="84"/><line x1="50" y1="70" x2="46" y2="86"/><line x1="64" y1="70" x2="60" y2="84"/></g>`,
  ),
};

/** Look up an illustration by id (empty string when unknown). */
export function art(id) {
  return ART[id] || '';
}
