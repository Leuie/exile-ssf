// Curated SSF Budget Progression Anoints, PoE 1 Blight Ring/Map Anoints & PoE 2 Waystone Instilling

export interface BudgetAnointPick {
  name: string;
  role: 'All Builds' | 'Defense & Recovery' | 'Attributes & Res' | 'Mana & Utility' | 'Damage & Speed' | 'Minion / Totem / Trap';
  whyGood: string;
}

export interface RingAnointEntry {
  id: string;
  tower: 'Meteor' | 'Chilling' | 'Empowering' | 'Seismic' | 'Arc' | 'Scout / Minion' | 'Flamethrower';
  effect: string;
  oils: [string, string];
  isMeta?: boolean;
}

export interface MapAnointEffect {
  ingredient: string;
  effect: string;
  ssfTip: string;
  isMvp?: boolean;
}

// PoE 1 Hidden-Gem Budget Anoints (matched live against GGG skilltree-export recipes!)
export const POE1_BUDGET_PROGRESSION_ANOINTS: BudgetAnointPick[] = [
  {
    name: 'Hired Killer',
    role: 'Defense & Recovery',
    whyGood: 'Recover 2% of Life on Kill + flat/inc Life. Feels like a mini life-on-kill chest for pennies in early maps.'
  },
  {
    name: 'Diamond Skin',
    role: 'Attributes & Res',
    whyGood: '+15% to all Elemental Resistances for ultra-cheap oils—lets you wear a damage ring or unique right after Act 5/10 Kitava.'
  },
  {
    name: 'Practical Application',
    role: 'Attributes & Res',
    whyGood: '+20 Strength & Dexterity + 10% All Ele Res + Stun avoidance while casting. Fixes attribute starved witches/shadows instantly.'
  },
  {
    name: 'Beef',
    role: 'Attributes & Res',
    whyGood: '+30 Strength for Clear/Sepia tier oils—solves Determination, Molten Shell, and Shield Charge gem requirements.'
  },
  {
    name: 'Alacrity',
    role: 'Attributes & Res',
    whyGood: '+30 Dexterity for pennies—fixes Grace, Blood Rage, and green support gem requirements in early SSF.'
  },
  {
    name: 'Wisdom of the Glade',
    role: 'Attributes & Res',
    whyGood: '+30 Intelligence—solves blue curse/aura gem requirements on Marauder/Duelist/Ranger starters.'
  },
  {
    name: 'Clever Thief',
    role: 'Mana & Utility',
    whyGood: 'Attack Life & Mana Leech in a single cheap notable—completely solves attack mana sustain on any side of the tree.'
  },
  {
    name: 'Essence Sap',
    role: 'Mana & Utility',
    whyGood: 'Mana Leech + Mana gained on Hit for attacks—keeps fast-hitting builds (LS, Bow, Cyclone) casting through no-regen maps.'
  },
  {
    name: 'Fleetfoot',
    role: 'Damage & Speed',
    whyGood: 'Movement Speed + huge Cooldown Recovery Rate for Travel Skills (Flame Dash, Frostblink, Shield Charge).'
  },
  {
    name: 'Survivalist',
    role: 'Defense & Recovery',
    whyGood: '+1% Max Cold Res, Evasion, and Elemental Resistances for cheap early oils.'
  },
  {
    name: 'Sanctity',
    role: 'Defense & Recovery',
    whyGood: 'Armour, Energy Shield, Life Regeneration, and Strength—underrated comfort notable for hybrid/armour starters.'
  },
  {
    name: 'Ash, Frost and Storm',
    role: 'Damage & Speed',
    whyGood: '30% Elemental Damage + 30% Effect of Non-Damaging Ailments (bigger Chills & Shocks!) for cheap oils.'
  },
  {
    name: 'Hard Knocks',
    role: 'Attributes & Res',
    whyGood: '+30 Intelligence + 20% Accuracy Rating—quietly fixes both Int and Hit Chance on attack starters.'
  },
  {
    name: 'Entrench',
    role: 'Defense & Recovery',
    whyGood: '+12% Spell Suppression + lucky/extra defense—one of the highest ROI defensive anoints in SSF before suppression gear.'
  },
  {
    name: 'Charisma',
    role: 'Mana & Utility',
    whyGood: '16% Mana Reservation Efficiency + Aura Effect—often unlocks a whole extra defensive aura (Determination/Grace/Tempest Shield).'
  },
  {
    name: 'Champion of the Cause',
    role: 'Mana & Utility',
    whyGood: '8% Mana Reservation Efficiency + Aura Effect on the Duelist side—great mid-budget reservation milestone.'
  },
  {
    name: 'Watchtowers',
    role: 'Minion / Totem / Trap',
    whyGood: '+1 Maximum Ballista Totem—massive single-target spike for any bow or ballista starter.'
  },
  {
    name: 'Gravepact',
    role: 'Minion / Totem / Trap',
    whyGood: 'Minion Attack/Cast Speed + 5% chance for Minions to deal Double Damage—huge budget DPS boost for SRS/Summoners.'
  }
];

// PoE 2 Hidden-Gem Budget Anoints (matched live against PoB2 tree.json recipes!)
export const POE2_BUDGET_PROGRESSION_ANOINTS: BudgetAnointPick[] = [
  {
    name: 'Acceleration',
    role: 'Damage & Speed',
    whyGood: 'Movement Speed + 10% Skill Speed—feels incredible on every single PoE 2 build during early Waystones.'
  },
  {
    name: 'Blur',
    role: 'Defense & Recovery',
    whyGood: 'Movement Speed + Evasion Rating—cheap early zoom and defense combo.'
  },
  {
    name: 'Beef',
    role: 'Attributes & Res',
    whyGood: 'Fixes Strength requirements for heavy Armour, Shields, and Mace/Melee gems without wasting tree points.'
  },
  {
    name: 'Polymathy',
    role: 'Attributes & Res',
    whyGood: '10% increased Attributes—solves tight Str/Dex/Int gem requirements across the entire campaign and endgame.'
  },
  {
    name: 'Jack of all Trades',
    role: 'Damage & Speed',
    whyGood: 'Scales damage off your lowest Attribute—quietly huge value for multi-attribute PoE 2 builds.'
  },
  {
    name: 'Patient Barrier',
    role: 'Defense & Recovery',
    whyGood: 'Huge 60% increased maximum Energy Shield—massive EHP jump for CI / hybrid / Grim Feast characters.'
  },
  {
    name: 'Sturdy Metal',
    role: 'Defense & Recovery',
    whyGood: '80% increased Armour from equipped Body Armour—huge physical mitigation jump for cheap emotions.'
  },
  {
    name: 'Enhanced Reflexes',
    role: 'Defense & Recovery',
    whyGood: 'Increased Evasion + Dexterity—clean early mapping survivability.'
  },
  {
    name: 'Conservative Casting',
    role: 'Mana & Utility',
    whyGood: 'Mana Regeneration + Reduced Mana Cost—solves PoE 2 high-level gem mana drain in early Waystones.'
  },
  {
    name: 'Deep Trance',
    role: 'Mana & Utility',
    whyGood: 'Attack/Cast speed & Mana sustain—smooths out clunky early skill rotations.'
  },
  {
    name: 'Adrenaline Rush',
    role: 'Damage & Speed',
    whyGood: 'Movement Speed + Attack Speed on kill—great budget mapping pace.'
  },
  {
    name: 'Admonisher',
    role: 'Damage & Speed',
    whyGood: '25% Warcry Speed + 25% Warcry Cooldown Recovery—huge QoL for Slam & Warcry builds.'
  }
];

// PoE 1 Ring Anointments (Blight Tower Enchantments)
export const POE1_RING_ANOINTS: RingAnointEntry[] = [
  {
    id: 'ring-meteor-burn',
    tower: 'Meteor',
    effect: 'Your Meteor Towers create Burning Ground for 3 seconds on Hit (ignores fire-immune lanes!)',
    oils: ['Indigo Oil', 'Violet Oil'],
    isMeta: true
  },
  {
    id: 'ring-chill-freeze',
    tower: 'Chilling',
    effect: 'Your Chilling Towers freeze enemies for 0.2 seconds while they are affected by chilling beams',
    oils: ['Opalescent Oil', 'Silver Oil'],
    isMeta: true
  },
  {
    id: 'ring-empower-effect',
    tower: 'Empowering',
    effect: 'Your Empowering Towers have 25% increased Effect (boosts Stun + Freeze + Meteor speed)',
    oils: ['Black Oil', 'Silver Oil'],
    isMeta: true
  },
  {
    id: 'ring-empower-range',
    tower: 'Empowering',
    effect: 'Your Empowering Towers have 25% increased Range',
    oils: ['Clear Oil', 'Violet Oil']
  },
  {
    id: 'ring-seismic-cascade',
    tower: 'Seismic',
    effect: 'Your Seismic Towers have an additional Cascade (permanent stunlock with Empowering Tower)',
    oils: ['Verdant Oil', 'Black Oil'],
    isMeta: true
  },
  {
    id: 'ring-seismic-range',
    tower: 'Seismic',
    effect: 'Your Seismic Towers have 25% increased Range',
    oils: ['Amber Oil', 'Violet Oil']
  },
  {
    id: 'ring-meteor-additional',
    tower: 'Meteor',
    effect: 'Your Meteor Towers drop an additional Meteor',
    oils: ['Crimson Oil', 'Golden Oil']
  },
  {
    id: 'ring-chill-dmg',
    tower: 'Chilling',
    effect: 'Your Chilling Towers deal 25% increased Damage',
    oils: ['Clear Oil', 'Amber Oil']
  },
  {
    id: 'ring-arc-chain',
    tower: 'Arc',
    effect: 'Your Arc Towers repeat 1 additional time',
    oils: ['Opalescent Oil', 'Golden Oil']
  },
  {
    id: 'ring-arc-range',
    tower: 'Arc',
    effect: 'Your Arc Towers have 25% increased Range',
    oils: ['Clear Oil', 'Black Oil']
  },
  {
    id: 'ring-scout-dmg',
    tower: 'Scout / Minion',
    effect: 'Your Scout Minions deal 25% increased Damage (classic budget SSF clear strat)',
    oils: ['Teal Oil', 'Teal Oil']
  },
  {
    id: 'ring-scout-range',
    tower: 'Scout / Minion',
    effect: 'Your Scout Towers have 25% increased Range',
    oils: ['Sepia Oil', 'Violet Oil']
  },
  {
    id: 'ring-flame-range',
    tower: 'Flamethrower',
    effect: 'Your Flamethrower Towers have 25% increased Range',
    oils: ['Sepia Oil', 'Amber Oil']
  }
];

// PoE 1 Blighted / Blight-Ravaged Map Oil Effects
export const POE1_BLIGHT_MAP_OILS: MapAnointEffect[] = [
  {
    ingredient: 'Amber Oil',
    effect: '20% reduced Cost of Building and Upgrading Towers (+6% Pack Size)',
    ssfTip: 'SSF MVP! Triple Amber (60% cheaper towers) makes even T16 Blight-Ravaged maps effortless on weak gear.',
    isMvp: true
  },
  {
    ingredient: 'Clear Oil',
    effect: '10% reduced Monster Movement Speed (+6% Pack Size)',
    ssfTip: 'Great safety oil on early Blighted Maps if bosses are reaching the pump.'
  },
  {
    ingredient: 'Sepia Oil',
    effect: '20% increased Tower Damage (+6% Pack Size)',
    ssfTip: 'Solid budget damage boost when your towers do the killing.'
  },
  {
    ingredient: 'Verdant Oil',
    effect: '45% increased Experience Gain (+6% Pack Size)',
    ssfTip: 'Great for safe Lv 90–96 leveling in Blighted Maps.'
  },
  {
    ingredient: 'Teal Oil',
    effect: 'Blight Monsters spawn 15% faster & 15% shorter encounter (+6% Pack Size)',
    ssfTip: 'Use 3x Teal when farming Blighted Maps fast for Golden/Silver Oils.'
  },
  {
    ingredient: 'Crimson Oil',
    effect: '10 Blight Chests are Lucky (+6% Pack Size)',
    ssfTip: 'Best mid-tier SSF loot oil for Oil / Currency / Essence chests.',
    isMvp: true
  },
  {
    ingredient: 'Opal / Black Oil',
    effect: 'Black: 10% chance for Blight Chests to contain an additional reward | Opalescent: 20% faster spawns',
    ssfTip: 'Strong bonus drops once your towers easily clear the map.'
  },
  {
    ingredient: 'Silver Oil',
    effect: '65% increased Quantity of Items found & +15% Pack Size',
    ssfTip: 'Top-end reward scaling for Blight-Ravaged maps (save for amulets first in SSF!).'
  },
  {
    ingredient: 'Golden Oil',
    effect: 'Blight Chests have a chance to contain higher-tier rewards (+15% Pack Size)',
    ssfTip: 'Rare in SSF—usually better saved for endgame Amulet anoints.'
  }
];

// PoE 2 Waystone Delirium Instilling Effects
export const POE2_WAYSTONE_EMOTIONS: MapAnointEffect[] = [
  {
    ingredient: 'Distilled Paranoia',
    effect: '+15% increased number of Rare Monsters per emotion (adds Deliriousness)',
    ssfTip: 'SSF MVP! Triple Paranoia (+45% Rare Monsters) is the #1 way to farm gear, currency, and Waystones.',
    isMvp: true
  },
  {
    ingredient: 'Distilled Ire',
    effect: '+12% increased Pack Size per emotion (lowest Deliriousness cost)',
    ssfTip: 'Super cheap everyday instill to add Delirium Splinters and extra mobs to every Waystone.',
    isMvp: true
  },
  {
    ingredient: 'Distilled Guilt',
    effect: '+20% increased Magic Monsters per emotion',
    ssfTip: 'Great cheap XP and Waystone sustain boost.'
  },
  {
    ingredient: 'Distilled Greed',
    effect: '+20% increased Rarity of Items found per emotion',
    ssfTip: 'Best budget SSF instill when hunting Uniques and high-tier rares.',
    isMvp: true
  },
  {
    ingredient: 'Distilled Envy',
    effect: '+25% increased Simulacrum Splinter stack size per emotion',
    ssfTip: 'Use when farming Simulacrum splinters in SSF.'
  },
  {
    ingredient: 'Distilled Disgust',
    effect: '+20% increased Waystones found in Area per emotion',
    ssfTip: 'Lifesaver if you ever run low on T15 Waystones.'
  },
  {
    ingredient: 'Distilled Despair',
    effect: 'Delirium Fog lasts longer & scales reward progress faster',
    ssfTip: 'Helpful on large open map layouts.'
  },
  {
    ingredient: 'Distilled Fear',
    effect: 'Rare Monsters have an additional Modifier (higher loot & danger)',
    ssfTip: 'Only use once your defenses comfortably handle rippy T15+ rares.'
  },
  {
    ingredient: 'Distilled Suffering',
    effect: 'High Deliriousness + increased Precursor Tablet / Delirium rewards',
    ssfTip: 'Save for juiced Citadel or endgame farming runs.'
  },
  {
    ingredient: 'Distilled Isolation',
    effect: 'Maximum Deliriousness & Unique/Boss reward scaling',
    ssfTip: 'Extremely rare in SSF—save for your endgame Amulet instill first!'
  }
];
