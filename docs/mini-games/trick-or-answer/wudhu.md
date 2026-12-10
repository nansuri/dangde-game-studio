# 💧 Ayo Berwudhu

Put the steps of *wudhu* (ablution) in the correct order.

| Field | Value |
| --- | --- |
| **Module ID** | `wudhu` |
| **Subject** | Agama |
| **Registry color** | `#4cc9f0` |
| **Ages** | TK – 2 SD |
| **Interaction** | Tap-to-order (`orderChallenge()`) |
| **Source** | [`public/js/minigames/wudhu.js`](../../../public/js/minigames/wudhu.js) |

## Learning goal

Learn the correct sequence of wudhu steps and distinguish the *rukun* (mandatory) acts.

## How it plays

Illustrated step cards sit shuffled in a tray. The player taps them into numbered slots from first to last, then presses **✅ Periksa Urutan**. Each card is spoken aloud when tapped.

## Tier scaling

| Tier | Level | Steps |
| --- | --- | --- |
| TK A / TK B | 0 | **4 steps** |
| 1 SD | 1 | **6 steps** |
| 2 SD | 2 | **6 steps** |

## Content bank

1. Niat & Basuh Tangan 🤲 *(rukun)*
2. Berkumur 💧
3. Membasuh Muka 😊
4. Tangan sampai Siku 💪 *(sampai siku)*
5. Mengusap Kepala 👋
6. Membasuh Kaki 🦶

## Feedback & audio

- Wrong order gets a gentle hint: *"Ingat: basuh muka dulu, baru tangan sampai siku, lalu usap kepala, terakhir kaki."*
- Two attempts; on the second failure the correct order is revealed before returning to the board.

## Implementation notes

- Uses shared `orderChallenge()` from `common.js`.
- `maxVisible` is the only tier-dependent value.
