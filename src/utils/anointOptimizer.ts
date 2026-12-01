// Shared Dual-Game Anoint & Instill Optimizer Engine (PoE 1 & PoE 2)
// - PoE 1: Simulates unallocated notables directly through poeCalcEngine.ts against the player's
//   live synced character snapshot to compute exact EHP, Max Hit, Resists, Suppression, Accuracy,
//   Hit Chance, and Crit deltas, plus 3-to-1 Oil upgrade craftability.
// - PoE 2: Evaluates all ~875 PoE 2 notables using PoE 2 stat rules (ES/Stun, Armour, Evasion,
//   Skill Speed, Crit Damage Bonus, Spirit, Resists/Max Res, Ailments) + 3-to-1 Emotion Reforging.
//   Architected so live PoE 2 character snapshots plug straight in once GGG opens the PoE 2 API.

import type { CharacterGearSnapshot } from '../components/profile/CharacterPaperdollView';
import {
  calculateCharacterStats,
  type PoeCalcBreakdown,
  type PoeCalcConfig
} from './poeCalcEngine.ts';
import { checkRecipeCraftability, type UpgradeCraftCheck } from './itemCompareEngine.ts';

export type AnointGoalId =
  | 'ehp'
  | 'resists'
  | 'suppression'
  | 'accuracy'
  | 'crit'
  | 'offense'
  | 'utility';

export interface AnointCandidateRecipe {
  id: number;
  name: string;
  icon?: string;
  stats: string[];
  recipe: string[];
  isBlightOnly?: boolean;
}

export interface ParsedNotableStats {
  str: number;
  dex: number;
  int: number;
  flatLife: number;
  incLifePct: number;
  flatEs: number;
  incEsPct: number;
  incArmourPct: number;
  incEvasionPct: number;
  fireRes: number;
  coldRes: number;
  lightningRes: number;
  chaosRes: number;
  maxFireRes: number;
  maxColdRes: number;
  maxLightningRes: number;
  maxChaosRes: number;
  suppress: number;
  blockChance: number;
  spellBlockChance: number;
  flatAccuracy: number;
  incAccuracyPct: number;
  incCritChancePct: number;
  critMultiPct: number;
  attackSpeedPct: number;
  castSpeedPct: number;
  skillSpeedPct: number;
  incDamagePct: number;
  dotMultiPct: number;
  moveSpeedPct: number;
  reservationEffPct: number;
  spirit: number;
  additionalCurse: number;
  hasLeech: boolean;
  hasCharges: boolean;
  stunOrAilmentPct: number;
}

export interface RankedAnointRecommendation {
  recipe: AnointCandidateRecipe;
  score: number;
  craft: UpgradeCraftCheck;
  deltaChips: string[];
  utilityTags: string[];
  isCurrentAmuletAnoint: boolean;
  isLiveSimulated: boolean;
  deltas?: {
    ehp: number;
    maxPhysHit: number;
    maxEleHit: number;
    suppress: number;
    hitChance: number;
    accuracy: number;
    critChance: number;
    critMulti: number;
    life: number;
    es: number;
    resSum: number;
  };
}

export interface AmuletAnointAudit {
  hasAmulet: boolean;
  amuletName: string;
  currentAnointName: string | null;
  isDuplicateOnTree: boolean;
  matchedRecipe: AnointCandidateRecipe | null;
}

export function extractAmuletAnointName(snap: CharacterGearSnapshot | null | undefined): string | null {
  if (!snap?.equipped) return null;
  const amulet = snap.equipped.find(
    (it) => String(it.inventoryId || '').toLowerCase() === 'amulet'
  );
  if (!amulet) return null;
  const mods = [...(amulet.enchantMods || []), ...(amulet.implicitMods || [])];
  for (const mod of mods) {
    const m = String(mod || '').trim().match(/^Allocates\s+(.+)$/i);
    if (m?.[1]) return m[1].trim();
  }
  return null;
}

export function auditAmuletAnoint(
  snap: CharacterGearSnapshot | null | undefined,
  recipes: AnointCandidateRecipe[]
): AmuletAnointAudit {
  const amulet = (snap?.equipped || []).find(
    (it) => String(it.inventoryId || '').toLowerCase() === 'amulet'
  );
  if (!amulet) {
    return {
      hasAmulet: false,
      amuletName: '',
      currentAnointName: null,
      isDuplicateOnTree: false,
      matchedRecipe: null
    };
  }
  const currentAnointName = extractAmuletAnointName(snap);
  const matchedRecipe = currentAnointName
    ? recipes.find((r) => r.name.toLowerCase() === currentAnointName.toLowerCase()) || null
    : null;
  const allocatedHashes = new Set<number>(snap?.passives?.allocatedHashes || []);
  const isDuplicateOnTree = Boolean(matchedRecipe && allocatedHashes.has(matchedRecipe.id));

  return {
    hasAmulet: true,
    amuletName: amulet.name || amulet.typeLine || amulet.baseType || 'Amulet',
    currentAnointName,
    isDuplicateOnTree,
    matchedRecipe
  };
}

export function parseNotableStats(stats: string[]): ParsedNotableStats {
  const out: ParsedNotableStats = {
    str: 0,
    dex: 0,
    int: 0,
    flatLife: 0,
    incLifePct: 0,
    flatEs: 0,
    incEsPct: 0,
    incArmourPct: 0,
    incEvasionPct: 0,
    fireRes: 0,
    coldRes: 0,
    lightningRes: 0,
    chaosRes: 0,
    maxFireRes: 0,
    maxColdRes: 0,
    maxLightningRes: 0,
    maxChaosRes: 0,
    suppress: 0,
    blockChance: 0,
    spellBlockChance: 0,
    flatAccuracy: 0,
    incAccuracyPct: 0,
    incCritChancePct: 0,
    critMultiPct: 0,
    attackSpeedPct: 0,
    castSpeedPct: 0,
    skillSpeedPct: 0,
    incDamagePct: 0,
    dotMultiPct: 0,
    moveSpeedPct: 0,
    reservationEffPct: 0,
    spirit: 0,
    additionalCurse: 0,
    hasLeech: false,
    hasCharges: false,
    stunOrAilmentPct: 0
  };

  for (const raw of stats || []) {
    const line = String(raw || '').trim();
    if (!line) continue;

    // Attributes
    const allAttr = line.match(/^\+?(\d+)\s+to all Attributes/i);
    if (allAttr) {
      const v = Number(allAttr[1]);
      out.str += v;
      out.dex += v;
      out.int += v;
    }
    const strDex = line.match(/^\+?(\d+)\s+to Strength and Dexterity/i);
    if (strDex) {
      out.str += Number(strDex[1]);
      out.dex += Number(strDex[1]);
    }
    const strInt = line.match(/^\+?(\d+)\s+to Strength and Intelligence/i);
    if (strInt) {
      out.str += Number(strInt[1]);
      out.int += Number(strInt[1]);
    }
    const dexInt = line.match(/^\+?(\d+)\s+to Dexterity and Intelligence/i);
    if (dexInt) {
      out.dex += Number(dexInt[1]);
      out.int += Number(dexInt[1]);
    }
    const strM = line.match(/^\+?(\d+)\s+to Strength$/i);
    if (strM) out.str += Number(strM[1]);
    const dexM = line.match(/^\+?(\d+)\s+to Dexterity$/i);
    if (dexM) out.dex += Number(dexM[1]);
    const intM = line.match(/^\+?(\d+)\s+to Intelligence$/i);
    if (intM) out.int += Number(intM[1]);

    // Life & Energy Shield
    const flatLifeM = line.match(/^\+?(\d+)\s+to maximum Life/i);
    if (flatLifeM) out.flatLife += Number(flatLifeM[1]);
    const incLifeM = line.match(/^(\d+)%\s+increased maximum Life/i);
    if (incLifeM) out.incLifePct += Number(incLifeM[1]);
    const flatEsM = line.match(/^\+?(\d+)\s+to maximum Energy Shield/i);
    if (flatEsM) out.flatEs += Number(flatEsM[1]);
    const incEsM = line.match(/^(\d+)%\s+increased (?:maximum )?Energy Shield/i);
    if (incEsM) out.incEsPct += Number(incEsM[1]);

    // Armour & Evasion (including hybrids)
    const hybridArmEs = line.match(/^(\d+)%\s+increased Armour and Energy Shield/i);
    if (hybridArmEs) {
      out.incArmourPct += Number(hybridArmEs[1]);
      out.incEsPct += Number(hybridArmEs[1]);
    }
    const hybridEvEs = line.match(/^(\d+)%\s+increased Evasion(?: Rating)? and Energy Shield/i);
    if (hybridEvEs) {
      out.incEvasionPct += Number(hybridEvEs[1]);
      out.incEsPct += Number(hybridEvEs[1]);
    }
    const hybridArmEv = line.match(/^(\d+)%\s+increased Armour and Evasion/i);
    if (hybridArmEv) {
      out.incArmourPct += Number(hybridArmEv[1]);
      out.incEvasionPct += Number(hybridArmEv[1]);
    }
    const armM = line.match(/^(\d+)%\s+increased Armour$/i);
    if (armM) out.incArmourPct += Number(armM[1]);
    const evM = line.match(/^(\d+)%\s+increased Evasion Rating/i);
    if (evM) out.incEvasionPct += Number(evM[1]);

    // Resistances & Max Resistances
    const maxAllEle = line.match(/^\+?(\d+)%\s+to all maximum Elemental Resistances/i);
    if (maxAllEle) {
      const v = Number(maxAllEle[1]);
      out.maxFireRes += v;
      out.maxColdRes += v;
      out.maxLightningRes += v;
    }
    const maxFire = line.match(/^\+?(\d+)%\s+to maximum Fire Resistance/i);
    if (maxFire) out.maxFireRes += Number(maxFire[1]);
    const maxCold = line.match(/^\+?(\d+)%\s+to maximum Cold Resistance/i);
    if (maxCold) out.maxColdRes += Number(maxCold[1]);
    const maxLight = line.match(/^\+?(\d+)%\s+to maximum Lightning Resistance/i);
    if (maxLight) out.maxLightningRes += Number(maxLight[1]);
    const maxChaos = line.match(/^\+?(\d+)%\s+to maximum Chaos Resistance/i);
    if (maxChaos) out.maxChaosRes += Number(maxChaos[1]);

    const allEle = line.match(/^\+?(\d+)%\s+to all Elemental Resistances/i);
    if (allEle) {
      const v = Number(allEle[1]);
      out.fireRes += v;
      out.coldRes += v;
      out.lightningRes += v;
    }
    const fireCold = line.match(/^\+?(\d+)%\s+to Fire and Cold Resistances/i);
    if (fireCold) {
      out.fireRes += Number(fireCold[1]);
      out.coldRes += Number(fireCold[1]);
    }
    const fireLight = line.match(/^\+?(\d+)%\s+to Fire and Lightning Resistances/i);
    if (fireLight) {
      out.fireRes += Number(fireLight[1]);
      out.lightningRes += Number(fireLight[1]);
    }
    const coldLight = line.match(/^\+?(\d+)%\s+to Cold and Lightning Resistances/i);
    if (coldLight) {
      out.coldRes += Number(coldLight[1]);
      out.lightningRes += Number(coldLight[1]);
    }
    const fireM = line.match(/^\+?(\d+)%\s+to Fire Resistance/i);
    if (fireM) out.fireRes += Number(fireM[1]);
    const coldM = line.match(/^\+?(\d+)%\s+to Cold Resistance/i);
    if (coldM) out.coldRes += Number(coldM[1]);
    const lightM = line.match(/^\+?(\d+)%\s+to Lightning Resistance/i);
    if (lightM) out.lightningRes += Number(lightM[1]);
    const chaosM = line.match(/^\+?(\d+)%\s+to Chaos Resistance/i);
    if (chaosM) out.chaosRes += Number(chaosM[1]);

    // Suppression & Block
    const supM = line.match(/^\+?(\d+)%\s+chance to Suppress Spell Damage/i);
    if (supM) out.suppress += Number(supM[1]);
    const blkM = line.match(/^\+?(\d+)%\s+Chance to Block Attack Damage/i);
    if (blkM) out.blockChance += Number(blkM[1]);
    const sblkM = line.match(/^\+?(\d+)%\s+Chance to Block Spell Damage/i);
    if (sblkM) out.spellBlockChance += Number(sblkM[1]);

    // Accuracy & Crit
    const flatAcc = line.match(/^\+?(\d+)\s+to Accuracy Rating/i);
    if (flatAcc) out.flatAccuracy += Number(flatAcc[1]);
    const incAcc = line.match(/^(\d+)%\s+increased.*Accuracy Rating/i);
    if (incAcc) out.incAccuracyPct += Number(incAcc[1]);
    const critChance = line.match(/^(\d+)%\s+increased.*Critical (?:Strike|Hit) Chance/i);
    if (critChance) out.incCritChancePct += Number(critChance[1]);
    const critMulti = line.match(/^\+?(\d+)%\s+to.*Critical Strike Multiplier/i);
    if (critMulti) out.critMultiPct += Number(critMulti[1]);
    const critBonus = line.match(/^(\d+)%\s+increased.*Critical Damage Bonus/i);
    if (critBonus) out.critMultiPct += Number(critBonus[1]);

    // Speed & Offense
    const atkSpd = line.match(/^(\d+)%\s+increased.*Attack Speed/i);
    if (atkSpd) out.attackSpeedPct += Number(atkSpd[1]);
    const castSpd = line.match(/^(\d+)%\s+increased.*Cast Speed/i);
    if (castSpd) out.castSpeedPct += Number(castSpd[1]);
    const skillSpd = line.match(/^(\d+)%\s+increased.*Skill Speed/i);
    if (skillSpd) out.skillSpeedPct += Number(skillSpd[1]);
    const dotM = line.match(/^\+?(\d+)%\s+to.*Damage over Time Multiplier/i);
    if (dotM) out.dotMultiPct += Number(dotM[1]);
    const dmgM = line.match(/^(\d+)%\s+increased.*Damage\b/i);
    if (dmgM && !/Damage Taken|Damage over Time|Critical Damage/i.test(line)) {
      out.incDamagePct += Number(dmgM[1]);
    }

    // Utility
    const moveM = line.match(/^(\d+)%\s+increased Movement Speed/i);
    if (moveM) out.moveSpeedPct += Number(moveM[1]);
    const resEffM = line.match(/^(\d+)%\s+increased Mana Reservation Efficiency/i);
    if (resEffM) out.reservationEffPct += Number(resEffM[1]);
    const spiritM = line.match(/^\+?(\d+)\s+to Spirit/i);
    if (spiritM) out.spirit += Number(spiritM[1]);
    if (/apply an additional Curse/i.test(line)) out.additionalCurse += 1;
    if (/Leeched as (Life|Mana|Energy Shield)/i.test(line)) out.hasLeech = true;
    if (/(Endurance|Frenzy|Power) Charge/i.test(line)) out.hasCharges = true;
    const stunAil = line.match(/^(\d+)%\s+increased (?:Stun|Elemental Ailment) Threshold/i);
    if (stunAil) out.stunOrAilmentPct += Number(stunAil[1]);
  }

  return out;
}

/**
 * Clones a PoE 1 CharacterGearSnapshot with a notable's stats injected into gearStats,
 * estimatedVitals, and a lightweight virtual enchant item so poeCalcEngine computes
 * exact EHP, Max Hit, Resists, Suppression, Accuracy, Hit Chance, and Crit.
 */
export function applyNotableStatsToSnapshot(
  snap: CharacterGearSnapshot,
  notableName: string,
  stats: string[]
): CharacterGearSnapshot {
  const p = parseNotableStats(stats);
  const gs = snap.gearStats || {
    strength: 0,
    dexterity: 0,
    intelligence: 0,
    armour: 0,
    evasion: 0,
    energyShield: 0,
    movementSpeed: 0,
    blockChance: 0,
    lifeRegen: 0
  };
  const vit = snap.estimatedVitals || {
    flatLife: 0,
    flatEs: 0,
    fireRes: 0,
    coldRes: 0,
    lightningRes: 0,
    chaosRes: 0,
    suppress: 0
  };

  // Virtual item feeds Accuracy, Crit Chance, Crit Multi & Speed parsers inside poeCalcEngine
  const virtualAnointItem = {
    id: `virtual-anoint-${notableName}`,
    inventoryId: 'AnointSim',
    x: 0,
    name: notableName,
    baseType: 'Anoint Simulation',
    typeLine: 'Anoint Simulation',
    icon: '',
    frameType: 0,
    ilvl: 84,
    corrupted: false,
    sockets: [],
    socketedGems: [],
    implicitMods: [],
    explicitMods: stats,
    craftedMods: [],
    enchantMods: [],
    fracturedMods: []
  };

  return {
    ...snap,
    equipped: [...(snap.equipped || []), virtualAnointItem],
    gearStats: {
      ...gs,
      strength: (gs.strength || 0) + p.str,
      dexterity: (gs.dexterity || 0) + p.dex,
      intelligence: (gs.intelligence || 0) + p.int,
      movementSpeed: (gs.movementSpeed || 0) + p.moveSpeedPct,
      blockChance: (gs.blockChance || 0) + p.blockChance,
      spellBlockChance: (gs.spellBlockChance || 0) + p.spellBlockChance,
      incLifePct: (gs.incLifePct || 0) + p.incLifePct,
      incEsPct: (gs.incEsPct || 0) + p.incEsPct,
      incArmourPct: (gs.incArmourPct || 0) + p.incArmourPct,
      incEvasionPct: (gs.incEvasionPct || 0) + p.incEvasionPct,
      maxFireRes: (gs.maxFireRes || 0) + p.maxFireRes,
      maxColdRes: (gs.maxColdRes || 0) + p.maxColdRes,
      maxLightningRes: (gs.maxLightningRes || 0) + p.maxLightningRes,
      maxChaosRes: (gs.maxChaosRes || 0) + p.maxChaosRes
    },
    estimatedVitals: {
      ...vit,
      flatLife: (vit.flatLife || 0) + p.flatLife,
      flatEs: (vit.flatEs || 0) + p.flatEs,
      fireRes: (vit.fireRes || 0) + p.fireRes,
      coldRes: (vit.coldRes || 0) + p.coldRes,
      lightningRes: (vit.lightningRes || 0) + p.lightningRes,
      chaosRes: (vit.chaosRes || 0) + p.chaosRes,
      suppress: (vit.suppress || 0) + p.suppress
    }
  };
}

function extractUtilityTags(p: ParsedNotableStats): string[] {
  const tags: string[] = [];
  if (p.additionalCurse > 0) tags.push('+1 Curse');
  if (p.reservationEffPct > 0) tags.push(`+${p.reservationEffPct}% Mana Res Eff`);
  if (p.spirit > 0) tags.push(`+${p.spirit} Spirit`);
  if (p.moveSpeedPct > 0) tags.push(`+${p.moveSpeedPct}% Move Speed`);
  if (p.hasLeech) tags.push('Leech');
  if (p.hasCharges) tags.push('Charges');
  return tags;
}

export interface RankBestAnointsParams {
  game: 'poe1' | 'poe2';
  recipes: AnointCandidateRecipe[];
  goal: AnointGoalId;
  snapshot?: CharacterGearSnapshot | null;
  calcConfig?: PoeCalcConfig | null;
  baseBreakdown?: PoeCalcBreakdown | null;
  ownedStock?: Record<string, number>;
  allowVendorUpgrades?: boolean;
  upgradeOrder?: string[];
  onlyCraftable?: boolean;
  limit?: number;
}

export function rankBestAnoints(params: RankBestAnointsParams): RankedAnointRecommendation[] {
  const {
    game,
    recipes,
    goal,
    snapshot,
    calcConfig,
    baseBreakdown,
    ownedStock = {},
    allowVendorUpgrades = true,
    upgradeOrder = [],
    onlyCraftable = false,
    limit = 18
  } = params;

  const isLivePoe1 = Boolean(game === 'poe1' && snapshot && calcConfig);
  const effectiveBase =
    isLivePoe1 && snapshot && calcConfig
      ? baseBreakdown || calculateCharacterStats(snapshot, calcConfig)
      : null;

  const allocatedHashes = new Set<number>(snapshot?.passives?.allocatedHashes || []);
  const currentAmuletAnoint = extractAmuletAnointName(snapshot);

  const scored: RankedAnointRecommendation[] = [];

  for (const r of recipes) {
    // Exclude notables already allocated on the character's passive tree
    if (isLivePoe1 && allocatedHashes.has(r.id)) continue;

    const craft = checkRecipeCraftability(
      ownedStock,
      r.recipe,
      allowVendorUpgrades ? upgradeOrder : []
    );
    if (onlyCraftable && !craft.craftableWithUpgrades) continue;

    const p = parseNotableStats(r.stats);
    const utilityTags = extractUtilityTags(p);
    const isCurrentAmuletAnoint = Boolean(
      currentAmuletAnoint && r.name.toLowerCase() === currentAmuletAnoint.toLowerCase()
    );

    if (isLivePoe1 && snapshot && calcConfig && effectiveBase) {
      // Quick pre-filter for speed on obviously irrelevant goals
      const simSnap = applyNotableStatsToSnapshot(snapshot, r.name, r.stats);
      const sim = calculateCharacterStats(simSnap, calcConfig);

      const deltaEhp = Math.round(sim.effectiveHitPool - effectiveBase.effectiveHitPool);
      const deltaMaxPhysHit = Math.round(sim.maxHits.phys - effectiveBase.maxHits.phys);
      const deltaMaxEleHit = Math.round(
        Math.min(sim.maxHits.fire, sim.maxHits.cold, sim.maxHits.lightning) -
          Math.min(
            effectiveBase.maxHits.fire,
            effectiveBase.maxHits.cold,
            effectiveBase.maxHits.lightning
          )
      );
      const deltaSuppress = Math.round(
        sim.suppression.chance - effectiveBase.suppression.chance
      );
      const deltaHitChance = Number(
        (sim.offense.hitChancePct - effectiveBase.offense.hitChancePct).toFixed(2)
      );
      const deltaAccuracy = Math.round(sim.offense.accuracy - effectiveBase.offense.accuracy);
      const deltaCritChance = Number(
        (sim.offense.critChancePct - effectiveBase.offense.critChancePct).toFixed(2)
      );
      const deltaCritMulti = Math.round(
        sim.offense.critMultiPct - effectiveBase.offense.critMultiPct
      );
      const deltaLife = Math.round(sim.life.total - effectiveBase.life.total);
      const deltaEs = Math.round(sim.energyShield.total - effectiveBase.energyShield.total);

      // Resistance gap-filling bonus (only counts missing res up to cap, plus chaos & max res)
      const missingFire = Math.max(0, effectiveBase.resistances.fire.maxRes - effectiveBase.resistances.fire.effective);
      const missingCold = Math.max(0, effectiveBase.resistances.cold.maxRes - effectiveBase.resistances.cold.effective);
      const missingLight = Math.max(0, effectiveBase.resistances.lightning.maxRes - effectiveBase.resistances.lightning.effective);
      const missingChaos = effectiveBase.resistances.chaos.isImmune
        ? 0
        : Math.max(0, effectiveBase.resistances.chaos.maxRes - effectiveBase.resistances.chaos.effective);
      const usefulResGain =
        Math.min(p.fireRes, missingFire) +
        Math.min(p.coldRes, missingCold) +
        Math.min(p.lightningRes, missingLight) +
        Math.min(p.chaosRes, missingChaos) * 1.4;
      const maxResGain = p.maxFireRes + p.maxColdRes + p.maxLightningRes + p.maxChaosRes;
      const deltaResSum = p.fireRes + p.coldRes + p.lightningRes + p.chaosRes;

      let score = 0;
      const chips: string[] = [];

      switch (goal) {
        case 'ehp':
          score = deltaEhp + deltaMaxPhysHit * 1.2 + deltaMaxEleHit * 0.8 + maxResGain * 1800;
          if (deltaEhp > 0) chips.push(`+${deltaEhp.toLocaleString()} EHP`);
          if (deltaLife > 0) chips.push(`+${deltaLife} Life`);
          if (deltaEs > 0) chips.push(`+${deltaEs} ES`);
          if (deltaMaxEleHit > 250) chips.push(`+${deltaMaxEleHit.toLocaleString()} Ele Max Hit`);
          if (maxResGain > 0) chips.push(`+${maxResGain}% Max Res`);
          break;
        case 'resists':
          score =
            usefulResGain * 12 +
            deltaResSum * 2 +
            maxResGain * 60 +
            (p.str + p.dex + p.int) * 0.7;
          if (deltaResSum > 0) chips.push(`+${deltaResSum}% Total Res`);
          if (p.chaosRes > 0) chips.push(`+${p.chaosRes}% Chaos Res`);
          if (maxResGain > 0) chips.push(`+${maxResGain}% Max Res`);
          if (p.str + p.dex + p.int > 0) chips.push(`+${p.str + p.dex + p.int} Attr`);
          break;
        case 'suppression':
          score = deltaSuppress * 120 + p.suppress * 40 + p.blockChance * 45 + p.spellBlockChance * 45 + deltaEhp * 0.02;
          if (deltaSuppress > 0) chips.push(`+${deltaSuppress}% Suppress`);
          else if (p.suppress > 0) chips.push(`+${p.suppress}% Suppress (Overcap)`);
          if (p.blockChance > 0) chips.push(`+${p.blockChance}% Block`);
          if (p.spellBlockChance > 0) chips.push(`+${p.spellBlockChance}% Spell Block`);
          if (deltaEhp > 0) chips.push(`+${deltaEhp.toLocaleString()} EHP`);
          break;
        case 'accuracy':
          score = deltaHitChance * 500 + deltaAccuracy * 0.6 + p.incAccuracyPct * 8 + p.attackSpeedPct * 12;
          if (deltaHitChance > 0) chips.push(`+${deltaHitChance}% Hit Chance`);
          if (deltaAccuracy > 0) chips.push(`+${deltaAccuracy.toLocaleString()} Acc`);
          if (p.attackSpeedPct > 0) chips.push(`+${p.attackSpeedPct}% Atk Spd`);
          break;
        case 'crit':
          score = deltaCritChance * 120 + deltaCritMulti * 18 + p.incCritChancePct * 2.5 + p.critMultiPct * 12;
          if (deltaCritChance > 0) chips.push(`+${deltaCritChance}% Crit`);
          if (deltaCritMulti > 0) chips.push(`+${deltaCritMulti}% Crit Multi`);
          if (p.incCritChancePct > 0 && deltaCritChance <= 0) chips.push(`+${p.incCritChancePct}% Inc Crit`);
          break;
        case 'offense':
          score =
            p.dotMultiPct * 26 +
            p.critMultiPct * 12 +
            (p.attackSpeedPct + p.castSpeedPct + p.skillSpeedPct) * 20 +
            p.incDamagePct * 5 +
            deltaHitChance * 80;
          if (p.dotMultiPct > 0) chips.push(`+${p.dotMultiPct}% DoT Multi`);
          if (p.attackSpeedPct > 0) chips.push(`+${p.attackSpeedPct}% Atk Spd`);
          if (p.castSpeedPct > 0) chips.push(`+${p.castSpeedPct}% Cast Spd`);
          if (p.incDamagePct > 0) chips.push(`+${p.incDamagePct}% Inc Dmg`);
          if (deltaCritMulti > 0) chips.push(`+${deltaCritMulti}% Crit Multi`);
          break;
        case 'utility':
          score =
            p.additionalCurse * 1000 +
            p.reservationEffPct * 45 +
            p.moveSpeedPct * 22 +
            (p.hasLeech ? 160 : 0) +
            (p.hasCharges ? 140 : 0);
          chips.push(...utilityTags);
          break;
      }

      if (score <= 0) continue;

      scored.push({
        recipe: r,
        score,
        craft,
        deltaChips: chips.slice(0, 4),
        utilityTags,
        isCurrentAmuletAnoint,
        isLiveSimulated: true,
        deltas: {
          ehp: deltaEhp,
          maxPhysHit: deltaMaxPhysHit,
          maxEleHit: deltaMaxEleHit,
          suppress: deltaSuppress,
          hitChance: deltaHitChance,
          accuracy: deltaAccuracy,
          critChance: deltaCritChance,
          critMulti: deltaCritMulti,
          life: deltaLife,
          es: deltaEs,
          resSum: deltaResSum
        }
      });
    } else {
      // PoE 2 Physics & Goal-Driven Evaluator (also used for PoE 1 when no character is loaded)
      const maxResGain = p.maxFireRes + p.maxColdRes + p.maxLightningRes + p.maxChaosRes;
      const totalRes = p.fireRes + p.coldRes + p.lightningRes + p.chaosRes;
      let score = 0;
      const chips: string[] = [];

      switch (goal) {
        case 'ehp':
          score =
            p.incEsPct * 14 +
            p.flatEs * 3.5 +
            p.incLifePct * 24 +
            p.flatLife * 3 +
            p.incArmourPct * 8 +
            p.incEvasionPct * 8 +
            maxResGain * 140 +
            p.blockChance * 35 +
            p.suppress * 35;
          if (p.incEsPct > 0) chips.push(`+${p.incEsPct}% ES`);
          if (p.incLifePct > 0) chips.push(`+${p.incLifePct}% Life`);
          if (p.incArmourPct > 0) chips.push(`+${p.incArmourPct}% Armour`);
          if (p.incEvasionPct > 0) chips.push(`+${p.incEvasionPct}% Evasion`);
          if (maxResGain > 0) chips.push(`+${maxResGain}% Max Res`);
          break;
        case 'resists':
          score = totalRes * 10 + p.chaosRes * 8 + maxResGain * 90 + (p.str + p.dex + p.int) * 2.5;
          if (totalRes > 0) chips.push(`+${totalRes}% Total Res`);
          if (p.chaosRes > 0) chips.push(`+${p.chaosRes}% Chaos Res`);
          if (maxResGain > 0) chips.push(`+${maxResGain}% Max Res`);
          if (p.str + p.dex + p.int > 0) chips.push(`+${p.str + p.dex + p.int} Attr`);
          break;
        case 'suppression':
          // PoE 2 has no Spell Suppression: maps to ES, Stun/Ailment Threshold & Block
          score =
            game === 'poe2'
              ? p.stunOrAilmentPct * 12 + p.incEsPct * 14 + p.blockChance * 45 + maxResGain * 90
              : p.suppress * 60 + p.blockChance * 35 + p.spellBlockChance * 35;
          if (p.suppress > 0) chips.push(`+${p.suppress}% Suppress`);
          if (p.stunOrAilmentPct > 0) chips.push(`+${p.stunOrAilmentPct}% Stun/Ailment Thresh`);
          if (p.incEsPct > 0) chips.push(`+${p.incEsPct}% ES`);
          if (p.blockChance > 0) chips.push(`+${p.blockChance}% Block`);
          break;
        case 'accuracy':
          score =
            p.incAccuracyPct * 14 +
            p.flatAccuracy * 0.4 +
            p.skillSpeedPct * 35 +
            p.attackSpeedPct * 22;
          if (p.incAccuracyPct > 0) chips.push(`+${p.incAccuracyPct}% Acc`);
          if (p.flatAccuracy > 0) chips.push(`+${p.flatAccuracy} Acc`);
          if (p.skillSpeedPct > 0) chips.push(`+${p.skillSpeedPct}% Skill Spd`);
          if (p.attackSpeedPct > 0) chips.push(`+${p.attackSpeedPct}% Atk Spd`);
          break;
        case 'crit':
          score = p.incCritChancePct * 8 + p.critMultiPct * 18;
          if (p.incCritChancePct > 0) chips.push(`+${p.incCritChancePct}% Crit Chance`);
          if (p.critMultiPct > 0)
            chips.push(game === 'poe2' ? `+${p.critMultiPct}% Crit Bonus` : `+${p.critMultiPct}% Crit Multi`);
          break;
        case 'offense':
          score =
            p.dotMultiPct * 24 +
            p.critMultiPct * 12 +
            p.skillSpeedPct * 30 +
            (p.attackSpeedPct + p.castSpeedPct) * 20 +
            p.incDamagePct * 6;
          if (p.skillSpeedPct > 0) chips.push(`+${p.skillSpeedPct}% Skill Spd`);
          if (p.attackSpeedPct > 0) chips.push(`+${p.attackSpeedPct}% Atk Spd`);
          if (p.castSpeedPct > 0) chips.push(`+${p.castSpeedPct}% Cast Spd`);
          if (p.dotMultiPct > 0) chips.push(`+${p.dotMultiPct}% DoT Multi`);
          if (p.incDamagePct > 0) chips.push(`+${p.incDamagePct}% Inc Dmg`);
          break;
        case 'utility':
          score =
            p.additionalCurse * 1000 +
            p.spirit * 28 +
            p.reservationEffPct * 45 +
            p.moveSpeedPct * 35 +
            (p.hasLeech ? 160 : 0) +
            (p.hasCharges ? 140 : 0);
          chips.push(...utilityTags);
          break;
      }

      if (score <= 0) continue;

      scored.push({
        recipe: r,
        score,
        craft,
        deltaChips: chips.slice(0, 4),
        utilityTags,
        isCurrentAmuletAnoint,
        isLiveSimulated: false
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.recipe.name.localeCompare(b.recipe.name));
  return scored.slice(0, limit);
}
