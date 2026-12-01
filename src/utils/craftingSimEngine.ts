// Pure, Unit-Testable Dual-Game Crafting Simulator Engine (PoE 1 & PoE 2)
// - PoE 1: Transmute, Alt, Aug, Regal, Alch, Chaos (full reroll), Exalt, Annul, Scour, Divine, Vaal,
//          Essences, Harvest Reforges, and Crafting Bench + Metamods (Prefixes/Suffixes Cannot Be Changed).
// - PoE 2: Transmute, Aug, Regal, Alch, Exalt, Chaos (removes 1 + adds 1!), Annul, Divine, Vaal,
//          PoE 2 Essences (Normal->Magic / Magic->Rare), and PoE 2 Omens (Sinistral/Dextral Exaltation,
//          Whittling, Sinistral/Dextral Erasure).

export type CraftGame = 'poe1' | 'poe2';
export type ItemRarity = 'normal' | 'magic' | 'rare';
export type ModAffixType = 'prefix' | 'suffix';

export interface CraftBaseDefinition {
  id: string;
  name: string;
  slot: 'armour' | 'helmet' | 'boots' | 'gloves' | 'ring' | 'amulet' | 'belt' | 'weapon';
  implicit?: string;
  game: CraftGame;
}

export interface ModTier {
  tier: number;
  minIlvl: number;
  minVal: number;
  maxVal: number;
  weight: number;
}

export interface ModPoolEntry {
  group: string;
  affix: ModAffixType;
  tags: string[];
  slots: Array<CraftBaseDefinition['slot']>;
  template: string; // uses {v} placeholder
  tiers: ModTier[];
  games: CraftGame[];
}

export interface RolledMod {
  id: string;
  group: string;
  affix: ModAffixType;
  tier: number;
  value: number;
  minVal: number;
  maxVal: number;
  minIlvl: number;
  text: string;
  tags: string[];
  isCrafted?: boolean;
  isMetamod?: boolean;
}

export interface CraftStepLog {
  step: number;
  action: string;
  detail: string;
  omenUsed?: string;
}

export type Poe2OmenId =
  | 'none'
  | 'sinistral_exaltation'
  | 'dextral_exaltation'
  | 'whittling'
  | 'sinistral_erasure'
  | 'dextral_erasure';

export interface CraftedItemState {
  game: CraftGame;
  base: CraftBaseDefinition;
  ilvl: number;
  rarity: ItemRarity;
  corrupted: boolean;
  corruptImplicit?: string;
  mods: RolledMod[];
  activeOmen: Poe2OmenId;
  currencySpent: Record<string, number>;
  history: CraftStepLog[];
}

export const POE1_BASES: CraftBaseDefinition[] = [
  { id: 'poe1_sacred_chainmail', name: 'Sacred Chainmail', slot: 'armour', game: 'poe1' },
  { id: 'poe1_necrotic_armour', name: 'Necrotic Armour', slot: 'armour', game: 'poe1' },
  { id: 'poe1_royal_plate', name: 'Royal Plate', slot: 'armour', game: 'poe1' },
  { id: 'poe1_lich_circlet', name: 'Lich\'s Circlet', slot: 'helmet', game: 'poe1' },
  { id: 'poe1_royal_burgonet', name: 'Royal Burgonet', slot: 'helmet', game: 'poe1' },
  { id: 'poe1_velour_boots', name: 'Velour Boots', slot: 'boots', game: 'poe1' },
  { id: 'poe1_warlock_gloves', name: 'Warlock Gloves', slot: 'gloves', game: 'poe1' },
  { id: 'poe1_amethyst_ring', name: 'Amethyst Ring', slot: 'ring', implicit: '+23% to Chaos Resistance', game: 'poe1' },
  { id: 'poe1_turquoise_amulet', name: 'Turquoise Amulet', slot: 'amulet', implicit: '+24 to Dexterity and Intelligence', game: 'poe1' },
  { id: 'poe1_stygian_vise', name: 'Stygian Vise', slot: 'belt', implicit: 'Has 1 Abyssal Socket', game: 'poe1' },
  { id: 'poe1_imperial_claw', name: 'Imperial Claw', slot: 'weapon', implicit: 'Grants 46 Life per Enemy Hit', game: 'poe1' }
];

export const POE2_BASES: CraftBaseDefinition[] = [
  { id: 'poe2_expert_hexer_robe', name: 'Expert Hexer\'s Robe', slot: 'armour', game: 'poe2' },
  { id: 'poe2_expert_steel_plate', name: 'Expert Steel Plate', slot: 'armour', game: 'poe2' },
  { id: 'poe2_expert_studded_vest', name: 'Expert Studded Vest', slot: 'armour', game: 'poe2' },
  { id: 'poe2_expert_feathered_tiara', name: 'Expert Feathered Tiara', slot: 'helmet', game: 'poe2' },
  { id: 'poe2_expert_lizardscale_boots', name: 'Expert Lizardscale Boots', slot: 'boots', game: 'poe2' },
  { id: 'poe2_expert_intricate_gloves', name: 'Expert Intricate Gloves', slot: 'gloves', game: 'poe2' },
  { id: 'poe2_breach_ring', name: 'Breach Ring', slot: 'ring', implicit: 'Maximum Quality is 50%', game: 'poe2' },
  { id: 'poe2_solar_amulet', name: 'Solar Amulet', slot: 'amulet', implicit: '+15 to Spirit', game: 'poe2' },
  { id: 'poe2_utility_belt', name: 'Utility Belt', slot: 'belt', implicit: '20% of Flask Recovery applied Instantly', game: 'poe2' },
  { id: 'poe2_expert_gothic_quarterstaff', name: 'Expert Gothic Quarterstaff', slot: 'weapon', game: 'poe2' },
  { id: 'poe2_siphoning_wand', name: 'Siphoning Wand', slot: 'weapon', implicit: 'Grants Skill: Power Siphon', game: 'poe2' }
];

const ALL_ARMOUR_SLOTS: Array<CraftBaseDefinition['slot']> = ['armour', 'helmet', 'boots', 'gloves'];
const ALL_GEAR_SLOTS: Array<CraftBaseDefinition['slot']> = ['armour', 'helmet', 'boots', 'gloves', 'ring', 'amulet', 'belt'];

export const CRAFT_MOD_POOL: ModPoolEntry[] = [
  // PREFIXES
  {
    group: 'flat_life',
    affix: 'prefix',
    tags: ['life'],
    slots: ALL_GEAR_SLOTS,
    template: '+{v} to maximum Life',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 82, minVal: 110, maxVal: 139, weight: 400 },
      { tier: 2, minIlvl: 73, minVal: 90, maxVal: 109, weight: 750 },
      { tier: 3, minIlvl: 60, minVal: 70, maxVal: 89, weight: 1000 },
      { tier: 4, minIlvl: 44, minVal: 50, maxVal: 69, weight: 1100 },
      { tier: 5, minIlvl: 1, minVal: 25, maxVal: 49, weight: 1200 }
    ]
  },
  {
    group: 'flat_es',
    affix: 'prefix',
    tags: ['defence', 'es'],
    slots: ['armour', 'helmet', 'boots', 'gloves', 'amulet', 'belt'],
    template: '+{v} to maximum Energy Shield',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 84, minVal: 72, maxVal: 95, weight: 400 },
      { tier: 2, minIlvl: 72, minVal: 52, maxVal: 71, weight: 750 },
      { tier: 3, minIlvl: 56, minVal: 34, maxVal: 51, weight: 1000 },
      { tier: 4, minIlvl: 1, minVal: 16, maxVal: 33, weight: 1100 }
    ]
  },
  {
    group: 'inc_defence',
    affix: 'prefix',
    tags: ['defence'],
    slots: ALL_ARMOUR_SLOTS,
    template: '{v}% increased Armour, Evasion and Energy Shield',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 84, minVal: 92, maxVal: 110, weight: 350 },
      { tier: 2, minIlvl: 72, minVal: 74, maxVal: 91, weight: 700 },
      { tier: 3, minIlvl: 55, minVal: 50, maxVal: 73, weight: 1000 },
      { tier: 4, minIlvl: 1, minVal: 25, maxVal: 49, weight: 1100 }
    ]
  },
  {
    group: 'flat_mana',
    affix: 'prefix',
    tags: ['mana'],
    slots: ALL_GEAR_SLOTS,
    template: '+{v} to maximum Mana',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 81, minVal: 85, maxVal: 115, weight: 600 },
      { tier: 2, minIlvl: 65, minVal: 60, maxVal: 84, weight: 900 },
      { tier: 3, minIlvl: 1, minVal: 30, maxVal: 59, weight: 1100 }
    ]
  },
  {
    group: 'move_speed',
    affix: 'prefix',
    tags: ['speed'],
    slots: ['boots'],
    template: '{v}% increased Movement Speed',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 86, minVal: 35, maxVal: 35, weight: 350 },
      { tier: 2, minIlvl: 72, minVal: 30, maxVal: 30, weight: 700 },
      { tier: 3, minIlvl: 55, minVal: 25, maxVal: 25, weight: 1000 },
      { tier: 4, minIlvl: 30, minVal: 20, maxVal: 20, weight: 1100 },
      { tier: 5, minIlvl: 1, minVal: 10, maxVal: 15, weight: 1200 }
    ]
  },
  {
    group: 'poe2_spirit',
    affix: 'prefix',
    tags: ['spirit', 'mana'],
    slots: ['armour', 'amulet'],
    template: '+{v} to Spirit',
    games: ['poe2'],
    tiers: [
      { tier: 1, minIlvl: 78, minVal: 42, maxVal: 50, weight: 300 },
      { tier: 2, minIlvl: 62, minVal: 31, maxVal: 41, weight: 600 },
      { tier: 3, minIlvl: 1, minVal: 18, maxVal: 30, weight: 900 }
    ]
  },
  {
    group: 'inc_phys_dmg',
    affix: 'prefix',
    tags: ['physical', 'attack'],
    slots: ['weapon'],
    template: '{v}% increased Physical Damage',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 83, minVal: 170, maxVal: 179, weight: 180 },
      { tier: 2, minIlvl: 73, minVal: 155, maxVal: 169, weight: 350 },
      { tier: 3, minIlvl: 60, minVal: 135, maxVal: 154, weight: 650 },
      { tier: 4, minIlvl: 40, minVal: 100, maxVal: 134, weight: 950 },
      { tier: 5, minIlvl: 1, minVal: 55, maxVal: 99, weight: 1200 }
    ]
  },
  {
    group: 'flat_ele_dmg',
    affix: 'prefix',
    tags: ['elemental', 'fire', 'cold', 'lightning'],
    slots: ['weapon', 'ring', 'gloves', 'amulet'],
    template: 'Adds {v} to Lightning Damage to Attacks',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 82, minVal: 48, maxVal: 72, weight: 350 },
      { tier: 2, minIlvl: 68, minVal: 30, maxVal: 47, weight: 700 },
      { tier: 3, minIlvl: 1, minVal: 12, maxVal: 29, weight: 1000 }
    ]
  },
  {
    group: 'spell_dmg',
    affix: 'prefix',
    tags: ['caster', 'elemental'],
    slots: ['weapon', 'amulet'],
    template: '{v}% increased Spell Damage',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 84, minVal: 70, maxVal: 84, weight: 300 },
      { tier: 2, minIlvl: 68, minVal: 50, maxVal: 69, weight: 650 },
      { tier: 3, minIlvl: 1, minVal: 25, maxVal: 49, weight: 1000 }
    ]
  },

  // SUFFIXES
  {
    group: 'fire_res',
    affix: 'suffix',
    tags: ['fire', 'elemental', 'resistance'],
    slots: ALL_GEAR_SLOTS,
    template: '+{v}% to Fire Resistance',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 84, minVal: 46, maxVal: 48, weight: 500 },
      { tier: 2, minIlvl: 72, minVal: 42, maxVal: 45, weight: 800 },
      { tier: 3, minIlvl: 60, minVal: 36, maxVal: 41, weight: 1000 },
      { tier: 4, minIlvl: 44, minVal: 24, maxVal: 35, weight: 1100 },
      { tier: 5, minIlvl: 1, minVal: 12, maxVal: 23, weight: 1200 }
    ]
  },
  {
    group: 'cold_res',
    affix: 'suffix',
    tags: ['cold', 'elemental', 'resistance'],
    slots: ALL_GEAR_SLOTS,
    template: '+{v}% to Cold Resistance',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 84, minVal: 46, maxVal: 48, weight: 500 },
      { tier: 2, minIlvl: 72, minVal: 42, maxVal: 45, weight: 800 },
      { tier: 3, minIlvl: 60, minVal: 36, maxVal: 41, weight: 1000 },
      { tier: 4, minIlvl: 44, minVal: 24, maxVal: 35, weight: 1100 },
      { tier: 5, minIlvl: 1, minVal: 12, maxVal: 23, weight: 1200 }
    ]
  },
  {
    group: 'lightning_res',
    affix: 'suffix',
    tags: ['lightning', 'elemental', 'resistance'],
    slots: ALL_GEAR_SLOTS,
    template: '+{v}% to Lightning Resistance',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 84, minVal: 46, maxVal: 48, weight: 500 },
      { tier: 2, minIlvl: 72, minVal: 42, maxVal: 45, weight: 800 },
      { tier: 3, minIlvl: 60, minVal: 36, maxVal: 41, weight: 1000 },
      { tier: 4, minIlvl: 44, minVal: 24, maxVal: 35, weight: 1100 },
      { tier: 5, minIlvl: 1, minVal: 12, maxVal: 23, weight: 1200 }
    ]
  },
  {
    group: 'chaos_res',
    affix: 'suffix',
    tags: ['chaos', 'resistance'],
    slots: ALL_GEAR_SLOTS,
    template: '+{v}% to Chaos Resistance',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 81, minVal: 31, maxVal: 35, weight: 280 },
      { tier: 2, minIlvl: 65, minVal: 26, maxVal: 30, weight: 450 },
      { tier: 3, minIlvl: 44, minVal: 20, maxVal: 25, weight: 650 },
      { tier: 4, minIlvl: 1, minVal: 11, maxVal: 19, weight: 800 }
    ]
  },
  {
    group: 'spell_suppress',
    affix: 'suffix',
    tags: ['defence', 'suppression'],
    slots: ALL_ARMOUR_SLOTS,
    template: '+{v}% chance to Suppress Spell Damage',
    games: ['poe1'],
    tiers: [
      { tier: 1, minIlvl: 85, minVal: 13, maxVal: 14, weight: 320 },
      { tier: 2, minIlvl: 72, minVal: 10, maxVal: 12, weight: 650 },
      { tier: 3, minIlvl: 50, minVal: 7, maxVal: 9, weight: 900 },
      { tier: 4, minIlvl: 1, minVal: 4, maxVal: 6, weight: 1000 }
    ]
  },
  {
    group: 'attributes',
    affix: 'suffix',
    tags: ['attribute'],
    slots: ALL_GEAR_SLOTS,
    template: '+{v} to all Attributes',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 82, minVal: 32, maxVal: 38, weight: 450 },
      { tier: 2, minIlvl: 66, minVal: 22, maxVal: 31, weight: 750 },
      { tier: 3, minIlvl: 1, minVal: 10, maxVal: 21, weight: 1000 }
    ]
  },
  {
    group: 'attack_cast_speed',
    affix: 'suffix',
    tags: ['speed', 'attack', 'caster'],
    slots: ['weapon', 'gloves', 'ring', 'amulet'],
    template: '{v}% increased Attack and Cast Speed',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 82, minVal: 16, maxVal: 22, weight: 380 },
      { tier: 2, minIlvl: 66, minVal: 11, maxVal: 15, weight: 700 },
      { tier: 3, minIlvl: 1, minVal: 6, maxVal: 10, weight: 1000 }
    ]
  },
  {
    group: 'crit_multi',
    affix: 'suffix',
    tags: ['crit'],
    slots: ['weapon', 'amulet', 'ring', 'gloves'],
    template: '+{v}% to Critical Strike Multiplier',
    games: ['poe1'],
    tiers: [
      { tier: 1, minIlvl: 82, minVal: 35, maxVal: 38, weight: 320 },
      { tier: 2, minIlvl: 68, minVal: 28, maxVal: 34, weight: 650 },
      { tier: 3, minIlvl: 1, minVal: 16, maxVal: 27, weight: 950 }
    ]
  },
  {
    group: 'poe2_crit_bonus',
    affix: 'suffix',
    tags: ['crit'],
    slots: ['weapon', 'amulet', 'ring', 'gloves'],
    template: '{v}% increased Critical Damage Bonus',
    games: ['poe2'],
    tiers: [
      { tier: 1, minIlvl: 80, minVal: 32, maxVal: 38, weight: 320 },
      { tier: 2, minIlvl: 64, minVal: 22, maxVal: 31, weight: 650 },
      { tier: 3, minIlvl: 1, minVal: 12, maxVal: 21, weight: 950 }
    ]
  },
  {
    group: 'crit_chance',
    affix: 'suffix',
    tags: ['crit'],
    slots: ['weapon', 'amulet', 'helmet', 'ring'],
    template: '{v}% increased Critical Strike Chance',
    games: ['poe1', 'poe2'],
    tiers: [
      { tier: 1, minIlvl: 82, minVal: 32, maxVal: 38, weight: 380 },
      { tier: 2, minIlvl: 66, minVal: 22, maxVal: 31, weight: 700 },
      { tier: 3, minIlvl: 1, minVal: 12, maxVal: 21, weight: 950 }
    ]
  }
];

function randInt(min: number, max: number, rng = Math.random): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function makeModId(group: string, tier: number): string {
  return `${group}_t${tier}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createInitialCraftState(
  game: CraftGame,
  baseId?: string,
  ilvl = 85
): CraftedItemState {
  const bases = game === 'poe2' ? POE2_BASES : POE1_BASES;
  const base = bases.find((b) => b.id === baseId) || bases[0];
  return {
    game,
    base,
    ilvl: Math.max(1, Math.min(100, ilvl)),
    rarity: 'normal',
    corrupted: false,
    mods: [],
    activeOmen: 'none',
    currencySpent: {},
    history: []
  };
}

function hasMetamod(mods: RolledMod[], group: 'prefixes_locked' | 'suffixes_locked'): boolean {
  return mods.some((m) => m.group === group);
}

function rollModFromPool(
  state: CraftedItemState,
  opts: { forceAffix?: ModAffixType; requireTag?: string; forceTier1?: boolean },
  rng = Math.random
): RolledMod | null {
  const existingGroups = new Set(state.mods.map((m) => m.group));
  const prefixCount = state.mods.filter((m) => m.affix === 'prefix').length;
  const suffixCount = state.mods.filter((m) => m.affix === 'suffix').length;
  const maxPerSide = state.rarity === 'magic' ? 1 : 3;

  const candidates: Array<{ entry: ModPoolEntry; tier: ModTier }> = [];

  for (const entry of CRAFT_MOD_POOL) {
    if (!entry.games.includes(state.game)) continue;
    if (!entry.slots.includes(state.base.slot)) continue;
    if (existingGroups.has(entry.group)) continue;
    if (opts.forceAffix && entry.affix !== opts.forceAffix) continue;
    if (entry.affix === 'prefix' && prefixCount >= maxPerSide) continue;
    if (entry.affix === 'suffix' && suffixCount >= maxPerSide) continue;
    if (opts.requireTag && !entry.tags.includes(opts.requireTag)) continue;

    const validTiers = entry.tiers.filter((t) => t.minIlvl <= state.ilvl);
    if (validTiers.length === 0) continue;

    if (opts.forceTier1) {
      candidates.push({ entry, tier: validTiers[0] });
    } else {
      for (const tier of validTiers) {
        candidates.push({ entry, tier });
      }
    }
  }

  if (candidates.length === 0) return null;
  const totalWeight = candidates.reduce((acc, c) => acc + c.tier.weight, 0);
  let pick = rng() * totalWeight;
  let chosen = candidates[candidates.length - 1];
  for (const c of candidates) {
    pick -= c.tier.weight;
    if (pick <= 0) {
      chosen = c;
      break;
    }
  }

  const val = randInt(chosen.tier.minVal, chosen.tier.maxVal, rng);
  return {
    id: makeModId(chosen.entry.group, chosen.tier.tier),
    group: chosen.entry.group,
    affix: chosen.entry.affix,
    tier: chosen.tier.tier,
    value: val,
    minVal: chosen.tier.minVal,
    maxVal: chosen.tier.maxVal,
    minIlvl: chosen.tier.minIlvl,
    text: chosen.entry.template.replace('{v}', String(val)),
    tags: chosen.entry.tags
  };
}

function recordSpend(
  spent: Record<string, number>,
  currency: string
): Record<string, number> {
  return { ...spent, [currency]: (spent[currency] || 0) + 1 };
}

export type CraftAction =
  | { type: 'transmute' }
  | { type: 'alteration' }
  | { type: 'augmentation' }
  | { type: 'regal' }
  | { type: 'alchemy' }
  | { type: 'chaos' }
  | { type: 'exalt' }
  | { type: 'annul' }
  | { type: 'scour' }
  | { type: 'divine' }
  | { type: 'vaal' }
  | { type: 'essence'; label: string; tag: string }
  | { type: 'harvest'; label: string; tag: string }
  | { type: 'bench'; label: string; affix: ModAffixType; text: string; group: string; isMetamod?: boolean }
  | { type: 'remove_bench' }
  | { type: 'set_omen'; omen: Poe2OmenId };

export function applyCraftAction(
  prev: CraftedItemState,
  action: CraftAction,
  rng = Math.random
): { next: CraftedItemState; error?: string } {
  if (action.type === 'set_omen') {
    return { next: { ...prev, activeOmen: action.omen } };
  }
  if (prev.corrupted) {
    return { next: prev, error: 'Item is Corrupted and cannot be modified further.' };
  }

  let next: CraftedItemState = {
    ...prev,
    mods: [...prev.mods],
    currencySpent: { ...prev.currencySpent },
    history: [...prev.history]
  };

  const pushLog = (actionLabel: string, detail: string, omenUsed?: string) => {
    next.history = [
      ...next.history,
      { step: next.history.length + 1, action: actionLabel, detail, omenUsed }
    ];
  };

  switch (action.type) {
    case 'transmute': {
      if (next.rarity !== 'normal') {
        return { next: prev, error: 'Orb of Transmutation can only be used on a Normal item.' };
      }
      next.rarity = 'magic';
      const m1 = rollModFromPool(next, {}, rng);
      if (m1) next.mods.push(m1);
      if (next.game === 'poe1' && rng() < 0.5) {
        const m2 = rollModFromPool(next, {}, rng);
        if (m2) next.mods.push(m2);
      }
      next.currencySpent = recordSpend(next.currencySpent, 'Orb of Transmutation');
      pushLog('Orb of Transmutation', `Upgraded to Magic (${next.mods.length} mod${next.mods.length === 1 ? '' : 's'})`);
      return { next };
    }

    case 'alteration': {
      if (next.game === 'poe2') {
        return { next: prev, error: 'Orbs of Alteration do not exist in Path of Exile 2.' };
      }
      if (next.rarity !== 'magic') {
        return { next: prev, error: 'Orb of Alteration can only be used on a Magic item.' };
      }
      next.mods = [];
      const m1 = rollModFromPool(next, {}, rng);
      if (m1) next.mods.push(m1);
      if (rng() < 0.5) {
        const m2 = rollModFromPool(next, {}, rng);
        if (m2) next.mods.push(m2);
      }
      next.currencySpent = recordSpend(next.currencySpent, 'Orb of Alteration');
      pushLog('Orb of Alteration', `Rerolled Magic item (${next.mods.map((m) => `T${m.tier}`).join(', ')})`);
      return { next };
    }

    case 'augmentation': {
      if (next.rarity !== 'magic') {
        return { next: prev, error: 'Orb of Augmentation can only be used on a Magic item.' };
      }
      if (next.mods.length >= 2) {
        return { next: prev, error: 'Magic item already has 1 Prefix and 1 Suffix.' };
      }
      const added = rollModFromPool(next, {}, rng);
      if (!added) return { next: prev, error: 'No eligible affix available to add.' };
      next.mods.push(added);
      next.currencySpent = recordSpend(next.currencySpent, 'Orb of Augmentation');
      pushLog('Orb of Augmentation', `Added T${added.tier} ${added.text}`);
      return { next };
    }

    case 'regal': {
      if (next.rarity !== 'magic') {
        return { next: prev, error: 'Regal Orb can only be used on a Magic item.' };
      }
      next.rarity = 'rare';
      const added = rollModFromPool(next, {}, rng);
      if (added) next.mods.push(added);
      next.currencySpent = recordSpend(next.currencySpent, 'Regal Orb');
      pushLog('Regal Orb', added ? `Upgraded to Rare + T${added.tier} ${added.text}` : 'Upgraded to Rare');
      return { next };
    }

    case 'alchemy': {
      if (next.rarity !== 'normal') {
        return { next: prev, error: 'Orb of Alchemy can only be used on a Normal item.' };
      }
      next.rarity = 'rare';
      const count = next.game === 'poe2' ? 4 : randInt(4, 6, rng);
      for (let i = 0; i < count; i++) {
        const m = rollModFromPool(next, {}, rng);
        if (m) next.mods.push(m);
      }
      next.currencySpent = recordSpend(next.currencySpent, 'Orb of Alchemy');
      pushLog('Orb of Alchemy', `Upgraded to Rare with ${next.mods.length} mods`);
      return { next };
    }

    case 'chaos': {
      if (next.rarity !== 'rare') {
        return { next: prev, error: 'Chaos Orb can only be used on a Rare item.' };
      }
      if (next.game === 'poe2') {
        // True PoE 2 Chaos Orb: removes 1 random mod (or lowest-ilvl with Omen of Whittling) and adds 1 new mod
        if (next.mods.length === 0) {
          return { next: prev, error: 'Item has no modifiers to replace.' };
        }
        let removeIdx = randInt(0, next.mods.length - 1, rng);
        let omenUsed: string | undefined;
        if (next.activeOmen === 'whittling') {
          let lowestIlvl = Infinity;
          next.mods.forEach((m, idx) => {
            if (m.minIlvl < lowestIlvl) {
              lowestIlvl = m.minIlvl;
              removeIdx = idx;
            }
          });
          omenUsed = 'Omen of Whittling';
          next.activeOmen = 'none';
          next.currencySpent = recordSpend(next.currencySpent, 'Omen of Whittling');
        }
        const [removed] = next.mods.splice(removeIdx, 1);
        const added = rollModFromPool(next, {}, rng);
        if (added) next.mods.push(added);
        next.currencySpent = recordSpend(next.currencySpent, 'Chaos Orb');
        pushLog(
          'Chaos Orb (PoE 2)',
          `Removed "${removed.text}" → Added ${added ? `T${added.tier} ${added.text}` : 'none'}`,
          omenUsed
        );
        return { next };
      }

      // PoE 1 Chaos Orb: respects Prefixes/Suffixes Cannot Be Changed!
      const lockPre = hasMetamod(next.mods, 'prefixes_locked');
      const lockSuf = hasMetamod(next.mods, 'suffixes_locked');
      const kept = next.mods.filter(
        (m) =>
          !m.isMetamod &&
          ((lockPre && m.affix === 'prefix') || (lockSuf && m.affix === 'suffix'))
      );
      next.mods = kept;
      const targetCount = Math.max(kept.length + 1, randInt(4, 6, rng));
      for (let i = next.mods.length; i < targetCount; i++) {
        const m = rollModFromPool(next, {}, rng);
        if (m) next.mods.push(m);
      }
      next.currencySpent = recordSpend(next.currencySpent, 'Chaos Orb');
      pushLog(
        'Chaos Orb',
        lockPre || lockSuf
          ? `Rerolled unlocked side (kept ${kept.length} locked mods)`
          : `Rerolled Rare item (${next.mods.length} mods)`
      );
      return { next };
    }

    case 'exalt': {
      if (next.rarity !== 'rare') {
        return { next: prev, error: 'Exalted Orb can only be used on a Rare item.' };
      }
      if (next.mods.length >= 6) {
        return { next: prev, error: 'Item already has 6 modifiers (3 Prefixes & 3 Suffixes).' };
      }
      let forceAffix: ModAffixType | undefined;
      let omenUsed: string | undefined;
      if (next.game === 'poe2' && next.activeOmen === 'sinistral_exaltation') {
        forceAffix = 'prefix';
        omenUsed = 'Omen of Sinistral Exaltation';
        next.activeOmen = 'none';
        next.currencySpent = recordSpend(next.currencySpent, omenUsed);
      } else if (next.game === 'poe2' && next.activeOmen === 'dextral_exaltation') {
        forceAffix = 'suffix';
        omenUsed = 'Omen of Dextral Exaltation';
        next.activeOmen = 'none';
        next.currencySpent = recordSpend(next.currencySpent, omenUsed);
      }
      const added = rollModFromPool(next, { forceAffix }, rng);
      if (!added) {
        return { next: prev, error: `No open ${forceAffix || 'affix'} slot available for Exalted Orb.` };
      }
      next.mods.push(added);
      next.currencySpent = recordSpend(next.currencySpent, 'Exalted Orb');
      pushLog('Exalted Orb', `Slammed T${added.tier} ${added.text}`, omenUsed);
      return { next };
    }

    case 'annul': {
      if (next.mods.length === 0) {
        return { next: prev, error: 'Item has no modifiers to annul.' };
      }
      const lockPre = next.game === 'poe1' && hasMetamod(next.mods, 'prefixes_locked');
      const lockSuf = next.game === 'poe1' && hasMetamod(next.mods, 'suffixes_locked');
      let omenUsed: string | undefined;
      let forceSide: ModAffixType | undefined;

      if (next.game === 'poe2' && next.activeOmen === 'sinistral_erasure') {
        forceSide = 'prefix';
        omenUsed = 'Omen of Sinistral Erasure';
        next.activeOmen = 'none';
        next.currencySpent = recordSpend(next.currencySpent, omenUsed);
      } else if (next.game === 'poe2' && next.activeOmen === 'dextral_erasure') {
        forceSide = 'suffix';
        omenUsed = 'Omen of Dextral Erasure';
        next.activeOmen = 'none';
        next.currencySpent = recordSpend(next.currencySpent, omenUsed);
      }

      const removable = next.mods
        .map((m, idx) => ({ m, idx }))
        .filter(({ m }) => {
          if (forceSide && m.affix !== forceSide) return false;
          if (lockPre && m.affix === 'prefix') return false;
          if (lockSuf && m.affix === 'suffix') return false;
          return true;
        });

      if (removable.length === 0) {
        return { next: prev, error: 'No removable modifiers match the active lock or Omen.' };
      }
      const chosen = removable[randInt(0, removable.length - 1, rng)];
      next.mods.splice(chosen.idx, 1);
      next.currencySpent = recordSpend(next.currencySpent, 'Orb of Annulment');
      pushLog('Orb of Annulment', `Removed "${chosen.m.text}"`, omenUsed);
      return { next };
    }

    case 'scour': {
      if (next.game === 'poe2') {
        return { next: prev, error: 'Orbs of Scouring do not exist in Path of Exile 2.' };
      }
      const lockPre = hasMetamod(next.mods, 'prefixes_locked');
      const lockSuf = hasMetamod(next.mods, 'suffixes_locked');
      if (lockPre || lockSuf) {
        next.mods = next.mods.filter(
          (m) =>
            !m.isMetamod &&
            ((lockPre && m.affix === 'prefix') || (lockSuf && m.affix === 'suffix'))
        );
        if (next.mods.length === 0) next.rarity = 'normal';
        next.currencySpent = recordSpend(next.currencySpent, 'Orb of Scouring');
        pushLog('Orb of Scouring', `Scoured unlocked affixes (kept ${next.mods.length} locked mods)`);
        return { next };
      }
      next.mods = [];
      next.rarity = 'normal';
      next.currencySpent = recordSpend(next.currencySpent, 'Orb of Scouring');
      pushLog('Orb of Scouring', 'Cleared item back to Normal');
      return { next };
    }

    case 'divine': {
      if (next.mods.length === 0) {
        return { next: prev, error: 'Item has no modifiers to Divine.' };
      }
      next.mods = next.mods.map((m) => {
        if (m.isCrafted || m.minVal === m.maxVal) return m;
        const newVal = randInt(m.minVal, m.maxVal, rng);
        const entry = CRAFT_MOD_POOL.find((e) => e.group === m.group);
        return {
          ...m,
          value: newVal,
          text: entry ? entry.template.replace('{v}', String(newVal)) : m.text
        };
      });
      next.currencySpent = recordSpend(next.currencySpent, 'Divine Orb');
      pushLog('Divine Orb', 'Rerolled numeric values within each mod tier');
      return { next };
    }

    case 'vaal': {
      next.corrupted = true;
      const roll = rng();
      let outcome = 'No change (Corrupted)';
      if (roll < 0.35) {
        next.corruptImplicit =
          next.game === 'poe2'
            ? '+1 to Maximum Rune Sockets (Corrupted)'
            : '+1% to all maximum Resistances (Corrupted Implicit)';
        outcome = `Hit Corrupted Implicit: ${next.corruptImplicit}`;
      } else if (roll < 0.65 && next.rarity === 'rare') {
        next.mods = [];
        for (let i = 0; i < 4; i++) {
          const m = rollModFromPool(next, {}, rng);
          if (m) next.mods.push(m);
        }
        outcome = 'Bricked! Rerolled into random 4-mod Corrupted Rare';
      }
      next.currencySpent = recordSpend(next.currencySpent, 'Vaal Orb');
      pushLog('Vaal Orb', outcome);
      return { next };
    }

    case 'essence': {
      if (next.game === 'poe2') {
        if (next.rarity === 'rare') {
          return { next: prev, error: 'PoE 2 Essences upgrade Normal → Magic or Magic → Rare.' };
        }
        next.rarity = next.rarity === 'normal' ? 'magic' : 'rare';
        const guaranteed = rollModFromPool(next, { requireTag: action.tag, forceTier1: true }, rng);
        if (!guaranteed) {
          return { next: prev, error: `No matching ${action.tag} mod available on this base.` };
        }
        next.mods.push(guaranteed);
        next.currencySpent = recordSpend(next.currencySpent, action.label);
        pushLog(action.label, `Upgraded to ${next.rarity} + guaranteed T${guaranteed.tier} ${guaranteed.text}`);
        return { next };
      }

      // PoE 1 Deafening Essence: reforges Normal or Rare with 1 guaranteed T1 tag mod + 3-5 other mods
      next.rarity = 'rare';
      next.mods = [];
      const guaranteed = rollModFromPool(next, { requireTag: action.tag, forceTier1: true }, rng);
      if (guaranteed) next.mods.push(guaranteed);
      const count = randInt(4, 6, rng);
      for (let i = next.mods.length; i < count; i++) {
        const m = rollModFromPool(next, {}, rng);
        if (m) next.mods.push(m);
      }
      next.currencySpent = recordSpend(next.currencySpent, action.label);
      pushLog(
        action.label,
        guaranteed ? `Guaranteed T${guaranteed.tier} ${guaranteed.text} + ${next.mods.length - 1} mods` : 'Reforged Rare'
      );
      return { next };
    }

    case 'harvest': {
      if (next.game === 'poe2') {
        return { next: prev, error: 'Harvest Reforging is a PoE 1 crafting method.' };
      }
      if (next.rarity !== 'rare') {
        return { next: prev, error: 'Harvest Reforge requires a Rare item.' };
      }
      const lockPre = hasMetamod(next.mods, 'prefixes_locked');
      const lockSuf = hasMetamod(next.mods, 'suffixes_locked');
      const kept = next.mods.filter(
        (m) =>
          !m.isMetamod &&
          ((lockPre && m.affix === 'prefix') || (lockSuf && m.affix === 'suffix'))
      );
      next.mods = kept;
      const guaranteed = rollModFromPool(next, { requireTag: action.tag }, rng);
      if (guaranteed) next.mods.push(guaranteed);
      const targetCount = Math.max(next.mods.length, randInt(4, 6, rng));
      for (let i = next.mods.length; i < targetCount; i++) {
        const m = rollModFromPool(next, {}, rng);
        if (m) next.mods.push(m);
      }
      next.currencySpent = recordSpend(next.currencySpent, action.label);
      pushLog(
        action.label,
        guaranteed
          ? `Guaranteed ${action.tag} mod (T${guaranteed.tier} ${guaranteed.text})${lockPre || lockSuf ? ' with locked side kept' : ''}`
          : `Reforged item (${next.mods.length} mods)`
      );
      return { next };
    }

    case 'bench': {
      if (next.game === 'poe2') {
        return { next: prev, error: 'PoE 1 Crafting Bench is not in Path of Exile 2 (use Runes/Omens).' };
      }
      if (next.rarity === 'normal') {
        return { next: prev, error: 'Upgrade item to Magic or Rare before benchcrafting.' };
      }
      // Replace any existing crafted mod
      next.mods = next.mods.filter((m) => !m.isCrafted);
      const sideCount = next.mods.filter((m) => m.affix === action.affix).length;
      const maxPerSide = next.rarity === 'magic' ? 1 : 3;
      if (sideCount >= maxPerSide) {
        return { next: prev, error: `No open ${action.affix} slot for "${action.label}".` };
      }
      next.mods.push({
        id: makeModId(action.group, 0),
        group: action.group,
        affix: action.affix,
        tier: 0,
        value: 0,
        minVal: 0,
        maxVal: 0,
        minIlvl: 1,
        text: action.text,
        tags: ['crafted'],
        isCrafted: true,
        isMetamod: action.isMetamod
      });
      next.currencySpent = recordSpend(next.currencySpent, action.isMetamod ? 'Divine Orb (Metamod)' : 'Benchcraft');
      pushLog('Crafting Bench', `Crafted "${action.text}"`);
      return { next };
    }

    case 'remove_bench': {
      const before = next.mods.length;
      next.mods = next.mods.filter((m) => !m.isCrafted);
      if (next.mods.length === before) {
        return { next: prev, error: 'No crafted modifier to remove.' };
      }
      next.currencySpent = recordSpend(next.currencySpent, 'Orb of Scouring (Bench)');
      pushLog('Remove Crafted Mod', 'Removed benchcrafted modifier');
      return { next };
    }
  }
}
