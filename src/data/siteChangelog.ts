export type ChangeTag = 'Added' | 'Improved' | 'Fixed' | 'Removed';

export interface SiteChangelogItem {
  tag: ChangeTag;
  text: string;
}

export interface SiteChangelogRelease {
  id: string;
  version: string;
  title: string;
  dateEst: string;
  summary: string;
  isMajor: boolean;
  tier: 'major' | 'minor';
  badge?: string;
  changes: SiteChangelogItem[];
}

export const SITE_CHANGELOG: SiteChangelogRelease[] = [
  {
    id: 'rel-2026-12-15-poe2-10-live-client-extraction',
    version: 'v3.60.0',
    title: 'PoE 2 1.0 Live Game Client Data Extraction — 5,442-Node Passive Tree (Duelist & Shadow), 75-pt Core Atlas Tree, 1,310 Gems, 960 Emotions & Acts 1–6 Zones',
    dateEst: 'Dec 15, 2026 • 1:05 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Latest Release',
    summary: 'Extracted the complete live Path of Exile 2 1.0.0 (Conquerors of Wraeclast) game client bundles directly into Exile SSF — upgrading the Passive Tree Canvas to 5,442 nodes with Duelist & Shadow starts and 666 official WebP icons, rebuilding the Core Atlas Tree to the new 81-node / 75-point 1.0 layout, expanding the Gem Browser to 1,310 live 1.0 gems (771 supports, 63 Spirit skills), enriching 959/960 Distilled Emotions recipes with official notable icons, and updating all 6 Campaign Acts & 78 Permanent Rewards.',
    changes: [
      { tag: 'Added', text: 'Live 1.0 PoE 2 Passive Skill Tree (/passive-planner2): extracted all 5,442 nodes, 6,411 edges, and 666 official GGG WebP icons directly from the 1.0 client, including Duelist and Shadow class starts, 140 Duelist & 166 Shadow passives, 6 new Keystones, and updated Jewel Sockets.' },
      { tag: 'Added', text: 'Live 1.0 Overhauled Core Atlas Tree (/atlas-planner2): extracted the rebuilt 81-node / 75-point Core Atlas Tree plus all 7 league subtrees (Breach, Delirium, Ritual, Expedition, Abyss, Temple, Genesis) with 130 verified official GGG WebP textures.' },
      { tag: 'Added', text: 'Live 1.0 Gem Browser, Spirit Planner & Distilled Emotions: updated to 1,310 live 1.0 gems (771 Supports, 63 Spirit Reservation skills, Duelist Swords & Shadow Daggers/Traps), 960 Distilled Emotions recipes (959/960 enriched with local official notable WebP icons), and all 6 Campaign Acts with 78 Permanent Rewards.' },
      { tag: 'Improved', text: 'Build & Passive Planners: added Duelist and Shadow to the PoE 2 class selector alongside all 10 playable 1.0 classes.' }
    ]
  },
  {
    id: 'rel-2026-12-08-poe2-10-conquerors-of-wraeclast',
    version: 'v3.59.0',
    title: 'Path of Exile 2: 1.0 Full Release (Conquerors of Wraeclast) — Duelist & Shadow Ascendancies, Official 1.0 Showcase, Acts 1–6 & 1.0.0 Patch Notes Sync',
    dateEst: 'Dec 8, 2026 • 12:15 AM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Updated Exile SSF across the board for Path of Exile 2: Content Update 1.0.0 (Conquerors of Wraeclast, launching December 11, 2026) — adding the full 1.0 official expansion showcase, all 4 new Duelist & Shadow Ascendancies with official portraits, 1.0 Ascendancy reworks, Acts 1–6 Campaign & Forgemaster\'s Bench labels, and updated 1.0 league selectors.',
    changes: [
      { tag: 'Added', text: 'PoE 2 1.0 Conquerors of Wraeclast Official Showcase (/season-mechanics2?season=poe2-10-launch): full cinematic Hero Banner and 6 official showcase sections covering Acts 5 & 6 (24 areas, 18 bosses, Interludes retired), Conquerors League (Varric, 3 factions, Fractured Reforging, 100+ global castles), The Duelist & The Shadow, 75-point Core Atlas Tree, 66 new / 48 reworked Uniques, 70 new Supports, 12 Lineage Supports, 6 Keystones, 6 Charm Slots, 50% Quality cap, Death Recap, and Pause Inspection.' },
      { tag: 'Added', text: '4 New 1.0 Ascendancies on /ascendancy2 (21 total PoE 2 Ascendancies): added The Knight and The Master at Arms (Duelist — Swords & Ready/Blood/Sand Stances) plus The Assassin and The Infiltrator (Shadow — Daggers, Stealth, Shades & Traps) with verified official pathofexile2.com portraits.' },
      { tag: 'Improved', text: '1.0 Ascendancy Reworks Updated: updated Infernalist (Loyal Pack, Vassal of K\'Tash, Infernal Covenants), Blood Mage (Exsanguinate, Blood Reservoir, Dominion of Blood), Acolyte of Chayula (Herald of Chayula Decay explosions, Dreamer\'s Wrath, Keeper of the Flame, 20% Phys as Chaos), and Tactician (multi-Banner Glory).' },
      { tag: 'Improved', text: 'Sitewide 1.0 Navigation & Hub Parity: updated top league pill to 1.0 Conquerors (/fullrelease), Campaign guide to Acts 1–6 Campaign, Reforging to Salvage & Forgemaster, PoE 2 Hub with direct 1.0.0 Patch Notes link (/community/post/683), and Private League / Build Analyzer 1.0 Conquerors selectors.' }
    ]
  },
  {
    id: 'rel-2026-12-01-season-mechanics-paperdoll-synergies-universal-editor',
    version: 'v3.58.0',
    title: 'Season Mechanics Encyclopedia & PoE 2 Official Showcases, Full-Width Build Paperdoll, 9 Cross-Tool Synergies, Universal Admin Editor & Speed/Security Audit',
    dateEst: 'Dec 1, 2026 • 6:25 PM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Launched the complete PoE 1 & PoE 2 Season Mechanics Encyclopedia with official GGG expansion showcases (0.2 Dawn of the Hunt through 0.5.5 Forbidden Rites & 1.0 Conquerors of Wraeclast), upgraded the Build Planner with an Armory-style 8-stage Character Inventory Paperdoll, wired 9 cross-tool synergies, built a sitewide click-to-edit Admin Visual Editor, and hardened bundle splitting, Service Worker caching, and URL security.',
    changes: [
      { tag: 'Added', text: 'Season Mechanics Encyclopedia (/season-mechanics1 & /season-mechanics2): 4-column navbar mega-menu and dedicated compendium covering PoE 1 (2.4–3.30 Covens of Umbra) and PoE 2 (0.1–0.5.5 Forbidden Rites & 1.0 Conquerors of Wraeclast, Dec 11, 2026) with verified league run dates, cinematic hero banners, and official announcement showcases.' },
      { tag: 'Added', text: 'Full-Width Build Planner & Armory-Style Character Inventory Paperdoll (/build-planner): interactive 8-stage gear paperdoll (PoE 1 Act 1 through Aspirational & PoE 2 Act 1–5 through Aspirational) with inline slot editing, skill groups, and compressed #share-build= share links.' },
      { tag: 'Added', text: '9 Cross-Tool Synergies (exileSynergyBus): send gems from Gem Browsers to active Build Planner groups, pick Levelling Uniques directly into Build Planner slots, send Anoints straight to your planned Amulet, import Armory characters into Build Planner, auto-sync Passive Tree keystones/ascendancy, preload planned slots in Item Compare, insert wiki links in Notes, and pin Active SSF Farming Goals to Home.' },
      { tag: 'Added', text: 'Universal Sitewide Admin Visual Editor: toggling the floating bottom-right Admin Edit pill unlocks click-to-edit on any heading, card, text block, or image across the site (with mouse drag-to-pan, wheel zoom, corner resize on Season Mechanics, Page Notices, Feature Cards, and Edits history), strictly gated to authenticated admins.' },
      { tag: 'Fixed', text: 'PoE 2 Distilled Emotions Artwork & Deploy Recovery: enriched 874/875 PoE 2 notable recipes with local official WebP icons, hardened sw.js (v3.58) with Cache-First immutable hashed assets + Network-First HTML + chunk preload auto-recovery, and fixed navbar circular logo & centered GGG disclaimer footer.' },
      { tag: 'Improved', text: 'Speed, Security & Homepage Overhaul: split React & Lucide into dedicated long-cached vendor chunks via Vite 8 Rolldown, enforced strict URL protocol sanitization on admin links/images, and expanded the Homepage into a 16-card full-platform capability directory.' }
    ]
  },
  {
    id: 'rel-2026-12-01-poe2-complete-client-data-suite',
    version: 'v3.57.0',
    title: 'PoE 2 Full-Art Passive Skill Tree Canvas (5,152 Nodes), Spirit & Gem Planner, Trial of Chaos, Ritual Omens, 64 Levelling Uniques & Live Client Data',
    dateEst: 'Dec 1, 2026 • 3:15 PM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Shipped a complete Path of Exile 2 client-data upgrade across 7 tools: full-art interactive PoE 2 Passive Tree Canvas with Weapon Set I/II modes, Spirit Reservation Planner & 1,098-Gem Browser, 64 verified-art PoE 2 Levelling Uniques, 875 live-patch Distilled Emotions recipes, 120 Trial of Chaos modifiers, 45 Ritual Omens, Endgame Biomes & Precursor Tablets, and official Campaign Act Zone levels.',
    changes: [
      { tag: 'Added', text: 'Full-Art PoE 2 Passive Skill Tree Canvas (/passive-planner2): interactive 5,152-node canvas with 589 official GGG node icons & frames, all 8 PoE 2 class starts, Weapon Set I / Set II point coloring, curved orbit arcs, shortest-path auto-allocation, and live stat totals.' },
      { tag: 'Added', text: 'PoE 2 Spirit Reservation Planner & Official Gem Browser (/build-planner2): budget your Spirit across 57 Spirit Reservation skills and 664 Support Gems with exact cost multipliers, plus search all 1,098 official PoE 2 gems.' },
      { tag: 'Added', text: 'PoE 2 Levelling Uniques Expansion (/levelling-uniques2): expanded from 16 to 64 verified official-art PoE 2 uniques across every slot.' },
      { tag: 'Added', text: 'Trial of Chaos (120 Modifiers) & Ritual Omens (45) tabs on /runes-sekhemas2, live-patch 875 Distilled Emotions recipes on /anoint-calculator2, official Precursor Tablets & Biomes on /atlas, official Act Zone levels on /campaign, and dedicated ...1 / ...2 routes for every tool.' }
    ]
  },
  {
    id: 'rel-2026-12-01-poe2-official-art-atlas-canvas',
    version: 'v3.56.0',
    title: 'Official GGG Full-Art Interactive PoE 2 Atlas Skill Tree Canvas (All 823 Nodes & 168 Official Art Assets)',
    dateEst: 'Dec 1, 2026 • 2:20 PM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Replaced the placeholder PoE 2 Atlas sliders with a full-width, official GGG-accurate HTML5 interactive canvas extracted straight from the live PoE 2 game client — featuring all 823 nodes, curved orbit pathing, official node icons, ornate active/inactive frames, mastery emblems, subtree illustrations, and dark atlas backdrops.',
    changes: [
      { tag: 'Added', text: 'Full-Art PoE 2 Interactive Atlas Canvas (/atlas-planner in PoE 2 mode): renders official GGG node icons, small/notable/keystone frames, mastery center icons, circular starting emblems, group wheel backdrops, and full subtree illustrations across Atlas (375 nodes), Breach (33), Delirium (32), Ritual (37), Expedition (25), Abyss (36), Temple (37), and Genesis Tree (248).' },
      { tag: 'Added', text: 'Exact Official Pathing & Shortest-Path Auto-Allocation: hover any node to preview the shortest path and point cost before clicking, click to allocate up to each tree cap, and click allocated nodes to refund with automatic orphan pruning.' },
      { tag: 'Added', text: 'Cross-Tree Search Badges, Live Stat Totalizer & Shareable Codes: search across all 8 PoE 2 trees at once with match badges, inspect summed modifiers for the active tree or all trees combined, and export/import compact share codes with cloud-synced versions.' }
    ]
  },
  {
    id: 'rel-2026-12-01-planners-levelling-uniques-runes-runegrafts-speed',
    version: 'v3.55.0',
    title: 'Planners Suite, Levelling Uniques (125 Items), All 140 PoE 2 Runes & 31 PoE 1 Runegrafts, Quick Resume Bar & Faster Load Speed',
    dateEst: 'Dec 1, 2026 • 5:35 AM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Added a full Planners suite (Build, Passive Tree, and Atlas Tree Planners), a 125-item Levelling Uniques tracker with official artwork, all 140 PoE 2 Runes with 9 category filters, all 31 PoE 1 Runegrafts, unique routes for every tool, a signed-in Quick Resume bar on Home, and a major speed upgrade that cuts initial page JavaScript size.',
    changes: [
      { tag: 'Added', text: 'New Planners Hub under Tools: Build Planner (/build-planner), Passive Tree Planner (/passive-planner) with connected pathfinding plus PoB and PoE tree URL import/export, and Atlas Tree Planner (/atlas-planner) with all 9 PoE 2 content trees (Atlas, Breach, Delirium, Ritual, Expedition, Abyss, Temple, Genesis Tree, and Atlas Masters).' },
      { tag: 'Added', text: 'Levelling Uniques Tracker (/levelling-uniques) under Trackers: track 109 PoE 1 and 16 PoE 2 best-in-slot alt-levelling uniques with verified official icons, slot filters, and archetype tags.' },
      { tag: 'Added', text: 'Complete PoE 2 Runes (140) & PoE 1 Runegrafts (31): gave PoE 1 (/tattoos-runegrafts) and PoE 2 (/runes-sekhemas) their own routes, separate Tattoos and Runegrafts tabs, and 9 PoE 2 Rune category filters (Lesser, Regular, Greater, Perfect, Warding, Ancient, Noble & Beast, Special, and Aldur & Legacy).' },
      { tag: 'Improved', text: 'Ascendancies Split & Artwork Fix: separated PoE 1 (/ascendancy1) and PoE 2 (/ascendancy2) routes, fixed PoE 1 full medallion framing, made PoE 2 portraits larger circular cards, and removed subjective starter tiers in favor of top skills.' },
      { tag: 'Improved', text: 'New Centered Homepage & Signed-In Quick Resume Bar: redesigned the landing hero with a clear Who/What/Why guide, added a 4-card Quick Resume strip (Active Character, Voidstones, Lab Trials, and Stashed Levelling Uniques), and added direct cross-links between Guides, Armory, and Planners.' },
      { tag: 'Improved', text: 'Faster Page Loads & Cleaner Menus: lazy-loaded Deep Search (and indexed Levelling Uniques, Runegrafts, and Planners), shortened Defenses/Offenses Masterclass to Defense and Offense with collapsible sections, renamed Anoint Calculator & Distilled Emotions Calculator, moved route definitions into one shared config, and added automated route and data tests.' }
    ]
  },
  {
    id: 'rel-2026-12-01-sticky-top-navbar-inline-search',
    version: 'v3.54.0',
    title: 'Sticky Top Navigation Bar, Full-Width Layout, Icon-Only Inline Deep Search & Top-Right GGG Clocks',
    dateEst: 'Dec 1, 2026 • 2:30 AM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Replaced the vertical left sidebar with a compact sticky top navigation bar so every page gets full horizontal width, added a clean icon-only inline deep search box, sorted Game Guides alphabetically, moved GGG & Local clocks to the top-right below the navbar, and streamlined the footer.',
    changes: [
      { tag: 'Improved', text: 'Compact Sticky Top Navigation Bar (h-14): moved navigation to the top with Exile SSF branding, PoE 1 / PoE 2 switcher, top-level Leagues / Armory / Builds links, clean Tools / Game Guides (A–Z) / Directory dropdowns, and a right-hand utility slot (Active Character, League badge, Notification Bell, and Account).' },
      { tag: 'Added', text: 'Icon-Only Inline Deep Site Search: clicking the magnifying glass icon (or pressing Ctrl+K) opens a clean inline search box that searches across all pages, SSF builds, ascendancies, runes, soul cores, tattoos, budget anointments, vendor recipes, cheat sheets, and external tools.' },
      { tag: 'Improved', text: 'Full-Width Viewport Layout: removed the vertical sidebar offset so Passive Trees, Character Armory, Asset/Map Trackers, and Private League rosters use the full screen width, with a clean mobile hamburger drawer that closes on route selection or Escape.' },
      { tag: 'Improved', text: 'Moved live GGG (NZDT) & Local clocks to a compact top-right strip directly below the navigation bar, and streamlined the site footer to About and Privacy Policy.' }
    ]
  },
  {
    id: 'rel-2026-12-01-phase4-ascendancy-mechanics-pob2',
    version: 'v3.53.0',
    title: 'Class & Ascendancy Explorer, Runes/Soul Cores/Sekhemas & Tattoos/Sanctum Helpers, PoE 2 PoB Armory Import & HideoutShowcase',
    dateEst: 'Dec 1, 2026 • 12:05 AM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Shipped Phase 4 with verified official GGG artwork across the board: interactive PoE 1 & PoE 2 Ascendancy Explorer, Runes/Soul Cores/Sekhemas & Tattoos/Sanctum Helpers, PoE 2 Path of Building paste import in Character Armory, direct new-tab External Database links, and HideoutShowcase.com in Tools Directory.',
    changes: [
      { tag: 'Added', text: 'Class & Ascendancy Explorer (/ascendancy-picker): compare all 19 PoE 1 Ascendancies and 17 PoE 2 Ascendancies with official game artwork, SSF starter tier ratings, key nodes, and signature skills.' },
      { tag: 'Added', text: 'Runes, Soul Cores & Sekhemas Helper (PoE 2) + Tattoos & Forbidden Sanctum Helper (PoE 1) on /mechanics-helper: official GGG artwork for every Rune, Soul Core, and Tattoo, interactive Sekhemas 75% Honour Resistance cap calculator, Well of Souls tips, and Run-Ender Affliction warnings.' },
      { tag: 'Added', text: 'PoE 2 Path of Building Paste Import inside Character Armory: paste any PoB2 export code to inspect your PoE 2 character stats, resistances, and skills while GGG live PoE 2 API is pending.' },
      { tag: 'Improved', text: 'Tools Directory & Sidebar cleanup: added HideoutShowcase.com, collapsed Built-In Tools by default, strictly separated PoE 1 vs PoE 2 external links, and made PoE Wiki, PoEDB, PoE Ninja, and Craft of Exile Beta open directly in new tabs.' }
    ]
  },
  {
    id: 'rel-2026-11-30-phase2-craft-sim-anoint-optimizer',
    version: 'v3.52.0',
    title: 'Best Anoint & Instill Finder, 3-to-1 SSF Oil Solver, Budget Anointments & Craft of Exile Beta Integration',
    dateEst: 'Nov 30, 2026 • 11:30 PM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Added a Best Anoint/Instill Finder to Character Armory and the Anoint Calculator with 3-to-1 Oil/Emotion upgrade math, Budget Anointments, Ring/Map/Waystone tabs, official GGG notable artwork, floating bottom-right Admin Edit button, and direct Craft of Exile Beta links for both PoE 1 and PoE 2.',
    changes: [
      { tag: 'Added', text: 'Best Anoint & Instill Finder (Character Armory & /anoint-calculator): simulates unallocated notables against your live PoE 1 character for EHP, Resists, Suppression, Accuracy/Hit Chance, Crit, Offense, or +1 Curse/Utility, audits missing or duplicate Amulet anoints, and gives PoE 2 players a Goal-Driven Instill Finder ready for live PoE 2 API hookup.' },
      { tag: 'Added', text: '3-to-1 SSF Upgrade Solver, Budget Anointments, Ring Anoints (Blight Towers), Blighted Maps & Waystones tabs on /anoint-calculator, plus official GGG notable artwork and a floating bottom-right Admin Inline Edit button.' },
      { tag: 'Improved', text: 'Direct Craft of Exile Beta integration (beta.craftofexile.com/?game=poe1 and ?game=poe2) in both the Sidebar and Tools Directory so you get full datamined crafting odds without duplicating an SSS-tier tool.' }
    ]
  },
  {
    id: 'rel-2026-11-30-art-private-notes-admin-inline',
    version: 'v3.51.0',
    title: 'Official GGG Oil & Emotion Artwork, Private Organized Notes & Sitewide Admin Inline Editing',
    dateEst: 'Nov 30, 2026 • 10:25 PM EST',
    isMajor: true,
    tier: 'major',
    summary: 'Upgraded the Oil Anoint & Emotion Instill Calculator with real official game artwork, locked down personal Notes so only you can ever see your own notes (with Save button, folders, pin, search, rename, and reordering), and added a Sitewide Admin Inline Edit bar for live updates.',
    changes: [
      { tag: 'Improved', text: 'Official GGG artwork for every PoE 1 Blight Oil and PoE 2 Distilled Emotion inside the Anoint & Instill Calculator (slots, picker palette, and every recipe card).' },
      { tag: 'Added', text: 'Private Notes Organizer (/notes): added an explicit Save Note button (plus Ctrl+S), folders (General, Crafting, Bossing, Gear Goals), search, pin to top, move up/down, duplicate, rename, and delete.' },
      { tag: 'Fixed', text: 'Enforced strict server-side privacy on personal notes (/api/tool-state) so no other user can ever read or edit your saved notes.' },
      { tag: 'Added', text: 'Sitewide Admin Inline Edit Mode: signed-in site admins can toggle Inline Edit Mode on any page to add/edit/delete live page notices and edit or remove cards inline with instant cloud persistence.' }
    ]
  },
  {
    id: 'rel-2026-11-30-phase1-anoint-compare-notes',
    version: 'v3.50.0',
    title: 'Oil Anoint & Emotion Instill Calculator, Compare Item Upgrade Checker & Notes Whiteboard (PoE 1 & PoE 2)',
    dateEst: 'Nov 30, 2026 • 10:10 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Phase 1 Tools',
    summary: 'Shipped Phase 1 of our free PoE 1 & PoE 2 tool suite: look up every official Blight Oil and Distilled Emotion recipe, paste in-game items to see if they are an upgrade, and keep saved personal notes and sketches right inside Exile SSF.',
    changes: [
      { tag: 'Added', text: 'Oil Anoint & Emotion Instill Calculator (/anoint-calculator): pulls every official PoE 1 Blight Oil recipe and PoE 2 Distilled Emotion recipe, lets you search by skill or stat OR pick 3 ingredients to see the result, and checks what you own.' },
      { tag: 'Added', text: 'Compare Item & Quick Upgrade Checker (/item-compare): copy any item with Ctrl+C and paste it to see exact Life, ES, Spirit, Resistance, Accuracy, Crit, and Weapon DPS differences—auto-matching your synced PoE 1 Armory slot or comparing side-by-side in PoE 2.' },
      { tag: 'Added', text: 'Notes & Mini Whiteboard (/notes): save personal crafting plans and checklists to your account (kept separate for PoE 1 and PoE 2) plus a quick touch/mouse drawing board with PNG save.' },
      { tag: 'Improved', text: 'Folded the built-in PoE 1 and PoE 2 tools grid directly into Tools Directory (/tools) and removed the extra PoE 2 Hub sidebar tab so both games share one clean layout.' }
    ]
  },
  {
    id: 'rel-2026-11-30-phase0-nav-back-routes',
    version: 'v3.49.0',
    title: 'Back Button on Every Page, Unique Page Links, Moved Tools Directory & Linked PoE 1/2 Toggles',
    dateEst: 'Nov 30, 2026 • 9:55 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Navigation & Routing',
    summary: 'Made getting around Exile SSF much easier: every page now has a Back button to return where you came from, every sidebar page has its own clean web link you can bookmark or share, Tools Directory moved right under Patch Notes, and switching between PoE 1 and PoE 2 keeps you right on the page you are viewing.',
    changes: [
      { tag: 'Added', text: 'Back button on every sub-page: click Back at the top of any page to jump straight back to the previous page you were viewing.' },
      { tag: 'Added', text: 'Unique web link for every sidebar page (such as /tools, /atlas, /campaign, /labyrinth, /defenses, /offenses, /vendor-recipes, /changelog, /poe2, /about) so you can bookmark or share any page directly.' },
      { tag: 'Improved', text: 'Moved Tools Directory from External Databases to right below Patch Notes for both PoE 1 and PoE 2, and linked its PoE 1 / PoE 2 filter button with the main sidebar switcher.' },
      { tag: 'Improved', text: 'Switching between PoE 1 and PoE 2 now stays on your current page instead of sending you back to Home.' },
      { tag: 'Added', text: 'Updated the Roadmap with 9 upcoming PoE 1 & PoE 2 tools written in simple everyday English (Oil/Emotion Calculator, Item Compare, Notes & Whiteboard, Crafting Simulator, Visual Loot Filter Editor, Value Heatmap, Trial/Rune Helpers, Ascendancy Picker, and Free Hideouts).' }
    ]
  },
  {
    id: 'rel-2026-11-28-inbox-notifications-messaging',
    version: 'v3.48.0',
    title: 'In-App Notification Bell, Light Squad Messaging, League Invites & Alumni Nudges',
    dateEst: 'Nov 28, 2026 • 11:30 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Inbox & Alerts',
    summary: 'Added a live Notification Bell and slide-over Inbox right in the sidebar and mobile header so signed-in players can receive alerts, reply to quick squad messages, send Private League invites, and receive real Alumni Nudge alerts without leaving the site.',
    changes: [
      { tag: 'Added', text: 'In-App Notification Bell in the desktop sidebar and mobile top bar with a live unread counter badge.' },
      { tag: 'Added', text: 'Light Squad Messaging inside the Inbox drawer: send short direct messages to any Exile handle, read conversation threads, and reply quickly.' },
      { tag: 'Added', text: 'Private League Invites & Alumni Nudge alerts: send an invite or nudge a past teammate from the Alumni Directory and they will get an alert right in their Notification Bell.' },
      { tag: 'Improved', text: 'Unread alerts can be marked read individually or all at once, and clicking an alert link jumps straight to the matching league or page.' }
    ]
  },
  {
    id: 'rel-2026-11-28-daily-calendar-telemetry-hub',
    version: 'v3.47.0',
    title: 'Daily Mapping Calendar, Live Client.txt Insights, Guild Stash API & Cleaner League Navigation',
    dateEst: 'Nov 28, 2026 • 11:15 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Map Tracker & Hub',
    summary: 'Added a daily calendar to Map Tracker so you can see how many maps you ran each day at a glance, unlocked deeper automatic tracking from Client.txt (mechanic spawns, Nameless Seer alerts, death log, trade history, and /passives checks), and organized Private League pages so everything is easier to find.',
    changes: [
      { tag: 'Added', text: 'Daily Mapping Calendar in Map Tracker: view how many maps you ran each day on a monthly calendar, and click any day to see which maps you ran, average map time, deaths, and saved sessions.' },
      { tag: 'Added', text: 'Automatic Client.txt insights: counts league mechanic spawns (Harvest, Expedition, Betrayal, Blight, Ultimatum), alerts you when The Nameless Seer appears, logs where and why you died, records completed trades, and checks /passives for missing quest skill points.' },
      { tag: 'Added', text: 'Campaign Walkthrough Auto-Checklist: when you watch Client.txt, zones you enter in-game automatically check themselves off in your Campaign Walkthrough.' },
      { tag: 'Added', text: 'Backend support for Guild Stash sync, 40/40 League Challenges lookup, character Backpack items, and Cluster/Timeless Jewel tree data.' },
      { tag: 'Improved', text: 'Hall of Fame page: placed Hall of Fame at the top and Wealth Ladder below it with simpler, clearer titles.' },
      { tag: 'Improved', text: 'Simpler Private League tabs: removed the extra GSF Social tab—Item Loans and League Bingo now sit neatly next to Builds, Cheat Sheets, Crafting Bench (which now includes the Craft & Fracture Queue), and Alumni.' }
    ]
  },
  {
    id: 'rel-2026-11-28-flask-pantheon-hardening',
    version: 'v3.46.0',
    title: 'Real Flask & Pantheon Math, Cluster Jewel Notables, Squad Wishlist Alerts & Site Stability',
    dateEst: 'Nov 28, 2026 • 10:35 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Armory & Stability',
    summary: 'Made Character Armory calculations much more accurate by reading your real equipped flasks, Pantheons, and Cluster Jewels, fixed squad wishlist match alerts in Asset Tracker, and hardened the site with automatic error recovery and 24 automated tests.',
    changes: [
      { tag: 'Added', text: 'Real Flask & Pantheon math in Character Armory: reads your actual equipped flasks (including increased flask effect and Progenesis) and lets you pick Major and Minor Pantheons.' },
      { tag: 'Added', text: 'Cluster Jewel Notables section in Character Armory so you can see every notable granted by your equipped cluster jewels with PoE Wiki links.' },
      { tag: 'Added', text: 'Clear Local UI Cache button in Tool Setup to fix display glitches safely without deleting your cloud saves or PoE session.' },
      { tag: 'Added', text: 'Automatic crash protection (Error Boundaries) around every page so a single bad save can never break the whole website.' },
      { tag: 'Fixed', text: 'Fixed squad wishlist matching in Asset Tracker so you get notified right away when you loot an item a teammate needs.' }
    ]
  },
  {
    id: 'rel-2026-11-25-poe2-parity-mobile-touch',
    version: 'v3.44.0',
    title: 'Path of Exile 2 Guides & Trackers, Clean PoE 1 / PoE 2 Separation & Full Mobile/Touch Support',
    dateEst: 'Nov 25, 2026 • 10:25 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'PoE 2 + Mobile',
    summary: 'Expanded Path of Exile 2 with its own Endgame Atlas, Campaign Walkthrough, and Trials of Ascendancy trackers, kept PoE 1 character and stash data cleanly separated from PoE 2, and upgraded the entire site for phones, tablets, and touchscreens.',
    changes: [
      { tag: 'Added', text: 'Path of Exile 2 progression tools: Endgame Atlas & Waystones tracker, Acts 1–3 + Cruel permanent bonus walkthrough, Trials of Ascendancy 0/8 tracker, and an updated PoE 2 Hub.' },
      { tag: 'Added', text: 'Mobile & Tablet upgrades: bottom navigation bar for phones, larger touch-friendly buttons, safe-area padding for notched phones, and two-finger pinch-to-zoom on both Passive and Atlas Skill Trees.' },
      { tag: 'Added', text: 'Automatic Keystone rules in Character Armory (Chaos Inoculation, Resolute Technique, Unwavering Stance, Iron Reflexes, Eldritch Battery, Mind Over Matter, Divine Flesh, Acrobatics) so gear advice matches your real build.' },
      { tag: 'Fixed', text: 'Kept PoE 1 characters, stash items, and mapping sessions strictly in PoE 1 mode so they never mix into PoE 2 pages.' },
      { tag: 'Fixed', text: 'Protected Character Armory passive trees from being wiped if GGG temporarily rate-limits passive tree syncing.' }
    ]
  },
  {
    id: 'rel-2026-11-25-cohesiveness-loop',
    version: 'v3.42.0',
    title: 'Sitewide Cohesiveness: Persistent Armory Config & Goal PoB, Diff-to-Wishlist, Map-to-Asset Session Bridge & Live Mapping HUD',
    dateEst: 'Nov 25, 2026 • 6:35 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Cohesive Cockpit',
    summary: 'Closed the loops across Character Armory, PoB Diff, Wishlists, Map Tracker, Asset Tracker, Defenses, and Offenses so your settings, Goal PoB, and live farming session flow seamlessly across every tab without re-entering data.',
    changes: [
      { tag: 'Added', text: 'Persistent Armory Config & Saved Goal PoB per character: Charges, Fortify, Flasks, Bandit, Enemy Preset, Aura toggles, and your target PoB link now save automatically and sync across Armory, PoB Diff, Defenses, and Offenses.' },
      { tag: 'Added', text: 'Direct Add to Wishlist buttons on every Target PoB gear slot inside the Side-by-Side Diff Viewer.' },
      { tag: 'Added', text: 'Map Tracker to Asset Tracker Live Session Bridge: Asset Tracker Net Profit Calculator automatically reads live Maps Run and Elapsed Time from Map Tracker.' },
      { tag: 'Added', text: 'Compact Second-Monitor Live Mapping HUD strip at the top of the app while Map Tracker Live Watch is running so you can browse other tabs without losing your pace.' },
      { tag: 'Improved', text: 'Defenses and Offenses Masterclasses now auto-load your Active Character on open, and simplified tool naming sitewide (e.g. Build Upgrade Advisor).' }
    ]
  },
  {
    id: 'rel-2026-11-25-pob-calc-engine',
    version: 'v3.41.0',
    title: 'Unified PoB-Grade Calculation Engine, Interactive Armory Config & Calcs Breakdown, and Side-by-Side PoB Diff',
    dateEst: 'Nov 25, 2026 • 5:30 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'PoB Calcs Engine',
    summary: 'Built a unified Path of Exile calculation engine (poeCalcEngine) powering Character Armory, Side-by-Side PoB Diff Viewer, and Defenses EHP Calculator — complete with interactive PoB Configuration toggles (Endurance/Frenzy/Power Charges, Fortify, Flasks, Guard Skills, Bandits, Resistance Penalty, Socketed Aura toggles, and Enemy Hit Presets) plus live Base -> % Inc -> % More Calcs breakdowns and In-Game Cap (+Overcap) Resistances.',
    changes: [
      { tag: 'Added', text: 'PoB Stats / Config / Calcs interactive cockpit inside Character Armory computing live Attributes, Total Life, Energy Shield, Armour (with PDR%), Evasion (with exact Evade%), Block/Spell Block, Spell Suppression, In-Game Resistances (75% (+overcap%)), Effective Hit Pool (EHP), and all 5 Maximum Hit Taken (Phys/Fire/Cold/Lightning/Chaos).' },
      { tag: 'Added', text: 'Interactive PoB Config toggles in Character Armory: Act 10/Act 5/None resistance penalty, Bandit quest (Alira/Oak/Kraityn), Enemy Hit Preset (Map/Pinnacle/Uber), Endurance Charges, Fortification stacks, Onslaught, Flasks Active, Guard Skill Active, and auto-detected Socketed Aura toggles.' },
      { tag: 'Added', text: 'Primary Path of Building compare mode in Side-by-Side Diff Viewer comparing your live calculated character stats, Passive Tree pathing (Gold/Cyan/Purple), Keystones, and gear slots directly against any pobb.in or PoB export code.' },
      { tag: 'Improved', text: 'Expanded GGG Character Armory worker sync to aggregate % increased Life, ES, Armour, Evasion, Mana, Flat PDR, Spell Block, Phys Taken As Elemental, and +Maximum Resistance across all allocated passive tree nodes, masteries, jewels, and gear.' }
    ]
  },
  {
    id: 'rel-2026-11-25-sitewide-accuracy-audit',
    version: 'v3.40.2',
    title: 'Sitewide Data & Math Accuracy Audit + PoB Build Doctor Overhaul',
    dateEst: 'Nov 25, 2026 • 12:40 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Accuracy Audit',
    summary: 'Completed a comprehensive sitewide audit of every calculator, telemetry engine, and backend query. Overhauled PoB Build Doctor to read real TotalEHP, Max Hits, FullDPS, Active Auras, Guard Skills, and Endurance/Frenzy/Power Charges, and fixed math & data inaccuracies across Defenses EHP, Offenses PoE 2, Character Armory, Asset Tracker, Map Tracker, Atlas Tree Show Stats, and GSF Social/OG backend routes.',
    changes: [
      { tag: 'Fixed', text: 'PoB Build Doctor: removed fake fallback defaults (0% res no longer displays as 75%, 0 DPS no longer displays as 500k), added real TotalEHP, Max Hits, FullDPS/MinionStat, Active Auras, Guard Skills, and PoB Config Charges (Endurance/Frenzy/Power/Fortify), and respected activeItemSet/activeSkillSet/activeSpec.' },
      { tag: 'Fixed', text: 'Defenses EHP Calculator: replaced linear Armour EHP extrapolation with an exact Armour Max Hit solver, removed fabricated *2.1 Life / *1.4 ES Armory multipliers, fixed Chaos Inoculation pool handling, and reset Endurance/Fortify/Phys Shift on PoB import.' },
      { tag: 'Fixed', text: 'Character Armory & PoB Export: grouped exported PoB gems by linked socket group (no more fake 4-links), added corrupted gem tracking for Gem Audit, accumulated mastery & dual Element+Chaos resistance mods, applied Kitava resistance penalties in Build Upgrade Advisor, and fixed double-counted ES in Character Diff.' },
      { tag: 'Fixed', text: 'Asset Tracker, Map Tracker & Atlas Tree: prevented Demo Data from leaking into live Cloud saves, protected fixed Tier/Level qualifiers in Atlas Show Stats totalizer, fixed T17 Ziggurat town misclassification, fixed Act 6 Campaign Split matching Act 1, excluded Rogue Harbour AFK time from Heist runs, capped stale historical log final-zone duration, and filtered Wealth Ladder map stats by game.' },
      { tag: 'Fixed', text: 'Offenses Sandbox: clamped PoE 2 Penetration at 0% enemy resistance floor (matching PoE 2 mechanics), and aligned GSF Social / Daily Digest / Dynamic OG Card SQL queries with live D1 table schemas.' }
    ]
  },
  {
    id: 'rel-2026-11-25-roadmap-phase-d',
    version: 'v3.40.0',
    title: 'Roadmap Phase D (100% Complete): Dynamic Open Graph Share Cards & Offline Ready Desktop PWA Mode',
    dateEst: 'Nov 25, 2026 • 1:05 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Roadmap 100% Shipped',
    summary: 'Completed the final 2 items in Roadmap Phase D (Platform Growth & Polish), bringing the entire Planned Roadmap to 100% shipped: dynamic 1200x630 Open Graph preview cards for Discord & Root links, plus an upgraded Offline Ready Desktop PWA Service Worker, desktop jump list shortcuts, and 1 click Install App button.',
    changes: [
      { tag: 'Added', text: 'Dynamic Open Graph Share Cards (/api/og/card) auto injected into Exile Profiles, Character Armory links, Private League Hall of Fame pages, and Shared Atlas Trees when pasted into Discord or Root.' },
      { tag: 'Added', text: '1 click Share Card preview button on Exile Profile pages.' },
      { tag: 'Improved', text: 'Upgraded PWA Service Worker with Stale While Revalidate static asset caching and offline SPA fallback so Cheat Sheets, Vendor Recipes, and Regex Studio stay usable without an internet connection.' },
      { tag: 'Added', text: 'Desktop PWA jump list shortcuts in manifest.webmanifest plus a 1 click Install Desktop App button and live Offline Mode indicator in the Sidebar.' }
    ]
  },
  {
    id: 'rel-2026-11-24-roadmap-phase-c',
    version: 'v3.39.0',
    title: 'Roadmap Phase C: Live Squad Presence Bar, GSF Item Loans, Squad Craft & Fracture Queue, 5x5 League Bingo & Automated Daily Digest',
    dateEst: 'Nov 24, 2026 • 10:20 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Phase C Shipped',
    summary: 'Completed all 5 items in Roadmap Phase C (Private League & GSF Social Features): Live Squad Presence Bar across the Private League Hub, a dedicated GSF Social tab housing Item Loans, Squad Craft & Fracture Queue, and a 5x5 League Bingo Board, plus Automated 8 PM Daily League Digests for Discord and Root webhooks.',
    changes: [
      { tag: 'Added', text: 'Live Squad Presence Bar ("Mapping Now") in the Private League Hub with an opt in Share Live Zone toggle inside Map Tracker so squadmates can see who is mapping, delving, or running bosses.' },
      { tag: 'Added', text: 'GSF Item Loan & Return Tracker in the new GSF Social tab to log borrowed chase uniques with owner, borrower, notes, and 1 click Mark Returned history.' },
      { tag: 'Added', text: 'Squad Craft & Fracture Queue allowing Exiles to request Veiled Orbs, Betrayal benches, Harvest augments, or Fracturing Orb attempts with ready flags and crafter claiming.' },
      { tag: 'Added', text: '5x5 Private League Bingo & Race Challenges board tracking 25 classic league goals with live row/column/diagonal bingo scoring and squad leaderboard.' },
      { tag: 'Added', text: 'Automated 8 PM Discord & Root Daily League Digest cron worker plus a Send Daily Digest Now button inside Manage League -> Webhook Alerts.' }
    ]
  },
  {
    id: 'rel-2026-11-24-roadmap-phase-b',
    version: 'v3.38.0',
    title: 'Roadmap Phase B: Map Cost Net Profit Calculator, Wishlist Filter & Regex Sync, Boss Rush Tracker, Campaign Splits & Sanctum/Heist/Delve Telemetry',
    dateEst: 'Nov 24, 2026 • 9:20 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Phase B Shipped',
    summary: 'Completed all 5 items in Roadmap Phase B (Next Level Client.txt & Farming Analytics): True Net Div/hr calculator in Asset Tracker, 1 click Neversink/FilterBlade .filter + Stash Regex generator from Squad Wishlists, Live Boss Rush & Invitation Tracker, LiveSplit style Act 1 to 10 Campaign Splits, and Sanctum/Heist/Delve trackers inside Map Tracker.',
    changes: [
      { tag: 'Added', text: 'Map Cost vs Profit Net Calculator widget in Asset Tracker subtracting Scarab, Map Device, and Chisel costs to compute True Net Profit, True Net Div/hr, and ROI %.' },
      { tag: 'Added', text: 'Loot Filter & Stash Regex Sync modal in Squad Wishlists generating ready to paste Neversink/FilterBlade sound highlight rules and <=250 char dump tab Regex strings.' },
      { tag: 'Added', text: 'Live Boss Rush & Invitation Tracker widget in Map Tracker detecting Shaper/Elder Guardians, Conquerors, Maven Invitations, Eater/Exarch, and T17 bosses.' },
      { tag: 'Added', text: 'Campaign Speedrun Split Comparator in Map Tracker comparing Act 1 to 10 Client.txt milestones against saved Personal Bests with green/red LiveSplit deltas.' },
      { tag: 'Added', text: 'Sanctum, Heist & Delve Deep Trackers widget in Map Tracker summarizing wings, rooms, avg duration, pace/hr, and survival rate.' }
    ]
  },
  {
    id: 'rel-2026-11-24-roadmap-phase-a',
    version: 'v3.37.0',
    title: 'Roadmap Phase A: Live PoB XML Export, Gem Level & Quality Audit, One Click Build Upgrade Advisor & Side by Side Passive Tree Diff Viewer',
    dateEst: 'Nov 24, 2026 • 8:20 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Phase A Shipped',
    summary: 'Completed all 4 items in Roadmap Phase A (Deeper Character & Build Tools): 1 click Path of Building import string export directly from any synced Character Armory snapshot, automatic Gem Level & Quality Audit, ranked One Click Build Upgrade Advisor, and a Side by Side Character & Passive Tree Diff Viewer with Gold/Cyan/Purple pathing overlays.',
    changes: [
      { tag: 'Added', text: 'Live PoB XML Export (Copy PoB Code) inside Character Armory serializing character class, level, equipped items, sockets, gems, and passive tree hashes into a valid Path of Building import string.' },
      { tag: 'Added', text: 'Gem Level & Quality Audit widget scanning all socketed gems to flag Lv 20 GCP vendor recipes, 20/20 Vaal/Double Corrupt candidates, and Exceptional/Awakened gem pushes.' },
      { tag: 'Added', text: 'One Click Build Upgrade Advisor auditing every gear slot for missing Eldritch implicits, un-anointed Amulets, low life rolls, open crafting bench affixes, and uncapped resistances.' },
      { tag: 'Added', text: 'Side by Side Character & Passive Tree Diff Viewer comparing vitals, Keystones, gear slots, and color coded passive tree pathing against any alt or Private League squadmate.' }
    ]
  },
  {
    id: 'rel-2026-11-24-unified-cockpit',
    version: 'v3.36.0',
    title: 'Unified Farming Cockpit: Linked Strategy Profiles, Shareable Atlas Trees, Active Character Context, Armory Workspace Grid & Gear Hole Detector',
    dateEst: 'Nov 24, 2026 • 7:35 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Unified Cockpit',
    summary: 'Stitched Character Armory, Map Tracker, Atlas Skill Tree Planner, and Asset Tracker into one cohesive loop: linked Strategy Profiles, shareable Atlas Tree links & Discord/Root summaries, live Active Character context in the Sidebar & Map Tracker, draggable Armory workspace grid, and live Gear Hole Detector with 1 click Crafting Bench & Regex Studio jumps.',
    changes: [
      { tag: 'Added', text: 'Shareable Atlas Skill Tree links (?atlas=...), 1 click Import code loader, and formatted Discord / Root summary copy inside Atlas Skill Tree Planner.' },
      { tag: 'Added', text: 'Linked Strategy Profiles connecting saved Atlas Trees, Map Tracker sessions, and Asset Tracker farming tags automatically across tools.' },
      { tag: 'Added', text: 'Active Character context pill in the Sidebar synced from Character Armory and stamped automatically onto saved Map Tracker sessions.' },
      { tag: 'Added', text: 'Ported the collapsible, drag and drop, resizable ToolWidgetGrid into Character Armory alongside a live Gear Hole Detector linking straight to Crafting Bench and Regex Studio.' }
    ]
  },
  {
    id: 'rel-2026-11-24-atlas-planner-and-asset-grid',
    version: 'v3.35.0',
    title: 'Interactive Atlas Skill Tree Planner, Draggable Asset Tracker Grid, Non Password Session Inputs & Roadmap Cleanup',
    dateEst: 'Nov 24, 2026 • 5:20 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Atlas Planner & Grid',
    summary: 'Launched the Interactive Atlas Skill Tree Planner inside Map Tracker using official GGG atlas-skilltree-export data, ported the draggable resizable ToolWidgetGrid into Asset Tracker, fixed POESESSID inputs so browsers stop treating them as password fields, and finished removing internal database jargon from Changelog & Planned Roadmap.',
    changes: [
      { tag: 'Added', text: 'Interactive Atlas Skill Tree Planner in Map Tracker: click nodes to allocate up to 132 points, zoom, pan, highlight mechanics (Essence, Harvest, Scarab, etc.), maximize fullscreen, and save/switch multiple named Atlas trees to Cloud.' },
      { tag: 'Improved', text: 'Ported the collapsible, drag and drop, resizable ToolWidgetGrid (2x2, 3 Col, 4x2, Full presets) into Asset Tracker across Wealth & Pace, Breakdown, Visual Analytics, and Synced Stash Workspace.' },
      { tag: 'Fixed', text: 'Converted all POESESSID inputs to masked non password text fields with autofill suppression so Chrome, Brave, and password managers never prompt to save or suggest a password.' },
      { tag: 'Improved', text: 'Removed all remaining internal database jargon from Planned Roadmap and Changelog entries.' }
    ]
  },
  {
    id: 'rel-2026-11-24-official-tree-and-grid',
    version: 'v3.34.1',
    title: 'Interactive Official PoE Passive Skill Tree, Draggable Map Tracker Workspace Grid & Unified POESESSID Sync',
    dateEst: 'Nov 24, 2026 • 5:10 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Armory & Maps Upgrade',
    summary: 'Upgraded Character Armory with an interactive zoom, pan, search, and fullscreen canvas powered by official GGG skilltree-export data, redesigned Map Tracker into a collapsible drag and drop resizable workspace grid, fixed unified POESESSID sharing across all tools with a permanent one time disclaimer, and cleared the sticky Armory search input.',
    changes: [
      { tag: 'Added', text: 'Interactive Official PoE Passive Skill Tree canvas in Character Armory with mouse wheel zoom, drag to pan, live node search highlighting, rich stat hover tooltips, Focus Allocated, and fullscreen Maximize.' },
      { tag: 'Added', text: 'Reusable ToolWidgetGrid on Map Tracker: every section can now be collapsed or expanded, drag and drop reordered, resized (1/4, 1/3, 1/2, 2/3, Full), or snapped to 2x2, 3 Col, 4x2, and Full presets.' },
      { tag: 'Fixed', text: 'Unified POESESSID browser storage across Tool Setup, Asset Tracker, Character Armory, and Map Tracker so entering your session once retains access for 30 days across every tool, and made the POESESSID disclaimer permanent once dismissed.' },
      { tag: 'Fixed', text: 'Cleared the Character Armory search box by default so your own handle no longer sticks inside the Inspect @Handle input.' },
      { tag: 'Improved', text: 'Removed redundant inline setup steps from Map Tracker in favor of a compact Client.txt action bar + Tool Setup button.' }
    ]
  },
  {
    id: 'rel-2026-11-24-unified-tool-setup',
    version: 'v3.34.0',
    title: 'Unified Tool Setup Wizard, Asset Tracker Fix, Guild Stash Scanner Removal & Tool Data Reset',
    dateEst: 'Nov 24, 2026 • 3:30 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Unified Setup',
    summary: 'Launched a guided 3 step Unified Tool Setup modal for opting into Asset Tracker, Character Armory, Map Tracker, and Builds Hub in one place, fixed Asset Tracker silently returning 0 items on GGG auth errors, removed the Private League Guild Stash Scanner, purged legacy tool data from before 12:00 PM EST, and replaced internal database jargon across player facing views.',
    changes: [
      { tag: 'Added', text: 'Unified Tool Setup Wizard accessible from the sidebar under Tools: opt in or out of Asset Tracker, Character Armory, Map Tracker, and Builds Hub, review what data is collected, test your GGG POESESSID connection, and link Client.txt in one clean flow.' },
      { tag: 'Fixed', text: 'Fixed Asset Tracker stash snapshot endpoint silently returning 0 items on GGG HTTP 401/403/404 responses; now automatically retries # to dash account formatting and surfaces clear session errors.' },
      { tag: 'Removed', text: 'Removed the Private League Guild Stash Scanner UI and backend route from Asset Tracker to keep stash tracking focused on personal farming.' },
      { tag: 'Improved', text: 'Purged all pre Nov 24 12:00 PM EST saved data in Asset Tracker, Map Tracker, and Character Armory with a dismissible sitewide reset banner prompting exiles to resync.' },
      { tag: 'Improved', text: 'Cleaned up player facing labels across Armory, Build Doctor (Armory Audit), Defenses, Profile (Armory Snapshot), and Analytics by removing internal database jargon.' }
    ]
  },
  {
    id: 'rel-2026-11-24-profile-polish',
    version: 'v3.33.1',
    title: 'Unified Exile Passport, Circular Social Icons (Root, Discord, Twitch, YouTube) & Map Tracker Toolkit Migration',
    dateEst: 'Nov 24, 2026 • 1:35 PM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Profile & UX Polish',
    summary: 'Condensed Cross Game Profile Scope and Multi League Career Passport into one unified Exile Passport, upgraded Profile social actions to circular Root, Discord, Twitch, and YouTube buttons, and moved the Map Regex Builder & Session Scratchpad directly into Map Tracker.',
    changes: [
      { tag: 'Improved', text: 'Merged Cross Game Profile Scope and Multi League Career Passport into a single unified Exile Passport inside the Exile Profile hero card with 6 non overlapping lifetime PoE 1 & PoE 2 metric tiles.' },
      { tag: 'Added', text: 'Circular Root App, Discord, Twitch, and YouTube icon buttons on the Exile Profile header with dedicated Discord URL and YouTube Channel URL fields in Edit Profile.' },
      { tag: 'Improved', text: 'Moved Map Regex Builder and Session Scratchpad out of Exile Profile into a dedicated collapsible Mapping Toolkit section inside Map Tracker with automatic Cloud + localStorage sync.' }
    ]
  },
  {
    id: 'rel-2026-11-24-d1-integrations-phase2',
    version: 'v3.33.0',
    title: 'Armory Cross Site Integrations: Roster Inspect, Wishlist Already Equipped, Armory Audit, Builds Hub Publish & Ctrl+K Dark Mode Fix',
    dateEst: 'Nov 24, 2026 • 7:55 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Wired the Character Armory across every major module on Exile SSF: 1 click Roster Inspect, Wishlist Already Equipped detection, Armory Audit in PoB Build Doctor & Defense EHP live audits, 1 click Publish to Builds Hub, Hall of Fame & Wealth Ladder Character Hover Cards, plus a dark theme fix for the Ctrl+K Quick Finder modal.',
    changes: [
      { tag: 'Added', text: 'Private League Roster 1 click Armory inspect buttons and live Character Hover Cards showing Ascendancy, Level, headline gear icons, and allocated Keystones.' },
      { tag: 'Added', text: 'Squad Wishlists Already Equipped detector automatically cross checking your open wishlist requests against synced character gear and socketed gems with 1 click Mark Acquired.' },
      { tag: 'Added', text: 'Armory Audit inside PoB Build Doctor and 1 click Load From Armory inside Defense Mechanics EHP Calculator pulling live character stats directly from Cloud.' },
      { tag: 'Added', text: '1 click Publish to Builds Hub inside Character Armory converting any synced character into a live Markdown community showcase guide.' },
      { tag: 'Added', text: 'Cached Character Hover Preview Cards on Hall of Fame League Firsts and Wealth Ladder podium & standings.' },
      { tag: 'Fixed', text: 'Fixed white background / unreadable text styling bug in the Ctrl+K Quick Finder (DualLinkModal) and wired Escape key dismissal.' }
    ]
  },
  {
    id: 'rel-2026-11-24-armory-phase1',
    version: 'v3.32.0',
    title: 'Dedicated Character Armory (/armory), Multi League Career Passport, Mobile Bottom Sheet Tooltips & Hover Prefetching',
    dateEst: 'Nov 24, 2026 • 7:10 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Promoted the Character Paperdoll & Passive Tree into a dedicated first class Character Armory tool with shareable deep link URLs (/armory/:handle/:char), cut Exile Profile bundle weight by 46% with a new Executive Snapshot Card & Multi League Career Passport, added touch friendly mobile bottom sheet item tooltips, and wired Sidebar hover chunk prefetching.',
    changes: [
      { tag: 'Added', text: 'Dedicated Character Armory view (/armory, /armory/:handle, /armory/:handle/:charName) under Sidebar Tools with global @Handle lookup, 1 click squad roster switcher chips, and shareable Armory URLs with Cloudflare Worker OpenGraph SEO metadata.' },
      { tag: 'Added', text: 'Multi League Historical Career Passport on every Exile Profile aggregating lifetime characters, peak level, synced gear snapshots, verified vouches, farming runs, and total Honor across PoE 1 & PoE 2.' },
      { tag: 'Added', text: 'Auto touch detection on mobile and tablet viewports (< 768px) rendering a smooth bottom sheet item inspector drawer when tapping any gear, flask, or jewel slot.' },
      { tag: 'Improved', text: 'Replaced the heavy inline paperdoll on Exile Profiles with a fast Executive Character Armory Snapshot card and 1 click Armory buttons on every character row, cutting ExileProfilePage bundle size from 102.7 kB down to 55.9 kB.' },
      { tag: 'Improved', text: 'Added Sidebar hover chunk prefetching on desktop navigation links for near instant 0ms lazy route transitions.' }
    ]
  },
  {
    id: 'rel-2026-11-24-character-engine',
    version: 'v3.31.0',
    title: 'Interactive PoE Character Inspection Engine, poe.ninja Style Passive Tree & Jewels, Universal Non Admin Cloud Sync & Asset Tracker Gear Net Worth',
    dateEst: 'Nov 24, 2026 • 3:15 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Full interactive character inspection suite featuring an interactive passive skill tree with Ascendancy, Keystones, and Masteries; poe.ninja style Cluster, Base, and Abyss Jewels; in game hover tooltips with explicit Implicit/Prefix/Suffix affix tier badges; live gear and socketed gem net worth inclusion in Asset Tracker; universal signed session cookies for non admin accounts; and customizable Community Hub & Global Chat per league.',
    changes: [
      { tag: 'Added', text: 'poe.ninja style Cluster, Base, and Abyss Jewel inspector displaying full jewel mod rolls, jewel sockets, and cluster passives directly on character profiles.' },
      { tag: 'Added', text: 'Interactive toggleable Passive Skill Tree visualizer on Exile Profiles with Ascendancy nodes, allocated Keystones, Masteries, and socketed skill gem setups.' },
      { tag: 'Added', text: 'In game hover item tooltips with Side Panel toggle and explicit Implicit, Prefix, and Suffix tier affix badges for authentic Path of Exile gear inspecting.' },
      { tag: 'Added', text: 'Character equipment and socketed gems now factor directly into Asset Tracker stash snapshots and net worth calculations.' },
      { tag: 'Added', text: 'Universal Cloud session sync for non admin exiles, wiring App & Google login, registration, and token renewals to signed exile_session cookies.' },
      { tag: 'Added', text: 'Per league customizable Community Hub and Global Chat with leadership cards positioned prominently above onboarding.' },
      { tag: 'Added', text: '7 Character Armory cross site integrations added to the permanent Planned Roadmap (24 items total).' },
      { tag: 'Improved', text: 'Profile remembers last opened character across visits, and utility controls (Tooltip Mode, Refresh Gear, GGG Sync) are tucked inside a clean Setup dropdown.' },
      { tag: 'Improved', text: 'Removed colored outlines around character equipment, flask, and jewel slots for a cleaner, modern poe.ninja style visual aesthetic.' },
      { tag: 'Fixed', text: 'Resolved case sensitive cloud map session persistence and fixed GGG item stats and socket links parsing.' }
    ]
  },
  {
    id: 'rel-2026-11-23-paperdoll-telemetry',
    version: 'v3.30.10',
    title: 'PoE Character Paperdoll Inventory, Guild Stash Wishlist Scanner, Auto Voidstone Sync & Client.txt Proof Capture',
    dateEst: 'Nov 23, 2026 • 12:45 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Launched an authentic Path of Exile Character Equipment Paperdoll with Character Selector on Exile Profiles, added a Private League Guild Stash Scanner with 1 click +5 Honor Wishlist fulfillment, wired Auto Voidstone Sync on Atlas Tracker, and expanded Client.txt telemetry with a GSF Trade & Whisper Counter and Automatic League Firsts Proof Capture.',
    changes: [
      { tag: 'Added', text: 'Authentic Path of Exile Character Equipment & Inventory Paperdoll on Exile Profiles with Weapon Set I/II toggle, all 12 gear slots + 5 Flasks, socket & link overlays, live hover/click item mod & socketed gem inspector, Character Selector, Cloud snapshot persistence, and 1 click push of live gear vitals into Defense Mechanics EHP Calculator.' },
      { tag: 'Added', text: 'Private League Guild Stash Scanner inside Asset Tracker (/api/farming/guild-stash) scanning up to 8 GSF Guild Stash tabs and highlighting every item matching a squadmate\'s open Wishlist.' },
      { tag: 'Improved', text: 'Auto Wishlist Fulfillment Detector in Asset Tracker now awards +5 Honor on 1 click Mark Found (+5 Honor) from both personal stash syncs and Guild Stash scans.' },
      { tag: 'Added', text: 'Auto Sync Voidstones button inside Atlas Tracker reading your synced character\'s Voidstones directly to auto check Exarch, Eater, Maven, and Uber Elder milestones.' },
      { tag: 'Added', text: 'Live GSF Trade & Whisper Counter inside Map Tracker parsing @From / @To whispers and Trade accepted events from local Client.txt to separate Active GSF Trading Time from AFK Hideout Time.' },
      { tag: 'Added', text: 'Automatic League Firsts Proof Capture inside Map Tracker detecting Level 90/95/100 dings and Pinnacle Boss encounters with exact timestamps and a 1 click Claim on Hall of Fame button.' }
    ]
  },
  {
    id: 'rel-2026-11-22-governance',
    version: 'v3.30.9',
    title: 'Macro Site Super Admin Console, Sitewide Notice Banners & Per League Host/Moderator Governance',
    dateEst: 'Nov 22, 2026 • 6:50 PM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Governance & Admin',
    summary: 'Separated global platform administration (/admin) from per league moderation (/league/:id/manage), launched a sitewide broadcast banner manager for holidays and maintenance, and added per league Host Admin + up to 3 Moderators with granular permissions and public contact cards.',
    changes: [
      { tag: 'Added', text: 'Macro Site Super Admin Console (/admin) showing platform wide live metrics across ALL hosted private leagues, a searchable All Private Leagues Manager (Feature, Archive, Reassign Host), KV Edge Cache force refreshes, and global Community Feedback triage & deletion.' },
      { tag: 'Added', text: 'Sitewide Broadcast Banner system (/api/site-banner + SiteNoticeBanner) letting Site Admin publish custom dismissible banners across all pages with 5 themes (Info, Maintenance, Event, Urgent, Holiday) and optional CTA links.' },
      { tag: 'Added', text: 'Per League Management Console (/league/:id/manage) visible only to each league\'s Host Admin, nominated Moderators, or Site Super Admin, housing that league\'s health, exports, ladder sync, awards, announcements, per league Webhook, and Staff Manager.' },
      { tag: 'Added', text: 'Up to 3 Moderators per private league nominated by the League Host with per moderator permission toggles (Edit Webhook, Edit Banner & Links, Grant Event Awards, Post Announcements, Manage Roster, Manage Wishlists).' },
      { tag: 'Added', text: 'Public League Leadership & Contact Team card on every league\'s Command Center displaying the Host Admin and Moderators with 1 click Root, Discord, Email (mailto), and Exile Profile contact buttons.' }
    ]
  },
  {
    id: 'rel-2026-11-22-wealth-ladder',
    version: 'v3.30.8',
    title: 'Opt In Hall of Fame Wealth Ladder, PoE Wiki Item Links, Header Reorganization & Tool Guides',
    dateEst: 'Nov 22, 2026 • 5:50 PM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Enhancement & QoL',
    summary: 'Launched the Opt In Wealth & Pace Ladder on Hall of Fame pulling live Asset Tracker and Map Tracker telemetry, made every item name clickable to PoE Wiki, reorganized Asset Tracker header controls, and added What Is This guides to Map Tracker and Builds Hub.',
    changes: [
      { tag: 'Added', text: 'Opt In Wealth & Pace Ladder on Hall of Fame (/league/:id/hall-of-fame) featuring Gold/Silver/Bronze podium cards, Headline Jackpot Drops with official artwork, inline SVG wealth sparklines, sortable Net Worth / Div per hr / Maps / S Tier / XP per hr standings, and 1 click opt in controls (/api/farming/wealth-ladder).' },
      { tag: 'Added', text: 'Clickable PoE Wiki links on every item name across Asset Tracker (Table & Grid views) and Wealth Analytics Top 12 Assets opening poewiki.net or poe2wiki.net in a new tab.' },
      { tag: 'Added', text: 'Collapsible "What Is This?" onboarding guides on Map Tracker and Builds Hub, plus a complete 4 card guide update on Asset Tracker.' },
      { tag: 'Improved', text: 'Reorganized Asset Tracker header: Audio Chime and Notifications moved to top right; Save Cloud, Export .xlsx, and Focus Mode aligned right below them; Setup (renamed from Setup & Session ID), SSF Utility / poe.ninja toggle, Weights, Wealth & Pace Analytics, and Join Wealth Ladder aligned left.' }
    ]
  },
  {
    id: 'rel-2026-11-22-wealth-analytics',
    version: 'v3.30.7',
    title: 'Full Page Wealth & Pace Analytics & Per League Cloud Sync',
    dateEst: 'Nov 22, 2026 • 5:00 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Launched a dedicated full page Wealth & Pace Analytics view (/assets/analytics) with backlinks to Asset Tracker and Exile Profiles, backed by per league Cloud storage.',
    changes: [
      { tag: 'Added', text: 'Full page Wealth & Pace Analytics dashboard (/assets/analytics) with 5 executive KPI cards, interactive full width Wealth Timeline (Live Checkpoints & Saved Sessions toggle), Category Breakdown donut + table, Top Yielding Tabs leaderboard, and Top 12 Most Valuable Assets showcase.' },
      { tag: 'Added', text: 'Per league Cloud snapshots (byLeague) inside /api/farming/stash-state so each league keeps its own persistent stash wealth timeline, tabs, and breakdown tied to your user profile.' },
      { tag: 'Added', text: 'Direct Full Analytics buttons inside Asset Tracker header and Analytics Deck, plus Back to Asset Tracker and Exile Profile backlinks on the full page view.' },
      { tag: 'Improved', text: 'Hardened Cloudflare Worker HMAC session signing to strictly require encrypted SESSION_SECRET with zero public repo fallback.' }
    ]
  },
  {
    id: 'rel-2026-11-22-audit',
    version: 'v3.30.6',
    title: 'Site Wide Audit Upgrades: Wishlist Autocomplete, Fixed .xlsx Export, Caching & PoE 2 Presets',
    dateEst: 'Nov 22, 2026 • 4:30 PM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Performance & Audit',
    summary: 'Migrated poe.ninja economy APIs to live /poe1/api/economy routes, fixed Export Live League Workbook (.xlsx), added live 3,541 item autocomplete with icon previews on Wishlists, hardened Worker CORS scoping, and trimmed unused font & dead component overhead.',
    changes: [
      { tag: 'Added', text: 'Live 3,541 item autocomplete with official web.poecdn.com artwork previews inside the Add Wanted Item modal on Wishlists.' },
      { tag: 'Added', text: 'Dedicated PoE 2 mapping strategy presets (Waystones T1 to T15, Tower + Tablet Farm, Breach + Delirium, Trial of Sekhemas / Chaos, Pinnacle Bossing) in Map Tracker.' },
      { tag: 'Added', text: 'Modular OpenGraph SEO route handler (worker/routes/seo.ts) covering /maps, /sabrewulf, /feedback, /league/:id/mechanics, and /league/:id/hall-of-fame.' },
      { tag: 'Improved', text: 'Added lightweight ?scope=icons API mode, 30 minute sessionStorage caching on Wishlists, and public edge Cache Control headers on read only endpoints to cut Wishlist load transfer by ~65%.' },
      { tag: 'Improved', text: 'Replaced module level mutable CORS_HEADERS in worker/index.ts with request scoped headers to eliminate edge concurrency bleed, and removed unused Orbitron and Poppins Google Fonts.' },
      { tag: 'Fixed', text: 'Fixed Export Live League Workbook (.xlsx) by stripping invalid XML control characters, adding ZIP store fallback if deflate fails, delaying blob URL revocation, and displaying explicit download status banners.' },
      { tag: 'Fixed', text: 'Migrated poe.ninja API fetches to /poe1/api/data/index-state and /poe1/api/economy endpoints (restoring 10,381 Covens prices and 3,541 item icons) and deduplicated FARM VIEW character filter chips.' },
      { tag: 'Removed', text: 'Removed redundant Squad Bounty & Wishlist Fulfillment Heroes banner from Wishlists and deleted 4 orphaned legacy component files.' }
    ]
  },
  {
    id: 'rel-2026-11-22-changelog',
    version: 'v3.30.5',
    title: 'Changelog & Feedback Hub Redesign & Complete Release History',
    dateEst: 'Nov 22, 2026 • 3:30 PM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Changelog Hub',
    summary: 'Redesigned the Feedback page into a Patch Notes style Changelog & Feedback hub with complete timestamped release history going all the way back to the Nov 1, 2026 initial launch, and removed all fake seeded feedback entries.',
    changes: [
      { tag: 'Added', text: 'Patch Notes style Changelog & Feedback hub (/feedback) featuring a release dropdown, previous/next stepper, full timeline toggle, search filter, and EST release timestamps.' },
      { tag: 'Added', text: 'Backfilled complete site release history from the Nov 1, 2026 initial launch through all 3.30 Covens of Umbra upgrades.' },
      { tag: 'Improved', text: 'Updated Sidebar navigation label and page header to Changelog & Feedback and refreshed GitHub README documentation.' },
      { tag: 'Removed', text: 'Removed all fake seeded placeholder feedback posts and fake upvotes from client defaults and Cloud.' }
    ]
  },
  {
    id: 'rel-2026-11-22-pm',
    version: 'v3.30.4',
    title: 'Private League Hub Overhaul, Dedicated Mechanics Matrix & Wishlist Icons',
    dateEst: 'Nov 22, 2026 • 3:05 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Separated Atlas Mechanics and Hall of Fame into dedicated Private League Hub pages, added automatic 12 hour ladder sync, and brought official Path of Exile item icons onto Wishlist cards.',
    changes: [
      { tag: 'Added', text: 'Dedicated Mechanics tab inside Private League Hub covering all 25 Atlas & Endgame mechanics (including Bestiary, Abyss, Beyond, Torment, Settlers, and more) with 1 click Claim / Drop lane syncing to Cloud.' },
      { tag: 'Added', text: 'Dedicated Hall of Fame tab right after Roster for League Firsts milestones.' },
      { tag: 'Added', text: 'Official Path of Exile item icons in the top right of Wishlist cards powered by live poe.ninja CDN icon mapping.' },
      { tag: 'Added', text: 'Embedded ExileCon 2026 Keynote and 3.30 Covens of Umbra Launch videos directly on the Command Center.' },
      { tag: 'Improved', text: 'Roster tab now focuses exclusively on current league players and characters, with automatic 12 hour official PoE ladder syncing until league expiration.' },
      { tag: 'Removed', text: 'Removed expired launch countdown clocks on Command Center and redundant "X Player Needs" pills on Wishlist cards.' }
    ]
  },
  {
    id: 'rel-2026-11-22-mid',
    version: 'v3.30.3',
    title: 'Asset Tracker 18 Slot Baseline, New Map Tracker & Live GGG XP/hr Telemetry',
    dateEst: 'Nov 22, 2026 • 2:20 PM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Tooling Expansion',
    summary: 'Split mapping telemetry into its own dedicated Map Tracker page with realtime Client.txt watching and live GGG XP/hr polling, while upgrading Asset Tracker with standardized 18 slot tab mapping and pure SVG charts.',
    changes: [
      { tag: 'Added', text: 'New dedicated Map Tracker page (/maps) with a custom Start Date calendar modal, 3 step Client.txt live watch guide, per map duration, hideout downtime %, death tracking, and Timekeeper Map Device speedrun callout.' },
      { tag: 'Added', text: 'Automatic GGG character experience polling (/api/farming/character-xp) grouped by league for real XP/hr timelines and Atlas strategy speed comparisons.' },
      { tag: 'Added', text: '18 Slot Canonical Tab Mapper in Asset Tracker (12 specialty tabs + Levelling Items Quad + Dump 1 to 5) with Auto Match, Not Owned omission, and Maps / Uniques API notice.' },
      { tag: 'Added', text: '3 pure SVG Asset Tracker charts: Interactive Wealth Timeline, Category Share Donut, and Top Yielding Tabs.' },
      { tag: 'Added', text: 'Sabrewulf.net interactive Crafting Bench portal under External Databases and Tools Directory.' },
      { tag: 'Improved', text: 'Opt in localStorage POESESSID persistence, 30 day disclaimer memory, prominent Setup & Session ID button, and wall clock background safe 15m/30m/60m auto sync.' },
      { tag: 'Improved', text: 'Deep sorting and filtering for Gems (Level, Quality, Transfigured, Exceptional, Vaal, Awakened), Flasks (Quality, iLvl), Div Cards (Full Stacks Ready), Uniques (6 Links), Essences, Maps, and Gear.' },
      { tag: 'Improved', text: 'Renamed Farming & Drops to Asset Tracker across UI and codebase, reorganized Sidebar into Tools and Mechanics & Formulas, and unified font-cinzel headers site wide.' },
      { tag: 'Removed', text: 'Removed obsolete Destructive Play preset and replaced with Campaign, Alch & Go White/Yellow/Red Maps.' }
    ]
  },
  {
    id: 'rel-2026-11-22-am',
    version: 'v3.30.2',
    title: 'Unified Builds Hub, Live pobb.in Build Doctor & 13 Tool Cloud Sync Upgrade',
    dateEst: 'Nov 22, 2026 • 1:15 PM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Builds & Guides',
    summary: 'Condensed Community Guides and SSF Starters into one vetted Builds Hub with live Mobalytics and Maxroll pulling, upgraded PoB Build Doctor to sync straight into your League Roster, and connected all 13 compendium tools to Cloud.',
    changes: [
      { tag: 'Added', text: 'Live pobb.in and pastebin.com URL resolver in PoB Build Doctor plus 1 click Sync to Private League Roster (Main or Alt) and Parsed Character Vitals strip.' },
      { tag: 'Added', text: 'Live Mobalytics and Maxroll.gg build guide puller (/api/builds/external) for both PoE 1 and PoE 2.' },
      { tag: 'Added', text: 'Cloud user_tool_state cloud sync powering saved Regex Presets, Crafting Bench unlock checklists, Atlas Voidstone tracker, Campaign & Lab progress, and pinned Tools Directory favorites.' },
      { tag: 'Added', text: '1 click Load My League PoB Stats inside the Defense Mechanics interactive EHP Calculator.' },
      { tag: 'Improved', text: 'Consolidated PoE Wiki, PoEDB, and PoE Ninja portals with dynamic My Character & Wishlist quick lookup chips and fixed stale Settlers URLs to current challenge league.' },
      { tag: 'Fixed', text: 'Moved the Sidebar collapse toggle inside the header to prevent full screen clipping, normalized NZDT/NZST timezone labels, and reset seeded fake likes and ratings on build guides.' }
    ]
  },
  {
    id: 'rel-2026-11-22-early',
    version: 'v3.30.1',
    title: 'Global Session Security Gate, Privacy Policy, Cloud Stash Sync & SSF Weights',
    dateEst: 'Nov 22, 2026 • 3:45 AM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Security & Weights',
    summary: 'Hardened all state changing API endpoints with signed exile_session verification, published the Privacy Policy, added cross device Cloud stash persistence, and introduced editable SSF Utility weights.',
    changes: [
      { tag: 'Added', text: 'Global exile_session mutation gate enforcing verified session cookies and owner/admin checks across all POST, PUT, and DELETE Worker routes.' },
      { tag: 'Added', text: 'Dedicated Privacy Policy page (/privacy) linked from the Sidebar footer, live per tab scanning progress bar, and explicit DEMO DATA preview banner.' },
      { tag: 'Added', text: 'Cloud stash persistence across devices, transparent editable SSF Utility Weights drawer anchored to poe.ninja Chaos pricing, desktop drop notifications, and Exile Profile Farming Trophy Case.' },
      { tag: 'Added', text: 'Unique and Map stash tab API 0 visibility badges, EST post and edit timestamps on Official Patch Notes, and live GGG NZT + Local Timezone clock in Sidebar.' },
      { tag: 'Fixed', text: 'Fixed Free Stash share endpoint routing (/api/stash-drops) and synced account tag mapping.' },
      { tag: 'Removed', text: 'Removed legacy SSF Progress bar from the Sidebar.' }
    ]
  },
  {
    id: 'rel-2026-11-21-late',
    version: 'v3.30.0',
    title: 'Asset Tracker Launch, Regex Studio for PoE 1 & PoE 2 & Live GGG Patch Notes',
    dateEst: 'Nov 21, 2026 • 11:55 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Launched the original stateless Stash & Client.txt Farming Tracker, Regex Studio for PoE 1 & PoE 2, live GGG Patch Notes reader, and deployment resilient error recovery.',
    changes: [
      { tag: 'Added', text: 'Launched Farming & Drop Tracker with stateless dump tab diffing, Client.txt auto watcher (15s polling, live zone badge, Steam & Standalone path helpers), Focus Mode, sparkline chart, Direct Browser JSON fallback, xlsx export, and Private League wishlist drop matcher.' },
      { tag: 'Added', text: 'Launched Regex Studio (/regex) powered by poe.re and poe2.re with saved personal presets and full PoE 2 sidebar parity.' },
      { tag: 'Added', text: 'Launched live GGG Official Patch Notes (/patch-notes) with grouped expansion dropdown and clean forum thread parser.' },
      { tag: 'Added', text: 'Top level Error Boundary and automatic chunk reload recovery to eliminate blank screens after new deployments.' },
      { tag: 'Improved', text: 'Modernized Vendor Formulas, Defenses, and Offenses for PoE 1 and PoE 2, upgraded Bounties command ribbon, and promoted Cheat Sheets and Crafting Bench to the Mechanics sidebar.' },
      { tag: 'Removed', text: 'Removed the initial 500 Honor Points gate on stash tracking and replaced it with an explicit POESESSID security disclaimer.' }
    ]
  },
  {
    id: 'rel-2026-11-21-eve',
    version: 'v3.29.8',
    title: 'Security Hardening, Universal PoE 1 & PoE 2 Homepage, Google Sheets & Profile Studio',
    dateEst: 'Nov 21, 2026 • 10:50 PM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Security Hardening',
    summary: 'Upgraded authentication to HttpOnly HMAC sessions, redesigned the homepage as a universal PoE 1 & PoE 2 hub, and added Google Sheets export/ingestion plus Profile Studio.',
    changes: [
      { tag: 'Added', text: 'HttpOnly HMAC session cookies, server side admin authentication, strict CORS, SSRF guards, and locked down public account endpoints.' },
      { tag: 'Added', text: 'Google Sheets export & ingestion with Starter Sheet template, Profile Studio with automatic Imgur avatar normalization, collapsible Sidebar, and upgraded Invite Hub.' },
      { tag: 'Improved', text: 'Rewrote homepage to showcase universal PoE 1 & PoE 2 Private League Hub and SSF/GSF toolkit, added cross game Exile Profiles, and compacted Private League Hub header so league cards appear above the fold.' }
    ]
  },
  {
    id: 'rel-2026-11-21-am',
    version: 'v3.29.7',
    title: 'Cloud SQL Architecture, Live League Feed, Exile Profiles & Root Webhooks',
    dateEst: 'Nov 21, 2026 • 4:45 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Migrated multiplayer data to a 16 table Cloud SQL database with PBKDF2 authentication, launched Exile Profiles and Live League Feed, and wired up Root webhooks and cron ladder syncing.',
    changes: [
      { tag: 'Added', text: 'Migrated core storage to 16 table Cloud SQL architecture with PBKDF2 salted password hashing.' },
      { tag: 'Added', text: 'Dedicated Exile Profile pages with Honor History ledgers, clickable profile handles app wide, linked avatars, and 3.30 Witch league achievements.' },
      { tag: 'Added', text: 'Live League Feed with comments, mentions filter, unread badge, honor credits, and numeric timestamp sorting.' },
      { tag: 'Added', text: 'Root server webhook alerts, top bar notification bell, admin host awards, automated 10 minute ladder cron sync, Wishlist Loot Filter Generator, Boss Carries & Vouches, and PWA manifest.' },
      { tag: 'Improved', text: 'Awarded retroactive +5 Honor Points per squad item found and synchronized League Firsts Wall with active Roster characters.' }
    ]
  },
  {
    id: 'rel-2026-11-20-pm',
    version: 'v3.29.6',
    title: 'Squad Bounty Board, Modular Private League Tabs, Multi Character Roster & OpenGraph SEO',
    dateEst: 'Nov 21, 2026 • 1:30 AM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Bounties & Roster',
    summary: 'Launched the Squad Bounty Board, refactored Private League Hub into modular sub route tabs, added multi character tracking per account, and enabled dynamic Worker OpenGraph SEO.',
    changes: [
      { tag: 'Added', text: 'Dedicated Squad Bounty Board with wishlist loopbacks, incentivized rewards, and persistent cross league achievements.' },
      { tag: 'Added', text: 'Multi character tracking per account slot, character level wishlist filtering, expanded grouped Path of Exile item taxonomy (including Boss Fragments), and Drop Check modal.' },
      { tag: 'Added', text: 'Dynamic Cloudflare Worker OpenGraph metadata for every route and React.lazy code splitting.' },
      { tag: 'Improved', text: 'Modularized PrivateLeagueHubView into dedicated tab routes, isolated PoE 1 and PoE 2 active seasons, updated guides and recipes for 3.30 post launch patch notes, and optimized KV sync latency.' },
      { tag: 'Fixed', text: 'Fixed wishlist HAVE persistence, sorted acquired items to the end of the grid, and added admin roster management and member reassignment.' }
    ]
  },
  {
    id: 'rel-2026-11-11-am',
    version: 'v3.29.5',
    title: 'Private League Hub Directory, Live Cloudflare KV Multiplayer Sync & Guide Reader',
    dateEst: 'Nov 11, 2026 • 3:45 AM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Major Milestone',
    summary: 'Connected live Cloudflare KV edge storage for multiplayer roster and wishlist syncing, introduced the Private League Hub directory, and launched the full width secondary monitor guide reader.',
    changes: [
      { tag: 'Added', text: 'Private League Hub directory (/privateleaguehub) with shareable unique league routes, direct league invite modals, and fast join onboarding.' },
      { tag: 'Added', text: 'Cloudflare KV edge database synchronization broadcasting canonical squad wishlists and roster registrations live to all visitors.' },
      { tag: 'Added', text: 'Secondary monitor full width guide reader, full Markdown guide editor, search/class/sort filters, and Lightning Strike Slayer & Lightning Arrow Deadeye guides.' },
      { tag: 'Improved', text: 'Added Vaal Gem wishlist category, allowed requestors and admins to edit/delete wishlist requests, and updated outreach links to exilessf.app.' },
      { tag: 'Fixed', text: 'Resolved Google authentication issues and multi user roster persistence.' }
    ]
  },
  {
    id: 'rel-2026-11-02-auth',
    version: 'v1.1.0',
    title: 'Dedicated Auth Portals (/login, /register, /admin), SHA-256 Security & Unified Wishlists',
    dateEst: 'Nov 2, 2026 • 2:30 AM EST',
    isMajor: false,
    tier: 'minor',
    badge: 'Auth & Security',
    summary: 'Created dedicated, isolated authentication portals for /login, /register, and /admin, eliminated auto admin login on new devices, implemented client side SHA-256 admin password verification with 1 click Google account linking, and merged Who Needs This Item with Wishlists & Needs.',
    changes: [
      { tag: 'Added', text: 'Dedicated /login page supporting Google Auth and custom Exile SSF app username and password without admin prompts.' },
      { tag: 'Added', text: 'Dedicated /register page with a two step onboarding flow linking Path of Exile public profile URL, account name, IGN, primary contact channel, and starter ascendancy.' },
      { tag: 'Added', text: 'Dedicated /admin executive portal with browser side SHA-256 password verification and 1 click Google account linking.' },
      { tag: 'Added', text: 'Cryptographic SHA-256 utility in src/utils/crypto.ts ensuring zero plain text admin secrets exist in source code or git history.' },
      { tag: 'Improved', text: 'Unified "Who Needs This Item?" and "Wishlists & Needs" into a single comprehensive Squad Wishlist tab with By Item, By Player, and Table view modes.' },
      { tag: 'Fixed', text: 'Prevented new visitors from defaulting to the @Leuie host admin account on unauthenticated visits.' },
      { tag: 'Fixed', text: 'Simplified unauthenticated action buttons across sidebar and league headers to display strictly "Login".' }
    ]
  },
  {
    id: 'rel-2026-11-01-launch',
    version: 'v1.0.0',
    title: 'Initial Production Launch of Exile SSF Compendium, GSF Portal & Authentication',
    dateEst: 'Nov 1, 2026 • 10:45 PM EST',
    isMajor: true,
    tier: 'major',
    badge: 'Genesis Launch',
    summary: 'First production release of Exile SSF on exilessf.app featuring the SSF Compendium, Group Self Found (GSF) portal, guide ingestion engine, and secure account authentication.',
    changes: [
      { tag: 'Added', text: 'Launched Exile SSF (exilessf.app) on Cloudflare Workers with full SSF Compendium, GSF portal, guide ingestion engine, private league crowdfund ingestion, and community feedback hub.' },
      { tag: 'Added', text: 'Dedicated /login, /register, and /admin routes with Exile SSF app credentials and secure Google account linking.' },
      { tag: 'Added', text: 'Covens of Umbra hero artwork, Ravenwatch Root integration, collapsible navigation categories, and responsive gaming utility layout for desktop, tablet, and mobile.' },
      { tag: 'Fixed', text: 'Eliminated plain text secrets, prevented default admin auto login, and migrated SPA routing to native wrangler.jsonc static assets.' }
    ]
  }
];
