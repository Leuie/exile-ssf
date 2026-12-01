import React, { useMemo, useState, useEffect } from 'react';
import {
  Swords,
  Flame,
  Sparkles,
  Layers,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Award,
  Zap,
  Target,
  Wrench,
  Hammer,
  ArrowRight,
  Sliders,
  Activity
} from 'lucide-react';
import {
  OFFENSE_PILLARS,
  OFFENSIVE_MILESTONES,
  OFFENSIVE_MECHANICS,
  OFFENSIVE_ARCHETYPES
} from '../data/offensesData';
import type { UserAccount } from '../types';
import { fetchUserToolState } from '../services/cloudSync';
import type { CharacterGearSnapshot } from './profile/CharacterPaperdollView';
import { loadSavedCalcConfig, calculateCharacterStats, type PoeCalcBreakdown } from '../utils/poeCalcEngine';
import {
  GuideCollapsibleSection,
  GuideTableOfContents,
  type GuideTocItem
} from './shared/GuideCollapsibleSection';

type GameMode = 'poe1' | 'poe2';

interface AilmentEntry {
  id: string;
  name: string;
  game: 'both' | 'poe1' | 'poe2';
  element: string;
  color: string;
  baseRule: string;
  scalingTips: string;
  poe2Note: string;
}

const AILMENT_REFERENCE: AilmentEntry[] = [
  {
    id: 'ignite',
    name: 'Ignite (Fire DoT)',
    game: 'both',
    element: 'Fire',
    color: 'text-orange-400 border-orange-500/35 bg-orange-500/10',
    baseRule: 'PoE 1: Deals 90% of base Fire hit per second over 4s. Only the single strongest Ignite deals damage (unless using Emberwake).',
    scalingTips: 'Scale with Base Hit size, Fire DoT Multiplier, Burning Damage, Exposure, and Flammability. Spell Damage does not scale Ignite.',
    poe2Note: 'PoE 2: Ignite magnitude scales directly off the final post-mitigation Fire hit (including Crits and Penetration). Bigger hit = bigger Ignite.'
  },
  {
    id: 'poison',
    name: 'Poison (Chaos DoT)',
    game: 'both',
    element: 'Chaos / Phys',
    color: 'text-emerald-400 border-emerald-500/35 bg-emerald-500/10',
    baseRule: 'PoE 1: Deals 30% of combined base Phys + Chaos hit per second for 2s. Stacks infinitely with Attack/Cast speed.',
    scalingTips: 'Scale with Attack/Cast speed, Wither (up to 90% increased chaos damage taken), Poison Duration, and Chaos DoT Multiplier.',
    poe2Note: 'PoE 2: Capped at 1 Poison stack by default unless scaled via passive tree, supports, or Pathfinder ascendancy.'
  },
  {
    id: 'bleed',
    name: 'Bleed (Physical DoT)',
    game: 'both',
    element: 'Physical',
    color: 'text-rose-400 border-rose-500/35 bg-rose-500/10',
    baseRule: 'PoE 1: Deals 70% of base Physical attack hit per second for 5s (210% while moving or Aggravated).',
    scalingTips: 'Use Aggravate (Gladiator or tree) to force moving damage on stationary bosses. Scale with high top-end Phys weapons and Phys DoT Multi.',
    poe2Note: 'PoE 2: Bleed only applies if the Physical hit deals damage to Enemy Life (hits fully absorbed by Energy Shield cannot inflict Bleed).'
  },
  {
    id: 'shock_chill',
    name: 'Shock & Chill (Debuffs)',
    game: 'both',
    element: 'Lightning / Cold',
    color: 'text-sky-400 border-sky-500/35 bg-sky-500/10',
    baseRule: 'Shock makes enemies take up to 50% increased damage (20% base in PoE 2). Chill slows enemy Action Speed by up to 30%.',
    scalingTips: 'Threshold scales against enemy Ailment Threshold. Stack % Increased Effect of Non-Damaging Ailments to push pinnacle boss Shocks higher.',
    poe2Note: 'PoE 2: Shock has a flat 20% increased damage taken baseline and scales linearly with Magnitude of Shock passives.'
  },
  {
    id: 'freeze_electrocute',
    name: 'Freeze & Electrocute',
    game: 'poe2',
    element: 'Cold / Lightning',
    color: 'text-cyan-300 border-cyan-500/35 bg-cyan-500/10',
    baseRule: 'PoE 2 introduces visible buildup bars on bosses for Freeze (Cold) and Electrocute (Lightning with Electrocute support or skills).',
    scalingTips: 'Freezing or Electrocuting a pinnacle boss completely locks them out of mechanics for 4+ seconds, creating huge burst windows.',
    poe2Note: 'Combine Freeze buildup with Heavy Stun to chain-lock bosses during dangerous phases.'
  }
];

const POE2_OFFENSE_SYSTEMS = [
  {
    id: 'p2-conv',
    badge: 'Critical Rule Change',
    name: 'Final Damage Type Conversion Only',
    tagline: 'No more double-dipping pre-conversion Increased Damage modifiers.',
    detail:
      'In Path of Exile 2, when a skill converts Physical damage to Fire or Lightning, ONLY modifiers matching the final converted damage type apply. Stacking % Increased Physical Damage on the tree will NOT scale a 100% Lightning-converted bow skill (local weapon % Physical still scales base weapon damage first).',
    rule: 'Scale flat weapon damage locally, then stack % Increased Elemental or Lightning damage on the passive tree.'
  },
  {
    id: 'p2-gem-levels',
    badge: 'Primary Scaling Lever',
    name: '+Levels to Skill Gems & Support Uniqueness',
    tagline: 'Gem levels remain the single strongest DPS multiplier in PoE 2.',
    detail:
      'Because you can only slot one copy of each Support Gem across your entire character in PoE 2, raw +Levels to Melee, Projectile, Spell, or Minion skills on Weapons, Amulets, Focuses, and Gloves provide massive exponential base damage scaling.',
    rule: 'Prioritize +3 to +5 Skill Levels on weapons and +2 on Amulets while balancing rising Mana costs.'
  },
  {
    id: 'p2-armour-break',
    badge: 'Physical & Bossing',
    name: 'Armour Break, Exposure & Curses',
    tagline: 'Stripping boss defenses multiplies every follow-up hit.',
    detail:
      'Fully Breaking an enemy’s Armour increases Physical damage taken by 20% (and can be consumed by payoff skills for huge bursts). Elemental Exposure removes 20% enemy resistance, stacking cleanly with Flammability, Frostbite, or Conductivity.',
    rule: 'Automate Exposure or Curses via Cast on Freeze/Shock or Blasphemy Spirit reservations for effortless boss uptime.'
  },
  {
    id: 'p2-weapon-swap',
    badge: 'Dual Specialization',
    name: 'Weapon Set Passive Tree Specialization',
    tagline: 'Run one tree for map clearing and a second tree for single-target bosses.',
    detail:
      'Path of Exile 2 lets you allocate up to 24 Weapon Set Passive Points that automatically swap the instant you cast a skill bound to Weapon Set 1 or Weapon Set 2. Use Set 1 for AoE/Clear speed and Set 2 for Curse Effect, Exposure, or Boss Burst.',
    rule: 'Bind your Curse or Sigil of Power to Weapon Set 2 with a dedicated +Level / Curse Effect staff.'
  }
];

interface OffensesViewProps {
  selectedGame?: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

export const OffensesView: React.FC<OffensesViewProps> = ({
  selectedGame = 'poe1',
  onSelectGame,
  userAccount
}) => {
  const gameMode: GameMode = selectedGame;

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    'sec-live-offenses': true,
    'sec-pipeline': true,
    'sec-pillars': true,
    'sec-poe2-systems': true,
    'sec-ailments': true,
    'sec-offense-milestones': false,
    'sec-offense-mechanics': false,
    'sec-archetypes': false
  });

  const [expandedMilestone, setExpandedMilestone] = useState<string | null>('campaign');
  const [selectedAilment, setSelectedAilment] = useState<string>('ignite');
  const [armorySnap, setArmorySnap] = useState<CharacterGearSnapshot | null>(null);
  const [armoryCalc, setArmoryCalc] = useState<PoeCalcBreakdown | null>(null);
  const [loadingArmory, setLoadingArmory] = useState<boolean>(false);

  // Interactive Multiplier Sandbox State
  const [existingIncreased, setExistingIncreased] = useState<number>(400);
  const [enemyRes, setEnemyRes] = useState<number>(50);

  const handleLoadArmoryOffense = async () => {
    const handle = userAccount?.displayName?.trim();
    if (!handle) return;
    setLoadingArmory(true);
    try {
      const raw = await fetchUserToolState<Record<string, any>>(handle, 'character_gear_snapshots');
      if (raw && typeof raw === 'object') {
        const list: CharacterGearSnapshot[] = [];
        for (const [k, v] of Object.entries(raw)) {
          if (k !== '__lastSelectedChar' && v && typeof v === 'object' && v.character) {
            list.push(v as CharacterGearSnapshot);
          }
        }
        list.sort((a, b) => new Date(b.syncedAtIso || 0).getTime() - new Date(a.syncedAtIso || 0).getTime());
        if (list[0]) {
          setArmorySnap(list[0]);
          setArmoryCalc(calculateCharacterStats(list[0], loadSavedCalcConfig(list[0])));
        }
      }
    } catch {}
    setLoadingArmory(false);
  };

  useEffect(() => {
    if (gameMode === 'poe1' && userAccount?.displayName) {
      handleLoadArmoryOffense();
    }
  }, [userAccount?.displayName, gameMode]);

  const handleSwitchGame = (next: GameMode) => {
    if (onSelectGame) {
      onSelectGame(next);
    }
  };

  const comparison = useMemo(() => {
    const baseIncMult = 1 + existingIncreased / 100;
    const baseResMult = 1 - enemyRes / 100;

    const gainFrom50Inc = (((baseIncMult + 0.5) / baseIncMult) - 1) * 100;
    const gainFrom30More = 30;
    const effectiveAfterPen = gameMode === 'poe2' ? Math.max(0, enemyRes - 30) : enemyRes - 30;
    const newResMult = 1 - effectiveAfterPen / 100;
    const gainFrom30Pen = baseResMult > 0 ? ((newResMult / baseResMult) - 1) * 100 : 30;

    return {
      gainFrom50Inc: gainFrom50Inc.toFixed(1),
      gainFrom30More: gainFrom30More.toFixed(1),
      gainFrom30Pen: gainFrom30Pen.toFixed(1)
    };
  }, [existingIncreased, enemyRes, gameMode]);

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

  const showLiveOffenses = gameMode === 'poe1' && Boolean(userAccount?.displayName);

  const tocItems: GuideTocItem[] = useMemo(() => {
    if (gameMode === 'poe2') {
      return [
        { id: 'sec-pipeline', label: 'Damage Pipeline', shortNote: '6 steps + DPS sandbox', icon: <Sliders className="w-3.5 h-3.5" />, accentClass: 'text-amber-400' },
        { id: 'sec-poe2-systems', label: 'Core PoE 2 Systems', shortNote: 'Conversion, Gem Lv & Swaps', icon: <Layers className="w-3.5 h-3.5" />, accentClass: 'text-sky-400' },
        { id: 'sec-ailments', label: 'Ailments & Debuffs', shortNote: 'Ignite, Poison, Shock, Freeze', icon: <Flame className="w-3.5 h-3.5" />, accentClass: 'text-orange-400' }
      ];
    }
    const items: GuideTocItem[] = [];
    if (showLiveOffenses) {
      items.push({
        id: 'sec-live-offenses',
        label: 'Live Character Offenses',
        shortNote: 'Synced Armory stats',
        icon: <Activity className="w-3.5 h-3.5" />,
        accentClass: 'text-indigo-400'
      });
    }
    items.push(
      { id: 'sec-pipeline', label: 'Damage Pipeline', shortNote: '6 steps + DPS sandbox', icon: <Sliders className="w-3.5 h-3.5" />, accentClass: 'text-amber-400' },
      { id: 'sec-pillars', label: 'The 4 Pillars', shortNote: 'Core scaling buckets', icon: <Layers className="w-3.5 h-3.5" />, accentClass: 'text-sky-400' },
      { id: 'sec-ailments', label: 'Ailments & Debuffs', shortNote: 'Ignite, Poison, Bleed, Shock', icon: <Flame className="w-3.5 h-3.5" />, accentClass: 'text-orange-400' },
      { id: 'sec-offense-milestones', label: 'Progression Targets', shortNote: 'Campaign to Pinnacles', icon: <Award className="w-3.5 h-3.5" />, accentClass: 'text-emerald-400' },
      { id: 'sec-offense-mechanics', label: 'Offensive Mechanics', shortNote: 'Detailed system guide', icon: <Target className="w-3.5 h-3.5" />, accentClass: 'text-rose-400' },
      { id: 'sec-archetypes', label: 'Core Archetypes', shortNote: 'SSF gear priorities', icon: <Wrench className="w-3.5 h-3.5" />, accentClass: 'text-purple-400' }
    );
    return items;
  }, [gameMode, showLiveOffenses]);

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

  const visibleAilments = AILMENT_REFERENCE.filter(
    (a) => a.game === 'both' || a.game === gameMode
  );
  const activeAilment =
    visibleAilments.find((a) => a.id === selectedAilment) || visibleAilments[0];

  const pipelineSteps = [
    { step: '1', label: 'Base & Added Flat', sub: 'Weapon DPS or Gem Level + Flat Rings' },
    {
      step: '2',
      label: 'Damage Conversion',
      sub: gameMode === 'poe1' ? 'Phys → Light → Cold → Fire → Chaos' : 'Scales by Final Type Only'
    },
    { step: '3', label: 'Sum of % Increased', sub: 'Additive bucket (diminishing returns)' },
    { step: '4', label: 'Product of % More', sub: 'Multiplicative supports & ascendancies' },
    { step: '5', label: 'Crit & Action Speed', sub: 'Crit Chance × Crit Multi × APS/CPS' },
    { step: '6', label: 'Enemy Mitigation', sub: 'Curses, Exposure, Penetration, Wither' }
  ];

  return (
    <article className="space-y-6 w-full pb-20 font-sans text-slate-200">
      {/* 1. Header Masthead: Offense & How to Scale It + Synced Game Toggle + Table of Contents */}
      <header className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0e1320] via-[#111827] to-[#0b0f19] p-5 sm:p-6 shadow-xl space-y-5">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              <Swords className="w-3.5 h-3.5" />
              Damage Scaling &amp; Multiplier Guide
            </div>
            <h1 className="text-2xl sm:text-3xl font-cinzel font-bold tracking-tight text-white">
              Offense &amp; How to Scale It
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Follow the exact damage calculation pipeline, compare Increased vs. More vs. Resistance Shred upgrades, and scale ailments cleanly in {gameMode === 'poe1' ? 'Path of Exile 1' : 'Path of Exile 2'}.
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

      {/* 2. Live Character Offenses (Moved below Offense & How to Scale It, renamed, collapsible) */}
      {showLiveOffenses && (
        <GuideCollapsibleSection
          id="sec-live-offenses"
          eyebrow="Synced Armory Snapshot"
          title="Live Character Offenses"
          summary="Inspect your active synced character's main skill links, weapon DPS, hit chance, charges, curses, and auras."
          icon={<Activity className="w-5 h-5" />}
          accent="indigo"
          isOpen={!!openSections['sec-live-offenses']}
          onToggle={() => toggleSection('sec-live-offenses')}
          badge={
            armorySnap ? (
              <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/35 text-[11px] font-mono font-bold text-indigo-200 hidden sm:inline">
                {armorySnap.character.name}
              </span>
            ) : undefined
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-400">
              Powered by the same PoB-verified calculation engine used in Character Armory &amp; Build Doctor.
            </p>
            <button
              type="button"
              disabled={loadingArmory}
              onClick={handleLoadArmoryOffense}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {loadingArmory ? 'Loading Armory...' : armorySnap ? `Refresh ${armorySnap.character.name}` : 'Load My Synced Armory'}
            </button>
          </div>

          {armorySnap && armoryCalc ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="text-[10px] uppercase text-slate-500">Main Skill</div>
                <div className="font-bold text-indigo-200 truncate mt-0.5">
                  {armoryCalc.mainSkill ? `${armoryCalc.mainSkill.name} (${armoryCalc.mainSkill.linkCount}L)` : '—'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="text-[10px] uppercase text-slate-500">Weapon DPS</div>
                <div className="font-bold text-amber-300 mt-0.5">
                  {armoryCalc.offense.weaponTotalDps > 0
                    ? `${armoryCalc.offense.weaponTotalDps} (${armoryCalc.offense.weaponPdps}/${armoryCalc.offense.weaponEdps})`
                    : 'Spell / Minion'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="text-[10px] uppercase text-slate-500">Hit Chance / Acc</div>
                <div className={`font-bold mt-0.5 ${armoryCalc.offense.hitChancePct >= 99 ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {armoryCalc.offense.hitChancePct}% ({armoryCalc.offense.accuracy.toLocaleString()})
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="text-[10px] uppercase text-slate-500">Frenzy / Power</div>
                <div className="font-bold text-emerald-300 mt-0.5">
                  +{armoryCalc.offense.frenzyMoreDmgPct}% More / +{armoryCalc.offense.powerIncCritPct}% Crit
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="text-[10px] uppercase text-slate-500">Curse / Mark</div>
                <div className="font-bold text-purple-300 truncate mt-0.5">
                  {armoryCalc.detectedCurses.join(', ') || 'None'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800">
                <div className="text-[10px] uppercase text-slate-500">Active Auras</div>
                <div className="font-bold text-sky-300 truncate mt-0.5" title={armoryCalc.detectedAuras.join(', ')}>
                  {armoryCalc.detectedAuras.length} ({armoryCalc.detectedAuras.slice(0, 2).join(', ')})
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 text-xs text-slate-400">
              No synced Armory character loaded yet. Click <strong>Load My Synced Armory</strong> or sync a character in Character Armory first.
            </div>
          )}
        </GuideCollapsibleSection>
      )}

      {/* 3. Visual Damage Conversion & Scaling Pipeline + Interactive Multiplier Sandbox */}
      <GuideCollapsibleSection
        id="sec-pipeline"
        eyebrow={`Step 1 • Damage Order (${gameMode === 'poe1' ? 'PoE 1' : 'PoE 2'})`}
        title="How Your Hit Multiplies From Base to Boss Damage"
        summary="Follow the 6-step damage formula and test why More multipliers and Resistance Shred beat extra Increased damage."
        icon={<Sliders className="w-5 h-5" />}
        accent="amber"
        isOpen={!!openSections['sec-pipeline']}
        onToggle={() => toggleSection('sec-pipeline')}
      >
        {/* 6 Step Visual Pipeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          {pipelineSteps.map((item, idx) => (
            <div key={item.step} className="relative flex items-stretch">
              <div className="w-full p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="w-5 h-5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-mono font-bold flex items-center justify-center">
                    {item.step}
                  </span>
                  {idx < pipelineSteps.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600 hidden lg:block" />
                  )}
                </div>
                <div className="text-xs font-bold text-white leading-tight">{item.label}</div>
                <div className="text-[11px] text-slate-400 leading-snug">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Multiplier Comparison Sandbox */}
        <div className="pt-4 border-t border-slate-800 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Upgrade Comparison Sandbox
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Enter your current % Increased Damage and Boss Resistance to see which upgrade gives the biggest real DPS boost.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 font-mono text-[10px] uppercase">Existing % Increased:</span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={existingIncreased}
                  onChange={(e) => setExistingIncreased(Math.max(0, Number(e.target.value) || 0))}
                  className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-amber-300 font-mono font-bold text-right"
                />
              </label>

              <label className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 font-mono text-[10px] uppercase">Boss Res (%):</span>
                <input
                  type="number"
                  min={0}
                  max={75}
                  step={5}
                  value={enemyRes}
                  onChange={(e) => setEnemyRes(Math.min(75, Math.max(0, Number(e.target.value) || 0)))}
                  className="w-14 bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-sky-300 font-mono font-bold text-right"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1">
              <div className="text-[10px] font-mono uppercase text-slate-400">Option A • Additive Bucket</div>
              <div className="text-xs font-bold text-slate-200">Add +50% Increased Damage</div>
              <div className="text-2xl font-mono font-bold text-slate-300 pt-1">
                +{comparison.gainFrom50Inc}% <span className="text-xs font-normal text-slate-500">real DPS</span>
              </div>
              <p className="text-[11px] text-slate-400">Diluted by your existing {existingIncreased}% increased pool.</p>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-1">
              <div className="text-[10px] font-mono uppercase text-amber-300">Option B • Multiplicative Bucket</div>
              <div className="text-xs font-bold text-white">Add 30% More Damage Support</div>
              <div className="text-2xl font-mono font-bold text-amber-400 pt-1">
                +{comparison.gainFrom30More}% <span className="text-xs font-normal text-amber-200/70">real DPS</span>
              </div>
              <p className="text-[11px] text-slate-300">Always multiplies your entire final hit with zero dilution.</p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35 space-y-1">
              <div className="text-[10px] font-mono uppercase text-emerald-300">Option C • Boss Res Shred</div>
              <div className="text-xs font-bold text-white">Apply 30% Curse / Exposure / Pen</div>
              <div className="text-2xl font-mono font-bold text-emerald-400 pt-1">
                +{comparison.gainFrom30Pen}% <span className="text-xs font-normal text-emerald-200/70">real DPS</span>
              </div>
              <p className="text-[11px] text-slate-300">Against a {enemyRes}% res boss, shredding resistance scales superlinearly.</p>
            </div>
          </div>
        </div>
      </GuideCollapsibleSection>

      {/* 4. CORE SCALING SYSTEMS (4 PILLARS FOR POE 1 / POE 2 CORE SYSTEMS) */}
      {gameMode === 'poe1' ? (
        <GuideCollapsibleSection
          id="sec-pillars"
          eyebrow="Step 2 • Foundational Buckets"
          title="The 4 Pillars of Offensive Scaling"
          summary="Balance Base Damage, Increased %, More %, and Enemy Resistance Shred instead of over-investing in just one bucket."
          icon={<Layers className="w-5 h-5" />}
          accent="sky"
          isOpen={!!openSections['sec-pillars']}
          onToggle={() => toggleSection('sec-pillars')}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {OFFENSE_PILLARS.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-2xl border border-amber-500/30 bg-slate-950/75 space-y-2.5 hover:border-amber-400/60 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-400 font-mono font-bold text-xs flex items-center justify-center border border-amber-500/30">
                    P{p.pillarNumber}
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-300">
                    Pillar
                  </span>
                </div>
                <h3 className="font-bold text-white text-sm">{p.name}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{p.description}</p>
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 space-y-0.5">
                  <div className="font-mono font-bold text-amber-400 text-[10px] uppercase">Math Rule</div>
                  <div>{p.mathExample}</div>
                </div>
              </div>
            ))}
          </div>
        </GuideCollapsibleSection>
      ) : (
        <GuideCollapsibleSection
          id="sec-poe2-systems"
          eyebrow="Step 2 • Path of Exile 2 Offensive Architecture"
          title="Core PoE 2 Damage Systems"
          summary="Key offensive rule changes in PoE 2: final-type conversion, +Skill Gem levels, Armour Break, and Weapon Set swaps."
          icon={<Layers className="w-5 h-5" />}
          accent="sky"
          isOpen={!!openSections['sec-poe2-systems']}
          onToggle={() => toggleSection('sec-poe2-systems')}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {POE2_OFFENSE_SYSTEMS.map((sys) => (
              <article
                key={sys.id}
                className="p-5 rounded-2xl border border-slate-800 bg-slate-950/75 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3.5"
              >
                <div className="space-y-2">
                  <span className="inline-block text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 uppercase">
                    {sys.badge}
                  </span>
                  <h3 className="text-base sm:text-lg font-cinzel font-bold text-white">{sys.name}</h3>
                  <p className="text-xs text-amber-300 font-medium">{sys.tagline}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{sys.detail}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs">
                  <div className="font-bold text-emerald-300 uppercase tracking-wider text-[10px] mb-0.5">SSF Priority</div>
                  <p className="text-slate-200 font-medium">{sys.rule}</p>
                </div>
              </article>
            ))}
          </div>
        </GuideCollapsibleSection>
      )}

      {/* 5. INTERACTIVE AILMENT & STATUS REFERENCE */}
      <GuideCollapsibleSection
        id="sec-ailments"
        eyebrow={`Step 3 • Status & DoT Reference (${gameMode === 'poe1' ? 'PoE 1' : 'PoE 2'})`}
        title="Ailment Scaling & Status Thresholds"
        summary="Pick an ailment to see its base formula, best SSF scaling levers, and how PoE 2 changes the mechanic."
        icon={<Flame className="w-5 h-5" />}
        accent="amber"
        isOpen={!!openSections['sec-ailments']}
        onToggle={() => toggleSection('sec-ailments')}
      >
        <div className="flex flex-wrap gap-1.5">
          {visibleAilments.map((ailment) => (
            <button
              key={ailment.id}
              type="button"
              onClick={() => setSelectedAilment(ailment.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                activeAilment.id === ailment.id
                  ? 'bg-indigo-600/30 text-white border-indigo-400/60 shadow-sm'
                  : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              {ailment.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
            <span className={`inline-block px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase border ${activeAilment.color}`}>
              {activeAilment.element}
            </span>
            <div className="font-bold text-white text-sm pt-1">Core Formula</div>
            <p className="text-slate-300 leading-relaxed">{activeAilment.baseRule}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-400">SSF Scaling Levers</div>
            <p className="text-slate-300 leading-relaxed">{activeAilment.scalingTips}</p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/25 space-y-1.5">
            <div className="font-mono text-[10px] font-bold uppercase text-indigo-300">PoE 2 Difference</div>
            <p className="text-slate-200 leading-relaxed">{activeAilment.poe2Note}</p>
          </div>
        </div>
      </GuideCollapsibleSection>

      {/* POE 1 DEEP-DIVE SECTIONS */}
      {gameMode === 'poe1' && (
        <>
          {/* 6. PROGRESSION MILESTONES */}
          <GuideCollapsibleSection
            id="sec-offense-milestones"
            eyebrow="Step 4 • Stage-by-Stage DPS Targets"
            title="What to Upgrade at Each Milestone"
            summary="DPS benchmarks, link targets, curse setups, and common damage bottlenecks from Campaign through Pinnacle bosses."
            icon={<Award className="w-5 h-5" />}
            accent="emerald"
            isOpen={!!openSections['sec-offense-milestones']}
            onToggle={() => toggleSection('sec-offense-milestones')}
          >
            <div className="space-y-2.5">
              {OFFENSIVE_MILESTONES.map((m) => {
                const isOpen = expandedMilestone === m.id;
                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border transition-all overflow-hidden ${
                      isOpen ? 'border-amber-500/40 bg-slate-950/80' : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleMilestone(m.id)}
                      className="w-full p-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                            m.badgeColor === 'emerald'
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                              : m.badgeColor === 'sky'
                              ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                              : m.badgeColor === 'amber'
                              ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                              : m.badgeColor === 'rose'
                              ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                              : 'bg-purple-500/15 border-purple-500/30 text-purple-300'
                          }`}
                        >
                          {m.badge}
                        </span>
                        <div>
                          <h3 className="text-sm sm:text-base font-cinzel font-bold text-white">{m.title}</h3>
                          <p className="text-xs text-slate-400">{m.subtitle}</p>
                        </div>
                      </div>
                      <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="p-4 border-t border-slate-800 space-y-4 text-xs">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <div className="font-bold font-mono text-[10px] text-slate-400 uppercase">DPS Benchmark</div>
                            <div className="text-slate-200 font-semibold">{m.dpsBenchmark}</div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <div className="font-bold font-mono text-[10px] text-slate-400 uppercase">Socket Links</div>
                            <div className="text-slate-200 font-semibold">{m.socketLinks}</div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <div className="font-bold font-mono text-[10px] text-slate-400 uppercase">Core Scaling Engines</div>
                            <div className="text-slate-300">{m.coreScaling}</div>
                          </div>
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <div className="font-bold font-mono text-[10px] text-slate-400 uppercase">Curses &amp; Exposure</div>
                            <div className="text-slate-300">{m.cursesAndExposure}</div>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-1">
                          <div className="font-bold font-mono text-[10px] uppercase flex items-center gap-1.5 text-rose-400">
                            <Flame className="w-3.5 h-3.5" /> Common Damage Bottleneck
                          </div>
                          <p className="text-slate-200 leading-relaxed">{m.failurePoint}</p>
                        </div>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300">
                          {m.actionChecklist.map((step, idx) => (
                            <li key={idx} className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-start gap-2 leading-relaxed">
                              <span className="text-amber-400 font-bold">✓</span>
                              <span>{step}</span>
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

          {/* 7. OFFENSIVE MECHANICS REFERENCE */}
          <GuideCollapsibleSection
            id="sec-offense-mechanics"
            eyebrow="Step 5 • Comprehensive Reference"
            title="All Offensive Systems Explained"
            summary="Plain-English breakdown of Accuracy, Crit, Penetration, Curses, Impale, Conversion, and Action Speed—with SSF scaling rules."
            icon={<Target className="w-5 h-5" />}
            accent="rose"
            isOpen={!!openSections['sec-offense-mechanics']}
            onToggle={() => toggleSection('sec-offense-mechanics')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {OFFENSIVE_MECHANICS.map((mech) => (
                <article
                  key={mech.id}
                  className="p-5 rounded-2xl border border-slate-800 bg-slate-950/75 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3.5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-mono font-bold uppercase">
                          {mech.category}
                        </span>
                        <h3 className="text-base sm:text-lg font-cinzel font-bold text-white mt-1">{mech.name}</h3>
                        <p className="text-xs text-amber-300 font-medium mt-0.5">{mech.tagline}</p>
                      </div>
                      <div className="text-right text-[10px] font-mono text-slate-400 shrink-0">
                        <div>Diff: <span className="font-bold text-slate-200">{mech.difficulty}</span></div>
                        <div>{mech.setupTime}</div>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="text-[10px] font-bold uppercase font-mono text-slate-400 flex items-center gap-1">
                        <BookOpen className="w-3 h-3 text-amber-400" /> Concept
                      </div>
                      <p className="text-slate-300 leading-relaxed">{mech.plainEnglish}</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-0.5">
                        <div className="font-bold uppercase font-mono text-[10px] text-amber-300 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Target Rule
                        </div>
                        <p className="text-slate-200 leading-snug">{mech.ruleOfThumb}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-0.5">
                        <div className="font-bold uppercase font-mono text-[10px] text-rose-300 flex items-center gap-1">
                          <Zap className="w-3 h-3" /> Common Trap
                        </div>
                        <p className="text-slate-300 leading-snug">{mech.theTrap}</p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                      <div className="text-[10px] font-bold uppercase font-mono text-sky-400 flex items-center gap-1">
                        <Crosshair className="w-3 h-3" /> How to Scale in SSF
                      </div>
                      <ul className="space-y-1 text-slate-300">
                        {mech.howToScale.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-amber-400 font-bold">•</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </GuideCollapsibleSection>

          {/* 8. CORE OFFENSIVE ARCHETYPES */}
          <GuideCollapsibleSection
            id="sec-archetypes"
            eyebrow="Step 6 • Archetype Scaling Guide"
            title="Core Offensive Archetypes"
            summary="Compare Attack, Spell, DoT, Minion, and Totem/Trap/Mine scaling priorities and SSF gear checklists."
            icon={<Wrench className="w-5 h-5" />}
            accent="purple"
            isOpen={!!openSections['sec-archetypes']}
            onToggle={() => toggleSection('sec-archetypes')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {OFFENSIVE_ARCHETYPES.map((arch) => (
                <article
                  key={arch.id}
                  className="p-5 rounded-2xl border border-slate-800 bg-slate-950/75 hover:border-purple-500/40 transition-all space-y-3.5"
                >
                  <div className="border-b border-slate-800 pb-2.5 space-y-0.5">
                    <h3 className="text-base sm:text-lg font-cinzel font-bold text-white">{arch.name}</h3>
                    <p className="text-xs text-amber-400 font-mono font-semibold">
                      Primary Scaling: {arch.primaryScalingStat}
                    </p>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{arch.coreMechanic}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-slate-200">
                      <div className="font-bold font-mono text-[10px] uppercase text-emerald-400 mb-0.5">Strengths</div>
                      <div className="leading-snug">{arch.pros}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-slate-200">
                      <div className="font-bold font-mono text-[10px] uppercase text-rose-400 mb-0.5">Tradeoffs</div>
                      <div className="leading-snug">{arch.cons}</div>
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-xs text-slate-300 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
                    {arch.ssfGearPriorities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </GuideCollapsibleSection>
        </>
      )}
    </article>
  );
};
