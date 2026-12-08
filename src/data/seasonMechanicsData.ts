// Comprehensive PoE 1 & PoE 2 Season / Expansion Mechanics Encyclopedia
// Used by the Navbar "Season Mechanics" mega-dropdown and SeasonMechanicsView page.

export type SeasonStatus = 'Current' | 'Core' | 'Reworked' | 'Legacy' | 'Upcoming';

export interface SeasonShowcaseHighlight {
  title: string;
  tag?: string;
  desc: string;
}

export interface SeasonShowcaseSection {
  id: string;
  badge: string;
  title: string;
  subtitle?: string;
  description: string;
  imageUrl?: string;
  highlights?: SeasonShowcaseHighlight[];
}

export interface SeasonMechanicEntry {
  id: string;
  game: 'poe1' | 'poe2';
  eraGroup: string;
  patch: string;
  name: string;
  dateRange: string;
  status: SeasonStatus;
  shortDesc: string;
  overview: string;
  keyRewards: string[];
  ssfTips: string;
  endgameBoss?: string;
  relatedTab?: { tabId: string; label: string };
  wikiSlug: string;
  announcementUrl?: string;
  heroBannerUrl?: string;
  logoUrl?: string;
  showcaseSections?: SeasonShowcaseSection[];
}

export const POE1_SEASON_MECHANICS: SeasonMechanicEntry[] = [
  // ---- COLUMN 1: 3.25 – 3.30 (MODERN ERA) ----
  {
    id: 'poe1-330-umbra',
    game: 'poe1',
    eraGroup: '3.25 – 3.30 (Modern Era)',
    patch: '3.30',
    name: 'Covens of Umbra',
    dateRange: 'Nov 13, 2026 – Present',
    status: 'Current',
    shortDesc: 'Wickerman Viscera borrowed-power slots & Umbra coven encounters',
    overview:
      'Active expansion introducing Wickerman Viscera equipment slots (Head, Torso, Upper Limb, Lower Limb) that grant borrowed-power affixes alongside Umbra coven map encounters.',
    keyRewards: ['Wickerman Viscera', 'Borrowed-Power Accuracy/Crit/Defense Mods', 'Coven Boss Drops'],
    ssfTips: 'Check your Character Armory Viscera tray early—filling all 4 Viscera slots solves huge early-map accuracy and resistance gaps.',
    endgameBoss: 'Umbra Coven Matriarchs',
    relatedTab: { tabId: 'armory', label: 'Inspect Viscera in Armory' },
    wikiSlug: 'Path_of_Exile'
  },
  {
    id: 'poe1-328-mirage',
    game: 'poe1',
    eraGroup: '3.25 – 3.30 (Modern Era)',
    patch: '3.28',
    name: 'Mirage',
    dateRange: 'Mar 6, 2026 – Nov 2026',
    status: 'Core',
    shortDesc: 'Mirage encounters, Atlas Scarab balance & endgame rewards',
    overview:
      'Modern expansion refining Atlas Scarab loops and introducing Mirage encounters with high-density reward caches.',
    keyRewards: ['Mirage Caches', 'High-Tier Scarabs', 'Endgame Currency Drops'],
    ssfTips: 'Pair Mirage encounters with your Atlas Tree Scarab nodes to sustain self-found crafting materials.',
    relatedTab: { tabId: 'atlas_planner', label: 'Open Atlas Planner' },
    wikiSlug: 'Version_3.28.0'
  },
  {
    id: 'poe1-327-keepers',
    game: 'poe1',
    eraGroup: '3.25 – 3.30 (Modern Era)',
    patch: '3.27',
    name: 'Keepers of the Flame',
    dateRange: 'Oct 31, 2025 – Mar 2026',
    status: 'Core',
    shortDesc: 'Flame Keeper encounters, ember crafting & pinnacle loot',
    overview:
      'Introduced Keepers of the Flame map encounters and targeted fire/ember reward chests with strong SSF crafting currency.',
    keyRewards: ['Flame Keeper Caches', 'Targeted Currency & Uniques', 'Endgame Crafting Bases'],
    ssfTips: 'Prioritize Flame Keeper encounters when farming early red maps for deterministic currency spikes.',
    relatedTab: { tabId: 'atlas', label: 'Atlas & Mapping Guide' },
    wikiSlug: 'Version_3.27.0'
  },
  {
    id: 'poe1-326-secrets',
    game: 'poe1',
    eraGroup: '3.25 – 3.30 (Modern Era)',
    patch: '3.26',
    name: 'Secrets of the Atlas',
    dateRange: 'Jun 13, 2025 – Oct 2025',
    status: 'Core',
    shortDesc: 'Memory strands, Runegrafts & new Atlas Pinnacle progression',
    overview:
      'Overhauled endgame Atlas memories, introduced Runegrafts (passive mastery replacements) and expanded pinnacle Atlas storylines.',
    keyRewards: ['Runegrafts', 'Memory-Stranded Bases', 'Pinnacle Boss Uniques'],
    ssfTips: 'Use Runegrafts to convert unused passive masteries into build-defining utility like Reservation or Suppression.',
    endgameBoss: 'Atlas Memory Pinnacles',
    relatedTab: { tabId: 'tattoos_runegrafts', label: 'Runegrafts Browser' },
    wikiSlug: 'Secrets_of_the_Atlas'
  },
  {
    id: 'poe1-325-settlers',
    game: 'poe1',
    eraGroup: '3.25 – 3.30 (Modern Era)',
    patch: '3.25',
    name: 'Settlers of Kalguur',
    dateRange: 'Jul 26, 2024 – Jun 2025',
    status: 'Core',
    shortDesc: 'Kingsmarch town, Currency Exchange, Recombinator & Runesmithing',
    overview:
      'Built the Kingsmarch port city with Gold-funded workers, shipping routes (Tattoos & Mirror Shards), passive Mappers, the Recombinator, and Faustus Currency Exchange.',
    keyRewards: ['Recombinator Crafting', 'Shipping Tattoos & Currency', 'Weapon Runesmithing Enchants', 'Passive Map Runners'],
    ssfTips: 'The Recombinator is one of the strongest SSF crafting tools ever added—combine two 2-mod fractured/alt-rolled bases into T1 endgame rares.',
    endgameBoss: 'Admiral Valerius / Sasan / Black Knight',
    relatedTab: { tabId: 'tattoos_runegrafts', label: 'Tattoos & Runegrafts' },
    wikiSlug: 'Settlers_of_Kalguur_league'
  },

  // ---- COLUMN 2: 3.17 – 3.24 (ATLAS ERA) ----
  {
    id: 'poe1-324-necropolis',
    game: 'poe1',
    eraGroup: '3.17 – 3.24 (Atlas Era)',
    patch: '3.24',
    name: 'Necropolis',
    dateRange: 'Mar 29, 2024 – Jul 23, 2024',
    status: 'Legacy',
    shortDesc: 'Lantern of Arimor pack mods, Allflames & Graveyard crafting',
    overview:
      'Let players rearrange monster pack modifiers with the Lantern of Arimor, slot Allflame Embers, and bury corpses in the Necropolis Graveyard to deterministically craft 6x T1 rares.',
    keyRewards: ['Graveyard Deterministic Crafts (Legacy)', 'Allflame Embers', 'Haunted Modifiers'],
    ssfTips: 'Legacy league mechanic—the Graveyard did not go core, though its Tier-17 map & Scarab overhaul remains the foundation of modern mapping.',
    wikiSlug: 'Necropolis_league'
  },
  {
    id: 'poe1-323-affliction',
    game: 'poe1',
    eraGroup: '3.17 – 3.24 (Atlas Era)',
    patch: '3.23',
    name: 'Affliction',
    dateRange: 'Dec 8, 2023 – Mar 26, 2024',
    status: 'Legacy',
    shortDesc: 'Viridian Wildwood wisps, Wildwood Ascendancies & Charms',
    overview:
      'Players entered the dark Viridian Wildwood to collect Primal, Vivid, and Wild wisps that massively empowered map monsters and loot, while unlocking 3 bonus Wildwood Ascendancies.',
    keyRewards: ['Wildwood Wisp Juice', 'Charms & Tinctures (Tinctures went Core)', 'That Which Was Taken'],
    ssfTips: 'Wildwood wisps occasionally appear as rare Atlas encounters; Tinctures returned permanently as core flask-slot items for attack builds.',
    endgameBoss: 'The King in the Mists',
    wikiSlug: 'Affliction_league'
  },
  {
    id: 'poe1-322-tota',
    game: 'poe1',
    eraGroup: '3.17 – 3.24 (Atlas Era)',
    patch: '3.22',
    name: 'Trial of the Ancestors',
    dateRange: 'Aug 18, 2023 – Dec 5, 2023',
    status: 'Reworked',
    shortDesc: 'Karui auto-battler tournament & Passive Tree Tattoos',
    overview:
      'Originally a Karui arena tournament against ancestral chieftains. While the tournament is vaulted, its signature Tattoos and Omens were folded into Core PoE.',
    keyRewards: ['Attribute-Replacing Tattoos', 'Hinekora’s Lock', 'Crafting Omens'],
    ssfTips: 'Tattoos replace +10 Attribute travel nodes on your passive tree—essential in SSF for capping resistances, suppression, or bleed immunity.',
    relatedTab: { tabId: 'tattoos_runegrafts', label: 'Tattoos Explorer' },
    wikiSlug: 'Trial_of_the_Ancestors_league'
  },
  {
    id: 'poe1-321-crucible',
    game: 'poe1',
    eraGroup: '3.17 – 3.24 (Atlas Era)',
    patch: '3.21',
    name: 'Crucible',
    dateRange: 'Apr 7, 2023 – Aug 15, 2023',
    status: 'Legacy',
    shortDesc: 'Channel Crucible Altars to forge passive trees onto weapons',
    overview:
      'Channeled ancient forges in maps to reveal and level up dedicated passive skill trees directly on weapons and shields, then combined trees in the Forge of the Titans.',
    keyRewards: ['Weapon Passive Trees (Legacy)', 'Igneous Geodes', 'Crystalline Geodes'],
    ssfTips: 'Crucible did not go core, so legacy Crucible-tree weapons only exist in Standard.',
    wikiSlug: 'Crucible_league'
  },
  {
    id: 'poe1-320-sanctum',
    game: 'poe1',
    eraGroup: '3.17 – 3.24 (Atlas Era)',
    patch: '3.20',
    name: 'Forbidden Sanctum',
    dateRange: 'Dec 9, 2022 – Apr 4, 2023',
    status: 'Core',
    shortDesc: 'Roguelike Resolve dungeon, Relics & Divine Orb printing',
    overview:
      'A 4-floor roguelike dungeon entered via Forbidden Tomes where taking hits drains Resolve. High-DPS ranged/totem/brand builds excel at no-hit runs.',
    keyRewards: ['Raw Divine / Awakened Sextant / Currency', 'Sanctum Relics', 'Original Sin / Sandstorm Visage'],
    ssfTips: 'In SSF, Sanctum is unmatched for raw Divine Orbs (for metamods) and unique jewels like The Balance of Terror.',
    endgameBoss: 'Lycia, Herald of the Scourge',
    relatedTab: { tabId: 'cheat_sheets', label: 'Mechanic Cheat Sheets' },
    wikiSlug: 'Forbidden_Sanctum'
  },

  // ---- COLUMN 3: 3.10 – 3.16 (ENDGAME PILLARS) ----
  {
    id: 'poe1-315-expedition',
    game: 'poe1',
    eraGroup: '3.10 – 3.16 (Endgame Pillars)',
    patch: '3.15',
    name: 'Expedition',
    dateRange: 'Jul 23, 2021 – Oct 18, 2021',
    status: 'Core',
    shortDesc: 'Explosives, Rog crafting, Tujen currency haggling & Logbooks',
    overview:
      'Place explosive chains to unearth Runic Monsters and Remnants, earning artifacts for four Kalguuran vendors: Rog (deterministic rare crafting), Tujen (currency), Gwennen (uniques), and Dannig (Logbooks).',
    keyRewards: ['Rog Endgame Rare Crafts', 'Tujen Chaos/Divine/Fusings', 'Expedition Logbooks'],
    ssfTips: 'The #1 day-1 SSF mechanic: Rog prints 100% Suppression + T1 Life gear and Tujen feeds your entire crafting currency bank.',
    endgameBoss: 'Olroth / Vorana / Medved / Uhtred',
    relatedTab: { tabId: 'regex_studio', label: 'Roll Remnants in Regex Studio' },
    wikiSlug: 'Expedition'
  },
  {
    id: 'poe1-314-ultimatum',
    game: 'poe1',
    eraGroup: '3.10 – 3.16 (Endgame Pillars)',
    patch: '3.14',
    name: 'Ultimatum',
    dateRange: 'Apr 16, 2021 – Jul 19, 2021',
    status: 'Core',
    shortDesc: '10-round risk-reward arena waves, Catalysts & Trialmaster',
    overview:
      'Survive up to 10 escalating rounds of arena modifiers chosen by the Trialmaster. Walk away with your rewards at any time—or risk everything for the next wave.',
    keyRewards: ['Quality Catalysts (Turbulent/Fertile/Prismatic)', 'Double-Corrupted Uniques', 'Inscribed Ultimatums'],
    ssfTips: 'Best source of Catalysts in SSF; stack tankiness (high max hit + recovery) before pushing rounds 8–10.',
    endgameBoss: 'The Trialmaster',
    relatedTab: { tabId: 'defenses', label: 'Defense Masterclass' },
    wikiSlug: 'Ultimatum'
  },
  {
    id: 'poe1-313-ritual',
    game: 'poe1',
    eraGroup: '3.10 – 3.16 (Endgame Pillars)',
    patch: '3.13',
    name: 'Ritual',
    dateRange: 'Jan 15, 2021 – Apr 12, 2021',
    status: 'Core',
    shortDesc: 'Blood-filled altars, Tribute shop deferrals & Ritual bases',
    overview:
      'Slay monsters inside Ritual circles to earn Tribute, then spend or defer rewards across 3–4 altars per map. Exclusive source of Ritual base types and King in the Mists invitations.',
    keyRewards: ['Nameless Ritual Altars', 'Blizzard Crown / Archdemon Crown', 'Omens & Audience with the King'],
    ssfTips: 'Always defer high-value uniques or 6-links if you cannot afford them immediately—they reappear cheaper in later maps.',
    endgameBoss: 'The King in the Mists',
    wikiSlug: 'Ritual'
  },
  {
    id: 'poe1-311-harvest',
    game: 'poe1',
    eraGroup: '3.10 – 3.16 (Endgame Pillars)',
    patch: '3.11',
    name: 'Harvest',
    dateRange: 'Jun 19, 2020 – Sep 14, 2020',
    status: 'Core',
    shortDesc: 'Sacred Grove Lifeforce crafting, Reforges & Resistance Swaps',
    overview:
      'Enter the Sacred Grove, choose between paired crop plots to harvest Vivid, Wild, and Primal Lifeforce, and craft at the Horticrafting Station in your hideout.',
    keyRewards: ['Targeted Reforge (Life/Chaos/Speed/Crit)', 'Swap Fire/Cold/Light Res', 'Swap Essences/Oils/Fossils'],
    ssfTips: 'Mandatory in SSF: Harvest resistance swaps fix gear holes effortlessly, and Reforge Chaos guarantees Chaos Res on rings/amulets.',
    endgameBoss: 'Oshabi, Avatar of the Grove',
    relatedTab: { tabId: 'crafting_bench', label: 'Crafting Bench & Stash' },
    wikiSlug: 'Harvest'
  },
  {
    id: 'poe1-310-delirium',
    game: 'poe1',
    eraGroup: '3.10 – 3.16 (Endgame Pillars)',
    patch: '3.10',
    name: 'Delirium',
    dateRange: 'Mar 13, 2020 – Jun 15, 2020',
    status: 'Core',
    shortDesc: 'Delirium Mirrors, Cluster Jewels, Delirium Orbs & Simulacrum',
    overview:
      'Step through a Delirium Mirror to shroud the map in fog that ramps monster damage reduction and reward tiles the further you push from the mirror.',
    keyRewards: ['Large/Medium/Small Cluster Jewels', 'Delirium Orbs', 'Simulacrum Splinters & Voices'],
    ssfTips: 'Spec Unending Nightmare + Cluster Jewel chance on your Atlas Tree when targeting a specific iLvl 84 Cluster Jewel base.',
    endgameBoss: 'Kosis & Omniphobia (Simulacrum)',
    wikiSlug: 'Delirium'
  },

  // ---- COLUMN 4: 2.4 – 3.9 (CLASSIC CORE) ----
  {
    id: 'poe1-308-blight',
    game: 'poe1',
    eraGroup: '2.4 – 3.9 (Classic Core)',
    patch: '3.8',
    name: 'Blight',
    dateRange: 'Sep 6, 2019 – Dec 9, 2019',
    status: 'Core',
    shortDesc: 'Sister Cassia tower defense, Blight Oils & Amulet Anoints',
    overview:
      'Defend Sister Cassia’s Ichor Pump against lanes of fungal monsters by building Elemental, Physical, Minion, and Empowering towers.',
    keyRewards: ['14 Tiers of Blight Oils', 'Amulet & Ring Anointments', 'Blighted & Blight-Ravaged Maps'],
    ssfTips: 'Use Ring Anoints (Chilling Tower Freeze + Meteor Burning Ground) to clear Blighted Maps on zero-gear SSF characters.',
    relatedTab: { tabId: 'anoint_calculator', label: 'Open Anoint Calculator' },
    wikiSlug: 'Blight'
  },
  {
    id: 'poe1-307-legion',
    game: 'poe1',
    eraGroup: '2.4 – 3.9 (Classic Core)',
    patch: '3.7',
    name: 'Legion',
    dateRange: 'Jun 7, 2019 – Sep 2, 2019',
    status: 'Core',
    shortDesc: 'Timeless Monoliths, 5-Way Domain & Timeless Jewels',
    overview:
      'Break frozen armies out of stasis before the timer expires to loot Incubators, Splinters, and Timeless Emblems for the Domain of Timeless Conflict.',
    keyRewards: ['Timeless Jewels (Lethal Pride / Brutal Restraint / Glorious Vanity)', 'Geomancer & Diviner Incubators'],
    ssfTips: 'Farm Maraketh/Karui/Vaal emblems in SSF for Glorious Vanity (Corrupted Soul) or Lethal Pride (+5% Double Damage / Strength).',
    endgameBoss: '5-Way Timeless Generals',
    wikiSlug: 'Legion'
  },
  {
    id: 'poe1-305-betrayal',
    game: 'poe1',
    eraGroup: '2.4 – 3.9 (Classic Core)',
    patch: '3.5',
    name: 'Betrayal (Syndicate)',
    dateRange: 'Dec 7, 2018 – Mar 4, 2019',
    status: 'Core',
    shortDesc: 'Immortal Syndicate board, Safehouses & Veiled bench crafts',
    overview:
      'Investigate the Immortal Syndicate across Transportation, Fortification, Research, and Intervention to unlock Veiled bench mods and raid Safehouses.',
    keyRewards: ['Veiled Bench Crafts (-Mana Cost, Trigger, Hybrid Res)', 'Veiled Orbs', 'Diadem / Paradoxica / Cinderswallow'],
    ssfTips: 'Run Betrayal on day 1 of every SSF league to unveil Elreon -Mana Cost, Trigger Socketed Spells, and +2 Support Gems.',
    endgameBoss: 'Catarina, Master of Undeath',
    relatedTab: { tabId: 'cheat_sheets', label: 'Syndicate Cheat Sheet' },
    wikiSlug: 'Betrayal'
  },
  {
    id: 'poe1-304-delve',
    game: 'poe1',
    eraGroup: '2.4 – 3.9 (Classic Core)',
    patch: '3.4',
    name: 'Delve',
    dateRange: 'Aug 31, 2018 – Dec 4, 2018',
    status: 'Core',
    shortDesc: 'Infinite Azurite Mine, Fossils, Resonators & Aul',
    overview:
      'Escort Niko’s Crawler through the darkness of the Azurite Mine, blowing up fractured walls for Fossils and targeting deep biomes and bosses.',
    keyRewards: ['Deterministic Fossils & Resonators', 'Curse-on-Hit / Minion Delve Rings', 'Aul’s Uprising'],
    ssfTips: 'Delve depth 150–250 is a safe SSF goldmine for Pristine, Dense, Jagged, and Shuddering Fossils plus easy XP.',
    endgameBoss: 'Aul, the Crystal King / Kurgal / Ahuatotli',
    wikiSlug: 'Delve'
  },
  {
    id: 'poe1-303-incursion',
    game: 'poe1',
    eraGroup: '2.4 – 3.9 (Classic Core)',
    patch: '3.3',
    name: 'Incursion',
    dateRange: 'Jun 1, 2018 – Aug 27, 2018',
    status: 'Core',
    shortDesc: 'Alva’s Temple of Atzoatl, Double Corrupt & Gem Corrupt',
    overview:
      'Run 12 timed Incursions to upgrade rooms inside the Temple of Atzoatl, then itemize the Chronicle or run it yourself.',
    keyRewards: ['Locus of Corruption (Double Corrupt)', 'Doryani’s Institute (Lv 21/23 Gems)', 'Incursion Temple Mod Gloves'],
    ssfTips: 'Always upgrade Corruption Chamber (T3) and Gemcutter’s Workshop (T3) to chase 21/20 Vaal gems and double-corrupted uniques.',
    endgameBoss: 'The Vaal Omnitect',
    wikiSlug: 'Incursion'
  },
  {
    id: 'poe1-204-essence-breach-bestiary',
    game: 'poe1',
    eraGroup: '2.4 – 3.9 (Classic Core)',
    patch: '2.4–3.2',
    name: 'Essence, Breach & Bestiary',
    dateRange: 'Sep 2016 – May 2018',
    status: 'Core',
    shortDesc: 'Deterministic Essence mods, Breachstones & Einhar Beastcrafting',
    overview:
      'Foundational core mechanics: Essences guarantee a specific high-tier mod on rares; Breach drops Breachstones & grasping mails; Bestiary provides Flask suffix crafts, Imprints, and Aspect skills.',
    keyRewards: ['Deafening Essences', 'Chayula/Xoph/Tul/Esh Breachstones', 'Craicic Chimeral Imprints & Flask Crafts'],
    ssfTips: 'Essence + Harvest is the backbone of SSF gearing: spam Essences of Greed/Hatred/Wrath/Zeal until you hit a usable second mod.',
    endgameBoss: 'Breachlords & Spirit Beasts (Farrul / Craiceann / Fenumus / Saqawal)',
    relatedTab: { tabId: 'crafting_bench', label: 'Crafting Bench & Stash' },
    wikiSlug: 'Essence'
  }
];

export const POE2_SEASON_MECHANICS: SeasonMechanicEntry[] = [
  // ---- COLUMN 1: 1.0 FULL RELEASE ----
  {
    id: 'poe2-10-launch',
    game: 'poe2',
    eraGroup: '1.0 Full Release',
    patch: '1.0',
    name: 'Conquerors of Wraeclast',
    dateRange: 'Dec 11, 2026 – Present',
    status: 'Current',
    shortDesc: 'Full 6-Act Campaign, Conquerors of Wraeclast League, Duelist & Shadow (4 Ascendancies), 75-pt Atlas & 66 New Uniques',
    overview:
      'Path of Exile 2 enters Full Release (1.0.0) on December 11, 2026 — completing the six-Act campaign (Acts 5 & 6 in Oriath, removing Interludes), launching the Conquerors of Wraeclast challenge league with Varric, tactical army battles, 3 endgame factions, fractured-modifier castle reforging, and 100+ global siegable castles, while introducing The Duelist (Knight, Master at Arms), The Shadow (Assassin, Infiltrator), Swords, Daggers, Traps, 53+ new skills, 70 new supports, 12 Lineage supports, a 75-point Core Atlas Tree, 66 new Uniques, 6 Charm Slots, 50% Quality cap, Death Recap, Pause Inspection, and macOS support.',
    keyRewards: [
      'Conquerors of Wraeclast League: Castle Treasuries, Fractured Reforging & Automated Atlas Commanders',
      'Full 6-Act Campaign (Acts 5 & 6: 24 Areas, 18 Unique Bosses, 120+ New Base Types)',
      '2 New Classes & 4 Ascendancies: The Duelist (Knight, Master at Arms) & The Shadow (Assassin, Infiltrator)',
      '53+ New Skills, 70 New Supports, 12 Lineage Supports, 66 New / 48 Reworked Uniques & 75-pt Core Atlas'
    ],
    ssfTips:
      'Conquer campaign caches and endgame castle treasuries early for the new Fractured Reforging material to lock key prefixes/suffixes before crafting, delegate spare Waystones to Stronghold Commanders for passive SSF loot, and use The Hooded One to reshape regular gems back into Uncut Gems for gold.',
    endgameBoss: 'The Blood Lord, Twilight Order & 100+ Global Faction Castles',
    relatedTab: { tabId: 'ascendancy2', label: 'Explore 1.0 Ascendancies' },
    wikiSlug: 'Path_of_Exile_2',
    announcementUrl: 'https://pathofexile2.com/fullrelease',
    heroBannerUrl: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel12.webp?key=f5BdaVrnyBlqDybhyA_CtA',
    showcaseSections: [
      {
        id: 'cow-story-complete',
        badge: '1.0 Full Release • Dec 11, 2026',
        title: 'The Story is Complete — Acts 5 & 6',
        subtitle: 'Return to Oriath, Confront the Twilight Order & The Beast (Interludes Removed)',
        description:
          'Experience the complete six-Act campaign across 24 brand-new areas in an Oriath ravaged by disasters, featuring 18 new Unique Bosses, over 20 Champion Rare encounters, and 120+ Act 5 & 6 themed base item types. All Early Access Interludes have been retired and replaced by the full campaign.',
        imageUrl: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel1.webp?key=B-H0EO15aZa6hCIA6-H64A',
        highlights: [
          {
            title: '24 New Areas & 18 Unique Bosses',
            tag: 'Acts 5 & 6',
            desc: 'Conclude the storyline across a devastated Oriath with over 20 new Champion Rare encounters and smoother campaign XP pacing.'
          },
          {
            title: '120+ New Base Item Types',
            tag: 'Gear Progression',
            desc: 'Includes Act 5 & 6 themed bases, the new Rending Staff (Soul Rend), and Shields split into Tower Shields, Crest Shields, and Parry Targes.'
          },
          {
            title: 'Interludes Retired',
            tag: 'Campaign Flow',
            desc: 'All Early Access Interludes and Seven Pillar bonuses are removed; Early Access characters in Interludes return to Kingsmarch (Act 4) to enter Act 5.'
          },
          {
            title: 'macOS & Turkish Support',
            tag: 'Global Launch',
            desc: 'Path of Exile 2 launches free-to-play on December 11 with native macOS (Standalone & Steam), Turkish language, and 2-account Couch Co-op.'
          }
        ]
      },
      {
        id: 'cow-league',
        badge: 'Challenge League • 8 Challenges',
        title: 'Conquerors of Wraeclast League',
        subtitle: 'Varric, Tactical Army Battles, 3 Stronghold Factions & The Blood Lord',
        description:
          'Join Varric and his mercenaries across 70+ new campaign points of interest. Recruit warriors with distinct unit strengths and weaknesses, deploy them in tactical back-line battles to stop the awakening Blood Lord, establish your Endgame Stronghold under one of three factions, and earn the Lordsworn Armour Set (2/4/6/8 challenges) and Conquerors Totem.',
        imageUrl: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel17.webp?key=CbUPINKRu9EyWMvdZ-SO2g',
        highlights: [
          {
            title: '70+ Campaign Points of Interest',
            tag: 'Campaign',
            desc: 'Clear supply caches and unique mercenary missions in every campaign zone to recruit specialized troops.'
          },
          {
            title: 'Endgame Stronghold & 3 Factions',
            tag: 'Faction Choice',
            desc: 'Choose between three distinct factions, each with its own fortress architecture and specialized army units.'
          },
          {
            title: 'Castle Treasuries & Fractured Reforging',
            tag: 'SSF Crafting',
            desc: 'Conquering castles yields a new crafting material that reforges gear by replacing unwanted modifiers with locked Fractured modifiers.'
          },
          {
            title: 'Automated Atlas & 100+ Global Castles',
            tag: 'Endgame War',
            desc: 'Assign Commanders with troops and Waystones to run maps in real time, then unite league-wide with your faction to besiege 100+ castles.'
          }
        ]
      },
      {
        id: 'cow-duelist',
        badge: 'New Class • STR/DEX',
        title: 'The Duelist — Swords, Stances & 2 Ascendancies',
        subtitle: 'The Knight & The Master at Arms • 23 New Skills & 140 Passive Nodes',
        description:
          'Oriath\'s premier arena swordsman arrives with 20+ One-Hand Swords, 20+ Two-Hand Swords, 23 new skills (Cyclone, Eviscerate, Perforate, Rain of Steel, Worldcutter), and dynamic Ready, Blood, and Sand stances.',
        imageUrl: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel8.webp?key=OflxA4BASgQI5l8qjDAmFQ',
        highlights: [
          {
            title: 'The Knight',
            tag: 'Ascendancy',
            desc: 'Armoured frontline swordmaster focused on Parry, stances, durability, and punishing counter-strikes.'
          },
          {
            title: 'The Master at Arms',
            tag: 'Ascendancy',
            desc: 'Versatile weapon specialist mastering Blood & Sand stances, rapid combos, and martial weapon scaling.'
          },
          {
            title: '23 New Duelist Skills',
            tag: 'Swords & Stances',
            desc: 'Includes Cyclone, Arcane Parry, Blade Conduit, Charged Slash, Eviscerate, Haemorrhage, Perforate, Rain of Steel, Sandblast, Skewer & Worldcutter.'
          },
          {
            title: '140 New Passive Skills',
            tag: 'Tree Expansion',
            desc: 'Dedicated Duelist/Mercenary passive clusters supporting 1H/2H Swords, Stances, Bleed, and Parry Targes.'
          }
        ]
      },
      {
        id: 'cow-shadow',
        badge: 'New Class • DEX/INT',
        title: 'The Shadow — Daggers, Stealth, Traps & 2 Ascendancies',
        subtitle: 'The Assassin & The Infiltrator • 30 New Skills & 166 Passive Nodes',
        description:
          'Born of Perandus lineage in debt to Prospero, The Shadow introduces 20+ Daggers, 20+ Traps, 30 new skills (Blade Vortex, Ethereal Knives, Cobra Lash, Fire/Freezing/Poison Traps, Whirling Blades, Nightmare, Duplicity), and Stealth/Shade ambush combat.',
        imageUrl: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel4.webp?key=cdFfGtjrxMfOEUQ1U5sYrQ',
        highlights: [
          {
            title: 'The Assassin',
            tag: 'Ascendancy',
            desc: 'Lethal dagger and critical-strike specialist leveraging Shades, ambush bursts, and deadly Poison/Chaos scaling.'
          },
          {
            title: 'The Infiltrator',
            tag: 'Ascendancy',
            desc: 'Master of Stealth, Traps, and tactical sabotage — controlling the battlefield with ambushes and proxy detonations.'
          },
          {
            title: '30 New Shadow Skills',
            tag: 'Daggers & Traps',
            desc: 'Includes Blade Vortex, Ethereal Knives, Cobra Lash, Viper Strike, Whirling Blades, Cluster/Fire/Freezing/Poison/Electrocution Traps & Cloak of Darkness.'
          },
          {
            title: '166 New Passive Skills',
            tag: 'Tree Expansion',
            desc: 'Expansive Shadow/Monk passive clusters built around Daggers, Traps, Stealth, Shades, and Chaos/Decay.'
          }
        ]
      },
      {
        id: 'cow-atlas-crafting',
        badge: 'Endgame & Crafting Overhaul',
        title: '75-Point Core Atlas, 50% Quality Cap & 66 New Uniques',
        subtitle: 'Consolidated Atlas Tree, 7 Aldur Legacy Runes & Forgemaster\'s Bench',
        description:
          'The Core Atlas Tree has been rebuilt from scratch into a streamlined 75-point tree with multi-choice difficulty nodes. Crafting expands with a 50% Item Quality cap, Fractured Reforging, 7 new Socket-Bound Aldur\'s Legacy Runes, Soul Core of Vizoma, and 66 new / 48 reworked / 63 rebalanced Unique items.',
        imageUrl: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel15.webp?key=eRgg7rs6sGvvmlDMPTtkEA',
        highlights: [
          {
            title: '75-Point Overhauled Atlas Tree',
            tag: 'Endgame',
            desc: 'Fewer, higher-impact consolidated nodes with multi-choice difficulty options; League Pinnacle bosses now award 3 Atlas Points per tree.'
          },
          {
            title: '66 New & 48 Reworked Uniques',
            tag: 'Chase Items',
            desc: 'Adds Abyssus, Aegis Aurora, Daresso\'s Defiance, Kaom\'s Roots, Seven-League Step & Windripper; reworks Everlasting Gaze, Hinekora\'s Sight, Pandemonius & Xoph\'s Blood.'
          },
          {
            title: '50% Quality Cap & Fracturing Rules',
            tag: 'Crafting',
            desc: 'Hard quality cap raised from 40% to 50%; Essence of the Breach grants Fractured +20% Max Quality; Reforging Bench renamed Forgemaster\'s Bench.'
          },
          {
            title: '7 New Aldur Legacy Runes',
            tag: 'Socketables',
            desc: 'Legacy Runes are now Socket-Bound (reclaim via /reclaimsocketboundtattooedrunes); adds Soul Core of Vizoma and buffs Wand/Staff Runes.'
          }
        ]
      },
      {
        id: 'cow-balance-qol',
        badge: 'Balance, Combat & QoL • Patch 1.0.0',
        title: '70 New Supports, 6 Keystones, Combat Reworks & Major QoL',
        subtitle: 'Decay, Necrotic Poison, 6 Charm Slots, Death Recap & Pause Inspection',
        description:
          'Content Update 1.0.0 overhauls combat and usability across every class: 70 new Support Gems, 12 Lineage Supports, 6 new Keystones, major Ascendancy reworks (Infernalist, Blood Mage, Acolyte of Chayula), 6 Charm Slots, Crossbow background reload, Hooded One Gem Reshaping, Death Recap UI, Pause Inspection, and FSR 4.1 / DLSS 4.5 / XeSS 3.0.',
        imageUrl: 'https://web.poecdn.com/protected/image/poe2/announcements/conquerors/Panel22.webp?key=52aHm7lEfL3T_iggLrgbww',
        highlights: [
          {
            title: '6 New Keystones & 63 Jewel Sockets',
            tag: 'Passive Tree',
            desc: 'Adds Emergency Aid, Trarthan Ingenuity, Arcane Archery, Withering Disintegration, Indomitable Will & Embrace the Night; Jewel radius reduced 30% (/reclaimjewels).'
          },
          {
            title: 'New Ailments & 6 Charm Slots',
            tag: 'Combat Overhaul',
            desc: 'Introduces Decay & Necrotic Poison, doubles Bleeding base magnitude (30%, 8s), buffs Exposure (-30%), allows multi-consume Freeze/Pin, and doubles max Charm Slots to 6.'
          },
          {
            title: 'Infernalist, Blood Mage & Chayula Reworks',
            tag: 'Ascendancies',
            desc: 'Adds Loyal Pack, Vassal of K\'Tash, Infernal Covenants, Exsanguinate, Blood Reservoir, Keeper of the Flame & Herald of Chayula.'
          },
          {
            title: 'Death Recap, Pause Inspect & Gem Reshaping',
            tag: 'Quality of Life',
            desc: 'Hover buffs/debuffs & inspect gear while paused, view Death Recap, reshape gems into Uncut Gems for gold at The Hooded One, and hot-swap KB/M & Controller.'
          }
        ]
      }
    ]
  },

  // ---- COLUMN 2: 0.1 – 0.5.5 (EARLY ACCESS ERAS) ----
  {
    id: 'poe2-055-forbidden-rites',
    game: 'poe2',
    eraGroup: '0.1 – 0.5.5 (Early Access Eras)',
    patch: '0.5.5',
    name: 'Forbidden Rites (Event League)',
    dateRange: 'Sep 4, 2026 – Dec 2026',
    status: 'Core',
    shortDesc: 'Forbidden Rites event league (8 challenges), Trial of Chaos Rework, Runes of Aldur Core & Expedition Tablets',
    overview:
      'Path of Exile 2: 0.5.5 introduced the Forbidden Rites event league with 8 exclusive challenges alongside a major Trial of Chaos overhaul, bringing Runes of Aldur to Core, Faster Fortress Completion, New Wildwood Encounters, New Endgame Soul Cores, Abyssal Ravines, Expedition Precursor Tablets, and the Duelist 1.0 Deep Dive.',
    keyRewards: [
      'Forbidden Rites Event League & 8 Exclusive Challenges',
      'Major Trial of Chaos Rework & New Endgame Soul Cores',
      'Runes of Aldur Going Core + Expedition Precursor Tablets',
      'New Wildwood Encounters & Abyssal Ravines'
    ],
    ssfTips:
      'Use the new Expedition Precursor Tablets on overlapping Towers to farm targeted Rog/Tujen-style gear upgrades alongside the reworked Trial of Chaos Soul Cores.',
    endgameBoss: 'Reworked Trialmaster & Abyssal Ravine Commanders',
    relatedTab: { tabId: 'runes_sekhemas', label: 'Trial of Chaos & Soul Cores' },
    wikiSlug: 'Path_of_Exile_2',
    announcementUrl: 'https://www.pathofexile.com/forum/view-thread/3999858',
    heroBannerUrl: 'https://web.poecdn.com/public/news/2026-08-27/EN055LivestreamHeader.jpg',
    showcaseSections: [
      {
        id: 'fr-event-overview',
        badge: '0.5.5 Event League • Sep 4, 2026',
        title: 'Forbidden Rites Event & 8 Key Overhauls',
        subtitle: 'New Campaign Mechanic, Trial of Chaos Rework & Endgame Additions',
        description:
          'Running alongside the Return of the Ancients / Runes of Aldur league, Forbidden Rites adds 8 fresh league challenges and ships eight major quality-of-life and endgame upgrades ahead of 1.0 Conquerors of Wraeclast.',
        imageUrl: 'https://web.poecdn.com/public/news/2026-08-27/055Infographic.png',
        highlights: [
          {
            title: 'Forbidden Rites in the Campaign',
            tag: 'Event Mechanic',
            desc: 'New Forbidden Rites encounters woven directly through campaign progression with 8 exclusive event challenges.'
          },
          {
            title: 'Trial of Chaos Rework & New Soul Cores',
            tag: 'Overhaul',
            desc: 'Major rework to the Trial of Chaos Ascendancy/endgame loop paired with brand-new endgame Soul Cores.'
          },
          {
            title: 'Runes of Aldur to Core & Faster Fortresses',
            tag: 'Endgame',
            desc: 'Kalguuran Runecrafting joins the permanent core game alongside streamlined, faster Precursor Fortress completion.'
          },
          {
            title: 'Wildwood, Abyssal Ravines & Expedition Tablets',
            tag: 'Atlas Juicing',
            desc: 'Adds new Wildwood encounters, Abyssal Ravines, and dedicated Expedition Precursor Tablets.'
          }
        ]
      }
    ]
  },
  {
    id: 'poe2-05-ancients',
    game: 'poe2',
    eraGroup: '0.1 – 0.5.5 (Early Access Eras)',
    patch: '0.5',
    name: 'Return of the Ancients',
    dateRange: 'May 29, 2026 – Dec 2026',
    status: 'Core',
    shortDesc: '6 Endgame Storylines, Runes of Aldur, Martial Artist & Spirit Walker, Genesis Tree & Reshaped Atlas',
    overview:
      'Path of Exile 2: Return of the Ancients reshaped the entire Endgame Atlas with six new storylines (Origins of Divinity, Runes of Aldur, The Raven & the Hare, Waking the Dreamer, Rite of the Nameless), the First Edict Pinnacle Boss, Masters of the Atlas (Jado, Hilda, Doryani), two new Ascendancies (Martial Artist & Spirit Walker), Verisium Runecrafting, Genesis Tree crafting, 30+ new maps, 40+ Uniques, and the first 8 PoE 2 Challenges.',
    keyRewards: [
      'Reshaped Atlas Tree & Masters (Jado, Hilda, Doryani)',
      'Runes of Aldur: Verisium, Runic Ward & 100+ New Runes',
      'Genesis Tree Jewelry Crafting & Jewel Distilled Emotions',
      'Martial Artist (Monk) & Spirit Walker (Huntress) Ascendancies'
    ],
    ssfTips:
      'Use Distilled Emotions not only for Amulet instills but also to craft targeted modifiers like Crit Chance and Movement Speed onto Jewels, and fertilise the Genesis Tree with Hiveblood for endgame jewelry bases.',
    endgameBoss: 'The First Edict, Tangmazu & 5 Kalguuran Bosses',
    relatedTab: { tabId: 'atlas_planner', label: 'PoE 2 Atlas Planner' },
    wikiSlug: 'Return_of_the_Ancients',
    announcementUrl: 'https://pathofexile2.com/ancients',
    heroBannerUrl:
      'https://pathofexile2.com/protected/image/poe2/announcements/return-of-the-ancients/precursor/precursor-bg.webp?key=Wh_Gq72gBYf7VsqlUmcohA',
    showcaseSections: [
      {
        id: 'ancients-divinity',
        badge: 'Atlas Overhaul & New Ascendancies',
        title: 'The Origins of Divinity & Reshaped Atlas Tree',
        subtitle: 'Precursor Fortresses, Atlas Masters, Martial Artist & Spirit Walker',
        description:
          'Guided by Doryani, unseal ancient Precursor fortresses to confront the First Edict Pinnacle Boss, specialize maps via Masters of the Atlas (Jado, Hilda, Doryani), and try two brand-new Ascendancy classes.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/return-of-the-ancients/Panel1.webp?key=CDoQ0nZhr7HuqLLHXMfk7w',
        highlights: [
          {
            title: 'Reshaped Atlas & Masters of the Atlas',
            tag: 'Endgame Core',
            desc: 'Multi-choice and mechanic-combining Atlas nodes plus Jado (artefacts), Hilda (monsters), and Doryani (cleansing) missions.'
          },
          {
            title: 'The First Edict',
            tag: 'Pinnacle Boss',
            desc: 'A formidable Precursor Pinnacle Boss awaiting at the heart of unsealed fortresses.'
          },
          {
            title: 'The Martial Artist (Monk)',
            tag: 'New Ascendancy',
            desc: 'Body-rune-empowered illusion master summoning illusory bells and excelling at unarmed combat.'
          },
          {
            title: 'The Spirit Walker (Huntress)',
            tag: 'New Ascendancy',
            desc: 'Aligns with Stag, Owl, or Bear spirits to bind wild beasts or summon a spectral companion.'
          }
        ]
      },
      {
        id: 'ancients-aldur',
        badge: 'Challenge League',
        title: 'Runes of Aldur — Kalguuran Runecrafting',
        subtitle: 'Ezomyte Remnants, Verisium, Runic Ward & 5 Kalguuran Bosses',
        description:
          'Aid Farrow and the Kingsmarch crew to inscribe Ezomyte Remnants, forge gear with Verisium, unlock Runic Ward defence, experiment with 100+ new runes, and sail uncharted seas on updated Expedition Logbooks.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/return-of-the-ancients/Panel22.webp?key=ygGKpmbI46kRx19yTdxCSA',
        highlights: [
          {
            title: 'Verisium & Runic Ward',
            tag: 'Crafting & Defense',
            desc: 'Forge items with Verisium, runeforge low-level Uniques, and build around the new Runic Ward defence layer.'
          },
          {
            title: 'Colourless Kalguuran Skills',
            tag: 'Zero Attribute Req',
            desc: 'Cast skills like Triskellion Cascade and Frostflame Nova costing Runic Ward with no attribute or weapon restrictions.'
          },
          {
            title: 'Uncharted Seas & 5 Kalguuran Bosses',
            tag: 'Expedition',
            desc: 'Sail Logbooks to rune dungeons and battle fallen Kalguurans at a pure Verisium meteor crater.'
          }
        ]
      },
      {
        id: 'ancients-delirium-breach-ritual',
        badge: 'Endgame Pillar Storylines',
        title: 'The Raven & the Hare, Waking the Dreamer & Rite of the Nameless',
        subtitle: 'Tangmazu, Genesis Tree Crafting & Escalating Wildwood Rituals',
        description:
          'Three flagship endgame storylines overhaul Delirium, Breach, and Ritual with deeper progression, deterministic crafting, and pinnacle bosses.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/return-of-the-ancients/Panel13.webp?key=RQOCnRXlekd3KYOT4-Y0BQ',
        highlights: [
          {
            title: 'The Raven & the Hare (Delirium)',
            tag: 'Tangmazu / Jewels',
            desc: 'Consume Strange Fruit to descend into Grand Mirrors and face Tangmazu; Distilled Emotions now also craft mods onto Jewels.'
          },
          {
            title: 'Waking the Dreamer (Breach & Genesis Tree)',
            tag: 'Hiveborn',
            desc: 'Stabilise extended Breaches, purge Skyhives, and fertilise the Genesis Tree with Hiveblood to grow exclusive jewelry bases.'
          },
          {
            title: 'The Rite of the Nameless (Ritual)',
            tag: 'King in the Mists',
            desc: 'Chain multi-map escalating Wildwood Rituals to assemble effigy fragments and confront the darkness.'
          }
        ]
      },
      {
        id: 'ancients-more',
        badge: '30+ Maps, 40+ Uniques & QoL',
        title: 'Challenges, In-Client Build Planner & Fragment Stash Tab',
        subtitle: 'Massive Endgame Expansion & Quality-of-Life Suite',
        description:
          'Added over 30 new Atlas maps, 40+ new/revised Uniques, the first 8 PoE 2 Challenges (Knight of Aldur Armour Set), Atlas Search, Market Price Checker, and Fragment Stash Tab.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/return-of-the-ancients/Panel31.webp?key=KTk_1MWNbvM824OgeatwWA',
        highlights: [
          {
            title: '30+ New Maps & 40+ Uniques',
            tag: 'Content',
            desc: 'Over 30 fresh Atlas biomes and bosses alongside 30+ brand-new and a dozen reworked Unique items.'
          },
          {
            title: 'Atlas Search & Fragment Stash Tab',
            tag: 'Quality of Life',
            desc: 'Instant Atlas search, market price checker, campaign directional cues, and a dedicated Fragment Stash Tab.'
          }
        ]
      }
    ]
  },
  {
    id: 'poe2-04-vaal',
    game: 'poe2',
    eraGroup: '0.1 – 0.5.5 (Early Access Eras)',
    patch: '0.4',
    name: 'The Last of the Druids',
    dateRange: 'Dec 12, 2025 – May 2026',
    status: 'Core',
    shortDesc: 'Druid class (Wolf/Bear/Wyvern), Shaman & Oracle, Fate of the Vaal & Queen Atziri',
    overview:
      'Path of Exile 2: The Last of the Druids introduced the hybrid Strength/Intelligence Druid class with Animal Talisman shapeshifting (Wolf, Bear, and fire-breathing Wyvern), the Shaman and Oracle Ascendancies, over 30 new Support & Lineage Gems, Abyss going Core, and the Fate of the Vaal league—where you craft your own Lira Vaal temple dungeon and challenge Queen Atziri at her prime.',
    keyRewards: [
      'Druid Class & Animal Talismans (Wolf / Bear / Wyvern)',
      'Lira Vaal Customizable Temple & 6 Corruption Devices',
      'Atziri’s Rule, Vaal Siphoner & Lineage Supports',
      'Abyss Going Core + Abyss Precursor Tablets'
    ],
    ssfTips:
      'In SSF, prioritize Lira Vaal rooms that unlock Kishara’s Acquisition (Orb of Extraction to recover rare Soul Cores/Runes) and Juatalotli’s Triumph (Vaal Cultivation Orbs) while farming Abyss Tablets for jewel upgrades.',
    endgameBoss: 'The Royal Architect & Queen Atziri (Prime)',
    relatedTab: { tabId: 'ascendancy2', label: 'Explore Druid Ascendancies' },
    wikiSlug: 'The_Last_of_the_Druids',
    announcementUrl: 'https://pathofexile2.com/druids',
    heroBannerUrl:
      'https://web.poecdn.com/protected/image/poe2/announcements/the-last-druids/banner_1_1x.webp?v=1764544837294&key=HftUWy1jQtQ4l_gLsJyL4w',
    logoUrl:
      'https://web.poecdn.com/protected/image/poe2/announcements/the-last-druids/the-last-of-the-druids-logo-en.webp?key=nziFodPpsDt4OkksmPBwpw',
    showcaseSections: [
      {
        id: 'druid-class',
        badge: 'New Class • STR / INT',
        title: 'The Druid & Primal Shapeshifting',
        subtitle: 'Seamless Human Spellcasting & Animal Talisman Combat',
        description:
          'A shape-changing elemental spellcaster wielding Animal Talismans to channel the power of Draiocht. Human-form nature spells persist for a duration—erupting volcanoes, ensnaring roots, and drenching thunderstorms—while you tear through enemies as a Wolf, Bear, or fire-breathing Wyvern.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-last-druids/Panel1.png?key=mNfl66Vfkzo2hqId-sPwPA',
        highlights: [
          {
            title: 'Wolf Form (Cold & Pack)',
            tag: 'Agile / Freeze',
            desc: 'Channels moonlight into fast Cold slashes (Lunar Assault, Cross Slash), summons a wolf pack, and spends Rage on Lunar Blessing to call down Moonbeams on hit.'
          },
          {
            title: 'Bear Form (Rage & Slams)',
            tag: 'Physical / Fire',
            desc: 'Builds Rage with Furious Slam and Ferocious Roar (armour break + human Warcry triggers), culminating in Walking Calamity to rain meteors for 10 seconds.'
          },
          {
            title: 'Wyvern Form (Aerial Fire & Lightning)',
            tag: 'Power Charges',
            desc: 'Devours corpses for Life & Power Charges (Devour), knocks back with Wing Blast, channels electrified Oil Barrage, and takes flight with Flame Breath.'
          },
          {
            title: 'Human Nature Spells & Spell Totem',
            tag: 'Duration / Meta',
            desc: 'Volcano sprays molten projectiles when slammed, Entangle snares foes with Overgrown vines, Thunderstorm drenches targets, and Spell Totem consumes 3 charges to auto-cast socketed spells.'
          }
        ]
      },
      {
        id: 'druid-ascendancies',
        badge: 'Two New Ascendancies',
        title: 'Shaman & Oracle',
        subtitle: 'Master Elemental Fury or Alternate Timelines',
        description:
          'The Last of the Druids introduced two distinct Druid Ascendancy classes tailored to primal destruction and predictive utility.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-last-druids/Panel6_1.png?key=15ez9XQNMM-2MIyKBWDVrA',
        highlights: [
          {
            title: 'The Shaman',
            tag: 'Rage / Elemental',
            desc: 'Harnesses Rage to empower elemental Spells, transforming into a walking natural disaster raining down Meteors, Lightning, and Ice.'
          },
          {
            title: 'The Oracle',
            tag: 'Foresight / Timelines',
            desc: 'Peers into the future with Foresight to predict monster movements and even allocate passives from alternate timelines.'
          }
        ]
      },
      {
        id: 'new-supports',
        badge: '30+ New Gems',
        title: 'New Support Gems & Lineage Supports',
        subtitle: 'Build-Defining Interactions Across Every Class',
        description:
          'Over 30 new Support Gems and Lineage Supports arrived alongside a sweeping balance pass on Unique Items and character skills.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-last-druids/Panel7.png?key=4cMuacpEoTn_IEhwilYeQg',
        highlights: [
          {
            title: 'Accelerated Growth',
            tag: 'Plant Support',
            desc: 'Triggers an explosion on Overgrowing Plants created by supported skills.'
          },
          {
            title: 'Tectonic Slams',
            tag: 'Melee Slam',
            desc: 'Creates additional cascading Aftershocks ahead and to each side of your initial slam.'
          },
          {
            title: 'Echoing Cry',
            tag: 'Warcry',
            desc: 'Supported Warcries echo twice after moving 10 metres, expanding larger with each echo.'
          },
          {
            title: 'Bhatair’s Vengeance & Xibaqua’s Rending',
            tag: 'Lineage / Cold & Fire',
            desc: 'Freezing grants Cold damage per Rage to you and allies; leaping skills trigger Fiery Reclamation corpse explosions on landing.'
          }
        ]
      },
      {
        id: 'fate-of-the-vaal',
        badge: 'Challenge League Mechanic',
        title: 'The Fate of the Vaal — Build Your Own Dungeon',
        subtitle: 'Sacrifice Afflicted Monsters & Craft Lira Vaal Rooms',
        description:
          'Sacrifice Vaal-afflicted monsters across Wraeclast to power ancient beacons and travel to Lira Vaal at the height of the Vaal Empire. Place synergistic rooms side-by-side to level up over a dozen room types and unlock 6 high-risk Corruption crafting mechanisms—most usable as tradeable currencies back in your hideout.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-last-druids/Panel9.png?key=e9UmIbu_-kSftQA-8xKvnA',
        highlights: [
          {
            title: 'Corruption Altar (Architect’s Orb / Crystallised Corruption)',
            tag: 'Double Enchant',
            desc: 'Adds a second enchantment to already corrupted items or gems (e.g. Lv 21/23% Spark) with a 50% chance to destroy the item.'
          },
          {
            title: 'Transcension Device',
            tag: 'Vaal Limbs',
            desc: 'Replaces your character’s arms and legs with upgraded mechanical Vaal limbs granting bonus modifiers—lost upon death.'
          },
          {
            title: 'Juatalotli’s Triumph (Vaal Cultivation Orb)',
            tag: 'Vaal Uniques',
            desc: 'Alters a Corrupted Vaal Unique (such as Atziri’s Acuity or Soul Mantle) by replacing mods with exclusive Vaal Unique Modifiers.'
          },
          {
            title: 'Corrupted Precursor Machine (Ancient Infuser)',
            tag: 'Tablet Corruption',
            desc: 'Corrupts Precursor Tablets to add extra modifiers or additional map uses.'
          },
          {
            title: 'Kishara’s Acquisition (Orb of Extraction)',
            tag: 'Socket Recovery',
            desc: 'Recovers valuable socketed Runes or Soul Cores out of equipment by sacrificing the host item.'
          },
          {
            title: 'Jiquani’s Triumph (Core Destabiliser)',
            tag: 'Soul Core Mutation',
            desc: 'Unpredictably mutates Soul Cores into rare Thesis variants like Guatelitzi’s Thesis and Citaqualotl’s Thesis.'
          }
        ]
      },
      {
        id: 'atziri-architect',
        badge: 'Pinnacle Bosses',
        title: 'The Royal Architect & Queen Atziri',
        subtitle: 'Rewrite Vaal History at the Height of Her Power',
        description:
          'Deep inside Lira Vaal you must defeat the Royal Architect to unlock an audience with Queen Atziri in her prime—a pinnacle endgame encounter guarding exclusive Lineage Supports, Vaal Siphoners, and iconic uniques.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-last-druids/Panel15.png?key=q-bp3faETwYjooytWmw6HQ',
        highlights: [
          {
            title: 'Atziri’s Rule (Reflecting Staff)',
            tag: 'Unique Staff',
            desc: 'Grants Lv 19 Mirror of Refraction, +19% max Life, +2 to Corrupted Spell Skill Gems, and 97% of Damage as Extra Physical for Life-cost spells.'
          },
          {
            title: 'Vaal Siphoner',
            tag: 'Jewellery Craft',
            desc: 'Adds a kill threshold to Corrupted Rare Jewellery; once reached, siphons one random mod to amplify the numeric values of the remaining mods.'
          },
          {
            title: 'Drillneck (Penetrating Quiver)',
            tag: 'Unique Quiver',
            desc: '100% Pierce, Deflection Rating from Evasion, returning projectiles after 2+ pierces, and scaling Hit Damage & Crit per Pierce.'
          },
          {
            title: 'Hayoxi’s Fulmination & Guatelitzi’s Ablation',
            tag: 'Architect Lineage Supports',
            desc: 'Curse skills leave Cursed Ground that detonates with Annihilation after 7s; Offering skills sacrifice 25% Life for periodic Power Charges & recovery.'
          }
        ]
      },
      {
        id: 'abyss-core',
        badge: 'Endgame Expansion',
        title: 'Abyss Going Core & New Endgame Tablets',
        subtitle: 'Dedicated Atlas Passives & Abyss Precursor Tablets',
        description:
          'Abyssal encounters joined the permanent Path of Exile 2 endgame alongside a full Abyss Atlas Sub-Tree and specialized Precursor Tablets for juicing monster density, rares, and Gold.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-last-druids/Panel14.png?key=btw4ZAotRDy-_cB88wtFbA',
        highlights: [
          {
            title: 'Abyss Precursor Tablet of Champions',
            tag: '10 Uses',
            desc: 'Adds Abysses to maps, grants +8% increased Item Quantity, and spawns 2 additional Rare Monsters from Abysses.'
          },
          {
            title: 'Bountiful Abyss Precursor Tablet of the Horde',
            tag: '10 Uses',
            desc: 'Spawns 28% increased Abyss monsters and 34% increased Gold found—ideal for SSF gambling and crafting.'
          }
        ]
      }
    ]
  },
  {
    id: 'poe2-03-edict',
    game: 'poe2',
    eraGroup: '0.1 – 0.5.5 (Early Access Eras)',
    patch: '0.3',
    name: 'The Third Edict',
    dateRange: 'Aug 29, 2025 – Dec 2025',
    status: 'Core',
    shortDesc: 'Act 4 (Ngamakanui), 3 Interludes, Rise of the Abyssal, Sprint & Support Gem Overhaul',
    overview:
      'Path of Exile 2: The Third Edict expanded the campaign with Act 4 across eight non-linear Karui islands of Ngamakanui, replaced Cruel difficulty with three Interlude mini-acts, launched PoE 2’s first full challenge league (Rise of the Abyssal & Well of Souls Desecrated crafting), reworked Support Gems with unlimited copies and upgradeable tiers, added Sprint, Asynchronous Trade, Greater/Perfect crafting currencies, Hinekora’s Lock, and 40 Lineage Support Gems.',
    keyRewards: [
      'Act 4 Ngamakanui & 3 Interlude Mini-Acts (No More Cruel Replay)',
      'Well of Souls Desecrated Modifiers & Vessel of Kulemak',
      '40 Endgame Lineage Support Gems & Unlimited Support Copies',
      'Greater/Perfect Currencies, Reworked Essences & Hinekora’s Lock'
    ],
    ssfTips:
      'Use the Well of Souls in Act 2 to unveil Desecrated modifiers on endgame bases and Waystones, and save Greater/Perfect Exalts & Chaos Orbs for high-iLvl Karui bases.',
    endgameBoss: 'Vessel of Kulemak (Abyss Pinnacle)',
    relatedTab: { tabId: 'atlas_planner', label: 'Plan Abyss Atlas Tree' },
    wikiSlug: 'The_Third_Edict',
    announcementUrl: 'https://pathofexile2.com/edict',
    heroBannerUrl:
      'https://web.poecdn.com/protected/image/poe2/announcements/the-third-edict/altbanner_1_1x.webp?v=1754879054001&key=KI5vz_aItyDdizH83ri4Vw',
    logoUrl:
      'https://web.poecdn.com/protected/image/poe2/announcements/the-third-edict/logo.webp?key=7LSz6-CAvORPPJ35ez8Kkg',
    showcaseSections: [
      {
        id: 'edict-act4',
        badge: 'Campaign Expansion',
        title: 'Act 4: Ngamakanui & Three Interlude Mini-Acts',
        subtitle: 'Eight Non-Linear Karui Islands — Goodbye Cruel Difficulty',
        description:
          'Sail from Kingsmarch across the Karui archipelago of Ngamakanui in any order to recover the instrument of the Third Edict, then progress to level 65 via three temporary Interlude side-stories (19 areas, 12 new bosses) instead of replaying the campaign.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-third-edict/Panel1.png?key=OIomWnA4u4f71zzHBzAd5A',
        highlights: [
          {
            title: 'Eight Non-Linear Islands',
            tag: 'Act 4',
            desc: 'Explore Whakapanu Island, the volcanic Isle of Kin, and six more Karui islands in any order with 12+ new bosses like Diamora and Lord of Kin.'
          },
          {
            title: 'The Curse of Holten',
            tag: 'Interlude I',
            desc: 'Return to Ogham to help Renly rebuild the village and purge corruption blocking his path.'
          },
          {
            title: 'The Stolen Barya',
            tag: 'Interlude II',
            desc: 'Return to the Vastiri Desert to aid Asala in fulfilling her sacred duty.'
          },
          {
            title: 'Doryani’s Contingency',
            tag: 'Interlude III',
            desc: 'Ascend a great mountain to seek lost Vaal descendants and uncover the hidden vault.'
          }
        ]
      },
      {
        id: 'edict-abyssal',
        badge: 'First Full PoE 2 League',
        title: 'Rise of the Abyssal & The Well of Souls',
        subtitle: 'Seal Fissures, Unveil Desecrated Mods & Challenge Vessel of Kulemak',
        description:
          'Necromantic Abyssals erupt from fissures across Wraeclast. Slaying monsters drained by fissures spawns empowered Abyssals guarding Abyssal Troves and underground Abyssal Depths.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-third-edict/Panel7.png?key=R3bG9ELQRlsLPVrAiVdN9w',
        highlights: [
          {
            title: 'Seal the Abyss',
            tag: 'League Loop',
            desc: 'Close ground fissures for Abyssal Troves and underground portals that scale in size, difficulty, and rewards.'
          },
          {
            title: 'Well of Souls (Desecrated Crafting)',
            tag: 'Act 2 Bench',
            desc: 'Imbue gear or Waystones with ancient bones, then visit the Well of Souls to reveal and pick 1 of 3 Desecrated modifiers.'
          },
          {
            title: 'Abyssal Depths & Ancient Spire',
            tag: 'Bosses',
            desc: 'Destroy Ancient Spires defended by Abyssal commanders to claim a Finger of the Lich.'
          },
          {
            title: 'Vessel of Kulemak',
            tag: 'Pinnacle Boss',
            desc: 'New Abyssal pinnacle encounter dropping league-exclusive Uniques.'
          }
        ]
      },
      {
        id: 'edict-supports-sprint',
        badge: 'Core System Overhaul',
        title: 'New Support Gem System, Sprint & 150 Passive Clusters',
        subtitle: 'Unlimited Support Copies, Upgradeable Tiers & Faster Traversal',
        description:
          'Support Gems were completely overhauled alongside class-wide balance, 150 new passive tree clusters, and a universal Sprint mechanic.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-third-edict/Panel10.png?key=uJI6fx7TQtYaySCIMHiAjg',
        highlights: [
          {
            title: 'Unlimited Copies & Upgradeable Tiers',
            tag: 'Support Gems',
            desc: 'Socket the same Support Gem across multiple skills and upgrade individual supports through higher tiers as you progress.'
          },
          {
            title: 'Universal Sprint',
            tag: 'Movement',
            desc: 'Hold Dodge Roll to transition seamlessly into an unlimited-duration sprint for fast traversal between packs.'
          }
        ]
      },
      {
        id: 'edict-crafting',
        badge: 'Deterministic Crafting',
        title: 'Greater/Perfect Currencies, Essences & Hinekora’s Lock',
        subtitle: 'Massive SSF & Endgame Crafting Upgrade',
        description:
          'Introduced tiered crafting orbs with guaranteed minimum mod levels, Exceptional bases, reworked Essences, refined Ritual Omens, and Hinekora’s Lock.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-third-edict/Panel12_1.png?key=yqIJoFSqAiZ_t_MR1FgBDQ',
        highlights: [
          {
            title: 'Greater & Perfect Currency Orbs',
            tag: 'Min Mod Tiers',
            desc: 'Higher-tier Transmutation, Augmentation, Regal, Exalt, and Chaos Orbs guarantee stronger modifier floors.'
          },
          {
            title: 'Reworked & Perfect Essences',
            tag: 'Targeted Mods',
            desc: 'Essences upgrade Magic items to Rare with a guaranteed mod; Perfect Essences replace a random mod with a specific target mod.'
          },
          {
            title: 'Hinekora’s Lock & New Omens',
            tag: 'Foresight',
            desc: 'Preview your exact next crafting outcome with Hinekora’s Lock and target prefixes/suffixes with upgraded Ritual Omens.'
          },
          {
            title: 'Asynchronous Trade',
            tag: 'Trade QoL',
            desc: 'Buy items from other players directly without needing the seller online.'
          }
        ]
      },
      {
        id: 'edict-endgame',
        badge: 'Endgame Expansion',
        title: '25 New Maps, Uber Encounters & 40 Lineage Supports',
        subtitle: 'Sandstorm, Maelstrom & Vaal Vault Atlas Bosses',
        description:
          'Expanded the Endgame Atlas with 25 new maps drawn from Act 4 and the Interludes, new Atlas boss encounters, and 40 Unique-tier Lineage Support Gems.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/the-third-edict/Panel14.png?key=f8efw-3UC1jQZIPJKH62HA',
        highlights: [
          {
            title: '25 New Endgame Maps',
            tag: 'Atlas',
            desc: 'Features Act 4 islands and Interlude biomes, monster families, and bosses.'
          },
          {
            title: 'Sandstorm, Maelstrom & Vaal Vault',
            tag: 'Uber Encounters',
            desc: 'Atlas encounters housing Uber versions of the Act 4 and Interlude final bosses with exclusive drop pools.'
          },
          {
            title: '40 Lineage Support Gems',
            tag: 'Endgame Chase',
            desc: 'Powerful unique-like Support Gems earned from endgame bosses and maps to unlock build-defining scaling.'
          }
        ]
      }
    ]
  },
  {
    id: 'poe2-02-hunt',
    game: 'poe2',
    eraGroup: '0.1 – 0.5.5 (Early Access Eras)',
    patch: '0.2',
    name: 'Dawn of the Hunt',
    dateRange: 'Apr 4, 2025 – Aug 2025',
    status: 'Core',
    shortDesc: 'Huntress class (Amazon & Ritualist), 5 new Ascendancies, Azmerian Wisps, Rogue Exiles & Corrupted Nexus',
    overview:
      'Path of Exile 2’s first major Early Access content update introduced the spear-and-buckler Huntress class, five new Ascendancy classes (Amazon, Ritualist, Smith of Kitava, Tactician, Lich), Raise Spectre & Summon Rhoa, 100+ Support Gems and Unique Items, 12 Azmerian Wisp types, Rogue Exiles, Unique Strongboxes, 7 new Endgame Maps, Corrupted Nexus cleansing, and Tower/Tablet overlaps.',
    keyRewards: [
      'Huntress Class + 5 New Ascendancies',
      '100+ Support Gems, 100+ Uniques & First Unique Charms',
      'Azmerian Wisps, Rogue Exile Uniques & Unique Strongboxes',
      'Corrupted Nexus Cleansing, 3-Tablet Towers & Corrupted Essences'
    ],
    ssfTips:
      'Follow Azmerian Wisps into Rare monsters whenever safe, Vaal-corrupt Essence encounters for Greater/Hysteria/Horror/Delirium/Insanity Essences, and stack up to 3 Tablets per Tower.',
    endgameBoss: 'Corrupted Nexus Amalgamations',
    relatedTab: { tabId: 'ascendancy2', label: 'Explore PoE 2 Ascendancies' },
    wikiSlug: 'Dawn_of_the_Hunt',
    announcementUrl: 'https://pathofexile2.com/hunt',
    heroBannerUrl:
      'https://web.poecdn.com/protected/image/poe2/announcements/dawn-of-the-hunt/banner.webp?v=1742355632282&key=Kub94PMojRR14enrDQ4fUQ',
    logoUrl:
      'https://web.poecdn.com/protected/image/poe2/announcements/dawn-of-the-hunt/logo.webp?key=I-bauHZodR6kzQX9UZbfOQ',
    showcaseSections: [
      {
        id: 'hunt-huntress',
        badge: 'New Class • DEX',
        title: 'The Huntress & 20 New Spear/Buckler Skills',
        subtitle: 'Hit-and-Run Melee/Ranged Hybrid + Buckler Parries',
        description:
          'An exiled Azmeri warrior wielding a Spear and Buckler, seamlessly weaving melee dashes, ranged spear throws, buckler parries, and beast-taming elemental fury—paired with two Ascendancies: Amazon and Ritualist.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/dawn-of-the-hunt/panels/huntress.webp?key=oDZ-rOl5zgNaFVBzL5siQw',
        highlights: [
          {
            title: 'The Amazon',
            tag: 'Huntress Ascendancy',
            desc: 'Elite guard to the Azmeri Elders mastering precision strikes, crit scaling, and combat perfection.'
          },
          {
            title: 'The Ritualist',
            tag: 'Huntress Ascendancy',
            desc: 'Embraces darker Azmeri traditions through ritualistic sacrifice and blood-infused power.'
          },
          {
            title: 'Raise Spectre & Summon Rhoa',
            tag: 'New Skills',
            desc: 'Trap almost any monster’s soul as a Spirit-cost Spectre, or mount a Rhoa minion to fire arrows/spears at full movement speed.'
          },
          {
            title: '100+ Supports & 100+ Uniques',
            tag: 'Build Variety',
            desc: 'Adds over 100 new Support Gems, Unique Spears & Bucklers, and the very first Unique Charms.'
          }
        ]
      },
      {
        id: 'hunt-ascendancies',
        badge: 'Three Bonus Ascendancies',
        title: 'Smith of Kitava, Tactician & Lich',
        subtitle: 'New Specializations for Warrior, Mercenary & Witch',
        description:
          'Expanded three existing classes with brand-new Ascendancy options ranging from custom forged weapons to phylactery chaos mastery.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/dawn-of-the-hunt/panels/smith-of-kitava.webp?key=ORsJDbsuXL0hdlCQXC5TTQ',
        highlights: [
          {
            title: 'Smith of Kitava (Warrior)',
            tag: 'Forged Gear',
            desc: 'Master blacksmiths channeling Kitava’s power to forge custom weapon and armour properties.'
          },
          {
            title: 'The Tactician (Mercenary)',
            tag: 'Command / Pin',
            desc: 'Blackguard Elite commander empowering allies, pinning foes, and directing artillery support.'
          },
          {
            title: 'The Lich (Witch)',
            tag: 'Chaos / Curses',
            desc: 'Sockets a Jewel as her Phylactery, sacrificing part of her soul for overwhelming Chaos and Curse scaling.'
          }
        ]
      },
      {
        id: 'hunt-wisps-exiles',
        badge: 'New Map Encounters',
        title: 'Azmerian Wisps, Rogue Exiles & Unique Strongboxes',
        subtitle: '12 Wisp Spirits, Smart PvP-Style Exiles & Escalating Strongboxes',
        description:
          'Maps come alive with fleeing Azmeri spirits that empower rare monsters, Dodge-Rolling Rogue Exiles who drop every piece of gear they wear, and 4 new Unique Strongboxes.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/dawn-of-the-hunt/panels/azmerian.webp?key=DyMoDj61xlELmTj0XxG8zg',
        highlights: [
          {
            title: '12 Azmerian Wisp Types',
            tag: 'Possession Loot',
            desc: 'Chase fleeing spirits to infuse packs and possess Rares/Uniques for new abilities and upgraded currency/rune drops.'
          },
          {
            title: 'Rogue Exiles',
            tag: 'Full Gear Drops',
            desc: 'Hostile exiles using player skills, Dodge Roll, and Uniques—slaying them drops every item they equipped.'
          },
          {
            title: 'The Ogham’s Legacy & Ixchel’s Torment',
            tag: 'Unique Strongboxes',
            desc: 'Revive escalating Rare monsters for stacked loot, or claim a specifically Corrupted Unique from Vaal-guarded chests.'
          }
        ]
      },
      {
        id: 'hunt-corruption-endgame',
        badge: 'Endgame Overhaul',
        title: 'Cleanse the Corruption, 7 New Maps & 3-Tablet Towers',
        subtitle: 'Corrupted Nexus Bosses, Corrupted Essences & Fractured Lake',
        description:
          'Rebalanced Atlas Towers so fewer Towers pack triple the punch (up to 3 Tablets each with double radius), added Corrupted Nexus zones to cleanse, Corrupted Essences, and 7 signature Unique Endgame Maps.',
        imageUrl:
          'https://web.poecdn.com/protected/image/poe2/announcements/dawn-of-the-hunt/panels/corruption.webp?key=_Wlg-BMBi0h9Am3nYg5SUw',
        highlights: [
          {
            title: 'Corrupted Nexus Cleansing',
            tag: 'Atlas Progression',
            desc: 'Defeat Corruption Amalgamation bosses inside a Corrupted Nexus to cleanse surrounding maps with fresh monsters, bosses, and rewards.'
          },
          {
            title: 'Fractured Lake, Ezomyte Megaliths & Silent Cave',
            tag: '7 New Maps',
            desc: 'Mirrored Rare fights ending in a reflecting Mirror craft, 10-wave boss gauntlets, and Greater Essence crystal caverns.'
          },
          {
            title: 'Corrupted Essences',
            tag: 'Vaal Crafting',
            desc: 'Vaal-corrupt Essence monoliths to upgrade into Greater Essences or exclusive Hysteria, Delirium, Horror, and Insanity Essences.'
          },
          {
            title: '3-Tablet Precursor Towers',
            tag: 'Juicing',
            desc: 'Drastically reduced Tower tedium while doubling Tablet area and allowing up to 3 Tablets per Tower.'
          }
        ]
      }
    ]
  },
  {
    id: 'poe2-01-launch',
    game: 'poe2',
    eraGroup: '0.1 – 0.5.5 (Early Access Eras)',
    patch: '0.1',
    name: 'Early Access Launch',
    dateRange: 'Dec 6, 2024 – Apr 2025',
    status: 'Core',
    shortDesc: 'Core PoE 2 campaign, Spirit system, Waystones & Citadels',
    overview:
      'Launched Path of Exile 2 with Dodge Roll, Spirit reservations, uncut Skill/Support/Spirit gems, the infinite Endgame Atlas of Waystones, and the Arbiter of Ash.',
    keyRewards: ['Permanent Campaign Boss Bonuses (+Spirit, +Res, +Life)', 'Uncut Skill/Spirit Gems', 'Waystones'],
    ssfTips: 'Never skip permanent campaign boss rewards—they grant +100 Spirit and +20% Elemental Resistances permanently.',
    endgameBoss: 'The Arbiter of Ash',
    relatedTab: { tabId: 'campaign', label: 'PoE 2 Campaign Guide' },
    wikiSlug: 'Path_of_Exile_2'
  },

  // ---- COLUMN 2: ATLAS ENDGAME MECHANICS ----
  {
    id: 'poe2-mech-breach',
    game: 'poe2',
    eraGroup: 'Atlas Endgame Mechanics',
    patch: 'Core',
    name: 'Breach',
    dateRange: 'Since Dec 6, 2024 (0.1+)',
    status: 'Core',
    shortDesc: 'Breach Rings (50% Quality), Catalysts & Xesht Pinnacle Boss',
    overview:
      'Open Breach hands in maps to fight dense monster waves, collect Breach Splinters, and farm exclusive Breach Rings that scale up to 50% Quality with Catalysts.',
    keyRewards: ['Breach Rings (50% Quality Cap)', 'Quality Catalysts', 'Hand of Wisdom and Action (HOWA)'],
    ssfTips: 'Breach is the single best source of raw density and jewelry upgrades in PoE 2 SSF—overlap Breach Precursor Tablets on Towers.',
    endgameBoss: 'Xesht, We That Are One',
    relatedTab: { tabId: 'atlas_planner', label: 'Plan Breach Tree' },
    wikiSlug: 'Breach'
  },
  {
    id: 'poe2-mech-delirium',
    game: 'poe2',
    eraGroup: 'Atlas Endgame Mechanics',
    patch: 'Core',
    name: 'Delirium (Distilled Emotions)',
    dateRange: 'Since Dec 6, 2024 (0.1+)',
    status: 'Core',
    shortDesc: 'Distilled Emotions, Amulet Instilling & Waystone Delirium',
    overview:
      'Step through Delirium Mirrors to earn 10 tiers of Distilled Emotions used to Instill passive notables onto Amulets and add permanent Delirium layers to Waystones.',
    keyRewards: ['10 Tiers of Distilled Emotions', 'Amulet Notable Instilling', 'Simulacrum Splinters'],
    ssfTips: 'Use 3-to-1 Reforging on excess low-tier Emotions (Ire/Guilt/Greed) to craft your target amulet notable early in SSF.',
    endgameBoss: 'Simulacrum (Kosis & Omniphobia)',
    relatedTab: { tabId: 'anoint_calculator', label: 'Distilled Emotions Calc' },
    wikiSlug: 'Delirium'
  },
  {
    id: 'poe2-mech-ritual',
    game: 'poe2',
    eraGroup: 'Atlas Endgame Mechanics',
    patch: 'Core',
    name: 'Ritual (Omens)',
    dateRange: 'Since Dec 6, 2024 (0.1+)',
    status: 'Core',
    shortDesc: 'Tribute Altars, Meta-Crafting Omens & King in the Mists',
    overview:
      'Clear Ritual Altars to spend or defer Tribute for PoE 2’s most powerful deterministic crafting items: Ritual Omens (Whittling, Dextral/Sinistral Erasure, Coronation).',
    keyRewards: ['45 Ritual Crafting Omens', 'Ingenuity Belt', 'Audience with the King'],
    ssfTips: 'Ritual Omens replace PoE 1’s Metamod bench—save every Omen of Whittling and Dextral/Sinistral Exaltation for endgame bases.',
    endgameBoss: 'The King in the Mists',
    relatedTab: { tabId: 'runes_sekhemas', label: 'Ritual Omens Reference' },
    wikiSlug: 'Ritual'
  },
  {
    id: 'poe2-mech-expedition',
    game: 'poe2',
    eraGroup: 'Atlas Endgame Mechanics',
    patch: 'Core',
    name: 'Expedition',
    dateRange: 'Since Dec 6, 2024 (0.1+)',
    status: 'Core',
    shortDesc: 'Logbooks, Vendor Crafting & Olroth Pinnacle Encounter',
    overview:
      'Detonate Runic Remnants in maps and Expedition Logbooks to earn artifacts for targeted vendor gear crafting and Olroth boss flasks.',
    keyRewards: ['Expedition Logbooks', 'Targeted Rare Gear Vendors', 'Olroth’s Resolve'],
    ssfTips: 'Read Remnant immunities carefully before detonating—avoid Damage Immunity mods that brick your build’s element.',
    endgameBoss: 'Olroth, Origin of the Fall',
    relatedTab: { tabId: 'atlas_planner', label: 'Plan Expedition Tree' },
    wikiSlug: 'Expedition'
  },

  // ---- COLUMN 3: PINNACLE & TRIAL MECHANICS ----
  {
    id: 'poe2-mech-abyss',
    game: 'poe2',
    eraGroup: 'Pinnacle & Trial Mechanics',
    patch: 'Core',
    name: 'Abyss',
    dateRange: 'Since Aug 29, 2025 (0.3+)',
    status: 'Core',
    shortDesc: 'Abyssal Depths, Stygian Spires & Socketable Jewels',
    overview:
      'Follow Abyssal fissures across maps into Abyssal Depths and Stygian Spires to farm high-impact socketable jewels and Abyss Atlas points.',
    keyRewards: ['Socketable Jewels', 'Abyssal Depths Boss Loot', 'Abyss Atlas Tree Points'],
    ssfTips: 'Abyss jewels are a flexible way to cap resistances, add flat damage, or hit stun/ailment thresholds.',
    relatedTab: { tabId: 'atlas_planner', label: 'Plan Abyss Tree' },
    wikiSlug: 'Abyss'
  },
  {
    id: 'poe2-mech-sekhemas',
    game: 'poe2',
    eraGroup: 'Pinnacle & Trial Mechanics',
    patch: 'Core',
    name: 'Trial of the Sekhemas',
    dateRange: 'Since Dec 6, 2024 (0.1+)',
    status: 'Core',
    shortDesc: 'Honour roguelike Ascendancy trial, Relics & Zarokh',
    overview:
      'Sanctum-inspired Ascendancy trial accessed via Djinn Baryas. Stack Honour Resistance (cap 75%) and Maximum Honour Relics to clear all 4 floors cleanly.',
    keyRewards: ['Ascendancy Points (1st–4th)', 'Time-Lost Jewels', 'Against the Darkness / Temporalis'],
    ssfTips: 'Capping 75% Honour Resistance on your Relic altar makes 4-floor Zarokh runs dramatically safer in SSF.',
    endgameBoss: 'Zarokh, the Temporal',
    relatedTab: { tabId: 'labyrinth', label: 'Trials of Ascendancy Guide' },
    wikiSlug: 'Trial_of_the_Sekhemas'
  },
  {
    id: 'poe2-mech-chaos',
    game: 'poe2',
    eraGroup: 'Pinnacle & Trial Mechanics',
    patch: 'Core',
    name: 'Trial of Chaos (Ultimatum)',
    dateRange: 'Since Dec 6, 2024 (0.1+)',
    status: 'Core',
    shortDesc: '10-round risk-reward Ascendancy trial, Soul Cores & Trialmaster',
    overview:
      'Inscribed Ultimatum trial where you pick a crippling tribulation modifier each room across 10 rounds, earning Soul Cores and Fate fragments for the Trialmaster.',
    keyRewards: ['Ascendancy Points', 'Soul Cores', 'Adorned / Mahuxotl’s Machination'],
    ssfTips: 'Review the 120 Trial of Chaos danger ratings before picking rooms—avoid Impending Doom and Stalking Shade on slow builds.',
    endgameBoss: 'The Trialmaster',
    relatedTab: { tabId: 'runes_sekhemas', label: 'Trial of Chaos Modifiers' },
    wikiSlug: 'Trial_of_Chaos'
  },
  {
    id: 'poe2-mech-towers',
    game: 'poe2',
    eraGroup: 'Pinnacle & Trial Mechanics',
    patch: 'Core',
    name: 'Precursor Towers & Citadels',
    dateRange: 'Since Dec 6, 2024 (0.1+)',
    status: 'Core',
    shortDesc: 'Tablet overlap juicing, Crisis Fragments & Arbiter of Ash',
    overview:
      'Clear Lost Towers on the Atlas to socket Precursor Tablets that radiate league mechanics and +Quantity across nearby nodes, while hunting Iron/Copper/Stone Citadels.',
    keyRewards: ['Crisis Fragments', 'Radiated +Quantity / +Rare Monster Maps', 'Arbiter Pinnacle Uniques'],
    ssfTips: 'Always clear 2–3 overlapping Towers first and roll +Waystone Quantity & +Breach/Ritual Tablets before running Irradiated T15s.',
    endgameBoss: 'The Arbiter of Ash',
    relatedTab: { tabId: 'atlas', label: 'PoE 2 Endgame Atlas Guide' },
    wikiSlug: 'Atlas_of_Worlds'
  }
];

export function getSeasonMechanicsForGame(game: 'poe1' | 'poe2'): SeasonMechanicEntry[] {
  return game === 'poe2' ? POE2_SEASON_MECHANICS : POE1_SEASON_MECHANICS;
}

export function getGroupedSeasonMechanics(game: 'poe1' | 'poe2'): Array<{
  eraGroup: string;
  items: SeasonMechanicEntry[];
}> {
  const list = getSeasonMechanicsForGame(game);
  const map = new Map<string, SeasonMechanicEntry[]>();
  for (const item of list) {
    const arr = map.get(item.eraGroup) || [];
    arr.push(item);
    map.set(item.eraGroup, arr);
  }
  return Array.from(map.entries()).map(([eraGroup, items]) => ({ eraGroup, items }));
}
