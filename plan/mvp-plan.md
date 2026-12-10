# Product Requirements Document (PRD)

**Product Name:** Dangde Games Studio

**First Flagship Title:** *Trick or Answer* (*Ular Tangga Edukasi*)

**Document Version:** 1.0 (MVP)

**Target Markets & Language:** Indonesia (100% Bahasa Indonesia for *Trick or Answer*; bilingual-ready platform shell)

---

## 1. Executive Summary & Vision

**Dangde Games Studio** is a web-based multiplayer gaming portal designed for children, families, and educators across four distinct age brackets (`1–3`, `4–6`, `7–13`, and `14+ / Adults`). The platform combines a vibrant, accessible game catalog with customizable **Game Sandboxes**, allowing a host (parent, teacher, or party organizer) to configure match parameters and play locally (pass-and-play) or across connected devices.

The inaugural MVP release features **Trick or Answer**, a digital Snakes & Ladders board game delivered entirely in **Bahasa Indonesia**. Designed for 2 to 6 players, the game turns every board tile into an interactive learning or party moment aligned with Indonesian **TK (Kindergarten)** through **2 SD (2nd Grade Elementary)** curricula.

---

## 2. Target Audience & Age Segmentation

To prevent early-childhood frustration and avoid alienating older players, the platform adapts its interface density, audio cues, and interaction mechanics by age tier:

| Age Tier | Target User | UI / UX & Accessibility Requirements |
| --- | --- | --- |
| **1 – 3 Years** | Toddlers & Pre-Readers | • **Zero-text dependency:** 100% voiceover prompts and icon navigation.<br>

<br>• **Forgiving physics:** Extra-large touch targets (minimum `64x64px`), no countdown timers, no penalty states.<br>

<br>• **Parental Gate:** Math-lock or press-and-hold required to exit sandbox or change settings. |
| **4 – 6 Years** | TK (Kindergarten) | • **Audio + Visual Hybrid:** Every instruction, number, and option is spoken aloud in warm Bahasa Indonesia upon render and tap.<br>

<br>• **Short Session Loops:** 10–15 minute default matches (5x5 board).<br>

<br>• **Guided Interactions:** Tap-to-select and magnetic drag-and-drop snapping. |
| **7 – 13 Years** | SD (Elementary) | • **Gamified Progression:** Star points, combo streaks, turn timers (optional), and end-of-match podiums.<br>

<br>• **Text + Audio:** Clear Indonesian typography paired with optional voiceover toggles. |
| **14+ / Adults** | Teens, Parents & Educators | • **Host & Party Controls:** Full access to sandbox rule customization, subject filtering, and party/trivia modes. |

---

## 3. Platform MVP Functional Requirements

### 3.1 Home Lobby & Game Catalog

* **Age Filter Bar:** Persistent top/side selector (`1–3 Tahun`, `4–6 Tahun`, `7–13 Tahun`, `14+ / Dewasa`, `Semua Umur`).
* **Game Cards:** Displays cover artwork, title, age badge, supported player count (`2–6 Pemain`), and estimated match duration.
* **Theme & Visual Identity:** High-contrast, playful pastel and primary color palette with rounded cards, tactile button press states, and celebratory confetti/sound effects.

### 3.2 Host Sandbox & Match Configuration

Selecting any game launches its **Sandbox Lobby** before gameplay starts:

* **Play Mode:**
* *Main Bersama (Pass-and-Play):* Single device shared in a living room or classroom.
* *Ruang Online (Room Code):* 4-character room code (`ABCD`) for multi-device play.


* **Player Setup (2–6 Players):** Custom player names, animal/character avatar selection, and individual **Difficulty Tier** per player (`TK A`, `TK B`, `1 SD`, `2 SD`) so younger and older siblings can play together fairly.
* **Board Configuration:**
* Grid size presets: `5x5` (25 tiles), `8x8` (64 tiles), `10x10` (100 tiles).
* Subject toggles: Host can enable/disable specific mini-games (e.g., a teacher enabling only math modules).
* Timer toggle: `Off` (default for TK), `30s`, or `60s`.



### 3.3 Core Audio & Accessibility Engine

* **Auto-Narration (TTS / Pre-recorded VO):** Plays the prompt automatically when a mini-game modal opens, with a prominent speaker replay button (`Ulangi Suara`).
* **Positive Reinforcement:** Wrong answers never trigger harsh buzzers; instead, gentle audio encourages another try or explains the correct answer clearly before returning to the board.

---

## 4. Flagship Game Specification: *Trick or Answer*

### 4.1 Board Architecture & Coordinate System

* **Grid Dimensions:** Configurable `N × N` grid (`5x5`, `8x8`, `10x10`).
* **Coordinate Labeling:**
* **Horizontal Axis (Columns):** Numbers starting from `1` on the far left (`1, 2, 3... N`).
* **Vertical Axis (Rows):** Alphabets starting from `A` at the bottom (`A, B, C...`).


* **Start & Finish:**
* **Start Tile:** `A1` (bottom-left corner). All player pawns begin here.
* **Finish Tile:** Top-left on even-row grids (e.g., `H1` on `8x8`, `J1` on `10x10`) or top-right on odd-row grids (e.g., `E5` on `5x5`).


* **Movement Path (Boustrophedon Zig-Zag):**
* Row `A` moves left-to-right (`A1 → A2 → ... → AN`).
* Row `B` moves right-to-left (`BN → ... → B2 → B1`).
* Alternates upward row by row until the final tile.



### 4.2 Turn Sequence & Tile Types

On each turn, the active player taps **Kocok Dadu** (Roll Dice, `1–6`), their pawn hops tile-by-tile with step sound effects, and the landing tile triggers one of four events:

| Tile Type | Board Share | Mechanics & Outcome |
| --- | --- | --- |
| **Kotak Tantangan (Answer Tile)** | ~60% | Launches one of the 9 active educational mini-games.<br>

<br>• **Benar (Correct):** Player stays on the tile and earns `+1 Bintang` (Star).<br>

<br>• **Salah (Incorrect):** Shows the right answer with voice explanation; pawn moves back `1 tile` (cannot drop below `A1`). |
| **Tangga Pintar (Ladder Tile)** | ~15% | Connects a lower coordinate (e.g., `B3`) to a higher coordinate (e.g., `E4`).<br>

<br>• Player must solve a **2-question streak** or slightly harder challenge to climb the ladder.<br>

<br>• Failing keeps the pawn at the base without sliding back. |
| **Kotak Kejutan (Trick Tile)** | ~15% | Draws a playful party/action card in Bahasa Indonesia (no academic test):<br>

<br>• *Maju 2 langkah sambil menirukan suara hewan!* (Move forward 2 tiles while making an animal sound)<br>

<br>• *Tukar posisi dengan pemain tepat di belakangmu!* (Swap positions with the player directly behind you)<br>

<br>• *Mundur 2 langkah!* (Move back 2 tiles)<br>

<br>• *Lempar dadu sekali lagi!* (Roll the dice again) |
| **Kotak Istirahat (Safe Tile)** | ~10% | Safe resting spot (including `A1`). No challenge triggered; player collects a sticker animation and passes the turn. |

### 4.3 Win Condition

* A player wins by reaching or passing the final tile (exact roll not required for TK–2 SD pacing, configurable in Sandbox).
* End-of-game screen displays **1st, 2nd, and 3rd Place** podiums plus bonus badges (e.g., *Bintang Matematika*, *Anak Paling Santun*).

---

## 5. Mini-Game Specifications (TK – 2 SD Curriculum)

All 9 mini-games render inside a centered modal overlay (`85%` viewport width) over the dimmed board so players never lose spatial context of their pawn.

### 5.1 Kebun Binatang Pintar (Smart Zoo)

* **Learning Goal:** Counting objects, quantity comparison (`lebih banyak`, `lebih sedikit`, `sama dengan`), and basic addition/subtraction.
* **Gameplay Mechanics & Rules:**
1. Screen displays 1 or 2 zoo enclosures populated with animated Indonesian fauna (e.g., *gajah*, *orangutan*, *komodo*, *burung cendrawasih*).
2. Tapping an animal highlights it and speaks the count aloud (`"Satu... dua... tiga..."`) to support early learners.
3. **Question Variants by Tier:**
* *TK:* Count the animals in the enclosure and tap the matching numeral (`1–10`).
* *1 SD:* Compare two enclosures (`"Kandang mana yang lebih banyak?"` or choose `<`, `>`, `=`).
* *2 SD:* Solve visual word problems (`"Ada 7 monyet, 3 pergi memanjat pohon. Berapa sisa monyet?"`).


4. **Win/Loss Rule:** Correct tap within allowed attempts (2 tries for TK, 1 try for SD) passes the tile.



### 5.2 Kasir Cilik (Little Cashier)

* **Learning Goal:** Recognizing Indonesian Rupiah (`Rp1.000`, `Rp2.000`, `Rp5.000`, `Rp10.000`, `Rp500` coin), summing item prices, and calculating simple change.
* **Gameplay Mechanics & Rules:**
1. Player acts as a shopkeeper at a warung/toy stall. A cute customer presents 1–2 items with price tags (e.g., *Buku Tulis: Rp3.000*, *Pensil: Rp2.000*).
2. **Question Variants by Tier:**
* *TK:* Match the requested banknote color/number (`"Pilih uang Rp5.000!"`).
* *1 SD:* Drag banknotes onto the cash tray to pay the exact total price (`Rp3.000 + Rp2.000 = Rp5.000`).
* *2 SD:* Customer pays with a larger bill (e.g., `Rp10.000` for a `Rp7.000` purchase); player drags the exact change (`Rp3.000`) into the customer's hand.


3. **Win/Loss Rule:** Submitting exact Rupiah total clears the challenge.



### 5.3 Petualangan Doa (Prayer Adventure)

* **Learning Goal:** Memorizing daily Islamic prayers (*doa harian*) and matching them to the right daily context.
* **Gameplay Mechanics & Rules:**
1. **Mode A — Tebak Situasi (Context Match):** Shows an illustrated scene (e.g., child sitting at the dining table, entering the bathroom, waking up, leaving the house). Voiceover asks: *"Doa apa yang kita baca sebelum makan?"* Player selects from 3 audio-previewable prayer cards.
2. **Mode B — Lengkapi Doa (Phrase Completion):** Plays the beginning of a prayer (e.g., *"Bismika Allahumma ahya..."*) and asks the player to tap the completing phrase card (*"...wa bismika amuut"*) with Arabic script, Latin transliteration, and Indonesian meaning shown together.
3. **Win/Loss Rule:** Selecting the matching prayer triggers a full recitation reward and passes the tile.



### 5.4 Ayo Berwudhu (Let's Do Wudhu)

* **Learning Goal:** Learning the proper sequence of Wudhu steps and distinguishing *rukun* (mandatory) from *sunnah* actions.
* **Gameplay Mechanics & Rules:**
1. Screen displays numbered empty slots (`1` to `4` for TK; `1` to `6` for SD) at the top, and shuffled illustrated step cards at the bottom (e.g., *Niat & Basuh Telapak Tangan*, *Berkumur*, *Membasuh Muka*, *Membasuh Kedua Tangan sampai Siku*, *Mengusap Kepala*, *Membasuh Kaki*).
2. Player drags each card into its chronological slot.
3. Tapping any card plays a voice label describing the step.
4. **Win/Loss Rule:** Once all slots are filled, tapping **Periksa Urutan** validates the order. Incorrect cards gently bounce back to the tray with a hint (e.g., *"Setelah membasuh muka, kita membasuh tangan sampai siku"*).



### 5.5 Belajar Sholat (Learn to Pray)

* **Learning Goal:** Identifying prayer movements (*gerakan sholat*), their names, and their sequence in a *rakaat*.
* **Gameplay Mechanics & Rules:**
1. **Mode A — Tebak Gerakan (Identify the Posture):** Displays an animated character performing a posture (*Takbiratul Ihram*, *Rukuk*, *I'tidal*, *Sujud*, *Duduk di Antara Dua Sujud*, *Salam*). Player taps the matching name/audio card.
2. **Mode B — Urutkan Rakaat (Sequence the Rakaat):** Player arranges 3–5 consecutive postures in order (e.g., `Takbiratul Ihram → Rukuk → I'tidal → Sujud`).
3. **Win/Loss Rule:** Correct identification or sequence plays a complete animated mini-clip of the movement and passes the tile.



### 5.6 Aku Anak Baik (Good Character & Manners)

* **Learning Goal:** Social-emotional learning (SEL), politeness (*sopan santun*), empathy, sharing, apologizing, and gratitude.
* **Gameplay Mechanics & Rules:**
1. Presents a short illustrated comic panel with voiceover narration depicting an everyday situation:
* *Example 1:* Accidentally bumping into a friend and dropping their books.
* *Example 2:* Receiving a gift or help from an elder.
* *Example 3:* Walking past seated elders/teachers.


2. Player chooses from 3 illustrated action/dialogue responses (e.g., *"Maaf ya, aku tidak sengaja. Ayo kubantu rapikan!"* vs. running away vs. laughing).
3. **Win/Loss Rule:** Choosing the empathetic/polite response awards a *Hati Emas* (Golden Heart) animation and passes the tile.



### 5.7 Labirin Pintar (Smart Maze)

* **Learning Goal:** Spatial reasoning, directional commands (`atas`, `bawah`, `kiri`, `kanan`), problem-solving, and focus.
* **Gameplay Mechanics & Rules:**
1. Displays a top-down grid maze (`5x5` for TK, `7x7` for SD) with a character at the start (e.g., a hungry rabbit) and a goal at the end (e.g., a carrot), plus blocked walls/puddles.
2. **Interaction:**
* *TK Mode:* Direct swipe or tap on adjacent tiles to walk step-by-step to the goal.
* *SD Mode (Coding Logic Intro):* Tap directional arrow buttons (`↑`, `↓`, `←`, `→`) to queue a path of moves, then press **Jalan!** to watch the character execute the route.


3. **Win/Loss Rule:** Reaching the goal tile without hitting dead-end traps (max 2 resets allowed) passes the challenge.



### 5.8 Susun Kata (Word Builder)

* **Learning Goal:** Indonesian phonics, syllable recognition (*suku kata*), and spelling basic vocabulary.
* **Gameplay Mechanics & Rules:**
1. Displays a clear illustration of an everyday object/animal (e.g., *BOLA*, *KUCING*, *SEPEDA*) and speaks the word aloud.
2. Empty letter/syllable boxes appear below the image alongside scrambled tiles.
3. **Tier Scaling:**
* *TK:* 3–4 letter words with 1 missing letter (`B - O - [ _ ] - A`) or syllable blocks (`BO` + `LA`).
* *1–2 SD:* Full 4–7 letter words scrambled (`K - U - C - I - N - G`) with 1–2 distractor letters.


4. **Win/Loss Rule:** Dropping the letters into the correct slots sounds out each syllable (`"KU - CING"`) and passes the tile.



### 5.9 Studio Mewarnai (Coloring Studio)

* **Learning Goal:** Color recognition in Bahasa Indonesia, listening comprehension, and fine motor coordination—paced specifically so it does not stall multiplayer turns.
* **Gameplay Mechanics & Rules:**
1. Displays a clean black-and-white line-art illustration divided into `3 to 5` distinct tappable regions (e.g., a car with body, wheels, and windows; or a fruit basket with an apple, banana, and leaf).
2. **Prompt-Driven Coloring (Speed-Paced for Board Play):** Voiceover and top banner give specific color instructions: *"Warnai mobil menjadi **Merah**, rodanya **Hitam**, dan jendelanya **Biru**!"*
3. Player taps a color swatch on the palette and taps the matching region for instant flood-fill coloring.
4. **Win/Loss Rule:** Correctly coloring all 3–5 prompted regions unlocks a sticker stamp of the finished artwork and immediately returns the player to the board (completable in ~15–20 seconds).



---

## 6. Non-Functional Requirements & Guardrails

* **Performance:** Initial platform load under `2.5 seconds` on 4G mobile connections; audio assets preloaded per active mini-game modal to prevent voiceover lag.
* **Child Safety & Privacy (COPPA / Indonesian PDP Law Compliant):**
* No third-party behavioral ad trackers or external outbound links accessible without a parental gate.
* Guest/local play requires zero personal data or account creation.


* **Responsive Layout:** Seamless scaling across desktop browsers, classroom smartboards (16:9 landscape), and tablets (iPad / Android tablets).

---

## 7. Success Metrics (MVP Launch)

* **Match Completion Rate:** Greater than `75%` of started *Trick or Answer* matches reach the finish tile.
* **Mini-Game Turn Pacing:** Average mini-game completion time stays between `12 and 25 seconds` so waiting players remain engaged.
* **Replayability:** At least `40%` of sandbox sessions initiate a second match or switch board configurations within the same visit.