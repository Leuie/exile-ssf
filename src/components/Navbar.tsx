import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Users,
  Scroll,
  Compass,
  ShieldCheck,
  Swords,
  BookOpen,
  Database,
  TrendingUp,
  Search,
  Filter,
  Flame,
  Heart,
  Crown,
  Link,
  MessageSquarePlus,
  UserCheck,
  Clock,
  ExternalLink,
  Package,
  Sliders,
  WifiOff,
  Download,
  Droplets,
  Scale,
  NotebookPen,
  Hammer,
  Sparkles,
  ChevronDown,
  Menu,
  X
} from 'lucide-react';
import type { UserAccount } from '../types';
import { readActiveCharacter, type ActiveCharacterContext } from '../utils/activeCharacter';
import { InboxBellDrawer } from './ui/InboxBellDrawer';
import type { DeepSearchHit } from '../utils/deepSearchIndex';
import { getGroupedSeasonMechanics } from '../data/seasonMechanicsData';

export interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedGame: 'poe1' | 'poe2';
  setSelectedGame: (game: 'poe1' | 'poe2') => void;
  openSearch?: () => void;
  openToolSetup?: () => void;
  userAccount?: UserAccount | null;
  onOpenAuthModal?: () => void;
  onOpenProfile?: (handle: string) => void;
  onPrefetchTab?: (tabId: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: any;
  badge?: string | null;
  externalUrl?: string;
}

const LEAGUE_INFO = {
  poe1: {
    shortName: '3.30 Covens of Umbra',
    url: 'https://www.pathofexile.com/covens',
    pillCls:
      'bg-indigo-500/15 border-indigo-500/40 text-indigo-200 hover:border-indigo-400 hover:bg-indigo-500/25'
  },
  poe2: {
    shortName: '1.0 Conquerors',
    url: 'https://pathofexile2.com/fullrelease',
    pillCls:
      'bg-cyan-500/15 border-cyan-500/40 text-cyan-200 hover:border-cyan-400 hover:bg-cyan-500/25'
  }
};

function formatClock(now: Date, timeZone?: string): { timeStr: string; tzAbbr: string } {
  try {
    const timeStr = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      ...(timeZone ? { timeZone } : {})
    }).format(now);
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZoneName: 'short',
      ...(timeZone ? { timeZone } : {})
    }).formatToParts(now);
    const tzAbbr = parts.find((p) => p.type === 'timeZoneName')?.value || (timeZone ? 'NZDT' : 'LOCAL');
    return { timeStr, tzAbbr };
  } catch {
    return { timeStr: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), tzAbbr: 'LOCAL' };
  }
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedGame,
  setSelectedGame,
  openToolSetup,
  userAccount,
  onOpenAuthModal,
  onOpenProfile,
  onPrefetchTab
}) => {
  const [openMenu, setOpenMenu] = useState<'tools' | 'guides' | 'seasons' | 'more' | null>(null);
  const seasonGroups = useMemo(() => getGroupedSeasonMechanics(selectedGame), [selectedGame]);

  const handleSelectSeason = (seasonId?: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    setActiveTab('season_mechanics');
    if (seasonId && typeof window !== 'undefined') {
      setTimeout(() => {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('season', seasonId);
          window.history.replaceState({}, '', url.pathname + url.search);
        } catch {}
        window.dispatchEvent(new CustomEvent('exile-select-season-mechanic', { detail: seasonId }));
      }, 30);
    }
  };
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeChar, setActiveChar] = useState<ActiveCharacterContext | null>(() => readActiveCharacter());
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onCharUpdate = () => setActiveChar(readActiveCharacter());
    window.addEventListener('exile-active-character-updated', onCharUpdate);
    return () => window.removeEventListener('exile-active-character-updated', onCharUpdate);
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onInstallPrompt);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onInstallPrompt);
    };
  }, []);

  // Ctrl+K / Cmd+K opens inline search; Escape / outside click closes menus & search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpenMenu(null);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setSearchOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return;
    try {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
    } catch {}
    setDeferredInstallPrompt(null);
  };

  // Core Tools sorted strictly alphabetically A-Z
  const coreToolsItems: NavItem[] = useMemo(() => {
    const items: NavItem[] = [
      { id: 'item_compare', label: 'Compare Item', icon: Scale, badge: 'NEW' },
      {
        id: 'anoint_calculator',
        label: selectedGame === 'poe2' ? 'Emotions Calculator' : 'Anoint Calculator',
        icon: Droplets,
        badge: 'NEW'
      },
      { id: 'notes_whiteboard', label: 'Notes & Board', icon: NotebookPen, badge: 'NEW' },
      { id: 'tool_setup', label: 'Tool Setup & Sync', icon: Sliders, badge: 'Sync' }
    ];
    return items.sort((a, b) => a.label.localeCompare(b.label));
  }, [selectedGame]);

  // Planners subsection sorted strictly alphabetically A-Z
  const plannerItems: NavItem[] = useMemo(
    () =>
      [
        { id: 'atlas_planner', label: 'Atlas Tree Planner', icon: Compass, badge: 'NEW' },
        { id: 'build_planner', label: 'Build Planner', icon: Swords, badge: 'NEW' },
        { id: 'passive_planner', label: 'Passive Tree Planner', icon: Sparkles, badge: 'NEW' }
      ].sort((a, b) => a.label.localeCompare(b.label)),
    []
  );

  // Trackers subsection sorted alphabetically A-Z
  const trackerItems: NavItem[] = useMemo(
    () =>
      [
        { id: 'asset_tracker', label: 'Asset Tracker', icon: Package, badge: 'NEW' },
        { id: 'map_tracker', label: 'Map Tracker', icon: Compass, badge: 'NEW' }
      ].sort((a, b) => a.label.localeCompare(b.label)),
    []
  );

  const toolsItems: NavItem[] = useMemo(
    () => [...coreToolsItems, ...plannerItems, ...trackerItems],
    [coreToolsItems, plannerItems, trackerItems]
  );

  // Game Guides grouped into Campaign, Endgame, and Miscellaneous (each sorted strictly alphabetically)
  const gameGuideCampaignItems: NavItem[] = useMemo(
    () =>
      [
        {
          id: 'campaign',
          label: selectedGame === 'poe2' ? 'Acts 1–6 Campaign' : 'Acts 1–10 Campaign',
          icon: BookOpen
        },
        {
          id: 'levelling_uniques',
          label: 'Levelling Uniques',
          icon: Sparkles
        },
        {
          id: 'labyrinth',
          label: selectedGame === 'poe2' ? 'Trials of Ascendancy' : "Lord's Labyrinth",
          icon: Crown
        }
      ].sort((a, b) => a.label.localeCompare(b.label)),
    [selectedGame]
  );

  const gameGuideEndgameItems: NavItem[] = useMemo(
    () =>
      [
        {
          id: 'atlas',
          label: selectedGame === 'poe2' ? 'Atlas & Waystones' : 'Atlas & Mapping',
          icon: Compass
        }
      ].sort((a, b) => a.label.localeCompare(b.label)),
    [selectedGame]
  );

  const gameGuideMiscItems: NavItem[] = useMemo(
    () =>
      [
        {
          id: selectedGame === 'poe2' ? 'ascendancy2' : 'ascendancy1',
          label: 'Ascendancies',
          icon: Crown
        },
        { id: 'crafting_bench', label: 'Crafting Bench & Stash', icon: Hammer },
        { id: 'defenses', label: 'Defense', icon: ShieldCheck },
        { id: 'cheat_sheets', label: 'Mechanic Cheat Sheets', icon: Scroll },
        { id: 'offenses', label: 'Offense', icon: Swords },
        {
          id: 'regex_studio',
          label: 'Regex Studio',
          icon: Filter,
          badge: selectedGame === 'poe2' ? 'poe2.re' : 'poe.re'
        },
        {
          id: selectedGame === 'poe2' ? 'runes_sekhemas' : 'tattoos_runegrafts',
          label: selectedGame === 'poe2' ? 'Runes & Sekhemas' : 'Tattoos & Runegrafts',
          icon: Sparkles
        },
        {
          id: 'vendor_recipes',
          label: selectedGame === 'poe2' ? 'Salvage & Forgemaster' : 'Vendor Formulas',
          icon: Scroll
        }
      ].sort((a, b) => a.label.localeCompare(b.label)),
    [selectedGame]
  );

  const gameGuideItems: NavItem[] = useMemo(
    () => [...gameGuideCampaignItems, ...gameGuideEndgameItems, ...gameGuideMiscItems],
    [gameGuideCampaignItems, gameGuideEndgameItems, gameGuideMiscItems]
  );

  const directoryAndNewsItems: NavItem[] = [
    { id: 'tools_directory', label: 'Tools Directory', icon: Link, badge: 'Library' },
    { id: 'patch_notes', label: 'Patch Notes', icon: Scroll, badge: 'Live' },
    { id: 'feedback', label: 'Changelog & Feedback', icon: MessageSquarePlus, badge: 'New' }
  ];

  const externalDbItems: NavItem[] =
    selectedGame === 'poe2'
      ? [
          { id: 'poe2_wiki', label: 'PoE 2 Wiki', icon: BookOpen, externalUrl: 'https://www.poe2wiki.net/' },
          { id: 'poe2_db', label: 'PoE 2 DB', icon: Database, externalUrl: 'https://poe2db.tw/us/' },
          { id: 'poe_ninja', label: 'PoE 2 Ninja', icon: TrendingUp, externalUrl: 'https://poe2.ninja/' },
          {
            id: 'craft_of_exile',
            label: 'Craft of Exile',
            icon: Hammer,
            badge: 'Beta',
            externalUrl: 'https://beta.craftofexile.com/?game=poe2'
          }
        ]
      : [
          { id: 'poewiki', label: 'PoE Wiki', icon: BookOpen, externalUrl: 'https://www.poewiki.net/' },
          { id: 'poedb', label: 'PoEDB', icon: Database, externalUrl: 'https://poedb.tw/us/' },
          { id: 'poe_ninja', label: 'PoE Ninja', icon: TrendingUp, externalUrl: 'https://poe.ninja/' },
          {
            id: 'craft_of_exile',
            label: 'Craft of Exile',
            icon: Hammer,
            badge: 'Beta',
            externalUrl: 'https://beta.craftofexile.com/?game=poe1'
          },
          { id: 'sabrewulf', label: 'Sabrewulf Bench', icon: Compass }
        ];

  // Lazily loaded Deep Site Search data hits (builds, ascendancies, runes, tattoos, runegrafts, levelling uniques, anoints, recipes)
  const [lazyDataHits, setLazyDataHits] = useState<DeepSearchHit[]>([]);

  useEffect(() => {
    if (!searchOpen || lazyDataHits.length > 0) return;
    let cancelled = false;
    import('../utils/deepSearchIndex')
      .then((mod) => {
        if (!cancelled) {
          setLazyDataHits(mod.getDeepSearchDataHits());
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [searchOpen, lazyDataHits.length]);

  const deepSearchIndex = useMemo<DeepSearchHit[]>(() => {
    const pageHits: DeepSearchHit[] = [
      { id: 'pg_home', title: 'Home Overview', subtitle: 'Main dashboard & SSF overview', category: 'Page', tabId: 'home' },
      { id: 'pg_leagues', title: 'Private League Hub', subtitle: 'GSF rosters, wishlists, bounties & feed', category: 'Page', tabId: 'private_league_hub' },
      { id: 'pg_armory', title: 'Character Armory', subtitle: 'Live gear paperdoll, EHP, passive tree & anoint finder', category: 'Page', tabId: 'armory' },
      { id: 'pg_builds', title: 'Builds Hub', subtitle: 'SSF build guides & Path of Building analyzer', category: 'Page', tabId: 'builds' },
      { id: 'pg_planner_atlas', title: 'Atlas Tree Planner', subtitle: 'Plan and save PoE 1 & PoE 2 Atlas trees', category: 'Planner', tabId: 'atlas_planner' },
      { id: 'pg_planner_build', title: 'Build Planner', subtitle: 'Versioned SSF build planning & notes', category: 'Planner', tabId: 'build_planner' },
      { id: 'pg_planner_passive', title: 'Passive Tree Planner', subtitle: 'Interactive passive skill tree with PoB export', category: 'Planner', tabId: 'passive_planner' },
      ...toolsItems
        .filter((t) => t.id !== 'atlas_planner' && t.id !== 'build_planner' && t.id !== 'passive_planner')
        .map((t) => ({
          id: `pg_tool_${t.id}`,
          title: t.label,
          subtitle: 'Built-in Exile SSF tool',
          category: 'Tool',
          tabId: t.id
        })),
      ...gameGuideItems.map((g) => ({
        id: `pg_guide_${g.id}`,
        title: g.label,
        subtitle: 'Game guide & mechanics reference',
        category: 'Game Guide',
        tabId: g.id
      })),
      ...directoryAndNewsItems.map((d) => ({
        id: `pg_dir_${d.id}`,
        title: d.label,
        subtitle: 'Directory, news & roadmap',
        category: 'Page',
        tabId: d.id
      }))
    ];
    return [...pageHits, ...lazyDataHits];
  }, [toolsItems, gameGuideItems, lazyDataHits]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return deepSearchIndex
      .filter((hit) => {
        const hay = `${hit.title} ${hit.subtitle} ${hit.category}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      })
      .slice(0, 12);
  }, [deepSearchIndex, searchQuery]);

  const handleSelectSearchHit = (hit: DeepSearchHit) => {
    setSearchOpen(false);
    setSearchQuery('');
    if (hit.externalUrl) {
      window.open(hit.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (hit.game && hit.game !== selectedGame) {
      setSelectedGame(hit.game);
    }
    if (hit.tabId === 'tool_setup') {
      openToolSetup?.();
      return;
    }
    if (hit.tabId) {
      setActiveTab(hit.tabId);
    }
  };

  const handleNavClick = (item: NavItem) => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (item.id === 'tool_setup') {
      openToolSetup?.();
      return;
    }
    setActiveTab(item.id);
  };

  const handleTabDirect = (tabId: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    setActiveTab(tabId);
  };

  const isToolsActive = toolsItems.some((i) => i.id === activeTab);
  const isGuidesActive = gameGuideItems.some((i) => i.id === activeTab);
  const isMoreActive =
    directoryAndNewsItems.some((i) => i.id === activeTab) || activeTab === 'sabrewulf';

  const league = LEAGUE_INFO[selectedGame];

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full bg-[#0a0f1c]/90 backdrop-blur-md border-b border-slate-800/90 shadow-lg shadow-black/25"
    >
      <div className="max-w-[1700px] mx-auto h-14 px-3 sm:px-5 flex items-center justify-between gap-2 sm:gap-3">
        {/* LEFT: Brand + PoE 1/2 Switcher + Primary Desktop Nav */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleTabDirect('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer group"
            title="Exile SSF — Home Overview"
          >
            <img
              src="/logo.png"
              alt="Exile SSF"
              className="w-7 h-7 rounded-full object-cover border border-amber-500/50 bg-slate-950 shadow-sm group-hover:border-amber-400 transition-colors"
            />
            <span className="font-cinzel font-black text-sm tracking-wide text-amber-200 group-hover:text-amber-100 whitespace-nowrap">
              EXILE SSF
            </span>
          </button>

          {/* Compact PoE 1 / PoE 2 Segmented Switcher */}
          <div className="inline-flex items-center rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-[11px] font-bold shrink-0">
            <button
              type="button"
              onClick={() => setSelectedGame('poe1')}
              className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                selectedGame === 'poe1'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              PoE 1
            </button>
            <button
              type="button"
              onClick={() => setSelectedGame('poe2')}
              className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                selectedGame === 'poe2'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              PoE 2
            </button>
          </div>

          {/* Primary Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 ml-1" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => handleTabDirect('private_league_hub')}
              onMouseEnter={() => onPrefetchTab?.('private_league_hub')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'private_league_hub' || activeTab === 'single_league' || activeTab === 'private_league'
                  ? 'bg-indigo-500/20 text-white border border-indigo-400/45'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              <span>Leagues</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabDirect('armory')}
              onMouseEnter={() => onPrefetchTab?.('armory')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'armory'
                  ? 'bg-indigo-500/20 text-white border border-indigo-400/45'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
              }`}
            >
              <Swords className="w-3.5 h-3.5 text-amber-400" />
              <span>Armory</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabDirect('builds')}
              onMouseEnter={() => onPrefetchTab?.('builds')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'builds'
                  ? 'bg-indigo-500/20 text-white border border-indigo-400/45'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span>Builds</span>
            </button>

            {/* TOOLS DROPDOWN */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setOpenMenu((m) => (m === 'tools' ? null : 'tools'));
                }}
                aria-expanded={openMenu === 'tools'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  isToolsActive || openMenu === 'tools'
                    ? 'bg-indigo-500/20 text-white border border-indigo-400/45'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                <span>Tools</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openMenu === 'tools' ? 'rotate-180' : ''}`}
                />
              </button>
              {openMenu === 'tools' && (
                <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-slate-700/90 bg-[#0d1323] shadow-2xl p-2 space-y-2 z-50">
                  <div className="space-y-0.5">
                    {coreToolsItems.map((item) => {
                      const Icon = item.icon;
                      const isAct = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)}
                          onMouseEnter={() => onPrefetchTab?.(item.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                            isAct
                              ? 'bg-indigo-600/25 text-white border border-indigo-400/40'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                            <span>{item.label}</span>
                          </span>
                          {item.badge && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-0.5">
                    <div className="px-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                      Planners
                    </div>
                    {plannerItems.map((item) => {
                      const Icon = item.icon;
                      const isAct = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)}
                          onMouseEnter={() => onPrefetchTab?.(item.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                            isAct
                              ? 'bg-indigo-600/25 text-white border border-indigo-400/40'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            <span>{item.label}</span>
                          </span>
                          {item.badge && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/35 text-indigo-300">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-0.5">
                    <div className="px-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                      Trackers
                    </div>
                    {trackerItems.map((item) => {
                      const Icon = item.icon;
                      const isAct = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)}
                          onMouseEnter={() => onPrefetchTab?.(item.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                            isAct
                              ? 'bg-indigo-600/25 text-white border border-indigo-400/40'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>{item.label}</span>
                          </span>
                          {item.badge && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* GAME GUIDES DROPDOWN (Sorted Alphabetically) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setOpenMenu((m) => (m === 'guides' ? null : 'guides'));
                }}
                aria-expanded={openMenu === 'guides'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  isGuidesActive || openMenu === 'guides'
                    ? 'bg-indigo-500/20 text-white border border-indigo-400/45'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                <span>Game Guides</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openMenu === 'guides' ? 'rotate-180' : ''}`}
                />
              </button>
              {openMenu === 'guides' && (
                <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-slate-700/90 bg-[#0d1323] shadow-2xl p-2 space-y-2 z-50">
                  {[
                    { heading: 'Campaign', items: gameGuideCampaignItems },
                    { heading: 'Endgame', items: gameGuideEndgameItems },
                    { heading: 'Miscellaneous', items: gameGuideMiscItems }
                  ].map((section, sIdx) => (
                    <div
                      key={section.heading}
                      className={sIdx > 0 ? 'pt-2 border-t border-slate-800 space-y-0.5' : 'space-y-0.5'}
                    >
                      <div className="px-3 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                        {section.heading}
                      </div>
                      {section.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleNavClick(item)}
                            onMouseEnter={() => onPrefetchTab?.(item.id)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                              activeTab === item.id
                                ? 'bg-indigo-600/25 text-white border border-indigo-400/40'
                                : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <Icon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.badge && (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SEASON MECHANICS MEGA-DROPDOWN TRIGGER (Panel rendered full-width below header) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setOpenMenu((m) => (m === 'seasons' ? null : 'seasons'));
                }}
                aria-expanded={openMenu === 'seasons'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  activeTab === 'season_mechanics' || openMenu === 'seasons'
                    ? 'bg-indigo-500/20 text-white border border-indigo-400/45'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                <span>Season Mechanics</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openMenu === 'seasons' ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            {/* DIRECTORY DROPDOWN (Clean — no time, About, or Privacy) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setOpenMenu((m) => (m === 'more' ? null : 'more'));
                }}
                aria-expanded={openMenu === 'more'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  isMoreActive || openMenu === 'more'
                    ? 'bg-indigo-500/20 text-white border border-indigo-400/45'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                <span>Directory</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openMenu === 'more' ? 'rotate-180' : ''}`}
                />
              </button>
              {openMenu === 'more' && (
                <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-slate-700/90 bg-[#0d1323] shadow-2xl p-2 space-y-2 z-50">
                  <div className="space-y-0.5">
                    {directoryAndNewsItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)}
                          onMouseEnter={() => onPrefetchTab?.(item.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                            activeTab === item.id
                              ? 'bg-indigo-600/25 text-white'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5 text-purple-400" />
                            <span>{item.label}</span>
                          </span>
                          {item.badge && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-0.5">
                    <div className="px-2 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                      External Databases (New Tab)
                    </div>
                    {externalDbItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)}
                          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5 text-amber-400" />
                            <span>{item.label}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
                            {item.badge && <span className="text-amber-300">{item.badge}</span>}
                            {item.externalUrl && <ExternalLink className="w-3 h-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* RIGHT: Global Utility Slot */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isOffline && (
            <span
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-[10px] font-mono font-bold text-amber-200"
              title="Offline Mode Ready"
            >
              <WifiOff className="w-3 h-3" />
              <span>Offline</span>
            </span>
          )}

          {deferredInstallPrompt && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-[11px] font-bold text-emerald-200 cursor-pointer"
              title="Install Exile SSF Desktop App"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          )}

          {/* Active Character Pill (xl+, PoE 1 synced character) */}
          {selectedGame === 'poe1' && activeChar && (
            <button
              type="button"
              onClick={() => handleTabDirect('armory')}
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/35 text-left cursor-pointer transition-colors max-w-[175px]"
              title={`Active Character: ${activeChar.name} (Lv ${activeChar.level} ${activeChar.className})`}
            >
              <Swords className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate text-[11px] font-bold text-amber-100">{activeChar.name}</span>
              <span className="text-[10px] font-mono text-slate-400 shrink-0">Lv{activeChar.level}</span>
            </button>
          )}

          {/* Icon-Only Deep Site Search Trigger (matches Notification Bell) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setSearchOpen((v) => !v);
              }}
              aria-label="Search site"
              aria-expanded={searchOpen}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-center ${
                searchOpen
                  ? 'bg-indigo-600/25 border-indigo-400/60 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white'
              }`}
              title="Search site (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Clean Inline Deep Search Box */}
            {searchOpen && (
              <div className="absolute right-0 top-full mt-2 w-[310px] sm:w-[420px] rounded-2xl border border-slate-700/90 bg-[#0d1323] shadow-2xl p-2.5 z-50 space-y-2">
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && searchResults.length > 0) {
                        e.preventDefault();
                        handleSelectSearchHit(searchResults[0]);
                      }
                    }}
                    placeholder="Search pages, builds, ascendancies, runes, tattoos, recipes..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {searchQuery.trim().length > 0 && (
                  <div className="max-h-80 overflow-y-auto space-y-1">
                    {searchResults.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-slate-500">
                        No matches for &quot;{searchQuery}&quot;
                      </div>
                    ) : (
                      searchResults.map((hit) => (
                        <button
                          key={hit.id}
                          type="button"
                          onClick={() => handleSelectSearchHit(hit)}
                          className="w-full px-3 py-2 rounded-xl hover:bg-slate-800/90 text-left flex items-start justify-between gap-2 cursor-pointer transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-100 truncate flex items-center gap-1.5">
                              <span className="truncate">{hit.title}</span>
                              {hit.externalUrl && <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">{hit.subtitle}</div>
                          </div>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 shrink-0 mt-0.5">
                            {hit.category}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notification Bell */}
          {userAccount && (
            <InboxBellDrawer
              userAccount={userAccount}
              compact
              buttonClassName="p-1.5 bg-slate-900 border-slate-700/80 text-slate-300 hover:text-indigo-300 hover:border-indigo-500/40"
            />
          )}

          {/* Account / Login Button */}
          {(onOpenAuthModal || onOpenProfile) && (
            <button
              type="button"
              onClick={() => {
                if (userAccount && onOpenProfile) {
                  onOpenProfile(userAccount.displayName);
                } else {
                  onOpenAuthModal?.();
                }
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 cursor-pointer transition-colors max-w-[130px]"
              title={userAccount ? `Open @${userAccount.displayName}'s Profile` : 'Sign In / Register'}
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate hidden sm:inline">
                {userAccount ? `@${userAccount.displayName}` : 'Login'}
              </span>
            </button>
          )}

          {/* Mobile Hamburger Trigger (< md) */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* FULL-WIDTH SOLID OPAQUE SEASON MECHANICS MEGA-MENU (Desktop) */}
      {openMenu === 'seasons' && (
        <div
          style={{ backgroundColor: '#0c111e' }}
          className="hidden md:block absolute inset-x-0 top-full border-b border-slate-700/90 shadow-[0_24px_60px_rgba(0,0,0,0.95)] z-50 max-h-[82vh] overflow-y-auto"
        >
          <div className="max-w-[1280px] mx-auto px-6 py-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-cinzel font-bold text-white text-sm">
                  {selectedGame === 'poe2'
                    ? 'Path of Exile 2 — Season & Endgame Mechanics'
                    : 'Path of Exile 1 — Expansion & League Mechanics'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Click any expansion for rewards, dates, bosses &amp; SSF tips
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleSelectSeason()}
                className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 text-xs font-bold cursor-pointer"
              >
                View Full Compendium →
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {seasonGroups.map((group) => (
                <div key={group.eraGroup} className="space-y-2.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold pb-1.5 border-b border-slate-800">
                    {group.eraGroup}
                  </div>
                  <div className="space-y-1">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSeason(item.id)}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-800/90 transition-colors cursor-pointer group space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                            <span className="font-mono text-amber-400 mr-1.5">{item.patch}</span>
                            {item.name}
                          </span>
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.2 rounded shrink-0 ${
                              item.status === 'Current'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : item.status === 'Core'
                                ? 'bg-indigo-500/20 text-indigo-300'
                                : item.status === 'Reworked'
                                ? 'bg-amber-500/20 text-amber-300'
                                : item.status === 'Upcoming'
                                ? 'bg-cyan-500/20 text-cyan-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-sky-300/80">{item.dateRange}</div>
                        <div className="text-[11px] text-slate-400 group-hover:text-slate-200 leading-snug line-clamp-2">
                          {item.shortDesc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE SLIDE-DOWN DRAWER (< md) */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0b101d] max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-4 py-4 space-y-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <a
              href={league.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold ${league.pillCls}`}
            >
              <span>{league.shortName}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {selectedGame === 'poe1' && activeChar && (
            <button
              type="button"
              onClick={() => handleTabDirect('armory')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs text-amber-100 cursor-pointer"
            >
              <span>
                <strong>{activeChar.name}</strong> · Lv {activeChar.level} {activeChar.className}
              </span>
              <Swords className="w-4 h-4 text-amber-400" />
            </button>
          )}

          {/* Primary Links */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'private_league_hub', label: 'Leagues', icon: Users },
              { id: 'armory', label: 'Armory', icon: Swords },
              { id: 'builds', label: 'Builds', icon: Flame }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabDirect(item.id)}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-indigo-600/25 border-indigo-400/50 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile Groups */}
          {[
            { title: 'Tools', items: coreToolsItems },
            { title: 'Planners', items: plannerItems },
            { title: 'Trackers', items: trackerItems },
            { title: 'Game Guides — Campaign', items: gameGuideCampaignItems },
            { title: 'Game Guides — Endgame', items: gameGuideEndgameItems },
            { title: 'Game Guides — Miscellaneous', items: gameGuideMiscItems },
            { title: 'Directory & News', items: directoryAndNewsItems },
            { title: 'External Databases (New Tab)', items: externalDbItems }
          ].map((grp) => (
            <div key={grp.title} className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                {grp.title}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item)}
                      className={`px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center justify-between gap-1.5 cursor-pointer ${
                        activeTab === item.id
                          ? 'bg-indigo-600/25 border-indigo-400/50 text-white'
                          : 'bg-slate-900/80 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Icon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.externalUrl && <ExternalLink className="w-3 h-3 text-slate-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
              Season Mechanics ({selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'})
            </div>
            <button
              type="button"
              onClick={() => handleSelectSeason()}
              className="w-full px-3 py-2 rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-200 text-xs font-bold text-left cursor-pointer"
            >
              Browse All {selectedGame === 'poe2' ? 'PoE 2 (0.1–1.0)' : 'PoE 1 (2.4–3.30)'} Season Mechanics →
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export const TopClockStrip: React.FC<{ selectedGame: 'poe1' | 'poe2' }> = ({ selectedGame }) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const gggClock = formatClock(now, 'Pacific/Auckland');
  const localClock = formatClock(now);
  const league = LEAGUE_INFO[selectedGame];

  return (
    <div className="w-full max-w-[1700px] mx-auto px-4 sm:px-6 pt-2 flex flex-wrap items-center justify-between gap-2">
      {/* Left: Current League Identifier */}
      <a
        href={league.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition-colors ${league.pillCls}`}
        title={`Current League: ${league.shortName}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${selectedGame === 'poe2' ? 'bg-cyan-400' : 'bg-indigo-400'}`} />
        <span>{league.shortName}</span>
        <ExternalLink className="w-3 h-3 opacity-70" />
      </a>

      {/* Right: GGG & Local Live Clocks */}
      <div className="inline-flex items-center gap-2.5 px-2.5 py-1 rounded-lg bg-slate-900/75 border border-slate-800/90 font-mono text-[11px] text-slate-300">
        <Clock className="w-3 h-3 text-indigo-400 shrink-0" />
        <span>
          <span className="text-slate-500">GGG ({gggClock.tzAbbr}):</span>{' '}
          <strong className="text-amber-200">{gggClock.timeStr}</strong>
        </span>
        <span className="text-slate-700">|</span>
        <span>
          <span className="text-slate-500">Local ({localClock.tzAbbr}):</span>{' '}
          <strong className="text-slate-100">{localClock.timeStr}</strong>
        </span>
      </div>
    </div>
  );
};

export interface SiteFooterProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ activeTab, setActiveTab }) => {
  return (
    <footer className="w-full border-t border-slate-800/80 bg-[#0a0f1c]/80 mt-auto">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 py-5 flex flex-col items-center justify-center text-center gap-2.5 text-xs text-slate-400">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'about'
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:border-rose-500/40'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-rose-500/40 text-rose-400" />
            <span>About</span>
          </button>
          <a
            href="https://github.com/Leuie/exile-ssf"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Exile SSF on GitHub"
            title="View Exile SSF on GitHub"
            className="p-1.5 rounded-lg border bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600 inline-flex items-center justify-center transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'privacy'
                ? 'bg-indigo-600/25 border-indigo-400/50 text-white'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Privacy Policy</span>
          </button>
        </div>

        <div className="space-y-0.5 text-[11px] text-slate-400">
          <div className="font-semibold text-slate-300">&copy; 2026 Exile SSF</div>
          <div className="text-slate-500">
            This app is not affiliated with or endorsed by Grinding Gear Games in any way.
          </div>
        </div>
      </div>
    </footer>
  );
};
