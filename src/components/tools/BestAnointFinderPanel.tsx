import React, { useEffect, useMemo, useState } from 'react';
import {
  Sparkles,
  Shield,
  Crosshair,
  Flame,
  Zap,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Package,
  RefreshCw,
  Compass
} from 'lucide-react';
import type { CharacterGearSnapshot } from '../profile/CharacterPaperdollView';
import { buildDefaultCalcConfig, calculateCharacterStats } from '../../utils/poeCalcEngine';
import {
  auditAmuletAnoint,
  rankBestAnoints,
  type AnointCandidateRecipe,
  type AnointGoalId
} from '../../utils/anointOptimizer';
import { buildPoeWikiUrl } from '../assets/assetEngine';

const POE1_OIL_ORDER = [
  'Clear Oil',
  'Sepia Oil',
  'Amber Oil',
  'Verdant Oil',
  'Teal Oil',
  'Azure Oil',
  'Indigo Oil',
  'Violet Oil',
  'Crimson Oil',
  'Black Oil',
  'Opalescent Oil',
  'Silver Oil',
  'Golden Oil'
];

const POE2_EMOTION_ORDER = [
  'Distilled Ire',
  'Distilled Guilt',
  'Distilled Greed',
  'Distilled Paranoia',
  'Distilled Envy',
  'Distilled Disgust',
  'Distilled Despair',
  'Distilled Fear',
  'Distilled Suffering',
  'Distilled Isolation'
];

function iconForIngredient(name: string, game: 'poe1' | 'poe2'): string {
  const clean = name.replace(/\s+/g, '');
  if (game === 'poe2') {
    const prefixed = /^distilled/i.test(clean) ? clean : `Distilled${clean}`;
    return `https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/${prefixed}.webp`;
  }
  return `https://web.poecdn.com/image/Art/2DItems/Currency/Oils/${clean}.png`;
}

function readSyncedPoe1OilStock(): Record<string, number> {
  const counts: Record<string, number> = {};
  if (typeof window === 'undefined') return counts;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.includes('stash')) continue;
      const raw = localStorage.getItem(key);
      if (!raw || !raw.includes('Oil')) continue;
      const parsed = JSON.parse(raw);
      const items = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.items)
        ? parsed.items
        : Array.isArray(parsed?.snapshot?.items)
        ? parsed.snapshot.items
        : [];
      for (const it of items) {
        const name = String(it?.name || it?.typeLine || it?.baseType || '');
        if (/\boil$/i.test(name)) {
          counts[name.toLowerCase()] =
            (counts[name.toLowerCase()] || 0) + Number(it?.stackSize || it?.quantity || 1);
        }
      }
    }
  } catch {}
  return counts;
}

export interface BestAnointFinderPanelProps {
  game: 'poe1' | 'poe2';
  recipes?: AnointCandidateRecipe[];
  snapshot?: CharacterGearSnapshot | null;
  ownedStock?: Record<string, number>;
  compact?: boolean;
}

export const BestAnointFinderPanel: React.FC<BestAnointFinderPanelProps> = ({
  game,
  recipes: externalRecipes,
  snapshot = null,
  ownedStock: externalStock,
  compact = false
}) => {
  const [fetchedRecipes, setFetchedRecipes] = useState<AnointCandidateRecipe[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [goal, setGoal] = useState<AnointGoalId>('ehp');
  const [onlyCraftable, setOnlyCraftable] = useState<boolean>(false);
  const [allowVendorUpgrades, setAllowVendorUpgrades] = useState<boolean>(true);

  useEffect(() => {
    if (externalRecipes && externalRecipes.length > 0) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/tools/anoint-recipes?game=${game}&v=2`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json: any) => {
        if (!cancelled && json?.status === 'ok' && Array.isArray(json.recipes)) {
          const normalized = (json.recipes as AnointCandidateRecipe[]).map((r) => ({
            ...r,
            recipe: (r.recipe || []).map((ing) =>
              game === 'poe2' && !/^distilled\s+/i.test(String(ing).trim())
                ? `Distilled ${String(ing).trim()}`
                : String(ing).trim()
            )
          }));
          setFetchedRecipes(normalized);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [game, externalRecipes]);

  const recipes = externalRecipes && externalRecipes.length > 0 ? externalRecipes : fetchedRecipes;

  const stock = useMemo(() => {
    if (externalStock) return externalStock;
    return game === 'poe1' ? readSyncedPoe1OilStock() : {};
  }, [externalStock, game]);

  const upgradeOrder = game === 'poe2' ? POE2_EMOTION_ORDER : POE1_OIL_ORDER;

  const amuletAudit = useMemo(
    () => (game === 'poe1' && snapshot ? auditAmuletAnoint(snapshot, recipes) : null),
    [game, snapshot, recipes]
  );

  const calcConfig = useMemo(
    () => (game === 'poe1' && snapshot ? buildDefaultCalcConfig(snapshot) : null),
    [game, snapshot]
  );

  const baseBreakdown = useMemo(
    () => (game === 'poe1' && snapshot && calcConfig ? calculateCharacterStats(snapshot, calcConfig) : null),
    [game, snapshot, calcConfig]
  );

  const recommendations = useMemo(
    () =>
      rankBestAnoints({
        game,
        recipes,
        goal,
        snapshot: game === 'poe1' ? snapshot : null,
        calcConfig,
        baseBreakdown,
        ownedStock: stock,
        allowVendorUpgrades,
        upgradeOrder,
        onlyCraftable,
        limit: compact ? 10 : 18
      }),
    [
      game,
      recipes,
      goal,
      snapshot,
      calcConfig,
      baseBreakdown,
      stock,
      allowVendorUpgrades,
      upgradeOrder,
      onlyCraftable,
      compact
    ]
  );

  const goals: Array<{ id: AnointGoalId; label: string; icon: React.ReactNode }> = [
    { id: 'ehp', label: 'EHP & Max Hit', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'resists', label: 'Resists & Attr', icon: <Flame className="w-3.5 h-3.5" /> },
    {
      id: 'suppression',
      label: game === 'poe2' ? 'ES, Stun & Ailments' : 'Suppression & Block',
      icon: <Shield className="w-3.5 h-3.5" />
    },
    {
      id: 'accuracy',
      label: game === 'poe2' ? 'Accuracy & Speed' : 'Accuracy & Hit',
      icon: <Crosshair className="w-3.5 h-3.5" />
    },
    { id: 'crit', label: 'Crit Chance & Multi', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'offense', label: 'Offense & DoT', icon: <Sparkles className="w-3.5 h-3.5" /> },
    {
      id: 'utility',
      label: game === 'poe2' ? 'Spirit & Utility' : '+1 Curse & Utility',
      icon: <Compass className="w-3.5 h-3.5" />
    }
  ];

  return (
    <div className="space-y-4">
      {/* Amulet Audit Banner (PoE 1 Live Character) */}
      {amuletAudit && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
            amuletAudit.isDuplicateOnTree
              ? 'border-rose-500/45 bg-rose-950/25 text-rose-200'
              : !amuletAudit.currentAnointName
              ? 'border-amber-500/45 bg-amber-950/20 text-amber-200'
              : 'border-emerald-500/40 bg-emerald-950/15 text-emerald-200'
          }`}
        >
          {amuletAudit.isDuplicateOnTree || !amuletAudit.currentAnointName ? (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            {amuletAudit.isDuplicateOnTree ? (
              <>
                <div className="font-bold">
                  Duplicate Anoint Detected: Allocates {amuletAudit.currentAnointName}
                </div>
                <div className="text-[11px] opacity-90">
                  Your passive tree already allocates <strong>{amuletAudit.currentAnointName}</strong>, so this anoint on <strong>{amuletAudit.amuletName}</strong> grants zero bonus. Pick an upgrade below!
                </div>
              </>
            ) : !amuletAudit.currentAnointName ? (
              <>
                <div className="font-bold">No Amulet Anoint Detected on {amuletAudit.amuletName}</div>
                <div className="text-[11px] opacity-90">
                  Every anoint below is simulated live against <strong>{snapshot?.character.name}</strong>&apos;s exact EHP, Resists, Suppression, Accuracy, and Crit—excluding notables already on your tree.
                </div>
              </>
            ) : (
              <>
                <div className="font-bold">
                  Active Amulet Anoint: Allocates {amuletAudit.currentAnointName}
                </div>
                <div className="text-[11px] opacity-90">
                  Ranked upgrades below simulate every unallocated notable against <strong>{snapshot?.character.name}</strong>&apos;s live stats so you can compare EHP, Resists, Hit Chance, Crit, and Utility directly.
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* PoE 2 Future Live-API Architecture Notice */}
      {game === 'poe2' && (
        <div className="p-3.5 rounded-xl border border-cyan-500/35 bg-cyan-950/20 text-xs text-cyan-100 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
          <div>
            <strong className="text-cyan-200">PoE 2 Goal-Driven Instill Finder:</strong> Live PoE 2 character auto-sync is architected and ready to plug straight in as soon as GGG opens the PoE 2 Character &amp; Stash API. Today, pick any goal below to rank all <strong>{recipes.length || 875}</strong> official PoE 2 notables and filter against your tracked Distilled Emotions + 3-to-1 Reforging.
          </div>
        </div>
      )}

      {/* Goal Selector & Craftability Controls */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {goals.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGoal(g.id)}
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                goal === g.id
                  ? game === 'poe2'
                    ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100'
                    : 'bg-amber-500/20 border-amber-400/60 text-amber-100'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {g.icon}
              <span>{g.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="text-slate-400">
            {snapshot && game === 'poe1'
              ? `Live PoB-grade simulation on ${snapshot.character.name} (Lv ${snapshot.character.level} ${snapshot.character.className})`
              : `Goal-weighted ranking across ${recipes.length.toLocaleString()} official notables`}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyCraftable((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border inline-flex items-center gap-1.5 cursor-pointer ${
                onlyCraftable
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Only Craftable</span>
            </button>
            <button
              type="button"
              onClick={() => setAllowVendorUpgrades((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                allowVendorUpgrades
                  ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              3-to-1 Upgrades: {allowVendorUpgrades ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* Results List */}
      {loading ? (
        <div className="p-8 rounded-2xl border border-slate-800 bg-[#0d1220] text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
          <span>Simulating official notables...</span>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="p-6 rounded-2xl border border-slate-800 bg-[#0d1220] text-center text-xs text-slate-400">
          No matching notables found for this goal{onlyCraftable ? ' with your current stash (try turning off Only Craftable or enabling 3-to-1 Upgrades)' : ''}.
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'} gap-3`}>
          {recommendations.map((rec, idx) => (
            <div
              key={rec.recipe.id}
              className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2.5 transition-colors ${
                rec.isCurrentAmuletAnoint
                  ? 'border-amber-400/60 bg-amber-950/15'
                  : 'border-slate-800 bg-[#0d1220] hover:border-slate-700'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400 shrink-0">
                      #{idx + 1}
                    </span>
                    <a
                      href={buildPoeWikiUrl(rec.recipe.name, game)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-amber-200 hover:text-amber-100 inline-flex items-center gap-1 truncate"
                    >
                      <span className="truncate">{rec.recipe.name}</span>
                      <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                    </a>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {rec.isCurrentAmuletAnoint && (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200">
                        Equipped
                      </span>
                    )}
                    {rec.craft.craftableDirect ? (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300">
                        Can Craft
                      </span>
                    ) : rec.craft.craftableWithUpgrades ? (
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">
                        Via 3-to-1
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Live Delta / Highlight Chips */}
                {rec.deltaChips.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {rec.deltaChips.map((chip) => (
                      <span
                        key={chip}
                        className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-200"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                )}

                {/* Notable Stats */}
                <div className="space-y-0.5">
                  {rec.recipe.stats.slice(0, 4).map((st, sIdx) => (
                    <div key={sIdx} className="text-[11px] text-slate-300 leading-snug">
                      {st}
                    </div>
                  ))}
                </div>
              </div>

              {/* 3-Oil / 3-Emotion Recipe */}
              <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-800/80">
                {rec.recipe.recipe.map((ing, iIdx) => (
                  <span
                    key={`${ing}-${iIdx}`}
                    className="px-1.5 py-0.5 rounded-lg border border-slate-700/80 bg-slate-900/90 text-[10px] font-mono text-slate-200 inline-flex items-center gap-1"
                  >
                    <img
                      src={iconForIngredient(ing, game)}
                      alt={ing}
                      className="w-3.5 h-3.5 object-contain shrink-0"
                      loading="lazy"
                    />
                    <span>{ing}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
