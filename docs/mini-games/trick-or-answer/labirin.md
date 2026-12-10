# 🐰 Labirin Pintar

Guide the hungry rabbit through a maze to the carrot.

| Field | Value |
| --- | --- |
| **Module ID** | `labirin` |
| **Subject** | Logika |
| **Registry color** | `#f8961e` |
| **Ages** | TK – 2 SD |
| **Interaction** | Tap cells + on-screen d-pad |
| **Source** | [`public/js/minigames/labirin.js`](../../../public/js/minigames/labirin.js) |

## Learning goal

Spatial reasoning, directional vocabulary (*atas*, *bawah*, *kiri*, *kanan*), planning, and focus.

## How it plays

A top-down maze grid shows the rabbit 🐰 at the start and a carrot 🥕 at the goal. The player either taps an adjacent cell or uses the **⬆️ ⬇️ ⬅️ ➡️** d-pad to move one step. Hitting a wall gives a gentle nudge; reaching the carrot wins.

## Tier scaling

| Tier | Level | Maze |
| --- | --- | --- |
| TK A / TK B | 0 | **5×5**, lighter wall density (0.24) |
| 1 SD | 1 | **7×7**, denser (0.30) |
| 2 SD | 2 | **7×7**, denser (0.30) |

## Rules & feedback

- Only single-step, adjacent moves are allowed.
- Walls trigger a soft *"Aduh, ada tembok! Cari jalan lain 🙂"* — never a harsh failure.
- **🔄 Ulang dari Awal** resets to the start; after **2 resets** the challenge ends kindly.
- Every generated maze is **guaranteed solvable** (breadth-first search check, up to 300 attempts).

## Implementation notes

- A full-screen interaction (not `choice()`); resolves `true` on reaching the goal.
- Direction labels come from the shared `DIRS` map (`up/down/left/right`).
- Note: the PRD mentions a "queue moves then run" mode for SD; the current implementation uses direct tap/d-pad stepping for all ages for touch simplicity.
