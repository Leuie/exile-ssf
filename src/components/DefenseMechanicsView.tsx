import React, { useMemo, useState, useEffect } from 'react';
import {
  ShieldCheck,
  Shield,
  Heart,
  Layers,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Award,
  Crown,
  Columns,
  Calculator,
  Flame,
  Hammer,
  CheckSquare,
  Square,
  Download,
  RefreshCw,
  ClipboardCheck
} from 'lucide-react';
import type { UserAccount } from '../types';
import { fetchActiveCharacterContext, resolvePobUrl, fetchUserToolState } from '../services/cloudSync';
import type { CharacterGearSnapshot } from './profile/CharacterPaperdollView';
import { decodePoBCode, parsePoBXml } from '../utils/pobDecoder';
import { loadSavedCalcConfig, calculateCharacterStats } from '../utils/poeCalcEngine';
import {
  DEFENSE_MECHANICS,
  CLASS_DEFENSIVE_BLUEPRINTS,
  DEFENSIVE_MILESTONES,
  SUFFIX_PREFIX_ITEMS,
  PANTHEON_SOULS
} from '../data/defensesData';
import {
  GuideCollapsibleSection,
  GuideTableOfContents,
  type GuideTocItem
} from './shared/GuideCollapsibleSection';

type GameMode = 'poe1' | 'poe2';
type HitType = 'phys_attack' | 'ele_spell';

interface HitPreset {
  id: string;
  label: string;
  damage: number;
  type: HitType;
}

const POE1_PRESETS: HitPreset[] = [
  { id: 't16_rare', label: 'T16 Rare Slam (6,000 Phys)', damage: 6000, type: 'phys_attack' },
  { id: 'shaper', label: 'Shaper Slam (15,000 Phys)', damage: 15000, type: 'phys_attack' },
  { id: 't17_spell', label: 'T17 Boss Spell (18,000 Ele)', damage: 18000, type: 'ele_spell' }
];

const POE2_PRESETS: HitPreset[] = [
  { id: 't15_rare', label: 'T15 Waystone Slam (4,500 Phys)', damage: 4500, type: 'phys_attack' },
  { id: 'pinnacle', label: 'Pinnacle Slam (10,000 Phys)', damage: 10000, type: 'phys_attack' },
  { id: 'p2_ele', label: 'Endgame Ele Blast (12,000 Ele)', damage: 12000, type: 'ele_spell' }
];

const POE1_RED_MAP_CHECKLIST = [
  'Elemental Resistances capped at 75% minimum (aim for 78%–85% Max Res in red maps)',
  'Chaos Resistance at +20% or higher (never negative in T14+ Eldritch Altars)',
  '100% Spell Suppression OR 75%+ Spell Block OR 85%+ All Max Res',
  'Freeze and Corrupted Blood immunity solved (Brine King Pantheon + Jewel implicit)',
  'At least 20% Physical Damage Taken as Elemental OR 20k+ Armour with Endurance Charges',
  'Automated Utility Flasks (Instilling Orbs: Used when charges reach full)',
  'Consistent Recovery Layer (Instant Leech, 600+ Life Regen, or Life Gain on Block)'
];

const POE2_WAYSTONE_CHECKLIST = [
  'All Elemental Resistances capped at 75% (swap Socketed Runes freely to patch gaps)',
  'Chaos Resistance pushed above 40% before Tier 11+ Waystones and Rituals',
  'Charm Belt configured with Thawing (Freeze) and Staunching or Grounding Charms',
  'Combined Life + Energy Shield pool above 3,500 (or 5,000+ pure ES with Grim Feast)',
  'Stun & Ailment Thresholds solved (passives or ES Threshold conversion)',
  'Honour Resistance capped at 75% via Relics before attempting 4th Ascendancy Sekhemas'
];

const POE2_DEFENSE_LAYERS = [
  {
    id: 'p2-armour',
    badge: 'Physical Mitigation',
    name: 'Armour & The 10x Heavy Hit Curve',
    tagline: 'Crushes swarm damage; pair with Life & Block for Pinnacle slams.',
    plainEnglish:
      'PoE 2 Armour uses a steeper formula — Armour / (Armour + 10 × Hit) — than PoE 1. It erases rapid small hits from breaches and white mobs, while massive boss slams still punch through unless paired with Life or Block.',
    trap: 'Stacking pure Armour without maximum Life or Block leads to sudden deaths from telegraphed slams.',
    rule: 'Pair 12k+ Armour with a high Block shield or Dodge Roll discipline on red-flash attacks.'
  },
  {
    id: 'p2-evasion',
    badge: 'Avoidance',
    name: 'Evasion, Acrobatics & Dodge Roll',
    tagline: 'Avoids all projectiles and strikes; Acrobatics unlocks AoE avoidance.',
    plainEnglish:
      'Base Evasion avoids both attacks and spell projectiles, but cannot evade ground AoE slams without Acrobatics (which imposes 70% less Evasion). Active Dodge Rolling grants brief invulnerability frames against strikes and projectiles.',
    trap: 'Taking Acrobatics before reaching 18k+ raw Evasion leaves your final evade chance painfully low.',
    rule: 'Run Wind Dancer for free More Evasion and pair Evasion bases with Energy Shield (Ghost Dance).'
  },
  {
    id: 'p2-es',
    badge: 'Hit Pool',
    name: 'Energy Shield & Grim Feast Overflow',
    tagline: 'The highest raw effective hit pool in Path of Exile 2 endgame.',
    plainEnglish:
      'Pure Energy Shield and Hybrid Life/ES builds dominate PoE 2 bossing because ES scales dramatically higher than Life on trees and body armours. Grim Feast picks up remnants from slain enemies to overflow ES up to 200% of maximum.',
    trap: 'Ignoring Stun and Ailment Thresholds: both scale off Maximum Life unless you take ES threshold nodes.',
    rule: 'Allocate Energy Shield Stun & Freeze Threshold passives immediately when transitioning to CI or high ES.'
  },
  {
    id: 'p2-block',
    badge: 'Active Defense',
    name: 'Passive Block & Active Raise Shield',
    tagline: 'Negates 100% of frontal hits while managing Heavy Stun buildup.',
    plainEnglish:
      'Shields grant passive Block against all non-unblockable hits and unlock Raise Shield to actively block 100% of frontal damage. Each blocked hit fills your Heavy Stun bar, so release block briefly between volleys.',
    trap: 'Holding Raise Shield through a red-flash slam: unblockable attacks bypass passive and active block completely.',
    rule: 'Cap passive Block near 75% on shields and Dodge Roll every red-flash boss slam.'
  },
  {
    id: 'p2-honour',
    badge: 'Trial of Sekhemas',
    name: 'Honour & Relic Resistance Layering',
    tagline: 'Your trial lifebar equals Life + ES and is protected by Honour Resistance.',
    plainEnglish:
      'In the Trial of the Sekhemas, every hit damages your Honour pool. Maximum Honour equals your combined Life + ES (excluding overflow), and Honour Resistance from Relics reduces Honour loss by up to 75%.',
    trap: 'Entering a 3rd or 4th Ascendancy trial with 0% Honour Resistance turns minor trap grazes into run failures.',
    rule: 'Farm low-floor trials first to assemble 75% Honour Resistance and Max Honour % relics before pushing Zarokh.'
  },
  {
    id: 'p2-charms',
    badge: 'Ailment Mitigation',
    name: 'Belt Charms & Chaos Resistance',
    tagline: 'Automatic reactive cleansing for Freeze, Stun, and Bleed.',
    plainEnglish:
      'PoE 2 replaces utility flask piano with reactive Belt Charms that trigger automatically the instant an ailment hits you. Chaos damage deals double damage to Energy Shield unless you allocate Chaos Inoculation.',
    trap: 'Running a 1-Charm belt into Tier 15 Waystones without Freeze protection.',
    rule: 'Prioritize a Thawing Charm for Freeze immunity and keep a second charm slot for Stun or Poison.'
  }
];

interface DefenseMechanicsViewProps {
  selectedGame?: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

export const DefenseMechanicsView: React.FC<DefenseMechanicsViewProps> = ({
  selectedGame = 'poe1',
  onSelectGame,
  userAccount
}) => {
  const gameMode: GameMode = selectedGame;

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    'sec-philosophy': true,
    'sec-checklist': true,
    'sec-calc': true,
    'sec-poe2-layers': true,
    'sec-milestones': false,
    'sec-mechanics': false,
    'sec-classes': false,
    'sec-suffixes': false,
    'sec-pantheon': false
  });

  const [expandedMilestone, setExpandedMilestone] = useState<string | null>('campaign');
  const [selectedClassId, setSelectedClassId] = useState<string>(
    CLASS_DEFENSIVE_BLUEPRINTS[0]?.classId || ''
  );
  const [pantheonFilter, setPantheonFilter] = useState<'All' | 'Major' | 'Minor'>('All');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [loadingCharPob, setLoadingCharPob] = useState<boolean>(false);
  const [loadingD1Armory, setLoadingD1Armory] = useState<boolean>(false);
  const [loadedCharLabel, setLoadedCharLabel] = useState<string | null>(null);

  // Interactive EHP Calculator State
  const [hitDamage, setHitDamage] = useState<number>(6000);
  const [hitType, setHitType] = useState<HitType>('phys_attack');
  const [hpPool, setHpPool] = useState<number>(4800);
  const [armour, setArmour] = useState<number>(20000);
  const [maxEleRes, setMaxEleRes] = useState<number>(75);
  const [physTakenAsEle, setPhysTakenAsEle] = useState<number>(15);
  const [enduranceCharges, setEnduranceCharges] = useState<number>(3);
  const [suppressionCapped, setSuppressionCapped] = useState<boolean>(true);
  const [hasFortify, setHasFortify] = useState<boolean>(false);

  // Sync calculator defaults whenever global selectedGame switches
  useEffect(() => {
    if (gameMode === 'poe2') {
      setLoadedCharLabel(null);
      setHitDamage(4500);
      setHitType('phys_attack');
      setHpPool(3800);
      setArmour(12000);
      setMaxEleRes(75);
      setPhysTakenAsEle(0);
      setEnduranceCharges(0);
      setSuppressionCapped(false);
      setHasFortify(false);
    } else {
      setHitDamage(6000);
      setHitType('phys_attack');
      setHpPool(4800);
      setArmour(20000);
      setMaxEleRes(75);
      setPhysTakenAsEle(15);
      setEnduranceCharges(3);
      setSuppressionCapped(true);
      setHasFortify(false);
    }
  }, [gameMode]);

  const handleSwitchGame = (next: GameMode) => {
    if (onSelectGame) {
      onSelectGame(next);
    }
  };

  const handleLoadLeagueCharacterStats = async () => {
    if (!userAccount?.displayName) return;
    setLoadingCharPob(true);
    setLoadedCharLabel(null);
    try {
      const ctx = await fetchActiveCharacterContext(userAccount, gameMode);
      const pobUrl = ctx.member?.pobUrl || '';
      if (!pobUrl || !/pobb\.in\/[a-zA-Z0-9_-]{4,}/i.test(pobUrl)) {
        setLoadedCharLabel('No pobb.in link saved on your League Roster character yet.');
        return;
      }
      const resolved = await resolvePobUrl(pobUrl);
      if (resolved.status !== 'ok' || !resolved.code) {
        setLoadedCharLabel(resolved.error || 'Could not resolve saved pobb.in link.');
        return;
      }
      const parsed = parsePoBXml(decodePoBCode(resolved.code));
      const st = parsed.stats;
      const isCI = parsed.keystones.includes('Chaos Inoculation') || (st.life === 1 && st.energyShield >= 200);
      const pool = isCI ? st.energyShield : st.life + st.energyShield;
      setHpPool(Math.max(500, Math.round(pool)));
      setArmour(Math.max(0, Math.round(st.armour)));
      const minEleRes = Math.min(st.fireRes, st.coldRes, st.lightningRes);
      setMaxEleRes(Math.min(90, Math.max(-60, Math.round(minEleRes))));
      setPhysTakenAsEle(Math.min(80, Math.max(0, Math.round(st.physTakenAsEle || 0))));
      setEnduranceCharges(Math.min(10, Math.max(0, Math.round(parsed.config.enduranceCharges || 0))));
      setHasFortify(Boolean(parsed.config.fortify));
      setSuppressionCapped(st.spellSuppression >= 100);
      setLoadedCharLabel(
        `Loaded ${ctx.member?.characterName || parsed.characterName} (${Math.round(pool)} Pool, ${Math.round(st.armour).toLocaleString()} Armour, ${parsed.config.enduranceCharges} End)`
      );
    } catch {
      setLoadedCharLabel('Could not parse stats from your saved League PoB.');
    } finally {
      setLoadingCharPob(false);
    }
  };

  // Auto load synced Character Paperdoll vitals if pushed from Exile Profile (PoE 1 only)
  useEffect(() => {
    if (gameMode !== 'poe1') return;
    try {
      const raw = localStorage.getItem('exile_ssf_synced_gear_vitals_v1');
      if (!raw) return;
      const synced = JSON.parse(raw);
      const vitals = synced?.vitals;
      if (!vitals) return;
      const lvl = Number(synced.level || 85);
      const flatLife = Number(vitals.flatLife || 0);
      const flatEs = Number(vitals.flatEs || 0);
      const estBaseLife = 38 + lvl * 12;
      const isLikelyCI = flatLife === 0 && flatEs >= 400;
      const estPool = Math.max(500, Math.round(isLikelyCI ? flatEs : estBaseLife + flatLife + flatEs));
      setHpPool(estPool);
      setSuppressionCapped(Number(vitals.suppress || 0) >= 100);
      setLoadedCharLabel(
        `Loaded base gear pool from ${synced.characterName || 'Character'} (Lv ${lvl} ${synced.className || ''}, ${estPool.toLocaleString()} base pool)`
      );
    } catch {}
  }, [gameMode]);

  const handleLoadD1ArmoryVitals = async () => {
    const handle = userAccount?.displayName?.trim();
    if (!handle) return;
    setLoadingD1Armory(true);
    try {
      const raw = await fetchUserToolState<Record<string, any>>(handle, 'character_gear_snapshots');
      if (!raw || typeof raw !== 'object') {
        setLoadedCharLabel('No synced Armory snapshot found yet. Sync a character in Character Armory first.');
        return;
      }
      const list: CharacterGearSnapshot[] = [];
      for (const [k, v] of Object.entries(raw)) {
        if (k !== '__lastSelectedChar' && v && typeof v === 'object' && v.character) {
          list.push(v as CharacterGearSnapshot);
        }
      }
      list.sort((a, b) => new Date(b.syncedAtIso || 0).getTime() - new Date(a.syncedAtIso || 0).getTime());
      const snap = list[0];
      if (!snap) {
        setLoadedCharLabel('No synced Armory snapshot found yet.');
        return;
      }
      const lvl = Number(snap.character.level || 85);
      const calcCfg = loadSavedCalcConfig(snap);
      const calc = calculateCharacterStats(snap, calcCfg);
      const pool = Math.max(500, calc.isCI ? calc.energyShield.total : calc.life.total + calc.energyShield.total);
      setHpPool(pool);
      setArmour(calc.armour.total);
      const minEle = Math.min(calc.resistances.fire.effective, calc.resistances.cold.effective, calc.resistances.lightning.effective);
      setMaxEleRes(Math.min(90, Math.max(-60, minEle)));
      setPhysTakenAsEle(calc.mitigation.physTakenAsEle);
      setEnduranceCharges(calcCfg.useEnduranceCharges ? calcCfg.enduranceCharges : 0);
      setHasFortify(calcCfg.fortified);
      setSuppressionCapped(calc.suppression.chance >= 100);
      setLoadedCharLabel(
        `Loaded Armory: ${snap.character.name} (Lv ${lvl} ${snap.character.className} • ${pool.toLocaleString()} Pool, ${calc.armour.total.toLocaleString()} Armour, ${calc.effectiveHitPool.toLocaleString()} EHP)`
      );
    } catch {
      setLoadedCharLabel('Could not fetch Armory snapshot.');
    } finally {
      setLoadingD1Armory(false);
    }
  };

  useEffect(() => {
    if (gameMode === 'poe1' && userAccount?.displayName) {
      handleLoadD1ArmoryVitals();
    }
  }, [userAccount?.displayName, gameMode]);

  const applyPreset = (preset: HitPreset) => {
    setHitDamage(preset.damage);
    setHitType(preset.type);
  };

  const calcResult = useMemo(() => {
    const clampedRes = Math.min(90, Math.max(-60, maxEleRes));
    const clampedShift = gameMode === 'poe1' ? Math.min(80, Math.max(0, physTakenAsEle)) : 0;
    const clampedEnd = gameMode === 'poe1' ? Math.min(10, Math.max(0, enduranceCharges)) : 0;

    const computeMitigatedDamage = (incomingHit: number): number => {
      let dmg = incomingHit;
      if (hitType === 'phys_attack') {
        const shiftedEle = incomingHit * (clampedShift / 100);
        const remainingPhys = incomingHit - shiftedEle;
        const armourFactor = gameMode === 'poe1' ? 5 : 10;
        const armourDr = remainingPhys > 0 ? armour / (armour + armourFactor * remainingPhys) : 0;
        const endPdr = clampedEnd * 0.04;
        const totalPdr = Math.min(0.9, armourDr + endPdr);
        const physTaken = remainingPhys * (1 - totalPdr);
        const eleDrFromEnd = clampedEnd * 0.04;
        const eleTaken = shiftedEle * (1 - clampedRes / 100) * (1 - eleDrFromEnd);
        dmg = physTaken + eleTaken;
      } else {
        const eleDrFromEnd = clampedEnd * 0.04;
        let eleTaken = incomingHit * (1 - clampedRes / 100) * (1 - eleDrFromEnd);
        if (gameMode === 'poe1' && suppressionCapped) {
          eleTaken *= 0.5;
        }
        dmg = eleTaken;
      }
      if (gameMode === 'poe1' && hasFortify) {
        dmg *= 0.8;
      }
      return dmg;
    };

    const finalDamage = computeMitigatedDamage(hitDamage);
    const mitigatedPct = hitDamage > 0 ? Math.max(0, Math.min(99.9, (1 - finalDamage / hitDamage) * 100)) : 0;
    const survives = hpPool > finalDamage;
    const remainingHp = Math.round(hpPool - finalDamage);

    let lo = 0;
    let hi = Math.max(hpPool * 20, 500000);
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (computeMitigatedDamage(mid) <= hpPool) lo = mid;
      else hi = mid;
    }
    const ehp = Math.round(lo);

    return {
      finalDamage: Math.round(finalDamage),
      mitigatedPct: mitigatedPct.toFixed(1),
      survives,
      remainingHp,
      ehp
    };
  }, [gameMode, hitDamage, hitType, hpPool, armour, maxEleRes, physTakenAsEle, enduranceCharges, suppressionCapped, hasFortify]);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const jumpToSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: true }));
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const tocItems: GuideTocItem[] = useMemo(() => {
    if (gameMode === 'poe2') {
      return [
        { id: 'sec-poe2-layers', label: 'Core PoE 2 Layers', shortNote: 'Armour, ES, Block & Honour', icon: <Layers className="w-3.5 h-3.5" />, accentClass: 'text-amber-400' },
        { id: 'sec-checklist', label: 'Waystone Audit', shortNote: 'T15 readiness checks', icon: <ClipboardCheck className="w-3.5 h-3.5" />, accentClass: 'text-emerald-400' },
        { id: 'sec-calc', label: 'EHP Calculator', shortNote: '10x Armour & Hit simulator', icon: <Calculator className="w-3.5 h-3.5" />, accentClass: 'text-sky-400' }
      ];
    }
    return [
      { id: 'sec-philosophy', label: 'The 4 Defense Layers', shortNote: 'Avoid, Mitigate, Shift, Recover', icon: <Layers className="w-3.5 h-3.5" />, accentClass: 'text-sky-400' },
      { id: 'sec-checklist', label: 'Red Map Checklist', shortNote: 'Pre-T14 SSF audit', icon: <ClipboardCheck className="w-3.5 h-3.5" />, accentClass: 'text-amber-400' },
      { id: 'sec-calc', label: 'EHP Calculator', shortNote: 'Simulate boss slams', icon: <Calculator className="w-3.5 h-3.5" />, accentClass: 'text-emerald-400' },
      { id: 'sec-milestones', label: 'Progression Targets', shortNote: 'Campaign to Pinnacles', icon: <Award className="w-3.5 h-3.5" />, accentClass: 'text-sky-400' },
      { id: 'sec-mechanics', label: '10 Archetypes', shortNote: 'How each defense works', icon: <Shield className="w-3.5 h-3.5" />, accentClass: 'text-amber-400' },
      { id: 'sec-classes', label: 'Class Blueprints', shortNote: 'Pick your class', icon: <Heart className="w-3.5 h-3.5" />, accentClass: 'text-purple-400' },
      { id: 'sec-suffixes', label: 'Prefix vs. Suffix', shortNote: 'SSF crafting pressure', icon: <Columns className="w-3.5 h-3.5" />, accentClass: 'text-rose-400' },
      { id: 'sec-pantheon', label: 'The Pantheon', shortNote: 'Free immunities & bosses', icon: <Crown className="w-3.5 h-3.5" />, accentClass: 'text-cyan-400' }
    ];
  }, [gameMode]);

  const allOpen = tocItems.every((item) => openSections[item.id]);
  const handleExpandAll = () => {
    const next: Record<string, boolean> = { ...openSections };
    tocItems.forEach((item) => {
      next[item.id] = true;
    });
    setOpenSections(next);
  };
  const handleCollapseAll = () => {
    const next: Record<string, boolean> = { ...openSections };
    tocItems.forEach((item) => {
      next[item.id] = false;
    });
    setOpenSections(next);
  };

  const toggleMilestone = (id: string) => {
    setExpandedMilestone((prev) => (prev === id ? null : id));
  };

  const toggleChecklist = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredPantheons = PANTHEON_SOULS.filter(
    (p) => pantheonFilter === 'All' || p.type === pantheonFilter
  );

  const activeChecklist = gameMode === 'poe1' ? POE1_RED_MAP_CHECKLIST : POE2_WAYSTONE_CHECKLIST;
  const activePresets = gameMode === 'poe1' ? POE1_PRESETS : POE2_PRESETS;
  const completedChecks = activeChecklist.filter((_, idx) => checkedItems[`${gameMode}-${idx}`]).length;
  const activeClassBlueprint =
    CLASS_DEFENSIVE_BLUEPRINTS.find((c) => c.classId === selectedClassId) || CLASS_DEFENSIVE_BLUEPRINTS[0];

  return (
    <article className="space-y-6 w-full pb-20 font-sans text-slate-200">
      {/* 1. Header Masthead + Synced Game Toggle + Table of Contents */}
      <header className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0e1320] via-[#111827] to-[#0b0f19] p-5 sm:p-6 shadow-xl space-y-5">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              Survivability &amp; Mitigation Guide
            </div>
            <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white">
              Defenses &amp; EHP Architecture
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Learn how layered defense keeps you alive, audit your character before endgame maps, and test real damage taken against pinnacle boss slams in {gameMode === 'poe1' ? 'Path of Exile 1' : 'Path of Exile 2'}.
            </p>
          </div>

          {/* PoE 1 / PoE 2 Switcher (Synced with Navbar) */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-950/90 border border-indigo-500/25 self-start lg:self-center">
            <button
              type="button"
              onClick={() => handleSwitchGame('poe1')}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[40px] ${
                gameMode === 'poe1'
                  ? 'bg-indigo-600/25 text-white border border-indigo-400/60 shadow-md ring-1 ring-indigo-500/30'
                  : 'text-slate-300 border border-transparent hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Flame className={`w-4 h-4 ${gameMode === 'poe1' ? 'text-amber-300' : 'text-indigo-400'}`} />
              <span>Path of Exile 1</span>
              {gameMode === 'poe1' && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-gradient-to-r from-indigo-400 via-amber-400 to-indigo-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSwitchGame('poe2')}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[40px] ${
                gameMode === 'poe2'
                  ? 'bg-indigo-600/25 text-white border border-indigo-400/60 shadow-md ring-1 ring-indigo-500/30'
                  : 'text-slate-300 border border-transparent hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Hammer className={`w-4 h-4 ${gameMode === 'poe2' ? 'text-amber-300' : 'text-indigo-400'}`} />
              <span>Path of Exile 2</span>
              {gameMode === 'poe2' && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-gradient-to-r from-indigo-400 via-amber-400 to-indigo-400" />
              )}
            </button>
          </div>
        </div>

        <GuideTableOfContents
          items={tocItems}
          onJump={jumpToSection}
          allOpen={allOpen}
          onExpandAll={handleExpandAll}
          onCollapseAll={handleCollapseAll}
        />
      </header>

      {/* SECTION 1: CORE CONCEPT (4 LAYERS FOR POE 1 / CORE LAYERS FOR POE 2) */}
      {gameMode === 'poe1' ? (
        <GuideCollapsibleSection
          id="sec-philosophy"
          eyebrow="Step 1 • How Survival Works"
          title="The 4 Layers of Defense (Swiss Cheese Model)"
          summary="No single stat prevents deaths in Path of Exile. Stack all four layers so that when a hit slips past one, the next layer catches it."
          icon={<Layers className="w-5 h-5" />}
          accent="sky"
          isOpen={!!openSections['sec-philosophy']}
          onToggle={() => toggleSection('sec-philosophy')}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border border-sky-500/30 bg-sky-500/5 space-y-2">
              <div className="text-[10px] font-mono font-bold text-sky-400 uppercase tracking-wider">Layer 1 • Avoidance</div>
              <h3 className="font-cinzel font-bold text-base text-white">Don&apos;t Get Hit</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Stop incoming hits before they ever touch your HP pool.
              </p>
              <div className="pt-1 text-[11px] text-sky-200/90 font-medium">
                Evasion (up to 95%) • Attack &amp; Spell Block (75%+) • Blind &amp; Elusive
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
              <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">Layer 2 • Mitigation</div>
              <h3 className="font-cinzel font-bold text-base text-white">Cut Hit Damage</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Shrink the hits that do land so they cannot one-shot you.
              </p>
              <div className="pt-1 text-[11px] text-emerald-200/90 font-medium">
                100% Spell Suppression • 75–90% Max Res • Armour • Endurance Charges • Fortify
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2">
              <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">Layer 3 • Damage Shift</div>
              <h3 className="font-cinzel font-bold text-base text-white">Convert Phys to Ele</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Turn scary Physical boss slams into Elemental damage handled by your 75%+ Res.
              </p>
              <div className="pt-1 text-[11px] text-amber-200/90 font-medium">
                Eldritch Helm Implicit • Cloak of Flame • Lightning Coil • Dawnbreaker
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-purple-500/30 bg-purple-500/5 space-y-2">
              <div className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-wider">Layer 4 • Recovery</div>
              <h3 className="font-cinzel font-bold text-base text-white">Refill Immediately</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Snap your health bar back to 100% before the follow-up hit arrives.
              </p>
              <div className="pt-1 text-[11px] text-purple-200/90 font-medium">
                Instant Leech Mastery • Life on Hit/Block • High Regen • Recoup • Auto Flasks
              </div>
            </div>
          </div>
        </GuideCollapsibleSection>
      ) : (
        <GuideCollapsibleSection
          id="sec-poe2-layers"
          eyebrow="Step 1 • Path of Exile 2 Survivability"
          title="Core PoE 2 Defensive Layers"
          summary="How Armour, Evasion, Energy Shield, Raise Shield, Belt Charms, and Sekhemas Honour work in Path of Exile 2."
          icon={<Layers className="w-5 h-5" />}
          accent="amber"
          isOpen={!!openSections['sec-poe2-layers']}
          onToggle={() => toggleSection('sec-poe2-layers')}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {POE2_DEFENSE_LAYERS.map((layer) => (
              <article
                key={layer.id}
                className="p-5 rounded-2xl border border-slate-800 bg-slate-950/70 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3.5"
              >
                <div className="space-y-2">
                  <span className="inline-block text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 uppercase">
                    {layer.badge}
                  </span>
                  <h3 className="text-base sm:text-lg font-cinzel font-bold text-white">{layer.name}</h3>
                  <p className="text-xs text-amber-300 font-medium">{layer.tagline}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{layer.plainEnglish}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs space-y-0.5">
                    <div className="font-bold text-rose-300 uppercase tracking-wider text-[10px]">Watch Out</div>
                    <p className="text-slate-300 leading-snug">{layer.trap}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-0.5">
                    <div className="font-bold text-emerald-300 uppercase tracking-wider text-[10px]">SSF Goal</div>
                    <p className="text-slate-200 font-medium leading-snug">{layer.rule}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </GuideCollapsibleSection>
      )}

      {/* SECTION 2: INTERACTIVE CHECKLIST */}
      <GuideCollapsibleSection
        id="sec-checklist"
        eyebrow="Step 2 • Quick Pre-Endgame Audit"
        title={
          gameMode === 'poe1'
            ? 'Defense Checklist Before Red Maps (T14+)'
            : 'Defense Checklist Before Tier 15 Waystones'
        }
        summary="Check off each defensive box before pushing high-tier maps or Waystones to eliminate sudden one-shots."
        icon={<ClipboardCheck className="w-5 h-5" />}
        accent="amber"
        isOpen={!!openSections['sec-checklist']}
        onToggle={() => toggleSection('sec-checklist')}
        badge={
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono font-bold text-emerald-400">
            {completedChecks} / {activeChecklist.length}
          </span>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {activeChecklist.map((item, idx) => {
            const key = `${gameMode}-${idx}`;
            const checked = !!checkedItems[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleChecklist(key)}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-2.5 text-xs transition-all cursor-pointer ${
                  checked
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                    : 'bg-slate-950/70 border-slate-800 text-slate-200 hover:border-slate-600'
                }`}
              >
                {checked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                )}
                <span className={checked ? 'line-through opacity-75' : ''}>{item}</span>
              </button>
            );
          })}
        </div>
      </GuideCollapsibleSection>

      {/* SECTION 3: INTERACTIVE EHP & MITIGATION CALCULATOR */}
      <GuideCollapsibleSection
        id="sec-calc"
        eyebrow={`Step 3 • Live Hit Simulator (${gameMode === 'poe1' ? 'PoE 1 Formula' : 'PoE 2 Formula'})`}
        title="Interactive Hit Mitigation & EHP Calculator"
        summary={
          gameMode === 'poe1'
            ? 'Test whether your character survives real endgame slams using the exact 5x Armour curve, Phys Shift, Spell Suppression, and Endurance Charges.'
            : 'Test whether your character survives Tier 15 Waystone and Pinnacle slams using the steeper 10x PoE 2 Armour curve.'
        }
        icon={<Calculator className="w-5 h-5" />}
        accent="emerald"
        isOpen={!!openSections['sec-calc']}
        onToggle={() => toggleSection('sec-calc')}
        badge={
          <span
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border ${
              calcResult.survives
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
            }`}
          >
            {calcResult.ehp.toLocaleString()} EHP
          </span>
        }
      >
        {/* Presets & Armory Load Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono uppercase text-slate-500 mr-1">Presets:</span>
            {activePresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  hitDamage === preset.damage && hitType === preset.type
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {userAccount && gameMode === 'poe1' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={loadingCharPob}
                onClick={handleLoadLeagueCharacterStats}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {loadingCharPob ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                <span>{loadingCharPob ? 'Pulling League PoB...' : 'Load League PoB'}</span>
              </button>
              <button
                type="button"
                disabled={loadingD1Armory}
                onClick={handleLoadD1ArmoryVitals}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {loadingD1Armory ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Shield className="w-3 h-3" />}
                <span>{loadingD1Armory ? 'Loading Armory...' : 'Load Armory'}</span>
              </button>
            </div>
          )}
        </div>

        {loadedCharLabel && (
          <div className="px-3 py-2 rounded-xl bg-slate-950/80 border border-sky-500/30 text-[11px] font-mono text-sky-300">
            {loadedCharLabel}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Inputs Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
            <label className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5 block">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Incoming Hit Damage</span>
              <input
                type="number"
                min={100}
                step={500}
                value={hitDamage}
                onChange={(e) => setHitDamage(Math.max(100, Number(e.target.value) || 0))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono font-bold focus:outline-none focus:border-emerald-400"
              />
              <div className="flex gap-1 pt-1">
                <button
                  type="button"
                  onClick={() => setHitType('phys_attack')}
                  className={`flex-1 py-1 rounded text-[10px] font-bold cursor-pointer ${
                    hitType === 'phys_attack' ? 'bg-amber-500/25 text-amber-300 border border-amber-500/40' : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  Phys Hit
                </button>
                <button
                  type="button"
                  onClick={() => setHitType('ele_spell')}
                  className={`flex-1 py-1 rounded text-[10px] font-bold cursor-pointer ${
                    hitType === 'ele_spell' ? 'bg-sky-500/25 text-sky-300 border border-sky-500/40' : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  Ele Spell
                </button>
              </div>
            </label>

            <label className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5 block">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Total Life + ES Pool</span>
              <input
                type="number"
                min={500}
                step={250}
                value={hpPool}
                onChange={(e) => setHpPool(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-emerald-300 font-mono font-bold focus:outline-none focus:border-emerald-400"
              />
              <span className="text-[10px] text-slate-500 block">Combined raw hit pool</span>
            </label>

            <label className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5 block">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Armour Rating</span>
              <input
                type="number"
                min={0}
                step={2500}
                value={armour}
                onChange={(e) => setArmour(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-amber-300 font-mono font-bold focus:outline-none focus:border-emerald-400"
              />
              <span className="text-[10px] text-slate-500 block">
                {gameMode === 'poe1' ? 'Armour / (Armour + 5× Hit)' : 'Armour / (Armour + 10× Hit)'}
              </span>
            </label>

            <label className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5 block">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Max Elemental Res (%)</span>
              <input
                type="number"
                min={0}
                max={90}
                value={maxEleRes}
                onChange={(e) => setMaxEleRes(Math.min(90, Math.max(0, Number(e.target.value) || 0)))}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sky-300 font-mono font-bold focus:outline-none focus:border-emerald-400"
              />
              <span className="text-[10px] text-slate-500 block">75% baseline, 90% hard cap</span>
            </label>

            {gameMode === 'poe1' && (
              <>
                <label className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5 block">
                  <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Phys Taken As Ele (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={physTakenAsEle}
                    onChange={(e) => setPhysTakenAsEle(Math.min(80, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-purple-300 font-mono font-bold focus:outline-none focus:border-emerald-400"
                  />
                  <span className="text-[10px] text-slate-500 block">Helm implicits, Cloak of Flame</span>
                </label>

                <label className="p-3 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5 block">
                  <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Endurance Charges (4%)</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={enduranceCharges}
                    onChange={(e) => setEnduranceCharges(Math.min(10, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-rose-300 font-mono font-bold focus:outline-none focus:border-emerald-400"
                  />
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setSuppressionCapped((v) => !v)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                        suppressionCapped ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300' : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      100% Suppress
                    </button>
                    <button
                      type="button"
                      onClick={() => setHasFortify((v) => !v)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                        hasFortify ? 'bg-amber-500/20 border-amber-400/50 text-amber-300' : 'bg-slate-900 border-slate-700 text-slate-400'
                      }`}
                    >
                      Fortify (20%)
                    </button>
                  </div>
                </label>
              </>
            )}
          </div>

          {/* Live Output Readout */}
          <div
            className={`lg:col-span-4 p-4 rounded-2xl border flex flex-col justify-between space-y-4 ${
              calcResult.survives
                ? 'bg-emerald-950/25 border-emerald-500/40'
                : 'bg-rose-950/30 border-rose-500/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase text-slate-300">Simulation Verdict</span>
              <span
                className={`px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold uppercase ${
                  calcResult.survives
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                    : 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
                }`}
              >
                {calcResult.survives ? 'Survived Hit' : 'Lethal One-Shot'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400">Damage Taken</div>
                <div className="text-xl font-mono font-bold text-white mt-0.5">
                  {calcResult.finalDamage.toLocaleString()}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <div className="text-[10px] font-mono uppercase text-slate-400">Total Mitigated</div>
                <div className="text-xl font-mono font-bold text-emerald-400 mt-0.5">
                  {calcResult.mitigatedPct}%
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono uppercase text-[10px]">Max Hit EHP</span>
              <span className="font-mono font-bold text-amber-300 text-sm">
                {calcResult.ehp.toLocaleString()} EHP
              </span>
            </div>

            <div className="text-xs text-slate-300 leading-relaxed">
              {calcResult.survives ? (
                <span>
                  You survive with <strong className="text-emerald-300">{calcResult.remainingHp.toLocaleString()} HP</strong> left.
                </span>
              ) : (
                <span>
                  Overkill by <strong className="text-rose-300">{Math.abs(calcResult.remainingHp).toLocaleString()} damage</strong>. Add Phys Shift, Max Res, or a larger Hit Pool.
                </span>
              )}
            </div>
          </div>
        </div>
      </GuideCollapsibleSection>

      {/* POE 1 DEEP-DIVE SECTIONS */}
      {gameMode === 'poe1' && (
        <>
          {/* SECTION 4: PROGRESSION TARGETS */}
          <GuideCollapsibleSection
            id="sec-milestones"
            eyebrow="Step 4 • Stage-by-Stage Targets"
            title="Progression Levers: What You Need at Every Stage"
            summary="Clear Life, Resistance, Mitigation, and Recovery benchmarks from Acts 1–10 through T16 maps and Pinnacle bosses."
            icon={<Award className="w-5 h-5" />}
            accent="sky"
            isOpen={!!openSections['sec-milestones']}
            onToggle={() => toggleSection('sec-milestones')}
          >
            <div className="space-y-2.5">
              {DEFENSIVE_MILESTONES.map((m) => {
                const isExpanded = expandedMilestone === m.id;
                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border overflow-hidden transition-all ${
                      isExpanded ? 'border-sky-500/40 bg-slate-950/80' : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleMilestone(m.id)}
                      className="w-full p-4 flex items-center justify-between text-left gap-3 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30 uppercase">
                          {m.badge}
                        </span>
                        <h3 className="text-sm sm:text-base font-cinzel font-bold text-white">{m.title}</h3>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-slate-400 hidden md:inline">{m.subtitle}</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="p-4 border-t border-slate-800 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <span className="text-slate-400 uppercase font-mono text-[10px]">Target Hit Pool</span>
                            <div className="font-bold text-emerald-400">{m.targetPool}</div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <span className="text-slate-400 uppercase font-mono text-[10px]">Resistances</span>
                            <div className="font-bold text-sky-400">{m.resistances}</div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <span className="text-slate-400 uppercase font-mono text-[10px]">Core Mitigation</span>
                            <div className="font-bold text-amber-400">{m.coreMitigation}</div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <span className="text-slate-400 uppercase font-mono text-[10px]">Recovery Engine</span>
                            <div className="font-bold text-purple-400">{m.recoveryAndFlasks}</div>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs space-y-1">
                          <div className="font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5 text-[10px]">
                            <AlertTriangle className="w-3.5 h-3.5" /> Common Failure Point
                          </div>
                          <p className="text-slate-300 leading-relaxed">{m.failurePoint}</p>
                        </div>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {m.actionChecklist.map((item, idx) => (
                            <li key={idx} className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-start gap-2 text-slate-200">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </GuideCollapsibleSection>

          {/* SECTION 5: THE 10 CORE DEFENSIVE ARCHETYPES */}
          <GuideCollapsibleSection
            id="sec-mechanics"
            eyebrow="Step 5 • Mechanics Reference"
            title="The 10 Core Defensive Archetypes"
            summary="Plain-English breakdown of Armour, Evasion, Energy Shield, Spell Suppression, Block, Damage Shift, and Recovery—including traps to avoid."
            icon={<Shield className="w-5 h-5" />}
            accent="amber"
            isOpen={!!openSections['sec-mechanics']}
            onToggle={() => toggleSection('sec-mechanics')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DEFENSE_MECHANICS.map((mech) => (
                <article
                  key={mech.id}
                  className="p-5 rounded-2xl border border-slate-800 bg-slate-950/75 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3.5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                      <div>
                        <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 uppercase">
                          {mech.category}
                        </span>
                        <h3 className="text-base sm:text-lg font-cinzel font-bold text-white mt-1">{mech.name}</h3>
                      </div>
                      <div className="text-right text-[10px] font-mono text-slate-400 shrink-0">
                        <div>Diff: <span className="font-bold text-slate-200">{mech.difficulty}</span></div>
                        <div>{mech.setupTime}</div>
                      </div>
                    </div>

                    <p className="text-xs text-amber-300 font-medium">{mech.tagline}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{mech.plainEnglish}</p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-0.5">
                        <div className="font-bold text-emerald-300 uppercase tracking-wider text-[10px]">Rule of Thumb</div>
                        <p className="text-slate-200 leading-snug">{mech.ruleOfThumb}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-0.5">
                        <div className="font-bold text-rose-300 uppercase tracking-wider text-[10px]">Avoid This Trap</div>
                        <p className="text-slate-300 leading-snug">{mech.theTrap}</p>
                      </div>
                    </div>

                    <ul className="space-y-1 text-xs text-slate-300 pt-1">
                      {mech.howToScale.map((scale, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-1.5">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{scale}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </GuideCollapsibleSection>

          {/* SECTION 6: CLASS DEFENSIVE BLUEPRINTS (TABBED FOR EASY READING) */}
          <GuideCollapsibleSection
            id="sec-classes"
            eyebrow="Step 6 • Class Architecture"
            title="Class Defensive Blueprints"
            summary="Select your starting class to see its natural defensive identity, core auras, keystones, and SSF gearing priorities."
            icon={<Heart className="w-5 h-5" />}
            accent="purple"
            isOpen={!!openSections['sec-classes']}
            onToggle={() => toggleSection('sec-classes')}
          >
            {/* Class Picker Pills */}
            <div className="flex flex-wrap gap-1.5">
              {CLASS_DEFENSIVE_BLUEPRINTS.map((cls) => {
                const active = activeClassBlueprint?.classId === cls.classId;
                return (
                  <button
                    key={cls.classId}
                    type="button"
                    onClick={() => setSelectedClassId(cls.classId)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-purple-500/20 border-purple-400/60 text-white shadow-sm'
                        : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {cls.className}
                  </button>
                );
              })}
            </div>

            {activeClassBlueprint && (
              <div className="p-5 rounded-2xl border border-slate-800 bg-slate-950/75 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <span className="text-[10px] px-2.5 py-0.5 rounded font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 uppercase">
                      {activeClassBlueprint.primaryArchetype}
                    </span>
                    <h3 className="text-xl font-cinzel font-bold text-white mt-1">{activeClassBlueprint.className}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{activeClassBlueprint.identity}</p>
                  </div>
                  <div className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 self-start sm:self-center text-right">
                    <div className="text-[9px] text-slate-400 uppercase font-mono">Setup Difficulty</div>
                    <div className="text-xs font-bold text-emerald-400">{activeClassBlueprint.difficultyRating}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase font-mono text-slate-400">Ascendancy Synergy</h4>
                    <div className="space-y-2">
                      {activeClassBlueprint.ascendancyHighlights.map((asc, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-0.5">
                          <div className="text-xs font-bold text-white">{asc.name}</div>
                          <div className="text-[11px] text-slate-300 leading-relaxed">{asc.benefit}</div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase font-mono text-sky-300">Core Auras</div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeClassBlueprint.coreAuras.map((aura, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-slate-950 text-slate-200 text-[11px] font-medium border border-sky-500/25">
                            {aura}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase font-mono text-slate-400">Practical SSF Gearing</h4>
                    <ul className="space-y-2 text-xs text-slate-300 bg-slate-900/90 p-4 rounded-xl border border-slate-800">
                      {activeClassBlueprint.ssfGearingTips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-emerald-400 font-bold">✓</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1.5">
                      <div className="text-[10px] font-bold uppercase font-mono text-amber-300">Key Keystones</div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeClassBlueprint.keyKeystones.map((ks, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-slate-950 text-slate-200 text-[11px] font-medium border border-amber-500/25">
                            {ks}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </GuideCollapsibleSection>

          {/* SECTION 7: SUFFIX ECONOMICS */}
          <GuideCollapsibleSection
            id="sec-suffixes"
            eyebrow="Step 7 • Gear Crafting Pressure"
            title="The Suffix War: Prefix vs. Suffix Economics in SSF"
            summary="Understand why Resistances, Attributes, Chaos Res, and Spell Suppression all fight for the same 3 Suffix slots on every rare item."
            icon={<Columns className="w-5 h-5" />}
            accent="rose"
            isOpen={!!openSections['sec-suffixes']}
            onToggle={() => toggleSection('sec-suffixes')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SUFFIX_PREFIX_ITEMS.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border space-y-4 ${
                    item.type === 'Suffix'
                      ? 'border-rose-500/35 bg-rose-500/5'
                      : 'border-sky-500/35 bg-sky-500/5'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span
                      className={`text-xs font-mono font-bold uppercase px-2.5 py-0.5 rounded ${
                        item.type === 'Suffix'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-sky-500/20 text-sky-300'
                      }`}
                    >
                      {item.type} Slots (Max 3 per item)
                    </span>
                    <span className="text-xs font-bold text-slate-300">{item.statCategory}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.stats.map((stat, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2.5 py-1 rounded-lg bg-slate-950/80 text-xs font-medium text-slate-200 border border-slate-800"
                      >
                        {stat}
                      </span>
                    ))}
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                    <strong className="text-amber-300">SSF Strategy:</strong> {item.ssfStrategy}
                  </div>
                </div>
              ))}
            </div>
          </GuideCollapsibleSection>

          {/* SECTION 8: THE PANTHEON */}
          <GuideCollapsibleSection
            id="sec-pantheon"
            eyebrow="Step 8 • Free Hole Patching"
            title="The Pantheon: Free Immunities & Boss Captures"
            summary="Solve Freeze, Burning Ground, Poison, and Chaos DoT for zero gear slots using Major and Minor Pantheon souls."
            icon={<Crown className="w-5 h-5" />}
            accent="cyan"
            isOpen={!!openSections['sec-pantheon']}
            onToggle={() => toggleSection('sec-pantheon')}
          >
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 w-fit">
              {(['All', 'Major', 'Minor'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPantheonFilter(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    pantheonFilter === tab
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPantheons.map((soul) => (
                <div
                  key={soul.id}
                  className="p-4 rounded-2xl border border-slate-800 bg-slate-950/75 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <Crown className={`w-4 h-4 ${soul.type === 'Major' ? 'text-amber-400' : 'text-cyan-400'}`} />
                        <h3 className="font-cinzel font-bold text-base text-white">{soul.name}</h3>
                      </div>
                      <span
                        className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded ${
                          soul.type === 'Major'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        }`}
                      >
                        {soul.type} Soul
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="text-slate-300">{soul.baseEffect}</p>
                      <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 space-y-0.5">
                        <span className="text-[10px] uppercase font-mono font-bold text-cyan-300 block">
                          Captured Upgrade
                        </span>
                        <p className="text-slate-200 font-medium leading-relaxed">{soul.upgradeEffect}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                    <div className="font-bold text-slate-200">
                      {soul.captureMap} ({soul.captureBoss})
                    </div>
                    <div className="text-[11px] text-emerald-400 font-medium">
                      {soul.whyItMatters}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GuideCollapsibleSection>
        </>
      )}
    </article>
  );
};
