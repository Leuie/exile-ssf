import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Search, Loader2, Plus } from 'lucide-react';

interface Poe1GemEntry {
  name: string;
  color: 'STR' | 'DEX' | 'INT' | 'Generic';
  isSupport: boolean;
  isVaal: boolean;
  isAwakened: boolean;
  isTransfigured: boolean;
  minLevel: number;
}

const COLOR_BADGE: Record<string, string> = {
  STR: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
  DEX: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
  INT: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
  Generic: 'bg-slate-800 border-slate-700 text-slate-300'
};

let cachedPoe1Gems: Poe1GemEntry[] | null = null;

export const Poe1GemBrowser: React.FC<{
  onAppendGem?: (gemName: string) => void;
  gemGroups?: Array<{ id: string; label: string; kind: 'active' | 'reservation' }>;
  activeStageLabel?: string;
  onAddGemToStageGroup?: (gemName: string, targetGroupId: string, isReservation: boolean) => void;
}> = ({ onAppendGem, gemGroups = [], activeStageLabel, onAddGemToStageGroup }) => {
  const [gems, setGems] = useState<Poe1GemEntry[]>(cachedPoe1Gems || []);
  const [loading, setLoading] = useState<boolean>(!cachedPoe1Gems);
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'active' | 'support' | 'vaal' | 'awakened' | 'transfigured'>('all');
  const [colorFilter, setColorFilter] = useState<'ALL' | 'STR' | 'DEX' | 'INT'>('ALL');
  const [targetGroupId, setTargetGroupId] = useState<string>('__new_active__');

  useEffect(() => {
    if (cachedPoe1Gems) return;
    let cancelled = false;
    fetch('/data/poe1-gems.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && Array.isArray(d?.gems)) {
          cachedPoe1Gems = d.gems;
          setGems(d.gems);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return gems
      .filter((g) => {
        if (typeFilter === 'active' && g.isSupport) return false;
        if (typeFilter === 'support' && !g.isSupport) return false;
        if (typeFilter === 'vaal' && !g.isVaal) return false;
        if (typeFilter === 'awakened' && !g.isAwakened) return false;
        if (typeFilter === 'transfigured' && !g.isTransfigured) return false;
        if (colorFilter !== 'ALL' && g.color !== colorFilter) return false;
        if (q && !g.name.toLowerCase().includes(q)) return false;
        return true;
      })
      .slice(0, 72);
  }, [gems, search, typeFilter, colorFilter]);

  if (loading) {
    return (
      <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/85 flex items-center justify-center gap-2 text-xs font-mono text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
        <span>Loading Official PoE 1 Gems...</span>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-2xl border border-indigo-500/30 bg-slate-900/85 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h3 className="font-cinzel font-bold text-base text-white">
            PoE 1 Official Skill, Support &amp; Transfigured Gem Browser
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onAddGemToStageGroup && (
            <div className="flex items-center gap-1.5 text-[11px]">
              <span className="text-slate-400 font-mono">Add to {activeStageLabel || 'Stage'}:</span>
              <select
                value={targetGroupId}
                onChange={(e) => setTargetGroupId(e.target.value)}
                className="px-2 py-1 rounded-lg bg-slate-950 border border-indigo-500/40 text-indigo-200 text-[11px] font-semibold"
              >
                {gemGroups.map((grp) => (
                  <option key={grp.id} value={grp.id}>
                    {grp.label} ({grp.kind === 'reservation' ? 'Aura' : 'Active'})
                  </option>
                ))}
                <option value="__new_active__">+ New Active Group</option>
                <option value="__new_reservation__">+ New Aura Group</option>
              </select>
            </div>
          )}
          <span className="text-[11px] font-mono text-slate-400">
            {gems.length} Official Client Gems (3.30)
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search all ${gems.length} PoE 1 Gems (Awakened, Vaal, Transfigured...)`}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
          {(['all', 'active', 'support', 'transfigured', 'vaal', 'awakened'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setTypeFilter(f)}
              className={`px-2.5 py-1 rounded-lg border cursor-pointer capitalize ${
                typeFilter === f
                  ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
          {(['ALL', 'STR', 'DEX', 'INT'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColorFilter(c)}
              className={`px-2 py-1 rounded-lg border cursor-pointer ${
                colorFilter === c
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
        {filtered.map((g) => (
          <div
            key={g.name}
            className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800/90 flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-100 truncate">{g.name}</div>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10px] font-mono">
                <span className={`px-1.5 py-0.2 rounded border ${COLOR_BADGE[g.color]}`}>{g.color}</span>
                <span className="text-slate-400">
                  {g.isAwakened ? 'Awakened' : g.isVaal ? 'Vaal' : g.isTransfigured ? 'Transfigured' : g.isSupport ? 'Support' : 'Active'}
                </span>
                <span className="text-slate-500">Lv {g.minLevel}</span>
              </div>
            </div>
            {(onAddGemToStageGroup || onAppendGem) && (
              <button
                type="button"
                onClick={() => {
                  if (onAddGemToStageGroup) {
                    const effectiveTarget =
                      targetGroupId !== '__new_active__' &&
                      targetGroupId !== '__new_reservation__' &&
                      gemGroups.some((grp) => grp.id === targetGroupId)
                        ? targetGroupId
                        : targetGroupId === '__new_reservation__'
                        ? '__new_reservation__'
                        : '__new_active__';
                    onAddGemToStageGroup(g.name, effectiveTarget, effectiveTarget === '__new_reservation__');
                  } else if (onAppendGem) {
                    onAppendGem(g.name);
                  }
                }}
                className="px-2 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-200 text-[10px] font-bold inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                title={onAddGemToStageGroup ? `Add ${g.name} to selected Skill Group` : 'Add to Link Setup'}
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
