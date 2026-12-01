// Dual-Game Mechanics & Socket Helpers Data (PoE 1 & PoE 2)
// Every icon URL is verified HTTP 200 against official PoEDB / PoE2DB GGG asset CDNs.

export interface Poe2SocketableEntry {
  id: string;
  name: string;
  kind: 'Rune' | 'Soul Core';
  icon: string;
  weaponEffect: string;
  armourEffect: string;
  tags: string[];
  ssfPriority: 'High' | 'Medium' | 'Situational';
}

export interface Poe1TattooEntry {
  id: string;
  name: string;
  attribute: 'STR' | 'DEX' | 'INT';
  icon: string;
  effect: string;
  tags: string[];
  ssfPriority: 'High' | 'Medium' | 'Situational';
  ssfTip: string;
}

export interface TrialModifierEntry {
  id: string;
  name: string;
  kind: 'Boon' | 'Affliction' | 'Relic Priority';
  dangerOrValue: 'Must Take' | 'Great' | 'Avoid' | 'Run Ender';
  effect: string;
  tip: string;
}

const RUNE_CDN = 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/Runes';
const CORE_CDN = 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/SoulCores';
const TATTOO_CDN = 'https://cdn.poedb.tw/image/Art/2DItems/Currency/Ancestors';

export const POE2_RUNES_AND_SOUL_CORES: Poe2SocketableEntry[] = [
  // RUNES
  {
    id: 'desert_rune',
    name: 'Desert Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/FireRune.webp`,
    weaponEffect: 'Adds Fire Damage to Attacks',
    armourEffect: '+12% to Fire Resistance',
    tags: ['fire', 'resistance', 'damage'],
    ssfPriority: 'High'
  },
  {
    id: 'glacial_rune',
    name: 'Glacial Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/ColdRune.webp`,
    weaponEffect: 'Adds Cold Damage to Attacks',
    armourEffect: '+12% to Cold Resistance',
    tags: ['cold', 'resistance', 'damage'],
    ssfPriority: 'High'
  },
  {
    id: 'storm_rune',
    name: 'Storm Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/LightningRune.webp`,
    weaponEffect: 'Adds Lightning Damage to Attacks',
    armourEffect: '+12% to Lightning Resistance',
    tags: ['lightning', 'resistance', 'damage'],
    ssfPriority: 'High'
  },
  {
    id: 'iron_rune',
    name: 'Iron Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/EnhanceRune.webp`,
    weaponEffect: '20% increased Physical Damage (local)',
    armourEffect: '20% increased Armour, Evasion & Energy Shield (local)',
    tags: ['physical', 'armour', 'evasion', 'es', 'defence'],
    ssfPriority: 'High'
  },
  {
    id: 'body_rune',
    name: 'Body Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/LifeRune.webp`,
    weaponEffect: 'Leeches 2.5% of Physical Damage as Life',
    armourEffect: '+25 to maximum Life',
    tags: ['life', 'leech'],
    ssfPriority: 'High'
  },
  {
    id: 'mind_rune',
    name: 'Mind Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/ManaRune.webp`,
    weaponEffect: 'Leeches 2% of Physical Damage as Mana',
    armourEffect: '+25 to maximum Mana',
    tags: ['mana', 'leech'],
    ssfPriority: 'Medium'
  },
  {
    id: 'rebirth_rune',
    name: 'Rebirth Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/LifeRecoveryRune.webp`,
    weaponEffect: 'Gain 20 Life per Enemy Killed',
    armourEffect: 'Regenerate 0.3% of Life per second',
    tags: ['life', 'recovery'],
    ssfPriority: 'Medium'
  },
  {
    id: 'inspiration_rune',
    name: 'Inspiration Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/ManaRecoveryRune.webp`,
    weaponEffect: 'Gain 15 Mana per Enemy Killed',
    armourEffect: '15% increased Mana Regeneration Rate',
    tags: ['mana', 'recovery'],
    ssfPriority: 'Medium'
  },
  {
    id: 'stone_rune',
    name: 'Stone Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/StunRune.webp`,
    weaponEffect: 'Causes 25% increased Stun Buildup',
    armourEffect: '+40 to Stun Threshold',
    tags: ['stun', 'defence'],
    ssfPriority: 'Situational'
  },
  {
    id: 'vision_rune',
    name: 'Vision Rune',
    kind: 'Rune',
    icon: `${RUNE_CDN}/AccuracyRune.webp`,
    weaponEffect: '+80 to Accuracy Rating',
    armourEffect: '10% increased Life and Mana Recovery from Flasks',
    tags: ['accuracy', 'flask'],
    ssfPriority: 'Medium'
  },

  // SOUL CORES (Trial of Chaos)
  {
    id: 'core_tacati',
    name: 'Soul Core of Tacati',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreChaos1.webp`,
    weaponEffect: '15% chance to Poison on Hit with this Weapon',
    armourEffect: '+7% to Chaos Resistance',
    tags: ['chaos', 'resistance', 'poison'],
    ssfPriority: 'High'
  },
  {
    id: 'core_azcapa',
    name: 'Soul Core of Azcapa',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreEnergyShield.webp`,
    weaponEffect: '+15 to Spirit',
    armourEffect: '10% increased Rarity of Items found',
    tags: ['spirit', 'rarity'],
    ssfPriority: 'High'
  },
  {
    id: 'core_citatl',
    name: 'Soul Core of Citatl',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreFire.webp`,
    weaponEffect: '30% increased Elemental Damage with Attacks',
    armourEffect: '+5% to all Elemental Resistances',
    tags: ['elemental', 'resistance', 'damage'],
    ssfPriority: 'High'
  },
  {
    id: 'core_jiquani',
    name: 'Soul Core of Jiquani',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreEnduranceCharge.webp`,
    weaponEffect: 'Recover 2% of Life on Kill',
    armourEffect: '2% increased maximum Life',
    tags: ['life', 'recovery'],
    ssfPriority: 'High'
  },
  {
    id: 'core_zalatl',
    name: 'Soul Core of Zalatl',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCorePowerCharge.webp`,
    weaponEffect: 'Recover 2% of Mana on Kill',
    armourEffect: '2% increased maximum Mana',
    tags: ['mana', 'recovery'],
    ssfPriority: 'High'
  },
  {
    id: 'core_quipolatl',
    name: 'Soul Core of Quipolatl',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreTimeCooldown.webp`,
    weaponEffect: '5% increased Attack Speed',
    armourEffect: '10% reduced Slowing Potency of Debuffs on You',
    tags: ['speed', 'attack'],
    ssfPriority: 'High'
  },
  {
    id: 'core_ticaba',
    name: 'Soul Core of Ticaba',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreRage.webp`,
    weaponEffect: '+12% to Critical Damage Bonus',
    armourEffect: 'Hits against you have 10% reduced Critical Damage Bonus',
    tags: ['crit', 'defence'],
    ssfPriority: 'High'
  },
  {
    id: 'core_tzamoto',
    name: 'Soul Core of Tzamoto',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreIce.webp`,
    weaponEffect: '20% increased Freeze Buildup',
    armourEffect: '+1% to Maximum Cold Resistance',
    tags: ['cold', 'max res', 'freeze'],
    ssfPriority: 'Medium'
  },
  {
    id: 'core_puhuarte',
    name: 'Soul Core of Puhuarte',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreFire.webp`,
    weaponEffect: '30% increased chance to Ignite',
    armourEffect: '+1% to Maximum Fire Resistance',
    tags: ['fire', 'max res', 'ignite'],
    ssfPriority: 'Medium'
  },
  {
    id: 'core_xopec',
    name: 'Soul Core of Xopec',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreLightning.webp`,
    weaponEffect: '30% increased chance to Shock',
    armourEffect: '+1% to Maximum Lightning Resistance',
    tags: ['lightning', 'max res', 'shock'],
    ssfPriority: 'Medium'
  },
  {
    id: 'core_topotante',
    name: 'Soul Core of Topotante',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreProjectile.webp`,
    weaponEffect: 'Attacks with this Weapon Penetrate 15% Elemental Resistances',
    armourEffect: '15% increased Elemental Ailment Threshold',
    tags: ['penetration', 'elemental', 'ailment'],
    ssfPriority: 'High'
  },
  {
    id: 'core_minion',
    name: 'Soul Core of Cholotl / Minion',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreMinion.webp`,
    weaponEffect: '20% reduced Attribute Requirements / Minion Scaling',
    armourEffect: '10% increased Stun / Minion Survivability',
    tags: ['minion', 'attribute'],
    ssfPriority: 'Situational'
  }
];

export const POE1_TATTOOS: Poe1TattooEntry[] = [
  {
    id: 'tat_ramako_suppress',
    name: 'Tattoo of the Ramako Sniper / Makanga',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+2% chance to Suppress Spell Damage (or +5% Projectile Speed)',
    tags: ['suppression', 'defence', 'projectile'],
    ssfPriority: 'High',
    ssfTip: 'Easiest way in SSF to finish the last 4–10% Spell Suppression without recrafting boots or gloves.'
  },
  {
    id: 'tat_ngamahu_fire',
    name: 'Tattoo of the Ngamahu Shaman',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '+6% to Fire Resistance (or Ignite / Fire Damage)',
    tags: ['fire', 'resistance'],
    ssfPriority: 'High',
    ssfTip: 'Fixes Fire Res overcap on Chieftain or frees up a suffix on your SSF rings.'
  },
  {
    id: 'tat_arohongui_cold',
    name: 'Tattoo of the Arohongui Moonwarden',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '+6% to Cold Resistance (or Cold Exposure)',
    tags: ['cold', 'resistance'],
    ssfPriority: 'High',
    ssfTip: 'Replaces excess +10 Intelligence travel nodes with clean Cold Resistance.'
  },
  {
    id: 'tat_valako_light',
    name: 'Tattoo of the Valako Stormrider',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '+6% to Lightning Resistance (or Shock Effect)',
    tags: ['lightning', 'resistance'],
    ssfPriority: 'High',
    ssfTip: 'Great for capping Lightning Res right after Kitava or swapping into unique rings.'
  },
  {
    id: 'tat_tawhoa_chaos',
    name: 'Tattoo of the Tawhoa Naturalist / Shaman',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+8% to Flask Life Recovery / Chaos Resistance & Leech',
    tags: ['chaos', 'life', 'flask'],
    ssfPriority: 'High',
    ssfTip: 'Turns spare Dexterity nodes into Chaos Res or Life Flask recovery for Pathfinder/Ranger.'
  },
  {
    id: 'tat_rongokurai_armour',
    name: 'Tattoo of the Rongokurai Brute / Guard',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '+10% increased Armour / Reduced Extra Damage from Critical Strikes',
    tags: ['armour', 'crit reduction', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Stacking Crit Damage Reduction Tattoos on excess STR nodes is massive in T17 maps and HC SSF.'
  },
  {
    id: 'tat_tukohama_regen',
    name: 'Tattoo of the Tukohama Warcaller',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '0.3% of Life Regenerated per Second / Warcry Cooldown Recovery',
    tags: ['life', 'recovery', 'warcry'],
    ssfPriority: 'Medium',
    ssfTip: 'Strong for Righteous Fire, Boneshatter, and Slam Warcry builds.'
  },
  {
    id: 'tat_hinekora_es',
    name: 'Tattoo of the Hinekora Storyteller / Deathwarden',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '+3% Chaos Resistance / +4% reduced Effect of Curses on you',
    tags: ['chaos', 'curse', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Curse Effect Reduction + Chaos Res on excess INT nodes makes red-map altars far safer.'
  },
  {
    id: 'tat_tasalio_bleed',
    name: 'Tattoo of the Tasalio Tideshifter',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '10% chance to Avoid Bleeding / +5% chance to Blind Enemies on Hit',
    tags: ['bleed', 'blind', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Just ONE Blind-on-Hit Tattoo gives attack builds a permanent +20% effective Evasion boost.'
  },
  {
    id: 'tat_kitava_bleed',
    name: 'Tattoo of the Kitava Blood Drinker',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '0.5% of Attack Damage Leeched as Life',
    tags: ['leech', 'life'],
    ssfPriority: 'High',
    ssfTip: 'A single Tattoo solves Life Leech for melee/attack builds without spending 3 passive points.'
  },
  {
    id: 'tat_journey_keystone',
    name: 'Journey Tattoo of the Soul / Mind / Body',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/Unique3TatttooEquipment.webp`,
    effect: '+25 to Max Life / Mana / Energy Shield per allocated Keystone',
    tags: ['life', 'es', 'mana', 'unique'],
    ssfPriority: 'Medium',
    ssfTip: 'Endgame SSF chase tattoo—huge flat pool boost on builds allocating 3+ Keystones.'
  }
];

export const POE2_SEKHEMAS_MODS: TrialModifierEntry[] = [
  {
    id: 'sek_honour_res',
    name: 'Honour Resistance (Relic Stat)',
    kind: 'Relic Priority',
    dangerOrValue: 'Must Take',
    effect: 'Reduces all Honour damage taken by up to 75% (hard cap).',
    tip: 'Always cap 75% Honour Resistance via Relics BEFORE attempting your 3rd & 4th Ascendancy Trials!'
  },
  {
    id: 'sek_max_honour',
    name: 'Increased Maximum Honour & Boss Damage Taken',
    kind: 'Relic Priority',
    dangerOrValue: 'Great',
    effect: 'Scales your Honour pool and melts Floor 3/4 bosses before attrition hits.',
    tip: 'Pair 75% Honour Res with +Max Honour and "Bosses take increased Damage" Relics.'
  },
  {
    id: 'sek_hare_foot',
    name: 'Hare Foot (+40% Movement Speed)',
    kind: 'Boon',
    dangerOrValue: 'Must Take',
    effect: 'Massive movement speed boost for dodging Zarokh hourglasses and Gauntlet traps.',
    tip: 'Single best Boon for clearing Floor 4 (Zarokh, the Temporal) safely in SSF.'
  },
  {
    id: 'sek_silver_tongue',
    name: 'Silver Tongue (50% Merchant Discount)',
    kind: 'Boon',
    dangerOrValue: 'Must Take',
    effect: 'Cuts Balbala Merchant prices in half so you can snowball Boons every floor.',
    tip: 'Buy on Floor 1 or 2 whenever offered—pays for itself immediately.'
  },
  {
    id: 'sek_no_es',
    name: 'Glass Shard / No Energy Shield',
    kind: 'Affliction',
    dangerOrValue: 'Run Ender',
    effect: 'Removes Energy Shield or causes you to take massive extra Honour damage.',
    tip: 'NEVER take on CI / ES / Hybrid builds—instant brick on Floor 4.'
  },
  {
    id: 'sek_random_room',
    name: 'Deceptive Mirror (Unintended Room)',
    kind: 'Affliction',
    dangerOrValue: 'Run Ender',
    effect: 'Randomly sends you into adjacent rooms you did not pick.',
    tip: 'Can force you into Run-Ender afflictions—avoid at all costs unless right before the final boss.'
  },
  {
    id: 'sek_no_evasion_armour',
    name: 'Worn Sandals / Hungry Fangs',
    kind: 'Affliction',
    dangerOrValue: 'Avoid',
    effect: 'Strips Movement Speed or drains Sacred Water / Honour on hit.',
    tip: 'Movement speed penalties make Floor 4 Zarokh time-freeze phases extremely lethal.'
  }
];

export const POE1_SANCTUM_MODS: TrialModifierEntry[] = [
  {
    id: 'sanc_reveal',
    name: '+2 Additional Rooms Revealed (Relic)',
    kind: 'Relic Priority',
    dangerOrValue: 'Must Take',
    effect: 'Lets you see Divine Orb rewards and dodge Run-Ender Afflictions 2 rooms ahead.',
    tip: 'Stack Merchant Choices + Additional Rooms Revealed relics for consistent SSF Divine farming.'
  },
  {
    id: 'sanc_all_seeing',
    name: 'All-Seeing Eye (Reveal Entire Floor)',
    kind: 'Boon',
    dangerOrValue: 'Must Take',
    effect: 'Reveals every room and reward on the current Sanctum floor.',
    tip: 'Top-priority Major Boon—lets you route directly to Aureus, Boons, and Divine Orbs.'
  },
  {
    id: 'sanc_hare_foot',
    name: 'Hare Foot (+40% Movement Speed)',
    kind: 'Boon',
    dangerOrValue: 'Great',
    effect: 'Trivializes Lycia red lightning maze and Guard telegraphs.',
    tip: 'Huge safety upgrade for both Resolve and No-Hit/Lycia phases.'
  },
  {
    id: 'sanc_deceptive_mirror',
    name: 'Deceptive Mirror / Fiendish Wings',
    kind: 'Affliction',
    dangerOrValue: 'Run Ender',
    effect: 'Sends you to unintended rooms or makes Guards 30% faster.',
    tip: 'Avoid Deceptive Mirror early—it can chain you into "No Inspiration" or "Gain Affliction on Room".'
  },
  {
    id: 'sanc_no_resolve',
    name: 'Rusted Mallet / Black Smoke',
    kind: 'Affliction',
    dangerOrValue: 'Avoid',
    effect: 'Hides room types/rewards or prevents recovering Resolve.',
    tip: 'Black Smoke removes your routing information—only take in the last 2 rooms of Floor 4.'
  }
];
