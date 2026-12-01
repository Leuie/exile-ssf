import React, { useEffect, useMemo, useState } from 'react';
import {
  Scale,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  AlertTriangle,
  Sparkles,
  Trash2
} from 'lucide-react';
import type { UserAccount } from '../../types';
import type { CharacterGearSnapshot } from '../profile/CharacterPaperdollView';
import {
  extractItemStatsFromClipboard,
  extractItemStatsFromLines,
  compareItemStats,
  type ExtractedItemStats
} from '../../utils/itemCompareEngine';
import { consumeItemComparePreload } from '../../utils/exileSynergyBus';

interface ItemCompareViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

function readLatestSyncedPoe1Snapshot(): CharacterGearSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith('exile_ssf_armory_snap_v1_')) continue;
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed?.character?.name && Array.isArray(parsed?.equipped)) {
        return parsed as CharacterGearSnapshot;
      }
    }
  } catch {}
  return null;
}

export const ItemCompareView: React.FC<ItemCompareViewProps> = ({
  selectedGame,
  onSelectGame
}) => {
  const [currentRaw, setCurrentRaw] = useState<string>('');
  const [candidateRaw, setCandidateRaw] = useState<string>('');
  const [useArmoryAutoMatch, setUseArmoryAutoMatch] = useState<boolean>(true);
  const [preloadNotice, setPreloadNotice] = useState<string | null>(null);

  useEffect(() => {
    const pre = consumeItemComparePreload(selectedGame);
    if (pre) {
      setCurrentRaw(pre.itemText);
      setUseArmoryAutoMatch(false);
      setPreloadNotice(
        `Loaded planned ${pre.slotLabel} from "${pre.buildName}" (${pre.stageLabel}). Paste your new drop in Item B to check if it is an upgrade.`
      );
    }
  }, [selectedGame]);

  const syncedSnap = useMemo(
    () => (selectedGame === 'poe1' ? readLatestSyncedPoe1Snapshot() : null),
    [selectedGame]
  );

  const candidateStats = useMemo(
    () => (candidateRaw.trim() ? extractItemStatsFromClipboard(candidateRaw) : null),
    [candidateRaw]
  );

  const matchedArmoryItem = useMemo(() => {
    if (selectedGame !== 'poe1' || !useArmoryAutoMatch || !syncedSnap || !candidateStats) return null;
    if (candidateStats.slotHint === 'Unknown') return null;
    return (
      syncedSnap.equipped.find((it) => it.inventoryId === candidateStats.slotHint) ||
      (candidateStats.slotHint === 'Ring'
        ? syncedSnap.equipped.find((it) => it.inventoryId === 'Ring' || it.inventoryId === 'Ring2')
        : null)
    );
  }, [selectedGame, useArmoryAutoMatch, syncedSnap, candidateStats]);

  const currentStats: ExtractedItemStats | null = useMemo(() => {
    if (currentRaw.trim()) {
      return extractItemStatsFromClipboard(currentRaw);
    }
    if (matchedArmoryItem) {
      const lines = [
        `Item Level: ${matchedArmoryItem.ilvl || 0}`,
        ...(matchedArmoryItem.properties || []).map((p) => `${p.name}: ${p.value}`),
        ...(matchedArmoryItem.implicitMods || []),
        ...(matchedArmoryItem.explicitMods || []),
        ...(matchedArmoryItem.craftedMods || []),
        ...(matchedArmoryItem.fracturedMods || [])
      ];
      return extractItemStatsFromLines(
        matchedArmoryItem.name || matchedArmoryItem.baseType,
        matchedArmoryItem.baseType,
        lines,
        matchedArmoryItem.inventoryId
      );
    }
    return null;
  }, [currentRaw, matchedArmoryItem]);

  const comparison = useMemo(() => {
    if (!currentStats || !candidateStats) return null;
    return compareItemStats(currentStats, candidateStats);
  }, [currentStats, candidateStats]);

  return (
    <div className="w-full space-y-5 pb-16 font-sans text-slate-200">
      {preloadNotice && (
        <div className="p-3.5 rounded-xl border border-indigo-500/40 bg-indigo-950/25 text-xs text-indigo-200 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{preloadNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setPreloadNotice(null)}
            className="text-[11px] font-mono text-slate-400 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0e1320] via-indigo-950/30 to-[#0e1320] shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-indigo-400">
            <Scale className="w-4 h-4" />
            <span>Quick Upgrade Analyzer ({selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'})</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
            Compare Item &amp; Quick Upgrade Checker
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Hover any item in-game, press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono text-[11px]">Ctrl+C</kbd>, and paste it below to see exact Life, ES, Spirit, Resistance, Accuracy, Crit, and Weapon DPS changes right away.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold shrink-0 self-start md:self-center">
          <button
            type="button"
            onClick={() => onSelectGame?.('poe1')}
            className={`px-3 py-1.5 rounded-lg cursor-pointer ${
              selectedGame === 'poe1' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            PoE 1
          </button>
          <button
            type="button"
            onClick={() => onSelectGame?.('poe2')}
            className={`px-3 py-1.5 rounded-lg cursor-pointer ${
              selectedGame === 'poe2' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            PoE 2
          </button>
        </div>
      </div>

      {/* PoE 2 Live API Notice */}
      {selectedGame === 'poe2' ? (
        <div className="p-3.5 rounded-xl border border-cyan-500/35 bg-cyan-950/20 flex items-start gap-2.5 text-xs text-cyan-100">
          <AlertTriangle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-cyan-200">PoE 2 Side-by-Side Mode:</strong> Because GGG has not opened the live PoE 2 character API yet, paste both your <strong>Current Item</strong> (left) and your <strong>New Candidate Item</strong> (right) using <code className="px-1 rounded bg-slate-900">Ctrl+C</code>. Supports PoE 2 Spirit, Critical Damage Bonus, Resistances, Life, ES, and Weapon DPS.
          </div>
        </div>
      ) : (
        syncedSnap && (
          <div className="p-3.5 rounded-xl border border-emerald-500/35 bg-emerald-950/15 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Armory Auto-Match Ready:</strong> Leave the left box blank and paste a new item on the right to automatically compare against <strong>{syncedSnap.character.name}</strong>&apos;s equipped slot!
              </span>
            </div>
            <label className="inline-flex items-center gap-1.5 font-mono text-[11px] cursor-pointer">
              <input
                type="checkbox"
                checked={useArmoryAutoMatch}
                onChange={(e) => setUseArmoryAutoMatch(e.target.checked)}
              />
              <span>Auto-match equipped slot</span>
            </label>
          </div>
        )
      )}

      {/* Dual Paste Boxes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#0d1220] p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
              1. Current Item {matchedArmoryItem && !currentRaw.trim() ? `(Auto-Matched: ${matchedArmoryItem.inventoryId})` : ''}
            </span>
            {currentRaw && (
              <button
                type="button"
                onClick={() => setCurrentRaw('')}
                className="text-[11px] font-mono text-slate-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
          <textarea
            rows={8}
            value={currentRaw}
            onChange={(e) => setCurrentRaw(e.target.value)}
            placeholder={
              selectedGame === 'poe1' && syncedSnap && useArmoryAutoMatch
                ? 'Leave empty to auto-match against your synced Armory character, OR paste your current item (Ctrl+C)...'
                : 'Hover your currently equipped item in-game, press Ctrl+C, and paste here...'
            }
            className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-400"
          />
        </div>

        <div className="rounded-2xl border border-indigo-500/35 bg-[#0d1220] p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-300">
              2. New Candidate Item (Ctrl+C)
            </span>
            {candidateRaw && (
              <button
                type="button"
                onClick={() => setCandidateRaw('')}
                className="text-[11px] font-mono text-slate-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
          <textarea
            rows={8}
            value={candidateRaw}
            onChange={(e) => setCandidateRaw(e.target.value)}
            placeholder="Hover the new item drop or craft in-game, press Ctrl+C, and paste here..."
            className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-400"
          />
        </div>
      </div>

      {/* Comparison Results */}
      {comparison && (
        <section className="rounded-2xl border border-slate-800 bg-[#0d1220] p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="text-xs font-mono text-slate-400">
                Comparing <strong className="text-slate-200">{comparison.current.name}</strong> vs{' '}
                <strong className="text-indigo-200">{comparison.candidate.name}</strong> ({comparison.candidate.slotHint})
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full border text-xs font-mono font-bold uppercase ${
                comparison.verdict === 'upgrade'
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : comparison.verdict === 'downgrade'
                  ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                  : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
              }`}
            >
              Verdict: {comparison.verdict} ({comparison.scoreDelta >= 0 ? '+' : ''}
              {comparison.scoreDelta} pts)
            </span>
          </div>

          {comparison.deltas.length === 0 ? (
            <div className="text-xs text-slate-400">
              No numeric combat/defense stats detected in the pasted text. Make sure you copied the full in-game tooltip with Ctrl+C.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {comparison.deltas.map((d) => (
                <div
                  key={d.key}
                  className="p-3 rounded-xl bg-slate-950/85 border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-[11px] font-bold text-slate-200">{d.label}</div>
                    <div className="text-[10px] font-mono text-slate-500">
                      {d.currentVal}
                      {d.suffix || ''} → {d.candidateVal}
                      {d.suffix || ''}
                    </div>
                  </div>
                  <div
                    className={`inline-flex items-center gap-0.5 text-xs font-mono font-bold ${
                      d.delta > 0 ? 'text-emerald-300' : d.delta < 0 ? 'text-rose-300' : 'text-slate-400'
                    }`}
                  >
                    {d.delta > 0 ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : d.delta < 0 ? (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    ) : (
                      <Minus className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {d.delta > 0 ? '+' : ''}
                      {d.delta}
                      {d.suffix || ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
