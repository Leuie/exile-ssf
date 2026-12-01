import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Search,
  Shield,
  Swords,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Gem
} from 'lucide-react';
import type { UserAccount } from '../../types';
import {
  POE2_RUNES_AND_SOUL_CORES,
  POE1_TATTOOS,
  POE2_SEKHEMAS_MODS,
  POE1_SANCTUM_MODS
} from '../../data/mechanicHelpersData';
import { POE1_RUNEGRAFTS } from '../../data/poe1RunegraftsComplete';
import { buildPoeWikiUrl } from '../assets/assetEngine';
import { loadPoe2GameData, type Poe2GameDataPayload } from '../../utils/poe2GameData';

interface MechanicHelpersViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

type Poe2RuneCategory =
  | 'All'
  | 'Lesser'
  | 'Regular'
  | 'Greater'
  | 'Perfect'
  | 'Warding'
  | 'Ancient'
  | 'Noble & Beast'
  | 'Special'
  | 'Aldur & Legacy';

const RUNE_CATEGORIES: Poe2RuneCategory[] = [
  'All',
  'Lesser',
  'Regular',
  'Greater',
  'Perfect',
  'Warding',
  'Ancient',
  'Noble & Beast',
  'Special',
  'Aldur & Legacy'
];

function classifyPoe2Rune(name: string): Exclude<Poe2RuneCategory, 'All'> {
  if (/^Lesser /i.test(name)) return 'Lesser';
  if (/^Greater /i.test(name)) return 'Greater';
  if (/^Perfect /i.test(name)) return 'Perfect';
  if (/^Warding Rune/i.test(name)) return 'Warding';
  if (/^Ancient Rune/i.test(name)) return 'Ancient';
  if (/Aldur|^Legacy of /i.test(name)) return 'Aldur & Legacy';
  if (
    /^(Countess|Courtesan|Craiceann|Farrul|Fenumus|Hedgewitch|Lady Hestra|Saqawal|Thane|The Greatwolf)/i.test(
      name
    )
  ) {
    return 'Noble & Beast';
  }
  if (/^(Adept|Body|Charging|Desert|Glacial|Inspiration|Iron|Mind|Rebirth|Resolve|Robust|Stone|Storm|Vision|Ward) Rune$/i.test(name)) {
    return 'Regular';
  }
  return 'Special';
}

export const MechanicHelpersView: React.FC<MechanicHelpersViewProps> = ({
  selectedGame,
  onSelectGame
}) => {
  const [subTab, setSubTab] = useState<'sockets' | 'runegrafts' | 'trials' | 'chaos' | 'omens'>('sockets');
  const [query, setQuery] = useState('');
  const [poe2Kind, setPoe2Kind] = useState<'All' | 'Rune' | 'Soul Core'>('All');
  const [runeCategory, setRuneCategory] = useState<Poe2RuneCategory>('All');
  const [poe1Attr, setPoe1Attr] = useState<'All' | 'STR' | 'DEX' | 'INT'>('All');
  const [honourResInput, setHonourResInput] = useState<number>(45);
  const [poe2GameData, setPoe2GameData] = useState<Poe2GameDataPayload | null>(null);
  const [chaosDanger, setChaosDanger] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');

  useEffect(() => {
    if (selectedGame !== 'poe2' || poe2GameData) return;
    let cancelled = false;
    loadPoe2GameData().then((d) => {
      if (!cancelled && d) setPoe2GameData(d);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedGame, poe2GameData]);

  const runeCategoryCounts = useMemo(() => {
    const counts: Record<Poe2RuneCategory, number> = {
      All: 0,
      Lesser: 0,
      Regular: 0,
      Greater: 0,
      Perfect: 0,
      Warding: 0,
      Ancient: 0,
      'Noble & Beast': 0,
      Special: 0,
      'Aldur & Legacy': 0
    };
    for (const item of POE2_RUNES_AND_SOUL_CORES) {
      if (item.kind !== 'Rune') continue;
      counts.All += 1;
      counts[classifyPoe2Rune(item.name)] += 1;
    }
    return counts;
  }, []);

  const filteredPoe2Sockets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POE2_RUNES_AND_SOUL_CORES.filter((item) => {
      if (poe2Kind !== 'All' && item.kind !== poe2Kind) return false;
      if (runeCategory !== 'All') {
        if (item.kind !== 'Rune') return false;
        if (classifyPoe2Rune(item.name) !== runeCategory) return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.weaponEffect.toLowerCase().includes(q) ||
        item.armourEffect.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        (item.kind === 'Rune' && classifyPoe2Rune(item.name).toLowerCase().includes(q))
      );
    });
  }, [query, poe2Kind, runeCategory]);

  const filteredPoe1Tattoos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POE1_TATTOOS.filter((item) => {
      if (poe1Attr !== 'All' && item.attribute !== poe1Attr) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.effect.toLowerCase().includes(q) ||
        item.ssfTip.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, poe1Attr]);

  const filteredPoe1Runegrafts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POE1_RUNEGRAFTS.filter((item) => {
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.effect.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query]);

  const effectiveHonourRes = Math.max(0, Math.min(75, honourResInput));
  const missingHonourRes = Math.max(0, 75 - effectiveHonourRes);

  const trialMods = selectedGame === 'poe2' ? POE2_SEKHEMAS_MODS : POE1_SANCTUM_MODS;

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-[#0e1526] via-[#131b31] to-[#1a1328] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-300">
              <Gem className="w-3.5 h-3.5" />
              <span>
                {selectedGame === 'poe2'
                  ? 'PoE 2 Runes, Soul Cores, Well of Souls & Sekhemas'
                  : 'PoE 1 Tattoos, Runegrafts & Sanctum'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {selectedGame === 'poe2'
                ? 'Runes, Soul Cores & Sekhemas Helper'
                : 'Tattoos & Runegrafts'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {selectedGame === 'poe2'
                ? 'Official artwork reference for all 140 PoE 2 Runes and Trial of Chaos Soul Cores, plus Trial of the Sekhemas Honour Resistance cap math, Boons, Run-Ender Afflictions, and Well of Souls tips.'
                : 'Official artwork reference for PoE 1 Tattoos (STR/DEX/INT travel node upgrades) and all 31 Kingsmarch Runegrafts (Mastery replacements), plus Forbidden Sanctum Boons and Afflictions.'}
            </p>
          </div>

          {onSelectGame && (
            <div className="inline-flex rounded-xl border border-slate-700/80 bg-slate-950/80 p-1 text-xs font-bold shrink-0 self-start">
              <button
                type="button"
                onClick={() => {
                  setSubTab('sockets');
                  onSelectGame('poe1');
                }}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  selectedGame === 'poe1' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                PoE 1 (Tattoos &amp; Runegrafts)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubTab('sockets');
                  onSelectGame('poe2');
                }}
                className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                  selectedGame === 'poe2' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                PoE 2 (Runes/Sekhemas)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sub-Tab Selector */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900/75 p-1.5 rounded-2xl border border-slate-800 text-xs font-bold">
        <button
          type="button"
          onClick={() => setSubTab('sockets')}
          className={`px-4 py-2 rounded-xl cursor-pointer transition-colors ${
            subTab === 'sockets' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          {selectedGame === 'poe2'
            ? `Runes & Soul Cores (${POE2_RUNES_AND_SOUL_CORES.length})`
            : `Tattoos (${POE1_TATTOOS.length})`}
        </button>
        {selectedGame === 'poe1' && (
          <button
            type="button"
            onClick={() => setSubTab('runegrafts')}
            className={`px-4 py-2 rounded-xl cursor-pointer transition-colors ${
              subTab === 'runegrafts' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Runegrafts ({POE1_RUNEGRAFTS.length})
          </button>
        )}
        <button
          type="button"
          onClick={() => setSubTab('trials')}
          className={`px-4 py-2 rounded-xl cursor-pointer transition-colors ${
            subTab === 'trials' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          {selectedGame === 'poe2' ? 'Sekhemas & Well of Souls' : 'Forbidden Sanctum & Divine Font'}
        </button>
        {selectedGame === 'poe2' && (
          <>
            <button
              type="button"
              onClick={() => setSubTab('chaos')}
              className={`px-4 py-2 rounded-xl cursor-pointer transition-colors ${
                subTab === 'chaos' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Trial of Chaos ({poe2GameData?.ultimatumModifiers.length || 120})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('omens')}
              className={`px-4 py-2 rounded-xl cursor-pointer transition-colors ${
                subTab === 'omens' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Ritual Omens ({poe2GameData?.omens.length || 45})
            </button>
          </>
        )}
      </div>

      {/* TAB 1: RUNES & SOUL CORES (POE 2) OR TATTOOS (POE 1) */}
      {subTab === 'sockets' && (
        <div className="space-y-4">
          <div className="bg-slate-900/70 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    selectedGame === 'poe2'
                      ? 'Search Rune or Soul Core by name, category, or stat (e.g. Spirit, Chaos, Ward, Greater, Farrul)...'
                      : 'Search Tattoo by name or stat (e.g. Suppression, Chaos, Blind, Leech, Armour)...'
                  }
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-mono shrink-0">
                {selectedGame === 'poe2'
                  ? (['All', 'Rune', 'Soul Core'] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setPoe2Kind(k);
                          if (k === 'Soul Core') setRuneCategory('All');
                        }}
                        className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${
                          poe2Kind === k
                            ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {k === 'All'
                          ? `All (${POE2_RUNES_AND_SOUL_CORES.length})`
                          : k === 'Rune'
                          ? `Runes (${runeCategoryCounts.All})`
                          : `Soul Cores (${POE2_RUNES_AND_SOUL_CORES.length - runeCategoryCounts.All})`}
                      </button>
                    ))
                  : (['All', 'STR', 'DEX', 'INT'] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setPoe1Attr(a)}
                        className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer ${
                          poe1Attr === a
                            ? 'bg-amber-500/20 border-amber-400/60 text-amber-100'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
              </div>
            </div>

            {selectedGame === 'poe2' && poe2Kind !== 'Soul Core' && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/80">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold mr-1">
                  Rune Category:
                </span>
                {RUNE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setRuneCategory(cat);
                      if (cat !== 'All' && poe2Kind === 'All') {
                        setPoe2Kind('Rune');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono cursor-pointer transition-colors ${
                      runeCategory === cat
                        ? 'bg-indigo-600/30 border-indigo-400/60 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    {cat === 'All' ? `All Categories (${runeCategoryCounts.All})` : `${cat} (${runeCategoryCounts[cat]})`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedGame === 'poe2' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredPoe2Sockets.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] hover:border-cyan-500/40 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl border border-slate-700 bg-slate-950 p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={entry.icon}
                        alt={entry.name}
                        loading="lazy"
                        className="w-full h-full object-contain drop-shadow"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <a
                          href={buildPoeWikiUrl(entry.name, 'poe2')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-bold text-amber-200 hover:text-amber-100 inline-flex items-center gap-1 truncate"
                        >
                          <span className="truncate">{entry.name}</span>
                          <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                        </a>
                        <span
                          className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                            entry.kind === 'Soul Core'
                              ? 'bg-fuchsia-500/15 border-fuchsia-400/40 text-fuchsia-200'
                              : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                          }`}
                        >
                          {entry.kind === 'Soul Core' ? 'Soul Core' : classifyPoe2Rune(entry.name)}
                        </span>
                      </div>
                      <div className="mt-2 space-y-1.5 text-[11px]">
                        <div className="flex items-start gap-1.5 text-amber-100/90">
                          <Swords className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-slate-400">Weapon:</strong> {entry.weaponEffect}
                          </span>
                        </div>
                        <div className="flex items-start gap-1.5 text-sky-100/90">
                          <Shield className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-slate-400">Armour:</strong> {entry.armourEffect}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredPoe1Tattoos.map((tat) => (
                <div
                  key={tat.id}
                  className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] hover:border-amber-500/40 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl border border-slate-700 bg-slate-950 p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={tat.icon}
                        alt={tat.name}
                        loading="lazy"
                        className="w-full h-full object-contain drop-shadow"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold text-amber-200 leading-tight">{tat.name}</span>
                        <span
                          className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                            tat.attribute === 'STR'
                              ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                              : tat.attribute === 'DEX'
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                              : 'bg-sky-500/15 border-sky-400/40 text-sky-200'
                          }`}
                        >
                          {tat.attribute} Node
                        </span>
                      </div>
                      <div className="text-xs text-slate-200 font-medium">{tat.effect}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-emerald-200/90 pt-2 border-t border-slate-800/80 flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{tat.ssfTip}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 1B: POE 1 RUNEGRAFTS (MASTERY REPLACEMENTS) */}
      {subTab === 'runegrafts' && selectedGame === 'poe1' && (
        <div className="space-y-4">
          <div className="bg-slate-900/70 p-4 rounded-2xl border border-slate-800 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Runegraft by name or Mastery effect (e.g. Gemcraft, Warp, Time, Reservation, Recoup)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Right-click any Runegraft and apply it to an allocated <strong className="text-emerald-300">Passive Mastery Skill</strong> on your tree to replace its effect. Limited to 1 of each Runegraft type per character.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredPoe1Runegrafts.map((rg) => (
              <div
                key={rg.id}
                className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] hover:border-emerald-500/45 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl border border-emerald-500/30 bg-slate-950 p-1.5 flex items-center justify-center shrink-0">
                    <img
                      src={rg.icon}
                      alt={rg.name}
                      loading="lazy"
                      className="w-full h-full object-contain drop-shadow"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <a
                        href={buildPoeWikiUrl(rg.name, 'poe1')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-bold text-amber-200 hover:text-amber-100 inline-flex items-center gap-1 truncate"
                      >
                        <span className="truncate">{rg.name}</span>
                        <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                      </a>
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border bg-emerald-500/15 border-emerald-400/40 text-emerald-200 shrink-0">
                        Mastery
                      </span>
                    </div>
                    <div className="text-xs text-slate-200 font-medium leading-relaxed">{rg.effect}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-800/80">
                  {rg.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: SEKHEMAS / WELL OF SOULS (POE 2) OR SANCTUM / DIVINE FONT (POE 1) */}
      {subTab === 'trials' && (
        <div className="space-y-5">
          {/* Interactive Honour Res Cap Calculator (PoE 2) OR Sanctum/Lab Header (PoE 1) */}
          {selectedGame === 'poe2' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-amber-500/35 bg-[#0d1220] space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src="https://cdn.poe2db.tw/image/Art/2DArt/UIImages/InGame/WorldMap/MapButtonSanctum.webp"
                    alt="Trial of the Sekhemas"
                    className="w-11 h-11 object-contain shrink-0"
                  />
                  <div>
                    <h2 className="text-sm font-black text-amber-200">Trial of the Sekhemas — Honour Res Calculator</h2>
                    <p className="text-[11px] text-slate-400">Honour Resistance caps at 75% (cutting Honour damage taken by 4×!).</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={90}
                    value={honourResInput}
                    onChange={(e) => setHonourResInput(Number(e.target.value))}
                    className="flex-1 accent-amber-400"
                  />
                  <span className="text-sm font-mono font-bold text-amber-200 w-16 text-right">
                    {honourResInput}%
                  </span>
                </div>
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    missingHonourRes === 0
                      ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                      : 'border-amber-500/40 bg-amber-950/20 text-amber-200'
                  }`}
                >
                  {missingHonourRes === 0 ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        <strong>Capped at 75% Honour Resistance!</strong> You take only 25% of incoming Honour damage—ready for Floor 3 &amp; 4 Ascendancy runs.
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        You need <strong>+{missingHonourRes}% more Honour Resistance</strong> on Relics to hit the 75% cap (currently taking {100 - effectiveHonourRes}% Honour damage).
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-fuchsia-500/35 bg-[#0d1220] space-y-2.5">
                <div className="flex items-center gap-3">
                  <img
                    src="https://cdn.poe2db.tw/image/Art/2DArt/UIImages/InGame/WorldMap/MapButtonUltimatum.webp"
                    alt="Trial of Chaos & Well of Souls"
                    className="w-11 h-11 object-contain shrink-0"
                  />
                  <div>
                    <h2 className="text-sm font-black text-fuchsia-200">Well of Souls &amp; Trial of Chaos Tips</h2>
                    <p className="text-[11px] text-slate-400">Best SSF farming order for Soul Cores, Ascendancy 3 &amp; 4, and Relics.</p>
                  </div>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                  <li>• <strong>Trial of Chaos (Ultimatum):</strong> Guarantees a random <strong>Soul Core</strong> on completion—farm low-risk 7-room or 10-room Inscribed Ultimatums for Tacati (+7% Chaos Res) and Azcapa (+15 Spirit).</li>
                  <li>• <strong>Relic Reforging (3-to-1):</strong> Never vendor bad Sekhemas Relics—combine 3 bad Relics at the Reforging Bench until you roll 20–35% Honour Resistance + Max Honour.</li>
                  <li>• <strong>Well of Souls:</strong> Always prioritize high-tier Soul Cores and Boss Fate fragments before risking Run-Ender Ultimatum mods like Impending Doom or Ruin.</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl border border-amber-500/35 bg-[#0d1220] flex items-start gap-3">
              <img
                src="https://cdn.poedb.tw/image/Art/2DArt/minimap/player/Sanctum.webp"
                alt="Forbidden Sanctum"
                className="w-10 h-10 object-contain shrink-0"
              />
              <div className="space-y-1">
                <h2 className="text-sm font-black text-amber-200">Forbidden Sanctum &amp; Labyrinth Divine Font SSF Guide</h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  In PoE 1 SSF, pair <strong>Merciless/Uber Lab Divine Font</strong> runs (for your build&apos;s Transfigured Gem &amp; 20% Quality) with <strong>Forbidden Sanctum</strong> runs for pure Divine Orbs, Awakened Sextants/Currency, and Original Sin/Relic chases.
                </p>
              </div>
            </div>
          )}

          {/* Boons, Afflictions & Relic Priorities */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {trialMods.map((mod) => (
              <div
                key={mod.id}
                className={`p-4 rounded-2xl border bg-[#0d1220] space-y-2 ${
                  mod.dangerOrValue === 'Run Ender'
                    ? 'border-rose-500/50 bg-rose-950/15'
                    : mod.dangerOrValue === 'Avoid'
                    ? 'border-amber-500/40 bg-amber-950/10'
                    : 'border-emerald-500/35 bg-emerald-950/10'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-bold text-white">{mod.name}</div>
                  <span
                    className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                      mod.dangerOrValue === 'Run Ender'
                        ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                        : mod.dangerOrValue === 'Avoid'
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    }`}
                  >
                    {mod.kind} · {mod.dangerOrValue}
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-snug">{mod.effect}</p>
                <p className="text-[11px] text-slate-400 leading-snug pt-1.5 border-t border-slate-800/70">
                  {mod.tip}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PoE 2 Trial of Chaos (Ultimatum) Modifiers Tab */}
      {selectedGame === 'poe2' && subTab === 'chaos' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Trial of Chaos modifiers (Ruin, Petrify, Volatile, Blood...)"
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
              />
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-mono">
              {(['All', 'High', 'Medium', 'Low'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setChaosDanger(lvl)}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                    chaosDanger === lvl
                      ? 'bg-rose-600/25 border-rose-400/50 text-rose-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(poe2GameData?.ultimatumModifiers || [])
              .filter((m) => {
                if (chaosDanger !== 'All' && m.danger !== chaosDanger) return false;
                const q = query.trim().toLowerCase();
                if (q && !m.name.toLowerCase().includes(q) && !m.description.toLowerCase().includes(q)) return false;
                return true;
              })
              .map((m) => (
                <div
                  key={`${m.id}-${m.tier}`}
                  className={`p-3.5 rounded-xl border space-y-1.5 ${
                    m.danger === 'High'
                      ? 'border-rose-500/40 bg-rose-950/15'
                      : m.danger === 'Medium'
                      ? 'border-amber-500/35 bg-amber-950/10'
                      : 'border-slate-800 bg-slate-950/75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-white">
                      {m.name} {m.tier > 1 ? `(Tier ${m.tier})` : ''}
                    </div>
                    <span
                      className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                        m.danger === 'High'
                          ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                          : m.danger === 'Medium'
                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                          : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      }`}
                    >
                      {m.danger} Danger
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">{m.description}</p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* PoE 2 Ritual Omens Tab */}
      {selectedGame === 'poe2' && subTab === 'omens' && (
        <div className="space-y-4">
          <div className="bg-slate-900/70 p-3 rounded-2xl border border-slate-800">
            <div className="relative max-w-md">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Ritual Omens (Whittling, Dextral, Sinistral, Amelioration...)"
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(poe2GameData?.omens || [])
              .filter((o) => {
                const q = query.trim().toLowerCase();
                if (q && !o.name.toLowerCase().includes(q) && !o.flavour.toLowerCase().includes(q)) return false;
                return true;
              })
              .map((o) => (
                <div key={o.id} className="p-3.5 rounded-xl border border-purple-500/30 bg-slate-950/75 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-purple-200">{o.name}</div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">Drop Lv {o.dropLevel}</span>
                  </div>
                  {o.flavour && <p className="text-[11px] text-slate-400 italic leading-snug">{o.flavour}</p>}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
