import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Droplets,
  Search,
  Sparkles,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Package
} from 'lucide-react';
import type { UserAccount } from '../../types';
import { buildAnointRecipeKey } from '../../utils/itemCompareEngine';
import { buildPoeWikiUrl } from '../assets/assetEngine';
import {
  loadOfficialSkillTreeGraph,
  getOrLoadSpriteImage,
  type SkillTreeGraphData
} from '../profile/OfficialPassiveTreeCanvas';

interface AnointRecipeEntry {
  id: number;
  name: string;
  icon?: string;
  stats: string[];
  recipe: string[];
  isBlightOnly?: boolean;
}

const NotableArtworkBadge: React.FC<{
  name: string;
  iconPath?: string;
  game: 'poe1' | 'poe2';
  treeGraph: SkillTreeGraphData | null;
}> = ({ name, iconPath, game, treeGraph }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tick, setTick] = useState(0);
  const [drawn, setDrawn] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [iconPath, game]);

  useEffect(() => {
    if (game !== 'poe1' || !iconPath || !treeGraph?.sprites || !canvasRef.current) {
      setDrawn(false);
      return;
    }
    const sprites = treeGraph.sprites;
    const sheetKeys = ['notableActive', 'keystoneActive', 'normalActive', 'notableInactive'];
    let matchSheet = null as (typeof sprites)[string];
    let matchCoord = null as { x: number; y: number; w: number; h: number } | null;
    for (const k of sheetKeys) {
      const s = sprites[k];
      if (s?.coords?.[iconPath]) {
        matchSheet = s;
        matchCoord = s.coords[iconPath];
        break;
      }
    }
    if (!matchSheet || !matchCoord) {
      setDrawn(false);
      return;
    }

    const bump = () => setTick((t) => t + 1);
    const iconImg = getOrLoadSpriteImage(matchSheet.url, bump);
    const frameSheet = sprites.frame;
    const frameCoord = frameSheet?.coords?.NotableFrameAllocated;
    const frameImg = frameSheet && frameCoord ? getOrLoadSpriteImage(frameSheet.url, bump) : null;
    if (!iconImg) {
      setDrawn(false);
      return;
    }

    const canvas = canvasRef.current;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = 40;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const r = 14.5;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#090d16';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(iconImg, matchCoord.x, matchCoord.y, matchCoord.w, matchCoord.h, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    if (frameImg && frameCoord) {
      const scale = size / Math.max(frameCoord.w, frameCoord.h);
      const dw = frameCoord.w * scale;
      const dh = frameCoord.h * scale;
      ctx.drawImage(frameImg, frameCoord.x, frameCoord.y, frameCoord.w, frameCoord.h, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    setDrawn(true);
  }, [game, iconPath, treeGraph, tick]);

  if (game === 'poe1') {
    return (
      <div className="w-10 h-10 shrink-0 flex items-center justify-center" title={name}>
        <canvas ref={canvasRef} className={`w-10 h-10 ${drawn ? 'block' : 'hidden'}`} aria-label={name} />
        {!drawn && (
          <div className="w-9 h-9 rounded-full border border-amber-500/40 bg-amber-500/10 flex items-center justify-center text-amber-300">
            <Sparkles className="w-4 h-4" />
          </div>
        )}
      </div>
    );
  }

  const poe2Url = iconPath
    ? `https://cdn.poe2db.tw/image/${iconPath.replace(/^\/+/, '').replace(/\.(dds|png)$/i, '.webp')}`
    : '';

  if (!poe2Url || imgFailed) {
    return (
      <div className="w-9 h-9 rounded-full border border-cyan-500/40 bg-cyan-500/10 flex items-center justify-center text-cyan-300 shrink-0" title={name}>
        <Sparkles className="w-4 h-4" />
      </div>
    );
  }

  return (
    <div className="w-10 h-10 rounded-full border-2 border-amber-500/50 bg-slate-950 p-0.5 overflow-hidden shrink-0 flex items-center justify-center shadow" title={name}>
      <img
        src={poe2Url}
        alt={name}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain rounded-full"
      />
    </div>
  );
};

interface AnointInstillViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

const POE1_OILS = [
  { name: 'Clear Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/ClearOil.png', color: 'border-slate-400/50 bg-slate-500/15 text-slate-200' },
  { name: 'Sepia Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/SepiaOil.png', color: 'border-amber-700/60 bg-amber-900/25 text-amber-200' },
  { name: 'Amber Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/AmberOil.png', color: 'border-amber-500/60 bg-amber-500/15 text-amber-300' },
  { name: 'Verdant Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/VerdantOil.png', color: 'border-lime-500/50 bg-lime-500/15 text-lime-200' },
  { name: 'Teal Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/TealOil.png', color: 'border-teal-500/50 bg-teal-500/15 text-teal-200' },
  { name: 'Azure Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/AzureOil.png', color: 'border-sky-500/50 bg-sky-500/15 text-sky-200' },
  { name: 'Indigo Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/IndigoOil.png', color: 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200' },
  { name: 'Violet Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/VioletOil.png', color: 'border-purple-500/50 bg-purple-500/15 text-purple-200' },
  { name: 'Crimson Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/CrimsonOil.png', color: 'border-rose-500/50 bg-rose-500/15 text-rose-200' },
  { name: 'Black Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/BlackOil.png', color: 'border-zinc-500/60 bg-zinc-800/70 text-zinc-200' },
  { name: 'Opalescent Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/OpalescentOil.png', color: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200' },
  { name: 'Silver Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/SilverOil.png', color: 'border-slate-300/60 bg-slate-300/15 text-white' },
  { name: 'Golden Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/GoldenOil.png', color: 'border-yellow-400/70 bg-yellow-500/20 text-yellow-200' },
  { name: 'Prismatic Oil', icon: 'https://web.poecdn.com/image/Art/2DItems/Currency/Oils/PrismaticOil.png', color: 'border-fuchsia-400/60 bg-fuchsia-500/15 text-fuchsia-200' }
];

const POE2_EMOTIONS = [
  { name: 'Distilled Ire', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledIre.webp', color: 'border-rose-500/50 bg-rose-500/15 text-rose-200' },
  { name: 'Distilled Guilt', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledGuilt.webp', color: 'border-amber-600/50 bg-amber-700/20 text-amber-200' },
  { name: 'Distilled Greed', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledGreed.webp', color: 'border-yellow-500/60 bg-yellow-500/15 text-yellow-200' },
  { name: 'Distilled Paranoia', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledParanoia.webp', color: 'border-lime-500/50 bg-lime-500/15 text-lime-200' },
  { name: 'Distilled Envy', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledEnvy.webp', color: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200' },
  { name: 'Distilled Disgust', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledDisgust.webp', color: 'border-teal-500/50 bg-teal-500/15 text-teal-200' },
  { name: 'Distilled Despair', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledDespair.webp', color: 'border-sky-500/50 bg-sky-500/15 text-sky-200' },
  { name: 'Distilled Fear', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledFear.webp', color: 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200' },
  { name: 'Distilled Suffering', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledSuffering.webp', color: 'border-purple-500/60 bg-purple-500/15 text-purple-200' },
  { name: 'Distilled Isolation', icon: 'https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/DistilledIsolation.webp', color: 'border-fuchsia-400/70 bg-fuchsia-500/20 text-fuchsia-100' }
];

const POE2_LOCAL_STOCK_KEY = 'exile_ssf_poe2_emotion_stock_v1';

function readSyncedPoe1OilCounts(): Record<string, number> {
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
          counts[name.toLowerCase()] = (counts[name.toLowerCase()] || 0) + Number(it?.stackSize || it?.quantity || 1);
        }
      }
    }
  } catch {}
  return counts;
}

export const AnointInstillView: React.FC<AnointInstillViewProps> = ({
  selectedGame,
  onSelectGame
}) => {
  const [recipes, setRecipes] = useState<AnointRecipeEntry[]>([]);
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [picked, setPicked] = useState<string[]>([]);
  const [onlyCraftable, setOnlyCraftable] = useState<boolean>(false);
  const [treeGraph, setTreeGraph] = useState<SkillTreeGraphData | null>(null);

  useEffect(() => {
    if (selectedGame !== 'poe1' || treeGraph) return;
    let cancelled = false;
    loadOfficialSkillTreeGraph().then((g) => {
      if (!cancelled && g) setTreeGraph(g);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedGame, treeGraph]);

  const [poe2Owned, setPoe2Owned] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(POE2_LOCAL_STOCK_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const poe1OilStock = useMemo(() => readSyncedPoe1OilCounts(), [selectedGame]);
  const palette = selectedGame === 'poe2' ? POE2_EMOTIONS : POE1_OILS;
  const ingredientLabel = selectedGame === 'poe2' ? 'Distilled Emotions' : 'Blight Oils';

  const loadRecipes = async (game: 'poe1' | 'poe2') => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/tools/anoint-recipes?game=${game}`);
      const json: any = await res.json();
      if (!res.ok || json?.status !== 'ok' || !Array.isArray(json.recipes)) {
        setErrorMsg(json?.error || `Could not load ${game === 'poe2' ? 'PoE 2' : 'PoE 1'} recipes.`);
        setRecipes([]);
      } else {
        const normalized = (json.recipes as AnointRecipeEntry[]).map((r) => ({
          ...r,
          recipe: (r.recipe || []).map((ing) =>
            game === 'poe2' && !/^distilled\s+/i.test(String(ing).trim())
              ? `Distilled ${String(ing).trim()}`
              : String(ing).trim()
          )
        }));
        setRecipes(normalized);
        setSourceLabel(String(json.source || ''));
      }
    } catch {
      setErrorMsg('Network error loading anoint recipes.');
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPicked([]);
    void loadRecipes(selectedGame);
  }, [selectedGame]);

  const getOwnedCount = (ingredientName: string): number => {
    const key = ingredientName.toLowerCase();
    if (selectedGame === 'poe2') return Number(poe2Owned[key] || 0);
    return Number(poe1OilStock[key] || 0);
  };

  const canCraftRecipe = (recipe: string[]): boolean => {
    const needed: Record<string, number> = {};
    for (const r of recipe) {
      const k = r.toLowerCase();
      needed[k] = (needed[k] || 0) + 1;
    }
    return Object.entries(needed).every(([k, count]) => getOwnedCount(k) >= count);
  };

  const bumpPoe2Stock = (name: string, delta: number) => {
    const k = name.toLowerCase();
    setPoe2Owned((prev) => {
      const next = { ...prev, [k]: Math.max(0, Number(prev[k] || 0) + delta) };
      try {
        localStorage.setItem(POE2_LOCAL_STOCK_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const recipeByCombo = useMemo(() => {
    const map = new Map<string, AnointRecipeEntry>();
    for (const r of recipes) {
      map.set(buildAnointRecipeKey(r.recipe), r);
    }
    return map;
  }, [recipes]);

  const exactMatch = useMemo(() => {
    if (picked.length !== 3) return null;
    return recipeByCombo.get(buildAnointRecipeKey(picked)) || null;
  }, [picked, recipeByCombo]);

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes
      .filter((r) => {
        if (onlyCraftable && !canCraftRecipe(r.recipe)) return false;
        if (picked.length > 0 && picked.length < 3) {
          const remaining = r.recipe.map((x) => x.toLowerCase());
          for (const p of picked) {
            const idx = remaining.indexOf(p.toLowerCase());
            if (idx === -1) return false;
            remaining.splice(idx, 1);
          }
        }
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.stats.some((s) => s.toLowerCase().includes(q)) ||
          r.recipe.some((o) => o.toLowerCase().includes(q))
        );
      })
      .slice(0, 60);
  }, [recipes, query, picked, onlyCraftable, poe2Owned, poe1OilStock]);

  const normalizeIngName = (raw: string): string => {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    if (selectedGame === 'poe2' && !/^distilled\s+/i.test(trimmed)) {
      return `Distilled ${trimmed}`;
    }
    return trimmed;
  };

  const badgeColorFor = (name: string): string => {
    const norm = normalizeIngName(name);
    const found = palette.find((p) => p.name.toLowerCase() === norm.toLowerCase());
    return found?.color || 'border-slate-700 bg-slate-900 text-slate-200';
  };

  const iconUrlFor = (name: string): string => {
    const norm = normalizeIngName(name);
    const found = palette.find((p) => p.name.toLowerCase() === norm.toLowerCase());
    if (found?.icon) return found.icon;
    const compact = norm.replace(/\s+/g, '');
    return selectedGame === 'poe2'
      ? `https://cdn.poe2db.tw/image/Art/2DItems/Currency/DistilledEmotions/${compact}.webp`
      : `https://web.poecdn.com/image/Art/2DItems/Currency/Oils/${compact}.png`;
  };

  return (
    <div className="w-full space-y-5 pb-16 font-sans text-slate-200">
      {/* Header */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0e1320] via-amber-950/20 to-[#0e1320] shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-amber-400">
            <Droplets className="w-4 h-4" />
            <span>{selectedGame === 'poe2' ? 'PoE 2 Delirium Instilling' : 'PoE 1 Cassia Blight Anoints'}</span>
            {sourceLabel && (
              <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[10px] text-slate-300 normal-case">
                {sourceLabel}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
            {selectedGame === 'poe2' ? 'Distilled Emotion Instill Calculator' : 'Blight Oil Anoint Calculator'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Type any passive skill or stat to see the exact 3 {ingredientLabel} you need, or click 3 {ingredientLabel} below to see what passive skill they make.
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
            PoE 1 (Oils)
          </button>
          <button
            type="button"
            onClick={() => onSelectGame?.('poe2')}
            className={`px-3 py-1.5 rounded-lg cursor-pointer ${
              selectedGame === 'poe2' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            PoE 2 (Emotions)
          </button>
        </div>
      </div>

      {/* PoE 2 Stash API Notice */}
      {selectedGame === 'poe2' && (
        <div className="p-3.5 rounded-xl border border-cyan-500/35 bg-cyan-950/20 flex items-start gap-2.5 text-xs text-cyan-100">
          <AlertTriangle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-cyan-200">PoE 2 Stash Auto-Sync Notice:</strong> Grinding Gear Games has not opened the live PoE 2 Stash API yet. You can tap <strong>+ / -</strong> on any Distilled Emotion below to track what you own locally and filter craftable anoints right now!
          </div>
        </div>
      )}

      {/* Interactive 3-Slot Reverse Anoint Builder */}
      <section className="rounded-2xl border border-slate-800 bg-[#0d1220] p-4 sm:p-5 space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>Pick 3 {ingredientLabel} ({picked.length}/3)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyCraftable((v) => !v)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono inline-flex items-center gap-1.5 cursor-pointer ${
                onlyCraftable
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Only What I Own</span>
            </button>
            {picked.length > 0 && (
              <button
                type="button"
                onClick={() => setPicked([])}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-mono text-slate-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Selected 3 Slots */}
        <div className="grid grid-cols-3 gap-2 max-w-xl">
          {[0, 1, 2].map((slotIdx) => {
            const val = picked[slotIdx];
            return (
              <button
                key={slotIdx}
                type="button"
                onClick={() => val && setPicked((prev) => prev.filter((_, i) => i !== slotIdx))}
                className={`h-12 rounded-xl border px-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  val
                    ? `${badgeColorFor(val)} cursor-pointer`
                    : 'border-dashed border-slate-700 bg-slate-950/60 text-slate-500'
                }`}
              >
                {val ? (
                  <>
                    <img src={iconUrlFor(val)} alt={val} className="w-6 h-6 object-contain shrink-0" loading="lazy" />
                    <span className="truncate">{val} ×</span>
                  </>
                ) : (
                  `Slot ${slotIdx + 1}`
                )}
              </button>
            );
          })}
        </div>

        {/* Exact Match Result Banner */}
        {picked.length === 3 && (
          <div
            className={`p-4 rounded-xl border ${
              exactMatch
                ? 'border-emerald-500/45 bg-emerald-950/20'
                : 'border-amber-500/40 bg-amber-950/20'
            }`}
          >
            {exactMatch ? (
              <div className="flex items-start gap-3">
                <NotableArtworkBadge
                  name={exactMatch.name}
                  iconPath={exactMatch.icon}
                  game={selectedGame}
                  treeGraph={treeGraph}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold text-emerald-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{exactMatch.name}</span>
                    </div>
                    <a
                      href={buildPoeWikiUrl(exactMatch.name, selectedGame)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
                    >
                      <span>Wiki</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {exactMatch.stats.map((st, idx) => (
                    <div key={idx} className="text-xs text-slate-200">
                      • {st}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-xs text-amber-200">
                No passive notable matches that exact 3-ingredient combination in the current {selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'} tree.
              </div>
            )}
          </div>
        )}

        {/* Ingredient Palette */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {palette.map((ing) => {
            const owned = getOwnedCount(ing.name);
            return (
              <div
                key={ing.name}
                className={`rounded-xl border p-2 flex flex-col justify-between gap-1.5 ${ing.color}`}
              >
                <button
                  type="button"
                  onClick={() => setPicked((prev) => (prev.length < 3 ? [...prev, ing.name] : prev))}
                  className="flex items-center gap-2 text-left text-[11px] font-bold leading-tight cursor-pointer hover:underline"
                >
                  <img src={ing.icon} alt={ing.name} className="w-7 h-7 object-contain shrink-0 drop-shadow" loading="lazy" />
                  <span>{ing.name}</span>
                </button>
                <div className="flex items-center justify-between text-[10px] font-mono opacity-85">
                  <span>Owned: {owned}</span>
                  {selectedGame === 'poe2' && (
                    <span className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => bumpPoe2Stock(ing.name, -1)}
                        className="px-1 rounded bg-slate-950/60 hover:bg-slate-900 cursor-pointer"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => bumpPoe2Stock(ing.name, 1)}
                        className="px-1 rounded bg-slate-950/60 hover:bg-slate-900 cursor-pointer"
                      >
                        +
                      </button>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Search Bar & Forward Lookup Results */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/70 p-4 rounded-2xl border border-slate-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search notable name, stat (e.g. Reservation, Life, Suppression, Spirit), or ${ingredientLabel}...`}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
        <div className="text-[11px] font-mono text-slate-400 shrink-0">
          {loading ? 'Loading official recipes...' : `${recipes.length.toLocaleString()} total recipes`}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-950/25 text-xs text-rose-200 flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => void loadRecipes(selectedGame)}
            className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-100 inline-flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!loading && !errorMsg && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredRecipes.map((r) => {
            const craftable = canCraftRecipe(r.recipe);
            return (
              <div
                key={`${r.id}-${r.name}`}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                  craftable
                    ? 'border-emerald-500/40 bg-emerald-950/10'
                    : 'border-slate-800 bg-[#0d1220]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start gap-2.5">
                    <NotableArtworkBadge
                      name={r.name}
                      iconPath={r.icon}
                      game={selectedGame}
                      treeGraph={treeGraph}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <a
                          href={buildPoeWikiUrl(r.name, selectedGame)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-bold text-amber-200 hover:text-amber-100 inline-flex items-center gap-1"
                        >
                          <span>{r.name}</span>
                          <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                        </a>
                        {craftable && (
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 shrink-0">
                            Can Craft
                          </span>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        {r.stats.map((st, idx) => (
                          <div key={idx} className="text-[11px] text-slate-300 leading-snug">
                            {st}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
                  {r.recipe.map((ing, idx) => (
                    <span
                      key={`${ing}-${idx}`}
                      className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono font-bold inline-flex items-center gap-1 ${badgeColorFor(ing)}`}
                    >
                      <img src={iconUrlFor(ing)} alt={ing} className="w-4 h-4 object-contain shrink-0" loading="lazy" />
                      <span>{ing}</span>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
