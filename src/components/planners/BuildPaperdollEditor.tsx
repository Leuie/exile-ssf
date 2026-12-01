import React, { useEffect, useMemo, useRef, useState } from 'react';
import { deflate } from 'pako';
import {
  Shield,
  Swords,
  Sparkles,
  Plus,
  Trash2,
  ClipboardPaste,
  ExternalLink,
  Share2,
  Download,
  Upload,
  CheckCircle2,
  X,
  Flame,
  Activity,
  GitBranch,
  Layers,
  Copy,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Scale,
  BookmarkPlus
} from 'lucide-react';
import { KNOWN_AURA_NAMES, type parsePoBXml } from '../../utils/pobDecoder';
import { parsePoeClipboardTooltip } from '../../utils/poeItemParser';
import { POE1_ASCENDANCIES, POE2_ASCENDANCIES } from '../../data/ascendancyData';
import { POE1_LEVELLING_UNIQUES, POE2_LEVELLING_UNIQUES, type UniqueSlot } from '../../data/levellingUniquesData';
import { loadPoe2GameData } from '../../utils/poe2GameData';
import { addFarmingGoal, sendPlannedItemToCompare } from '../../utils/exileSynergyBus';
import {
  OfficialPassiveTreeCanvas,
  loadOfficialSkillTreeGraph
} from '../profile/OfficialPassiveTreeCanvas';
import { Poe2PassiveTreeCanvas } from '../profile/Poe2PassiveTreeCanvas';

export type PlannedPaperdollSlotKey =
  | 'Weapon'
  | 'Offhand'
  | 'Weapon2'
  | 'Offhand2'
  | 'Helm'
  | 'Amulet'
  | 'BodyArmour'
  | 'Ring1'
  | 'Ring2'
  | 'Gloves'
  | 'Belt'
  | 'Boots'
  | 'Flask1'
  | 'Flask2'
  | 'Flask3'
  | 'Flask4'
  | 'Flask5'
  | 'ClusterJewels'
  | 'BaseJewels'
  | 'AbyssJewels'
  // Legacy keys kept for backwards compatibility with older saved builds
  | 'Flasks'
  | 'Jewels';

export interface PlannedItemSlot {
  name: string;
  baseType: string;
  rarity: 'Unique' | 'Rare' | 'Magic' | 'Normal';
  mods: string;
  notes: string;
}

export interface PlannedGemGroup {
  id: string;
  label: string;
  slot?: string;
  kind: 'active' | 'reservation';
  reservationCost?: number;
  gems: string[];
  notes: string;
}

export interface PlannedPassiveEntry {
  id: string;
  name: string;
  stats: string;
}

export interface PlannedMasteryEntry {
  id: string;
  category: string;
  effect: string;
}

export interface PlannedVitals {
  level: number;
  life: number;
  energyShield: number;
  armour: number;
  evasion: number;
  spiritOrMana: number;
  fireRes: number;
  coldRes: number;
  lightRes: number;
  chaosRes: number;
  suppressOrBlock: string;
  dps: string;
}

export interface BuildStageLoadout {
  paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>>;
  gemGroups: PlannedGemGroup[];
  ascendancyNodes: PlannedPassiveEntry[];
  keystones: PlannedPassiveEntry[];
  masteries: PlannedMasteryEntry[];
  vitals: PlannedVitals;
  allocatedHashes: number[];
  stageNotes: string;
}

export interface LoadoutStageDef {
  id: string;
  label: string;
  shortLabel: string;
}

export const POE1_LOADOUT_STAGES: LoadoutStageDef[] = [
  { id: 'act1', label: 'Act 1', shortLabel: 'Act 1' },
  { id: 'act6', label: 'Act 6', shortLabel: 'Act 6' },
  { id: 'act10', label: 'Act 10', shortLabel: 'Act 10' },
  { id: 'white_maps', label: 'White Maps', shortLabel: 'White Maps' },
  { id: 'yellow_maps', label: 'Yellow Maps', shortLabel: 'Yellow Maps' },
  { id: 'red_maps', label: 'Red Maps', shortLabel: 'Red Maps' },
  { id: 'endgame', label: 'Endgame', shortLabel: 'Endgame' },
  { id: 'aspirational', label: 'Aspirational', shortLabel: 'Aspirational' }
];

export const POE2_LOADOUT_STAGES: LoadoutStageDef[] = [
  { id: 'act1', label: 'Act 1', shortLabel: 'Act 1' },
  { id: 'act2', label: 'Act 2', shortLabel: 'Act 2' },
  { id: 'act3', label: 'Act 3', shortLabel: 'Act 3' },
  { id: 'act4', label: 'Act 4', shortLabel: 'Act 4' },
  { id: 'act5', label: 'Act 5', shortLabel: 'Act 5' },
  { id: 'midgame', label: 'Midgame', shortLabel: 'Midgame' },
  { id: 'endgame', label: 'Endgame', shortLabel: 'Endgame' },
  { id: 'aspirational', label: 'Aspirational', shortLabel: 'Aspirational' }
];

export function getStagesForGame(game: 'poe1' | 'poe2'): LoadoutStageDef[] {
  return game === 'poe2' ? POE2_LOADOUT_STAGES : POE1_LOADOUT_STAGES;
}

export function createEmptyVitals(game: 'poe1' | 'poe2'): PlannedVitals {
  return {
    level: 90,
    life: 0,
    energyShield: 0,
    armour: 0,
    evasion: 0,
    spiritOrMana: game === 'poe2' ? 100 : 0,
    fireRes: 75,
    coldRes: 75,
    lightRes: 75,
    chaosRes: 0,
    suppressOrBlock: '',
    dps: ''
  };
}

export function createEmptyStageLoadout(game: 'poe1' | 'poe2'): BuildStageLoadout {
  return {
    paperdoll: {},
    gemGroups: [],
    ascendancyNodes: [],
    keystones: [],
    masteries: [],
    vitals: createEmptyVitals(game),
    allocatedHashes: [],
    stageNotes: ''
  };
}

export function normalizeStageLoadout(
  raw: Partial<BuildStageLoadout> | undefined,
  game: 'poe1' | 'poe2'
): BuildStageLoadout {
  const empty = createEmptyStageLoadout(game);
  if (!raw || typeof raw !== 'object') return empty;

  // Migrate legacy Flasks / Jewels keys into Flask1 / BaseJewels if present
  const paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>> = { ...(raw.paperdoll || {}) };
  if (paperdoll.Flasks && !paperdoll.Flask1) {
    paperdoll.Flask1 = paperdoll.Flasks;
    delete paperdoll.Flasks;
  }
  if (paperdoll.Jewels && !paperdoll.BaseJewels) {
    paperdoll.BaseJewels = paperdoll.Jewels;
    delete paperdoll.Jewels;
  }

  return {
    paperdoll,
    gemGroups: Array.isArray(raw.gemGroups) ? raw.gemGroups : [],
    ascendancyNodes: Array.isArray(raw.ascendancyNodes) ? raw.ascendancyNodes : [],
    keystones: Array.isArray(raw.keystones) ? raw.keystones : [],
    masteries: Array.isArray(raw.masteries) ? raw.masteries : [],
    vitals: { ...empty.vitals, ...(raw.vitals || {}) },
    allocatedHashes: Array.isArray(raw.allocatedHashes) ? raw.allocatedHashes : [],
    stageNotes: typeof raw.stageNotes === 'string' ? raw.stageNotes : ''
  };
}

export const PAPERDOLL_SLOT_META: Record<
  PlannedPaperdollSlotKey,
  { label: string; poe2Label?: string; pobSlot: string; short: string; poe2Short?: string }
> = {
  Weapon: { label: 'Weapon I', pobSlot: 'Weapon 1', short: 'WPN I' },
  Offhand: { label: 'Offhand I', poe2Label: 'Offhand / Focus I', pobSlot: 'Weapon 2', short: 'OFF I' },
  Weapon2: { label: 'Weapon II (Swap)', pobSlot: 'Weapon 1 Swap', short: 'WPN II' },
  Offhand2: { label: 'Offhand II (Swap)', poe2Label: 'Offhand / Focus II', pobSlot: 'Weapon 2 Swap', short: 'OFF II' },
  Helm: { label: 'Helmet', pobSlot: 'Helmet', short: 'HELM' },
  Amulet: { label: 'Amulet', pobSlot: 'Amulet', short: 'AMUL' },
  BodyArmour: { label: 'Body Armour', pobSlot: 'Body Armour', short: 'BODY' },
  Ring1: { label: 'Ring 1', pobSlot: 'Ring 1', short: 'RING 1' },
  Ring2: { label: 'Ring 2', pobSlot: 'Ring 2', short: 'RING 2' },
  Gloves: { label: 'Gloves', pobSlot: 'Gloves', short: 'GLOVES' },
  Belt: { label: 'Belt', pobSlot: 'Belt', short: 'BELT' },
  Boots: { label: 'Boots', pobSlot: 'Boots', short: 'BOOTS' },
  Flask1: { label: 'Flask 1', poe2Label: 'Life Flask', pobSlot: 'Flask 1', short: 'FLASK 1', poe2Short: 'LIFE' },
  Flask2: { label: 'Flask 2', poe2Label: 'Mana Flask', pobSlot: 'Flask 2', short: 'FLASK 2', poe2Short: 'MANA' },
  Flask3: { label: 'Flask 3', poe2Label: 'Charm 1', pobSlot: 'Flask 3', short: 'FLASK 3', poe2Short: 'CHARM 1' },
  Flask4: { label: 'Flask 4', poe2Label: 'Charm 2', pobSlot: 'Flask 4', short: 'FLASK 4', poe2Short: 'CHARM 2' },
  Flask5: { label: 'Flask 5', poe2Label: 'Charm 3', pobSlot: 'Flask 5', short: 'FLASK 5', poe2Short: 'CHARM 3' },
  ClusterJewels: {
    label: 'Cluster Jewels',
    poe2Label: 'Time-Lost Jewels',
    pobSlot: 'Jewel 1',
    short: 'CLUSTER',
    poe2Short: 'TIME-LOST'
  },
  BaseJewels: { label: 'Base Jewels', pobSlot: 'Jewel 2', short: 'BASE JEWEL' },
  AbyssJewels: {
    label: 'Abyss Jewels',
    poe2Label: 'Socketable Jewels',
    pobSlot: 'Abyssal Socket 1',
    short: 'ABYSS',
    poe2Short: 'SOCKET'
  },
  Flasks: { label: 'Flasks', poe2Label: 'Flasks & Charms', pobSlot: 'Flask 1', short: 'FLASK' },
  Jewels: { label: 'Jewels', pobSlot: 'Jewel 1', short: 'JEWEL' }
};

const RARITY_STYLES: Record<PlannedItemSlot['rarity'], { border: string; text: string; bg: string }> = {
  Unique: { border: 'border-orange-500/70', text: 'text-orange-300', bg: 'bg-orange-950/25' },
  Rare: { border: 'border-amber-400/65', text: 'text-amber-300', bg: 'bg-amber-950/20' },
  Magic: { border: 'border-sky-400/65', text: 'text-sky-300', bg: 'bg-sky-950/20' },
  Normal: { border: 'border-slate-500/60', text: 'text-slate-200', bg: 'bg-slate-900/70' }
};

const POB_SLOT_TO_KEY: Record<string, PlannedPaperdollSlotKey> = {
  'weapon 1': 'Weapon',
  'weapon 2': 'Offhand',
  'weapon 1 swap': 'Weapon2',
  'weapon 2 swap': 'Offhand2',
  helmet: 'Helm',
  amulet: 'Amulet',
  'body armour': 'BodyArmour',
  'ring 1': 'Ring1',
  'ring 2': 'Ring2',
  gloves: 'Gloves',
  belt: 'Belt',
  boots: 'Boots',
  'flask 1': 'Flask1',
  'flask 2': 'Flask2',
  'flask 3': 'Flask3',
  'flask 4': 'Flask4',
  'flask 5': 'Flask5'
};

const QUICK_KEYSTONES_POE1 = [
  'Chaos Inoculation',
  'Eldritch Battery',
  'Mind Over Matter',
  'Elemental Overload',
  'Resolute Technique',
  'Iron Reflexes',
  'Ghost Dance',
  'Divine Shield',
  'Eternal Youth',
  'Ancestral Bond',
  'Magebane',
  'Point Blank'
];

const QUICK_KEYSTONES_POE2 = [
  'Chaos Inoculation',
  'Eldritch Battery',
  'Mind Over Matter',
  'Eternal Youth',
  'Acrobatics',
  'Giant’s Blood',
  'Resolute Technique',
  'Unwavering Stance',
  'Zealot’s Oath',
  'Iron Reflexes',
  'Pain Attunement',
  'Whispers of Doom'
];

const QUICK_MASTERY_CATEGORIES_POE1 = [
  'Life Mastery',
  'Reservation Mastery',
  'Suppression Mastery',
  'Armour Mastery',
  'Evasion Mastery',
  'Elemental Mastery',
  'Fire Mastery',
  'Cold Mastery',
  'Lightning Mastery',
  'Chaos Mastery',
  'Critical Mastery',
  'Leech Mastery',
  'Protection Mastery',
  'Recovery Mastery'
];

const QUICK_MASTERY_CATEGORIES_POE2 = [
  'Weapon Set I Specialization',
  'Weapon Set II Specialization',
  'Amulet Distilled Anoint',
  'Ascendancy Notable Goal',
  'Spirit Budget Milestone',
  'Charm / Flask Utility'
];

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function uint8ToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function encodePlannedBuildToPobCode(opts: {
  game: 'poe1' | 'poe2';
  name: string;
  className: string;
  ascendancy: string;
  paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>>;
  gemGroups: PlannedGemGroup[];
  notes: string;
  level?: number;
  allocatedHashes?: number[];
}): string {
  const rootTag = opts.game === 'poe2' ? 'PathOfBuilding2' : 'PathOfBuilding';
  const itemsXml: string[] = [];
  const slotsXml: string[] = [];
  let itemId = 1;

  for (const [slotKey, item] of Object.entries(opts.paperdoll || {}) as Array<
    [PlannedPaperdollSlotKey, PlannedItemSlot]
  >) {
    if (!item || (!item.name.trim() && !item.baseType.trim())) continue;
    const pobSlot = PAPERDOLL_SLOT_META[slotKey]?.pobSlot;
    if (!pobSlot) continue;
    const rawLines = [
      `Rarity: ${item.rarity.toUpperCase()}`,
      item.name.trim() || item.baseType.trim(),
      ...(item.baseType.trim() && item.baseType.trim() !== item.name.trim() ? [item.baseType.trim()] : []),
      ...(item.mods
        ? item.mods
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
        : [])
    ];
    itemsXml.push(`    <Item id="${itemId}">${escapeXml(rawLines.join('\n'))}</Item>`);
    slotsXml.push(`      <Slot name="${escapeXml(pobSlot)}" itemId="${itemId}" />`);
    itemId++;
  }

  const skillsXml: string[] = [];
  for (const grp of opts.gemGroups || []) {
    if (!grp.gems || grp.gems.length === 0) continue;
    const gemsInner = grp.gems
      .map(
        (g) =>
          `        <Gem nameSpec="${escapeXml(g)}" level="20" quality="20" enabled="true" />`
      )
      .join('\n');
    skillsXml.push(
      `      <Skill label="${escapeXml(grp.label)}" enabled="true">\n${gemsInner}\n      </Skill>`
    );
  }

  const nodesAttr =
    Array.isArray(opts.allocatedHashes) && opts.allocatedHashes.length > 0
      ? ` nodes="${opts.allocatedHashes.join(',')}"`
      : '';

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<${rootTag}>
  <Build level="${opts.level || 90}" className="${escapeXml(opts.className)}" ascendClassName="${escapeXml(opts.ascendancy)}" />
  <Tree activeSpec="1">
    <Spec title="${escapeXml(opts.name)}"${nodesAttr} />
  </Tree>
  <Skills>
    <SkillSet id="1">
${skillsXml.join('\n')}
    </SkillSet>
  </Skills>
  <Items activeItemSet="1">
${itemsXml.join('\n')}
    <ItemSet id="1">
${slotsXml.join('\n')}
    </ItemSet>
  </Items>
  <Notes>${escapeXml(opts.notes || opts.name)}</Notes>
</${rootTag}>`;

  const compressed = deflate(new TextEncoder().encode(xml));
  return uint8ToBase64Url(compressed);
}

export function extractPaperdollAndGemsFromPob(parsed: ReturnType<typeof parsePoBXml>): {
  paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>>;
  gemGroups: PlannedGemGroup[];
  keystones: PlannedPassiveEntry[];
  vitals: Partial<PlannedVitals>;
} {
  const paperdoll: Partial<Record<PlannedPaperdollSlotKey, PlannedItemSlot>> = {};
  const clusterLines: string[] = [];
  const baseJewelLines: string[] = [];
  const abyssLines: string[] = [];

  for (const item of parsed.items || []) {
    const slotLower = String(item.slot || '').trim().toLowerCase();
    const rarityRaw = String(item.rarity || 'Rare').toLowerCase();
    const rarity: PlannedItemSlot['rarity'] =
      rarityRaw.includes('unique')
        ? 'Unique'
        : rarityRaw.includes('magic')
        ? 'Magic'
        : rarityRaw.includes('normal')
        ? 'Normal'
        : 'Rare';

    const itemBase = String((item as any).baseName || (item as any).baseType || '');
    if (slotLower.includes('abyss')) {
      abyssLines.push(`${item.name}${itemBase && itemBase !== item.name ? ` (${itemBase})` : ''}`);
      continue;
    }
    if (slotLower.includes('jewel')) {
      const label = `${item.name}${itemBase && itemBase !== item.name ? ` (${itemBase})` : ''}`;
      if (/cluster/i.test(itemBase) || /cluster/i.test(item.name || '')) {
        clusterLines.push(label);
      } else {
        baseJewelLines.push(label);
      }
      continue;
    }

    const mappedKey = POB_SLOT_TO_KEY[slotLower];
    if (!mappedKey) continue;
    paperdoll[mappedKey] = {
      name: item.name || itemBase || '',
      baseType: itemBase || '',
      rarity,
      mods: (item.explicitMods || []).slice(0, 10).join('\n'),
      notes: ''
    };
  }

  if (clusterLines.length > 0) {
    paperdoll.ClusterJewels = {
      name: `${clusterLines.length} Cluster Jewel${clusterLines.length > 1 ? 's' : ''}`,
      baseType: 'Cluster Jewel Setup',
      rarity: 'Rare',
      mods: clusterLines.join('\n'),
      notes: ''
    };
  }
  if (baseJewelLines.length > 0) {
    paperdoll.BaseJewels = {
      name: `${baseJewelLines.length} Base Jewel${baseJewelLines.length > 1 ? 's' : ''}`,
      baseType: 'Jewel Setup',
      rarity: 'Rare',
      mods: baseJewelLines.join('\n'),
      notes: ''
    };
  }
  if (abyssLines.length > 0) {
    paperdoll.AbyssJewels = {
      name: `${abyssLines.length} Abyss Jewel${abyssLines.length > 1 ? 's' : ''}`,
      baseType: 'Abyss Jewel Setup',
      rarity: 'Rare',
      mods: abyssLines.join('\n'),
      notes: ''
    };
  }

  const auraLowerSet = new Set(KNOWN_AURA_NAMES.map((a) => a.toLowerCase()));
  const gemGroups: PlannedGemGroup[] = [];
  (parsed.skillGroups || []).forEach((sg, idx) => {
    const gemNames = (sg.gems || []).map((g) => g.name).filter(Boolean);
    if (gemNames.length === 0) return;
    const isRes = gemNames.some(
      (n) =>
        auraLowerSet.has(n.toLowerCase()) ||
        /herald of|purity of|blasphemy|cast on |grim feast|wind dancer|archmage|ghost dance|combat frenzy/i.test(n)
    );
    gemGroups.push({
      id: `pob-grp-${Date.now()}-${idx}`,
      label: sg.label || (isRes ? 'Auras / Reservations' : idx === 0 ? 'Main Skill Setup' : `Skill Group ${idx + 1}`),
      slot: sg.slot || '',
      kind: isRes ? 'reservation' : 'active',
      reservationCost: isRes ? 30 : 0,
      gems: gemNames,
      notes: ''
    });
  });

  const keystones: PlannedPassiveEntry[] = (parsed.keystones || []).map((k, idx) => ({
    id: `pob-ks-${Date.now()}-${idx}`,
    name: k,
    stats: 'Imported from Path of Building'
  }));

  const vitals: Partial<PlannedVitals> = {
    level: parsed.level || 90,
    life: Math.round(parsed.stats?.life || 0),
    energyShield: Math.round(parsed.stats?.energyShield || 0),
    armour: Math.round(parsed.stats?.armour || 0),
    evasion: Math.round(parsed.stats?.evasion || 0),
    fireRes: Math.round(parsed.stats?.fireRes ?? 75),
    coldRes: Math.round(parsed.stats?.coldRes ?? 75),
    lightRes: Math.round(parsed.stats?.lightningRes ?? 75),
    chaosRes: Math.round(parsed.stats?.chaosRes ?? 0),
    suppressOrBlock: parsed.stats?.spellSuppression
      ? `${Math.round(parsed.stats.spellSuppression)}% Suppress`
      : '',
    dps: parsed.stats?.totalDPS ? Math.round(parsed.stats.totalDPS).toLocaleString() : ''
  };

  return { paperdoll, gemGroups, keystones, vitals };
}

const SLOT_TO_UNIQUE_SLOTS: Partial<Record<PlannedPaperdollSlotKey, UniqueSlot[]>> = {
  Weapon: ['Axe', 'Bow', 'Mace', 'Sceptre', 'Staff', 'Sword', 'Claw', 'Wand'],
  Weapon2: ['Axe', 'Bow', 'Mace', 'Sceptre', 'Staff', 'Sword', 'Claw', 'Wand'],
  Offhand: ['Shield', 'Quiver', 'Wand', 'Sword', 'Axe', 'Claw', 'Mace', 'Sceptre'],
  Offhand2: ['Shield', 'Quiver', 'Wand', 'Sword', 'Axe', 'Claw', 'Mace', 'Sceptre'],
  Helm: ['Helmet'],
  BodyArmour: ['Body Armour'],
  Gloves: ['Gloves'],
  Boots: ['Boots'],
  Amulet: ['Amulet'],
  Ring1: ['Ring'],
  Ring2: ['Ring'],
  Belt: ['Belt'],
  ClusterJewels: ['Jewel'],
  BaseJewels: ['Jewel'],
  AbyssJewels: ['Jewel']
};

interface BuildPaperdollEditorProps {
  game: 'poe1' | 'poe2';
  buildName: string;
  className: string;
  ascendancy: string;
  activeStageId: string;
  loadouts: Record<string, BuildStageLoadout>;
  onSelectStage: (stageId: string) => void;
  onChangeStageLoadout: (stageId: string, next: BuildStageLoadout) => void;
  onExportJsonFile: () => void;
  onImportJsonFile: (file: File) => void;
  onCopyPobCode: () => void;
}

export const BuildPaperdollEditor: React.FC<BuildPaperdollEditorProps> = ({
  game,
  buildName,
  className,
  ascendancy,
  activeStageId,
  loadouts,
  onSelectStage,
  onChangeStageLoadout,
  onExportJsonFile,
  onImportJsonFile,
  onCopyPobCode
}) => {
  const stages = useMemo(() => getStagesForGame(game), [game]);
  const validStageId = stages.some((s) => s.id === activeStageId) ? activeStageId : 'endgame';
  const activeStageMeta = stages.find((s) => s.id === validStageId) || stages[0];
  const currentLoadout = useMemo(
    () => normalizeStageLoadout(loadouts[validStageId], game),
    [loadouts, validStageId, game]
  );

  const [weaponSet, setWeaponSet] = useState<1 | 2>(1);
  const [selectedSlot, setSelectedSlot] = useState<PlannedPaperdollSlotKey>('Weapon');
  const [pasteBox, setPasteBox] = useState<string>('');
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null);
  const [newGemDrafts, setNewGemDrafts] = useState<Record<string, string>>({});
  const [copySourceStage, setCopySourceStage] = useState<string>('');
  const [showTree, setShowTree] = useState<boolean>(true);
  const [showSkills, setShowSkills] = useState<boolean>(true);

  // Draft inputs for Ascendancy / Keystones / Masteries
  const [ascDraftName, setAscDraftName] = useState('');
  const [ascDraftStats, setAscDraftStats] = useState('');
  const [ksDraftName, setKsDraftName] = useState('');
  const [ksDraftStats, setKsDraftStats] = useState('');
  const [masteryDraftCat, setMasteryDraftCat] = useState('');
  const [masteryDraftEffect, setMasteryDraftEffect] = useState('');
  const [goalFeedback, setGoalFeedback] = useState<string | null>(null);
  const [allGemNames, setAllGemNames] = useState<string[]>([]);
  const [allKeystoneNames, setAllKeystoneNames] = useState<string[]>([]);
  const [treeNodeIndex, setTreeNodeIndex] = useState<
    Map<number, { name: string; kind: number; stats: string[]; ascName: string }>
  >(new Map());

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load shared gem & passive tree dictionaries for autocomplete & tree-to-card auto-sync
  useEffect(() => {
    let cancelled = false;
    if (game === 'poe1') {
      fetch('/data/poe1-gems.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!cancelled && Array.isArray(d?.gems)) {
            setAllGemNames(d.gems.map((g: any) => g.name).filter(Boolean));
          }
        })
        .catch(() => {});
      loadOfficialSkillTreeGraph()
        .then((g) => {
          if (cancelled || !g?.nodes) return;
          const idx = new Map<number, { name: string; kind: number; stats: string[]; ascName: string }>();
          const ksNames: string[] = [];
          for (const t of g.nodes) {
            const [id, , , kind, name, stats] = t;
            const ascName = String((t as any)[7] || '');
            idx.set(id, { name: name || '', kind: Number(kind) || 0, stats: Array.isArray(stats) ? stats : [], ascName });
            if (kind === 2 && name) ksNames.push(name);
          }
          setTreeNodeIndex(idx);
          setAllKeystoneNames(Array.from(new Set(ksNames)).sort());
        })
        .catch(() => {});
    } else {
      loadPoe2GameData()
        .then((d) => {
          if (!cancelled && d?.gems) {
            setAllGemNames(d.gems.map((g) => g.name).filter(Boolean));
          }
        })
        .catch(() => {});
      fetch('/data/poe2-passivetree.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (cancelled || !Array.isArray(d?.nodes)) return;
          const idx = new Map<number, { name: string; kind: number; stats: string[]; ascName: string }>();
          const ksNames: string[] = [];
          for (const t of d.nodes) {
            const id = Number(t[0]);
            const kind = Number(t[3]);
            const name = String(t[4] || '');
            const stats = Array.isArray(t[5]) ? t[5] : [];
            const ascName = String(t[10] || '');
            idx.set(id, { name, kind, stats, ascName });
            if (kind === 2 && name) ksNames.push(name);
          }
          setTreeNodeIndex(idx);
          setAllKeystoneNames(Array.from(new Set(ksNames)).sort());
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [game]);

  const slotLevellingUniques = useMemo(() => {
    const allowedSlots = SLOT_TO_UNIQUE_SLOTS[selectedSlot];
    if (!allowedSlots) return [];
    const pool = game === 'poe2' ? POE2_LEVELLING_UNIQUES : POE1_LEVELLING_UNIQUES;
    return pool
      .filter((u) => allowedSlots.includes(u.slot))
      .sort((a, b) => a.reqLevel - b.reqLevel || a.name.localeCompare(b.name));
  }, [game, selectedSlot]);

  const handleTreeHashesChange = (nextHashes: number[]) => {
    // Auto-sync any newly allocated Keystones (kind === 2) & Ascendancy Notables (ascName && kind === 1) into cards
    let nextKeystones = currentLoadout.keystones;
    let nextAsc = currentLoadout.ascendancyNodes;
    if (treeNodeIndex.size > 0) {
      const ksSet = new Set(nextKeystones.map((k) => k.name.toLowerCase()));
      const ascSet = new Set(nextAsc.map((a) => a.name.toLowerCase()));
      const addedKs: PlannedPassiveEntry[] = [];
      const addedAsc: PlannedPassiveEntry[] = [];
      for (const h of nextHashes) {
        const meta = treeNodeIndex.get(h);
        if (!meta || !meta.name) continue;
        if (meta.kind === 2 && !ksSet.has(meta.name.toLowerCase())) {
          ksSet.add(meta.name.toLowerCase());
          addedKs.push({
            id: `tree-ks-${h}`,
            name: meta.name,
            stats: meta.stats.slice(0, 2).join(' • ')
          });
        } else if (meta.ascName && meta.kind === 1 && !ascSet.has(meta.name.toLowerCase())) {
          ascSet.add(meta.name.toLowerCase());
          addedAsc.push({
            id: `tree-asc-${h}`,
            name: meta.name,
            stats: meta.stats.slice(0, 2).join(' • ')
          });
        }
      }
      if (addedKs.length > 0) nextKeystones = [...nextKeystones, ...addedKs];
      if (addedAsc.length > 0) nextAsc = [...nextAsc, ...addedAsc];
    }
    patchLoadout({
      allocatedHashes: nextHashes,
      keystones: nextKeystones,
      ascendancyNodes: nextAsc
    });
  };

  const handleComparePlannedSlot = () => {
    const slotLabel =
      game === 'poe2' && PAPERDOLL_SLOT_META[selectedSlot].poe2Label
        ? PAPERDOLL_SLOT_META[selectedSlot].poe2Label!
        : PAPERDOLL_SLOT_META[selectedSlot].label;
    const lines = [
      `Rarity: ${activeItem.rarity}`,
      activeItem.name.trim() || activeItem.baseType.trim() || `Planned ${slotLabel}`,
      ...(activeItem.baseType.trim() && activeItem.baseType.trim() !== activeItem.name.trim()
        ? [activeItem.baseType.trim()]
        : []),
      '--------',
      ...(activeItem.mods
        ? activeItem.mods
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
        : [])
    ];
    sendPlannedItemToCompare({
      game,
      slotLabel,
      buildName,
      stageLabel: activeStageMeta.label,
      itemText: lines.join('\n')
    });
  };

  const handlePinSlotGoal = () => {
    const title = activeItem.name.trim() || activeItem.baseType.trim();
    if (!title) return;
    const slotLabel =
      game === 'poe2' && PAPERDOLL_SLOT_META[selectedSlot].poe2Label
        ? PAPERDOLL_SLOT_META[selectedSlot].poe2Label!
        : PAPERDOLL_SLOT_META[selectedSlot].label;
    const res = addFarmingGoal({
      game,
      kind: activeItem.rarity === 'Unique' ? 'unique' : 'gear',
      title,
      subtitle: `${slotLabel} • ${activeStageMeta.label} (${buildName})${activeItem.notes ? ` — ${activeItem.notes}` : ''}`,
      source: 'Build Planner'
    });
    setGoalFeedback(res.added ? `Pinned "${title}" to Active SSF Goals!` : `"${title}" is already in Active SSF Goals.`);
    setTimeout(() => setGoalFeedback(null), 2800);
  };

  const { paperdoll, gemGroups, ascendancyNodes, keystones, masteries, vitals, allocatedHashes, stageNotes } =
    currentLoadout;

  const patchLoadout = (patch: Partial<BuildStageLoadout>) => {
    onChangeStageLoadout(validStageId, { ...currentLoadout, ...patch });
  };

  const activeItem: PlannedItemSlot = paperdoll[selectedSlot] || {
    name: '',
    baseType: '',
    rarity: 'Rare',
    mods: '',
    notes: ''
  };

  const updateSlot = (patch: Partial<PlannedItemSlot>) => {
    patchLoadout({
      paperdoll: {
        ...paperdoll,
        [selectedSlot]: { ...activeItem, ...patch }
      }
    });
  };

  const clearSlot = () => {
    const next = { ...paperdoll };
    delete next[selectedSlot];
    patchLoadout({ paperdoll: next });
  };

  const handleCopyFromStage = (sourceId: string) => {
    if (!sourceId || sourceId === validStageId) return;
    const src = normalizeStageLoadout(loadouts[sourceId], game);
    const cloned: BuildStageLoadout = JSON.parse(JSON.stringify(src));
    onChangeStageLoadout(validStageId, cloned);
    setCopySourceStage('');
  };

  const handleClearStage = () => {
    if (!window.confirm(`Clear all planned gear, gems, passives, and vitals in "${activeStageMeta.label}"?`)) return;
    onChangeStageLoadout(validStageId, createEmptyStageLoadout(game));
  };

  const handleParseClipboardItem = () => {
    if (!pasteBox.trim()) return;
    const parsed = parsePoeClipboardTooltip(pasteBox);
    if (!parsed) {
      setPasteFeedback('Could not recognize PoE item text. Copy an item in-game with Ctrl+C and paste it here.');
      return;
    }
    const rLow = (parsed.rarity || 'Rare').toLowerCase();
    const rarity: PlannedItemSlot['rarity'] = rLow.includes('unique')
      ? 'Unique'
      : rLow.includes('magic')
      ? 'Magic'
      : rLow.includes('normal')
      ? 'Normal'
      : 'Rare';
    updateSlot({
      name: parsed.itemName || parsed.baseType || '',
      baseType: parsed.baseType || '',
      rarity,
      mods: (parsed.mods || []).join('\n')
    });
    setPasteBox('');
    setPasteFeedback(`Imported "${parsed.itemName || parsed.baseType}" into ${PAPERDOLL_SLOT_META[selectedSlot].label}!`);
    setTimeout(() => setPasteFeedback(null), 3000);
  };

  const equippedCount = useMemo(
    () =>
      Object.values(paperdoll).filter((it) => it && (it.name.trim() || it.baseType.trim())).length,
    [paperdoll]
  );

  const totalReservation = useMemo(
    () =>
      gemGroups
        .filter((g) => g.kind === 'reservation')
        .reduce((sum, g) => sum + (Number(g.reservationCost) || 0), 0),
    [gemGroups]
  );

  const totalGemCount = useMemo(
    () => gemGroups.reduce((sum, g) => sum + (g.gems?.length || 0), 0),
    [gemGroups]
  );

  const matchedAscendancy = useMemo(() => {
    const list = game === 'poe2' ? POE2_ASCENDANCIES : POE1_ASCENDANCIES;
    return list.find((a) => a.name.toLowerCase() === String(ascendancy || '').trim().toLowerCase()) || null;
  }, [game, ascendancy]);

  const stageActivityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const st of stages) {
      const ld = loadouts[st.id];
      if (!ld) {
        counts[st.id] = 0;
        continue;
      }
      const gearCnt = Object.values(ld.paperdoll || {}).filter(
        (it) => it && (it.name?.trim() || it.baseType?.trim())
      ).length;
      const gemCnt = (ld.gemGroups || []).length;
      const nodeCnt =
        (ld.ascendancyNodes || []).length + (ld.keystones || []).length + (ld.masteries || []).length;
      counts[st.id] = gearCnt + gemCnt + nodeCnt;
    }
    return counts;
  }, [stages, loadouts]);

  const handleAddGemGroup = (kind: 'active' | 'reservation') => {
    patchLoadout({
      gemGroups: [
        ...gemGroups,
        {
          id: `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label: kind === 'reservation' ? (game === 'poe2' ? 'Spirit Reservation' : 'Aura Setup') : 'Active Skill Setup',
          slot: kind === 'active' ? 'Body Armour' : 'Helmet',
          kind,
          reservationCost: kind === 'reservation' ? (game === 'poe2' ? 30 : 50) : 0,
          gems: [],
          notes: ''
        }
      ]
    });
  };

  const handleAddAscendancyNode = (nameVal?: string, statsVal?: string) => {
    const n = (nameVal ?? ascDraftName).trim();
    if (!n) return;
    const s = (statsVal ?? ascDraftStats).trim();
    patchLoadout({
      ascendancyNodes: [
        ...ascendancyNodes,
        { id: `asc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, name: n, stats: s }
      ]
    });
    if (nameVal === undefined) {
      setAscDraftName('');
      setAscDraftStats('');
    }
  };

  const handleAddKeystone = (nameVal?: string, statsVal?: string) => {
    const n = (nameVal ?? ksDraftName).trim();
    if (!n) return;
    const s = (statsVal ?? ksDraftStats).trim();
    patchLoadout({
      keystones: [
        ...keystones,
        { id: `ks-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, name: n, stats: s }
      ]
    });
    if (nameVal === undefined) {
      setKsDraftName('');
      setKsDraftStats('');
    }
  };

  const handleAddMastery = () => {
    const cat = masteryDraftCat.trim();
    const eff = masteryDraftEffect.trim();
    if (!cat && !eff) return;
    patchLoadout({
      masteries: [
        ...masteries,
        {
          id: `mst-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          category: cat || (game === 'poe2' ? 'Build Milestone' : 'Mastery'),
          effect: eff
        }
      ]
    });
    setMasteryDraftCat('');
    setMasteryDraftEffect('');
  };

  const renderSlotButton = (slotKey: PlannedPaperdollSlotKey, sizeCls = 'h-24') => {
    const meta = PAPERDOLL_SLOT_META[slotKey];
    const label = game === 'poe2' && meta.poe2Label ? meta.poe2Label : meta.label;
    const short = game === 'poe2' && meta.poe2Short ? meta.poe2Short : meta.short;
    const item = paperdoll[slotKey];
    const hasItem = Boolean(item && (item.name.trim() || item.baseType.trim()));
    const style = hasItem && item ? RARITY_STYLES[item.rarity] : null;
    const isSel = selectedSlot === slotKey;
    const modCount = item?.mods ? item.mods.split(/\r?\n/).filter((l) => l.trim()).length : 0;

    return (
      <button
        key={slotKey}
        type="button"
        onClick={() => setSelectedSlot(slotKey)}
        className={`w-full ${sizeCls} p-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer overflow-hidden ${
          isSel ? 'ring-2 ring-amber-400/90 shadow-lg shadow-amber-500/20' : ''
        } ${
          hasItem && style
            ? `${style.bg} ${style.border}`
            : 'bg-slate-950/70 border-slate-800/80 border-dashed hover:border-amber-500/45 hover:bg-slate-900/65'
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold truncate">
            {short}
          </span>
          {hasItem && item && (
            <span className={`text-[8px] font-mono font-bold uppercase shrink-0 ${style?.text}`}>
              {item.rarity.slice(0, 4)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          {hasItem && item ? (
            <>
              <div className={`text-[11px] font-bold truncate leading-tight ${style?.text}`}>
                {item.name || item.baseType}
              </div>
              {item.baseType && item.baseType !== item.name && (
                <div className="text-[9px] text-slate-400 truncate">{item.baseType}</div>
              )}
              {modCount > 0 && (
                <div className="text-[8px] font-mono text-sky-300/80 truncate mt-0.5">
                  {modCount} mod{modCount > 1 ? 's' : ''}
                </div>
              )}
            </>
          ) : (
            <div className="text-[10px] text-slate-500 truncate">+ {label}</div>
          )}
        </div>
      </button>
    );
  };

  const wikiBase = game === 'poe2' ? 'https://www.poe2wiki.net/wiki/' : 'https://www.poewiki.net/wiki/';
  const activeWeaponKey: PlannedPaperdollSlotKey = weaponSet === 1 ? 'Weapon' : 'Weapon2';
  const activeOffhandKey: PlannedPaperdollSlotKey = weaponSet === 1 ? 'Offhand' : 'Offhand2';

  return (
    <div className="space-y-5 pt-3 border-t border-slate-800">
      {/* Section Header + Export / Import Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="font-cinzel font-bold text-base sm:text-lg text-white leading-tight">
              Character Inventory
            </h3>
            <p className="text-[11px] text-slate-400">
              Plan gear, flasks/charms, jewels, passives, keystones, masteries, and skill gems for every progression milestone.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onCopyPobCode}
            className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="Export this loadout stage as a Path of Building import code"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Export PoB Code</span>
          </button>

          <button
            type="button"
            onClick={onExportJsonFile}
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            title="Download complete build plan (all stages) as .json file"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export File</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            title="Load a saved .json build plan file"
          >
            <Upload className="w-3.5 h-3.5 text-sky-400" />
            <span>Import File</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportJsonFile(f);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Progression Loadout Stage Toggle Bar */}
      <div className="p-3 rounded-2xl border border-amber-500/25 bg-slate-950/85 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {game === 'poe2' ? 'PoE 2' : 'PoE 1'} Progression Loadout Stage — Editing: {activeStageMeta.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <div className="flex items-center gap-1">
              <Copy className="w-3 h-3 text-slate-400" />
              <select
                value={copySourceStage}
                onChange={(e) => {
                  const val = e.target.value;
                  setCopySourceStage(val);
                  if (val) handleCopyFromStage(val);
                }}
                className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-200 cursor-pointer"
                title="Copy gear, gems, keystones, masteries, and stats from another stage into this stage"
              >
                <option value="">Copy loadout from stage...</option>
                {stages
                  .filter((st) => st.id !== validStageId)
                  .map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label} {stageActivityCounts[st.id] > 0 ? `(${stageActivityCounts[st.id]} entries)` : '(empty)'}
                    </option>
                  ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleClearStage}
              className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              title="Reset this stage to blank"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear Stage</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
          {stages.map((st) => {
            const isSelected = st.id === validStageId;
            const count = stageActivityCounts[st.id] || 0;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStage(st.id)}
                className={`px-2.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-between gap-1 ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                    : count > 0
                    ? 'bg-indigo-950/40 border-indigo-500/40 text-indigo-100 hover:border-indigo-400'
                    : 'bg-slate-900/75 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
                }`}
              >
                <span className="truncate">{st.shortLabel}</span>
                {count > 0 && (
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.2 rounded-full shrink-0 ${
                      isSelected ? 'bg-slate-950/25 text-slate-950 font-black' : 'bg-indigo-500/25 text-indigo-200'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== ROW 1: ARMORY-STYLE PAPERDOLL + SLOT EDITOR & STATS ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left (7 cols): Authentic PoE Ornate Inventory Paperdoll Frame */}
        <div className="lg:col-span-7 p-4 rounded-2xl border-2 border-amber-700/40 bg-[radial-gradient(ellipse_at_top,_rgba(30,41,59,0.65),_rgba(2,6,23,0.95))] shadow-inner space-y-3">
          {/* Top Ornate Banner (Set I / Set II Swap + Stage/Class Label + Equipped Count) */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setWeaponSet(1);
                  if (selectedSlot === 'Weapon2') setSelectedSlot('Weapon');
                  if (selectedSlot === 'Offhand2') setSelectedSlot('Offhand');
                }}
                className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold border cursor-pointer ${
                  weaponSet === 1
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                }`}
              >
                Set I
              </button>
              <button
                type="button"
                onClick={() => {
                  setWeaponSet(2);
                  if (selectedSlot === 'Weapon') setSelectedSlot('Weapon2');
                  if (selectedSlot === 'Offhand') setSelectedSlot('Offhand2');
                }}
                className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold border cursor-pointer ${
                  weaponSet === 2
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                }`}
              >
                Set II
              </button>
            </div>
            <div className="text-xs font-mono font-bold tracking-widest uppercase text-amber-300/90 truncate">
              {activeStageMeta.label} • Lv {vitals.level || 90} {ascendancy || className}
            </div>
            <div className="text-[10px] font-mono text-slate-400">
              {equippedCount} planned
            </div>
          </div>

          {/* 3-Column Authentic PoE Equipment Grid (mirrors CharacterPaperdollView) */}
          <div className="grid grid-cols-12 gap-2.5 items-stretch">
            {/* Col 1: Weapon + Ring 1 + Gloves */}
            <div className="col-span-4 flex flex-col gap-2.5">
              <div className="grid grid-cols-3 gap-2 items-end">
                <div className="col-span-2">{renderSlotButton(activeWeaponKey, 'h-40')}</div>
                <div className="col-span-1 flex flex-col justify-end">
                  {renderSlotButton('Ring1', 'h-16')}
                </div>
              </div>
              <div className="pl-4 sm:pl-6">{renderSlotButton('Gloves', 'h-24')}</div>
            </div>

            {/* Col 2: Helm + Body Armour + Belt */}
            <div className="col-span-4 flex flex-col gap-2.5">
              {renderSlotButton('Helm', 'h-24')}
              {renderSlotButton('BodyArmour', 'h-28')}
              {renderSlotButton('Belt', 'h-14')}
            </div>

            {/* Col 3: Amulet + Ring 2 + Offhand + Boots */}
            <div className="col-span-4 flex flex-col gap-2.5">
              <div className="grid grid-cols-3 gap-2 items-end">
                <div className="col-span-1 flex flex-col gap-2 justify-end">
                  {renderSlotButton('Amulet', 'h-16')}
                  {renderSlotButton('Ring2', 'h-16')}
                </div>
                <div className="col-span-2">{renderSlotButton(activeOffhandKey, 'h-40')}</div>
              </div>
              <div className="pr-4 sm:pr-6">{renderSlotButton('Boots', 'h-24')}</div>
            </div>
          </div>

          {/* Bottom 5 Flask / Charm Tray */}
          <div className="pt-2 border-t border-amber-500/20 space-y-1.5">
            <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 text-center">
              {game === 'poe2' ? 'FLASKS & CHARMS' : 'FLASKS (5 SLOTS)'}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {(['Flask1', 'Flask2', 'Flask3', 'Flask4', 'Flask5'] as const).map((fk) => (
                <div key={fk}>{renderSlotButton(fk, 'h-20')}</div>
              ))}
            </div>
          </div>

          {/* Jewels Strip (Cluster/Time-Lost, Base, Abyss/Socketable) */}
          <div className="pt-3 border-t border-amber-500/20 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {renderSlotButton('ClusterJewels', 'h-20')}
            {renderSlotButton('BaseJewels', 'h-20')}
            {renderSlotButton('AbyssJewels', 'h-20')}
          </div>
        </div>

        {/* Right (5 cols): Selected Slot Editor + Editable Armory Stats Sheet */}
        <div className="lg:col-span-5 space-y-4">
          {/* Selected Slot Editor */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#0b101b] space-y-3 text-xs shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <span className="text-[10px] font-mono uppercase text-amber-400 font-bold">Editing Slot</span>
                <h4 className="text-sm font-bold text-white">
                  {game === 'poe2' && PAPERDOLL_SLOT_META[selectedSlot].poe2Label
                    ? PAPERDOLL_SLOT_META[selectedSlot].poe2Label
                    : PAPERDOLL_SLOT_META[selectedSlot].label}
                </h4>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(activeItem.name.trim() || activeItem.baseType.trim()) && (
                  <>
                    <button
                      type="button"
                      onClick={handleComparePlannedSlot}
                      className="px-2 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/40 text-[10px] font-bold text-indigo-200 inline-flex items-center gap-1 cursor-pointer"
                      title="Open Item Compare with this planned item preloaded so you can test a new drop"
                    >
                      <Scale className="w-2.5 h-2.5" />
                      <span>Compare Drop</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePinSlotGoal}
                      className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-[10px] font-bold text-emerald-200 inline-flex items-center gap-1 cursor-pointer"
                      title="Pin this planned item to your Active SSF Farming Goals"
                    >
                      <BookmarkPlus className="w-2.5 h-2.5" />
                      <span>Pin Goal</span>
                    </button>
                  </>
                )}
                {activeItem.rarity === 'Unique' && activeItem.name.trim() && (
                  <a
                    href={`${wikiBase}${encodeURIComponent(activeItem.name.trim().replace(/ /g, '_'))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-amber-300 inline-flex items-center gap-1"
                  >
                    <span>Wiki</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
                {(activeItem.name || activeItem.baseType || activeItem.mods) && (
                  <button
                    type="button"
                    onClick={clearSlot}
                    className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 cursor-pointer"
                    title="Clear Slot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {goalFeedback && (
              <div className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-mono text-emerald-200">
                {goalFeedback}
              </div>
            )}

            {/* Quick-Pick from Official Levelling Uniques Database for this Slot */}
            {slotLevellingUniques.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase text-orange-300 font-bold shrink-0">
                  Unique Picker:
                </span>
                <select
                  value=""
                  onChange={(e) => {
                    const pickedU = slotLevellingUniques.find((u) => u.id === e.target.value);
                    if (!pickedU) return;
                    updateSlot({
                      name: pickedU.name,
                      baseType: pickedU.baseType,
                      rarity: 'Unique',
                      mods: pickedU.keyStats.split(/,\s*/).join('\n'),
                      notes: `Req Lv ${pickedU.reqLevel} — ${pickedU.whyKeep}`
                    });
                  }}
                  className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-900 border border-orange-500/35 text-[11px] text-orange-200 cursor-pointer"
                >
                  <option value="">
                    Pick from {slotLevellingUniques.length} {game === 'poe2' ? 'PoE 2' : 'PoE 1'} Levelling Uniques...
                  </option>
                  {slotLevellingUniques.map((u) => (
                    <option key={u.id} value={u.id}>
                      Lv {u.reqLevel} — {u.name} ({u.baseType})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1 block">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Item Name</span>
                <input
                  type="text"
                  value={activeItem.name}
                  onChange={(e) => updateSlot({ name: e.target.value })}
                  placeholder={activeItem.rarity === 'Unique' ? 'e.g. Cloak of Flame' : 'e.g. Life/Res Rare'}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Base Type</span>
                <input
                  type="text"
                  value={activeItem.baseType}
                  onChange={(e) => updateSlot({ baseType: e.target.value })}
                  placeholder="e.g. Conquest Lamellar"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-100"
                />
              </label>
            </div>

            <div className="flex items-center gap-1.5">
              {(['Unique', 'Rare', 'Magic', 'Normal'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => updateSlot({ rarity: r })}
                  className={`flex-1 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                    activeItem.rarity === r
                      ? `${RARITY_STYLES[r].bg} ${RARITY_STYLES[r].border} ${RARITY_STYLES[r].text}`
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <label className="space-y-1 block">
              <span className="text-[10px] font-mono uppercase text-sky-300 font-bold">
                Target Mods / Stats (1 per line)
              </span>
              <textarea
                rows={3}
                value={activeItem.mods}
                onChange={(e) => updateSlot({ mods: e.target.value })}
                placeholder="+120 to maximum Life&#10;+40% to Fire Resistance&#10;+14% chance to Suppress Spell Damage"
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sky-200 font-mono text-[11px]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                Crafting / SSF Acquisition Notes
              </span>
              <input
                type="text"
                value={activeItem.notes}
                onChange={(e) => updateSlot({ notes: e.target.value })}
                placeholder="e.g. Essence of Greed on fractured res base, or Rog craft"
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200"
              />
            </label>

            {/* Paste In-Game Ctrl+C Item */}
            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-emerald-300 font-bold">
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Paste In-Game Item (Ctrl+C)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={pasteBox}
                  onChange={(e) => setPasteBox(e.target.value)}
                  placeholder="Paste Ctrl+C item tooltip here..."
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleParseClipboardItem}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  Fill Slot
                </button>
              </div>
              {pasteFeedback && (
                <div className="text-[10px] font-mono text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span>{pasteFeedback}</span>
                </div>
              )}
            </div>
          </div>

          {/* Editable Armory-Style Character Stats Sheet */}
          <div className="p-4 rounded-xl border border-slate-800 bg-[#0b101b] space-y-3 shadow-lg text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5 font-mono font-bold uppercase text-slate-200">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>Target Stats ({activeStageMeta.shortLabel})</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-300">
                <span>Lv</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={vitals.level}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, level: Number(e.target.value) || 1 } })}
                  className="w-12 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-center text-amber-300 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-rose-300 font-bold">Life</span>
                <input
                  type="number"
                  min={0}
                  value={vitals.life}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, life: Number(e.target.value) || 0 } })}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-rose-200 font-mono"
                />
              </label>
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-sky-300 font-bold">Energy Shield</span>
                <input
                  type="number"
                  min={0}
                  value={vitals.energyShield}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, energyShield: Number(e.target.value) || 0 } })}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-sky-200 font-mono"
                />
              </label>
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-amber-300 font-bold">
                  {game === 'poe2' ? 'Spirit' : 'Mana'}
                </span>
                <input
                  type="number"
                  min={0}
                  value={vitals.spiritOrMana}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, spiritOrMana: Number(e.target.value) || 0 } })}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-amber-200 font-mono"
                />
              </label>
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-slate-400 font-bold">Armour</span>
                <input
                  type="number"
                  min={0}
                  value={vitals.armour}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, armour: Number(e.target.value) || 0 } })}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 font-mono"
                />
              </label>
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-emerald-300 font-bold">Evasion</span>
                <input
                  type="number"
                  min={0}
                  value={vitals.evasion}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, evasion: Number(e.target.value) || 0 } })}
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-200 font-mono"
                />
              </label>
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-indigo-300 font-bold">Target DPS</span>
                <input
                  type="text"
                  value={vitals.dps}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, dps: e.target.value } })}
                  placeholder="e.g. 2.5M"
                  className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-indigo-200 font-mono"
                />
              </label>
            </div>

            {/* Resistances Row */}
            <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-slate-800/80">
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-orange-400 font-bold">Fire %</span>
                <input
                  type="number"
                  value={vitals.fireRes}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, fireRes: Number(e.target.value) || 0 } })}
                  className="w-full px-1.5 py-1 rounded bg-slate-900 border border-orange-500/35 text-orange-200 font-mono text-center"
                />
              </label>
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-cyan-400 font-bold">Cold %</span>
                <input
                  type="number"
                  value={vitals.coldRes}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, coldRes: Number(e.target.value) || 0 } })}
                  className="w-full px-1.5 py-1 rounded bg-slate-900 border border-cyan-500/35 text-cyan-200 font-mono text-center"
                />
              </label>
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-yellow-300 font-bold">Light %</span>
                <input
                  type="number"
                  value={vitals.lightRes}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, lightRes: Number(e.target.value) || 0 } })}
                  className="w-full px-1.5 py-1 rounded bg-slate-900 border border-yellow-500/35 text-yellow-200 font-mono text-center"
                />
              </label>
              <label className="space-y-0.5 block">
                <span className="text-[9px] font-mono uppercase text-fuchsia-400 font-bold">Chaos %</span>
                <input
                  type="number"
                  value={vitals.chaosRes}
                  onChange={(e) => patchLoadout({ vitals: { ...vitals, chaosRes: Number(e.target.value) || 0 } })}
                  className="w-full px-1.5 py-1 rounded bg-slate-900 border border-fuchsia-500/35 text-fuchsia-200 font-mono text-center"
                />
              </label>
            </div>

            <label className="space-y-0.5 block">
              <span className="text-[9px] font-mono uppercase text-slate-400 font-bold">
                {game === 'poe2' ? 'Block / Deflection / Ailment Defense' : 'Spell Suppression / Block / Mitigation'}
              </span>
              <input
                type="text"
                value={vitals.suppressOrBlock}
                onChange={(e) => patchLoadout({ vitals: { ...vitals, suppressOrBlock: e.target.value } })}
                placeholder={game === 'poe2' ? 'e.g. 50% Block, Thawing Charm, Freeze Immune' : 'e.g. 100% Suppress, 75/75 Block, 5 Endurance Charges'}
                className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200 text-[11px]"
              />
            </label>
          </div>
        </div>
      </div>

      {/* ==================== ROW 2: ARMORY-STYLE PASSIVE TREE, ASCENDANCY, KEYSTONES & MASTERIES ==================== */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b101b] overflow-hidden shadow-lg">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <GitBranch className="w-4 h-4 text-amber-400" />
            <span className="text-xs sm:text-sm font-bold text-slate-100">
              Passive Tree, Ascendancy, Keystones &amp; Masteries ({activeStageMeta.label})
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
              {allocatedHashes.length} Tree Passives • {ascendancyNodes.length} Asc • {keystones.length} KS • {masteries.length} Masteries
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowTree((v) => !v)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-mono text-slate-200 flex items-center gap-1 cursor-pointer"
          >
            {showTree ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{showTree ? 'Hide Section' : 'Show Section'}</span>
          </button>
        </div>

        {showTree && (
          <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left (7 cols): Interactive Official Passive Tree Canvas (Both PoE 1 & PoE 2!) */}
            <div className="lg:col-span-7 space-y-2">
              {game === 'poe1' ? (
                <OfficialPassiveTreeCanvas
                  allocatedHashes={allocatedHashes}
                  allocatedCount={allocatedHashes.length}
                  characterName={`${buildName} • ${activeStageMeta.label} (${className})`}
                  className="w-full h-[460px]"
                  interactive
                  selectedClass={className || 'Witch'}
                  onAllocatedChange={handleTreeHashesChange}
                  onToggleNode={(nodeId) => {
                    const exists = allocatedHashes.includes(nodeId);
                    handleTreeHashesChange(
                      exists ? allocatedHashes.filter((h) => h !== nodeId) : [...allocatedHashes, nodeId]
                    );
                  }}
                />
              ) : (
                <Poe2PassiveTreeCanvas
                  selectedClass={className || 'Sorceress'}
                  allocatedHashes={allocatedHashes}
                  onAllocatedChange={handleTreeHashesChange}
                />
              )}
            </div>

            {/* Right (5 cols): Editable Ascendancy Notables, Keystones & Masteries (Armory Style) */}
            <div className="lg:col-span-5 space-y-3">
              {/* Editable Ascendancy Notables */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5 space-y-2.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Ascendancy Notables ({ascendancy || className})</span>
                  </span>
                  <span className="text-slate-500">{ascendancyNodes.length}</span>
                </div>

                {/* Quick-add pills from selected Ascendancy */}
                {matchedAscendancy && matchedAscendancy.keyStrengths.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {matchedAscendancy.keyStrengths.map((ks) => {
                      const cleanName = ks.split('(')[0].trim();
                      const cleanStats = ks.includes('(') ? ks.slice(ks.indexOf('(') + 1).replace(/\)$/, '').trim() : '';
                      const alreadyAdded = ascendancyNodes.some(
                        (a) => a.name.toLowerCase() === cleanName.toLowerCase()
                      );
                      if (alreadyAdded) return null;
                      return (
                        <button
                          key={ks}
                          type="button"
                          onClick={() => handleAddAscendancyNode(cleanName, cleanStats)}
                          className="px-2 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[10px] text-amber-200 cursor-pointer"
                          title={`Add ${cleanName}`}
                        >
                          + {cleanName}
                        </button>
                      );
                    })}
                  </div>
                )}

                {ascendancyNodes.length > 0 && (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {ascendancyNodes.map((nd) => (
                      <div
                        key={nd.id}
                        className="p-2 rounded-lg bg-slate-900/90 border border-amber-500/25 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <a
                            href={`${wikiBase}${encodeURIComponent(nd.name.replace(/ /g, '_'))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-amber-200 hover:underline block truncate"
                          >
                            {nd.name}
                          </a>
                          {nd.stats && <div className="text-[10px] text-sky-200/90 leading-snug">{nd.stats}</div>}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            patchLoadout({ ascendancyNodes: ascendancyNodes.filter((a) => a.id !== nd.id) })
                          }
                          className="text-slate-500 hover:text-rose-400 cursor-pointer shrink-0 p-0.5"
                          title="Remove Ascendancy Notable"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-12 gap-1.5">
                  <input
                    type="text"
                    value={ascDraftName}
                    onChange={(e) => setAscDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddAscendancyNode();
                      }
                    }}
                    placeholder="Notable name..."
                    className="col-span-5 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-100"
                  />
                  <input
                    type="text"
                    value={ascDraftStats}
                    onChange={(e) => setAscDraftStats(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddAscendancyNode();
                      }
                    }}
                    placeholder="Effect / Lab order (e.g. 1st Lab)"
                    className="col-span-5 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddAscendancyNode()}
                    className="col-span-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-amber-200 text-[11px] font-bold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Editable Keystones */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5 space-y-2.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Keystones</span>
                  </span>
                  <span className="text-slate-500">{keystones.length}</span>
                </div>

                {/* Quick-pick common Keystones */}
                <div className="flex flex-wrap gap-1">
                  {(game === 'poe2' ? QUICK_KEYSTONES_POE2 : QUICK_KEYSTONES_POE1)
                    .filter((k) => !keystones.some((ex) => ex.name.toLowerCase() === k.toLowerCase()))
                    .slice(0, 6)
                    .map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleAddKeystone(k, '')}
                        className="px-2 py-0.5 rounded bg-purple-500/10 hover:bg-purple-500/25 border border-purple-500/30 text-[10px] text-purple-200 cursor-pointer"
                      >
                        + {k}
                      </button>
                    ))}
                </div>

                {keystones.length > 0 && (
                  <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                    {keystones.map((ks) => (
                      <div
                        key={ks.id}
                        className="p-2 rounded-lg bg-slate-900/90 border border-purple-500/30 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <a
                            href={`${wikiBase}${encodeURIComponent(ks.name.replace(/ /g, '_'))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-purple-200 hover:underline block truncate"
                          >
                            {ks.name}
                          </a>
                          {ks.stats && <div className="text-[10px] text-slate-300 leading-snug">{ks.stats}</div>}
                        </div>
                        <button
                          type="button"
                          onClick={() => patchLoadout({ keystones: keystones.filter((k) => k.id !== ks.id) })}
                          className="text-slate-500 hover:text-rose-400 cursor-pointer shrink-0 p-0.5"
                          title="Remove Keystone"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-12 gap-1.5">
                  <input
                    type="text"
                    list={`planned-keystone-list-${game}`}
                    value={ksDraftName}
                    onChange={(e) => setKsDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddKeystone();
                      }
                    }}
                    placeholder="Keystone name..."
                    className="col-span-5 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-100"
                  />
                  <datalist id={`planned-keystone-list-${game}`}>
                    {allKeystoneNames.map((k) => (
                      <option key={k} value={k} />
                    ))}
                  </datalist>
                  <input
                    type="text"
                    value={ksDraftStats}
                    onChange={(e) => setKsDraftStats(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddKeystone();
                      }
                    }}
                    placeholder="Why / when to spec..."
                    className="col-span-5 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddKeystone()}
                    className="col-span-2 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-500/40 text-purple-200 text-[11px] font-bold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Editable Masteries (PoE 1 Masteries / PoE 2 Anoints & Specializations) */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5 space-y-2.5">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>{game === 'poe2' ? 'Masteries, Anoints & Milestones' : 'Masteries'}</span>
                  </span>
                  <span className="text-slate-500">{masteries.length}</span>
                </div>

                {masteries.length > 0 && (
                  <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                    {masteries.map((m) => (
                      <div
                        key={m.id}
                        className="p-2 rounded-lg bg-slate-900/90 border border-emerald-500/25 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-emerald-200">{m.category}</div>
                          {m.effect && <div className="text-[10px] text-slate-300 leading-snug">{m.effect}</div>}
                        </div>
                        <button
                          type="button"
                          onClick={() => patchLoadout({ masteries: masteries.filter((x) => x.id !== m.id) })}
                          className="text-slate-500 hover:text-rose-400 cursor-pointer shrink-0 p-0.5"
                          title="Remove Mastery"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="grid grid-cols-12 gap-1.5">
                    <input
                      type="text"
                      list={`mastery-cats-${game}`}
                      value={masteryDraftCat}
                      onChange={(e) => setMasteryDraftCat(e.target.value)}
                      placeholder={game === 'poe2' ? 'Category (e.g. Amulet Anoint)' : 'Life Mastery, Fire Mastery...'}
                      className="col-span-5 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-100"
                    />
                    <datalist id={`mastery-cats-${game}`}>
                      {(game === 'poe2' ? QUICK_MASTERY_CATEGORIES_POE2 : QUICK_MASTERY_CATEGORIES_POE1).map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                    <input
                      type="text"
                      value={masteryDraftEffect}
                      onChange={(e) => setMasteryDraftEffect(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddMastery();
                        }
                      }}
                      placeholder={game === 'poe2' ? 'Effect / Notable name...' : 'e.g. +50 to maximum Life'}
                      className="col-span-5 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-300"
                    />
                    <button
                      type="button"
                      onClick={handleAddMastery}
                      className="col-span-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================== ROW 3: ARMORY-STYLE SKILLS & RESERVATIONS SECTION ==================== */}
      <div className="rounded-2xl border border-slate-800 bg-[#0b101b] overflow-hidden shadow-lg">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Swords className="w-4 h-4 text-sky-400" />
            <span className="text-xs sm:text-sm font-bold text-slate-100">
              Skills &amp; {game === 'poe2' ? 'Spirit Reservations' : 'Aura Reservations'} ({activeStageMeta.label})
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-sky-300 border border-slate-700">
              {totalGemCount} Gems across {gemGroups.length} Groups
            </span>
            {totalReservation > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-mono font-bold text-amber-300">
                Reserved: {totalReservation} {game === 'poe2' ? 'Spirit' : '% Mana'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleAddGemGroup('active')}
              className="px-2.5 py-1 rounded-lg bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Active Group</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddGemGroup('reservation')}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>{game === 'poe2' ? 'Spirit Group' : 'Aura Group'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSkills((v) => !v)}
              className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
            >
              {showSkills ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {showSkills && (
          <div className="p-4 space-y-3">
            {gemGroups.length === 0 ? (
              <div className="text-xs text-slate-500 italic py-2 text-center">
                No skill groups planned for {activeStageMeta.label} yet. Click &quot;+ Active Group&quot; or &quot;+ {game === 'poe2' ? 'Spirit' : 'Aura'} Group&quot;, or copy from another stage above.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {gemGroups.map((grp) => {
                  const draft = newGemDrafts[grp.id] || '';
                  return (
                    <div
                      key={grp.id}
                      className={`p-3 rounded-xl border space-y-2 ${
                        grp.kind === 'reservation'
                          ? 'border-amber-500/35 bg-amber-950/10'
                          : 'border-indigo-500/30 bg-slate-950/85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          {grp.kind === 'reservation' ? (
                            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          ) : (
                            <Flame className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          )}
                          <input
                            type="text"
                            value={grp.label}
                            onChange={(e) =>
                              patchLoadout({
                                gemGroups: gemGroups.map((g) => (g.id === grp.id ? { ...g, label: e.target.value } : g))
                              })
                            }
                            className="flex-1 min-w-0 bg-transparent text-xs font-bold text-white focus:outline-none border-b border-transparent focus:border-slate-600"
                          />
                        </div>
                        {grp.kind === 'reservation' && (
                          <div className="flex items-center gap-1 text-[10px] font-mono text-amber-300 shrink-0">
                            <input
                              type="number"
                              min={0}
                              max={500}
                              value={grp.reservationCost ?? 0}
                              onChange={(e) =>
                                patchLoadout({
                                  gemGroups: gemGroups.map((g) =>
                                    g.id === grp.id ? { ...g, reservationCost: Number(e.target.value) || 0 } : g
                                  )
                                })
                              }
                              className="w-12 px-1.5 py-0.5 rounded bg-slate-950 border border-amber-500/40 text-center"
                            />
                            <span>{game === 'poe2' ? 'Sp' : '%'}</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => patchLoadout({ gemGroups: gemGroups.filter((g) => g.id !== grp.id) })}
                          className="text-slate-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Gem Pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {grp.gems.map((gem, idx) => (
                          <span
                            key={`${gem}-${idx}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[11px] text-slate-200"
                          >
                            <a
                              href={`${wikiBase}${encodeURIComponent(gem.replace(/ /g, '_'))}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              {gem}
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                patchLoadout({
                                  gemGroups: gemGroups.map((g) =>
                                    g.id === grp.id ? { ...g, gems: g.gems.filter((_, i) => i !== idx) } : g
                                  )
                                })
                              }
                              className="text-slate-400 hover:text-rose-300 cursor-pointer"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </span>
                        ))}
                      </div>

                      {/* Add Gem input (with full official gem autocomplete) */}
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          list={`planned-gem-list-${game}`}
                          value={draft}
                          onChange={(e) => setNewGemDrafts((prev) => ({ ...prev, [grp.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && draft.trim()) {
                              e.preventDefault();
                              patchLoadout({
                                gemGroups: gemGroups.map((g) =>
                                  g.id === grp.id ? { ...g, gems: [...g.gems, draft.trim()] } : g
                                )
                              });
                              setNewGemDrafts((prev) => ({ ...prev, [grp.id]: '' }));
                            }
                          }}
                          placeholder="Add gem name + Enter..."
                          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!draft.trim()) return;
                            patchLoadout({
                              gemGroups: gemGroups.map((g) =>
                                g.id === grp.id ? { ...g, gems: [...g.gems, draft.trim()] } : g
                              )
                            });
                            setNewGemDrafts((prev) => ({ ...prev, [grp.id]: '' }));
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-200 cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>

                      <input
                        type="text"
                        value={grp.notes}
                        onChange={(e) =>
                          patchLoadout({
                            gemGroups: gemGroups.map((g) => (g.id === grp.id ? { ...g, notes: e.target.value } : g))
                          })
                        }
                        placeholder="Group note (e.g. Swap Conc Effect for Pinnacle Bosses)"
                        className="w-full px-2 py-1 rounded-lg bg-slate-900/60 border border-slate-800/80 text-[10px] text-slate-400"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <datalist id={`planned-gem-list-${game}`}>
              {allGemNames.map((gn) => (
                <option key={gn} value={gn} />
              ))}
            </datalist>

            {/* Stage-Specific Transition Notes */}
            <div className="pt-2 border-t border-slate-800/80">
              <label className="space-y-1 block text-xs">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                  {activeStageMeta.label} Gear &amp; Upgrade Checklist Notes
                </span>
                <textarea
                  rows={2}
                  value={stageNotes}
                  onChange={(e) => patchLoadout({ stageNotes: e.target.value })}
                  placeholder={`Notes specific to ${activeStageMeta.label} (e.g. key vendor recipes, gem swaps, resist caps, or crafting priorities)...`}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
