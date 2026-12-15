# EXILE SSF: Path of Exile 1 & 2 Compendium, Character Armory, Asset & Map Trackers, and GSF Portal

<div align="center">

```text
  ███████╗██╗  ██╗██╗██╗     ███████╗    ███████╗███████╗███████╗
  ██╔════╝╚██╗██╔╝██║██║     ██╔════╝    ██╔════╝██╔════╝██╔════╝
  █████╗   ╚███╔╝ ██║██║     █████╗      ███████╗███████╗█████╗  
  ██╔══╝   ██╔██╗ ██║██║     ██╔══╝      ╚════██║╚════██║██╔══╝  
  ███████╗██╔╝ ██╗██║███████╗███████╗    ███████║███████║██║     
  ╚══════╝╚═╝  ╚═╝╚═╝╚══════╝╚══════╝    ╚══════╝╚══════╝╚═╝     
```

**Live Domain:** [exilessf.app](https://exilessf.app) • **Version:** `v3.60.0` • **Platforms:** Path of Exile 1 & Path of Exile 2

[![Domain](https://img.shields.io/badge/Domain-exilessf.app-0ea5e9?style=for-the-badge&logo=cloudflare&logoColor=white)](https://exilessf.app)
[![Cloudflare D1](https://img.shields.io/badge/Cloudflare_D1-SQLite_Edge_DB-F38020?style=for-the-badge&logo=cloudflareworkers&logoColor=white)](https://developers.cloudflare.com/d1/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Path of Exile](https://img.shields.io/badge/PoE_1-3.30_Covens_of_Umbra-b45309?style=for-the-badge)](https://www.pathofexile.com/covens)
[![Path of Exile 2](https://img.shields.io/badge/PoE_2-1.0_Conquerors_of_Wraeclast-0284c7?style=for-the-badge)](https://pathofexile2.com/fullrelease)

</div>

## Executive Overview

**EXILE SSF** ([exilessf.app](https://exilessf.app)) is a free, installable, Offline-Ready desktop PWA and dual-game **Path of Exile 1 & Path of Exile 2** Solo Self Found compendium, **Character Armory**, **Anoint & Instill Optimizer**, **Asset & Map Tracker**, and **Cloudflare D1** powered **Private League & GSF Hub** engineered for solo players and cooperative Group Self Found squads.

Built as a full-width second-monitor cockpit with a compact **sticky top navigation bar** (`Navbar.tsx`), **inline deep site search (`Ctrl+K`)**, live **GGG NZDT + Local clocks**, and **global `← Back` navigation**, **EXILE SSF** unites a single **Unified Tool Setup** wizard (shared `POESESSID` + `Client.txt`), draggable/resizable **Workspace Grids**, interactive **Official GGG Passive & Atlas Skill Trees**, live stash net profit analytics, realtime `Client.txt` map telemetry, cooperative GSF social tooling, dynamic **Open Graph Share Cards**, and hardened HMAC-signed session security.

## Core Capabilities and Feature Modules

### 1. Character Armory (`/armory`) & Build Intelligence
Full-width character inspector (`CharacterArmoryView.tsx`, `src/components/profile/*`, `src/utils/poeCalcEngine.ts`, `src/utils/anointOptimizer.ts`, `src/utils/pobEncoder.ts`):
* **Unified PoB-Grade Calculation Engine (`poeCalcEngine.ts`)**: Computes live Attributes, Life, Energy Shield, Armour (PDR%), Evasion (Evade%), Block/Spell Block, Spell Suppression, In-Game `Cap% (+Overcap%)` Resistances, 5-Type Maximum Hit Taken, Effective Hit Pool (EHP), and real Accuracy / Hit Chance / Crit Chance / Crit Multi — with interactive PoB Config toggles (Charges, Fortify, Flask Effect & Progenesis, Major/Minor Pantheons, Guard Skills, Bandits, Auras, Enemy Presets), declarative Keystone rules, and **3.30 Covens of Umbra Wickerman Viscera** support.
* **Best Anoint Finder & Amulet Audit (`anointOptimizer.ts`, `BestAnointFinderPanel.tsx`)**: Audits your equipped Amulet's `Allocates <Notable>` enchant (warning on missing or duplicate-on-tree anoints) and simulates unallocated notables live against your character for EHP, Resists, Suppression, Accuracy, Crit, Offense, or `+1 Curse` / Utility with synced 3-to-1 Oil craftability.
* **Equipment Paperdoll, Official GGG Artwork & Passive Tree**: Live GGG gear sync with official sprite artwork for Ascendancies, Keystones, and Masteries, Prefix/Suffix affix tiers, Cluster Jewel notable badges, Timeless Jewel seeds, and a touch/pinch-zoom Official GGG Passive Skill Tree canvas.
* **PoE 2 Armory PoB2 Paste Import**: Paste any **Path of Building 2** export code to inspect PoE 2 character stats, resistances, and skills while GGG's live PoE 2 character API is pending.
* **PoB XML Export (`Copy PoB Code`), Gem Audit, Build Upgrade Advisor & Side-by-Side PoB Diff**: Export valid zlib-compressed PoB codes, audit Lv 20 GCP / Vaal corruption gems (PoE 3.23+ support-only GCP rules), flag build-aware upgrades, and compare characters side-by-side.

### 2. Dual-Game SSF Companion Tools, Season Mechanics & Planners (PoE 1 & PoE 2 Parity)
* **Season Mechanics Encyclopedia (`/season-mechanics1` & `/season-mechanics2`)**: Full PoE 1 (2.4–3.30 Covens of Umbra) and PoE 2 (0.1–0.5.5 Forbidden Rites & 1.0 Conquerors of Wraeclast) compendium with verified league run dates, cinematic expansion showcases pulled from official GGG announcements, SSF farming tips, and a collapsible 4-column era directory.
* **Planners Hub (`/build-planner`, `/passive-planner`, `/atlas-planner`)**: Full-width cloud-synced **Build Planner** with an Armory-style **8-stage Character Inventory Paperdoll** across all 10 PoE 2 classes (incl. 1.0 Duelist & Shadow), PoE 2 **Spirit Reservation Planner & 1,310-Gem Browser**, compressed `#share-build=` links, full-art **5,442-node PoE 2 1.0 Passive Skill Tree Canvas** (666 official WebP icons, Weapon Set I/II modes), and full-art **PoE 2 1.0 75-pt Core Atlas + 7 League Trees Canvas** plus PoE 1 150-point Atlas.
* **Cross-Tool Synergies (`exileSynergyBus.ts`)**: Seamlessly send gems to Build Planner groups, pick Levelling Uniques into Build Planner slots, send Anoints to your planned Amulet, import Armory characters into Build Planner, auto-sync Passive Tree keystones/ascendancy, preload planned slots in Item Compare, insert wiki links in Notes, and pin Active SSF Farming Goals to Home.
* **Levelling Uniques Tracker (`/levelling-uniques`)**: Track **109 PoE 1** and **64 PoE 2** best-in-slot alt-levelling uniques with verified official wiki artwork, slot filters, and archetype tags under **Trackers**.
* **Anoint Calculator & Distilled Emotions Calculator (`/anoint-calculator`)**: Official live GGG (`skilltree-export`) & live 1.0 client recipes (**960 PoE 2 Distilled Emotions** with official local WebP notable artwork), forward stat/notable search, 3-slot reverse builder, **3-to-1 SSF Vendor/Reforging Upgrade Solver**, **Best Anoint / Instill Finder**, **Budget Anointments**, **Ring Anoints (Blight Towers)**, **Blighted Maps**, and **Waystones (Delirium Instilling)**.
* **Compare Item & Quick Upgrade (`/item-compare`)**: Paste any `Ctrl+C` PoE 1 or PoE 2 item to compare side-by-side or directly against your synced Armory slot or planned Build Planner slot with instant Life, ES, Spirit, Resists, Suppression, Accuracy, Crit, and Weapon DPS deltas.
* **Private Notes & Mini Whiteboard (`/notes`)**: Strictly private (server-enforced owner-only) cloud-synced note organizer with Save (`Ctrl+S`), folders, search, pin, rename, duplicate, reorder, wiki-link insertion, and a touch/mouse drawing whiteboard.
* **Class & Ascendancy Explorer (`/ascendancy1` & `/ascendancy2`)**: Separate PoE 1 (19 classes, full medallion artwork) and PoE 2 (21 classes including 1.0 Duelist — The Knight & The Master at Arms — and Shadow — The Assassin & The Infiltrator) explorers showcasing key nodes and top SSF skills.
* **Tattoos & Runegrafts (`/tattoos-runegrafts`) + Runes, Sekhemas, Trial of Chaos & Omens (`/runes-sekhemas`)**: All **38 PoE 1 Tattoos** and **31 PoE 1 Runegrafts** in separate tabs plus Forbidden Sanctum tips; and all **140 PoE 2 Runes** (with 9 category filter pills), Soul Cores, **120 Trial of Chaos modifiers**, **45 Ritual Omens**, and interactive Sekhemas 75% Honour Resistance calculator.

### 3. Asset Tracker (`/assets`), Wealth Analytics (`/assets/analytics`) & Map Tracker (`/maps`)
* **Asset Tracker (`/assets`)**: Standardized **18-Slot Canonical Tab Mapper**, draggable/touch-reorderable `<ToolWidgetGrid />`, **Map Cost vs Profit Net Calculator**, live **`poe.ninja`** pricing with **`SSF Utility`** toggle, **Squad Wishlist Auto-Alerts**, Guild Stash API (`/api/farming/guild-stash`), per-league cloud persistence, opt-in Wealth Ladder publishing, and `.xlsx` export.
* **Map Tracker (`/maps`), Daily Mapping Calendar & Client.txt Telemetry**:
  * **Daily Mapping Calendar (`DailyMappingCalendar.tsx`)**: Positioned right below the workspace toolbar by default, showing monthly maps run per day with click-to-inspect daily breakdowns.
  * **Deep Client.txt Telemetry (`clientTxtTelemetry.ts`)**: Live NPC Mechanic Spawn Counter, **Nameless Seer alerts**, Death Forensics Log, GSF Trade Ledger, `/passives` & `/played` auto-auditor, Instance Crash/DC monitor, and **Campaign Walkthrough Auto-Checklist** sync.
  * **Official GGG Atlas Skill Tree Planner**: Touch/pinch-zoom official Atlas canvas (`150` point cap), shortest-path auto-allocation, branch refunds, and `Show Stats` modifier totalizer.

### 4. Private League & GSF Hub (`/leagues` & `/league/:id`), Navigation & Ecosystem
* **Organized League Tabs**: Command Center, Live Feed, Wishlists (with Loot Filter & Stash Regex generator), Bounties, Roster, 25-Mechanic Matrix, **Hall of Fame** & **Wealth Ladder**, Builds, Cheat Sheets, **Crafting Bench** (with **Craft & Fracture Queue**), **Item Loans**, **5×5 League Bingo**, and Alumni (with real In-App Notification Bell nudges via `/api/inbox/*`).
* **Curated Tools Directory (`/tools`) & Direct External Links**: Strictly separated PoE 1 vs PoE 2 curated tools with direct new-tab links to **Craft of Exile Beta (`?game=poe1` / `?game=poe2`)**, **HideoutShowcase.com**, **PoE Wiki / PoE 2 Wiki**, **PoEDB / PoE 2 DB**, and **PoE Ninja / PoE 2 Ninja**.
* **Dynamic OG Cards, Offline PWA & Universal Admin Visual Editor**: Dynamic 1200×630 Open Graph preview cards (`/api/og/card`), hardened Offline-Ready Service Worker (`public/sw.js` `v3.58` with Cache-First immutable hashed assets + Network-First HTML + chunk auto-recovery), standalone desktop PWA install, and a floating bottom-right **Admin Edit** pill that unlocks click-to-edit on any heading, card, text block, or image sitewide (`/api/admin/site-overrides`, strictly gated to verified admins with URL protocol sanitization).
* **Automated Quality Gate & Speed Architecture**: Centralized route table (`src/config/routes.ts`), Vite 8 Rolldown vendor code-splitting (`vendor-react` + `vendor-icons`), lazy-loaded deep search index (`src/utils/deepSearchIndex.ts`), `tsconfig.worker.json` worker typechecking, `0` `oxlint` errors, `43` Node test-runner unit tests across 9 suites (`npm test`), and GitHub Actions Node 24 CI.

## Modular Architecture and Cloudflare Edge Stack

```mermaid
flowchart TD
    User["Exile Browser / Offline Desktop PWA / Root / Discord"] --> Worker["Cloudflare Worker (Static Assets + Dynamic OG Cards + Global Auth Gate)"]
    Worker --> AssetAPI["worker/routes/assets.ts (/api/farming/*)"]
    Worker --> ToolsAPI["worker/routes/tools.ts (/api/tools/*, /api/site-overrides)"]
    Worker --> SocialAPI["worker/routes/social.ts + inbox.ts (Presence, GSF Social, Notifications, Cron)"]
    Worker --> OgAPI["worker/routes/og.ts + seo.ts (/api/og/card & Meta Injector)"]
    Worker --> AdminAPI["worker/routes/admin.ts (Staff, Webhooks, Super Admin)"]
    Worker --> App["React 19 App Shell (Sticky Top Navbar + TopClockStrip + Full-Width Main + SiteFooter)"]

    subgraph "Core Hubs & Modular Workspaces"
        App --> Armory["CharacterArmoryView (/armory + GGG Passive Tree + Best Anoint Finder + PoB2 Import)"]
        App --> Anoint["AnointInstillView (/anoint-calculator) + ItemCompareView + NotesWhiteboardView"]
        App --> Phase4["AscendancyPickerView (/ascendancy-picker) + MechanicHelpersView (/mechanics-helper)"]
        App --> Assets["AssetTrackerView (/assets) + MapTrackerView (/maps + Daily Calendar + Atlas Tree)"]
        App --> Hub["PrivateLeagueHubView (/leagues + Wishlists, Bounties, GSF Social, Hall of Fame)"]
    end

    subgraph "Cloudflare Edge Storage"
        Worker <--> D1[("Cloudflare D1 SQLite (EXILE_DB: Leagues, Armory, Notes, Inbox, Site Overrides)")]
        Worker <--> KV[("Cloudflare KV (Anoint Recipes, Skill Tree Graph, poe.ninja 60m, Patch Notes 30m)")]
        AssetAPI <--> External["poe.ninja Economy API + Official GGG APIs + PoB2 Tree Data"]
    end
```

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 19.2 + TypeScript 6.0 | Strict type-safe code-split architecture with automatic chunk recovery |
| **Build Tool** | Vite 8.2 | Fast HMR and chunked production bundles |
| **Styling** | Tailwind CSS 3.4 | Unified dark obsidian utility theme with sticky top-bar & full-width layout |
| **Database** | Cloudflare D1 (`EXILE_DB`) | Atomic SQLite edge storage for league data, armory snapshots, private notes, inbox, and site overrides |
| **Cache & Cron** | Cloudflare Workers + KV (`EXILE_KV`) | Anoint recipes, GGG tree graph, dynamic OG cards, Presence heartbeats, 60m `poe.ninja` cache, Daily Digest Cron |
| **Offline PWA** | Service Worker + Web App Manifest | Standalone desktop app install, jump list shortcuts, offline Cheat Sheets / Recipes / Regex |
| **Security** | HMAC SHA256 `exile_session` | `HttpOnly; Secure; SameSite=Lax` cookies enforced on all state-changing & private API routes |

## Local Development Setup

1. **Clone and install:**
   ```bash
   git clone https://github.com/Leuie/exile-ssf.git
   cd exile-ssf
   npm install
   ```
2. **Start local dev server:**
   ```bash
   npm run dev
   ```
3. **Run tests, linter & production build:**
   ```bash
   npm test
   npm run lint -- --quiet
   npm run build
   ```
