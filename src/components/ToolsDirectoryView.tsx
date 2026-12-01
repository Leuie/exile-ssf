import React, { useState, useEffect, useMemo } from 'react';
import {
  ExternalLink,
  BookOpen,
  Database,
  Hammer,
  Filter,
  TrendingUp,
  Sparkles,
  Link,
  Flame,
  Compass,
  Search,
  Star,
  Cloud,
  ArrowRight,
  ShieldCheck,
  Swords,
  Crown,
  Package,
  Droplets,
  Scale,
  NotebookPen,
  Pencil,
  Trash2,
  Save,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { DIRECTORY_LINKS } from '../data/directoryData';
import type { UserAccount } from '../types';
import { fetchUserToolState, saveUserToolState } from '../services/cloudSync';
import {
  getCachedSiteOverrides,
  isAdminInlineEditEnabled,
  saveSiteOverride,
  subscribeAdminInlineEdit,
  subscribeSiteOverrides
} from '../services/siteOverrides';

interface ToolsDirectoryViewProps {
  selectedGame?: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  onNavigate?: (tabId: string) => void;
  userAccount?: UserAccount | null;
}

const LOCAL_PINS_KEY = 'exile_ssf_pinned_tools_v1';

export const ToolsDirectoryView: React.FC<ToolsDirectoryViewProps> = ({
  selectedGame = 'poe1',
  onSelectGame,
  onNavigate,
  userAccount
}) => {
  const [selectedDirectoryCat, setSelectedDirectoryCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [gameFilter, setGameFilter] = useState<'all' | 'poe1' | 'poe2'>(selectedGame);
  const [showBuiltInTools, setShowBuiltInTools] = useState<boolean>(false);

  // Sync directory toggle with global PoE 1 / PoE 2 sidebar switcher
  useEffect(() => {
    setGameFilter((prev) => (prev === 'all' ? 'all' : selectedGame));
  }, [selectedGame]);

  const handleSelectFilter = (g: 'all' | 'poe1' | 'poe2') => {
    setGameFilter(g);
    if ((g === 'poe1' || g === 'poe2') && g !== selectedGame) {
      onSelectGame?.(g);
    }
  };
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_PINS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cloudSynced, setCloudSynced] = useState<boolean>(false);
  const isAdmin = Boolean(userAccount?.isAdmin);
  const [adminEditMode, setAdminEditMode] = useState<boolean>(isAdminInlineEditEnabled);
  const [siteOverrides, setSiteOverrides] = useState<Record<string, any>>(getCachedSiteOverrides);
  const [editingLinkId, setEditingLinkId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{ title: string; description: string; url: string }>({
    title: '',
    description: '',
    url: ''
  });

  useEffect(() => {
    const unsub1 = subscribeAdminInlineEdit(setAdminEditMode);
    const unsub2 = subscribeSiteOverrides(setSiteOverrides);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const toolOverrides = (siteOverrides.tools_directory_overrides || {}) as Record<
    string,
    { title?: string; description?: string; url?: string; deleted?: boolean }
  >;

  const handleSaveToolOverride = async (id: string) => {
    const next = {
      ...toolOverrides,
      [id]: {
        title: editDraft.title.trim(),
        description: editDraft.description.trim(),
        url: editDraft.url.trim(),
        deleted: false
      }
    };
    const ok = await saveSiteOverride('tools_directory_overrides', next);
    if (ok) setEditingLinkId(null);
  };

  const handleDeleteToolOverride = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = { ...toolOverrides, [id]: { ...(toolOverrides[id] || {}), deleted: true } };
    await saveSiteOverride('tools_directory_overrides', next);
  };

  useEffect(() => {
    if (!userAccount?.displayName) return;
    let cancelled = false;
    fetchUserToolState<string[]>(userAccount.displayName, 'pinned_tools').then((data) => {
      if (!cancelled && Array.isArray(data)) {
        setPinnedIds(data);
        setCloudSynced(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userAccount?.displayName]);

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = pinnedIds.includes(id) ? pinnedIds.filter((x) => x !== id) : [...pinnedIds, id];
    setPinnedIds(next);
    try {
      localStorage.setItem(LOCAL_PINS_KEY, JSON.stringify(next));
    } catch {}
    if (userAccount?.displayName) {
      saveUserToolState(userAccount.displayName, 'pinned_tools', next).then((ok) => {
        if (ok) setCloudSynced(true);
      });
    }
  };

  const directoryCategories = [
    'all',
    'Databases & Wikis',
    'Crafting & Emulators',
    'Filter & Regex',
    'Builds & Ladders',
    'League Mechanics'
  ];

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DIRECTORY_LINKS.map((l) => {
      const ov = toolOverrides[l.id];
      return ov ? { ...l, title: ov.title || l.title, description: ov.description || l.description, url: ov.url || l.url } : l;
    })
      .filter((l) => {
        if (toolOverrides[l.id]?.deleted) return false;
        if (selectedDirectoryCat !== 'all' && l.category !== selectedDirectoryCat) return false;
        const hay = `${l.id} ${l.title} ${l.description} ${l.url}`.toLowerCase();
        const isDualGame =
          hay.includes('filterblade') ||
          hay.includes('mobalytics') ||
          hay.includes('maxroll') ||
          hay.includes('hideoutshowcase');
        const isPoe2Only =
          !isDualGame &&
          (hay.includes('poe2') ||
            hay.includes('poe 2') ||
            hay.includes('game=poe2'));
        const isPoe1Only =
          !isDualGame &&
          (hay.includes('game=poe1') ||
            hay.includes('poe 1') ||
            !isPoe2Only);

        if (gameFilter === 'poe1' && isPoe2Only) {
          return false;
        }
        if (gameFilter === 'poe2' && isPoe1Only) {
          return false;
        }
        if (!q) return true;
        return (
          l.title.toLowerCase().includes(q) ||
          l.description.toLowerCase().includes(q) ||
          l.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aPinned = pinnedIds.includes(a.id) ? 1 : 0;
        const bPinned = pinnedIds.includes(b.id) ? 1 : 0;
        if (aPinned !== bPinned) return bPinned - aPinned;
        return a.title.localeCompare(b.title);
      });
  }, [selectedDirectoryCat, searchQuery, gameFilter, pinnedIds]);

  const renderIcon = (name: string) => {
    switch (name) {
      case 'BookOpen': return <BookOpen className="w-5 h-5 text-amber-400" />;
      case 'Database': return <Database className="w-5 h-5 text-sky-400" />;
      case 'Hammer': return <Hammer className="w-5 h-5 text-emerald-400" />;
      case 'Filter': return <Filter className="w-5 h-5 text-purple-400" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-rose-400" />;
      case 'Flame': return <Flame className="w-5 h-5 text-amber-500" />;
      case 'Compass': return <Compass className="w-5 h-5 text-cyan-400" />;
      default: return <Sparkles className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="w-full space-y-6 pb-20 font-sans text-slate-200">
      {/* Header */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0e1320] via-indigo-950/30 to-[#0e1320] shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-purple-400">
            <Link className="w-4 h-4" />
            <span>The Curated Ecosystem</span>
            {cloudSynced && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-mono text-emerald-300 normal-case">
                <Cloud className="w-3 h-3" />
                <span>Pins Synced</span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-slate-100">
            Tools Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
            A curated library of Path of Exile's essential community tools. Star your favorite tools to pin them to the top of your Exile SSF account.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold shrink-0 self-start md:self-center">
          {(['all', 'poe1', 'poe2'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => handleSelectFilter(g)}
              className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                gameFilter === g
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {g === 'all' ? 'All Tools' : g === 'poe1' ? 'PoE 1' : 'PoE 2'}
            </button>
          ))}
        </div>
      </div>

      {/* Built-in Exile SSF Tools & Progression Suite (PoE 1 & PoE 2 Parity) */}
      {onNavigate && (() => {
        const isPoe2 = gameFilter === 'poe2' || (gameFilter === 'all' && selectedGame === 'poe2');
        const builtInTools = isPoe2
          ? [
              { id: 'anoint_calculator', title: 'Distilled Emotion Instill Calculator', desc: 'Search any PoE 2 passive notable or click 3 Distilled Emotions to see the exact recipe and track what you own.', badge: 'NEW', icon: Droplets },
              { id: 'item_compare', title: 'Compare Item & Quick Upgrade', desc: 'Paste two PoE 2 items (Ctrl+C) side-by-side to compare Spirit, Life, ES, Resistances, Crit Bonus, and Weapon DPS.', badge: 'NEW', icon: Scale },
              { id: 'notes_whiteboard', title: 'Notes & Mini Whiteboard', desc: 'Cloud-synced PoE 2 scratchpad notes plus a touch/mouse drawing whiteboard for boss mechanics and build plans.', badge: 'NEW', icon: NotebookPen },
              { id: 'ascendancy_picker', title: 'PoE 2 Class & Ascendancy Explorer', desc: 'Compare every PoE 2 Ascendancy with official artwork, SSF starter ratings, signature skills, and key nodes.', badge: 'NEW', icon: Crown },
              { id: 'mechanics_helper', title: 'Runes, Soul Cores & Sekhemas Helper', desc: 'Official artwork reference for PoE 2 Runes & Soul Cores (Weapon vs Armour), Honour Res cap math, Boons, Afflictions & Well of Souls.', badge: 'NEW', icon: Sparkles },
              { id: 'atlas', title: 'Endgame Atlas & Waystones', desc: 'Track Waystone tiers (T1–T15+), 40/40 Atlas points, Citadel bosses, and Pinnacle progression.', badge: 'Cloud Synced', icon: Compass },
              { id: 'campaign', title: 'Campaign Walkthrough (Acts 1–3)', desc: 'Checklist for every permanent Spirit boss, +10% Resistance boss, Weapon Set skill book, and Bench unlock.', badge: 'Acts + Cruel', icon: BookOpen },
              { id: 'labyrinth', title: 'Trials of Ascendancy', desc: 'Track all 8 Ascendancy points across Trial of the Sekhemas (Honour Res) and Trial of Chaos (Ultimatum).', badge: '0/8 Points', icon: Crown },
              { id: 'defenses', title: 'Defenses Masterclass', desc: 'PoE 2 10x Armour curve calculator, Evasion/Acrobatics, Grim Feast ES, Charm belts, and Waystone checklist.', badge: 'Calculator', icon: ShieldCheck },
              { id: 'offenses', title: 'Offenses Masterclass', desc: 'PoE 2 Penetration 0% floor, Ignite/Poison/Bleed rules, Shock 20% baseline, and Freeze/Electrocute buildup.', badge: 'Mechanics', icon: Swords },
              { id: 'regex_studio', title: 'PoE 2 Regex Studio', desc: 'Build safe Waystone, Salvage Bench, and vendor search regex strings tailored for PoE 2.', badge: 'poe2.re', icon: Filter },
              { id: 'vendor_recipes', title: 'Salvage & Reforging Formulas', desc: 'Salvage Bench quality/socket breakdown, 3-to-1 Reforging Bench upgrades, and early SSF crafts.', badge: 'Salvage', icon: Hammer },
              { id: 'builds', title: 'Builds Hub & Private Leagues', desc: 'Browse PoE 2 0.5 starter builds, PoB analyzer, and Private League squad coordination.', badge: '0.5 Meta', icon: Flame },
              { id: 'asset_tracker', title: 'Asset & Map Trackers', desc: 'PoE 2 Asset Tracker & Map Tracker workspace (isolated cleanly from PoE 1 data).', badge: 'Tracking', icon: Package }
            ]
          : [
              { id: 'anoint_calculator', title: 'Blight Oil Anoint Calculator', desc: 'Official GGG oil recipes for every PoE 1 notable—forward search, 3-oil reverse builder, and synced Oil stash check.', badge: 'NEW', icon: Droplets },
              { id: 'item_compare', title: 'Compare Item & Quick Upgrade', desc: 'Paste any Ctrl+C item to auto-compare against your synced Armory slot for instant Life, Res, Acc, Crit & DPS deltas.', badge: 'NEW', icon: Scale },
              { id: 'notes_whiteboard', title: 'Notes & Mini Whiteboard', desc: 'Cloud-synced PoE 1 crafting checklists, boss reminders, and a touch/mouse drawing whiteboard.', badge: 'NEW', icon: NotebookPen },
              { id: 'ascendancy_picker', title: 'PoE 1 Class & Ascendancy Explorer', desc: 'Compare all 19 PoE 1 Ascendancies with official GGG splash artwork, SSF tiers, key nodes, and starter tips.', badge: 'NEW', icon: Crown },
              { id: 'mechanics_helper', title: 'Tattoos & Forbidden Sanctum Helper', desc: 'Official GGG Tattoo artwork reference (STR/DEX/INT nodes) plus Sanctum Boons, Run-Ender Afflictions & Divine Font tips.', badge: 'NEW', icon: Sparkles },
              { id: 'armory', title: 'Character Armory & Passive Tree', desc: 'Live GGG paperdoll, official passive tree canvas, Flask/Pantheon/Crit math, Gem Audit, and 3.30 Wickerman Viscera.', badge: 'Live Sync', icon: Swords },
              { id: 'asset_tracker', title: 'Asset Tracker & Wealth Analytics', desc: 'Sync stash tabs, track farming profit per hour, auto-match Squad Wishlists, and export spreadsheets.', badge: 'Cloud Synced', icon: Package },
              { id: 'map_tracker', title: 'Map Tracker & Daily Calendar', desc: 'Watch Client.txt live for map pace, Daily Mapping Calendar, Mechanic Spawns, Death Log, and Atlas Planner.', badge: 'Live Watch', icon: Compass },
              { id: 'builds', title: 'Builds Hub & PoB Doctor', desc: 'SSF build guides (Facebreaker Luminary, Incinerate of Venting, RF, SRS) + Path of Building import & analyzer.', badge: '3.30 Meta', icon: Flame },
              { id: 'atlas', title: 'Atlas & Mapping Guide', desc: '150-point Atlas progression, Voidstones, and SSF farming strategies for 3.30 Covens of Umbra.', badge: '150 Pts', icon: Compass },
              { id: 'campaign', title: 'Acts 1 to 10 Walkthrough', desc: 'Interactive campaign checklist that auto-checks zones from Client.txt plus /passives verification.', badge: 'Auto-Check', icon: BookOpen },
              { id: 'defenses', title: 'Defenses & Offenses Masterclasses', desc: 'Interactive PoE 1 EHP, Max Hit, Armour, Suppression, Resistance, and Penetration calculators.', badge: 'Calculators', icon: ShieldCheck },
              { id: 'regex_studio', title: 'PoE 1 Regex Studio', desc: 'Generate safe map rolling, vendor, Gwennen, and stash search regex strings with saved presets.', badge: 'poe.re', icon: Filter },
              { id: 'labyrinth', title: "Lord's Labyrinth & Vendor Formulas", desc: 'Ascendancy trials, Divine Font transfigured gem farming, and verified 3.30 vendor recipes.', badge: 'Guides', icon: Crown }
            ];

        return (
          <section className="rounded-2xl border border-slate-800 bg-[#0d1220]/70 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowBuiltInTools((v) => !v)}
              aria-expanded={showBuiltInTools}
              className="w-full px-4 py-3 flex items-center justify-between gap-2 hover:bg-slate-900/80 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Built-In Exile SSF Tools ({isPoe2 ? 'Path of Exile 2' : 'Path of Exile 1'})</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-200 normal-case">
                  {builtInTools.length} tools
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                <span className="hidden sm:inline">{showBuiltInTools ? 'Hide' : 'Show'} built-in tools</span>
                {showBuiltInTools ? (
                  <ChevronUp className="w-4 h-4 text-cyan-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-cyan-400" />
                )}
              </div>
            </button>
            {showBuiltInTools && (
              <div className="p-4 pt-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-slate-800/80">
              {builtInTools.map((tool) => {
                const IconComp = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onNavigate(tool.id)}
                    className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] hover:bg-slate-900 hover:border-cyan-500/45 transition-all text-left flex flex-col justify-between gap-3 cursor-pointer group"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-cyan-400 group-hover:text-cyan-300">
                          <IconComp className="w-4 h-4" />
                        </div>
                        <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                          {tool.badge}
                        </span>
                      </div>
                      <h2 className="text-sm font-bold text-slate-100 group-hover:text-white">
                        {tool.title}
                      </h2>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {tool.desc}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300 pt-2 border-t border-slate-800/80">
                      <span>Open Tool</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}
              </div>
            )}
          </section>
        );
      })()}

      {/* External Community Ecosystem Divider */}
      <div className="flex items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
          <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
          <span>External Community Websites &amp; Databases</span>
        </div>
      </div>

      {/* Search & Category Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-900/70 p-4 rounded-2xl border border-slate-800 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${selectedGame === 'poe2' ? 'PoE 2' : 'PoE'} tools, craft emulators, regex, or wikis...`}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {directoryCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedDirectoryCat(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                selectedDirectoryCat === cat
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-sm'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tools Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLinks.map((link) => {
          const isPinned = pinnedIds.includes(link.id);
          const isEditingThis = isAdmin && adminEditMode && editingLinkId === link.id;
          if (isEditingThis) {
            return (
              <div
                key={link.id}
                className="p-4 rounded-2xl border border-amber-500/50 bg-[#0d1220] space-y-2.5 shadow-lg"
              >
                <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-300">
                  <span>Inline Edit Tool</span>
                  <button
                    type="button"
                    onClick={() => setEditingLinkId(null)}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={editDraft.title}
                  onChange={(e) => setEditDraft((d) => ({ ...d, title: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  placeholder="Title"
                />
                <input
                  type="text"
                  value={editDraft.url}
                  onChange={(e) => setEditDraft((d) => ({ ...d, url: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-sky-300"
                  placeholder="URL"
                />
                <textarea
                  rows={3}
                  value={editDraft.description}
                  onChange={(e) => setEditDraft((d) => ({ ...d, description: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  placeholder="Description"
                />
                <button
                  type="button"
                  onClick={() => void handleSaveToolOverride(link.id)}
                  className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Live</span>
                </button>
              </div>
            );
          }
          return (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-5 rounded-2xl border transition-all group flex flex-col justify-between space-y-4 shadow-sm ${
                isPinned
                  ? 'border-amber-500/50 bg-amber-500/5 hover:bg-slate-900'
                  : 'border-slate-800 bg-slate-900/80 hover:bg-slate-800/80 hover:border-amber-500/40'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    {renderIcon(link.iconName)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isAdmin && adminEditMode && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setEditingLinkId(link.id);
                            setEditDraft({ title: link.title, description: link.description, url: link.url });
                          }}
                          className="p-1.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 hover:bg-amber-500/30 cursor-pointer"
                          title="Admin: Edit tool inline"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => void handleDeleteToolOverride(link.id, e)}
                          className="p-1.5 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                          title="Admin: Delete tool"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {link.isEssential && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        Essential
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => togglePin(link.id, e)}
                      title={isPinned ? 'Unpin favorite tool' : 'Pin to top of your directory'}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        isPinned
                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-amber-300'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-100 group-hover:text-amber-400 transition-colors text-base">
                  {link.title}
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {link.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 group-hover:text-amber-300">
                <span className="text-[11px] uppercase tracking-wider font-mono">{link.category}</span>
                <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};
