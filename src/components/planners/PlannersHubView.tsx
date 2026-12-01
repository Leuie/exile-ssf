import React, { useEffect, useMemo, useState } from 'react';
import {
  GitBranch,
  Hammer,
  Flame,
  Compass,
  Network,
  Swords,
  Plus,
  Copy,
  Trash2,
  Save,
  Cloud,
  Download,
  Upload,
  CheckCircle2,
  RefreshCw,
  Layers,
  Sparkles,
  FileText,
  AlertCircle,
  Share2,
  Link2,
  RotateCcw
} from 'lucide-react';
import type { UserAccount } from '../../types';
import { fetchUserToolState, saveUserToolState, resolvePobUrl } from '../../services/cloudSync';
import { decodePoBCode, parsePoBXml } from '../../utils/pobDecoder';
import {
  POE1_CLASSES,
  encodePassiveTreeToPobCode,
  encodePoeTreeUrl,
  importPassiveTreeFromAny
} from '../../utils/passiveTreeCodec';
import { OfficialPassiveTreeCanvas } from '../profile/OfficialPassiveTreeCanvas';
import { AtlasSkillTreePlanner } from '../maps/AtlasSkillTreePlanner';
import type { CharacterGearSnapshot } from '../profile/CharacterPaperdollView';

export type PlannerMode = 'build' | 'passive' | 'atlas';

interface PlannersHubViewProps {
  initialMode: PlannerMode;
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
  onNavigateTab?: (tab: string) => void;
}

interface BuildPlanVersion {
  id: string;
  game: 'poe1' | 'poe2';
  name: string;
  versionLabel: string;
  className: string;
  ascendancy: string;
  mainSkill: string;
  linkSetup: string;
  keyUniques: string;
  defensesPlan: string;
  offensesPlan: string;
  pobUrl: string;
  notes: string;
  updatedAtIso: string;
}

interface PassiveTreePlanVersion {
  id: string;
  game: 'poe1' | 'poe2';
  name: string;
  versionLabel: string;
  className: string;
  allocatedHashes: number[];
  notes: string;
  weaponSetNotes: string;
  updatedAtIso: string;
}

type Poe2AtlasTreeKey =
  | 'atlas'
  | 'breach'
  | 'delirium'
  | 'ritual'
  | 'expedition'
  | 'abyss'
  | 'temple'
  | 'genesis'
  | 'masters';

interface Poe2AtlasSubTreeState {
  points: number;
  keyNotables: string;
  notes: string;
}

const POE2_ATLAS_TREES: Array<{
  key: Poe2AtlasTreeKey;
  label: string;
  maxPoints: number;
  accent: string;
  defaultNotables: string;
}> = [
  { key: 'atlas', label: 'Atlas', maxPoints: 40, accent: 'text-amber-300 border-amber-500/40 bg-amber-500/15', defaultNotables: 'Waystone Sustain, Local Knowledge, Deadly Evolution, Precursor Influence' },
  { key: 'breach', label: 'Breach', maxPoints: 8, accent: 'text-purple-300 border-purple-500/40 bg-purple-500/15', defaultNotables: 'Crumbling Walls, Frantic Invasion, Grasping Hands, Rising Pyre' },
  { key: 'delirium', label: 'Delirium', maxPoints: 8, accent: 'text-slate-200 border-slate-500/40 bg-slate-500/15', defaultNotables: 'Would You Like to See My Face?, Get Out of My Head, Mirrors of Delirium' },
  { key: 'ritual', label: 'Ritual', maxPoints: 8, accent: 'text-rose-300 border-rose-500/40 bg-rose-500/15', defaultNotables: 'Spreading Darkness, Tempting Offers, Omen of Resurgence, Deferred Favours' },
  { key: 'expedition', label: 'Expedition', maxPoints: 8, accent: 'text-sky-300 border-sky-500/40 bg-sky-500/15', defaultNotables: 'Extreme Archaeology, Detailed Records, Runic Monsters, Logbook Quantity' },
  { key: 'abyss', label: 'Abyss', maxPoints: 8, accent: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15', defaultNotables: 'Abyssal Depths, Stygian Spires, Pit Fiends, Jewel & Socket Rewards' },
  { key: 'temple', label: 'Temple', maxPoints: 8, accent: 'text-orange-300 border-orange-500/40 bg-orange-500/15', defaultNotables: 'Vaal Architects, Locus of Corruption, Double Corrupt Chambers, Soul Core Vaults' },
  { key: 'genesis', label: 'Genesis Tree', maxPoints: 8, accent: 'text-pink-300 border-pink-500/40 bg-pink-500/15', defaultNotables: 'Genesis Roots, Ancient Bloom, Primordial Catalysts, Boss Fragments' },
  { key: 'masters', label: 'Atlas Masters', maxPoints: 8, accent: 'text-yellow-300 border-yellow-500/40 bg-yellow-500/15', defaultNotables: 'Master Mission Chance, Pinnacle Boss Difficulty, Citadel Crisis Fragments' }
];

interface Poe2AtlasPlanVersion {
  id: string;
  name: string;
  versionLabel: string;
  trees: Record<Poe2AtlasTreeKey, Poe2AtlasSubTreeState>;
  tabletStrategy: string;
  notes: string;
  updatedAtIso: string;
}

const LOCAL_BUILD_PLANS_KEY = 'exile_ssf_build_planner_versions_v1';
const LOCAL_PASSIVE_PLANS_KEY = 'exile_ssf_passive_planner_versions_v1';
const LOCAL_POE2_ATLAS_PLANS_KEY = 'exile_ssf_poe2_atlas_planner_versions_v1';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function readLocalArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function createStarterBuildPlan(game: 'poe1' | 'poe2'): BuildPlanVersion {
  return {
    id: makeId('build'),
    game,
    name: game === 'poe1' ? 'My SSF League Starter' : 'My PoE 2 SSF Plan',
    versionLabel: 'v1 • League Start',
    className: game === 'poe1' ? 'Witch' : 'Sorceress',
    ascendancy: game === 'poe1' ? 'Elementalist' : 'Stormweaver',
    mainSkill: game === 'poe1' ? 'Righteous Fire / Fire Trap' : 'Spark + Archmage',
    linkSetup: game === 'poe1' ? 'Main Skill + Burning Damage + Elemental Focus + Efficacy' : 'Spark + Acceleration + Persistence + Arcane Tempo',
    keyUniques: game === 'poe1' ? 'Rise of the Phoenix (early), Cloak of Flame' : 'Everlasting Gaze, Kitoko’s Current',
    defensesPlan: game === 'poe1' ? '75–85% Max Res, 20k+ Armour, 100% Suppress or Block, Auto Flasks' : '4,500+ ES with Grim Feast, 75% Ele Res, Thawing Charm, ES Stun Threshold',
    offensesPlan: game === 'poe1' ? 'Fire DoT Multi, Exposure, Flammability, Malevolence' : '+4 Lightning Wand/Focus, Exposure, Conductivity, Cast on Shock',
    pobUrl: '',
    notes: 'Clone this version when transitioning from Campaign → Maps → Endgame so you can compare upgrades over time.',
    updatedAtIso: new Date().toISOString()
  };
}

function createStarterPassivePlan(game: 'poe1' | 'poe2'): PassiveTreePlanVersion {
  return {
    id: makeId('tree'),
    game,
    name: game === 'poe1' ? 'New Passive Tree' : 'PoE 2 Passive Spec',
    versionLabel: '',
    className: game === 'poe1' ? 'Marauder' : 'Monk',
    allocatedHashes: [],
    notes: 'Pick your character class to begin from its starting node. Click any node to auto-path from your tree.',
    weaponSetNotes: game === 'poe2' ? 'Set 1 (12 pts): Clear / AoE • Set 2 (12 pts): Boss Curse & Exposure' : '',
    updatedAtIso: new Date().toISOString()
  };
}

const POE2_CLASSES = ['Monk', 'Sorceress', 'Witch', 'Ranger', 'Mercenary', 'Warrior', 'Huntress', 'Druid'] as const;

function buildDefaultPoe2Trees(): Record<Poe2AtlasTreeKey, Poe2AtlasSubTreeState> {
  return {
    atlas: { points: 30, keyNotables: POE2_ATLAS_TREES[0].defaultNotables, notes: 'Prioritize Waystone drop chance and Quantity first.' },
    breach: { points: 0, keyNotables: POE2_ATLAS_TREES[1].defaultNotables, notes: '' },
    delirium: { points: 0, keyNotables: POE2_ATLAS_TREES[2].defaultNotables, notes: '' },
    ritual: { points: 0, keyNotables: POE2_ATLAS_TREES[3].defaultNotables, notes: '' },
    expedition: { points: 0, keyNotables: POE2_ATLAS_TREES[4].defaultNotables, notes: '' },
    abyss: { points: 0, keyNotables: POE2_ATLAS_TREES[5].defaultNotables, notes: '' },
    temple: { points: 0, keyNotables: POE2_ATLAS_TREES[6].defaultNotables, notes: '' },
    genesis: { points: 0, keyNotables: POE2_ATLAS_TREES[7].defaultNotables, notes: '' },
    masters: { points: 0, keyNotables: POE2_ATLAS_TREES[8].defaultNotables, notes: '' }
  };
}

function normalizePoe2AtlasPlan(raw: any): Poe2AtlasPlanVersion {
  const defaults = buildDefaultPoe2Trees();
  const incoming = raw?.trees && typeof raw.trees === 'object' ? raw.trees : {};
  const trees = { ...defaults };
  for (const t of POE2_ATLAS_TREES) {
    if (incoming[t.key]) {
      trees[t.key] = {
        points: Number(incoming[t.key].points) || 0,
        keyNotables: String(incoming[t.key].keyNotables ?? defaults[t.key].keyNotables),
        notes: String(incoming[t.key].notes ?? '')
      };
    }
  }
  // Migrate legacy flat fields if present
  if (!raw?.trees) {
    if (typeof raw?.coreAtlasPoints === 'number') trees.atlas.points = raw.coreAtlasPoints;
    if (typeof raw?.breachPoints === 'number') trees.breach.points = raw.breachPoints;
    if (typeof raw?.deliriumPoints === 'number') trees.delirium.points = raw.deliriumPoints;
    if (typeof raw?.ritualPoints === 'number') trees.ritual.points = raw.ritualPoints;
    if (typeof raw?.expeditionPoints === 'number') trees.expedition.points = raw.expeditionPoints;
    if (typeof raw?.bossPoints === 'number') trees.masters.points = raw.bossPoints;
  }
  return {
    id: String(raw?.id || makeId('p2atlas')),
    name: String(raw?.name || 'SSF Waystone & Content Trees'),
    versionLabel: String(raw?.versionLabel || ''),
    trees,
    tabletStrategy: String(raw?.tabletStrategy || ''),
    notes: String(raw?.notes || ''),
    updatedAtIso: String(raw?.updatedAtIso || new Date().toISOString())
  };
}

function createStarterPoe2AtlasPlan(): Poe2AtlasPlanVersion {
  return {
    id: makeId('p2atlas'),
    name: 'SSF Waystone & Content Trees',
    versionLabel: 'v1 • League Start',
    trees: buildDefaultPoe2Trees(),
    tabletStrategy: 'Overlap 3 Precursor Towers with +Quantity of Waystones & +Rare Monsters before running Irradiated/Corrupted T15s.',
    notes: 'Clone this version once you unlock full 8/8 points across Breach, Delirium, Ritual, Expedition, Abyss, Temple, Genesis Tree, and Atlas Masters.',
    updatedAtIso: new Date().toISOString()
  };
}

export const PlannersHubView: React.FC<PlannersHubViewProps> = ({
  initialMode,
  selectedGame,
  onSelectGame,
  userAccount,
  onNavigateTab
}) => {
  const [mode, setMode] = useState<PlannerMode>(initialMode);
  const [cloudStatus, setCloudStatus] = useState<string | null>(null);
  const [importInput, setImportInput] = useState<string>('');
  const [importing, setImporting] = useState<boolean>(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // ---------------- BUILD PLANNER STATE ----------------
  const [buildPlans, setBuildPlans] = useState<BuildPlanVersion[]>(() => {
    const local = readLocalArray<BuildPlanVersion>(LOCAL_BUILD_PLANS_KEY);
    return local.length > 0 ? local : [createStarterBuildPlan('poe1'), createStarterBuildPlan('poe2')];
  });
  const [selectedBuildId, setSelectedBuildId] = useState<string>('');

  // ---------------- PASSIVE TREE PLANNER STATE ----------------
  const [passivePlans, setPassivePlans] = useState<PassiveTreePlanVersion[]>(() => {
    const local = readLocalArray<PassiveTreePlanVersion>(LOCAL_PASSIVE_PLANS_KEY);
    return local.length > 0 ? local : [createStarterPassivePlan('poe1'), createStarterPassivePlan('poe2')];
  });
  const [selectedPassiveId, setSelectedPassiveId] = useState<string>('');
  const [comparePassiveId, setComparePassiveId] = useState<string>('');
  const [isPassiveMaximized, setIsPassiveMaximized] = useState<boolean>(false);
  const [passiveImportInput, setPassiveImportInput] = useState<string>('');
  const [passiveShareMessage, setPassiveShareMessage] = useState<string | null>(null);

  // ---------------- POE 2 ATLAS PLANNER STATE ----------------
  const [poe2AtlasPlans, setPoe2AtlasPlans] = useState<Poe2AtlasPlanVersion[]>(() => {
    const local = readLocalArray<any>(LOCAL_POE2_ATLAS_PLANS_KEY).map(normalizePoe2AtlasPlan);
    return local.length > 0 ? local : [createStarterPoe2AtlasPlan()];
  });
  const [selectedPoe2AtlasId, setSelectedPoe2AtlasId] = useState<string>('');
  const [selectedPoe2TreeKey, setSelectedPoe2TreeKey] = useState<Poe2AtlasTreeKey>('atlas');

  // Hydrate all 3 planner stores from D1 Cloud Sync when signed in
  useEffect(() => {
    const handle = userAccount?.displayName?.trim();
    if (!handle) return;
    let cancelled = false;
    Promise.all([
      fetchUserToolState<BuildPlanVersion[]>(handle, 'build_planner_versions_v1'),
      fetchUserToolState<PassiveTreePlanVersion[]>(handle, 'passive_planner_versions_v1'),
      fetchUserToolState<Poe2AtlasPlanVersion[]>(handle, 'poe2_atlas_planner_versions_v1')
    ]).then(([bCloud, pCloud, aCloud]) => {
      if (cancelled) return;
      if (Array.isArray(bCloud) && bCloud.length > 0) {
        setBuildPlans(bCloud);
        try { localStorage.setItem(LOCAL_BUILD_PLANS_KEY, JSON.stringify(bCloud)); } catch {}
      }
      if (Array.isArray(pCloud) && pCloud.length > 0) {
        setPassivePlans(pCloud);
        try { localStorage.setItem(LOCAL_PASSIVE_PLANS_KEY, JSON.stringify(pCloud)); } catch {}
      }
      if (Array.isArray(aCloud) && aCloud.length > 0) {
        const normalized = aCloud.map(normalizePoe2AtlasPlan);
        setPoe2AtlasPlans(normalized);
        try { localStorage.setItem(LOCAL_POE2_ATLAS_PLANS_KEY, JSON.stringify(normalized)); } catch {}
      }
      setCloudStatus('Cloud Synced');
    });
    return () => {
      cancelled = true;
    };
  }, [userAccount?.displayName]);

  const persistBuilds = (next: BuildPlanVersion[], label = 'Saved locally') => {
    setBuildPlans(next);
    try { localStorage.setItem(LOCAL_BUILD_PLANS_KEY, JSON.stringify(next)); } catch {}
    if (userAccount?.displayName) {
      saveUserToolState(userAccount.displayName, 'build_planner_versions_v1', next).then((ok) => {
        setCloudStatus(ok ? 'Saved to Cloud' : label);
      });
    } else {
      setCloudStatus(label);
    }
  };

  const persistPassives = (next: PassiveTreePlanVersion[], label = 'Saved locally') => {
    setPassivePlans(next);
    try { localStorage.setItem(LOCAL_PASSIVE_PLANS_KEY, JSON.stringify(next)); } catch {}
    if (userAccount?.displayName) {
      saveUserToolState(userAccount.displayName, 'passive_planner_versions_v1', next).then((ok) => {
        setCloudStatus(ok ? 'Saved to Cloud' : label);
      });
    } else {
      setCloudStatus(label);
    }
  };

  const persistPoe2Atlas = (next: Poe2AtlasPlanVersion[], label = 'Saved locally') => {
    setPoe2AtlasPlans(next);
    try { localStorage.setItem(LOCAL_POE2_ATLAS_PLANS_KEY, JSON.stringify(next)); } catch {}
    if (userAccount?.displayName) {
      saveUserToolState(userAccount.displayName, 'poe2_atlas_planner_versions_v1', next).then((ok) => {
        setCloudStatus(ok ? 'Saved to Cloud' : label);
      });
    } else {
      setCloudStatus(label);
    }
  };

  const gameBuildPlans = useMemo(
    () => buildPlans.filter((b) => b.game === selectedGame),
    [buildPlans, selectedGame]
  );
  const activeBuild =
    gameBuildPlans.find((b) => b.id === selectedBuildId) || gameBuildPlans[0] || null;

  const gamePassivePlans = useMemo(
    () => passivePlans.filter((p) => p.game === selectedGame),
    [passivePlans, selectedGame]
  );
  const activePassive =
    gamePassivePlans.find((p) => p.id === selectedPassiveId) || gamePassivePlans[0] || null;
  const comparePassive =
    gamePassivePlans.find((p) => p.id === comparePassiveId && p.id !== activePassive?.id) || null;

  const activePoe2Atlas =
    poe2AtlasPlans.find((a) => a.id === selectedPoe2AtlasId) || poe2AtlasPlans[0] || null;

  const switchMode = (next: PlannerMode) => {
    setMode(next);
    setImportFeedback(null);
    if (onNavigateTab) {
      onNavigateTab(next === 'build' ? 'build_planner' : next === 'passive' ? 'passive_planner' : 'atlas_planner');
    }
  };

  // ---------------- BUILD PLANNER ACTIONS ----------------
  const handleCreateBuild = () => {
    const fresh = createStarterBuildPlan(selectedGame);
    fresh.name = `New ${selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'} Build`;
    fresh.versionLabel = 'v1 • Draft';
    const next = [fresh, ...buildPlans];
    persistBuilds(next);
    setSelectedBuildId(fresh.id);
  };

  const handleCloneBuildVersion = () => {
    if (!activeBuild) return;
    const sameNameCount = buildPlans.filter((b) => b.name === activeBuild.name && b.game === selectedGame).length;
    const cloned: BuildPlanVersion = {
      ...activeBuild,
      id: makeId('build'),
      versionLabel: `v${sameNameCount + 1} • Iteration`,
      updatedAtIso: new Date().toISOString()
    };
    const next = [cloned, ...buildPlans];
    persistBuilds(next);
    setSelectedBuildId(cloned.id);
  };

  const handleUpdateBuild = (patch: Partial<BuildPlanVersion>) => {
    if (!activeBuild) return;
    const next = buildPlans.map((b) =>
      b.id === activeBuild.id ? { ...b, ...patch, updatedAtIso: new Date().toISOString() } : b
    );
    persistBuilds(next);
  };

  const handleDeleteBuild = (id: string) => {
    if (!window.confirm('Delete this saved build version?')) return;
    const next = buildPlans.filter((b) => b.id !== id);
    persistBuilds(next);
    if (selectedBuildId === id) setSelectedBuildId('');
  };

  const handleImportPobIntoBuild = async () => {
    const raw = importInput.trim();
    if (!raw) return;
    setImporting(true);
    setImportFeedback(null);
    try {
      let code = raw;
      if (/^https?:\/\//i.test(raw) || /pobb\.in/i.test(raw)) {
        const res = await resolvePobUrl(raw);
        if (res.status !== 'ok' || !res.code) throw new Error(res.error || 'Could not resolve PoB URL.');
        code = res.code;
      }
      const parsed = parsePoBXml(decodePoBCode(code));
      const imported: BuildPlanVersion = {
        id: makeId('build'),
        game: selectedGame,
        name: parsed.characterName || `${parsed.ascendClassName || parsed.className} Plan`,
        versionLabel: 'v1 • Imported PoB',
        className: parsed.className || 'Witch',
        ascendancy: parsed.ascendClassName || '',
        mainSkill: parsed.mainSkillName || 'Imported Main Skill',
        linkSetup: parsed.skillGroups?.[0]?.gems?.map((g) => g.name).join(' + ') || '',
        keyUniques: parsed.items?.filter((i) => i.rarity === 'UNIQUE').map((i) => i.name).slice(0, 6).join(', ') || '',
        defensesPlan: `Life ${Math.round(parsed.stats.life)} | ES ${Math.round(parsed.stats.energyShield)} | Armour ${Math.round(parsed.stats.armour).toLocaleString()} | Suppress ${Math.round(parsed.stats.spellSuppression)}%`,
        offensesPlan: `DPS ${Math.round(parsed.stats.totalDPS || 0).toLocaleString()} | Keystones: ${parsed.keystones.slice(0, 4).join(', ') || 'None'}`,
        pobUrl: /^https?:\/\//i.test(raw) ? raw : '',
        notes: `Imported from PoB on ${new Date().toLocaleDateString()}.`,
        updatedAtIso: new Date().toISOString()
      };
      persistBuilds([imported, ...buildPlans]);
      setSelectedBuildId(imported.id);
      setImportInput('');
      setImportFeedback(`Imported "${imported.name}" into Build Planner!`);
    } catch (e: any) {
      setImportFeedback(e?.message || 'Could not parse PoB code or pobb.in link.');
    } finally {
      setImporting(false);
    }
  };

  // ---------------- PASSIVE TREE PLANNER ACTIONS ----------------
  const handleCreatePassive = () => {
    const fresh = createStarterPassivePlan(selectedGame);
    fresh.name = `New ${selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'} Tree`;
    fresh.versionLabel = '';
    persistPassives([fresh, ...passivePlans]);
    setSelectedPassiveId(fresh.id);
    setPassiveShareMessage(null);
  };

  const handleChangePassiveClass = (nextClass: string) => {
    if (!activePassive || activePassive.className === nextClass) return;
    if (activePassive.allocatedHashes.length > 0) {
      const ok = window.confirm(
        `Switching starting character to ${nextClass} will clear your ${activePassive.allocatedHashes.length} allocated nodes so you can path from ${nextClass}'s start. Continue?`
      );
      if (!ok) return;
      handleUpdatePassive({ className: nextClass, allocatedHashes: [] });
    } else {
      handleUpdatePassive({ className: nextClass });
    }
  };

  const handleCopyPassivePobCode = async () => {
    if (!activePassive) return;
    const code = encodePassiveTreeToPobCode(
      activePassive.name,
      activePassive.className,
      activePassive.allocatedHashes
    );
    try {
      await navigator.clipboard.writeText(code);
      setPassiveShareMessage(
        `Copied Path of Building export code (${activePassive.allocatedHashes.length} nodes, ${activePassive.className})! Paste into PoB → Import/Export Build → Import from Code.`
      );
    } catch {
      window.prompt('Copy this Path of Building export code:', code);
    }
  };

  const handleCopyPoeTreeUrl = async () => {
    if (!activePassive) return;
    const url = encodePoeTreeUrl(activePassive.className, activePassive.allocatedHashes);
    try {
      await navigator.clipboard.writeText(url);
      setPassiveShareMessage(
        `Copied official PoE Passive Tree URL (${activePassive.allocatedHashes.length} nodes, ${activePassive.className})! Works in Path of Building & pathofexile.com.`
      );
    } catch {
      window.prompt('Copy this official PoE Passive Tree URL:', url);
    }
  };

  const handleImportPassiveTree = async () => {
    const raw = passiveImportInput.trim();
    if (!raw) return;
    setImporting(true);
    setImportFeedback(null);
    setPassiveShareMessage(null);
    try {
      const res = await importPassiveTreeFromAny(raw);
      const imported: PassiveTreePlanVersion = {
        id: makeId('tree'),
        game: 'poe1',
        name: res.name,
        versionLabel: '',
        className: res.className,
        allocatedHashes: res.allocatedHashes,
        notes: `Imported from ${res.sourceLabel} (${res.allocatedHashes.length} nodes).`,
        weaponSetNotes: '',
        updatedAtIso: new Date().toISOString()
      };
      persistPassives([imported, ...passivePlans]);
      setSelectedPassiveId(imported.id);
      setPassiveImportInput('');
      setImportFeedback(`Imported ${res.allocatedHashes.length} passives (${res.className}) from ${res.sourceLabel}!`);
    } catch (e: any) {
      setImportFeedback(e?.message || 'Could not import passive tree.');
    } finally {
      setImporting(false);
    }
  };

  const handleClonePassiveVersion = () => {
    if (!activePassive) return;
    const sameNameCount = passivePlans.filter((p) => p.name === activePassive.name && p.game === selectedGame).length;
    const cloned: PassiveTreePlanVersion = {
      ...activePassive,
      id: makeId('tree'),
      versionLabel: `v${sameNameCount + 1} • Iteration`,
      allocatedHashes: [...activePassive.allocatedHashes],
      updatedAtIso: new Date().toISOString()
    };
    persistPassives([cloned, ...passivePlans]);
    setSelectedPassiveId(cloned.id);
  };

  const handleUpdatePassive = (patch: Partial<PassiveTreePlanVersion>) => {
    if (!activePassive) return;
    const next = passivePlans.map((p) =>
      p.id === activePassive.id ? { ...p, ...patch, updatedAtIso: new Date().toISOString() } : p
    );
    persistPassives(next);
  };

  const handleTogglePassiveNode = (nodeId: number) => {
    if (!activePassive) return;
    const exists = activePassive.allocatedHashes.includes(nodeId);
    const nextHashes = exists
      ? activePassive.allocatedHashes.filter((h) => h !== nodeId)
      : [...activePassive.allocatedHashes, nodeId];
    handleUpdatePassive({ allocatedHashes: nextHashes });
  };

  const handleDeletePassive = (id: string) => {
    if (!window.confirm('Delete this saved passive tree version?')) return;
    const next = passivePlans.filter((p) => p.id !== id);
    persistPassives(next);
    if (selectedPassiveId === id) setSelectedPassiveId('');
    if (comparePassiveId === id) setComparePassiveId('');
  };

  const handleImportArmoryTree = async () => {
    const handle = userAccount?.displayName?.trim();
    if (!handle) {
      setImportFeedback('Sign in to import your synced Character Armory passive tree.');
      return;
    }
    setImporting(true);
    setImportFeedback(null);
    try {
      const raw = await fetchUserToolState<Record<string, any>>(handle, 'character_gear_snapshots');
      if (!raw || typeof raw !== 'object') {
        throw new Error('No synced Armory snapshots found yet.');
      }
      const list: CharacterGearSnapshot[] = [];
      for (const [k, v] of Object.entries(raw)) {
        if (k !== '__lastSelectedChar' && v && typeof v === 'object' && v.character) {
          list.push(v as CharacterGearSnapshot);
        }
      }
      list.sort((a, b) => new Date(b.syncedAtIso || 0).getTime() - new Date(a.syncedAtIso || 0).getTime());
      const snap = list[0];
      const hashes = snap?.passives?.allocatedHashes || [];
      if (!snap || hashes.length === 0) {
        throw new Error('Latest Armory snapshot has no passive hashes.');
      }
      const imported: PassiveTreePlanVersion = {
        id: makeId('tree'),
        game: 'poe1',
        name: `${snap.character.name} (${snap.character.className})`,
        versionLabel: `v1 • Lv ${snap.character.level} Armory`,
        className: snap.character.className || 'Witch',
        allocatedHashes: [...hashes],
        notes: `Imported from Character Armory (${hashes.length} allocated passives).`,
        weaponSetNotes: '',
        updatedAtIso: new Date().toISOString()
      };
      persistPassives([imported, ...passivePlans]);
      setSelectedPassiveId(imported.id);
      setImportFeedback(`Imported ${hashes.length} passives from ${snap.character.name}!`);
    } catch (e: any) {
      setImportFeedback(e?.message || 'Could not import Armory passive tree.');
    } finally {
      setImporting(false);
    }
  };

  // ---------------- POE 2 ATLAS PLANNER ACTIONS ----------------
  const handleCreatePoe2Atlas = () => {
    const fresh = createStarterPoe2AtlasPlan();
    fresh.name = 'New PoE 2 Atlas Plan';
    fresh.versionLabel = 'v1 • Draft';
    persistPoe2Atlas([fresh, ...poe2AtlasPlans]);
    setSelectedPoe2AtlasId(fresh.id);
  };

  const handleClonePoe2Atlas = () => {
    if (!activePoe2Atlas) return;
    const count = poe2AtlasPlans.filter((a) => a.name === activePoe2Atlas.name).length;
    const cloned: Poe2AtlasPlanVersion = {
      ...activePoe2Atlas,
      id: makeId('p2atlas'),
      versionLabel: `v${count + 1} • Iteration`,
      updatedAtIso: new Date().toISOString()
    };
    persistPoe2Atlas([cloned, ...poe2AtlasPlans]);
    setSelectedPoe2AtlasId(cloned.id);
  };

  const handleUpdatePoe2Atlas = (patch: Partial<Poe2AtlasPlanVersion>) => {
    if (!activePoe2Atlas) return;
    const next = poe2AtlasPlans.map((a) =>
      a.id === activePoe2Atlas.id ? { ...a, ...patch, updatedAtIso: new Date().toISOString() } : a
    );
    persistPoe2Atlas(next);
  };

  const handleDeletePoe2Atlas = (id: string) => {
    if (!window.confirm('Delete this saved PoE 2 Atlas version?')) return;
    const next = poe2AtlasPlans.filter((a) => a.id !== id);
    persistPoe2Atlas(next);
    if (selectedPoe2AtlasId === id) setSelectedPoe2AtlasId('');
  };

  const exportJson = (data: unknown, filename: string) => {
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  };

  return (
    <article className="w-full space-y-6 pb-20 font-sans text-slate-200">
      {/* Masthead */}
      <header className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0e1320] via-[#111827] to-[#0b0f19] p-5 sm:p-6 shadow-xl space-y-4">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-indigo-300">
              <GitBranch className="w-3.5 h-3.5 text-amber-400" />
              <span>Versioned Cloud Planners</span>
              {cloudStatus && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] text-emerald-300 normal-case">
                  <Cloud className="w-3 h-3" />
                  <span>{cloudStatus}</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
              {mode === 'build'
                ? 'Build Planner'
                : mode === 'passive'
                ? 'Passive Tree Planner'
                : 'Atlas Tree Planner'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Create new plans, iterate on existing characters or PoB imports, and save multiple named versions locally and to the Exile SSF cloud.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* PoE 1 / PoE 2 Synced Switcher */}
            {onSelectGame && (
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-800 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => onSelectGame('poe1')}
                  className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    selectedGame === 'poe1'
                      ? 'bg-indigo-600/30 text-white border border-indigo-400/50'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>PoE 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectGame('poe2')}
                  className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    selectedGame === 'poe2'
                      ? 'bg-cyan-600/30 text-white border border-cyan-400/50'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Hammer className="w-3.5 h-3.5 text-cyan-300" />
                  <span>PoE 2</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Planner Mode Tabs (Alphabetical) */}
        <nav className="relative z-10 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800/90">
          {(
            [
              { id: 'atlas' as const, label: 'Atlas Tree Planner', icon: <Compass className="w-3.5 h-3.5" /> },
              { id: 'build' as const, label: 'Build Planner', icon: <Swords className="w-3.5 h-3.5" /> },
              { id: 'passive' as const, label: 'Passive Tree Planner', icon: <Network className="w-3.5 h-3.5" /> }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-all ${
                mode === tab.id
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-950/80 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* ==================== MODE 1: BUILD PLANNER ==================== */}
      {mode === 'build' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Saved Versions Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/85 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-cinzel font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  <span>Saved Build Versions ({gameBuildPlans.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={handleCreateBuild}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New</span>
                </button>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {gameBuildPlans.map((b) => {
                  const isSelected = activeBuild?.id === b.id;
                  return (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBuildId(b.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all space-y-1 ${
                        isSelected
                          ? 'bg-indigo-600/20 border-indigo-400/60 text-white'
                          : 'bg-slate-950/75 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold truncate">{b.name}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteBuild(b.id);
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                          title="Delete version"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className="text-amber-300">{b.versionLabel}</span>
                        <span>{b.ascendancy || b.className}</span>
                      </div>
                    </div>
                  );
                })}
                {gameBuildPlans.length === 0 && (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No saved builds for {selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'} yet. Click New to start one.
                  </p>
                )}
              </div>
            </div>

            {/* PoB Import Box */}
            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/85 space-y-2.5">
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <Upload className="w-3.5 h-3.5 text-indigo-400" />
                <span>Import from pobb.in or PoB Code</span>
              </div>
              <input
                type="text"
                value={importInput}
                onChange={(e) => setImportInput(e.target.value)}
                placeholder="Paste https://pobb.in/... or PoB export code"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-400"
              />
              <button
                type="button"
                disabled={importing || !importInput.trim()}
                onClick={handleImportPobIntoBuild}
                className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {importing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{importing ? 'Importing...' : 'Import as New Build Version'}</span>
              </button>
              {importFeedback && (
                <div className="text-[11px] font-mono text-sky-300">{importFeedback}</div>
              )}
            </div>
          </aside>

          {/* Right: Active Build Editor */}
          <section className="lg:col-span-8">
            {activeBuild ? (
              <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/85 space-y-5 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Auto-saved • Updated {new Date(activeBuild.updatedAtIso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCloneBuildVersion}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/50 text-indigo-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Save as New Version</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportJson(activeBuild, `${activeBuild.name.toLowerCase().replace(/\s+/g, '-')}.json`)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export JSON</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <label className="space-y-1 block">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Build Name</span>
                    <input
                      type="text"
                      value={activeBuild.name}
                      onChange={(e) => handleUpdateBuild({ name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-semibold"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Version Tag</span>
                    <input
                      type="text"
                      value={activeBuild.versionLabel}
                      onChange={(e) => handleUpdateBuild({ versionLabel: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-mono font-bold"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Class</span>
                    <input
                      type="text"
                      value={activeBuild.className}
                      onChange={(e) => handleUpdateBuild({ className: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Ascendancy</span>
                    <input
                      type="text"
                      value={activeBuild.ascendancy}
                      onChange={(e) => handleUpdateBuild({ ascendancy: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                    />
                  </label>
                  <label className="space-y-1 block sm:col-span-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Main Skill &amp; Support Links</span>
                    <input
                      type="text"
                      value={activeBuild.linkSetup}
                      onChange={(e) => handleUpdateBuild({ linkSetup: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                    />
                  </label>
                  <label className="space-y-1 block sm:col-span-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Key Uniques &amp; SSF Chase Gear</span>
                    <input
                      type="text"
                      value={activeBuild.keyUniques}
                      onChange={(e) => handleUpdateBuild({ keyUniques: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">Defensive Layers Plan</span>
                    <textarea
                      rows={3}
                      value={activeBuild.defensesPlan}
                      onChange={(e) => handleUpdateBuild({ defensesPlan: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">Offensive Scaling Plan</span>
                    <textarea
                      rows={3}
                      value={activeBuild.offensesPlan}
                      onChange={(e) => handleUpdateBuild({ offensesPlan: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                    />
                  </label>
                  <label className="space-y-1 block sm:col-span-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Progression Notes &amp; Transition Checklist</span>
                    <textarea
                      rows={4}
                      value={activeBuild.notes}
                      onChange={(e) => handleUpdateBuild({ notes: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="p-10 rounded-2xl border border-slate-800 bg-slate-900/60 text-center space-y-3">
                <p className="text-sm text-slate-400">Select or create a build plan to start iterating.</p>
                <button
                  type="button"
                  onClick={handleCreateBuild}
                  className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Create First Build Plan
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== MODE 2: PASSIVE TREE PLANNER ==================== */}
      {mode === 'passive' && (
        <div className="space-y-5">
          {/* Version Toolbar */}
          <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/85 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={activePassive?.id || ''}
                onChange={(e) => setSelectedPassiveId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white"
              >
                {gamePassivePlans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}{p.versionLabel ? ` — ${p.versionLabel}` : ''} ({p.className}, {p.allocatedHashes.length} pts)
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleCreatePassive}
                className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Tree</span>
              </button>

              {activePassive && (
                <button
                  type="button"
                  onClick={handleClonePassiveVersion}
                  className="px-3 py-2 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/50 text-indigo-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Clone Version</span>
                </button>
              )}

              {selectedGame === 'poe1' && (
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleImportArmoryTree}
                  className="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{importing ? 'Loading...' : 'Import From Armory'}</span>
                </button>
              )}
            </div>

            {selectedGame === 'poe1' && gamePassivePlans.length > 1 && activePassive && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 font-mono text-[10px] uppercase">Compare Overlay:</span>
                <select
                  value={comparePassiveId}
                  onChange={(e) => setComparePassiveId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-cyan-300"
                >
                  <option value="">None</option>
                  {gamePassivePlans
                    .filter((p) => p.id !== activePassive.id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.versionLabel})
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>

          {importFeedback && (
            <div className="px-4 py-2.5 rounded-xl bg-slate-950 border border-sky-500/35 text-xs font-mono text-sky-300">
              {importFeedback}
            </div>
          )}

          {activePassive && (
            <div className="space-y-4">
              {/* Editable Tree Metadata + Character Class Start Picker */}
              <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/85 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                <label className="space-y-1 block">
                  <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">Starting Character</span>
                  <select
                    value={activePassive.className}
                    onChange={(e) => handleChangePassiveClass(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-amber-500/45 text-amber-200 font-bold cursor-pointer"
                  >
                    {(selectedGame === 'poe1' ? POE1_CLASSES.map((c) => c.name) : [...POE2_CLASSES]).map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 block">
                  <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Tree Name</span>
                  <input
                    type="text"
                    value={activePassive.name}
                    onChange={(e) => handleUpdatePassive({ name: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-semibold"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Version Label</span>
                  <input
                    type="text"
                    value={activePassive.versionLabel}
                    onChange={(e) => handleUpdatePassive({ versionLabel: e.target.value })}
                    placeholder="Optional (e.g. v1 League Start)"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-amber-300 placeholder-slate-500 font-mono font-bold"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Notes</span>
                  <input
                    type="text"
                    value={activePassive.notes}
                    onChange={(e) => handleUpdatePassive({ notes: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
                  />
                </label>
                <div className="flex items-end justify-between gap-2">
                  <div className="text-[11px] font-mono text-emerald-300 font-bold">
                    {activePassive.allocatedHashes.length} pts
                  </div>
                  <div className="flex items-center gap-1.5">
                    {activePassive.allocatedHashes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Clear all allocated nodes on this tree?')) {
                            handleUpdatePassive({ allocatedHashes: [] });
                          }
                        }}
                        className="px-2 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        title="Clear all allocated nodes"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeletePassive(activePassive.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* PoB & Official PoE Tree Export / Import Share Bar (PoE 1) */}
              {selectedGame === 'poe1' && (
                <div className="p-3.5 rounded-2xl border border-indigo-500/30 bg-slate-900/85 space-y-2.5">
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 font-bold">
                        Share &amp; PoB Sync:
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyPassivePobCode}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Export PoB Code</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyPoeTreeUrl}
                        className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>Copy PoE Tree URL</span>
                      </button>
                    </div>

                    <div className="flex flex-1 xl:max-w-lg items-center gap-2">
                      <input
                        type="text"
                        value={passiveImportInput}
                        onChange={(e) => setPassiveImportInput(e.target.value)}
                        placeholder="Import PoB code, pobb.in link, or pathofexile.com/passive-skill-tree/..."
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-400"
                      />
                      <button
                        type="button"
                        disabled={importing || !passiveImportInput.trim()}
                        onClick={handleImportPassiveTree}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {importing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span>Import</span>
                      </button>
                    </div>
                  </div>
                  {passiveShareMessage && (
                    <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
                      {passiveShareMessage}
                    </div>
                  )}
                </div>
              )}

              {selectedGame === 'poe1' ? (
                <div className={isPassiveMaximized ? 'fixed inset-4 z-50 bg-slate-950 rounded-2xl p-2' : ''}>
                  <OfficialPassiveTreeCanvas
                    allocatedHashes={activePassive.allocatedHashes}
                    compareHashes={comparePassive?.allocatedHashes || []}
                    compareName={comparePassive ? `${comparePassive.name}${comparePassive.versionLabel ? ` (${comparePassive.versionLabel})` : ''}` : ''}
                    allocatedCount={activePassive.allocatedHashes.length}
                    characterName={`${activePassive.name}${activePassive.versionLabel ? ` • ${activePassive.versionLabel}` : ''} (${activePassive.className})`}
                    className={isPassiveMaximized ? 'w-full h-full' : 'w-full h-[560px]'}
                    isMaximized={isPassiveMaximized}
                    onToggleMaximize={() => setIsPassiveMaximized((v) => !v)}
                    interactive
                    selectedClass={activePassive.className}
                    onAllocatedChange={(nextHashes) => handleUpdatePassive({ allocatedHashes: nextHashes })}
                    onToggleNode={handleTogglePassiveNode}
                  />
                </div>
              ) : (
                <div className="p-6 rounded-2xl border border-cyan-500/30 bg-slate-900/85 space-y-4">
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-200">
                    <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <strong>Path of Exile 2 Official Passive Tree API Notice:</strong> GGG has not yet published an official public PoE 2 passive tree JSON graph API. Use this versioned PoE 2 Passive &amp; Weapon Set Spec notebook to track your 24 Weapon Set swap points and keystone milestones across versions—live canvas support will plug straight in once GGG opens the graph.
                    </div>
                  </div>
                  <label className="space-y-1.5 block text-xs">
                    <span className="text-[10px] font-mono uppercase text-cyan-300 font-bold">Weapon Set 1 &amp; Weapon Set 2 Specialization Notes</span>
                    <textarea
                      rows={5}
                      value={activePassive.weaponSetNotes}
                      onChange={(e) => handleUpdatePassive({ weaponSetNotes: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                    />
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE 3: ATLAS TREE PLANNER ==================== */}
      {mode === 'atlas' && (
        <div className="space-y-4">
          {selectedGame === 'poe1' ? (
            <AtlasSkillTreePlanner
              userHandle={userAccount?.displayName}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <aside className="lg:col-span-4 p-4 rounded-2xl border border-slate-800 bg-slate-900/85 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-cinzel font-bold text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    <span>PoE 2 Atlas Versions ({poe2AtlasPlans.length})</span>
                  </h2>
                  <button
                    type="button"
                    onClick={handleCreatePoe2Atlas}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {poe2AtlasPlans.map((plan) => (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPoe2AtlasId(plan.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all space-y-1 ${
                        activePoe2Atlas?.id === plan.id
                          ? 'bg-cyan-600/20 border-cyan-400/60 text-white'
                          : 'bg-slate-950/75 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold truncate">{plan.name}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePoe2Atlas(plan.id);
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[10px] font-mono text-cyan-300">{plan.versionLabel}</div>
                    </div>
                  ))}
                </div>
              </aside>

              <section className="lg:col-span-8">
                {activePoe2Atlas && (
                  <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/85 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div className="text-xs font-mono text-cyan-300 flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        <span>PoE 2 Core Atlas &amp; Mechanic Trees (Cloud Synced)</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleClonePoe2Atlas}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/50 text-indigo-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Save as New Version</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <label className="space-y-1 block">
                        <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Strategy Name</span>
                        <input
                          type="text"
                          value={activePoe2Atlas.name}
                          onChange={(e) => handleUpdatePoe2Atlas({ name: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-semibold"
                        />
                      </label>
                      <label className="space-y-1 block">
                        <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Version Tag</span>
                        <input
                          type="text"
                          value={activePoe2Atlas.versionLabel}
                          onChange={(e) => handleUpdatePoe2Atlas({ versionLabel: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-cyan-300 font-mono font-bold"
                        />
                      </label>
                    </div>

                    {/* 9 PoE 2 Content Trees Selector + Active Tree Editor */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      {/* Left: 9 Content Trees (Matches In-Game Order) */}
                      <div className="md:col-span-5 rounded-xl border border-slate-800 bg-slate-950/90 p-2 space-y-1">
                        {POE2_ATLAS_TREES.map((tree) => {
                          const state = activePoe2Atlas.trees[tree.key];
                          const isSel = selectedPoe2TreeKey === tree.key;
                          return (
                            <button
                              key={tree.key}
                              type="button"
                              onClick={() => setSelectedPoe2TreeKey(tree.key)}
                              className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                                isSel
                                  ? 'bg-indigo-600/25 border-indigo-400/60 text-white shadow-sm'
                                  : 'bg-slate-900/60 border-transparent text-slate-300 hover:bg-slate-900 hover:text-white'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`w-6 h-6 rounded-full border text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${tree.accent}`}
                                >
                                  {tree.label.slice(0, 1)}
                                </span>
                                <span className="text-xs font-bold truncate">{tree.label}</span>
                              </span>
                              <span className="text-[11px] font-mono font-bold text-amber-300 shrink-0">
                                {state?.points ?? 0}/{tree.maxPoints}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Right: Selected Content Tree Editor */}
                      {(() => {
                        const meta = POE2_ATLAS_TREES.find((t) => t.key === selectedPoe2TreeKey) || POE2_ATLAS_TREES[0];
                        const cur = activePoe2Atlas.trees[meta.key];
                        const updateSubTree = (patch: Partial<Poe2AtlasSubTreeState>) => {
                          handleUpdatePoe2Atlas({
                            trees: {
                              ...activePoe2Atlas.trees,
                              [meta.key]: { ...cur, ...patch }
                            }
                          });
                        };
                        return (
                          <div className="md:col-span-7 p-4 rounded-xl border border-slate-800 bg-slate-950/75 space-y-3.5 text-xs">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                              <div className="flex items-center gap-2">
                                <span className={`w-7 h-7 rounded-full border text-xs font-mono font-bold flex items-center justify-center ${meta.accent}`}>
                                  {meta.label.slice(0, 1)}
                                </span>
                                <div>
                                  <h3 className="font-cinzel font-bold text-base text-white">{meta.label} Tree</h3>
                                  <div className="text-[10px] font-mono text-slate-400">
                                    Max {meta.maxPoints} Atlas Skill Points
                                  </div>
                                </div>
                              </div>
                              <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 font-mono font-bold text-amber-300">
                                {cur.points} / {meta.maxPoints} pts
                              </span>
                            </div>

                            <label className="space-y-1.5 block">
                              <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-400 font-bold">
                                <span>Allocated Points</span>
                                <span className="text-amber-300">{cur.points} / {meta.maxPoints}</span>
                              </div>
                              <input
                                type="range"
                                min={0}
                                max={meta.maxPoints}
                                value={cur.points}
                                onChange={(e) => updateSubTree({ points: Number(e.target.value) })}
                                className="w-full accent-amber-400 cursor-pointer"
                              />
                            </label>

                            <label className="space-y-1 block">
                              <span className="text-[10px] font-mono uppercase text-cyan-300 font-bold">
                                Target Keystones &amp; Notables ({meta.label})
                              </span>
                              <textarea
                                rows={3}
                                value={cur.keyNotables}
                                onChange={(e) => updateSubTree({ keyNotables: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100"
                              />
                            </label>

                            <label className="space-y-1 block">
                              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                                {meta.label} Farming Strategy &amp; Notes
                              </span>
                              <textarea
                                rows={3}
                                value={cur.notes}
                                onChange={(e) => updateSubTree({ notes: e.target.value })}
                                placeholder={`Add your ${meta.label} SSF strategy, tablet combos, or boss unlocks...`}
                                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-500"
                              />
                            </label>
                          </div>
                        );
                      })()}
                    </div>

                    <label className="space-y-1 block text-xs">
                      <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">Precursor Tower &amp; Tablet Overlap Strategy</span>
                      <textarea
                        rows={3}
                        value={activePoe2Atlas.tabletStrategy}
                        onChange={(e) => handleUpdatePoe2Atlas({ tabletStrategy: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                      />
                    </label>

                    <label className="space-y-1 block text-xs">
                      <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Notes &amp; Target Drops</span>
                      <textarea
                        rows={3}
                        value={activePoe2Atlas.notes}
                        onChange={(e) => handleUpdatePoe2Atlas({ notes: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100"
                      />
                    </label>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
