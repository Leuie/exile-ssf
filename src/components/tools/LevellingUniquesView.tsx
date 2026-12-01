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
import { addFarmingGoal } from '../../utils/exileSynergyBus';
import {
  ALL_UNIQUE_SLOTS,
  POE1_LEVELLING_UNIQUES,
  POE2_LEVELLING_UNIQUES,
  type UniqueArchetype,
  type UniqueSlot
} from '../../data/levellingUniquesData';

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
    setSlotFilter('All');
  }, [selectedGame]);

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

  const availableSlots = useMemo(() => {
    const present = new Set(list.map((u) => u.slot));
    return ['All', ...ALL_UNIQUE_SLOTS.filter((s) => present.has(s))] as Array<'All' | UniqueSlot>;
  }, [list]);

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
    const names = filtered.slice(0, 14).map((u) => u.name.split(' ')[0].toLowerCase());
    const regex = `"${Array.from(new Set(names)).join('|')}"`;
    try {
      await navigator.clipboard.writeText(regex);
      setCopiedRegex(true);
      setTimeout(() => setCopiedRegex(false), 2000);
    } catch {
      window.prompt('Copy stash search regex:', regex);
    }
  };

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
              <span>SSF Twink &amp; Alt Gear Tracker</span>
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
              Track the best low-level uniques across every slot and build archetype so you know which drops to stash in SSF for blazing-fast second characters in {selectedGame === 'poe2' ? 'Path of Exile 2' : 'Path of Exile 1'}.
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
                  <span>PoE 1 ({POE1_LEVELLING_UNIQUES.length})</span>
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
                  <span>PoE 2 ({POE2_LEVELLING_UNIQUES.length})</span>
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
              placeholder="Search Goldrim, Tabula, Oni-Goroshi, One With Nothing, Movement Speed, Bow..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                { id: 'all', label: `All (${list.length})` },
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
          {availableSlots.map((s) => (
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
                      <div className="text-[11px] font-mono text-slate-400 truncate">{item.baseType}</div>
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

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div className="flex flex-wrap gap-1">
                  {item.archetypes.map((arch) => (
                    <span
                      key={arch}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-300"
                    >
                      {arch}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addFarmingGoal({
                      game: selectedGame,
                      kind: 'unique',
                      title: item.name,
                      subtitle: `Lv ${item.reqLevel} ${item.slot} (${item.baseType})`,
                      source: 'Levelling Uniques'
                    })
                  }
                  className="px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/40 text-[10px] font-bold text-emerald-200 cursor-pointer shrink-0"
                  title="Pin to Active SSF Farming Goals"
                >
                  + Pin Goal
                </button>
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
