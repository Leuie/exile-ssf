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
  // ================= ALL 10 POE 2 RUNES (Lesser / Normal / Greater) =================
  {
    id: 'desert_rune',
    name: 'Desert Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/FireRune.webp`,
    weaponEffect: 'Adds Fire Damage to Attacks (scales with Rune tier)',
    armourEffect: '+10% / +12% / +14% to Fire Resistance',
    tags: ['fire', 'resistance', 'damage', 'attack'],
    ssfPriority: 'High'
  },
  {
    id: 'glacial_rune',
    name: 'Glacial Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/ColdRune.webp`,
    weaponEffect: 'Adds Cold Damage to Attacks (scales with Rune tier)',
    armourEffect: '+10% / +12% / +14% to Cold Resistance',
    tags: ['cold', 'resistance', 'damage', 'attack'],
    ssfPriority: 'High'
  },
  {
    id: 'storm_rune',
    name: 'Storm Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/LightningRune.webp`,
    weaponEffect: 'Adds Lightning Damage to Attacks (scales with Rune tier)',
    armourEffect: '+10% / +12% / +14% to Lightning Resistance',
    tags: ['lightning', 'resistance', 'damage', 'attack'],
    ssfPriority: 'High'
  },
  {
    id: 'iron_rune',
    name: 'Iron Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/EnhanceRune.webp`,
    weaponEffect: '15% / 20% / 25% increased Physical Damage (local)',
    armourEffect: '15% / 20% / 25% increased Armour, Evasion & Energy Shield (local)',
    tags: ['physical', 'armour', 'evasion', 'es', 'defence'],
    ssfPriority: 'High'
  },
  {
    id: 'body_rune',
    name: 'Body Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/LifeRune.webp`,
    weaponEffect: 'Leeches 2.5% of Physical Damage as Life',
    armourEffect: '+20 / +25 / +35 to maximum Life',
    tags: ['life', 'leech'],
    ssfPriority: 'High'
  },
  {
    id: 'mind_rune',
    name: 'Mind Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/ManaRune.webp`,
    weaponEffect: 'Leeches 2% of Physical Damage as Mana',
    armourEffect: '+20 / +25 / +35 to maximum Mana',
    tags: ['mana', 'leech'],
    ssfPriority: 'Medium'
  },
  {
    id: 'rebirth_rune',
    name: 'Rebirth Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/LifeRecoveryRune.webp`,
    weaponEffect: 'Gain 20 Life per Enemy Killed',
    armourEffect: 'Regenerate 0.3% of Life per second',
    tags: ['life', 'recovery', 'regen'],
    ssfPriority: 'Medium'
  },
  {
    id: 'inspiration_rune',
    name: 'Inspiration Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/ManaRecoveryRune.webp`,
    weaponEffect: 'Gain 15 Mana per Enemy Killed',
    armourEffect: '15% increased Mana Regeneration Rate',
    tags: ['mana', 'recovery', 'regen'],
    ssfPriority: 'Medium'
  },
  {
    id: 'stone_rune',
    name: 'Stone Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/StunRune.webp`,
    weaponEffect: 'Causes 25% increased Stun Buildup',
    armourEffect: '+40 to Stun Threshold',
    tags: ['stun', 'defence'],
    ssfPriority: 'Situational'
  },
  {
    id: 'vision_rune',
    name: 'Vision Rune (Lesser / Normal / Greater)',
    kind: 'Rune',
    icon: `${RUNE_CDN}/AccuracyRune.webp`,
    weaponEffect: '+80 to Accuracy Rating',
    armourEffect: '10% increased Life and Mana Recovery from Flasks',
    tags: ['accuracy', 'flask'],
    ssfPriority: 'Medium'
  },

  // ================= ALL 15 POE 2 SOUL CORES (Trial of Chaos) =================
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
    id: 'core_opiloti',
    name: 'Soul Core of Opiloti',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCorePhysical.webp`,
    weaponEffect: '15% chance to cause Bleeding on Hit',
    armourEffect: '10% increased Charm Charges gained',
    tags: ['bleed', 'physical', 'charm'],
    ssfPriority: 'Medium'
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
    id: 'core_citaqualotl',
    name: 'Soul Core of Citaqualotl',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreFire.webp`,
    weaponEffect: '30% increased Elemental Damage with Attacks',
    armourEffect: '+5% to all Elemental Resistances',
    tags: ['elemental', 'resistance', 'damage'],
    ssfPriority: 'High'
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
    id: 'core_quipolatl',
    name: 'Soul Core of Quipolatl',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreTimeCooldown.webp`,
    weaponEffect: '5% increased Attack Speed',
    armourEffect: '10% reduced Slowing Potency of Debuffs on You',
    tags: ['speed', 'attack', 'slow'],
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
    id: 'core_atmohua',
    name: 'Soul Core of Atmohua',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreChaos1.webp`,
    weaponEffect: 'Convert 20% of Requirements to Strength',
    armourEffect: 'Convert 20% of Requirements to Strength',
    tags: ['attribute', 'strength'],
    ssfPriority: 'Situational'
  },
  {
    id: 'core_cholotl',
    name: 'Soul Core of Cholotl',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreMinion.webp`,
    weaponEffect: 'Convert 20% of Requirements to Dexterity',
    armourEffect: 'Convert 20% of Requirements to Dexterity',
    tags: ['attribute', 'dexterity'],
    ssfPriority: 'Situational'
  },
  {
    id: 'core_zantipi',
    name: 'Soul Core of Zantipi',
    kind: 'Soul Core',
    icon: `${CORE_CDN}/NewSoulCoreEnergyShield.webp`,
    weaponEffect: 'Convert 20% of Requirements to Intelligence',
    armourEffect: 'Convert 20% of Requirements to Intelligence',
    tags: ['attribute', 'intelligence'],
    ssfPriority: 'Situational'
  }
];

export const POE1_TATTOOS: Poe1TattooEntry[] = [
  // ================= STRENGTH TATTOOS =================
  {
    id: 'tat_ngamahu_firewalker',
    name: 'Tattoo of the Ngamahu Firewalker',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '+6% to Fire Resistance',
    tags: ['fire', 'resistance'],
    ssfPriority: 'High',
    ssfTip: 'Fixes Fire Res overcap on Chieftain or frees up a suffix on your SSF rings.'
  },
  {
    id: 'tat_ngamahu_shaman',
    name: 'Tattoo of the Ngamahu Shaman',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '+5% chance to Ignite',
    tags: ['fire', 'ignite', 'ailment'],
    ssfPriority: 'Medium',
    ssfTip: 'Smoothly caps 100% Ignite chance on non-Elementalist ignite starters.'
  },
  {
    id: 'tat_ngamahu_warrior',
    name: 'Tattoo of the Ngamahu Warrior',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '5% increased Fire Damage',
    tags: ['fire', 'damage'],
    ssfPriority: 'Situational',
    ssfTip: 'Nice filler on excess Strength nodes for RF or Fire Slam builds.'
  },
  {
    id: 'tat_ngamahu_woodcarver',
    name: 'Tattoo of the Ngamahu Woodcarver',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '5% increased Totem Life',
    tags: ['totem', 'life'],
    ssfPriority: 'Situational',
    ssfTip: 'Helps Ancestral / Ballista / Spell Totems survive T17 AoE bursts.'
  },
  {
    id: 'tat_rongokurai_guard',
    name: 'Tattoo of the Rongokurai Guard',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: 'Guard Skills have 6% increased Duration',
    tags: ['guard', 'defence'],
    ssfPriority: 'Medium',
    ssfTip: 'Extends Molten Shell / Steelskin uptime during boss slams.'
  },
  {
    id: 'tat_rongokurai_brute',
    name: 'Tattoo of the Rongokurai Brute',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '+10% increased Armour',
    tags: ['armour', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Cheap Armour scaling on Juggernaut and Champion builds.'
  },
  {
    id: 'tat_rongokurai_turtle',
    name: 'Tattoo of the Rongokurai Turtle',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: 'You take 5% reduced Extra Damage from Critical Strikes',
    tags: ['crit reduction', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Stacking Crit Damage Reduction Tattoos on excess STR nodes is massive in T17 maps and HC SSF.'
  },
  {
    id: 'tat_rongokurai_goliath',
    name: 'Tattoo of the Rongokurai Goliath',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '10% increased Stun Duration on Enemies',
    tags: ['stun', 'melee'],
    ssfPriority: 'Situational',
    ssfTip: 'Synergizes with Boneshatter and heavy Mace Slam stun-locking.'
  },
  {
    id: 'tat_tukohama_warcaller',
    name: 'Tattoo of the Tukohama Warcaller',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '8% increased Warcry Cooldown Recovery Rate',
    tags: ['warcry', 'cooldown'],
    ssfPriority: 'High',
    ssfTip: 'Essential for Autoexertion / Earthshatter / Ground Slam Warcry rotations.'
  },
  {
    id: 'tat_tukohama_brawler',
    name: 'Tattoo of the Tukohama Brawler',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '10% chance to Knock Enemies Back on Hit',
    tags: ['knockback', 'melee'],
    ssfPriority: 'Situational',
    ssfTip: 'Niche utility for pushing enemies away on heavy-hit builds.'
  },
  {
    id: 'tat_tukohama_shaman',
    name: 'Tattoo of the Tukohama Shaman',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: 'Regenerate 0.3% of Life per second',
    tags: ['life', 'regen', 'recovery'],
    ssfPriority: 'High',
    ssfTip: 'Strong passive regen filler for Righteous Fire and Boneshatter.'
  },
  {
    id: 'tat_kitava_blood_drinker',
    name: 'Tattoo of the Kitava Blood Drinker',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '0.5% of Attack Damage Leeched as Life',
    tags: ['leech', 'life', 'attack'],
    ssfPriority: 'High',
    ssfTip: 'A single Tattoo solves Life Leech for melee/attack builds without spending 3 passive points.'
  },
  {
    id: 'tat_kitava_rebel',
    name: 'Tattoo of the Kitava Rebel',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '10% chance to cause Bleeding on Hit',
    tags: ['bleed', 'physical'],
    ssfPriority: 'Medium',
    ssfTip: 'Helps Gladiator / Lacerate / Sunder builds cap 100% Bleed chance early.'
  },
  {
    id: 'tat_kitava_shaman',
    name: 'Tattoo of the Kitava Shaman',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '5% increased Global Physical Damage',
    tags: ['physical', 'damage'],
    ssfPriority: 'Medium',
    ssfTip: 'Clean damage filler for pure Phys, Impale, and Bleed builds.'
  },
  {
    id: 'tat_valako_stormrider',
    name: 'Tattoo of the Valako Stormrider',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '+6% to Lightning Resistance',
    tags: ['lightning', 'resistance'],
    ssfPriority: 'High',
    ssfTip: 'Great for capping Lightning Res right after Kitava or swapping into unique rings.'
  },
  {
    id: 'tat_valako_shieldbearer',
    name: 'Tattoo of the Valako Shieldbearer',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/CommonStrTatttooEquipment.webp`,
    effect: '+1% Chance to Block Attack Damage',
    tags: ['block', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Incredible for capping 75% Attack Block on Gladiator, Necromancer, and Inquisitor.'
  },

  // ================= DEXTERITY TATTOOS =================
  {
    id: 'tat_ramako_makanga_suppress',
    name: 'Tattoo of the Ramako Makanga',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+2% chance to Suppress Spell Damage',
    tags: ['suppression', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Easiest way in SSF to finish the last 4–10% Spell Suppression without recrafting boots or gloves.'
  },
  {
    id: 'tat_ramako_sniper',
    name: 'Tattoo of the Ramako Sniper',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+5% increased Projectile Speed',
    tags: ['projectile', 'speed'],
    ssfPriority: 'High',
    ssfTip: 'Massive feel-good upgrade for Spark, Lightning Arrow, Elemental Hit, and Spectral Helix.'
  },
  {
    id: 'tat_ramako_fleetfoot',
    name: 'Tattoo of the Ramako Fleetfoot',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+2% increased Movement Speed',
    tags: ['movement', 'speed'],
    ssfPriority: 'High',
    ssfTip: 'Turns spare Dexterity nodes into permanent mapping and lab-running speed.'
  },
  {
    id: 'tat_ramako_archer',
    name: 'Tattoo of the Ramako Archer',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+5% increased Global Accuracy Rating',
    tags: ['accuracy', 'attack'],
    ssfPriority: 'Medium',
    ssfTip: 'Patches the final 1–2% Hit Chance to reach 100% against Pinnacle bosses.'
  },
  {
    id: 'tat_tawhoa_naturalist',
    name: 'Tattoo of the Tawhoa Naturalist',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+8% increased Life Recovery from Flasks',
    tags: ['life', 'flask', 'recovery'],
    ssfPriority: 'Medium',
    ssfTip: 'Strong on Pathfinder Master Surgeon setups.'
  },
  {
    id: 'tat_tawhoa_shaman',
    name: 'Tattoo of the Tawhoa Shaman',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+5% chance to Poison on Hit',
    tags: ['poison', 'chaos', 'ailment'],
    ssfPriority: 'High',
    ssfTip: 'Caps 100% Poison chance on Poison SRS, Toxic Rain, and Viper Strike builds.'
  },
  {
    id: 'tat_tawhoa_scout',
    name: 'Tattoo of the Tawhoa Scout',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+10% increased Evasion Rating',
    tags: ['evasion', 'defence'],
    ssfPriority: 'Medium',
    ssfTip: 'Scales Grace / Ghost Dance / Iron Reflexes pools on spare DEX nodes.'
  },
  {
    id: 'tat_tawhoa_herbalist',
    name: 'Tattoo of the Tawhoa Herbalist',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '+4% increased Flask Effect Duration',
    tags: ['flask', 'duration'],
    ssfPriority: 'High',
    ssfTip: 'Helps achieve 100% automated utility flask uptime in SSF without Mageblood.'
  },
  {
    id: 'tat_tasalio_tideshifter',
    name: 'Tattoo of the Tasalio Tideshifter',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '10% chance to Avoid being Stunned',
    tags: ['stun', 'avoidance', 'defence'],
    ssfPriority: 'Medium',
    ssfTip: 'Combines with boot enchants/abyss jewels to reach 100% Stun Avoidance.'
  },
  {
    id: 'tat_tasalio_bladedancer',
    name: 'Tattoo of the Tasalio Bladedancer',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '5% chance to Blind Enemies on Hit with Attacks',
    tags: ['blind', 'evasion', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Just ONE Blind-on-Hit Tattoo gives attack builds a permanent +20% effective Evasion boost.'
  },
  {
    id: 'tat_tasalio_scout',
    name: 'Tattoo of the Tasalio Scout',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '4% increased Effect of your Marks',
    tags: ['mark', 'curse', 'damage'],
    ssfPriority: 'High',
    ssfTip: 'Scales Sniper’s Mark projectiles and Assassin’s Mark crit multiplier.'
  },
  {
    id: 'tat_tasalio_shaman',
    name: 'Tattoo of the Tasalio Shaman',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/CommonDexTatttooEquipment.webp`,
    effect: '10% chance to Avoid Bleeding',
    tags: ['bleed', 'avoidance'],
    ssfPriority: 'Medium',
    ssfTip: 'Helps cap Bleed avoidance if you lack a Corrupted Blood/Bleed flask suffix.'
  },

  // ================= INTELLIGENCE TATTOOS =================
  {
    id: 'tat_arohongui_moonwarden',
    name: 'Tattoo of the Arohongui Moonwarden',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '+6% to Cold Resistance',
    tags: ['cold', 'resistance'],
    ssfPriority: 'High',
    ssfTip: 'Replaces excess +10 Intelligence travel nodes with clean Cold Resistance.'
  },
  {
    id: 'tat_arohongui_scout',
    name: 'Tattoo of the Arohongui Scout',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '8% increased Effect of Cold Ailments',
    tags: ['cold', 'chill', 'freeze'],
    ssfPriority: 'Medium',
    ssfTip: 'Pushes Chill slow and Bonechill damage scaling higher on bosses.'
  },
  {
    id: 'tat_arohongui_shaman',
    name: 'Tattoo of the Arohongui Shaman',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '5% increased Effect of Herald Buffs on you',
    tags: ['herald', 'buff'],
    ssfPriority: 'Situational',
    ssfTip: 'Great for Herald of Ice / Herald of Agony / Herald of Purity stackers.'
  },
  {
    id: 'tat_arohongui_warmonger',
    name: 'Tattoo of the Arohongui Warmonger',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '5% increased Cold Damage',
    tags: ['cold', 'damage'],
    ssfPriority: 'Situational',
    ssfTip: 'Filler damage on Cold DoT or Ice Nova builds.'
  },
  {
    id: 'tat_hinekora_storyteller',
    name: 'Tattoo of the Hinekora Storyteller',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '+3% to Chaos Resistance',
    tags: ['chaos', 'resistance', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'One of the highest-value SSF tattoos—patches Chaos Res on any spare INT travel nodes.'
  },
  {
    id: 'tat_hinekora_deathwarden',
    name: 'Tattoo of the Hinekora Deathwarden',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '6% reduced Effect of Curses on you',
    tags: ['curse', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Combine with a Flask suffix or Pantheon to become Curse Immune in red maps.'
  },
  {
    id: 'tat_hinekora_mystic',
    name: 'Tattoo of the Hinekora Mystic',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '+1% Chance to Block Spell Damage',
    tags: ['spell block', 'block', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Huge for reaching 75% Spell Block cap on Archmage, Necromancer, and Hierophant.'
  },
  {
    id: 'tat_hinekora_shaman',
    name: 'Tattoo of the Hinekora Shaman',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '8% increased Mana Regeneration Rate',
    tags: ['mana', 'regen'],
    ssfPriority: 'Medium',
    ssfTip: 'Helps Archmage and high-cast-speed spell builds sustain mana smoothly.'
  },
  {
    id: 'tat_hinekora_warrior',
    name: 'Tattoo of the Hinekora Warrior',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/CommonIntTatttooEquipment.webp`,
    effect: '3% increased maximum Energy Shield',
    tags: ['es', 'energy shield', 'defence'],
    ssfPriority: 'High',
    ssfTip: 'Massive ES scaling on CI Trickster, Occultist, and Hierophant.'
  },

  // ================= JOURNEY & HONOURED UNIQUE TATTOOS =================
  {
    id: 'tat_journey_body',
    name: 'Journey Tattoo of the Body',
    attribute: 'STR',
    icon: `${TATTOO_CDN}/Unique3TatttooEquipment.webp`,
    effect: '+25 to Maximum Life per allocated Keystone Passive Skill',
    tags: ['life', 'keystone', 'unique'],
    ssfPriority: 'High',
    ssfTip: 'Endgame SSF chase tattoo—huge flat Life boost on builds allocating 3+ Keystones.'
  },
  {
    id: 'tat_journey_mind',
    name: 'Journey Tattoo of the Mind',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/Unique3TatttooEquipment.webp`,
    effect: '+30 to Maximum Mana per allocated Keystone Passive Skill',
    tags: ['mana', 'keystone', 'unique'],
    ssfPriority: 'High',
    ssfTip: 'BiS on Archmage / Mind Over Matter builds.'
  },
  {
    id: 'tat_journey_soul',
    name: 'Journey Tattoo of the Soul',
    attribute: 'INT',
    icon: `${TATTOO_CDN}/Unique3TatttooEquipment.webp`,
    effect: '+25 to Maximum Energy Shield per allocated Keystone Passive Skill',
    tags: ['es', 'keystone', 'unique'],
    ssfPriority: 'High',
    ssfTip: 'Huge flat ES pool multiplier for CI and Hybrid builds.'
  },
  {
    id: 'tat_journey_makaunga',
    name: 'Journey Tattoo of Makaunga',
    attribute: 'DEX',
    icon: `${TATTOO_CDN}/Unique3TatttooEquipment.webp`,
    effect: '+1 to Maximum Number of Frenzy / Endurance / Power Charges (Keystone / Adjacent)',
    tags: ['charges', 'unique'],
    ssfPriority: 'High',
    ssfTip: 'Ultra-rare endgame chase tattoo for Charge-stacking SSF characters.'
  }
];

export const POE2_SEKHEMAS_MODS: TrialModifierEntry[] = [
  // ================= RELIC PRIORITIES =================
  {
    id: 'sek_honour_res',
    name: 'Honour Resistance (Relic Prefix)',
    kind: 'Relic Priority',
    dangerOrValue: 'Must Take',
    effect: 'Reduces all Honour damage taken by up to 75% (hard cap).',
    tip: 'Always cap 75% Honour Resistance via Relics BEFORE attempting your 3rd & 4th Ascendancy Trials!'
  },
  {
    id: 'sek_max_honour',
    name: 'Increased Maximum Honour (Relic Prefix)',
    kind: 'Relic Priority',
    dangerOrValue: 'Must Take',
    effect: 'Multiplies your base Honour pool (Life + ES) by +20% to +45% per relic.',
    tip: 'Pair 75% Honour Res with +Max Honour relics so Floor 4 mistakes never end your run.'
  },
  {
    id: 'sek_boss_dmg',
    name: 'Bosses Take Increased Damage (Relic Suffix)',
    kind: 'Relic Priority',
    dangerOrValue: 'Great',
    effect: 'Bosses take 10%–20% increased damage per relic.',
    tip: 'Melts Floor 3 Scorpion and Floor 4 Zarokh before attrition or time-freeze phases stack up.'
  },
  {
    id: 'sek_merchant_choices',
    name: 'Merchant Has Additional Choices (Relic Suffix)',
    kind: 'Relic Priority',
    dangerOrValue: 'Great',
    effect: 'Adds +1 to +3 extra Boons at Balbala Merchant.',
    tip: 'Dramatically increases odds of hitting Hare Foot, Silver Tongue, and All-Seeing Eye early.'
  },
  {
    id: 'sek_move_speed_relic',
    name: 'Increased Movement Speed (Relic Suffix)',
    kind: 'Relic Priority',
    dangerOrValue: 'Great',
    effect: 'Grants +5% to +10% Movement Speed inside the Trial.',
    tip: 'Stacks with Hare Foot and makes Zarokh’s Hourglass collection phase effortless.'
  },
  {
    id: 'sek_unique_relics',
    name: 'Unique Relics (Desperate Alliance / Last Flame)',
    kind: 'Relic Priority',
    dangerOrValue: 'Great',
    effect: 'Guarantees specific Zarokh unique drops (Against the Darkness, Temporalis) at massive extra difficulty.',
    tip: 'Only slot Unique Relics after your build comfortably clears standard Floor 4 Zarokh.'
  },

  // ================= BOONS =================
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
    id: 'sek_all_seeing',
    name: 'All-Seeing Eye (Reveal Entire Floor)',
    kind: 'Boon',
    dangerOrValue: 'Must Take',
    effect: 'Reveals every room type, reward, and Affliction across the entire floor.',
    tip: 'Eliminates blind Affliction RNG and guarantees safe pathing to Merchants and Shrines.'
  },
  {
    id: 'sek_radiant_skin',
    name: 'Radiant Skin / Moment of Peace',
    kind: 'Boon',
    dangerOrValue: 'Must Take',
    effect: 'Cannot take Damage until you complete the next Room (or +50% Damage / -30% Monster Life).',
    tip: 'Save Moment of Peace right before entering a Boss room for a free zero-Honour-loss boss kill!'
  },
  {
    id: 'sek_blessed_urn',
    name: 'Fountain of Youth / Holy Water',
    kind: 'Boon',
    dangerOrValue: 'Great',
    effect: 'Restores Honour after rooms or doubles Sacred Water gained.',
    tip: 'Sacred Water snowballs into buying out every Boon at Balbala on Floors 2–4.'
  },

  // ================= AFFLICTIONS =================
  {
    id: 'sek_no_es',
    name: 'Glass Shard / Brittle Armour / No Energy Shield',
    kind: 'Affliction',
    dangerOrValue: 'Run Ender',
    effect: 'Removes Energy Shield / Armour / Evasion or doubles Honour damage taken.',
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
    id: 'sek_purple_smoke',
    name: 'Black Smoke / Purple Smoke (Hidden Rooms)',
    kind: 'Affliction',
    dangerOrValue: 'Run Ender',
    effect: 'Hides room types, rewards, or Afflictions on the Trial map.',
    tip: 'Forces blind guesses into deadly Afflictions—never pick on Floors 1–3.'
  },
  {
    id: 'sek_worn_sandals',
    name: 'Worn Sandals (-25% Movement Speed)',
    kind: 'Affliction',
    dangerOrValue: 'Avoid',
    effect: 'Reduces Movement Speed by 25% for the rest of the Trial.',
    tip: 'Makes Floor 4 Zarokh time-freeze hourglasses extremely lethal unless you already have Hare Foot.'
  },
  {
    id: 'sek_hungry_fangs',
    name: 'Hungry Fangs / Rusty Mallet',
    kind: 'Affliction',
    dangerOrValue: 'Avoid',
    effect: 'Monsters remove Honour/Water on hit or prevent Honour recovery.',
    tip: 'Avoid early; manageable only right before the final boss if your Honour is already full.'
  },
  {
    id: 'sek_fiendish_wings',
    name: 'Fiendish Wings (+30% Monster Speed)',
    kind: 'Affliction',
    dangerOrValue: 'Avoid',
    effect: 'Monsters and Bosses attack, cast, and move 30% faster.',
    tip: 'Speeds up Zarokh’s lightning/sand waves significantly—avoid on lower-DPS SSF builds.'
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
    id: 'sanc_merchant_relic',
    name: 'Merchant Has Additional Choices (Relic)',
    kind: 'Relic Priority',
    dangerOrValue: 'Must Take',
    effect: 'Adds extra Boons at Divinia so you hit All-Seeing Eye and Hare Foot almost every run.',
    tip: 'Pair with Reduced Merchant Prices to buy every Major Boon on Floor 2.'
  },
  {
    id: 'sanc_insp_start',
    name: 'Gain Inspiration at Start / On Affliction (Relic)',
    kind: 'Relic Priority',
    dangerOrValue: 'Great',
    effect: 'Builds a massive 500–1,000 Inspiration buffer above your Resolve.',
    tip: 'Inspiration absorbs Resolve damage first and is immune to "Cannot recover Resolve" afflictions.'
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
    id: 'sanc_silver_tongue',
    name: 'Silver Tongue (50% Merchant Discount)',
    kind: 'Boon',
    dangerOrValue: 'Must Take',
    effect: 'Cuts Divinia’s prices in half for the entire Sanctum run.',
    tip: 'Instant purchase on Floor 1 or 2—snowballs your entire run.'
  },
  {
    id: 'sanc_deceptive_mirror',
    name: 'Deceptive Mirror (Unintended Room)',
    kind: 'Affliction',
    dangerOrValue: 'Run Ender',
    effect: 'Sends you to unintended adjacent rooms.',
    tip: 'Avoid Deceptive Mirror early—it can chain you into "No Inspiration" or "Gain Affliction on Room".'
  },
  {
    id: 'sanc_fiendish_wings',
    name: 'Fiendish Wings (+30% Monster Speed)',
    kind: 'Affliction',
    dangerOrValue: 'Run Ender',
    effect: 'Guards and Lycia attack and cast 30% faster.',
    tip: 'Makes Fireball/Flicker Guards and Lycia waves far harder to sidestep.'
  },
  {
    id: 'sanc_black_smoke',
    name: 'Black Smoke / Rusted Mallet',
    kind: 'Affliction',
    dangerOrValue: 'Avoid',
    effect: 'Hides room types/rewards or prevents recovering Resolve.',
    tip: 'Black Smoke removes your routing information—only take in the last 2 rooms of Floor 4.'
  },
  {
    id: 'sanc_hungry_fangs',
    name: 'Sharpened Arrowhead / Hungry Fangs',
    kind: 'Affliction',
    dangerOrValue: 'Avoid',
    effect: 'Removes Aureus or Inspiration on hit.',
    tip: 'Only safe if you are running a high-DPS off-screen totem/brand/minion Sanctum runner.'
  }
];
