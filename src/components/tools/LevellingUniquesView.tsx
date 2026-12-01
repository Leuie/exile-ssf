import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Search,
  CheckCircle2,
  Circle,
  ExternalLink,
  Flame,
  Hammer,
  Cloud,
  Copy,
  RotateCcw,
  Shield,
  Swords
} from 'lucide-react';
import type { UserAccount } from '../../types';
import { fetchUserToolState, saveUserToolState } from '../../services/cloudSync';
import { buildPoeWikiUrl } from '../assets/assetEngine';

type UniqueSlot =
  | 'Helmet'
  | 'Body Armour'
  | 'Boots'
  | 'Gloves'
  | 'Belt'
  | 'Ring'
  | 'Amulet'
  | 'Weapon'
  | 'Shield';

type UniqueArchetype =
  | 'Universal'
  | 'Melee / Attack'
  | 'Bow / Projectile'
  | 'Spell / Caster'
  | 'Minion'
  | 'DoT / Chaos';

interface LevellingUnique {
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

const POE1_LEVELLING_UNIQUES: LevellingUnique[] = [
  {
    id: 'p1_goldrim',
    game: 'poe1',
    name: 'Goldrim',
    baseType: 'Leather Cap',
    slot: 'Helmet',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/5/58/Goldrim_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '+30% to +40% to all Elemental Resistances',
    whyKeep: 'The undisputed #1 levelling helmet in PoE 1—solves Acts 1–10 resistances on every single build from Level 1.'
  },
  {
    id: 'p1_tabula',
    game: 'poe1',
    name: 'Tabula Rasa',
    baseType: 'Simple Robe',
    slot: 'Body Armour',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/8/8c/Tabula_Rasa_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '6 Linked White Sockets (any gem colors)',
    whyKeep: 'Instant 6-link from Twilight Strand to early maps. Always keep one (or two if Vaal-corrupting for +2 gems).'
  },
  {
    id: 'p1_seven_league',
    game: 'poe1',
    name: 'Seven-League Step',
    baseType: 'Rawhide Boots',
    slot: 'Boots',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/5/58/Seven-League_Step_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '+50% increased Movement Speed',
    whyKeep: 'Fastest levelling boots in the game—cuts hours off every second character campaign run.'
  },
  {
    id: 'p1_wanderlust',
    game: 'poe1',
    name: 'Wanderlust',
    baseType: 'Wool Shoes',
    slot: 'Boots',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/c/c1/Wanderlust_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '+20% Movement Speed, Cannot be Frozen, Mana Regen',
    whyKeep: 'Easy-to-find SSF staple: Freeze immunity + 20% MS from Level 1 through Act 10.'
  },
  {
    id: 'p1_lochtonial',
    game: 'poe1',
    name: 'Lochtonial Caress',
    baseType: 'Iron Gauntlets',
    slot: 'Gloves',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/4/47/Lochtonial_Caress_inventory_icon.png',
    archetypes: ['Universal', 'Melee / Attack', 'Spell / Caster'],
    keyStats: '10–15% Attack & Cast Speed, Frenzy/Power/Endurance Charge on Kill',
    whyKeep: 'Free charge generation and Attack/Cast speed from Level 1 for almost every build.'
  },
  {
    id: 'p1_karui_ward',
    game: 'poe1',
    name: 'Karui Ward',
    baseType: 'Jade Amulet',
    slot: 'Amulet',
    reqLevel: 5,
    icon: 'https://www.poewiki.net/images/8/8a/Karui_Ward_inventory_icon.png',
    archetypes: ['Universal', 'Bow / Projectile', 'Melee / Attack'],
    keyStats: '+10% Movement Speed, +30% Projectile Speed, +20–30 Dex/Str',
    whyKeep: 'Fixes Dexterity requirements and adds 10% Movement Speed + Projectile Speed early.'
  },
  {
    id: 'p1_praxis',
    game: 'poe1',
    name: 'Praxis',
    baseType: 'Paua Ring',
    slot: 'Ring',
    reqLevel: 22,
    icon: 'https://www.poewiki.net/images/9/96/Praxis_inventory_icon.png',
    archetypes: ['Universal', 'Spell / Caster', 'Melee / Attack'],
    keyStats: '-4 to -8 Total Mana Cost of Skills, +30–60 Mana, Mana Regen',
    whyKeep: 'Completely erases mana flask piano on 6-link Tabula Rasa levelling setups.'
  },
  {
    id: 'p1_le_heup',
    game: 'poe1',
    name: 'Le Heup of All',
    baseType: 'Iron Ring',
    slot: 'Ring',
    reqLevel: 24,
    icon: 'https://www.poewiki.net/images/4/4e/Le_Heup_of_All_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '+10–30% Damage, +10–30 All Attributes, +10–30% All Res',
    whyKeep: 'Massive stat stick ring that patches attributes, damage, and resistances simultaneously.'
  },
  {
    id: 'p1_thrillsteel',
    game: 'poe1',
    name: 'Thrillsteel',
    baseType: 'Barbute Helmet',
    slot: 'Helmet',
    reqLevel: 18,
    icon: 'https://www.poewiki.net/images/e/e7/Thrillsteel_inventory_icon.png',
    archetypes: ['Universal', 'Melee / Attack'],
    keyStats: 'Permanent Onslaught (+20% Move, Attack & Cast Speed)',
    whyKeep: 'Permanent Onslaught from Level 18—insane speed boost if your resistances are already capped.'
  },
  {
    id: 'p1_thousand_ribbons',
    game: 'poe1',
    name: 'Thousand Ribbons',
    baseType: 'Simple Robe',
    slot: 'Body Armour',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/7/76/Thousand_Ribbons_inventory_icon.png',
    archetypes: ['Spell / Caster', 'Melee / Attack'],
    keyStats: 'Socketed Gems Supported by Lv 5 Elemental Proliferation, Flat Ele Damage, All Res',
    whyKeep: 'Great Act 1–4 damage chest before swapping into a 5L/6L or Tabula.'
  },
  {
    id: 'p1_darkness_enthroned',
    game: 'poe1',
    name: 'Darkness Enthroned',
    baseType: 'Stygian Vise',
    slot: 'Belt',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/7/73/Darkness_Enthroned_inventory_icon.png',
    archetypes: ['Universal', 'Minion', 'Bow / Projectile', 'Melee / Attack'],
    keyStats: '2 Abyssal Sockets with +50% to +100% Increased Effect of Socketed Jewels',
    whyKeep: 'Level 1 requirement! Socket two flat-damage or flat-life Abyss Jewels to obliterate the entire campaign.'
  },
  {
    id: 'p1_string_of_servitude',
    game: 'poe1',
    name: 'String of Servitude',
    baseType: 'Heavy Belt',
    slot: 'Belt',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/f/fe/String_of_Servitude_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: 'Tripled Vaal Implicit (e.g. +48% All Res, +36% Move Speed, or +60% Skill Effect Duration)',
    whyKeep: 'Keep any All-Res or Movement Speed implicit roll from Vaal Omnitect—usable at Level 1.'
  },
  {
    id: 'p1_perandus_blazon',
    game: 'poe1',
    name: 'Perandus Blazon',
    baseType: 'Cloth Belt',
    slot: 'Belt',
    reqLevel: 16,
    icon: 'https://www.poewiki.net/images/e/e4/Perandus_Blazon_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '+20–30 All Attributes, +20% Fire Res, 20% Flask Duration',
    whyKeep: 'Fixes Strength/Dex/Int gem requirements effortlessly on any fresh character.'
  },
  {
    id: 'p1_lifesprig',
    game: 'poe1',
    name: 'Lifesprig',
    baseType: 'Driftwood Wand',
    slot: 'Weapon',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/d/d3/Lifesprig_inventory_icon.png',
    archetypes: ['Spell / Caster', 'DoT / Chaos'],
    keyStats: '+1 to Level of Socketed Spell Gems, 20–40% Spell Damage, Cast Speed, Life on Spell Cast',
    whyKeep: 'Dual-wield two Lifesprigs to breeze through Acts 1–5 on any caster or DoT starter.'
  },
  {
    id: 'p1_axiom_perpetuum',
    game: 'poe1',
    name: 'Axiom Perpetuum',
    baseType: 'Bronze Sceptre',
    slot: 'Weapon',
    reqLevel: 10,
    icon: 'https://www.poewiki.net/images/e/e9/Axiom_Perpetuum_inventory_icon.png',
    archetypes: ['Spell / Caster'],
    keyStats: '100–140% Spell Crit Chance, Added Fire/Cold/Lightning to Spells',
    whyKeep: 'Enormous flat added spell damage from Level 10 through Act 6.'
  },
  {
    id: 'p1_ashcaller',
    game: 'poe1',
    name: 'Ashcaller',
    baseType: 'Quartz Wand',
    slot: 'Weapon',
    reqLevel: 18,
    icon: 'https://www.poewiki.net/images/b/bd/Ashcaller_inventory_icon.png',
    archetypes: ['Minion', 'Spell / Caster'],
    keyStats: 'Triggers Lv 10 Summon Raging Spirit on Kill, Added Fire to Spells',
    whyKeep: 'Auto-spawns a swarm of SRS minions while clearing acts.'
  },
  {
    id: 'p1_quill_rain',
    game: 'poe1',
    name: 'Quill Rain',
    baseType: 'Short Bow',
    slot: 'Weapon',
    reqLevel: 5,
    icon: 'https://www.poewiki.net/images/d/db/Quill_Rain_inventory_icon.png',
    archetypes: ['Bow / Projectile', 'DoT / Chaos'],
    keyStats: '3.0 Attacks per Second, +100% Projectile Speed, Mana on Hit',
    whyKeep: 'BiS levelling (and often early endgame) bow for Toxic Rain, Explosive Arrow, and Poison Ballistas.'
  },
  {
    id: 'p1_storm_cloud',
    game: 'poe1',
    name: 'Storm Cloud',
    baseType: 'Long Bow',
    slot: 'Weapon',
    reqLevel: 9,
    icon: 'https://www.poewiki.net/images/c/c5/Storm_Cloud_inventory_icon.png',
    archetypes: ['Bow / Projectile'],
    keyStats: 'Massive flat Lightning Damage, 36–50% Increased Attack Speed',
    whyKeep: 'Carries Lightning Arrow and Elemental Hit bow characters all the way to Act 6+.'
  },
  {
    id: 'p1_silverbranch',
    game: 'poe1',
    name: 'Silverbranch',
    baseType: 'Crude Bow',
    slot: 'Weapon',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/9/96/Silverbranch_inventory_icon.png',
    archetypes: ['Bow / Projectile', 'DoT / Chaos'],
    keyStats: '+1 to Level of Socketed Bow Gems, Mana on Kill',
    whyKeep: 'Best Level 1–15 bow for Caustic Arrow, Rain of Arrows, and Toxic Rain.'
  },
  {
    id: 'p1_redbeak',
    game: 'poe1',
    name: 'Redbeak',
    baseType: 'Rusted Sword',
    slot: 'Weapon',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/5/58/Redbeak_inventory_icon.png',
    archetypes: ['Melee / Attack'],
    keyStats: '50% Increased Phys, 10% Attack Speed, Life on Kill',
    whyKeep: 'Clean Level 1 melee starter sword for Dual Strike, Frost Blades, or Splitting Steel.'
  },
  {
    id: 'p1_screaming_eagle',
    game: 'poe1',
    name: 'The Screaming Eagle',
    baseType: 'Jade Hatchet',
    slot: 'Weapon',
    reqLevel: 6,
    icon: 'https://www.poewiki.net/images/6/68/The_Screaming_Eagle_inventory_icon.png',
    archetypes: ['Melee / Attack', 'Universal'],
    keyStats: '+10% Movement Speed, Flat Phys Damage, Life on Kill',
    whyKeep: 'Dual-wield for +20% Movement Speed while levelling melee or Leap Slam builds.'
  },
  {
    id: 'p1_limbsplit',
    game: 'poe1',
    name: 'Limbsplit',
    baseType: 'Woodsplitter',
    slot: 'Weapon',
    reqLevel: 13,
    icon: 'https://www.poewiki.net/images/1/1b/Limbsplit_inventory_icon.png',
    archetypes: ['Melee / Attack'],
    keyStats: '+1 to Level of Socketed Strength Gems, High 2H Phys, Culling Strike',
    whyKeep: 'Crushes Acts 2–4 for Sunder, Boneshatter, and Earthshatter 2H axe starters.'
  },
  {
    id: 'p1_wideswing',
    game: 'poe1',
    name: 'Wideswing',
    baseType: 'Poleaxe',
    slot: 'Weapon',
    reqLevel: 18,
    icon: 'https://www.poewiki.net/images/0/04/Wideswing_inventory_icon.png',
    archetypes: ['Melee / Attack'],
    keyStats: 'Socketed Gems Supported by Lv 20 Increased Area of Effect, High 2H Phys',
    whyKeep: 'Massive AoE slam/melee axe that carries cleanly through Act 5.'
  },
  {
    id: 'p1_doedres_damning',
    game: 'poe1',
    name: "Doedre's Damning",
    baseType: 'Lazuli Ring',
    slot: 'Ring',
    reqLevel: 1,
    icon: 'https://www.poewiki.net/images/1/1e/Doedre%27s_Damning_inventory_icon.png',
    archetypes: ['DoT / Chaos', 'Spell / Caster', 'Minion'],
    keyStats: 'You can apply an additional Curse, +5% All Elemental Resistances',
    whyKeep: 'Free +1 Curse limit from Level 1—huge boss DPS multiplier for DoT, Bane, and Minion builds.'
  }
];

const POE2_LEVELLING_UNIQUES: LevellingUnique[] = [
  {
    id: 'p2_goldrim',
    game: 'poe2',
    name: 'Goldrim',
    baseType: 'Felt Cap',
    slot: 'Helmet',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/5/58/Goldrim_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '+25% to +35% to all Elemental Resistances',
    whyKeep: 'Just like PoE 1, Goldrim solves elemental resistances across Acts 1–3 and Cruel effortlessly.'
  },
  {
    id: 'p2_wanderlust',
    game: 'poe2',
    name: 'Wanderlust',
    baseType: 'Wrapped Sandals',
    slot: 'Boots',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/c/c1/Wanderlust_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '+20% Movement Speed, Unaffected by Slows',
    whyKeep: 'Huge early movement speed + slow immunity from Level 1.'
  },
  {
    id: 'p2_luminous_pace',
    game: 'poe2',
    name: 'Luminous Pace',
    baseType: 'Straw Sandals',
    slot: 'Boots',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/c/c9/Luminous_Pace_inventory_icon.png',
    archetypes: ['Universal'],
    keyStats: '+10% Movement Speed, +100% Evasion/ES while moving',
    whyKeep: 'Easy early SSF speed boots before finding Wanderlust or 25%+ rare boots.'
  },
  {
    id: 'p2_lifesprig',
    game: 'poe2',
    name: 'Lifesprig',
    baseType: 'Attuned Wand',
    slot: 'Weapon',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/d/d3/Lifesprig_inventory_icon.png',
    archetypes: ['Spell / Caster', 'DoT / Chaos'],
    keyStats: '+1 to +3 to Level of all Spell Skills, Cast Speed, Life on Spell Cast',
    whyKeep: 'Skill levels are king in PoE 2—a +3 Lifesprig carries Sorceress & Witch through the entire campaign.'
  },
  {
    id: 'p2_pillar',
    game: 'poe2',
    name: 'Pillar of the Caged God',
    baseType: 'Long Quarterstaff',
    slot: 'Weapon',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/e/e1/Pillar_of_the_Caged_God_inventory_icon.png',
    archetypes: ['Melee / Attack'],
    keyStats: 'Scales Weapon Damage with STR, Attack Speed with DEX, AoE with INT',
    whyKeep: 'Legendary PoE 2 twink weapon—pair with flat damage rings/gloves to delete every Act boss.'
  },
  {
    id: 'p2_widowhail',
    game: 'poe2',
    name: 'Widowhail',
    baseType: 'Crude Bow',
    slot: 'Weapon',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/b/b4/Widowhail_inventory_icon.png',
    archetypes: ['Bow / Projectile'],
    keyStats: '+150% to +250% Increased Bonuses Gained from Equipped Quiver',
    whyKeep: 'Turns any good rare Quiver (+Projectile Levels, Flat Damage, Attack Speed) into an endgame-tier bow at Level 1.'
  },
  {
    id: 'p2_ghostwrithe',
    game: 'poe2',
    name: 'Ghostwrithe',
    baseType: 'Tattered Robe',
    slot: 'Body Armour',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/5/57/Ghostwrithe_inventory_icon.png',
    archetypes: ['Universal', 'Spell / Caster', 'Minion'],
    keyStats: '50% of Maximum Life Converted to Energy Shield, +100 ES, +Chaos Res',
    whyKeep: 'Grants an enormous unkillable Energy Shield pool + Chaos Resistance from Act 1 to Maps.'
  },
  {
    id: 'p2_enfolding_dawn',
    game: 'poe2',
    name: 'Enfolding Dawn',
    baseType: 'Pilgrim Vestments',
    slot: 'Body Armour',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/d/d8/Enfolding_Dawn_inventory_icon.png',
    archetypes: ['Minion', 'Universal'],
    keyStats: '+100 to Spirit, +5–15% All Elemental Resistances',
    whyKeep: 'Massive +100 Spirit from Level 1 lets Minion and Herald builds run an entire army or extra Spirit buffs immediately.'
  },
  {
    id: 'p2_foxshade',
    game: 'poe2',
    name: 'Foxshade',
    baseType: 'Quilted Vest',
    slot: 'Body Armour',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/c/c4/Foxshade_inventory_icon.png',
    archetypes: ['Bow / Projectile', 'Melee / Attack', 'Universal'],
    keyStats: '+10% Movement Speed on Full Life, High Evasion & Dexterity',
    whyKeep: 'Extra Movement Speed + huge Evasion for Ranger, Monk, and Mercenary levelling.'
  },
  {
    id: 'p2_thrillsteel',
    game: 'poe2',
    name: 'Thrillsteel',
    baseType: 'Spired Greathelm',
    slot: 'Helmet',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/e/e7/Thrillsteel_inventory_icon.png',
    archetypes: ['Universal', 'Melee / Attack', 'Bow / Projectile'],
    keyStats: 'Permanent Onslaught (+20% Skill Speed & +10% Movement Speed)',
    whyKeep: 'Permanent Onslaught makes every single skill and dodge roll feel dramatically faster.'
  },
  {
    id: 'p2_oaksworn',
    game: 'poe2',
    name: 'Oaksworn',
    baseType: 'Sigil Crest Shield',
    slot: 'Shield',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/7/75/Oaksworn_inventory_icon.png',
    archetypes: ['Minion', 'Universal', 'Spell / Caster'],
    keyStats: '+50 to Spirit, +40% Block Chance, +Chaos Resistance',
    whyKeep: 'Free +50 Spirit + Chaos Res + Block on a Level 1 shield—BiS for levelling Minion & Caster builds.'
  },
  {
    id: 'p2_crest_of_ardura',
    game: 'poe2',
    name: 'Crest of Ardura',
    baseType: 'Jingling Crest Shield',
    slot: 'Shield',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/e/e2/Crest_of_Ardura_inventory_icon.png',
    archetypes: ['Universal', 'Spell / Caster'],
    keyStats: '30–50% Increased Cooldown Recovery Rate, +Movement Speed, Block',
    whyKeep: 'Huge Cooldown Recovery + Movement Speed for fast Shield Charge / Blink campaign runs.'
  },
  {
    id: 'p2_painters_servant',
    game: 'poe2',
    name: "Painter's Servant",
    baseType: 'Torn Gloves',
    slot: 'Gloves',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/8/86/Painter%27s_Servant_inventory_icon.png',
    archetypes: ['Spell / Caster', 'Bow / Projectile', 'Melee / Attack'],
    keyStats: '33% of Elemental Damage Converted evenly to Fire, Cold, and Lightning + Extra Ele Damage',
    whyKeep: 'Lets any elemental skill trigger Freeze, Shock, and Ignite simultaneously during the campaign.'
  },
  {
    id: 'p2_polcirkeln',
    game: 'poe2',
    name: 'Polcirkeln',
    baseType: 'Sapphire Ring',
    slot: 'Ring',
    reqLevel: 12,
    icon: 'https://www.poe2wiki.net/images/8/80/Polcirkeln_inventory_icon.png',
    archetypes: ['Melee / Attack', 'Bow / Projectile', 'Spell / Caster'],
    keyStats: 'Enemies Chilled by your Hits can be Shattered as though Frozen, +Cold Damage & Mana',
    whyKeep: 'Pairs with Herald of Ice to chain-shatter entire screens from Act 1 through Endgame.'
  },
  {
    id: 'p2_doedres_tenure',
    game: 'poe2',
    name: "Doedre's Tenure",
    baseType: 'Velvet Gloves',
    slot: 'Gloves',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/5/51/Doedre%27s_Tenure_inventory_icon.png',
    archetypes: ['Spell / Caster', 'DoT / Chaos'],
    keyStats: '+100% Increased Spell Damage, +Intelligence (at slight Cast Speed cost)',
    whyKeep: 'Massive +100% Spell Damage boost right at Level 1 for Essence Drain, Contagion, and Flamewall.'
  },
  {
    id: 'p2_briarpatch',
    game: 'poe2',
    name: 'Briarpatch',
    baseType: 'Laced Boots',
    slot: 'Boots',
    reqLevel: 1,
    icon: 'https://www.poe2wiki.net/images/9/90/Briarpatch_inventory_icon.png',
    archetypes: ['Melee / Attack', 'Universal'],
    keyStats: 'Thorns Damage, Life, and early Armour/Evasion',
    whyKeep: 'Solid early Thorns / Warrior levelling boots for Act 1–2.'
  }
];

const LOCAL_FOUND_KEY = 'exile_ssf_levelling_uniques_found_v1';

interface LevellingUniquesViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

export const LevellingUniquesView: React.FC<LevellingUniquesViewProps> = ({
  selectedGame,
  onSelectGame,
  userAccount
}) => {
  const [foundMap, setFoundMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_FOUND_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [cloudSynced, setCloudSynced] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [slotFilter, setSlotFilter] = useState<'All' | UniqueSlot>('All');
  const [archFilter, setArchFilter] = useState<'All' | UniqueArchetype>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'stashed' | 'missing'>('all');
  const [copiedRegex, setCopiedRegex] = useState<boolean>(false);

  useEffect(() => {
    const handle = userAccount?.displayName?.trim();
    if (!handle) return;
    let cancelled = false;
    fetchUserToolState<Record<string, boolean>>(handle, 'levelling_uniques_found_v1').then((data) => {
      if (!cancelled && data && typeof data === 'object') {
        setFoundMap(data);
        try { localStorage.setItem(LOCAL_FOUND_KEY, JSON.stringify(data)); } catch {}
        setCloudSynced(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userAccount?.displayName]);

  const persistFound = (next: Record<string, boolean>) => {
    setFoundMap(next);
    try { localStorage.setItem(LOCAL_FOUND_KEY, JSON.stringify(next)); } catch {}
    if (userAccount?.displayName) {
      saveUserToolState(userAccount.displayName, 'levelling_uniques_found_v1', next).then((ok) => {
        if (ok) setCloudSynced(true);
      });
    }
  };

  const toggleFound = (id: string) => {
    persistFound({ ...foundMap, [id]: !foundMap[id] });
  };

  const list = selectedGame === 'poe2' ? POE2_LEVELLING_UNIQUES : POE1_LEVELLING_UNIQUES;
  const stashedCount = list.filter((u) => foundMap[u.id]).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((u) => {
      if (slotFilter !== 'All' && u.slot !== slotFilter) return false;
      if (archFilter !== 'All' && !u.archetypes.includes(archFilter)) return false;
      if (statusFilter === 'stashed' && !foundMap[u.id]) return false;
      if (statusFilter === 'missing' && foundMap[u.id]) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.baseType.toLowerCase().includes(q) ||
        u.keyStats.toLowerCase().includes(q) ||
        u.whyKeep.toLowerCase().includes(q) ||
        u.slot.toLowerCase().includes(q)
      );
    });
  }, [list, query, slotFilter, archFilter, statusFilter, foundMap]);

  const copyStashRegex = async () => {
    const names = filtered.slice(0, 12).map((u) => u.name.split(' ')[0].toLowerCase());
    const regex = `"${Array.from(new Set(names)).join('|')}"`;
    try {
      await navigator.clipboard.writeText(regex);
      setCopiedRegex(true);
      setTimeout(() => setCopiedRegex(false), 2000);
    } catch {
      window.prompt('Copy stash search regex:', regex);
    }
  };

  const slots: Array<'All' | UniqueSlot> = [
    'All',
    'Helmet',
    'Body Armour',
    'Boots',
    'Gloves',
    'Belt',
    'Ring',
    'Amulet',
    'Weapon',
    'Shield'
  ];

  const archetypes: Array<'All' | UniqueArchetype> = [
    'All',
    'Universal',
    'Melee / Attack',
    'Bow / Projectile',
    'Spell / Caster',
    'Minion',
    'DoT / Chaos'
  ];

  return (
    <article className="w-full space-y-6 pb-20 font-sans text-slate-200">
      {/* Header Masthead */}
      <header className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0e1320] via-[#111827] to-[#0b0f19] p-5 sm:p-6 shadow-xl">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SSF Twink &amp; Alt Gear Checklist</span>
              {cloudSynced && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] text-emerald-300 normal-case">
                  <Cloud className="w-3 h-3" />
                  <span>Cloud Synced</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
              Levelling Uniques
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Track the best low-level uniques across every build archetype so you know which drops to stash in SSF for blazing-fast second characters in {selectedGame === 'poe2' ? 'Path of Exile 2' : 'Path of Exile 1'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-950/90 border border-amber-500/35 text-center">
              <div className="text-[10px] font-mono uppercase text-slate-400">Stashed</div>
              <div className="text-xl font-cinzel font-bold text-amber-300">
                {stashedCount} <span className="text-xs text-slate-500">/ {list.length}</span>
              </div>
            </div>

            {onSelectGame && (
              <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-800 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => onSelectGame('poe1')}
                  className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${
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
                  className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 cursor-pointer ${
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
      </header>

      {/* Filters & Stash Regex Controls */}
      <section className="p-4 rounded-2xl border border-slate-800 bg-slate-900/80 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Goldrim, Tabula, Movement Speed, Spirit, Bow, Minion..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'stashed', label: `Stashed (${stashedCount})` },
                { id: 'missing', label: `Missing (${list.length - stashedCount})` }
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}

            <button
              type="button"
              onClick={copyStashRegex}
              className="px-3 py-1.5 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/50 text-indigo-200 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              title="Copy a stash search regex for the visible levelling uniques"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedRegex ? 'Copied Regex!' : 'Copy Stash Regex'}</span>
            </button>

            {stashedCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Reset all stashed checkboxes for ${selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'}?`)) {
                    const next = { ...foundMap };
                    list.forEach((u) => { delete next[u.id]; });
                    persistFound(next);
                  }
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-rose-500/15 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Archetype Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase text-slate-500 mr-1 flex items-center gap-1">
            <Swords className="w-3 h-3 text-amber-400" /> Archetype:
          </span>
          {archetypes.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setArchFilter(a)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                archFilter === a
                  ? 'bg-indigo-600 border-indigo-400 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {a}
            </button>
          ))}
        </div>

        {/* Slot Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono uppercase text-slate-500 mr-1 flex items-center gap-1">
            <Shield className="w-3 h-3 text-sky-400" /> Slot:
          </span>
          {slots.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSlotFilter(s)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono cursor-pointer ${
                slotFilter === s
                  ? 'bg-sky-600/30 border-sky-400/60 text-sky-200 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Uniques Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const isStashed = !!foundMap[item.id];
          return (
            <article
              key={item.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 shadow-lg ${
                isStashed
                  ? 'bg-emerald-950/20 border-emerald-500/45'
                  : 'bg-slate-900/85 border-slate-800 hover:border-amber-500/45'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-b from-slate-950 to-slate-900 border border-amber-500/35 p-1.5 flex items-center justify-center shrink-0 shadow-inner">
                      <img
                        src={item.icon}
                        alt={item.name}
                        loading="lazy"
                        className="max-w-full max-h-full object-contain drop-shadow-[0_0_10px_rgba(245,158,11,0.35)]"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-slate-300">
                          {item.slot}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
                          Lv {item.reqLevel}
                        </span>
                      </div>
                      <a
                        href={buildPoeWikiUrl(item.name, selectedGame)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-base font-cinzel font-bold text-amber-200 hover:text-amber-100 inline-flex items-center gap-1.5"
                      >
                        <span>{item.name}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
                      </a>
                      <div className="text-[11px] font-mono text-slate-400">{item.baseType}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFound(item.id)}
                    className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                      isStashed
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-amber-400/60 hover:text-white'
                    }`}
                  >
                    {isStashed ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Stashed</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-3.5 h-3.5 text-slate-500" />
                        <span>Mark Found</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-sky-200 font-medium leading-snug">
                  {item.keyStats}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{item.whyKeep}</p>
              </div>

              <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-800/80">
                {item.archetypes.map((arch) => (
                  <span
                    key={arch}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-300"
                  >
                    {arch}
                  </span>
                ))}
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full p-10 rounded-2xl border border-slate-800 bg-slate-900/60 text-center text-xs text-slate-400">
            No levelling uniques match your current filters.
          </div>
        )}
      </section>
    </article>
  );
};
