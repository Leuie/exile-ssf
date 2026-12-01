export type GameVersion = 'poe1' | 'poe2';

export interface RouteDefinition {
  tabId: string;
  path: string;
  poe2Path?: string;
  aliases?: string[];
  poe2Aliases?: string[];
  label: string;
  poe2Label?: string;
  gameOverride?: GameVersion;
}

/**
 * Single source of truth for static page routes, legacy aliases,
 * display labels, and game-locked/game-numbered tool routes across Exile SSF.
 */
export const ROUTE_DEFINITIONS: RouteDefinition[] = [
  {
    tabId: 'home',
    path: '/',
    aliases: ['/home', '/manifesto'],
    label: 'Home Overview'
  },
  {
    tabId: 'oldhome',
    path: '/oldhome',
    label: 'Legacy Home'
  },
  {
    tabId: 'private_league_hub',
    path: '/leagues',
    aliases: ['/privateleaguehub', '/private-league-hub'],
    label: 'Private League Hub'
  },
  {
    tabId: 'patch_notes',
    path: '/patch-notes',
    aliases: ['/patchnotes'],
    label: 'Patch Notes'
  },
  {
    tabId: 'builds',
    path: '/builds',
    aliases: ['/build-hub'],
    label: 'Builds Hub'
  },
  {
    tabId: 'cheat_sheets',
    path: '/cheat-sheets',
    aliases: ['/cheatsheets'],
    label: 'Mechanic Cheat Sheets'
  },
  {
    tabId: 'crafting_bench',
    path: '/crafting-bench',
    aliases: ['/bench'],
    label: 'Crafting Bench & Stash'
  },
  {
    tabId: 'regex_studio',
    path: '/regex',
    aliases: ['/regex-studio'],
    label: 'Regex Studio'
  },
  {
    tabId: 'wealth_analytics',
    path: '/assets1/analytics',
    poe2Path: '/assets2/analytics',
    aliases: ['/assets/analytics', '/wealth-analytics', '/wealth/analytics', '/wealth_analytics'],
    label: 'Wealth Analytics'
  },
  {
    tabId: 'asset_tracker',
    path: '/assets1',
    poe2Path: '/assets2',
    aliases: ['/assets', '/asset-tracker', '/farming', '/drops', '/wealth'],
    label: 'Asset Tracker'
  },
  {
    tabId: 'map_tracker',
    path: '/maps1',
    poe2Path: '/maps2',
    aliases: ['/maps', '/map-tracker'],
    label: 'Map Tracker'
  },
  {
    tabId: 'tools_directory',
    path: '/tools',
    aliases: [
      '/tools-directory',
      '/crafting-simulator',
      '/craft-sim',
      '/poe2',
      '/poe2-hub',
      '/wiki',
      '/poewiki',
      '/poe2-wiki',
      '/poedb',
      '/poe2-db',
      '/poe-ninja',
      '/ninja'
    ],
    label: 'Tools Directory'
  },
  {
    tabId: 'anoint_calculator',
    path: '/anoint-calculator1',
    poe2Path: '/anoint-calculator2',
    aliases: ['/anoint-calculator', '/anoint'],
    poe2Aliases: ['/instill', '/emotions-calculator'],
    label: 'Anoint Calculator',
    poe2Label: 'Distilled Emotions Calculator'
  },
  {
    tabId: 'levelling_uniques',
    path: '/levelling-uniques1',
    poe2Path: '/levelling-uniques2',
    aliases: ['/levelling-uniques', '/leveling-uniques'],
    label: 'Levelling Uniques'
  },
  {
    tabId: 'item_compare',
    path: '/item-compare1',
    poe2Path: '/item-compare2',
    aliases: ['/item-compare', '/compare'],
    label: 'Compare Item & Upgrade'
  },
  {
    tabId: 'notes_whiteboard',
    path: '/notes1',
    poe2Path: '/notes2',
    aliases: ['/notes', '/whiteboard'],
    label: 'Notes & Whiteboard'
  },
  {
    tabId: 'ascendancy1',
    path: '/ascendancy1',
    aliases: ['/ascendancy-picker', '/ascendancies'],
    label: 'PoE 1 Ascendancies',
    gameOverride: 'poe1'
  },
  {
    tabId: 'ascendancy2',
    path: '/ascendancy2',
    label: 'PoE 2 Ascendancies',
    gameOverride: 'poe2'
  },
  {
    tabId: 'tattoos_runegrafts',
    path: '/tattoos-runegrafts1',
    aliases: ['/tattoos-runegrafts', '/tattoos', '/runegrafts', '/mechanics-helper'],
    label: 'Tattoos & Runegrafts',
    gameOverride: 'poe1'
  },
  {
    tabId: 'runes_sekhemas',
    path: '/runes-sekhemas2',
    aliases: ['/runes-sekhemas', '/runes'],
    label: 'Runes & Sekhemas',
    gameOverride: 'poe2'
  },
  {
    tabId: 'season_mechanics',
    path: '/season-mechanics1',
    poe2Path: '/season-mechanics2',
    aliases: ['/season-mechanics', '/seasons', '/league-mechanics'],
    label: 'Season Mechanics',
    poe2Label: 'Season Mechanics'
  },
  {
    tabId: 'feedback',
    path: '/changelog',
    aliases: ['/feedback', '/roadmap'],
    label: 'Changelog & Feedback'
  },
  {
    tabId: 'atlas',
    path: '/atlas',
    label: 'Atlas & Mapping',
    poe2Label: 'Atlas & Waystones'
  },
  {
    tabId: 'campaign',
    path: '/campaign',
    aliases: ['/acts'],
    label: 'Acts 1 to 10',
    poe2Label: 'Campaign (Acts 1–3)'
  },
  {
    tabId: 'labyrinth',
    path: '/labyrinth',
    aliases: ['/lab', '/trials'],
    label: "Lord's Labyrinth",
    poe2Label: 'Trials of Ascendancy'
  },
  {
    tabId: 'defenses',
    path: '/defenses',
    aliases: ['/defense'],
    label: 'Defense'
  },
  {
    tabId: 'offenses',
    path: '/offenses',
    aliases: ['/offense'],
    label: 'Offense'
  },
  {
    tabId: 'vendor_recipes',
    path: '/vendor-recipes',
    aliases: ['/recipes'],
    label: 'Vendor Formulas',
    poe2Label: 'Salvage & Reforging'
  },
  {
    tabId: 'sabrewulf',
    path: '/sabrewulf',
    label: 'Sabrewulf Bench'
  },
  {
    tabId: 'build_planner',
    path: '/build-planner1',
    poe2Path: '/build-planner2',
    aliases: ['/build-planner'],
    label: 'Build Planner'
  },
  {
    tabId: 'passive_planner',
    path: '/passive-planner1',
    poe2Path: '/passive-planner2',
    aliases: ['/passive-planner'],
    label: 'Passive Tree Planner'
  },
  {
    tabId: 'atlas_planner',
    path: '/atlas-planner1',
    poe2Path: '/atlas-planner2',
    aliases: ['/atlas-planner'],
    label: 'Atlas Tree Planner'
  },
  {
    tabId: 'about',
    path: '/about',
    label: 'About Exile SSF'
  },
  {
    tabId: 'privacy',
    path: '/privacy',
    aliases: ['/privacy-policy'],
    label: 'Privacy Policy'
  }
];

/** Dynamic/virtual tabs that have parameterized URLs or share a view */
const DYNAMIC_TAB_LABELS: Record<string, { label: string; poe2Label?: string }> = {
  manifesto: { label: 'Home Overview' },
  single_league: { label: 'Private League' },
  private_league: { label: 'Private League' },
  private_leagues: { label: 'Private League Hub' },
  armory: { label: 'Character Armory' },
  exile_profile: { label: 'Exile Profile' },
  poe2_hub: { label: 'PoE 2 Hub & Roadmap' },
  build_doctor: { label: 'Builds Hub' },
  build_ingest: { label: 'Builds Hub' },
  ascendancy_picker: { label: 'Ascendancies' },
  mechanics_helper: { label: 'Tattoos & Runegrafts', poe2Label: 'Runes & Sekhemas' }
};

const ROUTE_BY_TAB = new Map<string, RouteDefinition>();
const ROUTE_BY_PATH = new Map<string, RouteDefinition>();
const POE2_EXPLICIT_PATHS = new Set<string>([
  '/poe2',
  '/poe2-hub',
  '/poe2-wiki',
  '/poe2-db'
]);
const POE1_EXPLICIT_PATHS = new Set<string>();

for (const def of ROUTE_DEFINITIONS) {
  ROUTE_BY_TAB.set(def.tabId, def);
  const normP1 = def.path.toLowerCase();
  ROUTE_BY_PATH.set(normP1, def);
  if (def.poe2Path) {
    POE1_EXPLICIT_PATHS.add(normP1);
    const normP2 = def.poe2Path.toLowerCase();
    ROUTE_BY_PATH.set(normP2, def);
    POE2_EXPLICIT_PATHS.add(normP2);
  }
  if (def.gameOverride === 'poe2') {
    POE2_EXPLICIT_PATHS.add(normP1);
  } else if (def.gameOverride === 'poe1') {
    POE1_EXPLICIT_PATHS.add(normP1);
  }
  if (def.aliases) {
    for (const alias of def.aliases) {
      const normA = alias.toLowerCase();
      ROUTE_BY_PATH.set(normA, def);
      if (def.gameOverride === 'poe2') POE2_EXPLICIT_PATHS.add(normA);
    }
  }
  if (def.poe2Aliases) {
    for (const alias of def.poe2Aliases) {
      const normA = alias.toLowerCase();
      ROUTE_BY_PATH.set(normA, def);
      POE2_EXPLICIT_PATHS.add(normA);
    }
  }
}

const GAME_PAIRED_TABS: Array<{ poe1: string; poe2: string }> = [
  { poe1: 'ascendancy1', poe2: 'ascendancy2' },
  { poe1: 'tattoos_runegrafts', poe2: 'runes_sekhemas' }
];

function normalizePath(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/\/+$/, '');
  if (!cleaned) return '/';
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

function normalizeHash(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/^#\/?/, '').replace(/\/+$/, '');
  return cleaned ? `/${cleaned}` : '';
}

export function resolveTabFromLocation(pathname: string, hash = '', search = ''): string {
  const path = normalizePath(pathname);
  const hashPath = normalizeHash(hash);

  // Dynamic parameterized routes first
  if (
    path.startsWith('/league/') ||
    hashPath.startsWith('/league/') ||
    (path.startsWith('/privateleaguehub/') && path !== '/privateleaguehub') ||
    (hashPath.startsWith('/privateleaguehub/') && hashPath !== '/privateleaguehub')
  ) {
    return 'single_league';
  }

  if (search) {
    try {
      const searchParams = new URLSearchParams(search);
      if (searchParams.get('league') || searchParams.get('id')) {
        return 'single_league';
      }
    } catch {}
  }

  if (
    path.startsWith('/exile/') ||
    path.startsWith('/player/') ||
    hashPath.startsWith('/exile/') ||
    hashPath.startsWith('/player/')
  ) {
    return 'exile_profile';
  }

  if (
    path === '/armory' ||
    path.startsWith('/armory/') ||
    path === '/character' ||
    path.startsWith('/character/') ||
    hashPath === '/armory' ||
    hashPath.startsWith('/armory/')
  ) {
    return 'armory';
  }

  const byPath = ROUTE_BY_PATH.get(path);
  if (byPath) return byPath.tabId;

  if (hashPath) {
    const byHash = ROUTE_BY_PATH.get(hashPath);
    if (byHash) return byHash.tabId;
  }

  return 'home';
}

export function getInitialGameFromPath(pathname: string): GameVersion {
  const path = normalizePath(pathname);
  if (POE2_EXPLICIT_PATHS.has(path)) return 'poe2';
  const def = ROUTE_BY_PATH.get(path);
  if (def?.gameOverride) return def.gameOverride;
  return 'poe1';
}

export function getExplicitGameFromPath(pathname: string): GameVersion | null {
  const path = normalizePath(pathname);
  if (POE2_EXPLICIT_PATHS.has(path)) return 'poe2';
  if (POE1_EXPLICIT_PATHS.has(path)) return 'poe1';
  return null;
}

export function resolveCanonicalTab(tabId: string, selectedGame: GameVersion): string {
  if (tabId === 'ascendancy_picker') {
    return selectedGame === 'poe2' ? 'ascendancy2' : 'ascendancy1';
  }
  if (tabId === 'mechanics_helper') {
    return selectedGame === 'poe2' ? 'runes_sekhemas' : 'tattoos_runegrafts';
  }
  return tabId;
}

export function getGameOverrideForTab(tabId: string): GameVersion | null {
  return ROUTE_BY_TAB.get(tabId)?.gameOverride ?? null;
}

export function hasGameSpecificPath(tabId: string): boolean {
  return Boolean(ROUTE_BY_TAB.get(tabId)?.poe2Path);
}

export function getPairedTabForGame(activeTab: string, nextGame: GameVersion): string | null {
  for (const pair of GAME_PAIRED_TABS) {
    if (activeTab === pair.poe1 && nextGame === 'poe2') return pair.poe2;
    if (activeTab === pair.poe2 && nextGame === 'poe1') return pair.poe1;
  }
  return null;
}

export function getPathForTab(tabId: string, selectedGame: GameVersion = 'poe1'): string | null {
  const canonical = resolveCanonicalTab(tabId, selectedGame);
  if (canonical === 'private_leagues') return '/leagues';
  if (canonical === 'poe2_hub') return '/poe2';
  if (canonical === 'build_doctor' || canonical === 'build_ingest') return '/builds';
  if (canonical === 'manifesto') return '/';
  const def = ROUTE_BY_TAB.get(canonical);
  if (!def) return null;
  if (selectedGame === 'poe2' && def.poe2Path) return def.poe2Path;
  return def.path;
}

export function getLabelForTab(tabId: string, selectedGame: GameVersion = 'poe1'): string {
  const def = ROUTE_BY_TAB.get(tabId);
  if (def) {
    return selectedGame === 'poe2' && def.poe2Label ? def.poe2Label : def.label;
  }
  const dyn = DYNAMIC_TAB_LABELS[tabId];
  if (dyn) {
    return selectedGame === 'poe2' && dyn.poe2Label ? dyn.poe2Label : dyn.label;
  }
  return tabId;
}
