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

  // ===== Dashboard & app icons =====
  'ikon-kedip': wrap(
    `<path d="M50 8 C54 34 66 46 92 50 C66 54 54 66 50 92 C46 66 34 54 8 50 C34 46 46 34 50 8 Z" fill="#ffce4d" stroke="#f0b400" stroke-width="2" stroke-linejoin="round"/>`,
  ),
  'ikon-bintang': wrap(
    `<path d="M50 8 L59 37 L90 37 L65 55 L75 84 L50 66 L25 84 L35 55 L10 37 L41 37 Z" fill="#ffce4d" stroke="#f0b400" stroke-width="2" stroke-linejoin="round"/>`,
  ),
  'ikon-awan': wrap(
    `<g fill="#dcecfb"><circle cx="36" cy="58" r="15"/><circle cx="54" cy="48" r="20"/><circle cx="72" cy="58" r="15"/><rect x="26" y="56" width="60" height="18" rx="9"/></g>`,
  ),
  'ikon-balon': wrap(
    `<ellipse cx="50" cy="38" rx="22" ry="27" fill="#ef476f"/>`
    + `<path d="M44 63 h12 l-6 8 z" fill="#c73a5c"/>`
    + `<path d="M50 71 q6 8 0 15 q-6 7 0 12" fill="none" stroke="#9aa2bf" stroke-width="2"/>`
    + `<ellipse cx="42" cy="28" rx="5" ry="8" fill="#ffffff" opacity=".55"/>`,
  ),
  'ikon-roket': wrap(
    `<path d="M50 8 C64 24 68 44 62 62 H38 C32 44 36 24 50 8 Z" fill="#eceafd" stroke="#7c6cf0" stroke-width="2.5"/>`
    + `<circle cx="50" cy="34" r="8" fill="#4cc9f0" stroke="#2ba6cf" stroke-width="2"/>`
    + `<path d="M38 54 L24 76 L38 70 Z" fill="#ef476f"/>`
    + `<path d="M62 54 L76 76 L62 70 Z" fill="#ef476f"/>`
    + `<path d="M44 66 q6 18 6 26 q0 -8 6 -26 z" fill="#ffb703"/>`,
  ),
  'ikon-speaker': wrap(
    `<path d="M22 39 h13 l17 -15 v52 l-17 -15 H22 z" fill="#7c6cf0"/>`
    + `<path d="M62 38 q12 12 0 24" fill="none" stroke="#7c6cf0" stroke-width="5" stroke-linecap="round"/>`
    + `<path d="M72 27 q23 23 0 46" fill="none" stroke="#a88cff" stroke-width="5" stroke-linecap="round"/>`,
  ),
  'ikon-puzzle': wrap(
    `<path d="M26 26 H44 A9 9 0 0 1 62 26 H74 V44 A9 9 0 0 1 74 62 V74 H62 A9 9 0 0 1 44 74 H26 V62 A9 9 0 0 1 26 44 Z" fill="#7c6cf0" stroke="#6455d6" stroke-width="2" stroke-linejoin="round"/>`,
  ),
  'ikon-gamepad': wrap(
    `<path d="M28 40 h44 a16 16 0 0 1 15 22 l-4 10 a8 8 0 0 1 -14 2 l-4 -8 h-30 l-4 8 a8 8 0 0 1 -14 -2 l-4 -10 a16 16 0 0 1 15 -22 z" fill="#7c6cf0" stroke="#6455d6" stroke-width="2" stroke-linejoin="round"/>`
    + `<rect x="30" y="49" width="14" height="5" rx="2.5" fill="#fff"/><rect x="34.5" y="44.5" width="5" height="14" rx="2.5" fill="#fff"/>`
    + `<circle cx="65" cy="48" r="4" fill="#ffd166"/><circle cx="73" cy="56" r="4" fill="#06d6a0"/>`,
  ),
  'ikon-kompas': wrap(
    `<circle cx="50" cy="50" r="37" fill="#eef6ff" stroke="#7c6cf0" stroke-width="4"/>`
    + `<path d="M50 20 L58 50 L50 50 Z" fill="#ef476f"/><path d="M50 20 L42 50 L50 50 Z" fill="#ff9fb3"/>`
    + `<path d="M50 80 L42 50 L50 50 Z" fill="#b9c4d6"/><path d="M50 80 L58 50 L50 50 Z" fill="#d7deea"/>`
    + `<circle cx="50" cy="50" r="5" fill="#333a63"/>`,
  ),
  'ikon-proyek': wrap(
    `<ellipse cx="50" cy="82" rx="30" ry="7" fill="#e08a2b"/>`
    + `<path d="M50 22 L63 80 H37 Z" fill="#ff8c42"/>`
    + `<path d="M43 44 h14 l-2 12 h-10 z" fill="#fff"/>`
    + `<rect x="30" y="78" width="40" height="9" rx="3" fill="#e08a2b"/>`,
  ),
  'ikon-lampu': wrap(
    `<path d="M50 12 a25 25 0 0 1 15 45 q-4 3 -4 9 h-22 q0 -6 -4 -9 a25 25 0 0 1 15 -45 z" fill="#ffd166" stroke="#f0b400" stroke-width="2.5"/>`
    + `<rect x="39" y="66" width="22" height="8" rx="3" fill="#b9c4d6"/>`
    + `<rect x="42" y="76" width="16" height="6" rx="3" fill="#98a4bb"/>`
    + `<path d="M50 30 v18 M42 37 q8 6 16 0" fill="none" stroke="#f0b400" stroke-width="2" stroke-linecap="round"/>`,
  ),
  'ikon-api': wrap(
    `<path d="M50 12 C66 34 78 44 70 62 C65 74 56 82 50 90 C44 82 35 74 30 62 C22 44 34 34 50 12 Z" fill="#ff7b54"/>`
    + `<path d="M50 44 C58 56 60 64 55 72 C52 77 50 80 50 84 C46 78 40 70 43 60 C45 53 48 49 50 44 Z" fill="#ffd166"/>`,
  ),
  'ikon-anak': wrap(
    `<circle cx="50" cy="32" r="16" fill="#7c6cf0"/><path d="M22 84 a28 28 0 0 1 56 0 z" fill="#7c6cf0"/>`,
  ),
  'ikon-grup': wrap(
    `<circle cx="36" cy="38" r="13" fill="#7c6cf0"/><path d="M14 82 a22 22 0 0 1 44 0 z" fill="#7c6cf0"/>`
    + `<circle cx="66" cy="40" r="11" fill="#a88cff"/><path d="M48 82 a18 18 0 0 1 36 0 z" fill="#a88cff"/>`,
  ),
  'ikon-stopwatch': wrap(
    `<circle cx="50" cy="56" r="30" fill="#eef6ff" stroke="#333a63" stroke-width="4"/>`
    + `<rect x="44" y="16" width="12" height="8" rx="3" fill="#333a63"/>`
    + `<line x1="50" y1="56" x2="50" y2="38" stroke="#ef476f" stroke-width="4" stroke-linecap="round"/>`
    + `<line x1="70" y1="30" x2="78" y2="23" stroke="#333a63" stroke-width="4" stroke-linecap="round"/>`
    + `<circle cx="50" cy="56" r="4" fill="#333a63"/>`,
  ),
  'ikon-botol': wrap(
    `<rect x="44" y="12" width="12" height="9" rx="4" fill="#ff9fc2"/>`
    + `<rect x="40" y="19" width="20" height="14" rx="5" fill="#ffd166"/>`
    + `<rect x="35" y="33" width="30" height="53" rx="11" fill="#eaf7ff" stroke="#4cc9f0" stroke-width="3"/>`
    + `<line x1="39" y1="52" x2="61" y2="52" stroke="#4cc9f0" stroke-width="3"/>`
    + `<line x1="39" y1="64" x2="61" y2="64" stroke="#4cc9f0" stroke-width="3"/>`,
  ),
  'ikon-tas': wrap(
    `<rect x="30" y="30" width="40" height="52" rx="12" fill="#7b8cff" stroke="#5a6be0" stroke-width="2.5"/>`
    + `<path d="M40 23 q10 -11 20 0" fill="none" stroke="#5a6be0" stroke-width="3.5" stroke-linecap="round"/>`
    + `<rect x="42" y="36" width="16" height="9" rx="4" fill="#c3cdff"/>`
    + `<rect x="34" y="48" width="32" height="28" rx="8" fill="#dbe2ff"/>`
    + `<line x1="50" y1="48" x2="50" y2="76" stroke="#b7c3ff" stroke-width="2.5"/>`,
  ),
  'ikon-pesta': wrap(
    `<path d="M18 84 L42 38 L62 60 Z" fill="#7c6cf0" stroke="#6455d6" stroke-width="2" stroke-linejoin="round"/>`
    + `<circle cx="54" cy="30" r="4.5" fill="#ef476f"/><circle cx="68" cy="44" r="4.5" fill="#ffd166"/>`
    + `<circle cx="76" cy="26" r="4.5" fill="#06d6a0"/><circle cx="62" cy="16" r="4.5" fill="#4cc9f0"/>`,
  ),

  // ===== Dashboard game covers =====
  'ular-tangga': wrap(
    `<rect x="18" y="14" width="7" height="76" rx="3.5" fill="#c8963f"/>`
    + `<rect x="38" y="14" width="7" height="76" rx="3.5" fill="#c8963f"/>`
    + `<rect x="18" y="24" width="27" height="6" rx="3" fill="#eccb85"/>`
    + `<rect x="18" y="40" width="27" height="6" rx="3" fill="#eccb85"/>`
    + `<rect x="18" y="56" width="27" height="6" rx="3" fill="#eccb85"/>`
    + `<rect x="18" y="72" width="27" height="6" rx="3" fill="#eccb85"/>`
    + `<path d="M80 84 C60 76 84 62 66 52 C50 43 78 36 64 24" fill="none" stroke="#3f9e52" stroke-width="10" stroke-linecap="round"/>`
    + `<circle cx="64" cy="22" r="9" fill="#59c26a" stroke="#3f9e52" stroke-width="1.5"/>`
    + `<circle cx="61" cy="20" r="1.8" fill="#2f3357"/><circle cx="68" cy="20" r="1.8" fill="#2f3357"/>`
    + `<path d="M63 31 l-3 6 M66 31 l3 6" stroke="#e0574f" stroke-width="2" stroke-linecap="round"/>`,
  ),
  keranjang: wrap(
    `<path d="M16 24 h10 l7 36" fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M30 38 h48 l-6 30 h-36 z" fill="#06d6a0" stroke="#05a97e" stroke-width="2.5" stroke-linejoin="round"/>`
    + `<g stroke="#05a97e" stroke-width="2"><line x1="36" y1="44" x2="40" y2="63"/><line x1="48" y1="44" x2="48" y2="65"/><line x1="60" y1="44" x2="56" y2="63"/></g>`
    + `<circle cx="38" cy="76" r="6" fill="#333a63"/><circle cx="66" cy="76" r="6" fill="#333a63"/>`
    + `<circle cx="55" cy="28" r="9" fill="#ef476f"/><path d="M55 19 q4 -6 9 -2" fill="none" stroke="#3f9e52" stroke-width="2.5" stroke-linecap="round"/>`,
  ),
  'bunga-matahari': wrap(
    Array.from({ length: 10 }, (_, i) =>
      `<ellipse cx="50" cy="22" rx="8" ry="16" fill="#ffce4d" stroke="#f0b400" stroke-width="1.5" transform="rotate(${i * 36} 50 50)"/>`).join('')
    + `<rect x="47" y="64" width="6" height="28" rx="3" fill="#3f9e52"/>`
    + `<path d="M50 78 q-18 -2 -22 -14 q18 -2 22 14 z" fill="#59c26a"/>`
    + `<circle cx="50" cy="50" r="17" fill="#8a5a2b"/>`
    + `<g fill="#6b451f"><circle cx="44" cy="46" r="2.2"/><circle cx="56" cy="46" r="2.2"/><circle cx="50" cy="52" r="2.2"/><circle cx="44" cy="56" r="2.2"/><circle cx="56" cy="56" r="2.2"/></g>`,
  ),
  istana: wrap(
    `<path d="M12 42 L28 24 L44 42 Z" fill="#ef476f"/>`
    + `<path d="M56 42 L72 24 L88 42 Z" fill="#ef476f"/>`
    + `<path d="M30 34 L50 14 L70 34 Z" fill="#ef476f"/>`
    + `<rect x="16" y="42" width="24" height="44" rx="2" fill="#9b8bff" stroke="#7c6cf0" stroke-width="2"/>`
    + `<rect x="60" y="42" width="24" height="44" rx="2" fill="#9b8bff" stroke="#7c6cf0" stroke-width="2"/>`
    + `<rect x="34" y="34" width="32" height="52" rx="2" fill="#a88cff" stroke="#7c6cf0" stroke-width="2"/>`
    + `<path d="M42 86 v-15 a8 8 0 0 1 16 0 v15 z" fill="#5b4db5"/>`
    + `<rect x="22" y="52" width="7" height="10" rx="2" fill="#eaf7ff"/><rect x="66" y="52" width="7" height="10" rx="2" fill="#eaf7ff"/>`
    + `<rect x="46" y="42" width="8" height="8" rx="2" fill="#eaf7ff"/>`
    + `<rect x="48.5" y="1" width="3" height="15" rx="1.5" fill="#8a5a2b"/>`
    + `<path d="M51 2 h14 l-4 5 4 5 h-14 z" fill="#ffd166"/>`,
  ),
  cakar: wrap(
    `<path d="M50 54 c14 0 24 10 24 19 c0 6 -5 8 -10 6 c-5 -2 -9 -3 -14 -3 c-5 0 -9 1 -14 3 c-5 2 -10 0 -10 -6 c0 -9 10 -19 24 -19 z" fill="#ff70a6"/>`
    + `<ellipse cx="30" cy="34" rx="7" ry="9" fill="#ff70a6"/>`
    + `<ellipse cx="44" cy="24" rx="7" ry="9" fill="#ff70a6"/>`
    + `<ellipse cx="58" cy="24" rx="7" ry="9" fill="#ff70a6"/>`
    + `<ellipse cx="72" cy="34" rx="7" ry="9" fill="#ff70a6"/>`,
  ),
  pulau: wrap(
    `<ellipse cx="50" cy="82" rx="44" ry="13" fill="#7fd6f0"/>`
    + `<ellipse cx="50" cy="79" rx="34" ry="10" fill="#ffd166"/>`
    + `<path d="M52 76 q-6 -30 2 -48" fill="none" stroke="#a9764a" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M54 28 q-22 -8 -30 6 q18 8 30 -2 z" fill="#3f9e52"/>`
    + `<path d="M54 28 q22 -8 30 6 q-18 8 -30 -2 z" fill="#59c26a"/>`
    + `<path d="M54 28 q-10 -20 -26 -22 q12 12 14 22 z" fill="#59c26a"/>`
    + `<path d="M54 28 q10 -20 26 -22 q-12 12 -14 22 z" fill="#3f9e52"/>`
    + `<circle cx="48" cy="34" r="3.5" fill="#8a5a2b"/><circle cx="60" cy="34" r="3.5" fill="#8a5a2b"/>`,
  ),
  detektif: wrap(
    `<line x1="62" y1="62" x2="86" y2="86" stroke="#6b451f" stroke-width="11" stroke-linecap="round"/>`
    + `<circle cx="44" cy="44" r="30" fill="#dcecfb" fill-opacity="0.9" stroke="#7c6cf0" stroke-width="7"/>`
    + `<path d="M30 44 a14 14 0 0 1 14 -14" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`
    + `<circle cx="44" cy="44" r="3.4" fill="#7c6cf0"/>`,
  ),
  'balok-huruf': wrap(
    `<g transform="rotate(-8 34 62)"><rect x="16" y="44" width="36" height="36" rx="6" fill="#ef476f"/><text x="34" y="62" text-anchor="middle" dy="0.35em" font-size="24" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">A</text></g>`
    + `<g transform="rotate(7 66 58)"><rect x="48" y="40" width="36" height="36" rx="6" fill="#4cc9f0"/><text x="66" y="58" text-anchor="middle" dy="0.35em" font-size="24" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">B</text></g>`
    + `<g transform="rotate(-5 50 30)"><rect x="32" y="12" width="36" height="36" rx="6" fill="#06d6a0"/><text x="50" y="30" text-anchor="middle" dy="0.35em" font-size="24" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">C</text></g>`,
  ),
  palet: wrap(
    `<path d="M50 16 C78 16 92 32 92 50 C92 68 78 82 58 82 C51 82 47 78 47 72 C47 68 50 65 54 64 C60 62 59 57 54 55 C47 52 42 58 35 58 C25 58 20 50 22 38 C25 23 35 16 50 16 Z" fill="#f6e3c8" stroke="#d8b98a" stroke-width="2.5"/>`
    + `<circle cx="40" cy="36" r="7" fill="#ef476f"/><circle cx="60" cy="32" r="7" fill="#ffd166"/>`
    + `<circle cx="72" cy="48" r="7" fill="#4cc9f0"/><circle cx="60" cy="60" r="7" fill="#06d6a0"/>`
    + `<ellipse cx="34" cy="52" rx="5" ry="4" fill="#e7cfa8"/>`,
  ),
  singa: wrap(
    `<circle cx="50" cy="50" r="42" fill="#ffffff" fill-opacity=".35"/>`
    + Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `<circle cx="${(50 + 32 * Math.cos(a)).toFixed(1)}" cy="${(50 + 32 * Math.sin(a)).toFixed(1)}" r="11" fill="#d97b1f"/>`;
    }).join('')
    + `<circle cx="50" cy="50" r="28" fill="#f0a24b" stroke="#d98a34" stroke-width="2"/>`
    + `<circle cx="40" cy="46" r="3.4" fill="#3a3f6b"/><circle cx="60" cy="46" r="3.4" fill="#3a3f6b"/>`
    + `<path d="M50 51 l-4 4 h8 z" fill="#5b3a1a"/>`
    + `<path d="M50 55 q0 7 -6 7 q-3 0 -4 -2 M50 55 q0 7 6 7 q3 0 4 -2" fill="none" stroke="#5b3a1a" stroke-width="2" stroke-linecap="round"/>`
    + `<g stroke="#7a5222" stroke-width="1.5" stroke-linecap="round"><line x1="26" y1="50" x2="36" y2="52"/><line x1="26" y1="58" x2="36" y2="56"/><line x1="74" y1="50" x2="64" y2="52"/><line x1="74" y1="58" x2="64" y2="56"/></g>`,
  ),
  unicorn: wrap(
    `<circle cx="50" cy="52" r="34" fill="#ffffff" fill-opacity=".5"/>`
    + `<path d="M50 6 L58 30 L42 30 Z" fill="#ffd166" stroke="#f0b400" stroke-width="1.5" stroke-linejoin="round"/>`
    + `<path d="M36 32 q-16 4 -14 22 q-10 6 -2 16 q10 -4 14 -12 z" fill="#ffb3d1"/>`
    + `<path d="M38 30 q-8 -10 4 -12 q8 4 6 14 z" fill="#fdf1f7" stroke="#eec2da" stroke-width="2"/>`
    + `<path d="M62 30 q8 -10 -4 -12 q-8 4 -6 14 z" fill="#fdf1f7" stroke="#eec2da" stroke-width="2"/>`
    + `<circle cx="52" cy="52" r="26" fill="#fdf1f7" stroke="#eec2da" stroke-width="2.5"/>`
    + `<circle cx="43" cy="51" r="3.6" fill="#5b466f"/><circle cx="61" cy="51" r="3.6" fill="#5b466f"/>`
    + `<circle cx="44.3" cy="49.7" r="1.3" fill="#fff"/><circle cx="62.3" cy="49.7" r="1.3" fill="#fff"/>`
    + `<ellipse cx="52" cy="64" rx="6.5" ry="4.5" fill="#ffc0dc"/>`
    + `<circle cx="34" cy="60" r="4" fill="#ffb3c7" opacity=".7"/><circle cx="70" cy="60" r="4" fill="#ffb3c7" opacity=".7"/>`,
  ),
  'pasang-rasa': wrap(
    `<ellipse cx="50" cy="60" rx="37" ry="27" fill="#ffffff" stroke="#e6e2f2" stroke-width="3"/>`
    + `<ellipse cx="50" cy="58" rx="28" ry="20" fill="#f7f3ff"/>`
    // lemon slice (kecut)
    + `<circle cx="38" cy="56" r="12" fill="#ffe08a" stroke="#f0b400" stroke-width="1.6"/>`
    + `<circle cx="38" cy="56" r="8.5" fill="#fff3c4"/>`
    + Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return `<line x1="38" y1="56" x2="${(38 + 8 * Math.cos(a)).toFixed(1)}" y2="${(56 + 8 * Math.sin(a)).toFixed(1)}" stroke="#f5cf6b" stroke-width="1.1"/>`;
    }).join('')
    // cabai (pedas)
    + `<path d="M58 50 q14 -3 19 11 q-10 3 -19 -4 z" fill="#e0574f"/>`
    + `<path d="M58 50 q-4 -6 1 -9 q5 3 5 7 z" fill="#3f9e52"/>`
    // tetes madu (manis)
    + `<path d="M50 16 q8 11 8 15 a8 8 0 0 1 -16 0 q0 -4 8 -15 z" fill="#f0a24b" stroke="#e08a2e" stroke-width="1.2"/>`,
  ),

  // ===== End-of-game celebration =====
  piala: wrap(
    `<path d="M30 16 h40 v14 a20 20 0 0 1 -40 0 z" fill="#ffd166" stroke="#e0a92e" stroke-width="2"/>`
    + `<path d="M30 20 h-8 a10 12 0 0 0 10 14" fill="none" stroke="#e0a92e" stroke-width="3.5"/>`
    + `<path d="M70 20 h8 a10 12 0 0 1 -10 14" fill="none" stroke="#e0a92e" stroke-width="3.5"/>`
    + `<rect x="45" y="46" width="10" height="14" rx="2" fill="#e0a92e"/>`
    + `<rect x="34" y="58" width="32" height="8" rx="3" fill="#ffd166" stroke="#e0a92e" stroke-width="2"/>`
    + `<rect x="28" y="66" width="44" height="10" rx="4" fill="#e0a92e"/>`
    + `<path d="M50 22 l3.2 6.4 -3.2 6.4 -3.2 -6.4 z" fill="#fff6d6"/>`
    + `<circle cx="41" cy="27" r="2.3" fill="#fff6d6"/><circle cx="59" cy="27" r="2.3" fill="#fff6d6"/>`,
  ),
};

/** Look up an illustration by id (empty string when unknown). */
export function art(id) {
  return ART[id] || '';
}
