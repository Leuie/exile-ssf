import React, { useMemo, useState } from 'react';
import {
  Crown,
  Search,
  Sparkles,
  ExternalLink,
  Shield,
  Swords
} from 'lucide-react';
import type { UserAccount } from '../../types';
import {
  POE1_ASCENDANCIES,
  POE2_ASCENDANCIES
} from '../../data/ascendancyData';
import { buildPoeWikiUrl } from '../assets/assetEngine';

interface AscendancyPickerViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  onNavigate?: (tabId: string) => void;
  userAccount?: UserAccount | null;
}

export const AscendancyPickerView: React.FC<AscendancyPickerViewProps> = ({
  selectedGame,
  onSelectGame,
  onNavigate
}) => {
  const [query, setQuery] = useState('');
  const [attrFilter, setAttrFilter] = useState<string>('All');
  const [tierFilter, setTierFilter] = useState<'All' | 'S' | 'A' | 'B'>('All');

  const list = selectedGame === 'poe2' ? POE2_ASCENDANCIES : POE1_ASCENDANCIES;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((asc) => {
      if (attrFilter !== 'All' && asc.attribute !== attrFilter) return false;
      if (tierFilter !== 'All' && asc.ssfTier !== tierFilter) return false;
      if (!q) return true;
      return (
        asc.name.toLowerCase().includes(q) ||
        asc.baseClass.toLowerCase().includes(q) ||
        asc.headline.toLowerCase().includes(q) ||
        asc.archetypes.some((a) => a.toLowerCase().includes(q)) ||
        asc.signatureSkills.some((s) => s.toLowerCase().includes(q)) ||
        asc.keyStrengths.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [list, query, attrFilter, tierFilter]);

  const attrs = ['All', 'STR', 'DEX', 'INT', 'STR/DEX', 'DEX/INT', 'STR/INT', ...(selectedGame === 'poe1' ? ['STR/DEX/INT'] : [])];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-[#0e1526] via-[#131b31] to-[#1d1428] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-300">
              <Crown className="w-3.5 h-3.5" />
              <span>{selectedGame === 'poe2' ? 'Path of Exile 2 Ascendancies' : 'Path of Exile 1 Ascendancies'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Class &amp; Ascendancy Explorer
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Compare every {selectedGame === 'poe2' ? 'Path of Exile 2' : 'Path of Exile 1'} Ascendancy class with official artwork, SSF starter ratings, signature skills, and key defensive/offensive nodes.
            </p>
          </div>

          {onSelectGame && (
            <div className="inline-flex rounded-xl border border-slate-700/80 bg-slate-950/80 p-1 text-xs font-bold shrink-0 self-start">
              <button
                type="button"
                onClick={() => {
                  setAttrFilter('All');
                  onSelectGame('poe1');
                }}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  selectedGame === 'poe1' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                PoE 1 ({POE1_ASCENDANCIES.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setAttrFilter('All');
                  onSelectGame('poe2');
                }}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  selectedGame === 'poe2' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                PoE 2 ({POE2_ASCENDANCIES.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/70 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ascendancy, base class, skill (e.g. Spark, Boneshatter, Minion, Block)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono">
            {(['All', 'S', 'A', 'B'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTierFilter(t)}
                className={`px-2.5 py-1.5 rounded-xl border font-bold cursor-pointer ${
                  tierFilter === t
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {t === 'All' ? 'All Tiers' : `SSF ${t}-Tier`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {attrs.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAttrFilter(a)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono cursor-pointer ${
                attrFilter === a
                  ? 'bg-indigo-600 border-indigo-400 text-white font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Ascendancy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((asc) => (
          <div
            key={asc.id}
            className="rounded-2xl border border-slate-800 bg-[#0d1220] overflow-hidden flex flex-col justify-between shadow-lg hover:border-amber-500/40 transition-colors"
          >
            <div>
              {/* Official Ascendancy Artwork Banner */}
              <div className="relative h-32 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60 overflow-hidden border-b border-slate-800/80 flex items-center justify-center">
                <img
                  src={asc.artworkUrl}
                  alt={`${asc.name} (${asc.baseClass})`}
                  loading="lazy"
                  className={
                    selectedGame === 'poe1'
                      ? 'w-full h-full object-cover object-top opacity-90'
                      : 'h-24 w-24 object-contain drop-shadow-[0_0_18px_rgba(56,189,248,0.35)]'
                  }
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1220] via-transparent to-transparent" />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-950/85 border border-slate-700 text-slate-200">
                    {asc.baseClass} · {asc.attribute}
                  </span>
                </div>
                <div className="absolute top-2.5 right-2.5">
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                      asc.ssfTier === 'S'
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : asc.ssfTier === 'A'
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-slate-800/90 border-slate-600 text-slate-300'
                    }`}
                  >
                    SSF {asc.ssfTier}-Tier
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={buildPoeWikiUrl(asc.name, selectedGame)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-black text-amber-200 hover:text-amber-100 inline-flex items-center gap-1"
                    >
                      <span>{asc.name}</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                    </a>
                    <div className="flex flex-wrap gap-1 justify-end">
                      {asc.archetypes.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 font-medium">{asc.headline}</p>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Shield className="w-3 h-3 text-cyan-400" />
                    <span>Key Ascendancy Nodes</span>
                  </div>
                  {asc.keyStrengths.map((st, idx) => (
                    <div key={idx} className="text-[11px] text-slate-300 leading-snug">
                      • {st}
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Swords className="w-3 h-3 text-amber-400" />
                    <span>Top SSF Skills</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {asc.signatureSkills.map((sk) => (
                      <span
                        key={sk}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-sky-200"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-800/80 bg-slate-950/40 space-y-2">
              <div className="text-[11px] text-emerald-200/90 leading-snug flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{asc.ssfTip}</span>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('builds')}
                  className="w-full py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 cursor-pointer transition-colors"
                >
                  Browse {asc.name} Guides in Builds Hub →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
