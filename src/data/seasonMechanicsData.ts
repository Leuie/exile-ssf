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
  // ---- COLUMN 1: UPCOMING MILESTONES ----
  {
    id: 'poe2-10-launch',
    game: 'poe2',
    eraGroup: 'Upcoming Milestones',
    patch: '1.0',
    name: 'Conquerors of Wraeclast',
    dateRange: 'Dec 11, 2026 (Upcoming)',
    status: 'Upcoming',
    shortDesc: '1.0 Full Launch — 6-Act Campaign, Conquerors of Wraeclast & New Classes',
    overview:
      'Path of Exile 2 1.0 full launch expansion arriving December 11, 2026—completing the 6-Act campaign, launching the Conquerors of Wraeclast challenge league, and expanding classes, ascendancies, and endgame progression.',
    keyRewards: ['Conquerors of Wraeclast 1.0 Challenge League', 'Full 6-Act Story Campaign', 'Expanded Classes & Ascendancies'],
    ssfTips: 'Keep your Build Planner templates saved across Early Access—you can clone and adapt them as soon as Conquerors of Wraeclast launches on December 11, 2026.',
    relatedTab: { tabId: 'build_planner', label: 'Plan Builds for 1.0' },
    wikiSlug: 'Path_of_Exile_2'
  },

  // ---- COLUMN 2: 0.1 – 0.5 (EARLY ACCESS ERAS) ----
  {
    id: 'poe2-05-ancients',
    game: 'poe2',
    eraGroup: '0.1 – 0.5 (Early Access Eras)',
    patch: '0.5',
    name: 'Return of the Ancients',
    dateRange: 'May 29, 2026 – Present',
    status: 'Current',
    shortDesc: 'Acts 4–5 expansion, 8 Atlas Sub-Trees, Emotions & Tablets',
    overview:
      'Current Path of Exile 2 Early Access milestone expanding the campaign through Act 5, refining all 8 Atlas Sub-Trees (Breach, Delirium, Ritual, Expedition, Abyss, Temple, Genesis, Masters), and updating Distilled Emotion recipes.',
    keyRewards: ['8 Atlas Sub-Tree Specializations', '875 Distilled Emotion Instills', 'Precursor Tablet Overlaps'],
    ssfTips: 'Use the interactive PoE 2 Atlas Tree Planner and Distilled Emotions Calculator to map out Waystone sustain before juicing T15s.',
    relatedTab: { tabId: 'atlas_planner', label: 'PoE 2 Atlas Planner' },
    wikiSlug: 'Path_of_Exile_2'
  },
  {
    id: 'poe2-04-vaal',
    game: 'poe2',
    eraGroup: '0.1 – 0.5 (Early Access Eras)',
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
    eraGroup: '0.1 – 0.5 (Early Access Eras)',
    patch: '0.3',
    name: 'The Third Edict',
    dateRange: 'Aug 29, 2025 – Dec 2025',
    status: 'Core',
    shortDesc: 'Support gem & crafting overhaul, Abyss & Waystone balance',
    overview:
      'Major balance and crafting pass introducing expanded Support Gem interactions, Reforging Bench recipes, Abyssal endgame encounters, and smoother Waystone tier progression.',
    keyRewards: ['Reforging 3-to-1 Upgrades', 'Expanded Support Gems', 'New Endgame Uniques'],
    ssfTips: 'Remember the Salvage Bench & Reforging Bench in town—salvage quality/socketed drops for Artificer’s Orbs and Whetstones.',
    relatedTab: { tabId: 'vendor_recipes', label: 'Salvage & Reforging' },
    wikiSlug: 'Path_of_Exile_2'
  },
  {
    id: 'poe2-02-hunt',
    game: 'poe2',
    eraGroup: '0.1 – 0.5 (Early Access Eras)',
    patch: '0.2',
    name: 'Dawn of the Hunt',
    dateRange: 'Apr 4, 2025 – Aug 2025',
    status: 'Core',
    shortDesc: 'Huntress class, Spears/Bucklers, Azmerian Wisps & Rogue Exiles',
    overview:
      'Added the Huntress class (Amazon & Ritualist ascendancies), Spear & Buckler combat, Azmerian Wisps that possess rare monsters, and dangerous Rogue Exiles in maps.',
    keyRewards: ['Azmerian Wisp-Possessed Loot', 'Rogue Exile Uniques', 'Spear & Buckler Bases'],
    ssfTips: 'Follow Azmerian Wisps into Rare monsters whenever safe—they dramatically boost currency and rune drops.',
    relatedTab: { tabId: 'ascendancy2', label: 'PoE 2 Ascendancies' },
    wikiSlug: 'Dawn_of_the_Hunt'
  },
  {
    id: 'poe2-01-launch',
    game: 'poe2',
    eraGroup: '0.1 – 0.5 (Early Access Eras)',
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
