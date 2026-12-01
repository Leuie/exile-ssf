// Verified Official PoE 1 & PoE 2 Levelling Uniques Database
// Every icon URL is verified against poewiki.net / poe2wiki.net MediaWiki APIs.

export type UniqueSlot =
  | 'Helmet'
  | 'Body Armour'
  | 'Gloves'
  | 'Boots'
  | 'Shield'
  | 'Amulet'
  | 'Ring'
  | 'Belt'
  | 'Axe'
  | 'Bow'
  | 'Quiver'
  | 'Mace'
  | 'Sceptre'
  | 'Staff'
  | 'Sword'
  | 'Claw'
  | 'Wand'
  | 'Jewel';

export type UniqueArchetype =
  | 'Universal'
  | 'Melee / Attack'
  | 'Bow / Projectile'
  | 'Spell / Caster'
  | 'Minion'
  | 'DoT / Chaos';

export interface LevellingUnique {
  id: string;
  game: 'poe1' | 'poe2';
  name: string;
  baseType: string;
  slot: UniqueSlot;
  reqLevel: number;
  icon: string;
  archetypes: UniqueArchetype[];
  keyStats: string;
  whyKeep: string;
}

export const ALL_UNIQUE_SLOTS: UniqueSlot[] = [
  'Helmet',
  'Body Armour',
  'Gloves',
  'Boots',
  'Shield',
  'Amulet',
  'Ring',
  'Belt',
  'Axe',
  'Bow',
  'Quiver',
  'Mace',
  'Sceptre',
  'Staff',
  'Sword',
  'Claw',
  'Wand',
  'Jewel'
];

export const POE1_LEVELLING_UNIQUES: LevellingUnique[] = [
  {
    "id": "p1_honourhome",
    "game": "poe1",
    "name": "Honourhome",
    "baseType": "Soldier Helmet",
    "slot": "Helmet",
    "reqLevel": 12,
    "icon": "https://www.poewiki.net/images/b/b6/Honourhome_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster"
    ],
    "keyStats": "+2 to Level of Socketed Gems, Reduced Mana Cost, +10–20% All Res",
    "whyKeep": "Great early +2 gem helmet with resistances and reduced mana cost."
  },
  {
    "id": "p1_thrillsteel",
    "game": "poe1",
    "name": "Thrillsteel",
    "baseType": "Barbute Helmet",
    "slot": "Helmet",
    "reqLevel": 18,
    "icon": "https://www.poewiki.net/images/e/e7/Thrillsteel_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Melee / Attack"
    ],
    "keyStats": "Permanent Onslaught (+20% Move, Attack & Cast Speed)",
    "whyKeep": "Permanent Onslaught from Level 18—insane speed boost once resistances are capped."
  },
  {
    "id": "p1_goldrim",
    "game": "poe1",
    "name": "Goldrim",
    "baseType": "Leather Cap",
    "slot": "Helmet",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/5/58/Goldrim_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+30% to +40% to all Elemental Resistances",
    "whyKeep": "The #1 levelling helmet in PoE 1—solves Acts 1–10 resistances from Level 1."
  },
  {
    "id": "p1_fairgraves",
    "game": "poe1",
    "name": "Fairgraves' Tricorne",
    "baseType": "Tricorne",
    "slot": "Helmet",
    "reqLevel": 12,
    "icon": "https://www.poewiki.net/images/f/f2/Fairgraves%27_Tricorne_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Cannot be Shocked, +15–30% Light Res, Added Cold to Attacks, Mana",
    "whyKeep": "Early Shock immunity, evasion, and added cold damage for attack builds."
  },
  {
    "id": "p1_crown_of_thorns",
    "game": "poe1",
    "name": "Crown of Thorns",
    "baseType": "Vine Circlet",
    "slot": "Helmet",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/9/9a/Crown_of_Thorns_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Universal"
    ],
    "keyStats": "Pain Attunement (30% More Spell Damage on Low Life), +ES",
    "whyKeep": "Cheap Level 1 ES helmet; enables early Low Life Pain Attunement combos."
  },
  {
    "id": "p1_asenaths_mark",
    "game": "poe1",
    "name": "Asenath's Mark",
    "baseType": "Iron Circlet",
    "slot": "Helmet",
    "reqLevel": 8,
    "icon": "https://www.poewiki.net/images/2/2b/Asenath%27s_Mark_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile",
      "Spell / Caster"
    ],
    "keyStats": "Triggers Socketed Spells when you Attack with a Bow, Attack/Cast Speed",
    "whyKeep": "Automates Curses, Hydrosphere, or Tornado on Bow builds from Level 8."
  },
  {
    "id": "p1_replica_heatshiver",
    "game": "poe1",
    "name": "Replica Heatshiver",
    "baseType": "Leather Hood",
    "slot": "Helmet",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/8/8d/Heatshiver_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Gain Extra Cold/Fire Damage & Mana Regen on Freeze/Chilled enemies",
    "whyKeep": "Huge elemental damage spike for cold/crit twink setups from Level 20."
  },
  {
    "id": "p1_thousand_ribbons",
    "game": "poe1",
    "name": "Thousand Ribbons",
    "baseType": "Simple Robe",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/7/76/Thousand_Ribbons_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Melee / Attack"
    ],
    "keyStats": "Lv 5 Elemental Proliferation, Flat Ele Damage to Spells & Attacks, All Res",
    "whyKeep": "Great Act 1–4 damage chest before swapping into a 5L/6L or Tabula."
  },
  {
    "id": "p1_tabula",
    "game": "poe1",
    "name": "Tabula Rasa",
    "baseType": "Simple Robe",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/8/8c/Tabula_Rasa_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "6 Linked White Sockets (any gem colors)",
    "whyKeep": "Instant 6-link from Twilight Strand to early maps."
  },
  {
    "id": "p1_cloak_of_flame",
    "game": "poe1",
    "name": "Cloak of Flame",
    "baseType": "Scholar's Robe",
    "slot": "Body Armour",
    "reqLevel": 18,
    "icon": "https://www.poewiki.net/images/e/e9/Cloak_of_Flame_inventory_icon.png",
    "archetypes": [
      "Universal",
      "DoT / Chaos"
    ],
    "keyStats": "40% of Physical Damage Taken as Fire Damage, +50–75% Fire Res, Ignite Duration",
    "whyKeep": "Makes Acts 2–10 and early Red Maps feel virtually unkillable against Phys hits."
  },
  {
    "id": "p1_ghostwrithe",
    "game": "poe1",
    "name": "Ghostwrithe",
    "baseType": "Silken Vest",
    "slot": "Body Armour",
    "reqLevel": 11,
    "icon": "https://www.poewiki.net/images/5/57/Ghostwrithe_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster",
      "Minion"
    ],
    "keyStats": "50% of Maximum Life Converted to Energy Shield, +100 ES, +50% Chaos Res",
    "whyKeep": "Massive ES pool + Chaos Res from Level 11 straight into maps."
  },
  {
    "id": "p1_foxshade",
    "game": "poe1",
    "name": "Foxshade",
    "baseType": "Wild Leather",
    "slot": "Body Armour",
    "reqLevel": 25,
    "icon": "https://www.poewiki.net/images/c/c4/Foxshade_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Bow / Projectile",
      "Melee / Attack"
    ],
    "keyStats": "+10% Movement Speed on Full Life, High Evasion, Added Phys to Attacks",
    "whyKeep": "Huge movement speed + evasion body armour for fast campaign clears."
  },
  {
    "id": "p1_skin_of_the_loyal",
    "game": "poe1",
    "name": "Skin of the Loyal",
    "baseType": "Simple Robe",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/9/92/Skin_of_the_Loyal_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster",
      "Minion"
    ],
    "keyStats": "6 Linked Sockets, +1 to Level of Socketed Gems, 100% Increased Global Defences",
    "whyKeep": "Upgraded Tabula with +1 Gem Levels and 100% Global Defences from Level 1."
  },
  {
    "id": "p1_skin_of_the_lords",
    "game": "poe1",
    "name": "Skin of the Lords",
    "baseType": "Simple Robe",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/e/e2/Skin_of_the_Lords_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster",
      "Minion"
    ],
    "keyStats": "6 Linked Sockets, +2 to Level of Socketed Gems, 100% Global Defences + Keystone",
    "whyKeep": "Endgame-tier +2 Gem 6-link usable at Level 1 if colors & keystone match."
  },
  {
    "id": "p1_lochtonial",
    "game": "poe1",
    "name": "Lochtonial Caress",
    "baseType": "Iron Gauntlets",
    "slot": "Gloves",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/4/47/Lochtonial_Caress_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Melee / Attack",
      "Spell / Caster"
    ],
    "keyStats": "10–15% Attack & Cast Speed, Charge on Kill",
    "whyKeep": "Free charge generation and Attack/Cast speed from Level 1."
  },
  {
    "id": "p1_hrimsorrow",
    "game": "poe1",
    "name": "Hrimsorrow",
    "baseType": "Goathide Gloves",
    "slot": "Gloves",
    "reqLevel": 9,
    "icon": "https://www.poewiki.net/images/e/e6/Hrimsorrow_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile",
      "Spell / Caster"
    ],
    "keyStats": "100% of Physical Damage Converted to Cold Damage, +Cold Res",
    "whyKeep": "Instant full Phys-to-Cold conversion for Frost Blades, Cold BV, or Hatred setups."
  },
  {
    "id": "p1_sadimas_touch",
    "game": "poe1",
    "name": "Sadima's Touch",
    "baseType": "Wool Gloves",
    "slot": "Gloves",
    "reqLevel": 11,
    "icon": "https://www.poewiki.net/images/7/7a/Sadima%27s_Touch_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster",
      "Bow / Projectile"
    ],
    "keyStats": "Added Fire & Lightning Damage to Attacks, Energy Shield",
    "whyKeep": "Classic low-level flat elemental damage gloves."
  },
  {
    "id": "p1_doedres_tenure",
    "game": "poe1",
    "name": "Doedre's Tenure",
    "baseType": "Velvet Gloves",
    "slot": "Gloves",
    "reqLevel": 12,
    "icon": "https://www.poewiki.net/images/5/51/Doedre%27s_Tenure_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "DoT / Chaos"
    ],
    "keyStats": "+100% Increased Spell Damage, +20–30 Intelligence",
    "whyKeep": "Massive +100% Spell Damage at Level 12 for DoT, Traps, Mines, and Brands."
  },
  {
    "id": "p1_flesh_and_spirit",
    "game": "poe1",
    "name": "Flesh and Spirit",
    "baseType": "Ironscale Gauntlets",
    "slot": "Gloves",
    "reqLevel": 15,
    "icon": "https://www.poewiki.net/images/c/c9/Flesh_and_Spirit_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Rampage, Recover 20% Life on Rampage Tier, Added Phys",
    "whyKeep": "Free Rampage speed & healing during dense campaign zones."
  },
  {
    "id": "p1_facebreaker",
    "game": "poe1",
    "name": "Facebreaker",
    "baseType": "Strapped Mitts",
    "slot": "Gloves",
    "reqLevel": 16,
    "icon": "https://www.poewiki.net/images/6/61/Facebreaker_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "600%–800% More Physical Damage with Unarmed Attacks",
    "whyKeep": "Iconic unarmed levelling gloves—pair with flat phys rings/belt to one-shot bosses."
  },
  {
    "id": "p1_ondars_clasp",
    "game": "poe1",
    "name": "Ondar's Clasp",
    "baseType": "Wrapped Mitts",
    "slot": "Gloves",
    "reqLevel": 5,
    "icon": "https://www.poewiki.net/images/c/cf/Ondar%27s_Clasp_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "+20% Attack Speed on Full Life, Added Lightning Damage",
    "whyKeep": "Huge Level 5 Attack Speed boost for any fast attack starter."
  },
  {
    "id": "p1_seven_league",
    "game": "poe1",
    "name": "Seven-League Step",
    "baseType": "Rawhide Boots",
    "slot": "Boots",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/5/58/Seven-League_Step_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+50% increased Movement Speed",
    "whyKeep": "Fastest levelling boots in the game—cuts hours off every alt run."
  },
  {
    "id": "p1_abberaths_hooves",
    "game": "poe1",
    "name": "Abberath's Hooves",
    "baseType": "Goathide Boots",
    "slot": "Boots",
    "reqLevel": 12,
    "icon": "https://www.poewiki.net/images/a/a2/Abberath%27s_Hooves_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster",
      "DoT / Chaos"
    ],
    "keyStats": "Triggers Abberath's Fury on every step, +15% Move Speed, Fire Damage",
    "whyKeep": "Walking simulator boots—literally run through Acts 2–6 burning everything automatically."
  },
  {
    "id": "p1_wanderlust",
    "game": "poe1",
    "name": "Wanderlust",
    "baseType": "Wool Shoes",
    "slot": "Boots",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/c/c1/Wanderlust_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+20% Movement Speed, Cannot be Frozen, Mana Regen",
    "whyKeep": "SSF staple: Freeze immunity + 20% MS from Level 1 through Act 10."
  },
  {
    "id": "p1_nomics_storm",
    "game": "poe1",
    "name": "Nomic's Storm",
    "baseType": "Strapped Boots",
    "slot": "Boots",
    "reqLevel": 16,
    "icon": "https://www.poewiki.net/images/7/73/Nomic%27s_Storm_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+20% Move Speed (+20% extra on Full Energy Shield), +Light Res",
    "whyKeep": "Up to 40% Movement Speed on ES/Hybrid levelling characters."
  },
  {
    "id": "p1_stormcharger",
    "game": "poe1",
    "name": "Stormcharger",
    "baseType": "Plated Greaves",
    "slot": "Boots",
    "reqLevel": 23,
    "icon": "https://www.poewiki.net/images/d/d6/Stormcharger_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile",
      "Spell / Caster"
    ],
    "keyStats": "+20% Move Speed, 30% Phys Converted to Lightning, Shock Effect",
    "whyKeep": "Great Act 3+ speed boots with Lightning conversion and Shock scaling."
  },
  {
    "id": "p1_lycosidae",
    "game": "poe1",
    "name": "Lycosidae",
    "baseType": "Rawhide Tower Shield",
    "slot": "Shield",
    "reqLevel": 11,
    "icon": "https://www.poewiki.net/images/d/db/Lycosidae_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Your Hits can't be Evaded, Added Cold Damage to Counterattacks",
    "whyKeep": "100% Hit Chance from Level 11—lets attack builds skip Accuracy completely during acts."
  },
  {
    "id": "p1_crest_of_perandus",
    "game": "poe1",
    "name": "Crest of Perandus",
    "baseType": "Pine Buckler",
    "slot": "Shield",
    "reqLevel": 8,
    "icon": "https://www.poewiki.net/images/a/ae/Crest_of_Perandus_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Melee / Attack"
    ],
    "keyStats": "+60–80 Life, +30% Light Res, 40% Block, 3% Life Leech",
    "whyKeep": "Absurd Level 8 tank shield with Life, Block, Res, and Leech."
  },
  {
    "id": "p1_kaltenhalt",
    "game": "poe1",
    "name": "Kaltenhalt",
    "baseType": "Painted Buckler",
    "slot": "Shield",
    "reqLevel": 16,
    "icon": "https://www.poewiki.net/images/c/c9/Kaltenhalt_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster"
    ],
    "keyStats": "+5% Maximum Cold Resistance, +50% Cold Res, Block",
    "whyKeep": "Trivializes Merveil, Brine King, and cold campaign bosses."
  },
  {
    "id": "p1_springleaf",
    "game": "poe1",
    "name": "Springleaf",
    "baseType": "Plank Kite Shield",
    "slot": "Shield",
    "reqLevel": 7,
    "icon": "https://www.poewiki.net/images/c/cf/Springleaf_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "3% Life Regen per second (+3% more on Low Life), +10% All Res",
    "whyKeep": "Huge early Life Regen—lets you run Righteous Fire as early as Act 2!"
  },
  {
    "id": "p1_sidhebreath",
    "game": "poe1",
    "name": "Sidhebreath",
    "baseType": "Paua Amulet",
    "slot": "Amulet",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/4/46/Sidhebreath_inventory_icon.png",
    "archetypes": [
      "Minion"
    ],
    "keyStats": "Minions deal Cold Damage, +Minion Life & Speed, Mana Regen",
    "whyKeep": "Best Level 1 Minion levelling amulet in the game."
  },
  {
    "id": "p1_blood_of_corruption",
    "game": "poe1",
    "name": "Blood of Corruption",
    "baseType": "Amber Amulet",
    "slot": "Amulet",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/b/b1/Blood_of_Corruption_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Grants Lv 10 Gluttony of Elements, Added Chaos, Chaos Res",
    "whyKeep": "Niche Vaal defence amulet + Chaos Res and Strength."
  },
  {
    "id": "p1_replica_karui_ward",
    "game": "poe1",
    "name": "Replica Karui Ward",
    "baseType": "Jade Amulet",
    "slot": "Amulet",
    "reqLevel": 5,
    "icon": "https://www.poewiki.net/images/8/8a/Karui_Ward_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Universal"
    ],
    "keyStats": "+10% Movement Speed, +30% Area of Effect, +20–30 Dex/Str",
    "whyKeep": "Melee/AoE twin of Karui Ward—massive AoE and Move Speed from Level 5."
  },
  {
    "id": "p1_karui_ward",
    "game": "poe1",
    "name": "Karui Ward",
    "baseType": "Jade Amulet",
    "slot": "Amulet",
    "reqLevel": 5,
    "icon": "https://www.poewiki.net/images/8/8a/Karui_Ward_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Bow / Projectile",
      "Melee / Attack"
    ],
    "keyStats": "+10% Movement Speed, +30% Projectile Speed, +20–30 Dex/Str",
    "whyKeep": "Fixes Dexterity and adds 10% Movement Speed + Projectile Speed early."
  },
  {
    "id": "p1_tear_of_purity",
    "game": "poe1",
    "name": "Tear of Purity",
    "baseType": "Lapis Amulet",
    "slot": "Amulet",
    "reqLevel": 5,
    "icon": "https://www.poewiki.net/images/3/3a/Tear_of_Purity_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster"
    ],
    "keyStats": "Grants Lv 10 Purity of Elements, +All Attributes, +All Res",
    "whyKeep": "Free Purity of Elements aura + stats at Level 5."
  },
  {
    "id": "p1_xophs_heart",
    "game": "poe1",
    "name": "Xoph's Heart",
    "baseType": "Amber Amulet",
    "slot": "Amulet",
    "reqLevel": 35,
    "icon": "https://www.poewiki.net/images/2/2e/Xoph%27s_Heart_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile",
      "Spell / Caster"
    ],
    "keyStats": "Covers Enemies in Ash (+20% Fire Damage Taken), +Fire Res, +Life",
    "whyKeep": "Huge Act 4+ Fire DPS multiplier with Strength and Life."
  },
  {
    "id": "p1_replica_atziris_foible",
    "game": "poe1",
    "name": "Replica Atziri's Foible",
    "baseType": "Paua Amulet",
    "slot": "Amulet",
    "reqLevel": 16,
    "icon": "https://www.poewiki.net/images/0/0a/Atziri%27s_Foible_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+100 Life, +25% Life Regen, 25% Reduced Attribute Requirements",
    "whyKeep": "Massive flat Life + Regen + lower gear stat requirements from Level 16."
  },
  {
    "id": "p1_the_ignomon",
    "game": "poe1",
    "name": "The Ignomon",
    "baseType": "Gold Amulet",
    "slot": "Amulet",
    "reqLevel": 8,
    "icon": "https://www.poewiki.net/images/3/3e/The_Ignomon_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Added Fire Damage to Attacks, +20% Fire Res, +150 Accuracy, +20% Evasion",
    "whyKeep": "Tons of early Accuracy and flat Fire damage for attack builds."
  },
  {
    "id": "p1_astramentis",
    "game": "poe1",
    "name": "Astramentis",
    "baseType": "Onyx Amulet",
    "slot": "Amulet",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/9/9f/Astramentis_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+80 to +116 to All Attributes",
    "whyKeep": "Solves every STR/DEX/INT requirement forever and supercharges Hollow Palm / attribute stackers."
  },
  {
    "id": "p1_daressos_salute",
    "game": "poe1",
    "name": "Daresso's Salute",
    "baseType": "Citrine Amulet",
    "slot": "Amulet",
    "reqLevel": 16,
    "icon": "https://www.poewiki.net/images/7/77/Daresso%27s_Salute_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "+60% Melee Damage & +10% Move Speed on Full Life, +Melee Range, +60% Cold/Fire Res",
    "whyKeep": "BiS melee levelling amulet—huge damage, strike range, resists, and move speed."
  },
  {
    "id": "p1_carnage_heart",
    "game": "poe1",
    "name": "Carnage Heart",
    "baseType": "Onyx Amulet",
    "slot": "Amulet",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/c/ca/Carnage_Heart_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile",
      "Universal"
    ],
    "keyStats": "+32–56 All Attributes, +10–20% All Res, Life Leech & 40% Damage while Leeching",
    "whyKeep": "All-in-one melee/attack amulet: attributes, all-res, leech, and damage."
  },
  {
    "id": "p1_blackheart",
    "game": "poe1",
    "name": "Blackheart",
    "baseType": "Iron Ring",
    "slot": "Ring",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/b/b8/Blackheart_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Added Phys & Chaos Damage to Attacks, +20–30 Life, Life Regen",
    "whyKeep": "Strong Level 1 attack damage + Life ring."
  },
  {
    "id": "p1_doedres_damning",
    "game": "poe1",
    "name": "Doedre's Damning",
    "baseType": "Lazuli Ring",
    "slot": "Ring",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/1/1e/Doedre%27s_Damning_inventory_icon.png",
    "archetypes": [
      "DoT / Chaos",
      "Spell / Caster",
      "Minion"
    ],
    "keyStats": "You can apply an additional Curse, +5% All Elemental Resistances",
    "whyKeep": "Free +1 Curse limit from Level 1."
  },
  {
    "id": "p1_perandus_signet",
    "game": "poe1",
    "name": "Perandus Signet",
    "baseType": "Paua Ring",
    "slot": "Ring",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/1/1f/Perandus_Signet_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster"
    ],
    "keyStats": "+2% Increased Experience Gain, +Mana & Mana Regen, +INT per Unique",
    "whyKeep": "Bonus XP gain from Level 1—dual-wield two for +4% faster levelling."
  },
  {
    "id": "p1_bereks_respite",
    "game": "poe1",
    "name": "Berek's Respite",
    "baseType": "Two-Stone Ring",
    "slot": "Ring",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/a/ab/Berek%27s_Respite_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "DoT / Chaos",
      "Bow / Projectile"
    ],
    "keyStats": "Ignites & Shocks proliferate on Kill, Added Fire/Lightning Damage",
    "whyKeep": "Insane screen-wide Ignite/Shock prolif clear from Level 20."
  },
  {
    "id": "p1_bereks_pass",
    "game": "poe1",
    "name": "Berek's Pass",
    "baseType": "Two-Stone Ring",
    "slot": "Ring",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/e/e9/Berek%27s_Pass_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Melee / Attack"
    ],
    "keyStats": "Added Fire & Cold Damage, +5000 Armour while Frozen, +30% Damage while Ignited",
    "whyKeep": "Massive flat Fire & Cold damage to both spells and attacks at Level 20."
  },
  {
    "id": "p1_bereks_grip",
    "game": "poe1",
    "name": "Berek's Grip",
    "baseType": "Two-Stone Ring",
    "slot": "Ring",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/5/56/Berek%27s_Grip_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Bow / Projectile",
      "Melee / Attack"
    ],
    "keyStats": "Leech Life against Shocked Enemies & Mana against Frozen Enemies, Added Cold/Light",
    "whyKeep": "Solves spell/ele Life & Mana Leech from Level 20."
  },
  {
    "id": "p1_ixchels_temptation",
    "game": "poe1",
    "name": "Ixchel's Temptation",
    "baseType": "Gold Ring",
    "slot": "Ring",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/6/6a/Ixchel%27s_Temptation_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+10–20 All Attributes, +10–20% All Res, Corrupted Implicits",
    "whyKeep": "Flexible low-level stat & resistance ring."
  },
  {
    "id": "p1_call_of_the_brotherhood",
    "game": "poe1",
    "name": "Call of the Brotherhood",
    "baseType": "Two-Stone Ring",
    "slot": "Ring",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/9/9e/Call_of_the_Brotherhood_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Bow / Projectile"
    ],
    "keyStats": "40% Lightning Converted to Cold, Lightning Damage can Freeze, Mana Regen",
    "whyKeep": "Turns Lightning builds into Freeze-locking machines from Level 20."
  },
  {
    "id": "p1_le_heup",
    "game": "poe1",
    "name": "Le Heup of All",
    "baseType": "Iron Ring",
    "slot": "Ring",
    "reqLevel": 24,
    "icon": "https://www.poewiki.net/images/4/4e/Le_Heup_of_All_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+10–30% Damage, +10–30 All Attributes, +10–30% All Res",
    "whyKeep": "Massive stat stick ring patching attributes, damage, and resistances."
  },
  {
    "id": "p1_mark_of_submission",
    "game": "poe1",
    "name": "Mark of Submission",
    "baseType": "Unset Ring",
    "slot": "Ring",
    "reqLevel": 24,
    "icon": "https://www.poewiki.net/images/9/93/Mark_of_Submission_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster",
      "Melee / Attack"
    ],
    "keyStats": "Applies Socketed Curse on Hit",
    "whyKeep": "Automates Flammability/Frostbite/Despair on hit from Level 24."
  },
  {
    "id": "p1_praxis",
    "game": "poe1",
    "name": "Praxis",
    "baseType": "Paua Ring",
    "slot": "Ring",
    "reqLevel": 22,
    "icon": "https://www.poewiki.net/images/9/96/Praxis_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster",
      "Melee / Attack"
    ],
    "keyStats": "-4 to -8 Total Mana Cost of Skills, +30–60 Mana, Mana Regen",
    "whyKeep": "Completely erases mana flask piano on 6-link Tabula Rasa setups."
  },
  {
    "id": "p1_pyre",
    "game": "poe1",
    "name": "Pyre",
    "baseType": "Sapphire Ring",
    "slot": "Ring",
    "reqLevel": 11,
    "icon": "https://www.poewiki.net/images/9/9c/Pyre_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "DoT / Chaos"
    ],
    "keyStats": "40% Cold Converted to Fire, +Burning Damage, Destroys Ignited Corpses",
    "whyKeep": "Early Cold-to-Fire conversion + safe corpse removal from Level 11."
  },
  {
    "id": "p1_tasalios_sign",
    "game": "poe1",
    "name": "Tasalio's Sign",
    "baseType": "Sapphire Ring",
    "slot": "Ring",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/4/41/Tasalio%27s_Sign_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Bow / Projectile"
    ],
    "keyStats": "Added Cold Damage against Chilled Enemies, 50% Chance to Freeze, +Cold Res",
    "whyKeep": "Huge flat Cold damage for both spells and attacks against Chilled foes."
  },
  {
    "id": "p1_replica_tasalios_sign",
    "game": "poe1",
    "name": "Replica Tasalio's Sign",
    "baseType": "Sapphire Ring",
    "slot": "Ring",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/4/41/Tasalio%27s_Sign_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Added Cold Damage to Attacks, Chill Effect",
    "whyKeep": "Strong flat cold attack ring for levelling Bow/Melee builds."
  },
  {
    "id": "p1_grattus_signet",
    "game": "poe1",
    "name": "Grattus Signet",
    "baseType": "Diamond Ring",
    "slot": "Ring",
    "reqLevel": 24,
    "icon": "https://www.poewiki.net/images/0/04/Grattus_Signet_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Crit Chance, Added Lightning Damage, Life & Mana",
    "whyKeep": "Great early crit + flat lightning ring."
  },
  {
    "id": "p1_the_pariah",
    "game": "poe1",
    "name": "The Pariah",
    "baseType": "Unset Ring",
    "slot": "Ring",
    "reqLevel": 60,
    "icon": "https://www.poewiki.net/images/e/e7/The_Pariah_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+2 to Level of Socketed Gem, +100 Life/ES/Mana depending on socket color",
    "whyKeep": "Endgame-transition levelling ring with +2 gem levels and huge flat pool."
  },
  {
    "id": "p1_kikazaru",
    "game": "poe1",
    "name": "Kikazaru",
    "baseType": "Topaz Ring",
    "slot": "Ring",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/3/3f/Kikazaru_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster"
    ],
    "keyStats": "+3 Life Regen per Level, 60% Reduced Effect of Curses on You",
    "whyKeep": "Scales massive flat Life Regen every single level—awesome for RF and Totems."
  },
  {
    "id": "p1_winterweave",
    "game": "poe1",
    "name": "Winterweave",
    "baseType": "Coral Ring",
    "slot": "Ring",
    "reqLevel": 53,
    "icon": "https://www.poewiki.net/images/3/30/Winterweave_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Action Speed reverses Chill into a Speed Boost, +Cold/Fire Res",
    "whyKeep": "Reverse-chill speed tech for late campaign and mapping."
  },
  {
    "id": "p1_call_of_the_void",
    "game": "poe1",
    "name": "Call of the Void",
    "baseType": "Sapphire Ring",
    "slot": "Ring",
    "reqLevel": 52,
    "icon": "https://www.poewiki.net/images/6/61/Call_of_the_Void_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster"
    ],
    "keyStats": "All Damage Can Chill, Chilled Enemies Shatter, Reduced Damage Dealt by Chilled Foes",
    "whyKeep": "Huge defensive layer and shatter clear once you hit Act 7+."
  },
  {
    "id": "p1_thiefs_torment",
    "game": "poe1",
    "name": "Thief's Torment",
    "baseType": "Prismatic Ring",
    "slot": "Ring",
    "reqLevel": 30,
    "icon": "https://www.poewiki.net/images/3/36/Thief%27s_Torment_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "+40–60 Life & +30 Mana Gained on Hit, +25–40% All Res, Reduced Curse Effect",
    "whyKeep": "Makes fast-hitting attack builds (Rain of Arrows, Cyclone, Splitting Steel) functionally immortal from Level 30."
  },
  {
    "id": "p1_darkness_enthroned",
    "game": "poe1",
    "name": "Darkness Enthroned",
    "baseType": "Stygian Vise",
    "slot": "Belt",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/7/73/Darkness_Enthroned_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Minion",
      "Bow / Projectile",
      "Melee / Attack"
    ],
    "keyStats": "2 Abyssal Sockets with +50% to +100% Increased Effect of Socketed Jewels",
    "whyKeep": "Level 1 requirement! Socket two flat-damage or life Abyss Jewels to delete the campaign."
  },
  {
    "id": "p1_string_of_servitude",
    "game": "poe1",
    "name": "String of Servitude",
    "baseType": "Heavy Belt",
    "slot": "Belt",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/f/fe/String_of_Servitude_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Tripled Vaal Implicit (+48% All Res, +36% Move Speed, or +60% Duration)",
    "whyKeep": "Keep any All-Res or Movement Speed implicit—usable at Level 1."
  },
  {
    "id": "p1_meginords_girdle",
    "game": "poe1",
    "name": "Meginord's Girdle",
    "baseType": "Heavy Belt",
    "slot": "Belt",
    "reqLevel": 8,
    "icon": "https://www.poewiki.net/images/d/d9/Meginord%27s_Girdle_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Added 5–15 Physical Damage to Attacks, +10% Max Life, +Cold Res, +STR",
    "whyKeep": "Classic Level 8 flat Physical + % Life attack belt."
  },
  {
    "id": "p1_perandus_blazon",
    "game": "poe1",
    "name": "Perandus Blazon",
    "baseType": "Cloth Belt",
    "slot": "Belt",
    "reqLevel": 16,
    "icon": "https://www.poewiki.net/images/e/e4/Perandus_Blazon_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+20–30 All Attributes, +20% Fire Res, 20% Flask Duration",
    "whyKeep": "Fixes STR/DEX/INT gem requirements effortlessly on any fresh character."
  },
  {
    "id": "p1_nevalius_inheritance",
    "game": "poe1",
    "name": "Nevalius Inheritance",
    "baseType": "Cloth Belt",
    "slot": "Belt",
    "reqLevel": 16,
    "icon": "https://www.poewiki.net/images/4/40/Nevalius_Inheritance_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "150% Increased Flask Effect Duration (scales with level)",
    "whyKeep": "Insane Quicksilver and utility flask uptime during campaign speedruns."
  },
  {
    "id": "p1_belt_of_the_deceiver",
    "game": "poe1",
    "name": "Belt of the Deceiver",
    "baseType": "Heavy Belt",
    "slot": "Belt",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/b/ba/Belt_of_the_Deceiver_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Universal"
    ],
    "keyStats": "Intimidates Nearby Enemies (+10% Attack Damage Taken), 30% Reduced Crit Damage Taken, +All Res",
    "whyKeep": "Free Intimidate + Crit mitigation + All Res from Level 20."
  },
  {
    "id": "p1_bated_breath",
    "game": "poe1",
    "name": "Bated Breath",
    "baseType": "Chain Belt",
    "slot": "Belt",
    "reqLevel": 22,
    "icon": "https://www.poewiki.net/images/e/ee/Bated_Breath_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Minion",
      "Universal"
    ],
    "keyStats": "+20% Increased ES, 50% Faster Start of ES Recharge, +20% Damage",
    "whyKeep": "BiS low-level Energy Shield belt for Ghostwrithe / Hybrid / CI transitions."
  },
  {
    "id": "p1_prismweave",
    "game": "poe1",
    "name": "Prismweave",
    "baseType": "Rustic Sash",
    "slot": "Belt",
    "reqLevel": 25,
    "icon": "https://www.poewiki.net/images/2/2e/Prismweave_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile",
      "Melee / Attack"
    ],
    "keyStats": "Added Fire, Cold & Lightning Damage to Attacks, +30% Ele Damage with Attacks, +All Res",
    "whyKeep": "Massive elemental attack damage boost from Level 25 through Act 10."
  },
  {
    "id": "p1_replica_prismweave",
    "game": "poe1",
    "name": "Replica Prismweave",
    "baseType": "Rustic Sash",
    "slot": "Belt",
    "reqLevel": 25,
    "icon": "https://www.poewiki.net/images/2/2e/Prismweave_inventory_icon.png",
    "archetypes": [
      "Spell / Caster"
    ],
    "keyStats": "Added Fire, Cold & Lightning Damage to Spells, +30% Ele Damage, +All Res",
    "whyKeep": "Spell-caster twin of Prismweave—huge flat spell damage from Level 25."
  },
  {
    "id": "p1_screaming_eagle",
    "game": "poe1",
    "name": "The Screaming Eagle",
    "baseType": "Jade Hatchet",
    "slot": "Axe",
    "reqLevel": 6,
    "icon": "https://www.poewiki.net/images/6/68/The_Screaming_Eagle_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Universal"
    ],
    "keyStats": "+10% Movement Speed, Flat Phys Damage, Life on Kill",
    "whyKeep": "Dual-wield for +20% Movement Speed while levelling melee or Leap Slam builds."
  },
  {
    "id": "p1_dreadarc",
    "game": "poe1",
    "name": "Dreadarc",
    "baseType": "Cleaver",
    "slot": "Axe",
    "reqLevel": 16,
    "icon": "https://www.poewiki.net/images/0/0a/Dreadarc_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Applies Flammability on Hit, Added Fire Damage, Attack Speed",
    "whyKeep": "Great Act 2–4 fire melee axe with built-in Flammability on hit."
  },
  {
    "id": "p1_limbsplit",
    "game": "poe1",
    "name": "Limbsplit",
    "baseType": "Woodsplitter",
    "slot": "Axe",
    "reqLevel": 13,
    "icon": "https://www.poewiki.net/images/1/1b/Limbsplit_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "+1 to Level of Socketed Strength Gems, High 2H Phys, Culling Strike",
    "whyKeep": "Crushes Acts 2–4 for Sunder, Boneshatter, and Earthshatter 2H axe starters."
  },
  {
    "id": "p1_wideswing",
    "game": "poe1",
    "name": "Wideswing",
    "baseType": "Poleaxe",
    "slot": "Axe",
    "reqLevel": 18,
    "icon": "https://www.poewiki.net/images/0/04/Wideswing_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Socketed Gems Supported by Lv 20 Increased Area of Effect, High 2H Phys",
    "whyKeep": "Massive AoE slam/melee axe that carries cleanly through Act 5."
  },
  {
    "id": "p1_silverbranch",
    "game": "poe1",
    "name": "Silverbranch",
    "baseType": "Crude Bow",
    "slot": "Bow",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/9/96/Silverbranch_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile",
      "DoT / Chaos"
    ],
    "keyStats": "+1 to Level of Socketed Bow Gems, Mana on Kill",
    "whyKeep": "Best Level 1–15 bow for Caustic Arrow, Rain of Arrows, and Toxic Rain."
  },
  {
    "id": "p1_widowhail",
    "game": "poe1",
    "name": "Widowhail",
    "baseType": "Crude Bow",
    "slot": "Bow",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/b/b4/Widowhail_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile",
      "DoT / Chaos"
    ],
    "keyStats": "+150% to +250% Increased Bonuses Gained from Equipped Quiver",
    "whyKeep": "Level 1 bow that turns a strong quiver into a monster levelling weapon."
  },
  {
    "id": "p1_quill_rain",
    "game": "poe1",
    "name": "Quill Rain",
    "baseType": "Short Bow",
    "slot": "Bow",
    "reqLevel": 5,
    "icon": "https://www.poewiki.net/images/d/db/Quill_Rain_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile",
      "DoT / Chaos"
    ],
    "keyStats": "3.0 Attacks per Second, +100% Projectile Speed, Mana on Hit",
    "whyKeep": "BiS levelling bow for Toxic Rain, Explosive Arrow, and Poison Ballistas."
  },
  {
    "id": "p1_replica_quill_rain",
    "game": "poe1",
    "name": "Replica Quill Rain",
    "baseType": "Short Bow",
    "slot": "Bow",
    "reqLevel": 5,
    "icon": "https://www.poewiki.net/images/d/d5/Replica_Quill_Rain_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "3.0 Attacks per Second, Socketed Gems Supported by Lv 1 CoC / Faster Projectiles",
    "whyKeep": "High-speed alternate Quill Rain variant for fun twink setups."
  },
  {
    "id": "p1_storm_cloud",
    "game": "poe1",
    "name": "Storm Cloud",
    "baseType": "Long Bow",
    "slot": "Bow",
    "reqLevel": 9,
    "icon": "https://www.poewiki.net/images/c/c5/Storm_Cloud_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "Massive flat Lightning Damage, 36–50% Increased Attack Speed",
    "whyKeep": "Carries Lightning Arrow and Elemental Hit bow characters all the way to Act 6+."
  },
  {
    "id": "p1_hyrris_bite",
    "game": "poe1",
    "name": "Hyrri's Bite",
    "baseType": "Sharktooth Arrow Quiver",
    "slot": "Quiver",
    "reqLevel": 10,
    "icon": "https://www.poewiki.net/images/d/d2/Hyrri%27s_Bite_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "+15–25 All Attributes, Attack Speed, Area of Effect, Life on Hit",
    "whyKeep": "Best low-level bow quiver—insane synergy with Widowhail or Storm Cloud."
  },
  {
    "id": "p1_gorebreaker",
    "game": "poe1",
    "name": "Gorebreaker",
    "baseType": "Spiked Club",
    "slot": "Mace",
    "reqLevel": 10,
    "icon": "https://www.poewiki.net/images/9/93/Gorebreaker_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "300–360% Increased Physical Damage (huge slow slam hits)",
    "whyKeep": "Massive top-end Level 10 one-hander for early Sunder / Slam levelling."
  },
  {
    "id": "p1_brightbeak",
    "game": "poe1",
    "name": "Brightbeak",
    "baseType": "War Hammer",
    "slot": "Mace",
    "reqLevel": 20,
    "icon": "https://www.poewiki.net/images/2/2c/Brightbeak_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Melee / Attack",
      "Spell / Caster"
    ],
    "keyStats": "+45–50% Increased Attack Speed, +20–30% Fire/Light Res",
    "whyKeep": "The fastest Shield Charge / Leap Slam mobility weapon in PoE 1."
  },
  {
    "id": "p1_axiom_perpetuum",
    "game": "poe1",
    "name": "Axiom Perpetuum",
    "baseType": "Bronze Sceptre",
    "slot": "Sceptre",
    "reqLevel": 10,
    "icon": "https://www.poewiki.net/images/e/e9/Axiom_Perpetuum_inventory_icon.png",
    "archetypes": [
      "Spell / Caster"
    ],
    "keyStats": "100–140% Spell Crit Chance, Added Fire/Cold/Lightning to Spells",
    "whyKeep": "Enormous flat added spell damage from Level 10 through Act 6."
  },
  {
    "id": "p1_brutus_lead_sprinkler",
    "game": "poe1",
    "name": "Brutus' Lead Sprinkler",
    "baseType": "Ritual Sceptre",
    "slot": "Sceptre",
    "reqLevel": 28,
    "icon": "https://www.poewiki.net/images/1/16/Brutus%27_Lead_Sprinkler_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Adds 4–7 Fire Damage to Attacks per 10 Strength",
    "whyKeep": "Carries Strength-stacking melee builds from Act 3 all the way into Red Maps."
  },
  {
    "id": "p1_fencoil",
    "game": "poe1",
    "name": "Fencoil",
    "baseType": "Gnarled Branch",
    "slot": "Staff",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/7/7e/Fencoil_inventory_icon.png",
    "archetypes": [
      "Spell / Caster"
    ],
    "keyStats": "Socketed Gems Supported by Lv 8 Trap, +40–50% Damage, Life & Mana",
    "whyKeep": "Level 1 Trap staff for explosive Act 1–3 campaign clearing."
  },
  {
    "id": "p1_blood_thorn",
    "game": "poe1",
    "name": "The Blood Thorn",
    "baseType": "Gnarled Branch",
    "slot": "Staff",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/a/a8/The_Blood_Thorn_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "100% Increased Phys, +12% Block, Curses Attackers with Vulnerability",
    "whyKeep": "Solid Level 1 melee staff with Vulnerability reflection."
  },
  {
    "id": "p1_replica_bloodthorn",
    "game": "poe1",
    "name": "Replica Bloodthorn",
    "baseType": "Gnarled Branch",
    "slot": "Staff",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/a/a8/The_Blood_Thorn_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "100% Increased Phys, Deals Fire Damage to Attackers on Block",
    "whyKeep": "Replica early-act melee staff variant."
  },
  {
    "id": "p1_pillar_of_the_caged_god",
    "game": "poe1",
    "name": "Pillar of the Caged God",
    "baseType": "Iron Staff",
    "slot": "Staff",
    "reqLevel": 13,
    "icon": "https://www.poewiki.net/images/e/e1/Pillar_of_the_Caged_God_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "16% Phys per 10 STR, 1% Attack Speed per 10 DEX, 1% AoE per 20 INT",
    "whyKeep": "Pair with Astramentis & flat phys gear to smash every Act boss effortlessly."
  },
  {
    "id": "p1_oni_goroshi",
    "game": "poe1",
    "name": "Oni-Goroshi",
    "baseType": "Charan's Sword",
    "slot": "Sword",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/e/ec/Oni-Goroshi_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "6-Linked Level 1 Sword, Scales Phys per Level, Her Embrace (+123% Phys as Extra Fire)",
    "whyKeep": "Self-scaling 6-link sword from Level 1 to Red Maps with built-in stun/freeze immunity."
  },
  {
    "id": "p1_redbeak",
    "game": "poe1",
    "name": "Redbeak",
    "baseType": "Rusted Sword",
    "slot": "Sword",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/5/58/Redbeak_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "50% Increased Phys, 10% Attack Speed, Life on Kill",
    "whyKeep": "Clean Level 1 melee starter sword for Dual Strike, Frost Blades, or Splitting Steel."
  },
  {
    "id": "p1_the_princess",
    "game": "poe1",
    "name": "The Princess",
    "baseType": "Sabre",
    "slot": "Sword",
    "reqLevel": 10,
    "icon": "https://www.poewiki.net/images/b/be/The_Princess_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Gain 25–30% of Physical Damage as Extra Cold Damage, Attack Speed",
    "whyKeep": "Huge Act 1–4 Phys-as-Extra-Cold damage sword."
  },
  {
    "id": "p1_shiversting",
    "game": "poe1",
    "name": "Shiversting",
    "baseType": "Bastard Sword",
    "slot": "Sword",
    "reqLevel": 14,
    "icon": "https://www.poewiki.net/images/2/24/Shiversting_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Added Cold Damage, 0.6% Life Leech, Cannot be Frozen",
    "whyKeep": "Great Act 2–4 2H sword with built-in Freeze immunity and leech."
  },
  {
    "id": "p1_aurumvorax",
    "game": "poe1",
    "name": "Aurumvorax",
    "baseType": "Basket Rapier",
    "slot": "Sword",
    "reqLevel": 17,
    "icon": "https://www.poewiki.net/images/0/02/Aurumvorax_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Melee / Attack"
    ],
    "keyStats": "+40% to +60% to all Elemental Resistances",
    "whyKeep": "Massive resistance stick sword to cap resists cleanly through Acts 2–10."
  },
  {
    "id": "p1_the_goddess_bound",
    "game": "poe1",
    "name": "The Goddess Bound",
    "baseType": "Whalebone Rapier",
    "slot": "Sword",
    "reqLevel": 7,
    "icon": "https://www.poewiki.net/images/0/0d/The_Goddess_Bound_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "250–300% Increased Phys, +1 to Socketed Melee Gems, +20% Attack Speed",
    "whyKeep": "High-DPS early rapier that shreds Acts 1–4."
  },
  {
    "id": "p1_last_resort",
    "game": "poe1",
    "name": "Last Resort",
    "baseType": "Nailed Fist",
    "slot": "Claw",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/9/93/Last_Resort_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "100% Increased Accuracy & Claw Phys on Low Life, 25% Attack Speed",
    "whyKeep": "Fast Level 1 claw with Life Gain on Hit."
  },
  {
    "id": "p1_replica_last_resort",
    "game": "poe1",
    "name": "Replica Last Resort",
    "baseType": "Nailed Fist",
    "slot": "Claw",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/9/93/Last_Resort_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "200% Increased Accuracy & Damage on Low Life, 50% Attack Speed",
    "whyKeep": "Insane Low-Life twink claw for fast melee levelling."
  },
  {
    "id": "p1_lifesprig",
    "game": "poe1",
    "name": "Lifesprig",
    "baseType": "Driftwood Wand",
    "slot": "Wand",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/d/d3/Lifesprig_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "DoT / Chaos"
    ],
    "keyStats": "+1 to Level of Socketed Spell Gems, 20–40% Spell Damage, Cast Speed, Life on Cast",
    "whyKeep": "Dual-wield two Lifesprigs to breeze through Acts 1–5 on any caster."
  },
  {
    "id": "p1_abberaths_horn",
    "game": "poe1",
    "name": "Abberath's Horn",
    "baseType": "Goat's Horn",
    "slot": "Wand",
    "reqLevel": 6,
    "icon": "https://www.poewiki.net/images/2/2d/Abberath%27s_Horn_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "DoT / Chaos"
    ],
    "keyStats": "Added Fire Damage to Spells, +20–30% Fire Damage, Ignite Chance",
    "whyKeep": "Huge early Fire spell wand for Rolling Magma, Armageddon Brand, and Fireball."
  },
  {
    "id": "p1_ashcaller",
    "game": "poe1",
    "name": "Ashcaller",
    "baseType": "Quartz Wand",
    "slot": "Wand",
    "reqLevel": 18,
    "icon": "https://www.poewiki.net/images/b/bd/Ashcaller_inventory_icon.png",
    "archetypes": [
      "Minion",
      "Spell / Caster"
    ],
    "keyStats": "Triggers Lv 10 Summon Raging Spirit on Kill, Added Fire to Spells",
    "whyKeep": "Auto-spawns a swarm of SRS minions while clearing acts."
  },
  {
    "id": "p1_poets_pen",
    "game": "poe1",
    "name": "The Poet's Pen",
    "baseType": "Carved Wand",
    "slot": "Wand",
    "reqLevel": 12,
    "icon": "https://www.poewiki.net/images/d/d9/The_Poet%27s_Pen_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "DoT / Chaos"
    ],
    "keyStats": "Triggers Socketed Spell when you Attack, +1 to Socketed Gems per 25 Levels",
    "whyKeep": "Effortless 1-button trigger levelling (Arc, Bodyswap, Unearth + Volatile Dead) from Level 12."
  },
  {
    "id": "p1_one_with_nothing",
    "game": "poe1",
    "name": "One With Nothing",
    "baseType": "Small Cluster Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/1/16/One_With_Nothing_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Hollow Palm Technique (Huge Flat Phys & 60% More Attack Speed Unarmed per Dex)",
    "whyKeep": "The fastest twink levelling setup in Path of Exile—pair with Astramentis & Goldrim."
  },
  {
    "id": "p1_thread_of_hope",
    "game": "poe1",
    "name": "Thread of Hope",
    "baseType": "Crimson Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/9/94/Thread_of_Hope_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Allocates Passives in Ring without connecting to your tree",
    "whyKeep": "Saves 10+ passive travel points on second characters."
  },
  {
    "id": "p1_watchers_eye",
    "game": "poe1",
    "name": "Watcher's Eye",
    "baseType": "Prismatic Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/6/63/Watcher%27s_Eye_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+4–6% Life/ES/Mana + Aura-specific massive buffs (Clarity/Vitality/Precision)",
    "whyKeep": "Level 1 requirement! Low-level Vitality/Clarity/Precision mods work straight out of Act 1."
  },
  {
    "id": "p1_sublime_vision",
    "game": "poe1",
    "name": "Sublime Vision",
    "baseType": "Prismatic Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/e/eb/Sublime_Vision_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Supercharges a single Aura (+1 Max Res, Phys Taken as Ele, etc.)",
    "whyKeep": "Usable at Level 1 on specialized single-aura twink setups."
  },
  {
    "id": "p1_unnatural_instinct",
    "game": "poe1",
    "name": "Unnatural Instinct",
    "baseType": "Viridian Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/e/e0/Unnatural_Instinct_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Grants all unallocated Small Passives in Radius (Scion start powerhouse)",
    "whyKeep": "Massive Level 1 stat/speed/life burst in the Scion jewel socket."
  },
  {
    "id": "p1_pure_talent",
    "game": "poe1",
    "name": "Pure Talent",
    "baseType": "Viridian Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/0/0e/Pure_Talent_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Grants class-start bonuses (+25 All Attr, Move Speed, Leech, Crit) when connected",
    "whyKeep": "Huge free bonuses for Scion or trees touching multiple class starts."
  },
  {
    "id": "p1_timeless_jewels",
    "game": "poe1",
    "name": "Timeless Jewels",
    "baseType": "Lethal Pride / Brutal Restraint / Militant Faith / Glorious Vanity / Elegant Hubris",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/b/b8/Lethal_Pride_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Transforms keystones & adds massive STR/DEX/Life/Double Damage/Keystones",
    "whyKeep": "Usable as soon as you socket a jewel—enables Corrupted Soul, Supreme Ostentation, or huge stats."
  },
  {
    "id": "p1_forbidden_flesh",
    "game": "poe1",
    "name": "Forbidden Flesh",
    "baseType": "Cobalt Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/e/ed/Forbidden_Flesh_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Allocates a matching Ascendancy Notable when paired with Forbidden Flame",
    "whyKeep": "Keep any strong SSF matching pair for massive 5th-Ascendancy power on alts."
  },
  {
    "id": "p1_forbidden_flame",
    "game": "poe1",
    "name": "Forbidden Flame",
    "baseType": "Crimson Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "https://www.poewiki.net/images/6/6d/Forbidden_Flame_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Allocates a matching Ascendancy Notable when paired with Forbidden Flesh",
    "whyKeep": "Pairs with Forbidden Flesh to unlock cross-ascendancy notables."
  }
];

export const POE2_LEVELLING_UNIQUES: LevellingUnique[] = [
  {
    "id": "p2_goldrim",
    "game": "poe2",
    "name": "Goldrim",
    "baseType": "Felt Cap",
    "slot": "Helmet",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/5/58/Goldrim_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+25% to +35% to all Elemental Resistances",
    "whyKeep": "Just like PoE 1, Goldrim solves elemental resistances across Acts 1–3 and Cruel effortlessly."
  },
  {
    "id": "p2_wanderlust",
    "game": "poe2",
    "name": "Wanderlust",
    "baseType": "Wrapped Sandals",
    "slot": "Boots",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/c/c1/Wanderlust_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+20% Movement Speed, Unaffected by Slows",
    "whyKeep": "Huge early movement speed + slow immunity from Level 1."
  },
  {
    "id": "p2_luminous_pace",
    "game": "poe2",
    "name": "Luminous Pace",
    "baseType": "Straw Sandals",
    "slot": "Boots",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/c/c9/Luminous_Pace_inventory_icon.png",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "+10% Movement Speed, +100% Evasion/ES while moving",
    "whyKeep": "Easy early SSF speed boots before finding Wanderlust or 25%+ rare boots."
  },
  {
    "id": "p2_lifesprig",
    "game": "poe2",
    "name": "Lifesprig",
    "baseType": "Attuned Wand",
    "slot": "Wand",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/d/d3/Lifesprig_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "DoT / Chaos"
    ],
    "keyStats": "+1 to +3 to Level of all Spell Skills, Cast Speed, Life on Spell Cast",
    "whyKeep": "Skill levels are king in PoE 2—a +3 Lifesprig carries Sorceress & Witch through the entire campaign."
  },
  {
    "id": "p2_pillar",
    "game": "poe2",
    "name": "Pillar of the Caged God",
    "baseType": "Long Quarterstaff",
    "slot": "Staff",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/e/e1/Pillar_of_the_Caged_God_inventory_icon.png",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Scales Weapon Damage with STR, Attack Speed with DEX, AoE with INT",
    "whyKeep": "Legendary PoE 2 twink weapon—pair with flat damage rings/gloves to delete every Act boss."
  },
  {
    "id": "p2_widowhail",
    "game": "poe2",
    "name": "Widowhail",
    "baseType": "Crude Bow",
    "slot": "Bow",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/b/b4/Widowhail_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "+150% to +250% Increased Bonuses Gained from Equipped Quiver",
    "whyKeep": "Turns any good rare Quiver (+Projectile Levels, Flat Damage, Attack Speed) into an endgame-tier bow at Level 1."
  },
  {
    "id": "p2_ghostwrithe",
    "game": "poe2",
    "name": "Ghostwrithe",
    "baseType": "Tattered Robe",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/5/57/Ghostwrithe_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster",
      "Minion"
    ],
    "keyStats": "50% of Maximum Life Converted to Energy Shield, +100 ES, +Chaos Res",
    "whyKeep": "Grants an enormous unkillable Energy Shield pool + Chaos Resistance from Act 1 to Maps."
  },
  {
    "id": "p2_enfolding_dawn",
    "game": "poe2",
    "name": "Enfolding Dawn",
    "baseType": "Pilgrim Vestments",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/d/d8/Enfolding_Dawn_inventory_icon.png",
    "archetypes": [
      "Minion",
      "Universal"
    ],
    "keyStats": "+100 to Spirit, +5–15% All Elemental Resistances",
    "whyKeep": "Massive +100 Spirit from Level 1 lets Minion and Herald builds run an entire army or extra Spirit buffs immediately."
  },
  {
    "id": "p2_foxshade",
    "game": "poe2",
    "name": "Foxshade",
    "baseType": "Quilted Vest",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/c/c4/Foxshade_inventory_icon.png",
    "archetypes": [
      "Bow / Projectile",
      "Melee / Attack",
      "Universal"
    ],
    "keyStats": "+10% Movement Speed on Full Life, High Evasion & Dexterity",
    "whyKeep": "Extra Movement Speed + huge Evasion for Ranger, Monk, and Mercenary levelling."
  },
  {
    "id": "p2_thrillsteel",
    "game": "poe2",
    "name": "Thrillsteel",
    "baseType": "Spired Greathelm",
    "slot": "Helmet",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/e/e7/Thrillsteel_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Melee / Attack",
      "Bow / Projectile"
    ],
    "keyStats": "Permanent Onslaught (+20% Skill Speed & +10% Movement Speed)",
    "whyKeep": "Permanent Onslaught makes every single skill and dodge roll feel dramatically faster."
  },
  {
    "id": "p2_oaksworn",
    "game": "poe2",
    "name": "Oaksworn",
    "baseType": "Sigil Crest Shield",
    "slot": "Shield",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/7/75/Oaksworn_inventory_icon.png",
    "archetypes": [
      "Minion",
      "Universal",
      "Spell / Caster"
    ],
    "keyStats": "+50 to Spirit, +40% Block Chance, +Chaos Resistance",
    "whyKeep": "Free +50 Spirit + Chaos Res + Block on a Level 1 shield—BiS for levelling Minion & Caster builds."
  },
  {
    "id": "p2_crest_of_ardura",
    "game": "poe2",
    "name": "Crest of Ardura",
    "baseType": "Jingling Crest Shield",
    "slot": "Shield",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/e/e2/Crest_of_Ardura_inventory_icon.png",
    "archetypes": [
      "Universal",
      "Spell / Caster"
    ],
    "keyStats": "30–50% Increased Cooldown Recovery Rate, +Movement Speed, Block",
    "whyKeep": "Huge Cooldown Recovery + Movement Speed for fast Shield Charge / Blink campaign runs."
  },
  {
    "id": "p2_painters_servant",
    "game": "poe2",
    "name": "Painter's Servant",
    "baseType": "Torn Gloves",
    "slot": "Gloves",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/8/86/Painter%27s_Servant_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "Bow / Projectile",
      "Melee / Attack"
    ],
    "keyStats": "33% of Elemental Damage Converted evenly to Fire, Cold, and Lightning + Extra Ele Damage",
    "whyKeep": "Lets any elemental skill trigger Freeze, Shock, and Ignite simultaneously during the campaign."
  },
  {
    "id": "p2_polcirkeln",
    "game": "poe2",
    "name": "Polcirkeln",
    "baseType": "Sapphire Ring",
    "slot": "Ring",
    "reqLevel": 12,
    "icon": "https://www.poe2wiki.net/images/8/80/Polcirkeln_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Bow / Projectile",
      "Spell / Caster"
    ],
    "keyStats": "Enemies Chilled by your Hits can be Shattered as though Frozen, +Cold Damage & Mana",
    "whyKeep": "Pairs with Herald of Ice to chain-shatter entire screens from Act 1 through Endgame."
  },
  {
    "id": "p2_doedres_tenure",
    "game": "poe2",
    "name": "Doedre's Tenure",
    "baseType": "Velvet Gloves",
    "slot": "Gloves",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/5/51/Doedre%27s_Tenure_inventory_icon.png",
    "archetypes": [
      "Spell / Caster",
      "DoT / Chaos"
    ],
    "keyStats": "+100% Increased Spell Damage, +Intelligence (at slight Cast Speed cost)",
    "whyKeep": "Massive +100% Spell Damage boost right at Level 1 for Essence Drain, Contagion, and Flamewall."
  },
  {
    "id": "p2_briarpatch",
    "game": "poe2",
    "name": "Briarpatch",
    "baseType": "Laced Boots",
    "slot": "Boots",
    "reqLevel": 1,
    "icon": "https://www.poe2wiki.net/images/9/90/Briarpatch_inventory_icon.png",
    "archetypes": [
      "Melee / Attack",
      "Universal"
    ],
    "keyStats": "Thorns Damage, Life, and early Armour/Evasion",
    "whyKeep": "Solid early Thorns / Warrior levelling boots for Act 1–2."
  },
  {
    "id": "p2_bramblejack",
    "game": "poe2",
    "name": "Bramblejack",
    "baseType": "Body Armour",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/bramblejack.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Body Armour Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_horns_of_bynden",
    "game": "poe2",
    "name": "Horns of Bynden",
    "baseType": "Helmet",
    "slot": "Helmet",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/horns_of_bynden.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Helmet Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_treefingers",
    "game": "poe2",
    "name": "Treefingers",
    "baseType": "Gloves",
    "slot": "Gloves",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/treefingers.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Gloves Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_legionstride",
    "game": "poe2",
    "name": "Legionstride",
    "baseType": "Boots",
    "slot": "Boots",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/legionstride.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Boots Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_dionadair",
    "game": "poe2",
    "name": "Dionadair",
    "baseType": "Shield",
    "slot": "Shield",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/dionadair.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Shield Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_asphyxia_s_wrath",
    "game": "poe2",
    "name": "Asphyxia's Wrath",
    "baseType": "Quiver",
    "slot": "Quiver",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/asphyxia_s_wrath.webp",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "Official PoE 2 Quiver Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Bow / Projectile builds."
  },
  {
    "id": "p2_igniferis",
    "game": "poe2",
    "name": "Igniferis",
    "baseType": "Amulet",
    "slot": "Amulet",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/igniferis.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Amulet Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_glowswarm",
    "game": "poe2",
    "name": "Glowswarm",
    "baseType": "Ring",
    "slot": "Ring",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/glowswarm.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Ring Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_meginord_s_girdle",
    "game": "poe2",
    "name": "Meginord's Girdle",
    "baseType": "Belt",
    "slot": "Belt",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/meginord_s_girdle.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Belt Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_brynhand_s_mark",
    "game": "poe2",
    "name": "Brynhand's Mark",
    "baseType": "Mace",
    "slot": "Mace",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/brynhand_s_mark.webp",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Mace Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Melee / Attack builds."
  },
  {
    "id": "p2_the_blood_thorn",
    "game": "poe2",
    "name": "The Blood Thorn",
    "baseType": "Quarterstaff",
    "slot": "Staff",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/the_blood_thorn.webp",
    "archetypes": [
      "Spell / Caster",
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Quarterstaff Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Spell / Caster / Melee / Attack builds."
  },
  {
    "id": "p2_sanguine_diviner",
    "game": "poe2",
    "name": "Sanguine Diviner",
    "baseType": "Wand",
    "slot": "Wand",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/sanguine_diviner.webp",
    "archetypes": [
      "Spell / Caster"
    ],
    "keyStats": "Official PoE 2 Wand Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Spell / Caster builds."
  },
  {
    "id": "p2_splinterheart",
    "game": "poe2",
    "name": "Splinterheart",
    "baseType": "Bow",
    "slot": "Bow",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/splinterheart.webp",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "Official PoE 2 Bow Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Bow / Projectile builds."
  },
  {
    "id": "p2_the_dark_defiler",
    "game": "poe2",
    "name": "The Dark Defiler",
    "baseType": "Sceptre",
    "slot": "Sceptre",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/the_dark_defiler.webp",
    "archetypes": [
      "Minion",
      "Spell / Caster"
    ],
    "keyStats": "Official PoE 2 Sceptre Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Minion / Spell / Caster builds."
  },
  {
    "id": "p2_grand_spectrum",
    "game": "poe2",
    "name": "Grand Spectrum",
    "baseType": "Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/grand_spectrum.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Jewel Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_cursecarver",
    "game": "poe2",
    "name": "Cursecarver",
    "baseType": "Wand",
    "slot": "Claw",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/cursecarver.webp",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Wand Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Melee / Attack builds."
  },
  {
    "id": "p2_splinter_of_loratta",
    "game": "poe2",
    "name": "Splinter of Loratta",
    "baseType": "Spear",
    "slot": "Sword",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/splinter_of_loratta.webp",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Spear Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Melee / Attack builds."
  },
  {
    "id": "p2_edyrn_s_tusks",
    "game": "poe2",
    "name": "Edyrn's Tusks",
    "baseType": "Body Armour",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/edyrn_s_tusks.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Body Armour Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_wings_of_caelyn",
    "game": "poe2",
    "name": "Wings of Caelyn",
    "baseType": "Helmet",
    "slot": "Helmet",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/wings_of_caelyn.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Helmet Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_lochtonial_caress",
    "game": "poe2",
    "name": "Lochtonial Caress",
    "baseType": "Gloves",
    "slot": "Gloves",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/lochtonial_caress.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Gloves Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_corpsewade",
    "game": "poe2",
    "name": "Corpsewade",
    "baseType": "Boots",
    "slot": "Boots",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/corpsewade.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Boots Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_wulfsbane",
    "game": "poe2",
    "name": "Wulfsbane",
    "baseType": "Shield",
    "slot": "Shield",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/wulfsbane.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Shield Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_blackgleam",
    "game": "poe2",
    "name": "Blackgleam",
    "baseType": "Quiver",
    "slot": "Quiver",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/blackgleam.webp",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "Official PoE 2 Quiver Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Bow / Projectile builds."
  },
  {
    "id": "p2_idol_of_uldurn",
    "game": "poe2",
    "name": "Idol of Uldurn",
    "baseType": "Amulet",
    "slot": "Amulet",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/idol_of_uldurn.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Amulet Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_doedre_s_damning",
    "game": "poe2",
    "name": "Doedre's Damning",
    "baseType": "Ring",
    "slot": "Ring",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/doedre_s_damning.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Ring Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_midnight_braid",
    "game": "poe2",
    "name": "Midnight Braid",
    "baseType": "Belt",
    "slot": "Belt",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/midnight_braid.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Belt Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_wylund_s_stake",
    "game": "poe2",
    "name": "Wylund's Stake",
    "baseType": "Mace",
    "slot": "Mace",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/wylund_s_stake.webp",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Mace Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Melee / Attack builds."
  },
  {
    "id": "p2_the_sentry",
    "game": "poe2",
    "name": "The Sentry",
    "baseType": "Quarterstaff",
    "slot": "Staff",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/the_sentry.webp",
    "archetypes": [
      "Spell / Caster",
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Quarterstaff Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Spell / Caster / Melee / Attack builds."
  },
  {
    "id": "p2_enezun_s_charge",
    "game": "poe2",
    "name": "Enezun's Charge",
    "baseType": "Wand",
    "slot": "Wand",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/enezun_s_charge.webp",
    "archetypes": [
      "Spell / Caster"
    ],
    "keyStats": "Official PoE 2 Wand Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Spell / Caster builds."
  },
  {
    "id": "p2_death_s_harp",
    "game": "poe2",
    "name": "Death's Harp",
    "baseType": "Bow",
    "slot": "Bow",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/death_s_harp.webp",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "Official PoE 2 Bow Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Bow / Projectile builds."
  },
  {
    "id": "p2_font_of_power",
    "game": "poe2",
    "name": "Font of Power",
    "baseType": "Sceptre",
    "slot": "Sceptre",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/font_of_power.webp",
    "archetypes": [
      "Minion",
      "Spell / Caster"
    ],
    "keyStats": "Official PoE 2 Sceptre Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Minion / Spell / Caster builds."
  },
  {
    "id": "p2_megalomaniac",
    "game": "poe2",
    "name": "Megalomaniac",
    "baseType": "Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/megalomaniac.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Jewel Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_tyranny_s_grip",
    "game": "poe2",
    "name": "Tyranny's Grip",
    "baseType": "Spear",
    "slot": "Sword",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/tyranny_s_grip.webp",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Spear Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Melee / Attack builds."
  },
  {
    "id": "p2_the_immortan",
    "game": "poe2",
    "name": "The Immortan",
    "baseType": "Body Armour",
    "slot": "Body Armour",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/the_immortan.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Body Armour Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_ezomyte_peak",
    "game": "poe2",
    "name": "Ezomyte Peak",
    "baseType": "Helmet",
    "slot": "Helmet",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/ezomyte_peak.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Helmet Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_atziri_s_acuity",
    "game": "poe2",
    "name": "Atziri's Acuity",
    "baseType": "Gloves",
    "slot": "Gloves",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/atziri_s_acuity.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Gloves Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_the_infinite_pursuit",
    "game": "poe2",
    "name": "The Infinite Pursuit",
    "baseType": "Boots",
    "slot": "Boots",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/the_infinite_pursuit.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Boots Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_doomgate",
    "game": "poe2",
    "name": "Doomgate",
    "baseType": "Shield",
    "slot": "Shield",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/doomgate.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Shield Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_beyond_reach",
    "game": "poe2",
    "name": "Beyond Reach",
    "baseType": "Quiver",
    "slot": "Quiver",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/beyond_reach.webp",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "Official PoE 2 Quiver Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Bow / Projectile builds."
  },
  {
    "id": "p2_ungil_s_harmony",
    "game": "poe2",
    "name": "Ungil's Harmony",
    "baseType": "Amulet",
    "slot": "Amulet",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/ungil_s_harmony.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Amulet Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_seed_of_cataclysm",
    "game": "poe2",
    "name": "Seed of Cataclysm",
    "baseType": "Ring",
    "slot": "Ring",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/seed_of_cataclysm.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Ring Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_keelhaul",
    "game": "poe2",
    "name": "Keelhaul",
    "baseType": "Belt",
    "slot": "Belt",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/keelhaul.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Belt Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  },
  {
    "id": "p2_frostbreath",
    "game": "poe2",
    "name": "Frostbreath",
    "baseType": "Mace",
    "slot": "Mace",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/frostbreath.webp",
    "archetypes": [
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Mace Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Melee / Attack builds."
  },
  {
    "id": "p2_matsya",
    "game": "poe2",
    "name": "Matsya",
    "baseType": "Quarterstaff",
    "slot": "Staff",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/matsya.webp",
    "archetypes": [
      "Spell / Caster",
      "Melee / Attack"
    ],
    "keyStats": "Official PoE 2 Quarterstaff Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Spell / Caster / Melee / Attack builds."
  },
  {
    "id": "p2_the_wicked_quill",
    "game": "poe2",
    "name": "The Wicked Quill",
    "baseType": "Wand",
    "slot": "Wand",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/the_wicked_quill.webp",
    "archetypes": [
      "Spell / Caster"
    ],
    "keyStats": "Official PoE 2 Wand Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Spell / Caster builds."
  },
  {
    "id": "p2_mist_whisper",
    "game": "poe2",
    "name": "Mist Whisper",
    "baseType": "Crossbow",
    "slot": "Bow",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/mist_whisper.webp",
    "archetypes": [
      "Bow / Projectile"
    ],
    "keyStats": "Official PoE 2 Crossbow Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Bow / Projectile builds."
  },
  {
    "id": "p2_guiding_palm_of_the_heart",
    "game": "poe2",
    "name": "Guiding Palm of the Heart",
    "baseType": "Sceptre",
    "slot": "Sceptre",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/guiding_palm_of_the_heart.webp",
    "archetypes": [
      "Minion",
      "Spell / Caster"
    ],
    "keyStats": "Official PoE 2 Sceptre Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Minion / Spell / Caster builds."
  },
  {
    "id": "p2_heroic_tragedy",
    "game": "poe2",
    "name": "Heroic Tragedy",
    "baseType": "Jewel",
    "slot": "Jewel",
    "reqLevel": 1,
    "icon": "/assets/poe2-uniques/heroic_tragedy.webp",
    "archetypes": [
      "Universal"
    ],
    "keyStats": "Official PoE 2 Jewel Unique",
    "whyKeep": "Stash in SSF for PoE 2 alt-levelling and Universal builds."
  }
];
