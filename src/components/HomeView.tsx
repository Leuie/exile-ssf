import React, { useEffect, useMemo, useState } from 'react';
import {
  Target,
  Users,
  Award,
  Zap,
  Gem,
  HeartHandshake,
  Repeat,
  ExternalLink,
  Compass,
  Scroll,
  ArrowRight,
  ArrowDown,
  FileSpreadsheet,
  MessageSquarePlus,
  Sparkles,
  Filter,
  ShieldAlert,
  Activity,
  Swords,
  Droplets,
  Scale,
  NotebookPen,
  Crown,
  UserCircle2,
  CheckCircle2,
  Trash2,
  Pencil,
  Save,
  RotateCcw,
  X,
  BookOpen,
  Layers,
  GitBranch,
  Map,
  Gem as GemIcon,
  Shield,
  Flame
} from 'lucide-react';
import type { UserAccount } from '../types';
import { downloadStarterSheetTemplate } from '../utils/spreadsheetEngine';
import { readActiveCharacter } from '../utils/activeCharacter';
import {
  readFarmingGoals,
  toggleFarmingGoalDone,
  removeFarmingGoal,
  type SsfFarmingGoal
} from '../utils/exileSynergyBus';
import {
  fetchSiteOverrides,
  isAdminInlineEditEnabled,
  subscribeAdminInlineEdit,
  subscribeSiteOverrides,
  saveSiteOverride,
  removeSiteOverride
} from '../services/siteOverrides';

interface HomeViewProps {
  onNavigate?: (tab: string) => void;
  userAccount?: UserAccount | null;
  onOpenProfile?: (handle: string) => void;
  selectedGame?: 'poe1' | 'poe2';
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  userAccount,
  onOpenProfile,
  selectedGame = 'poe1'
}) => {
  const isAdmin = Boolean(userAccount?.isAdmin);
  const [adminEditMode, setAdminEditMode] = useState<boolean>(isAdminInlineEditEnabled);
  const [siteOverrides, setSiteOverrides] = useState<Record<string, any>>({});
  const [editingHero, setEditingHero] = useState<boolean>(false);
  const [heroHeadlineDraft, setHeroHeadlineDraft] = useState<string>('');
  const [heroSubheadlineDraft, setHeroSubheadlineDraft] = useState<string>('');
  const [savingHero, setSavingHero] = useState<boolean>(false);

  const [farmingGoals, setFarmingGoals] = useState<SsfFarmingGoal[]>(() => readFarmingGoals());

  useEffect(() => {
    const sync = () => setFarmingGoals(readFarmingGoals());
    window.addEventListener('exile-farming-goals-updated', sync);
    return () => window.removeEventListener('exile-farming-goals-updated', sync);
  }, []);

  useEffect(() => {
    void fetchSiteOverrides().then(setSiteOverrides);
    const unsub1 = subscribeSiteOverrides(setSiteOverrides);
    const unsub2 = subscribeAdminInlineEdit(setAdminEditMode);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  useEffect(() => {
    if (!adminEditMode) setEditingHero(false);
  }, [adminEditMode]);

  const heroOverride = siteOverrides['home_hero_override'] as
    | { headline?: string; subheadline?: string }
    | undefined;
  const defaultHeroHeadline = 'Welcome to Exile SSF';
  const defaultHeroSubheadline =
    'Your second-monitor home for Solo Self Found and Private League progression across Path of Exile 1 & 2. Whether you are a returning veteran, trying SSF for the very first time, or a trade player curious how self-found works, everything you need lives right here.';

  const openHeroEditor = () => {
    setHeroHeadlineDraft(heroOverride?.headline || defaultHeroHeadline);
    setHeroSubheadlineDraft(heroOverride?.subheadline || defaultHeroSubheadline);
    setEditingHero(true);
  };

  const handleSaveHero = async () => {
    setSavingHero(true);
    const ok = await saveSiteOverride('home_hero_override', {
      headline: heroHeadlineDraft.trim() || defaultHeroHeadline,
      subheadline: heroSubheadlineDraft.trim() || defaultHeroSubheadline
    });
    setSavingHero(false);
    if (ok) setEditingHero(false);
  };

  const handleResetHero = async () => {
    setSavingHero(true);
    await removeSiteOverride('home_hero_override');
    setSavingHero(false);
    setEditingHero(false);
  };

  const quickResume = useMemo(() => {
    if (!userAccount?.displayName || typeof window === 'undefined') return null;
    const activeChar = readActiveCharacter();

    let voidstonesCount = 0;
    try {
      const atlasRaw = localStorage.getItem('exile_ssf_atlas_progress_v1');
      if (atlasRaw) {
        const parsed = JSON.parse(atlasRaw);
        if (parsed?.voidstones && typeof parsed.voidstones === 'object') {
          voidstonesCount = Object.values(parsed.voidstones).filter(Boolean).length;
        }
      }
    } catch {}

    let trialsCount = 0;
    try {
      const trialsRaw = localStorage.getItem('poe_ssf_lab_trials');
      if (trialsRaw) {
        const parsed = JSON.parse(trialsRaw);
        if (parsed && typeof parsed === 'object') {
          trialsCount = Object.values(parsed).filter(Boolean).length;
        }
      }
    } catch {}

    let uniquesCount = 0;
    const uniquesPrefix = selectedGame === 'poe2' ? 'p2_' : 'p1_';
    const uniquesTotal = selectedGame === 'poe2' ? 64 : 109;
    try {
      const uniquesRaw = localStorage.getItem('exile_ssf_levelling_uniques_found_v1');
      if (uniquesRaw) {
        const parsed = JSON.parse(uniquesRaw);
        if (parsed && typeof parsed === 'object') {
          uniquesCount = Object.entries(parsed).filter(
            ([k, v]) => Boolean(v) && k.startsWith(uniquesPrefix)
          ).length;
        }
      }
    } catch {}

    return {
      activeChar,
      voidstonesCount,
      trialsCount,
      uniquesCount,
      uniquesTotal
    };
  }, [userAccount?.displayName, selectedGame]);
  const scrollToAppContent = () => {
    const el = document.getElementById('app-content');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSecondaryCta = () => {
    if (userAccount?.displayName && onOpenProfile) {
      onOpenProfile(userAccount.displayName);
    } else if (onNavigate) {
      onNavigate('tools_directory');
    }
  };

  return (
    <div className="w-full space-y-10 pb-20 font-sans text-slate-200">
      {/* 1. CENTERED ARPG HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800/90 bg-gradient-to-b from-[#0f1629] via-[#0c1220] to-[#080c16] px-6 py-10 sm:px-10 sm:py-14 shadow-2xl text-center">
        {/* Atmospheric Glow Accents */}
        <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[34rem] h-56 rounded-full bg-amber-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 w-72 h-48 rounded-full bg-indigo-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-72 h-48 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center space-y-6">
          {/* Prominent Centered Logo */}
          <div className="p-2.5 rounded-2xl bg-slate-950/90 border border-amber-500/35 shadow-xl shadow-amber-500/10">
            <img
              src="/logo.png"
              alt="Exile SSF Logo"
              className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-xl"
            />
          </div>

          {/* Dual-Game Official Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/35 text-[11px] font-mono uppercase tracking-wider font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Path of Exile 1 &amp; 2 • Free &amp; Open SSF Platform
            </span>
            <a
              href="https://www.pathofexile.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/90 text-slate-300 hover:text-white border border-slate-700/80 text-[11px] font-mono transition-colors"
              title="Path of Exile 1 Official Site"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <span>PoE 1</span>
              <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
            </a>
            <a
              href="https://pathofexile2.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/90 text-slate-300 hover:text-white border border-slate-700/80 text-[11px] font-mono transition-colors"
              title="Path of Exile 2 Official Site"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>PoE 2</span>
              <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
            </a>
          </div>

          {/* Headline & Welcoming Subheadline */}
          {isAdmin && adminEditMode && editingHero ? (
            <div className="w-full max-w-2xl mx-auto p-4 rounded-2xl border border-amber-500/45 bg-slate-950/90 space-y-3 text-left shadow-xl">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-300">
                <span>Edit Home Hero Copy (Live to All Visitors)</span>
                <button
                  type="button"
                  onClick={() => setEditingHero(false)}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={heroHeadlineDraft}
                onChange={(e) => setHeroHeadlineDraft(e.target.value)}
                placeholder="Hero Headline..."
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm font-bold text-white"
              />
              <textarea
                rows={3}
                value={heroSubheadlineDraft}
                onChange={(e) => setHeroSubheadlineDraft(e.target.value)}
                placeholder="Hero Subheadline..."
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 leading-relaxed"
              />
              <div className="flex items-center justify-between gap-2">
                {heroOverride ? (
                  <button
                    type="button"
                    onClick={() => void handleResetHero()}
                    disabled={savingHero}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Default</span>
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => void handleSaveHero()}
                  disabled={savingHero}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingHero ? 'Saving...' : 'Publish Live'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <h1 className="text-3xl sm:text-5xl font-cinzel font-bold text-white tracking-tight leading-tight">
                  {heroOverride?.headline || defaultHeroHeadline}
                </h1>
                {isAdmin && adminEditMode && (
                  <button
                    type="button"
                    onClick={openHeroEditor}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                    title="Edit Home Hero headline & subheadline"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit Hero</span>
                  </button>
                )}
              </div>
              {heroOverride?.subheadline ? (
                <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed whitespace-pre-wrap">
                  {heroOverride.subheadline}
                </p>
              ) : (
                <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
                  Your second-monitor home for <strong className="text-white">Solo Self Found</strong> and{' '}
                  <strong className="text-white">Private League</strong> progression across Path of Exile 1 &amp; 2. Whether you are a returning veteran, trying SSF for the very first time, or a trade player curious how self-found works, everything you need lives right here.
                </p>
              )}
            </div>
          )}

          {/* Dual Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={scrollToAppContent}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
            >
              <span>Explore Tools &amp; Leagues</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleSecondaryCta}
              className="px-5 py-3 rounded-xl bg-slate-900/95 hover:bg-slate-800 border border-indigo-400/45 text-slate-100 hover:text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
            >
              {userAccount?.displayName ? (
                <>
                  <UserCircle2 className="w-4 h-4 text-amber-400" />
                  <span>Open My Exile Profile</span>
                  <ArrowRight className="w-4 h-4 text-indigo-300" />
                </>
              ) : (
                <>
                  <Compass className="w-4 h-4 text-indigo-400" />
                  <span>Browse Tools Directory</span>
                  <ArrowRight className="w-4 h-4 text-indigo-300" />
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* ACTIVE SSF FARMING GOALS STRIP (Pinned from Build Planner, Anoint Calculator & Levelling Uniques) */}
      {farmingGoals.length > 0 && (
        <section
          aria-label="Active SSF Farming Goals"
          className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-[#0c161d] via-[#0e1726] to-[#0c161d] p-4 sm:p-5 shadow-xl space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-mono uppercase tracking-wider font-bold text-emerald-300">
                Active SSF Farming Goals ({farmingGoals.filter((g) => !g.done).length} remaining)
              </span>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('build_planner')}
                className="text-[11px] font-mono text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
              >
                Open Build Planner
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {farmingGoals.slice(0, 9).map((goal) => (
              <div
                key={goal.id}
                className={`p-3 rounded-xl border flex items-start justify-between gap-2 transition-colors ${
                  goal.done
                    ? 'bg-emerald-950/20 border-emerald-500/35 opacity-70'
                    : 'bg-slate-950/80 border-slate-800 hover:border-emerald-500/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setFarmingGoals(toggleFarmingGoalDone(goal.id))}
                  className="flex items-start gap-2 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      goal.done ? 'text-emerald-400' : 'text-slate-600'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className={`text-xs font-bold truncate ${goal.done ? 'line-through text-slate-400' : 'text-white'}`}>
                      {goal.title}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      {goal.game === 'poe2' ? 'PoE 2' : 'PoE 1'} • {goal.subtitle}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setFarmingGoals(removeFarmingGoal(goal.id))}
                  className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer shrink-0"
                  title="Remove goal"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SIGNED-IN QUICK RESUME BAR */}
      {quickResume && userAccount?.displayName && onNavigate && (
        <section
          aria-label="Quick Resume"
          className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-[#0e1526] via-[#10182b] to-[#0e1526] p-4 sm:p-5 shadow-xl space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-mono uppercase tracking-wider font-bold text-indigo-300">
                Welcome back, @{userAccount.displayName} • Quick Resume
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => onNavigate('atlas_planner')}
                className="text-sky-300 hover:text-sky-200 underline underline-offset-2 cursor-pointer"
              >
                Atlas Planner
              </button>
              <span className="text-slate-600">•</span>
              <button
                type="button"
                onClick={() => onNavigate('passive_planner')}
                className="text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer"
              >
                Passive Planner
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('armory')}
              className="p-3.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-left transition-colors cursor-pointer"
            >
              <div className="text-[10px] font-mono uppercase text-slate-400">Active Character</div>
              <div className="text-sm font-bold text-amber-300 truncate mt-0.5">
                {quickResume.activeChar?.name || userAccount.characterName || 'Sync in Armory'}
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                {quickResume.activeChar
                  ? `Lv ${quickResume.activeChar.level} ${quickResume.activeChar.className}`
                  : 'Open Character Armory →'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('atlas')}
              className="p-3.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 border border-slate-800 hover:border-sky-500/40 text-left transition-colors cursor-pointer"
            >
              <div className="text-[10px] font-mono uppercase text-slate-400">Atlas Voidstones</div>
              <div className="text-sm font-bold text-sky-300 mt-0.5">
                {quickResume.voidstonesCount} / 4 Unlocked
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {selectedGame === 'poe2' ? 'Open Atlas & Waystones →' : 'Open Atlas & Mapping →'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('labyrinth')}
              className="p-3.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition-colors cursor-pointer"
            >
              <div className="text-[10px] font-mono uppercase text-slate-400">
                {selectedGame === 'poe2' ? 'Ascendancy Trials' : 'Campaign Lab Trials'}
              </div>
              <div className="text-sm font-bold text-emerald-300 mt-0.5">
                {quickResume.trialsCount} / 12 Checked
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {selectedGame === 'poe2' ? 'Open Trials Guide →' : "Open Lord's Labyrinth →"}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('levelling_uniques')}
              className="p-3.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 border border-slate-800 hover:border-purple-500/40 text-left transition-colors cursor-pointer"
            >
              <div className="text-[10px] font-mono uppercase text-slate-400">
                Levelling Uniques ({selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'})
              </div>
              <div className="text-sm font-bold text-purple-300 mt-0.5">
                {quickResume.uniquesCount} / {quickResume.uniquesTotal} Stashed
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Track alt-levelling BiS →</div>
            </button>
          </div>
        </section>
      )}

      {/* 2. WHO, WHAT & WHY — EXPANDED 3-COLUMN WELCOME GRID */}
      <section aria-label="Who, What, and Why Exile SSF Exists" className="space-y-4">
        <div className="text-center space-y-1">
          <span className="text-[11px] font-mono uppercase tracking-widest text-amber-400 font-bold">
            Built for Non-Trade Path of Exile
          </span>
          <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white">
            Who It&apos;s For, What It Does &amp; Why It Exists
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* WHO (Target Exiles) */}
          <article className="p-6 rounded-2xl border border-amber-500/30 bg-slate-900/85 hover:border-amber-400/55 transition-colors flex flex-col justify-between space-y-4 shadow-lg">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-bold">
                  01 • Who • Target Exiles
                </span>
                <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <h3 className="font-cinzel font-bold text-lg text-white">Who Is Exile SSF For?</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Designed to welcome every kind of non-trade player—from solo veterans pushing Ubers to brand-new exiles stepping away from the trade site for the first time.
              </p>
            </div>
            <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Current SSF &amp; Private League players</strong> coordinating wishlists, drops, and boss rotas.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">First-time SSF newcomers</strong> who want plain-English guides and clear milestones.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Curious trade players</strong> looking to try self-found crafting without market burnout.</span>
              </li>
            </ul>
          </article>

          {/* WHAT (Platform Scope) */}
          <article className="p-6 rounded-2xl border border-indigo-500/30 bg-slate-900/85 hover:border-indigo-400/55 transition-colors flex flex-col justify-between space-y-4 shadow-lg">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold">
                  02 • What • Platform Scope
                </span>
                <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
                  <Target className="w-4 h-4" />
                </div>
              </div>
              <h3 className="font-cinzel font-bold text-lg text-white">What Does This Site Offer?</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                A unified second-monitor toolkit and educational compendium engineered specifically for <strong className="text-white">PoE 1 &amp; PoE 2</strong> without trade-economy noise.
              </p>
            </div>
            <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Planners &amp; Armory:</strong> Build Planner with 8-stage Gear Paperdoll, full-art Passive &amp; Atlas Trees, PoB Build Doctor, and Live Character Armory.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Encyclopedias &amp; Calculators:</strong> Season Mechanics Showcases, Anoint &amp; Distilled Emotions Solver, Item Compare, Levelling Uniques (173), Runes &amp; Regex Studio.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Trackers &amp; Private Leagues:</strong> Asset &amp; Map Trackers with Client.txt telemetry, cloud-synced Private League Hub, Wishlists, Bounties &amp; Google Sheets sync.</span>
              </li>
            </ul>
          </article>

          {/* WHY (Core Mission) */}
          <article className="p-6 rounded-2xl border border-emerald-500/30 bg-slate-900/85 hover:border-emerald-400/55 transition-colors flex flex-col justify-between space-y-4 shadow-lg">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-bold">
                  03 • Why • Core Mission
                </span>
                <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <h3 className="font-cinzel font-bold text-lg text-white">Why Does Exile SSF Exist?</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Path of Exile is at its most rewarding when every drop matters and every upgrade is earned—not bought off a trade bot. We exist to make self-found progression approachable and collaborative.
              </p>
            </div>
            <ul className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-3">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Replace 15 scattered tabs</strong> with one fast, dark-themed, GGG ToS-safe companion.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Teach mechanics in plain English</strong> so anyone can clear Voidstones and Pinnacles deterministically.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong className="text-white">Empower Private Leagues</strong> so friend groups and guilds can collaborate without messy spreadsheets.</span>
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* 3. BELOW-THE-FOLD PLATFORM SHOWCASE (#app-content) */}
      <div id="app-content" className="scroll-mt-24 space-y-8 pt-2">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-800" />
          <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 font-bold">
            Inside the Platform
          </span>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        {/* What Is the Private League Hub? */}
        <section className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/25 via-slate-900/80 to-slate-900/80 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-bold">
                Turnkey Group Self Found Infrastructure
              </span>
              <h2 className="text-base sm:text-lg font-poppins font-bold text-white mt-0.5">
                What Is the Private League Hub?
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('private_league_hub')}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <span>Open Private League Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={downloadStarterSheetTemplate}
                className="px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-300 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                title="Download Exile SSF Private League Starter Sheet.xlsx"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Download Starter Sheet</span>
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            The <strong className="text-white">Private League Hub</strong> is a shared headquarters designed so any group of friends or guild can organize, launch, and play a Group Self Found season in <strong className="text-white">PoE 1 or PoE 2</strong>. Hosts can launch a new league workspace in minutes, import signups straight from Google Sheets, sync official ladder levels automatically, and give every member a persistent cross-game Exile Profile (<span className="font-mono text-indigo-300">/exile/handle</span>) that carries achievements and Honor Points across future seasons.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Multi-Character Wishlists</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Track wanted uniques, gems, bases, and fragments per character, share spare drops in the Free Stash Feed, and check drops instantly with Alt+D.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>Bounties, Rotas &amp; Vouches</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Post finder bounties, schedule 4-Voidstone or Uber Boss portal rotations, build verified carry vouches, and earn Honor Points for helping squadmates.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <div className="font-bold text-sky-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                <span>Live Feed &amp; Atlas Matrix</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                See who is farming Betrayal, Harvest, Essences, or Delve at a glance, send instant swap whispers, and react to big drops on the live League Feed wall.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <div className="font-bold text-purple-300 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Google Sheets &amp; Ladder Sync</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Export your entire league to a styled multi-tab Google Sheets workbook, ingest signups by URL, and auto-sync character levels and League Firsts.
              </p>
            </div>
          </div>
        </section>

        {/* Tools Built to Make SSF & GSF Easier */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
                Second Monitor Toolkit
              </span>
              <h2 className="text-base sm:text-lg font-poppins font-bold text-white mt-0.5">
                Tools That Make SSF &amp; GSF Effortless
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-500 hidden sm:inline-block">
              Works on Desktop, Second Monitor PWA &amp; Mobile
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/90 space-y-1.5">
              <div className="font-bold text-white flex items-center gap-2">
                <Filter className="w-4 h-4 text-emerald-400" />
                <span>Squad Loot Filter &amp; PoB Import</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Paste a Path of Building export code to import every required Unique, Cluster Jewel, and Gem straight to your wishlist, then export a valid PoE `.filter` block that highlights squad needs and bounties on the ground.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/90 space-y-1.5">
              <div className="font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <span>Safe Mapping Regex &amp; Scratchpad</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Check your build&apos;s brick mods once on your Exile Profile to generate safe T16/T17 stash search regexes instantly, alongside a character-tagged Farming Session Scratchpad synced to the cloud.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/90 space-y-1.5">
              <div className="font-bold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-400" />
                <span>Ctrl+C Drop Parser &amp; Compendium</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Press Ctrl+C on any item in Path of Exile and paste it into Drop Check (Alt+D), Wishlists, or Free Stash to auto-parse mods and base types, backed by Atlas trees, Act walkthroughs, and vendor formulas.
              </p>
            </div>
          </div>

          {/* Complete Platform Capabilities & Quick Navigation Grid */}
          {onNavigate && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('armory')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-amber-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Swords className="w-4 h-4 text-amber-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Character Armory</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">Live EHP, PoB2 import, Passive Tree &amp; Anoint Finder</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('build_planner')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-indigo-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4 text-indigo-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Build Planner &amp; Paperdoll</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">8-stage paperdoll, 10 PoE 2 classes, Spirit &amp; 1,310 Gems</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('passive_planner')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-cyan-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <GitBranch className="w-4 h-4 text-cyan-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Passive &amp; Atlas Planners</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">Full-art 5,442-node 1.0 Tree &amp; 75-pt Core Atlas</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('season_mechanics')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-amber-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-300 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Season Mechanics</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">PoE 1 (2.4–3.30) &amp; PoE 2 1.0 Conquerors of Wraeclast</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('builds')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-orange-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Flame className="w-4 h-4 text-orange-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Builds Hub &amp; PoB Doctor</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">SSF starters, guide ingestion &amp; PoB diagnostics</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('anoint_calculator')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-cyan-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Droplets className="w-4 h-4 text-cyan-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Anoint &amp; Instill Calc</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">960 Distilled Emotions, 3-to-1 Oil Solver &amp; Budget</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('item_compare')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-emerald-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Scale className="w-4 h-4 text-emerald-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Compare Item</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">Ctrl+C upgrade checker vs Armory &amp; Planned Slots</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('levelling_uniques')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-purple-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <GemIcon className="w-4 h-4 text-purple-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Levelling Uniques</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">109 PoE 1 &amp; 64 PoE 2 alt-levelling BiS tracker</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('asset_tracker')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-emerald-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Activity className="w-4 h-4 text-emerald-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Asset &amp; Wealth Tracker</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">18-slot tab mapper, net profit &amp; SSF Utility mode</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('map_tracker')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-indigo-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Map className="w-4 h-4 text-indigo-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Map Tracker &amp; Telemetry</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">Daily Calendar, Client.txt, Seer alerts &amp; Atlas</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(selectedGame === 'poe2' ? 'ascendancy2' : 'ascendancy1')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-amber-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Crown className="w-4 h-4 text-amber-300 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Ascendancy Explorer</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">19 PoE 1 &amp; 21 PoE 2 classes (incl. 1.0 Duelist &amp; Shadow)</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(selectedGame === 'poe2' ? 'runes_sekhemas' : 'tattoos_runegrafts')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-sky-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-sky-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Runes, Tattoos &amp; Trials</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">140 Runes, 31 Runegrafts, Chaos (120) &amp; Omens</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('regex_studio')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-rose-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Filter className="w-4 h-4 text-rose-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">PoE Regex Studio</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">Safe T16/T17 map rolling &amp; vendor regex builder</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('notes_whiteboard')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-purple-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <NotebookPen className="w-4 h-4 text-purple-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Private Notes &amp; Board</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">Owner-only cloud notes, wiki insert &amp; whiteboard</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('defenses')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-sky-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Shield className="w-4 h-4 text-sky-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Defense, Offense &amp; Acts</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">Mechanics labs, Campaign &amp; Labyrinth checklists</div>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('vendor_recipes')}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:border-rose-500/45 hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
              >
                <Scroll className="w-4 h-4 text-rose-400 mb-1.5" />
                <div className="font-poppins font-bold text-xs text-slate-100">Vendor &amp; Tools Directory</div>
                <div className="text-[11px] text-slate-400 font-mono mt-0.5">Verified formulas, Craft of Exile, Wiki &amp; PoEDB</div>
              </button>
            </div>
          )}
        </section>

        {/* Feedback, Player Needs & Community Roadmap */}
        <section className="rounded-2xl border border-emerald-500/30 bg-emerald-950/15 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Community Driven Roadmap</span>
            </div>
            <h3 className="text-base font-poppins font-bold text-white">
              Have an Idea, Bug Report, or Tool Request?
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Exile SSF evolves directly from player and league host feedback across PoE 1 and PoE 2. Visit the{' '}
              <strong className="text-white">Changelog &amp; Feedback</strong> board under the top Directory menu anytime to request new features, flag broken patch data, or upvote upcoming tools so we build what helps your sessions most.
            </p>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('feedback')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer shadow shrink-0 self-start md:self-center"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Open Feedback &amp; Needs</span>
            </button>
          )}
        </section>

        {/* Manifesto Section */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5 sm:p-6 space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                Philosophy &amp; Manifesto
              </span>
              <h2 className="text-base sm:text-lg font-poppins font-bold text-white mt-0.5">
                Why Play Solo Self Found &amp; Private Leagues?
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-500 hidden sm:inline-block">
              Deterministic ARPG Progression
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-950/60 flex items-start gap-3">
              <div className="p-2 rounded bg-slate-800 border border-slate-700 text-rose-400 mt-0.5 flex-shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="font-semibold text-xs text-slate-100">Escape Trade Burnout &amp; Market Inflation</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  In trade leagues, gearing is solved by wiping your stash and offloading items onto trade. In SSF, there is no inflation and no competition but yourself. Progression is measured in character milestones rather than currency per hour.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-950/60 flex items-start gap-3">
              <div className="p-2 rounded bg-slate-800 border border-slate-700 text-amber-400 mt-0.5 flex-shrink-0">
                <Gem className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="font-semibold text-xs text-slate-100">Meaningful Drops &amp; True Crafting</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  A simple <em className="text-amber-300 font-mono">Tabula Rasa</em>, a fractured suppression base, or your first 6-link from <em className="text-amber-300 font-mono">The Porcupine</em> feels like winning the lottery. You utilize the full depth of Path of Exile crafting systems.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-950/60 flex items-start gap-3">
              <div className="p-2 rounded bg-slate-800 border border-slate-700 text-indigo-400 mt-0.5 flex-shrink-0">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="font-semibold text-xs text-slate-100">Private League Synergy &amp; Barter</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Group Self Found with squadmates offers a sweet spot: the joy of self-found drops combined with specialized teamwork. One exile farms Harvest for lifeforce, another runs Betrayal for veiled crafts, and another farms Breach for uniques.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-950/60 flex items-start gap-3">
              <div className="p-2 rounded bg-slate-800 border border-slate-700 text-emerald-400 mt-0.5 flex-shrink-0">
                <Repeat className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="font-semibold text-xs text-slate-100">Deterministic Character Roadmaps</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  You do not need trade luck to defeat pinnacle bosses. By understanding vendor recipes, essence crafting orders, and reliable SSF-friendly builds, your character will progress from Twilight Strand to 4 Voidstones every single league.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
