import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Search,
  ExternalLink,
  Flame,
  Hammer,
  Crown,
  ArrowRight,
  Layers,
  ShieldCheck,
  History,
  Calendar
} from 'lucide-react';
import {
  getGroupedSeasonMechanics,
  getSeasonMechanicsForGame,
  type SeasonMechanicEntry,
  type SeasonStatus
} from '../../data/seasonMechanicsData';

interface SeasonMechanicsViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  onNavigateTab?: (tabId: string) => void;
}

const STATUS_BADGE: Record<SeasonStatus, string> = {
  Current: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
  Core: 'bg-indigo-500/20 border-indigo-400/45 text-indigo-200',
  Reworked: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
  Legacy: 'bg-slate-800/90 border-slate-600/60 text-slate-400',
  Upcoming: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'
};

function readSeasonIdFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const sp = new URLSearchParams(window.location.search);
    return sp.get('season') || '';
  } catch {
    return '';
  }
}

export const SeasonMechanicsView: React.FC<SeasonMechanicsViewProps> = ({
  selectedGame,
  onSelectGame,
  onNavigateTab
}) => {
  const allEntries = useMemo(() => getSeasonMechanicsForGame(selectedGame), [selectedGame]);
  const grouped = useMemo(() => getGroupedSeasonMechanics(selectedGame), [selectedGame]);

  const [selectedId, setSelectedId] = useState<string>(() => readSeasonIdFromUrl() || allEntries[0]?.id || '');
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | SeasonStatus>('All');

  useEffect(() => {
    const urlId = readSeasonIdFromUrl();
    if (urlId && allEntries.some((e) => e.id === urlId)) {
      setSelectedId(urlId);
    } else if (!allEntries.some((e) => e.id === selectedId)) {
      setSelectedId(allEntries[0]?.id || '');
    }
  }, [selectedGame, allEntries]);

  useEffect(() => {
    const onExternalPick = (e: Event) => {
      const id = (e as CustomEvent)?.detail;
      if (typeof id === 'string' && id.trim()) {
        setSelectedId(id.trim());
        setSearch('');
        setStatusFilter('All');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('exile-select-season-mechanic', onExternalPick);
    return () => window.removeEventListener('exile-select-season-mechanic', onExternalPick);
  }, []);

  const selectedEntry: SeasonMechanicEntry | null = useMemo(
    () => allEntries.find((e) => e.id === selectedId) || allEntries[0] || null,
    [allEntries, selectedId]
  );

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return grouped
      .map((g) => ({
        eraGroup: g.eraGroup,
        items: g.items.filter((item) => {
          if (statusFilter !== 'All' && item.status !== statusFilter) return false;
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            item.patch.toLowerCase().includes(q) ||
            item.dateRange.toLowerCase().includes(q) ||
            item.shortDesc.toLowerCase().includes(q) ||
            item.overview.toLowerCase().includes(q) ||
            item.keyRewards.some((r) => r.toLowerCase().includes(q))
          );
        })
      }))
      .filter((g) => g.items.length > 0);
  }, [grouped, search, statusFilter]);

  const wikiBase = selectedGame === 'poe2' ? 'https://www.poe2wiki.net/wiki/' : 'https://www.poewiki.net/wiki/';

  const handleSelectEntry = (entry: SeasonMechanicEntry) => {
    setSelectedId(entry.id);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('season', entry.id);
      window.history.replaceState({}, '', url.pathname + url.search);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article className="w-full space-y-6 pb-20 font-sans text-slate-200">
      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0e1320] via-[#111827] to-[#0b0f19] p-5 sm:p-6 shadow-xl">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              <History className="w-3.5 h-3.5" />
              <span>Expansion &amp; League Mechanics Compendium</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
              {selectedGame === 'poe2' ? 'PoE 2 Season Mechanics' : 'PoE 1 Season Mechanics'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              See every expansion and league mechanic at a glance—what went Core, what is Legacy, key rewards, and how to use each system in Solo Self Found.
            </p>
          </div>

          {onSelectGame && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-800 text-xs font-bold self-start lg:self-center">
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
                <span>PoE 1 (2.4–3.30)</span>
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
                <span>PoE 2 (0.1–1.0)</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Selected Season Deep-Dive Spotlight */}
      {selectedEntry && (
        <section className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-[#101728] via-[#0d1323] to-[#0a0f1c] p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-300 font-bold">
                  {selectedEntry.patch}
                </span>
                <span className={`px-2 py-0.5 rounded-md border font-bold ${STATUS_BADGE[selectedEntry.status]}`}>
                  {selectedEntry.status}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300">
                  <Calendar className="w-3 h-3 text-sky-400" />
                  <span>{selectedEntry.dateRange}</span>
                </span>
                <span className="text-slate-400">{selectedEntry.eraGroup}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white">
                {selectedEntry.name}
              </h2>
              <p className="text-xs sm:text-sm text-amber-200/90 font-medium">{selectedEntry.shortDesc}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedEntry.relatedTab && onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab(selectedEntry.relatedTab!.tabId)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <span>{selectedEntry.relatedTab.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <a
                href={`${wikiBase}${selectedEntry.wikiSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-indigo-300 inline-flex items-center gap-1.5"
              >
                <span>Official Wiki</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
            <div className="lg:col-span-7 space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-400" />
                  <span>How It Works</span>
                </div>
                <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">{selectedEntry.overview}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>SSF Priority Tip</span>
                </div>
                <p className="text-emerald-100/90 leading-relaxed">{selectedEntry.ssfTips}</p>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Signature Rewards &amp; Systems</span>
                </div>
                <ul className="space-y-1.5">
                  {selectedEntry.keyRewards.map((rw) => (
                    <li key={rw} className="flex items-start gap-2 text-slate-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      <span>{rw}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedEntry.endgameBoss && (
                <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 flex items-center gap-2.5">
                  <Crown className="w-4 h-4 text-purple-300 shrink-0" />
                  <div>
                    <div className="text-[10px] font-mono uppercase text-purple-300 font-bold">Endgame Boss</div>
                    <div className="text-xs font-bold text-white">{selectedEntry.endgameBoss}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Search & Status Filter Strip */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Filter ${selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'} seasons, patches (e.g. 3.25, 0.5), or rewards...`}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          {(['All', 'Current', 'Core', 'Reworked', 'Legacy', 'Upcoming'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Multi-Column Era Directory (At-a-Glance Matrix inspired by TLI Compendium) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {filteredGroups.map((group) => (
          <div
            key={group.eraGroup}
            className="rounded-2xl border border-slate-800 bg-[#0c111d] p-4 space-y-3"
          >
            <div className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-400 border-b border-slate-800 pb-2">
              {group.eraGroup}
            </div>
            <div className="space-y-2">
              {group.items.map((item) => {
                const isSel = selectedEntry?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectEntry(item)}
                    className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                      isSel
                        ? 'bg-indigo-600/20 border-indigo-400/70 shadow-md'
                        : 'bg-slate-950/75 border-slate-800/90 hover:border-amber-500/45 hover:bg-slate-900/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">
                        <span className="font-mono text-amber-300 mr-1.5">{item.patch}</span>
                        {item.name}
                      </span>
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border shrink-0 ${STATUS_BADGE[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-mono text-sky-300/80">
                      <Calendar className="w-2.5 h-2.5 shrink-0" />
                      <span>{item.dateRange}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                      {item.shortDesc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
};
