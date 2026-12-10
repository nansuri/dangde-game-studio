# `.agents/` — Agent handover & skills

This folder is the handover kit for anyone (human or AI agent) continuing work on **Dangde Games Studio**.

```
.agents/
├── README.md            ← you are here: how to use this folder
├── HANDOVER.md          ← full architecture, file map, extension & verification guide
└── skills/
    ├── create-minigame/       ← skill: add a new learning mini-game
    │   ├── SKILL.md
    │   └── references/
    │       ├── template.md     (fill-in spec → copied to docs/)
    │       └── example.md      (a fully worked example)
    └── create-catalog-game/   ← skill: add a game card to the home catalog
        ├── SKILL.md
        └── references/
            ├── template.md
            └── example.md
```

`AGENTS.md` in the repository root holds the short, always-on rules. This folder holds the deeper context and the reusable skills.

> `.agents/skills/` is a discovery source OpenCode reads automatically. Each skill's ID is its directory name (OpenCode V2 skills).

---

## The skill workflow (template → fill → implement)

The skills are designed for a two-step, low-effort flow:

1. **Ask for it.** Invoke the skill, e.g. type `@create-minigame` and describe your idea in one line
   *(or just say: "create a new mini-game about shapes and colors")*.
2. **The skill scaffolds a template.** It writes a simple, pre-commented fill-in file into `docs/`,
   e.g. `docs/minigame-warna-bentuk.md`, and tells you exactly what to fill.
3. **You fill the template.** Only plain Bahasa Indonesia descriptions — no code required.
4. **Invoke the skill again** (e.g. "implement `docs/minigame-warna-bentuk.md`").
5. **The agent implements it** by following the codebase conventions in `.agents/HANDOVER.md`,
   registers it, and runs the verification steps.

That's it. No build step, no config — the template is the contract.

---

## Skills

| Skill | ID (invoke with) | Purpose |
| --- | --- | --- |
| Create Mini-Game | `@create-minigame` | Adds a new interactive learning game that runs on **Kotak Tantangan** (answer tiles): counting, matching, sequencing, etc. |
| Create Catalog Game | `@create-catalog-game` | Adds a new card to the **home catalog** (may be a real game screen or a "coming soon" placeholder). |

### First-time setup for `scripts/smoke.mjs` (optional but recommended)

The verification step uses the DOM smoke test. It needs `jsdom` locally (not a project dependency):

```bash
npm install --no-save jsdom
node scripts/smoke.mjs
```

---

## For the next agent

Start by reading, in order:

1. `AGENTS.md` (root) — the non-negotiables.
2. `.agents/HANDOVER.md` — architecture, file map, how to extend, how to verify.
3. `docs/mvp-plan.md` — the original product requirements (PRD).
4. `docs/mini-games/trick-or-answer/README.md` — the 15 mini-games at a glance.

Keep this folder updated when you change architecture or conventions.
