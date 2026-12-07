# DnR Project — Workspace Rules & Architecture Guide (v11)

Place this file in `.agents/rules/dnr-rules.md` inside your `ninezx335/dnr` repository so Antigravity agents always follow DnR's exact architecture, game rules, and multiplayer invariants.

---

## 1. Project Identity & Architecture
- **Project**: **DnR** (`ninezx335/dnr`), a Thai-language Anime-Fantasy D&D-style web RPG for 1–5 players (Local hotseat + Online PeerJS WebRTC Room Codes), built as a senior project combining Thai AI storytelling with a deterministic Game Engine.
- **Tech Stack**: Pure Vanilla HTML/CSS/JS with **zero build steps** so it deploys directly on GitHub Pages (`index.html` + `dnr_data.js`; if modularizing later, keep ES modules / plain `<script>` tags with zero bundler required).
- **AI Adapter (`ai()`)**: Swappable adapter currently using Gemini API with automatic fallback (`gemini-flash-lite-latest` → `gemini-2.5-flash-lite` → `gemini-2.5-flash` → `gemini-2.0-flash`) and full offline fallback. Planned future extension: local AI model comparison.
- **Golden Rule**: **Engine always decides math, stats, dice, combat, loot, and outcomes.** AI is strictly for Thai narrative, flavor text, NPC dialogue, Act/Boss story generation, and Boss mechanic naming.

---

## 2. UI & UX Principles
- **100dvh No-Scroll Layout**: Clean, uncluttered full-viewport screens. Avoid explanatory manual walls of text.
- **Prologue**: Pure black-screen Undertale/VN typewriter prologue (`playPrologue`) with **no placeholder SVG artwork**.
- **Language**: All user-facing UI, logs, and narrative are in **Thai** (Anime-Fantasy naming style).
- **Audio**: 14 Web Audio API BGM tracks (Main, Village, 6 Act-1 Biomes, 4 Act-2 Biomes, Battle, Boss) + 15 Web Audio SFX. Keep `.right` combat action panel padded above `.bgmbar` (`padding-bottom: 46px`), and keep `.orderbar` `overflow-x: hidden`.

---

## 3. Core Game Mechanics (Do Not Break)
- **Campaign Structure (16 Chapters)**:
  - **Act 1 (`1-1` to `1-8`)**: 10 starter classes (7 random/round), 6 fixed races, 6 Act-1 biomes (`forest`, `cave`, `river`, `mine`, `swamp`, `ruins`), Boss `1-8` + Act 1 Fate Choice (`purify` / `destroy` / `claim`).
  - **Act 2 (`2-1` to `2-8`)**: Carries over Act 1 consequences (`ACT2_CONSEQ`), launches **Tier-2 Class Promotion** at `2-1` (`CLASSES_T2`: 20 branches, 2 per starter class, replaces `abs[1]`, upgrades growth to `+3/level`), 4 new biomes (`volcano`, `glacier`, `sky`, `abyss`), Tier 3–4 gear/books/materials, Elite Mini-Boss at `2-5` (guaranteed personal Relic), and Act 2 Boss `2-8`.
  - **Future Act 3 (`3-1` to `3-8`)**: Planned Tier-3 promotion at `3-1`.
- **Bot Toggle (`useBots`)**: Optional checkbox in Local & Online Host setup. When enabled, bots auto-fill to 5 and follow human majority votes.
- **Faithful UNIQUE Skill**:
  - **NEVER alter, nerf, or strip the player's UNIQUE Skill idea** (only fill details if written too briefly/blank).
  - Balance strictly via: **DC roll (`1–13`)**, **Coin flip**, **steep ST (physical) / MP (magic) cost scaling**, **cooldown (`cd`)**, and **at most 1 after-use effect (`afterFx`: light debuff or 1-turn `exhaust` for OP/instakill skills)**. `selfStatus` is strictly for buffs.
- **Separate MP (Mana) System**:
  - Magic damage, Heal, and Revive skills consume **MP** (scales with **INT**); physical attacks/skills consume **ST**.
  - 3-tier MP recovery: **Potion** (`+10 MP`, highest) > **Charge** (`+5 MP`, medium) > **Non-MP actions** (`+2 MP`, lowest: basic attack, Guard, physical/ST skills).
- **6 Elements, Reactions & Break**:
  - 6 basic elements (`earth`, `water`, `wind`, `fire`, `light`, `dark`), 7 Genshin-style reactions + VFX, accessible via `⚡ ธาตุ` modal (`openElemGuide`).
  - Break sources: Weak-element hit (`-2` to `-3` Toughness), **any** Elemental Reaction (`-2` Toughness even off-weakness), Critical Hit (`-1` Toughness). `weakSense: 12`.
- **Combat Balance & Evasion**:
  - Tactical hard tuning (~20% solo clear rate, <50% 5-player clear rate).
  - **Capped Evasion (`eva`)**: Max `28%` from DEX; high-level enemies and Bosses pierce evasion (`-8%` on Bosses) so players are never untouchable.
  - **6 Unique Boss Mechanics (`BOSS_MECHS`)**: `phase_enrage`, `elem_shift`, `charge_nuke`, `summon_adds`, `curse_drain`, `counter_stance` (AI customizes name/description per run).
- **Death, Church, Shop & Relics**:
  - Inn and Camp **never** revive `0 HP` allies — must use Church (`vChurch`) or Phoenix Feather.
  - Shared Town Shop stock (with random quantities + 4 random crafting materials) + **Sell tab (40% of base cost)**.
  - **Per-Player Personal Relics (`p.relics`, max 3/player)** with independent selection & swap UI.
  - **Save / Load (`dnr_save_v1`)** + **Persistent Bestiary & Endings Codex (`dnr_codex_v1`)** + **MVP Summary**.

---

## 4. Online Multiplayer Invariants (PeerJS WebRTC)
- **Host-Authoritative Execution**: Only Host runs RNG, AI calls, combat turns, shop stock deduction, craft deduction, trade transfers, puzzle checks, and node progression. Guests send intent via `netSend()` and render synced state via `applyHostSnap()`.
- **All-Players Ready Gate (`G.ready`)**: Collective transitions (Leave Village, Travel Vote, Event Confirm, Combat End Turn, Post-Win/Fled Continue, NPC Leave, Final Choice) wait until all human players confirm.
- **Strict Personal Isolation**:
  - Never broadcast Host's personal combat `G.ui` (`panel`, `pop`, `pick`, `log`, `sel`); only sync `uiPicked`.
  - Never pull Host or Guests out of personal sub-menus (`SUB_VIEWS`: Shop, Sheet, Craft, Church, Trade, Relics, Quests, UseItem, Codex) when another player clicks Back or Ready.
  - Lock Shop buyer, Craft recipient, Trade sender, UseItem owner, Sheet edits, Combat selection, and Dice Roll button (`ownerIdx` matched via permanent `p.pid`) strictly to `NET.myIdx`.
  - Keep `G.farmCrew` sorted ascending and tag permanent `p.pid` so voluntary farming never swaps player characters.
  - **Online NPC**: All teammates join `vNpc`; Host selects active speaker (`#nspk`); only the selected speaker sees `#nin`; no Turn-1 free loot; NPC can end conversation via `end: true`.

---

## 5. Verification Workflow
Before pushing any edit to GitHub Pages, run automated Node.js `vm` checks covering:
1. Syntax validity of `dnr_data.js` and `index.html` `<script>`.
2. Multi-client (Host + Guest) PeerJS mock sync for any modified online flow.
3. Combat/balance regressions (e.g., solo & 5-player clear rate sanity check if `TUNE`/`DER`/`BOSS_MECHS` changed).
