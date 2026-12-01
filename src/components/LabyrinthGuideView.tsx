import React, { useState, useEffect } from 'react';
import {
  Crown,
  ExternalLink,
  Flame,
  Sparkles,
  ShieldAlert,
  Heart,
  Zap,
  Gem,
  RotateCcw,
  CheckCircle2,
  Circle,
  BookOpen,
  Cloud,
  Compass,
  Swords,
  AlertTriangle
} from 'lucide-react';
import type { UserAccount } from '../types';
import { fetchUserToolState, saveUserToolState } from '../services/cloudSync';
import { Poe2TrialsGuideView } from './poe2/Poe2TrialsGuideView';

interface LabyrinthGuideViewProps {
  selectedGame?: 'poe1' | 'poe2';
  userAccount?: UserAccount | null;
}

interface LabTrial {
  id: string;
  name: string;
  trapType: string;
  act: string;
  zone: string;
  tier: 'Normal' | 'Cruel' | 'Merciless';
}

interface LabVariation {
  name: string;
  tributeItem?: string;
  areaLevel: number;
  minCharLevel: string;
  trials: string[];
  rewards: string[];
  extraNotes: string;
  accent: 'amber' | 'sky' | 'emerald' | 'purple';
}

const LAB_TRIALS: LabTrial[] = [
  { id: 'trial-act1-prison', name: 'Trial of Piercing Truth', trapType: 'Spike Floors', act: 'Act 1', zone: 'The Lower Prison', tier: 'Normal' },
  { id: 'trial-act2-crypt', name: 'Trial of Swirling Fear', trapType: 'Spinning Blades', act: 'Act 2', zone: 'The Crypt Level 1', tier: 'Normal' },
  { id: 'trial-act2-sins', name: 'Trial of Crippling Grief', trapType: 'Sawblades', act: 'Act 2', zone: 'The Chamber of Sins Level 2', tier: 'Normal' },
  { id: 'trial-act3-crematorium', name: 'Trial of Burning Rage', trapType: 'Lava Floor', act: 'Act 3', zone: 'The Crematorium', tier: 'Normal' },
  { id: 'trial-act3-catacombs', name: 'Trial of Lingering Pain', trapType: 'Blade Sentries', act: 'Act 3', zone: 'The Catacombs', tier: 'Normal' },
  { id: 'trial-act3-gardens', name: 'Trial of Stinging Doubt', trapType: 'Dart Traps', act: 'Act 3', zone: 'The Imperial Gardens', tier: 'Normal' },
  { id: 'trial-act6-prison', name: 'Trial of Piercing Truth', trapType: 'Spike Floors', act: 'Act 6', zone: 'The Lower Prison', tier: 'Cruel' },
  { id: 'trial-act7-crypt', name: 'Trial of Swirling Fear', trapType: 'Spinning Blades', act: 'Act 7', zone: 'The Crypt', tier: 'Cruel' },
  { id: 'trial-act7-sins', name: 'Trial of Crippling Grief', trapType: 'Sawblades', act: 'Act 7', zone: 'The Chamber of Sins Level 2', tier: 'Cruel' },
  { id: 'trial-act8-bathhouse', name: 'Trial of Burning Rage', trapType: 'Lava Floor', act: 'Act 8', zone: 'The Bath House', tier: 'Merciless' },
  { id: 'trial-act9-tunnel', name: 'Trial of Lingering Pain', trapType: 'Blade Sentries', act: 'Act 9', zone: 'The Tunnel', tier: 'Merciless' },
  { id: 'trial-act10-ossuary', name: 'Trial of Stinging Doubt', trapType: 'Dart Traps', act: 'Act 10', zone: 'The Ossuary', tier: 'Merciless' }
];

const LAB_VARIATIONS: LabVariation[] = [
  {
    name: 'The Labyrinth (Normal)',
    areaLevel: 33,
    minCharLevel: '—',
    trials: [
      'The Lower Prison (Act 1)',
      'The Crypt Level 1 (Act 2)',
      'The Chamber of Sins Level 2 (Act 2)',
      'The Crematorium (Act 3)',
      'The Catacombs (Act 3)',
      'The Imperial Gardens (Act 3)'
    ],
    rewards: ['1 Divine Font use (2 options)', 'First 2 Ascendancy Points'],
    extraNotes: 'Run around Level 33–36 before Act 4 Malachai for a huge power spike.',
    accent: 'amber'
  },
  {
    name: 'The Cruel Labyrinth',
    areaLevel: 55,
    minCharLevel: '40',
    trials: ['The Lower Prison (Act 6)', 'The Crypt (Act 7)', 'The Chamber of Sins Level 2 (Act 7)'],
    rewards: ['1 Divine Font use (3 options)', 'Next 2 Ascendancy Points (4 total)'],
    extraNotes: 'Complete in Act 7–8 once your Elemental Resistances are capped after Kitava.',
    accent: 'sky'
  },
  {
    name: 'The Merciless Labyrinth',
    areaLevel: 68,
    minCharLevel: '50',
    trials: ['The Bath House (Act 8)', 'The Tunnel (Act 9)', 'The Ossuary (Act 10)'],
    rewards: ['1 Divine Font use (4 options)', 'Next 2 Ascendancy Points (6 total)'],
    extraNotes: 'Always clear BEFORE killing Act 10 Kitava to avoid the second -30% resistance penalty. Best place to farm early Transfigured Gems in SSF.',
    accent: 'emerald'
  },
  {
    name: 'The Eternal Labyrinth (Uber)',
    areaLevel: 75,
    minCharLevel: '68',
    trials: ['Requires 1 Offering to the Goddess (no map trials required)'],
    rewards: ['2 Divine Font uses (4 options)', 'Final 2 Ascendancy Points (8 total)'],
    extraNotes: 'Unlocks Level 20 Transfigured Gem crafting and Exceptional Gem transforms.',
    accent: 'purple'
  },
  {
    name: 'Eternal Labyrinth of Potential',
    tributeItem: 'Dedication to the Goddess',
    areaLevel: 83,
    minCharLevel: '68',
    trials: ['Upgraded Offering from Atlas Trials'],
    rewards: ['2 Divine Font uses (4 options)', 'Corrupted Gem crafting options'],
    extraNotes: 'Ideal for targeting corrupted Transfigured Gems or pushing Level 21 gem outcomes.',
    accent: 'purple'
  },
  {
    name: 'Eternal Labyrinth of Fortune',
    tributeItem: 'Tribute to the Goddess',
    areaLevel: 83,
    minCharLevel: '68',
    trials: ['Upgraded Offering from Atlas Trials'],
    rewards: ['2 Divine Font uses (4 options)', 'Enriched Treasure Chest rewards'],
    extraNotes: 'Significantly upgrades end-of-lab chest loot with higher-tier currency, divination cards, and rare bases.',
    accent: 'amber'
  },
  {
    name: 'Eternal Labyrinth of Opportunity',
    tributeItem: 'Gift to the Goddess',
    areaLevel: 83,
    minCharLevel: '68',
    trials: ['Upgraded Offering from Atlas Trials'],
    rewards: ['8 Divine Font uses (4 options)', 'Maximum Transfigured Gem farming'],
    extraNotes: 'The #1 target in SSF for rapid Transfigured Gem, Quality, and Facetor’s Lens farming.',
    accent: 'emerald'
  }
];

const IZARO_MECHANICS = [
  {
    name: 'Charge Disruptors',
    danger: 'High',
    howToDisable: 'Click the Charge Disruptors around the room before Izaro reaches full charges.',
    ifLeftUp: 'Izaro gains massive damage, speed, and mitigation per charge in Phase 3.'
  },
  {
    name: 'Essences (Fire / Cold / Lightning)',
    danger: 'High',
    howToDisable: 'Kill the 3 elemental Essence golems before Izaro absorbs them.',
    ifLeftUp: 'Izaro gains huge extra elemental damage of each absorbed type.'
  },
  {
    name: 'Conduits',
    danger: 'High',
    howToDisable: 'Click each of the 3 glowing Conduit totems to disable them.',
    ifLeftUp: 'Izaro deals heavy extra elemental damage and applies ailments.'
  },
  {
    name: 'Lieutenants',
    danger: 'Medium',
    howToDisable: 'Kill the 3 Lieutenants (watch out for the Frost Lieutenant’s Reflect aura!).',
    ifLeftUp: 'Remaining Lieutenants join Phase 3 and buff Izaro.'
  },
  {
    name: 'Gargoyles',
    danger: 'Medium',
    howToDisable: 'Destroy the 3 Gargoyle statues before Izaro retreats.',
    ifLeftUp: 'Each surviving Gargoyle grants Izaro speed, damage, or armour in Phase 3.'
  },
  {
    name: 'Fonts (Curses)',
    danger: 'Low–Med',
    howToDisable: 'Destroy the 3 Curse Fonts around the arena.',
    ifLeftUp: 'Fonts continuously apply Vulnerability, Elemental Weakness, and Temporal Chains.'
  },
  {
    name: 'Idols / Portals',
    danger: 'Low',
    howToDisable: 'Destroy Portals to stop skeleton spawns; Idols cannot be permanently destroyed.',
    ifLeftUp: 'Spawns extra adds (good for flask charges) or fires elemental nova pulses.'
  }
];

type LabTabId = 'variations' | 'trials' | 'traps' | 'izaro' | 'font';

export const LabyrinthGuideView: React.FC<LabyrinthGuideViewProps> = ({
  selectedGame = 'poe1',
  userAccount
}) => {
  const [completedTrials, setCompletedTrials] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('poe_ssf_lab_trials');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [cloudSynced, setCloudSynced] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<LabTabId>('variations');

  useEffect(() => {
    if (!userAccount?.displayName) return;
    let cancelled = false;
    fetchUserToolState<Record<string, boolean>>(userAccount.displayName, 'lab_progress').then((data) => {
      if (!cancelled && data && typeof data === 'object') {
        setCompletedTrials(data);
        setCloudSynced(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userAccount?.displayName]);

  const persistTrials = (next: Record<string, boolean>) => {
    setCompletedTrials(next);
    try {
      localStorage.setItem('poe_ssf_lab_trials', JSON.stringify(next));
    } catch {}
    if (userAccount?.displayName) {
      saveUserToolState(userAccount.displayName, 'lab_progress', next).then((ok) => {
        if (ok) setCloudSynced(true);
      });
    }
  };

  const toggleTrial = (id: string) => {
    persistTrials({ ...completedTrials, [id]: !completedTrials[id] });
  };

  const resetTrials = () => {
    if (window.confirm('Reset all completed Labyrinth Trial checkboxes?')) {
      persistTrials({});
    }
  };

  if (selectedGame === 'poe2') {
    return <Poe2TrialsGuideView userAccount={userAccount} />;
  }

  const totalTrialsCount = LAB_TRIALS.length;
  const completedTrialsCount = LAB_TRIALS.filter((t) => completedTrials[t.id]).length;
  const trialPct = Math.round((completedTrialsCount / totalTrialsCount) * 100);

  const tabs: { id: LabTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'variations', label: 'Lab Tiers & Rewards', icon: <Crown className="w-3.5 h-3.5" /> },
    { id: 'trials', label: `Trial Checklist (${completedTrialsCount}/${totalTrialsCount})`, icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'traps', label: 'Trap Survival', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    { id: 'izaro', label: 'Izaro & Darkshrines', icon: <Swords className="w-3.5 h-3.5" /> },
    { id: 'font', label: 'Divine Font Crafting', icon: <Gem className="w-3.5 h-3.5" /> }
  ];

  return (
    <article className="w-full space-y-6 pb-20 font-sans text-slate-200">
      {/* Masthead */}
      <header className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0e1320] via-[#111827] to-[#0b0f19] p-5 sm:p-6 shadow-xl">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-mono font-bold uppercase tracking-wider">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                Ascendancy &amp; Divine Font Compendium
              </span>
              {cloudSynced && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-mono text-emerald-300">
                  <Cloud className="w-3 h-3" />
                  Cloud Synced
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-cinzel font-bold tracking-tight text-white">
              The Lord&apos;s Labyrinth
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              Conquer the Emperor&apos;s trials, unlock all 8 Ascendancy passive points, survive percentage-damage trap gauntlets, and farm Transfigured Gems at the Divine Font in SSF.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="https://www.poelab.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-2 shadow-md shadow-amber-500/15 transition-colors"
              >
                <span>PoELab Daily Layouts</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <a
                href="https://www.poewiki.net/wiki/The_Lord%27s_Labyrinth"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-amber-300 font-semibold text-xs inline-flex items-center gap-2 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>PoE Wiki Reference</span>
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            </div>
          </div>

          {/* Campaign Trials Progress Card */}
          <div className="shrink-0 w-full lg:w-64 rounded-2xl bg-slate-950/90 border border-amber-500/30 p-4 space-y-2.5 shadow-lg">
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider">
              <span className="text-slate-400 font-bold">Campaign Trials</span>
              <span className="text-amber-300 font-bold">{trialPct}%</span>
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-cinzel font-bold text-amber-400">
                {completedTrialsCount} <span className="text-base text-slate-500">/ {totalTrialsCount}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('trials')}
                className="text-[11px] font-semibold text-indigo-300 hover:text-indigo-200 underline underline-offset-2 cursor-pointer"
              >
                Open Checklist
              </button>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${trialPct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-400">
              Uber Lab requires only 1 <span className="text-slate-200 font-medium">Offering to the Goddess</span>.
            </div>
          </div>
        </div>
      </header>

      {/* Quick Glance Stat Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">Ascendancy Power</div>
          <div className="text-sm font-bold text-white">8 Passive Points</div>
          <div className="text-[11px] text-slate-400">2 pts each from Normal, Cruel, Merciless &amp; Eternal</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">SSF Timing Rule</div>
          <div className="text-sm font-bold text-white">Run Merc Lab Pre-Kitava</div>
          <div className="text-[11px] text-slate-400">Avoids the -30% Act 10 resistance penalty</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold">Trap Secret</div>
          <div className="text-sm font-bold text-white">Soul of Ryslatha</div>
          <div className="text-[11px] text-slate-400">Minor Pantheon refills Life Flasks automatically</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-purple-400 font-bold">Divine Font</div>
          <div className="text-sm font-bold text-white">Transfigured Gems</div>
          <div className="text-[11px] text-slate-400">Transform gems, add Quality, or extract XP Lenses</div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <nav
        aria-label="Labyrinth sections"
        className="flex items-center gap-1.5 overflow-x-auto p-1.5 rounded-2xl bg-slate-950/90 border border-slate-800"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600/25 text-white border border-indigo-400/60 shadow-sm'
                  : 'text-slate-400 border border-transparent hover:text-white hover:bg-slate-900'
              }`}
            >
              <span className={isActive ? 'text-amber-300' : 'text-slate-500'}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: LAB VARIATIONS TABLE */}
      {activeTab === 'variations' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
                Progression &amp; Rewards
              </span>
              <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white mt-0.5">
                Labyrinth Tiers &amp; Divine Font Matrix
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Area levels, minimum entry levels, required trials, and Divine Font uses.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/85 shadow-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/90 border-b border-slate-800 text-amber-300 font-mono uppercase tracking-wider text-[11px]">
                  <th className="p-4">Labyrinth Tier</th>
                  <th className="p-4 whitespace-nowrap">Area Lv</th>
                  <th className="p-4 whitespace-nowrap">Min Lv</th>
                  <th className="p-4">Entry Requirements</th>
                  <th className="p-4">Divine Font &amp; Rewards</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {LAB_VARIATIONS.map((lab) => (
                  <tr key={lab.name} className="hover:bg-slate-800/40 transition-colors align-top">
                    <td className="p-4 min-w-[220px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white text-sm">{lab.name}</span>
                        {lab.tributeItem && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {lab.tributeItem}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{lab.extraNotes}</p>
                    </td>
                    <td className="p-4 font-mono font-bold text-amber-400 text-sm">{lab.areaLevel}</td>
                    <td className="p-4 font-mono text-slate-300">{lab.minCharLevel}</td>
                    <td className="p-4 text-slate-300">
                      <ul className="space-y-1">
                        {lab.trials.map((tr) => (
                          <li key={tr} className="flex items-start gap-1.5">
                            <span className="text-indigo-400">•</span>
                            <span>{tr}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1.5">
                        {lab.rewards.map((rw) => (
                          <span
                            key={rw}
                            className="inline-block px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-mono font-semibold text-[11px] w-fit"
                          >
                            {rw}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: TRIAL LOCATIONS CHECKLIST */}
      {activeTab === 'trials' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-indigo-400">
                Acts 1 to 10 Tracker
              </span>
              <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white mt-0.5">
                Campaign Trials Interactive Checklist
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any trial to mark it complete. Progress saves locally and syncs to your account.
              </p>
            </div>

            <button
              type="button"
              onClick={resetTrials}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-rose-500/15 border border-slate-800 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Checklist</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {(
              [
                {
                  tier: 'Normal' as const,
                  title: 'Normal Labyrinth',
                  meta: 'Acts 1–3 • Area Lv 33',
                  border: 'border-amber-500/35',
                  badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
                  activeRow: 'bg-amber-500/15 border-amber-400/50 text-white',
                  iconColor: 'text-amber-400'
                },
                {
                  tier: 'Cruel' as const,
                  title: 'Cruel Labyrinth',
                  meta: 'Acts 6–7 • Area Lv 55',
                  border: 'border-sky-500/35',
                  badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
                  activeRow: 'bg-sky-500/15 border-sky-400/50 text-white',
                  iconColor: 'text-sky-400'
                },
                {
                  tier: 'Merciless' as const,
                  title: 'Merciless Labyrinth',
                  meta: 'Acts 8–10 • Area Lv 68',
                  border: 'border-emerald-500/35',
                  badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                  activeRow: 'bg-emerald-500/15 border-emerald-400/50 text-white',
                  iconColor: 'text-emerald-400'
                }
              ] as const
            ).map((group) => {
              const items = LAB_TRIALS.filter((t) => t.tier === group.tier);
              const done = items.filter((t) => completedTrials[t.id]).length;
              return (
                <div
                  key={group.tier}
                  className={`rounded-2xl border ${group.border} bg-slate-900/85 p-5 space-y-4 shadow-lg`}
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
                    <div>
                      <h3 className="font-cinzel font-bold text-base text-white">{group.title}</h3>
                      <span className="text-[11px] text-slate-400 font-mono">{group.meta}</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border ${group.badge}`}>
                      {done} / {items.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {items.map((t) => {
                      const isDone = !!completedTrials[t.id];
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => toggleTrial(t.id)}
                          className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            isDone
                              ? group.activeRow
                              : 'bg-slate-950/75 border-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-950'
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                                {t.act}
                              </span>
                              <span className={`text-xs font-bold truncate ${isDone ? 'line-through opacity-80' : 'text-white'}`}>
                                {t.zone}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {t.name} • <span className="text-slate-300">{t.trapType}</span>
                            </div>
                          </div>
                          {isDone ? (
                            <CheckCircle2 className={`w-5 h-5 shrink-0 ${group.iconColor}`} />
                          ) : (
                            <Circle className="w-5 h-5 shrink-0 text-slate-700" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: TRAP SURVIVAL AND DEFENSE */}
      {activeTab === 'traps' && (
        <section className="space-y-5">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-rose-400">
              Percentage Damage Mitigation
            </span>
            <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white mt-0.5">
              Trap Mechanics &amp; Survival Best Practices
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
              Labyrinth traps deal a percentage of your maximum Life + Energy Shield as Physical or Fire damage over time. Raw HP alone does not make traps easier—recovery, movement skills, and bleed removal do.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl border border-amber-500/30 bg-slate-900/85 space-y-3.5 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Vitality + Stone Golem Regen Engine</h3>
                  <span className="text-[10px] text-amber-400 font-mono uppercase">Passive Sustained Recovery</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Because traps deal ~25% of your pool per second, stacking flat Life Regeneration directly cancels out trap drain while crossing gauntlets.
              </p>
              <ul className="text-xs text-slate-300 space-y-2 pt-1">
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold">•</span>
                  <span><strong className="text-white">Vitality Aura:</strong> Even a level 10–15 Vitality gives effortless passive regen between corridors.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold">•</span>
                  <span><strong className="text-white">Enduring Cry:</strong> Burst heal + Endurance Charges (4% Physical &amp; Elemental DR each).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold">•</span>
                  <span><strong className="text-white">Determination &amp; Armour:</strong> Mitigates physical hits from Spike Floors and Sawblades.</span>
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl border border-sky-500/30 bg-slate-900/85 space-y-3.5 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Blink &amp; Leap Movement Skills</h3>
                  <span className="text-[10px] text-sky-400 font-mono uppercase">Bypassing Trap Hitboxes</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Never walk across active trap tracks when you can teleport over them. Instant blink skills completely ignore ground damage triggers.
              </p>
              <ul className="text-xs text-slate-300 space-y-2 pt-1">
                <li className="flex items-start gap-2">
                  <span className="text-sky-400 font-bold">•</span>
                  <span><strong className="text-white">Flame Dash / Frostblink:</strong> Teleport cleanly between safe islands without touching saw tracks.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sky-400 font-bold">•</span>
                  <span><strong className="text-white">Leap Slam:</strong> Jumps directly over lava grates and spike floors.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-sky-400 font-bold">•</span>
                  <span><strong className="text-white">Safe Islands:</strong> Pause on dry patches, raised stones, and lever alcoves to refill flasks.</span>
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl border border-emerald-500/30 bg-slate-900/85 space-y-3 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Pantheon: Soul of Ryslatha &amp; Ralakesh</h3>
                  <span className="text-[10px] text-emerald-400 font-mono uppercase">Endless Flask Sustain</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Slot <strong className="text-white">Soul of Ryslatha</strong> in your Minor Pantheon. It automatically regenerates 3 Life Flask charges every 3 seconds when you haven&apos;t used a flask recently—making it impossible to run dry before a gauntlet.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-rose-500/30 bg-slate-900/85 space-y-3 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Bleed Removal &amp; Staunching Flasks</h3>
                  <span className="text-[10px] text-rose-400 font-mono uppercase">Preventing Sudden Deaths</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Spike traps and spinning blade sentries inflict heavy Bleeding—and moving while bleeding triples the damage. Always bring an Instant Divine Life Flask with <em className="text-rose-300">Immunity to Bleeding and Corrupted Blood</em> (craftable at Einhar&apos;s Menagerie).
              </p>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: IZARO PHASES AND DARKSHRINES */}
      {activeTab === 'izaro' && (
        <section className="space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-purple-400">
              Boss Encounters &amp; Secrets
            </span>
            <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white mt-0.5">
              Izaro Phase Tactics &amp; Darkshrine Buffs
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Izaro is fought across 3 Aspirant&apos;s Trial rooms. Any support mechanic you leave active in Phases 1 or 2 carries into the final fight—granting extra Treasure Keys at the cost of much higher burst damage.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Safe SSF Rule */}
            <div className="p-5 rounded-2xl border border-amber-500/30 bg-slate-900/85 space-y-3.5 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Safe SSF Clears vs. Extra Treasure Keys</h3>
                  <span className="text-[10px] text-amber-400 font-mono uppercase">Don&apos;t Lose Your Offering</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                On your first Ascendancy clear in SSF, <strong className="text-white">disable every dangerous mechanic immediately</strong> (Charges, Essences, Conduits). Circle-strafe behind Izaro whenever he raises his blade for his green slash wave or leaps into a telegraphed slam.
              </p>
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
                <strong>Pro Tip:</strong> Izaro&apos;s attacks are almost pure Physical unless buffed by Essences or Conduits. Pop a Granite + Basalt Flask and Molten Shell/Steelskin before engaging.
              </div>
            </div>

            {/* Darkshrines */}
            <div className="p-5 rounded-2xl border border-purple-500/30 bg-slate-900/85 space-y-3.5 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Darkshrines (Hidden Run-Long Buffs)</h3>
                  <span className="text-[10px] text-purple-400 font-mono uppercase">Check PoELab Daily Map</span>
                </div>
              </div>
              <ul className="text-xs text-slate-300 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span><strong className="text-white">Twice Enchanted:</strong> Grants +1 extra use of the Divine Font at the end of the run.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span><strong className="text-white">Traps Disabled:</strong> Turns off all traps inside the final Izaro arena.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span><strong className="text-white">Extra Treasure Key:</strong> Izaro drops an additional key on defeat.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span><strong className="text-white">Acceleration / Massive / Diamond Shrine:</strong> Permanent speed, life, or crit buff for the whole run.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Izaro Mechanics Quick Reference Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/85 shadow-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-300 font-mono uppercase text-[11px]">
                  <th className="p-3.5">Phase Mechanic</th>
                  <th className="p-3.5">Threat</th>
                  <th className="p-3.5">How to Disable</th>
                  <th className="p-3.5">Effect in Phase 3 if Left Up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {IZARO_MECHANICS.map((m) => (
                  <tr key={m.name} className="hover:bg-slate-800/35 transition-colors">
                    <td className="p-3.5 font-bold text-white whitespace-nowrap">{m.name}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase border ${
                          m.danger === 'High'
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                            : m.danger === 'Medium'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                            : 'bg-sky-500/15 text-sky-300 border-sky-500/35'
                        }`}
                      >
                        {m.danger}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-300">{m.howToDisable}</td>
                    <td className="p-3.5 text-slate-400">{m.ifLeftUp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 5: DIVINE FONT CRAFTING */}
      {activeTab === 'font' && (
        <section className="space-y-5">
          <div className="border-b border-slate-800 pb-4">
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400">
              End-of-Lab Gem Bench
            </span>
            <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white mt-0.5">
              Divine Font Gem Crafting &amp; Transfigured Conversions
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Always carry spare Red, Green, and Blue skill gems (plus a 20% Quality gem you want to transform) in your inventory before entering the final Izaro room.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl border border-amber-500/30 bg-slate-900/85 space-y-3 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Gem className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">1. Transform into Transfigured Gem</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Converts a standard Skill Gem into a random Transfigured Gem of the <strong className="text-white">same color</strong> (or the exact Transfigured version of that specific gem when the rarer option rolls). Keeps your gem&apos;s Level and Quality!
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-sky-500/30 bg-slate-900/85 space-y-3 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">2. Add % Quality to a Gem</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Adds +8% to +20% Quality directly to a target gem without spending Gemcutter&apos;s Prisms. Huge SSF shortcut for capping quality on your main 6-link and Auras early in maps.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-emerald-500/30 bg-slate-900/85 space-y-3 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">3. Sacrifice Gem for XP Lens</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Extracts accumulated XP from a leveled gem into a <strong className="text-white">Facetor&apos;s Lens</strong>, letting you jump a brand-new Level 1 Transfigured Gem straight toward Level 19–20.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-xs text-indigo-200 leading-relaxed">
            <strong className="text-indigo-300">SSF Farming Tip:</strong> If you are hunting a specific Transfigured Gem early, farm <strong>Merciless Labyrinth</strong> (no Offering needed, fast layouts) with a 20% Quality gem of the matching color. Once you have Offerings or Gift to the Goddess, switch to <strong>Eternal Lab</strong> for double uses and Level 20/Exceptional options.
          </div>
        </section>
      )}
    </article>
  );
};
