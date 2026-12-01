import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Plus, Trash2, Search, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { loadPoe2GameData, type Poe2GameDataPayload, type Poe2GemEntry } from '../../utils/poe2GameData';

interface SpiritSlot {
  id: string;
  skillName: string;
  baseSpirit: number;
  supportNames: string[];
}

const COLOR_BADGE: Record<string, string> = {
  STR: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
  DEX: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
  INT: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
  Generic: 'bg-slate-800 border-slate-700 text-slate-300'
};

export const Poe2SpiritGemPlanner: React.FC<{
  gemGroups?: Array<{ id: string; label: string; kind: 'active' | 'reservation' }>;
  activeStageLabel?: string;
  onAddGemToStageGroup?: (
    gemName: string,
    targetGroupId: string,
    isReservation: boolean,
    spiritCost?: number
  ) => void;
}> = ({ gemGroups = [], activeStageLabel, onAddGemToStageGroup }) => {
  const [data, setData] = useState<Poe2GameDataPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalSpirit, setTotalSpirit] = useState<number>(100);
  const [slots, setSlots] = useState<SpiritSlot[]>([]);
  const [gemSearch, setGemSearch] = useState<string>('');
  const [gemFilter, setGemFilter] = useState<'all' | 'spirit' | 'active' | 'support'>('spirit');
  const [colorFilter, setColorFilter] = useState<'ALL' | 'STR' | 'DEX' | 'INT'>('ALL');
  const [selectedSpiritSkill, setSelectedSpiritSkill] = useState<string>('');
  const [targetGroupId, setTargetGroupId] = useState<string>('__auto__');

  useEffect(() => {
    let cancelled = false;
    loadPoe2GameData().then((d) => {
      if (!cancelled) {
        setData(d);
        setLoading(false);
        const firstSpirit = d?.gems.find((g) => !g.isSupport && g.spiritCost > 0);
        if (firstSpirit) setSelectedSpiritSkill(firstSpirit.name);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const spiritSkills = useMemo<Poe2GemEntry[]>(() => {
    if (!data) return [];
    return data.gems.filter((g) => !g.isSupport && g.spiritCost > 0);
  }, [data]);

  const supportGems = useMemo<Poe2GemEntry[]>(() => {
    if (!data) return [];
    return data.gems.filter((g) => g.isSupport);
  }, [data]);

  const supportByName = useMemo(() => {
    const m = new Map<string, Poe2GemEntry>();
    for (const s of supportGems) m.set(s.name, s);
    return m;
  }, [supportGems]);

  const calcSlotSpirit = (slot: SpiritSlot): number => {
    let mult = 1;
    let flatBonus = 0;
    for (const sName of slot.supportNames) {
      const sup = supportByName.get(sName);
      if (!sup) continue;
      if (sup.spiritCost > 0) flatBonus += sup.spiritCost;
      if (sup.costMultiplier && sup.costMultiplier !== 100) {
        mult *= sup.costMultiplier / 100;
      }
    }
    return Math.ceil(slot.baseSpirit * mult) + flatBonus;
  };

  const totalReserved = useMemo(
    () => slots.reduce((sum, s) => sum + calcSlotSpirit(s), 0),
    [slots, supportByName]
  );

  const remainingSpirit = totalSpirit - totalReserved;

  const filteredGems = useMemo(() => {
    if (!data) return [];
    const q = gemSearch.trim().toLowerCase();
    return data.gems
      .filter((g) => {
        if (gemFilter === 'spirit' && (g.isSupport || g.spiritCost <= 0)) return false;
        if (gemFilter === 'active' && (g.isSupport || g.spiritCost > 0)) return false;
        if (gemFilter === 'support' && !g.isSupport) return false;
        if (colorFilter !== 'ALL' && g.color !== colorFilter) return false;
        if (q && !g.name.toLowerCase().includes(q) && !(g.supportText || '').toLowerCase().includes(q)) return false;
        return true;
      })
      .slice(0, 60);
  }, [data, gemSearch, gemFilter, colorFilter]);

  const handleAddSpiritSlot = (skillName?: string) => {
    const target = skillName || selectedSpiritSkill;
    const gem = spiritSkills.find((g) => g.name === target);
    if (!gem) return;
    setSlots((prev) => [
      ...prev,
      {
        id: `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        skillName: gem.name,
        baseSpirit: gem.spiritCost,
        supportNames: []
      }
    ]);
  };

  if (loading) {
    return (
      <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/85 flex items-center justify-center gap-2 text-xs font-mono text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
        <span>Loading 1,098 Official PoE 2 Gems &amp; Spirit Costs...</span>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-2xl border border-cyan-500/30 bg-slate-900/85 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <h3 className="font-cinzel font-bold text-base text-white">
            PoE 2 Spirit Reservation Planner &amp; Official Gem Browser
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          {spiritSkills.length} Spirit Skills • {supportGems.length} Supports • {data?.gems.length || 0} Total Gems
        </span>
      </div>

      {/* Spirit Budget Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center p-4 rounded-xl bg-slate-950/80 border border-slate-800">
        <div className="lg:col-span-4 space-y-1.5">
          <label className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
            Your Max Spirit (100 Campaign Base + Gear)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={30}
              max={1000}
              step={10}
              value={totalSpirit}
              onChange={(e) => setTotalSpirit(Math.max(0, Number(e.target.value) || 0))}
              className="w-24 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm font-mono font-bold text-amber-300"
            />
            {[100, 160, 220, 300].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTotalSpirit(preset)}
                className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-300 cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">
              Reserved: <strong className="text-white">{totalReserved}</strong> / {totalSpirit}
            </span>
            <span
              className={`font-bold flex items-center gap-1 ${
                remainingSpirit < 0 ? 'text-rose-400' : 'text-emerald-300'
              }`}
            >
              {remainingSpirit < 0 ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Over by {Math.abs(remainingSpirit)} Spirit</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{remainingSpirit} Spirit Free</span>
                </>
              )}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                remainingSpirit < 0
                  ? 'bg-rose-500'
                  : 'bg-gradient-to-r from-cyan-500 to-amber-400'
              }`}
              style={{ width: `${Math.min(100, totalSpirit > 0 ? (totalReserved / totalSpirit) * 100 : 0)}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-3 flex items-center gap-2">
          <select
            value={selectedSpiritSkill}
            onChange={(e) => setSelectedSpiritSkill(e.target.value)}
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
          >
            {spiritSkills.map((g) => (
              <option key={g.name} value={g.name}>
                {g.name} ({g.spiritCost})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => handleAddSpiritSlot()}
            className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Active Spirit Reservation Slots */}
      {slots.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {slots.map((slot) => {
            const cost = calcSlotSpirit(slot);
            return (
              <div
                key={slot.id}
                className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/80 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-white">{slot.skillName}</div>
                    <div className="text-[10px] font-mono text-amber-300">
                      Base {slot.baseSpirit} → Effective {cost} Spirit
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSlots((prev) => prev.filter((s) => s.id !== slot.id))}
                    className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {slot.supportNames.map((sn, idx) => (
                    <span
                      key={`${sn}-${idx}`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/35 text-[10px] text-indigo-200 font-mono"
                    >
                      <span>{sn}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSlots((prev) =>
                            prev.map((s) =>
                              s.id === slot.id
                                ? { ...s, supportNames: s.supportNames.filter((_, i) => i !== idx) }
                                : s
                            )
                          )
                        }
                        className="text-indigo-300 hover:text-rose-300 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <select
                    value=""
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) return;
                      setSlots((prev) =>
                        prev.map((s) =>
                          s.id === slot.id ? { ...s, supportNames: [...s.supportNames, val] } : s
                        )
                      );
                    }}
                    className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] text-slate-300"
                  >
                    <option value="">+ Attach Support Gem...</option>
                    {supportGems.slice(0, 200).map((sg) => (
                      <option key={sg.name} value={sg.name}>
                        {sg.name} ({sg.costMultiplier}%{sg.spiritCost ? ` +${sg.spiritCost} Sp` : ''})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Searchable Official PoE 2 Gem Browser */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={gemSearch}
              onChange={(e) => setGemSearch(e.target.value)}
              placeholder={`Search all ${data?.gems.length || 0} PoE 2 Skill & Support Gems...`}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100"
            />
          </div>

          {onAddGemToStageGroup && (
            <div className="flex items-center gap-1.5 text-[11px]">
              <span className="text-slate-400 font-mono">Add to {activeStageLabel || 'Stage'}:</span>
              <select
                value={targetGroupId}
                onChange={(e) => setTargetGroupId(e.target.value)}
                className="px-2 py-1 rounded-lg bg-slate-950 border border-cyan-500/40 text-cyan-200 text-[11px] font-semibold"
              >
                <option value="__auto__">Auto (New Spirit / Active Group)</option>
                {gemGroups.map((grp) => (
                  <option key={grp.id} value={grp.id}>
                    {grp.label} ({grp.kind === 'reservation' ? 'Spirit' : 'Active'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
            {(['spirit', 'active', 'support', 'all'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setGemFilter(f)}
                className={`px-2.5 py-1 rounded-lg border cursor-pointer capitalize ${
                  gemFilter === f
                    ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200 font-bold'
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
          {filteredGems.map((g) => (
            <div
              key={g.name}
              className="p-2.5 rounded-xl bg-slate-950/75 border border-slate-800/90 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-100 truncate">{g.name}</div>
                <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-mono">
                  <span className={`px-1.5 py-0.2 rounded border ${COLOR_BADGE[g.color]}`}>{g.color}</span>
                  <span className="text-slate-400">
                    {g.isSupport ? `Support (${g.costMultiplier}%)` : g.spiritCost > 0 ? `${g.spiritCost} Spirit` : `Lv ${g.minLevel}`}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!g.isSupport && g.spiritCost > 0 && (
                  <button
                    type="button"
                    onClick={() => handleAddSpiritSlot(g.name)}
                    className="px-2 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 text-[10px] font-bold cursor-pointer"
                    title="Test in Spirit Budget Calculator above"
                  >
                    + Reserve
                  </button>
                )}
                {onAddGemToStageGroup && (
                  <button
                    type="button"
                    onClick={() => {
                      const isRes = !g.isSupport && g.spiritCost > 0;
                      const effectiveTarget =
                        targetGroupId !== '__auto__' && gemGroups.some((grp) => grp.id === targetGroupId)
                          ? targetGroupId
                          : isRes
                          ? '__new_reservation__'
                          : '__new_active__';
                      onAddGemToStageGroup(g.name, effectiveTarget, isRes, g.spiritCost || 0);
                    }}
                    className="px-2 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-indigo-200 text-[10px] font-bold inline-flex items-center gap-0.5 cursor-pointer"
                    title={`Add ${g.name} to Character Inventory Skill Group`}
                  >
                    <Plus className="w-3 h-3" />
                    <span>Build</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
