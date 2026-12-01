// Pure, unit-testable Item Comparison & Anoint Recipe Matching Engine (PoE 1 & PoE 2)

export interface ExtractedItemStats {
  name: string;
  baseType: string;
  slotHint: string;
  itemLevel: number;
  life: number;
  energyShield: number;
  armour: number;
  evasion: number;
  fireRes: number;
  coldRes: number;
  lightningRes: number;
  chaosRes: number;
  totalEleRes: number;
  suppression: number;
  strength: number;
  dexterity: number;
  intelligence: number;
  accuracy: number;
  critChancePct: number;
  critMultiPct: number;
  movementSpeedPct: number;
  spirit: number;
  weaponDps: number;
}

export interface ItemStatDelta {
  key: keyof ExtractedItemStats;
  label: string;
  currentVal: number;
  candidateVal: number;
  delta: number;
  suffix?: string;
}

export interface ItemComparisonResult {
  current: ExtractedItemStats;
  candidate: ExtractedItemStats;
  deltas: ItemStatDelta[];
  scoreDelta: number;
  verdict: 'upgrade' | 'sidegrade' | 'downgrade';
}

function detectSlotFromText(text: string): string {
  const low = text.toLowerCase();
  if (/item class:\s*(helmets?)/i.test(low) || /\b(burgonet|circlet|helmet|hood|crown|mask|tricorne|cap|greathelm)\b/i.test(low)) return 'Helm';
  if (/item class:\s*(body armours?)/i.test(low) || /\b(plate|garb|regalia|vestment|brigandine|coat|robe|jacket|armour|chainmail)\b/i.test(low)) return 'BodyArmour';
  if (/item class:\s*(gloves?)/i.test(low) || /\b(gloves|gauntlets|mitts|wraps|bracers)\b/i.test(low)) return 'Gloves';
  if (/item class:\s*(boots?)/i.test(low) || /\b(boots|greaves|slippers|shoes|sabatons)\b/i.test(low)) return 'Boots';
  if (/item class:\s*(belts?)/i.test(low) || /\b(belt|sash|vise|girdle)\b/i.test(low)) return 'Belt';
  if (/item class:\s*(amulets?)/i.test(low) || /\b(amulet|talisman)\b/i.test(low)) return 'Amulet';
  if (/item class:\s*(rings?)/i.test(low) || /\b(ring)\b/i.test(low)) return 'Ring';
  if (/item class:\s*(shields?|bucklers?|focus)/i.test(low) || /\b(shield|buckler|focus)\b/i.test(low)) return 'Offhand';
  if (/item class:\s*(bows?|wands?|sceptres?|staves?|claws?|daggers?|swords?|axes?|maces?|quarterstaves?|crossbows?|spears?)/i.test(low)) return 'Weapon';
  return 'Unknown';
}

export function extractItemStatsFromLines(
  name: string,
  baseType: string,
  lines: string[],
  explicitSlot?: string
): ExtractedItemStats {
  const stats: ExtractedItemStats = {
    name: name || baseType || 'Unnamed Item',
    baseType: baseType || name || '',
    slotHint: explicitSlot || detectSlotFromText(`${name} ${baseType} ${lines.slice(0, 6).join(' ')}`),
    itemLevel: 0,
    life: 0,
    energyShield: 0,
    armour: 0,
    evasion: 0,
    fireRes: 0,
    coldRes: 0,
    lightningRes: 0,
    chaosRes: 0,
    totalEleRes: 0,
    suppression: 0,
    strength: 0,
    dexterity: 0,
    intelligence: 0,
    accuracy: 0,
    critChancePct: 0,
    critMultiPct: 0,
    movementSpeedPct: 0,
    spirit: 0,
    weaponDps: 0
  };

  let physAvg = 0;
  let eleAvg = 0;
  let aps = 0;

  const parseRangeAvg = (raw: string): number => {
    let total = 0;
    const rx = /(\d+)\s*-\s*(\d+)/g;
    let m;
    while ((m = rx.exec(raw)) !== null) {
      total += (Number(m[1]) + Number(m[2])) / 2;
    }
    return total;
  };

  for (const rawLine of lines) {
    const line = String(rawLine || '').replace(/\s*\(augmented\)/gi, '').trim();
    if (!line) continue;

    const ilvlM = line.match(/^Item Level:\s*(\d+)/i);
    if (ilvlM) stats.itemLevel = Number(ilvlM[1]);

    const arProp = line.match(/^Armour:\s*(\d+)/i);
    if (arProp) stats.armour = Math.max(stats.armour, Number(arProp[1]));
    const evProp = line.match(/^Evasion Rating:\s*(\d+)/i);
    if (evProp) stats.evasion = Math.max(stats.evasion, Number(evProp[1]));
    const esProp = line.match(/^Energy Shield:\s*(\d+)/i);
    if (esProp) stats.energyShield = Math.max(stats.energyShield, Number(esProp[1]));
    const apsProp = line.match(/^Attacks per Second:\s*([\d.]+)/i);
    if (apsProp) aps = parseFloat(apsProp[1]) || 0;
    const physProp = line.match(/^Physical Damage:\s*(.+)/i);
    if (physProp) physAvg += parseRangeAvg(physProp[1]);
    const eleProp = line.match(/^Elemental Damage:\s*(.+)/i);
    if (eleProp) eleAvg += parseRangeAvg(eleProp[1]);

    const lifeM = line.match(/\+(\d+) to maximum Life\b/i);
    if (lifeM) stats.life += Number(lifeM[1]);

    const flatEsM = line.match(/\+(\d+) to maximum Energy Shield\b/i);
    if (flatEsM && stats.energyShield === 0) stats.energyShield += Number(flatEsM[1]);

    const spiritM = line.match(/\+(\d+) to Spirit\b/i);
    if (spiritM) stats.spirit += Number(spiritM[1]);

    const allResM = line.match(/\+(\d+)% to all Elemental Resistances\b/i);
    if (allResM) {
      const v = Number(allResM[1]);
      stats.fireRes += v;
      stats.coldRes += v;
      stats.lightningRes += v;
    }
    const fRes = line.match(/\+(\d+)% to Fire Resistance\b/i);
    if (fRes) stats.fireRes += Number(fRes[1]);
    const cRes = line.match(/\+(\d+)% to Cold Resistance\b/i);
    if (cRes) stats.coldRes += Number(cRes[1]);
    const lRes = line.match(/\+(\d+)% to Lightning Resistance\b/i);
    if (lRes) stats.lightningRes += Number(lRes[1]);
    const chRes = line.match(/\+(\d+)% to Chaos Resistance\b/i);
    if (chRes) stats.chaosRes += Number(chRes[1]);

    const twoRes = line.match(/\+(\d+)% to (Fire|Cold|Lightning|Chaos) and (Fire|Cold|Lightning|Chaos) Resistances/i);
    if (twoRes) {
      const v = Number(twoRes[1]);
      const r1 = twoRes[2].toLowerCase();
      const r2 = twoRes[3].toLowerCase();
      if (r1 === 'fire' || r2 === 'fire') stats.fireRes += v;
      if (r1 === 'cold' || r2 === 'cold') stats.coldRes += v;
      if (r1 === 'lightning' || r2 === 'lightning') stats.lightningRes += v;
      if (r1 === 'chaos' || r2 === 'chaos') stats.chaosRes += v;
    }

    const supM = line.match(/\+(\d+)% chance to Suppress Spell Damage/i);
    if (supM) stats.suppression += Number(supM[1]);

    const allAttr = line.match(/\+(\d+) to all Attributes/i);
    if (allAttr) {
      const v = Number(allAttr[1]);
      stats.strength += v;
      stats.dexterity += v;
      stats.intelligence += v;
    }
    const strM = line.match(/\+(\d+) to Strength(?! and)/i);
    if (strM) stats.strength += Number(strM[1]);
    const dexM = line.match(/\+(\d+) to Dexterity(?! and)/i);
    if (dexM) stats.dexterity += Number(dexM[1]);
    const intM = line.match(/\+(\d+) to Intelligence(?! and)/i);
    if (intM) stats.intelligence += Number(intM[1]);
    const twoAttr = line.match(/\+(\d+) to (Strength|Dexterity|Intelligence) and (Strength|Dexterity|Intelligence)/i);
    if (twoAttr) {
      const v = Number(twoAttr[1]);
      const a1 = twoAttr[2].toLowerCase();
      const a2 = twoAttr[3].toLowerCase();
      if (a1 === 'strength' || a2 === 'strength') stats.strength += v;
      if (a1 === 'dexterity' || a2 === 'dexterity') stats.dexterity += v;
      if (a1 === 'intelligence' || a2 === 'intelligence') stats.intelligence += v;
    }

    const accM = line.match(/\+(\d+) to Accuracy Rating\b/i);
    if (accM) stats.accuracy += Number(accM[1]);

    const critM = line.match(/(\d+)% increased (?:Global |Spell |Attack )?Critical (?:Strike |Hit )?Chance\b/i);
    if (critM) stats.critChancePct += Number(critM[1]);

    const multiM = line.match(/\+(\d+)% to (?:Global |Spell |Attack )?Critical (?:Strike Multiplier|Damage Bonus)\b/i);
    if (multiM) stats.critMultiPct += Number(multiM[1]);

    const msM = line.match(/(\d+)% increased Movement Speed\b/i);
    if (msM) stats.movementSpeedPct += Number(msM[1]);
  }

  stats.totalEleRes = stats.fireRes + stats.coldRes + stats.lightningRes;
  if (aps > 0 && (physAvg > 0 || eleAvg > 0)) {
    stats.weaponDps = Math.round((physAvg + eleAvg) * aps);
  }
  return stats;
}

export function extractItemStatsFromClipboard(rawText: string): ExtractedItemStats {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const nonMeta = lines.filter(
    (l) => !l.startsWith('---') && !/^Item Class:/i.test(l) && !/^Rarity:/i.test(l)
  );
  const name = nonMeta[0] || 'Pasted Item';
  const baseType = nonMeta[1] && !nonMeta[1].includes(':') ? nonMeta[1] : name;
  return extractItemStatsFromLines(name, baseType, lines);
}

export function compareItemStats(
  current: ExtractedItemStats,
  candidate: ExtractedItemStats
): ItemComparisonResult {
  const tracked: Array<{ key: keyof ExtractedItemStats; label: string; suffix?: string; weight: number }> = [
    { key: 'weaponDps', label: 'Weapon DPS', weight: 0.4 },
    { key: 'life', label: 'Maximum Life', weight: 1.4 },
    { key: 'energyShield', label: 'Energy Shield', weight: 0.5 },
    { key: 'spirit', label: 'Spirit (PoE 2)', weight: 2.2 },
    { key: 'armour', label: 'Armour', weight: 0.08 },
    { key: 'evasion', label: 'Evasion Rating', weight: 0.08 },
    { key: 'totalEleRes', label: 'Total Elemental Res', suffix: '%', weight: 1.0 },
    { key: 'chaosRes', label: 'Chaos Resistance', suffix: '%', weight: 1.8 },
    { key: 'suppression', label: 'Spell Suppression', suffix: '%', weight: 2.5 },
    { key: 'movementSpeedPct', label: 'Movement Speed', suffix: '%', weight: 2.5 },
    { key: 'accuracy', label: 'Accuracy Rating', weight: 0.15 },
    { key: 'critChancePct', label: 'Increased Crit Chance', suffix: '%', weight: 0.8 },
    { key: 'critMultiPct', label: 'Crit Multiplier / Bonus', suffix: '%', weight: 1.6 },
    { key: 'strength', label: 'Strength', weight: 0.5 },
    { key: 'dexterity', label: 'Dexterity', weight: 0.5 },
    { key: 'intelligence', label: 'Intelligence', weight: 0.5 }
  ];

  const deltas: ItemStatDelta[] = [];
  let scoreDelta = 0;

  for (const t of tracked) {
    const cVal = Number(current[t.key] || 0);
    const nVal = Number(candidate[t.key] || 0);
    if (cVal === 0 && nVal === 0) continue;
    const delta = nVal - cVal;
    deltas.push({
      key: t.key,
      label: t.label,
      currentVal: cVal,
      candidateVal: nVal,
      delta,
      suffix: t.suffix
    });
    scoreDelta += delta * t.weight;
  }

  const roundedScore = Math.round(scoreDelta);
  const verdict: ItemComparisonResult['verdict'] =
    roundedScore >= 12 ? 'upgrade' : roundedScore <= -12 ? 'downgrade' : 'sidegrade';

  return { current, candidate, deltas, scoreDelta: roundedScore, verdict };
}

export function buildAnointRecipeKey(ingredients: string[]): string {
  return [...ingredients]
    .map((s) => String(s || '').trim().toLowerCase())
    .filter(Boolean)
    .sort()
    .join('|');
}

export interface UpgradeCraftCheck {
  craftableDirect: boolean;
  craftableWithUpgrades: boolean;
  usedUpgrades: boolean;
}

/**
 * Checks whether a 3-ingredient Oil or Distilled Emotion recipe can be crafted
 * directly from owned stock OR by using the 3-to-1 vendor/reforging upgrade recipe.
 */
export function checkRecipeCraftability(
  ownedCounts: Record<string, number>,
  recipe: string[],
  orderedTiers: string[]
): UpgradeCraftCheck {
  const needed: Record<string, number> = {};
  for (const r of recipe) {
    const k = String(r || '').trim().toLowerCase();
    if (!k) continue;
    needed[k] = (needed[k] || 0) + 1;
  }

  const normalizedOwned: Record<string, number> = {};
  for (const [k, v] of Object.entries(ownedCounts)) {
    normalizedOwned[k.trim().toLowerCase()] = Math.max(0, Math.floor(Number(v) || 0));
  }

  // 1. Direct check (no vendor upgrades)
  const craftableDirect = Object.entries(needed).every(
    ([k, req]) => (normalizedOwned[k] || 0) >= req
  );
  if (craftableDirect) {
    return { craftableDirect: true, craftableWithUpgrades: true, usedUpgrades: false };
  }

  // 2. 3-to-1 bottom-up tier cascade
  const tierKeys = orderedTiers.map((t) => t.trim().toLowerCase());
  const tierSet = new Set(tierKeys);

  // Any non-upgradable special oil (e.g. Prismatic/Tainted/Reflective) must be owned directly
  for (const [k, req] of Object.entries(needed)) {
    if (!tierSet.has(k) && (normalizedOwned[k] || 0) < req) {
      return { craftableDirect: false, craftableWithUpgrades: false, usedUpgrades: false };
    }
  }

  let carryUp = 0;
  for (const tierKey of tierKeys) {
    const available = (normalizedOwned[tierKey] || 0) + carryUp;
    const req = needed[tierKey] || 0;
    if (available < req) {
      return { craftableDirect: false, craftableWithUpgrades: false, usedUpgrades: false };
    }
    const leftover = available - req;
    carryUp = Math.floor(leftover / 3);
  }

  return { craftableDirect: false, craftableWithUpgrades: true, usedUpgrades: true };
}
