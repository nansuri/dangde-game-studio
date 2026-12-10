Expanding **Dangde Games Studio** with new macro-game wrappers that reuse your **24 TK–2 SD Bahasa Indonesia mini-games** gives you maximum platform value with minimal duplicate engineering. Instead of rebuilding educational content, each new game puts a fresh multiplayer mechanic, theme, and win condition around the same 4 mini-game engines.

Here is the complete **Product Requirements Document (PRD)** for **4 new flagship titles** tailored to your age brackets (`1–3`, `4–6`, `7–13`, and `14+`).

---

# Product Requirements Document (PRD)

**Platform:** Dangde Games Studio (Multi-Game Expansion)

**Scope:** 4 New Macro-Game Titles Powered by the 24-Module Mini-Game Library

**Document Version:** 2.0

**Language:** 100% Bahasa Indonesia (with platform-level bilingual support)

---

## 1. Strategic Architecture: Shared Content Core

All new games plug into the existing **Dangde Mini-Game Engine** via a standardized `ChallengeRequest` contract:

* **Input from Macro-Game:** `{ playerAgeTier, allowedCategories[], targetDifficulty, timeLimitSeconds }`
* **Output to Macro-Game:** `{ isSuccess, scoreEarned, timeTakenMs, modulePlayed }`
* **Benefit:** Hosts can still filter subjects (*Matematika*, *Agama*, *Keluarga*, *Sains*, *Budaya*) in the Sandbox Lobby for any game on the platform.

---

## 2. Game 2: *Petualangan Kereta Nusantara* (Nusantara Express)

* **Target Age:** `4–6 Tahun` (TK) & `7–13 Tahun` (SD)
* **Players:** `2–6 Pemain` (Local Pass-and-Play or Room Code)
* **Core Genre:** Cooperative / Competitive Train-Building & Map Exploration

### 2.1 Concept & Theme

Players board a colorful wooden train traveling across an illustrated map of the Indonesian archipelago (Sumatera → Jawa → Kalimantan → Sulawesi → Bali & Nusa Tenggara → Papua). Instead of rolling dice on a grid, players fuel the train and lay tracks by solving mini-game challenges.

### 2.2 Gameplay Mechanics & Rules

1. **Board Layout:** A scenic route map divided into `12` (Short Trip) or `24` (Grand Tour) island stations.
2. **Turn Loop (Pilih Jalur — Choose Your Track):**
* On their turn, the active player chooses between **2 route cards**:
* **Jalur Aman (Safe Track — Easy):** Triggers a standard mini-game. Passing moves the train forward `1 station` and awards `1 Tiket Emas` (Golden Ticket).
* **Jalur Ekspres (Express Track — Hard / Timed):** Triggers a higher-tier mini-game. Passing moves the train forward `2 stations` and awards `2 Tiket Emas`; failing stalls the train (`0 stations`).




3. **Cooperative vs. Competitive Modes (Configurable in Sandbox):**
* *Mode Wisata Keluarga (Co-op):* All players ride the **same train** and work together to reach Papua before sunset (`15 turns`).
* *Mode Balap Kereta (Versus):* Each player drives their own colored locomotive; first to reach the final station with at least `5 Tiket Emas` wins.


4. **Station Events:** Landing on major cultural landmarks (e.g., *Candi Borobudur*, *Danau Toba*, *Raja Ampat*) automatically triggers *Kenali Nusantara* or *Studio Mewarnai* to unlock a digital **Postcard Souvenir**.

---

## 3. Game 3: *Pasar Raya Ceria* (Cheerful Supermarket Dash)

* **Target Age:** `4–6 Tahun` (TK) & `7–13 Tahun` (SD)
* **Players:** `2–4 Pemain`
* **Core Genre:** Shopping List Collection & Resource Management

### 3.1 Concept & Theme

Players are junior shoppers racing around a lively Indonesian neighborhood market (*Pasar & Toko Kelontong*) with a shopping basket (*Keranjang Belanja*) and a starting wallet of **Rp20.000**.

### 3.2 Gameplay Mechanics & Rules

1. **Setup:** Each player receives a **Daftar Belanja** (Visual Shopping List) of `4 to 6` items across different stalls (e.g., *Apel Merah*, *Buku Gambar*, *Susu Kotak*, *Sabun Mandi*, *Sapu Lidi*).
2. **Board & Movement:** A circular market loop with `16` stalls (*Toko Buah*, *Toko Alat Tulis*, *Warung Sembako*, *Toko Mainan*, *Bank Mini*).
3. **Turn Loop:**
* Player spins a `1–4` spinner to move around the market stalls.
* **At a Stall:** If the stall stocks an item on their shopping list, the player triggers a mini-game (prioritizing *Kasir Cilik*, *Kebun Binatang Pintar*, *Tubuhku Sehat*, or *Pahlawan Sampah*).
* **Pass:** Player pays the Rupiah price, puts the item into their basket, and marks it off their list.
* **Fail:** The shopkeeper says *"Maaf, coba lagi putaran berikutnya!"*—no money lost, item stays uncollected.


* **At Bank Mini (Payday Tile):** Passing or landing on *Bank Mini* triggers any mini-game; passing awards `+Rp5.000` pocket money.


4. **Win Condition:** The first player to collect **all items on their shopping list** and return to the **Kasir Utama** (Main Checkout) wins.

---

## 4. Game 4: *Kebun Ajaib Dangde* (Dangde Magic Garden)

* **Target Age:** `1–3 Tahun` (Toddlers) & `4–6 Tahun` (TK)
* **Players:** `1–4 Pemain` (Zero-Stress / Co-op Focus)
* **Core Genre:** Nurturing, Discovery & Sensory Sandbox

### 4.1 Concept & Theme

Designed specifically for your youngest `1–3` and `4–6` age tiers where competitive board rules and moving backward can cause frustration. Players care for a shared magical garden populated by baby animals, fruit trees, and blooming flowers.

### 4.2 Gameplay Mechanics & Rules

1. **No Dice, No Losing:** The screen shows an interactive garden scene with `6` glowing spots (a sleepy baby elephant, a thirsty sunflower, a treehouse, a pond, a picnic blanket, and a rainbow cloud).
2. **Turn Loop (Tap-to-Nurture):**
* The active player taps any glowing spot in the garden (e.g., the thirsty sunflower).
* This launches a toddler-friendly (`1–3` / `TK`) mini-game (*Studio Mewarnai*, *Tebak Suara & Alat Musik*, *Cuaca & Alam Sekitar*, *Kebun Binatang Pintar*, or *Ekspresi & Perasaanku*) with **no timer and unlimited gentle retries**.
* **Completion Reward:** Completing the mini-game waters the flower, wakes the baby animal, or summons a rainbow—filling up the **Meteran Pelangi** (Rainbow Meter).


3. **Party Celebration:** Once the group fills `6` garden spots, the garden throws a musical dance party where players tap animals and instruments to make music together before starting a new garden.

---

## 5. Game 5: *Benteng Juara* (Champions' Trivia & Territory Arena)

* **Target Age:** `7–13 Tahun` (SD) & `14+ / Dewasa` (Family Party / Classroom Quiz)
* **Players:** `2–6 Pemain` (or `2–3 Teams`)
* **Core Genre:** Hex-Grid Territory Conquest & Fast-Paced Trivia

### 5.1 Concept & Theme

A competitive game-show style board built for older siblings, classrooms, and family game nights. Players claim hexagonal tiles on a vibrant arena map by winning speed and accuracy mini-game duels.

### 5.2 Gameplay Mechanics & Rules

1. **Board Layout:** A `19-tile` or `37-tile` honeycomb hex grid. Each player starts in a corner base with their team color.
2. **Turn Loop (Serang atau Perkuat — Attack or Fortify):**
* On their turn, the active player taps any adjacent neutral or opponent-owned hex tile to challenge it.
* **Neutral Tile:** Launches a timed (`20s`) mini-game from the `2 SD` / `7–13` pool. Passing captures the tile in the player's color.
* **Opponent Tile (Duel Mode):** Both the attacker and defender play the **same rapid mini-game** simultaneously (split-screen on tablet/desktop, or synced on personal phones via Room Code). Whoever finishes accurately first captures or defends the tile!


3. **Power-Up Tiles (Kotak Spesial):**
* **Bom Bintang (Star Bomb):** Captures the target tile plus 1 neighboring tile.
* **Perisai (Shield):** Locks a tile so opponents cannot attack it for 2 rounds.


4. **Win Condition:** After `10 rounds` (or when all hexes are claimed), the player or team controlling the **most hexagonal tiles** takes the podium.

---

## 6. Platform Catalog Overview (All 5 MVP/V2 Titles)

With these 4 additions alongside *Trick or Answer*, **Dangde Games Studio** covers every age bracket and play style using one unified 24-module content library:

| Game Title | Primary Age Brackets | Play Style | Core Mechanic |
| --- | --- | --- | --- |
| **1. Trick or Answer** | `4–6`, `7–13` | Competitive Board | Classic zig-zag Snakes & Ladders with Trick cards |
| **2. Kebun Ajaib Dangde** | `1–3`, `4–6` | Co-op / Stress-Free | Tap garden spots to nurture animals & grow flowers |
| **3. Petualangan Kereta Nusantara** | `4–6`, `7–13` | Co-op or Versus Map | Choose safe vs. express train tracks across Indonesia |
| **4. Pasar Raya Ceria** | `4–6`, `7–13` | Strategy & Shopping | Manage Rp20.000 budget to complete a shopping list |
| **5. Benteng Juara** | `7–13`, `14+` | Fast-Paced Territory Duel | Capture honeycomb tiles & challenge friends in speed duels |