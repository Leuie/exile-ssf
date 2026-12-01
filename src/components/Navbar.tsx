import React, { useEffect, useRef, useState } from 'react';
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

export interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedGame: 'poe1' | 'poe2';
  setSelectedGame: (game: 'poe1' | 'poe2') => void;
  openSearch: () => void;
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
    shortName: '0.5 Ancients',
    url: 'https://pathofexile2.com/ancients',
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
  openSearch,
  openToolSetup,
  userAccount,
  onOpenAuthModal,
  onOpenProfile,
  onPrefetchTab
}) => {
  const [openMenu, setOpenMenu] = useState<'tools' | 'guides' | 'more' | null>(null);
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [activeChar, setActiveChar] = useState<ActiveCharacterContext | null>(() => readActiveCharacter());
  const [clockNow, setClockNow] = useState<Date>(() => new Date());
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onCharUpdate = () => setActiveChar(readActiveCharacter());
    window.addEventListener('exile-active-character-updated', onCharUpdate);
    return () => window.removeEventListener('exile-active-character-updated', onCharUpdate);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setClockNow(new Date()), 30000);
    return () => clearInterval(t);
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

  // Close menus & mobile drawer on Escape or outside click
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return;
    try {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
    } catch {}
    setDeferredInstallPrompt(null);
  };

  const toolsItems: NavItem[] = [
    { id: 'asset_tracker', label: 'Asset Tracker', icon: Package, badge: 'NEW' },
    { id: 'map_tracker', label: 'Map Tracker', icon: Compass, badge: 'NEW' },
    {
      id: 'anoint_calculator',
      label: selectedGame === 'poe2' ? 'Instill Calculator' : 'Oil Anoint Calc',
      icon: Droplets,
      badge: 'NEW'
    },
    { id: 'item_compare', label: 'Compare Item', icon: Scale, badge: 'NEW' },
    { id: 'notes_whiteboard', label: 'Notes & Board', icon: NotebookPen, badge: 'NEW' },
    { id: 'ascendancy_picker', label: 'Ascendancies', icon: Crown, badge: 'NEW' },
    {
      id: 'mechanics_helper',
      label: selectedGame === 'poe2' ? 'Runes & Sekhemas' : 'Tattoos & Sanctum',
      icon: Sparkles,
      badge: 'NEW'
    },
    { id: 'tool_setup', label: 'Tool Setup & Sync', icon: Sliders, badge: 'Sync' }
  ];

  const progressionItems: NavItem[] = [
    {
      id: 'atlas',
      label: selectedGame === 'poe2' ? 'Atlas & Waystones' : 'Atlas & Mapping',
      icon: Compass
    },
    {
      id: 'campaign',
      label: selectedGame === 'poe2' ? 'Campaign (Acts 1–3)' : 'Acts 1 to 10',
      icon: BookOpen
    },
    {
      id: 'labyrinth',
      label: selectedGame === 'poe2' ? 'Trials of Ascendancy' : "Lord's Labyrinth",
      icon: Crown
    }
  ];

  const mechanicsItems: NavItem[] = [
    { id: 'crafting_bench', label: 'Crafting Bench & Stash', icon: Hammer },
    { id: 'defenses', label: 'Defenses Masterclass', icon: ShieldCheck },
    { id: 'offenses', label: 'Offenses Masterclass', icon: Swords },
    { id: 'cheat_sheets', label: 'Mechanic Cheat Sheets', icon: Scroll },
    {
      id: 'regex_studio',
      label: 'Regex Studio',
      icon: Filter,
      badge: selectedGame === 'poe2' ? 'poe2.re' : 'poe.re'
    },
    {
      id: 'vendor_recipes',
      label: selectedGame === 'poe2' ? 'Salvage & Reforging' : 'Vendor Formulas',
      icon: Scroll
    }
  ];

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
  const isGuidesActive = [...progressionItems, ...mechanicsItems].some((i) => i.id === activeTab);
  const isMoreActive =
    directoryAndNewsItems.some((i) => i.id === activeTab) ||
    activeTab === 'sabrewulf' ||
    activeTab === 'about' ||
    activeTab === 'privacy';

  const league = LEAGUE_INFO[selectedGame];
  const gggClock = formatClock(clockNow, 'Pacific/Auckland');
  const localClock = formatClock(clockNow);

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
              src="/exile-ssf-logo.png"
              alt="Exile SSF"
              className="w-7 h-7 rounded-lg object-cover border border-amber-500/40 shadow-sm group-hover:border-amber-400 transition-colors"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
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
                onClick={() => setOpenMenu((m) => (m === 'tools' ? null : 'tools'))}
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
                <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-slate-700/90 bg-[#0d1323] shadow-2xl p-2 space-y-0.5 z-50">
                  {toolsItems.map((item) => {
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
              )}
            </div>

            {/* GUIDES & MECHANICS DROPDOWN */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'guides' ? null : 'guides'))}
                aria-expanded={openMenu === 'guides'}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  isGuidesActive || openMenu === 'guides'
                    ? 'bg-indigo-500/20 text-white border border-indigo-400/45'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                <span>Guides</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openMenu === 'guides' ? 'rotate-180' : ''}`}
                />
              </button>
              {openMenu === 'guides' && (
                <div className="absolute left-0 top-full mt-2 w-[360px] rounded-2xl border border-slate-700/90 bg-[#0d1323] shadow-2xl p-3 grid grid-cols-2 gap-3 z-50">
                  <div className="space-y-1">
                    <div className="px-2 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                      Progression
                    </div>
                    {progressionItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)}
                          onMouseEnter={() => onPrefetchTab?.(item.id)}
                          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                            activeTab === item.id
                              ? 'bg-indigo-600/25 text-white'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-1">
                    <div className="px-2 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                      Mechanics
                    </div>
                    {mechanicsItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)}
                          onMouseEnter={() => onPrefetchTab?.(item.id)}
                          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                            activeTab === item.id
                              ? 'bg-indigo-600/25 text-white'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* DIRECTORY & MORE DROPDOWN */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'more' ? null : 'more'))}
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
                <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-slate-700/90 bg-[#0d1323] shadow-2xl p-2.5 space-y-2 z-50">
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

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 px-2 text-[10px] font-mono text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-indigo-400" />
                      <span>GGG {gggClock.timeStr} · {localClock.timeStr}</span>
                    </span>
                  </div>

                  <div className="pt-1 border-t border-slate-800 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleTabDirect('about')}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-rose-300 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Heart className="w-3 h-3 fill-rose-500/40 text-rose-400" />
                      <span>About</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTabDirect('privacy')}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      <span>Privacy</span>
                    </button>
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

          {/* Current League Badge (2xl+) */}
          <a
            href={league.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition-colors ${league.pillCls}`}
            title={`Current League: ${league.shortName}`}
          >
            <span>{league.shortName}</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>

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

          {/* Quick Finder Search Trigger */}
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-300 hover:text-white cursor-pointer transition-colors"
            title="Quick Finder (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden lg:inline text-[11px]">Search</span>
            <kbd className="hidden lg:inline px-1 py-0.5 rounded bg-slate-950 border border-slate-700 text-[9px] font-mono text-slate-400">
              Ctrl K
            </kbd>
          </button>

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

      {/* MOBILE SLIDE-DOWN DRAWER (< md) */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0b101d] max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-4 py-4 space-y-4 shadow-2xl">
          {/* Active Character & League Context */}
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
            <span className="text-[10px] font-mono text-slate-400">
              GGG {gggClock.timeStr} · Local {localClock.timeStr}
            </span>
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
            { title: 'Tools', items: toolsItems },
            { title: 'Progression & Mechanics', items: [...progressionItems, ...mechanicsItems] },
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

          <div className="pt-2 border-t border-slate-800 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleTabDirect('about')}
              className="flex-1 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-rose-300 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-500/40 text-rose-400" />
              <span>About</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabDirect('privacy')}
              className="flex-1 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Privacy Policy</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export interface SiteFooterProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ activeTab, setActiveTab }) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const gggClock = formatClock(now, 'Pacific/Auckland');
  const localClock = formatClock(now);

  return (
    <footer className="w-full border-t border-slate-800/80 bg-[#0a0f1c]/80 mt-auto">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        {/* Dual Clocks (GGG NZDT + Local) */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300">
            <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="text-slate-500">GGG ({gggClock.tzAbbr}):</span>
            <strong className="text-amber-200">{gggClock.timeStr}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300">
            <span className="text-slate-500">Local ({localClock.tzAbbr}):</span>
            <strong className="text-slate-100">{localClock.timeStr}</strong>
          </span>
        </div>

        {/* Footer Pages (retained from bottom of sidebar) */}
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
          <button
            type="button"
            onClick={() => setActiveTab('feedback')}
            className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'feedback'
                ? 'bg-indigo-600/25 border-indigo-400/50 text-white'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
            }`}
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-indigo-400" />
            <span>Changelog &amp; Feedback</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tools_directory')}
            className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'tools_directory'
                ? 'bg-indigo-600/25 border-indigo-400/50 text-white'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
            }`}
          >
            <Link className="w-3.5 h-3.5 text-purple-400" />
            <span>Tools Directory</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
