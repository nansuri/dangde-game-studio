# 🎨 Studio Mewarnai

Follow colour instructions and complete a line-art picture.

| Field | Value |
| --- | --- |
| **Module ID** | `mewarnai` |
| **Subject** | Seni & Motorik |
| **Registry color** | `#ff70a6` |
| **Ages** | TK – 2 SD |
| **Interaction** | Tap a colour, then tap a region (flood fill) |
| **Source** | [`public/js/minigames/mewarnai.js`](../../../public/js/minigames/mewarnai.js) |

## Learning goal

Colour recognition in Bahasa Indonesia, listening comprehension, and fine motor control — paced so it does not stall a multiplayer turn.

## How it plays

A black-and-white SVG scene is shown (a 🚗 car or 🍎 fruit). A voice prompt lists the colour for each region (e.g. *"Warnai: Merah (badan), Kuning (atap), Biru (jendela)!"*). The player picks a swatch from the palette, then taps the matching region. A counter tracks progress until the picture is complete.

## Tier scaling

| Tier | Level | Regions |
| --- | --- | --- |
| TK A / TK B | 0 | **3 regions** (a subset of the scene) |
| 1 SD | 1 | **all regions** (car = 5, fruit = 4) |
| 2 SD | 2 | **all regions** |

## Content bank

- Palette: Merah, Biru, Kuning, Hijau, Ungu, Hitam.
- Scenes: 🚗 Mobil (body/roof/window/wheels), 🍎 Buah (apple/leaf/banana/table).

## Feedback & audio

- Selecting a swatch speaks the colour name; filling a region plays a small pop animation.
- Completion shows *"Hebat! Gambar selesai dan rapi! 🎉🎨"* and returns to the board (~15–20 seconds of play).
- Wrong colours simply stay until corrected — no penalty.

## Implementation notes

- A custom SVG interaction (not `choice()`); reads `getAttribute('fill')` to verify each region.
- `level === 0` trims the region list for younger players.
