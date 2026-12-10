# ♻️ Pahlawan Sampah

Sort everyday waste into the right bin, one big tap at a time.

| Field | Value |
| --- | --- |
| **Module ID** | `pahlawanSampah` |
| **Subject** | Sains & Lingkungan |
| **Registry color** | `#52b788` |
| **Ages** | TK – 2 SD |
| **Interaction** | Tap an item, then tap a bin |
| **Source** | [`public/js/minigames/pahlawanSampah.js`](../../../public/js/minigames/pahlawanSampah.js) |

## Learning goal

Learn waste categories — **Organik** (green), **Daur Ulang** (yellow), **Berbahaya/B3** (red) — and build a clean-environment habit.

## How it plays

One waste item is shown at a time with a *"Barang X dari N"* counter. The player taps the bin it belongs in. Correct sorts advance to the next item; the run ends with *"Bumi jadi bersih! Kamu pahlawan sampah! ♻️"*.

## Tier scaling

| Tier | Level | Bins | Items | Wrong answers allowed |
| --- | --- | --- | --- | --- |
| TK A / TK B | 0 | Organik, Daur Ulang | 2 | 2 |
| 1 SD | 1 | + Berbahaya (B3) | 3 | 1 |
| 2 SD | 2 | + Berbahaya (B3) | 3 | 1 |

Ladder mode shows up to 4 items.

## Content bank

Kulit pisang 🍌 & Daun kering 🍂 (organik) · Botol plastik 🧴 & Kertas bekas 📄 (daur ulang) · Baterai bekas 🔋 (B3).

## Feedback & audio

- Correct: sparkle sound + *"Tepat! Lanjutkan ya!"*
- Wrong: gentle correction that names the right bin (e.g. *"Hampir! Baterai bekas masuk Berbahaya."*).
- Completion resolves as a win.

## Implementation notes

- A custom tap interaction (not `choice()`); items are shuffled and filtered to the active bins.
- Big bin buttons double as touch targets for young players.
