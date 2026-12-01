import React, { useEffect, useMemo, useState } from 'react';
import {
  Hammer,
  Sparkles,
  RotateCcw,
  Undo2,
  Share2,
  ThumbsUp,
  Trash2,
  Play,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Layers,
  Flame,
  Search,
  ExternalLink
} from 'lucide-react';
import type { UserAccount } from '../../types';
import {
  POE1_BASES,
  POE2_BASES,
  createInitialCraftState,
  applyCraftAction,
  type CraftedItemState,
  type CraftAction,
  type Poe2OmenId
} from '../../utils/craftingSimEngine';

interface CommunityCraftRecord {
  id: string;
  game: 'poe1' | 'poe2';
  title: string;
  author: string;
  baseId: string;
  baseName: string;
  ilvl: number;
  summary: string;
  mods: string[];
  steps: Array<{ step: number; action: string; detail: string; omenUsed?: string }>;
  currencySpent: Record<string, number>;
  votes: number;
  createdAt: string;
  isCurated?: boolean;
}

const CURATED_STARTER_CRAFTS: CommunityCraftRecord[] = [
  {
    id: 'curated_poe1_suppress_chest',
    game: 'poe1',
    title: 'SSF T1 Suppress + High Life Body Armour',
    author: 'ExileSSF',
    baseId: 'poe1_necrotic_armour',
    baseName: 'Necrotic Armour',
    ilvl: 86,
    summary: 'Spam Deafening Essence of Greed until T1/T2 Spell Suppression + open suffix, lock Prefixes if needed, then benchcraft final resistance.',
    mods: ['+128 to maximum Life', '+14% chance to Suppress Spell Damage', '+44% to Chaos Resistance', '84% increased Armour, Evasion and Energy Shield'],
    steps: [
      { step: 1, action: 'Essence of Greed (Life)', detail: 'Guarantees T1 Life while rolling for T1/T2 Spell Suppression' },
      { step: 2, action: 'Crafting Bench', detail: 'Craft Prefixes Cannot Be Changed if Suffixes need a clean reroll' },
      { step: 3, action: 'Harvest: Reforge Chaos', detail: 'Guarantees Chaos Resistance while keeping your Life prefixes' },
      { step: 4, action: 'Crafting Bench', detail: 'Finish open slot with needed Elemental Resistance or % Life' }
    ],
    currencySpent: { 'Essence of Greed (Life)': 14, 'Divine Orb (Metamod)': 1, 'Harvest: Reforge Chaos': 1, Benchcraft: 1 },
    votes: 42,
    createdAt: '2026-11-30T00:00:00Z',
    isCurated: true
  },
  {
    id: 'curated_poe1_amethyst_ring',
    game: 'poe1',
    title: 'SSF Chaos-Capped Amethyst Ring',
    author: 'ExileSSF',
    baseId: 'poe1_amethyst_ring',
    baseName: 'Amethyst Ring',
    ilvl: 84,
    summary: 'Harvest Reforge Chaos on an iLvl 84+ Amethyst Ring for double Chaos Res + open prefix for Life benchcraft.',
    mods: ['+34% to Chaos Resistance', '+46% to Fire Resistance', '+42% to Lightning Resistance', '+65 to maximum Life (Crafted)'],
    steps: [
      { step: 1, action: 'Orb of Alchemy', detail: 'Make the iLvl 84+ Amethyst Ring Rare' },
      { step: 2, action: 'Harvest: Reforge Chaos', detail: 'Repeat until T1/T2 Chaos Res + 2 good Elemental Res suffixes' },
      { step: 3, action: 'Crafting Bench', detail: 'Benchcraft +65 to maximum Life on open prefix' }
    ],
    currencySpent: { 'Orb of Alchemy': 1, 'Harvest: Reforge Chaos': 8, Benchcraft: 1 },
    votes: 31,
    createdAt: '2026-11-30T00:00:00Z',
    isCurated: true
  },
  {
    id: 'curated_poe2_spirit_amulet',
    game: 'poe2',
    title: 'PoE 2 Spirit + Life + Triple Res Solar Amulet',
    author: 'ExileSSF',
    baseId: 'poe2_solar_amulet',
    baseName: 'Solar Amulet',
    ilvl: 82,
    summary: 'Start with Essence of Body on a Normal Solar Amulet, Regal for Rare, then use Omen of Sinistral/Dextral Exaltation and Omen of Whittling to target clean Spirit & Res.',
    mods: ['+46 to Spirit', '+118 to maximum Life', '+44% to Fire Resistance', '+41% to Cold Resistance'],
    steps: [
      { step: 1, action: 'Essence of Body (Life)', detail: 'Upgrade Normal Solar Amulet → Magic with guaranteed high Life' },
      { step: 2, action: 'Orb of Augmentation', detail: 'Add a second Magic affix (looking for Res or Spirit)' },
      { step: 3, action: 'Regal Orb', detail: 'Upgrade to Rare' },
      { step: 4, action: 'Exalted Orb', detail: 'Toggle Omen of Sinistral Exaltation to target Spirit Prefix', omenUsed: 'Omen of Sinistral Exaltation' },
      { step: 5, action: 'Chaos Orb (PoE 2)', detail: 'Use Omen of Whittling to strip the lowest-iLvl bad mod and roll higher', omenUsed: 'Omen of Whittling' }
    ],
    currencySpent: { 'Essence of Body (Life)': 1, 'Orb of Augmentation': 1, 'Regal Orb': 1, 'Exalted Orb': 2, 'Omen of Sinistral Exaltation': 1, 'Omen of Whittling': 1, 'Chaos Orb': 1 },
    votes: 38,
    createdAt: '2026-11-30T00:00:00Z',
    isCurated: true
  },
  {
    id: 'curated_poe2_hexer_robe',
    game: 'poe2',
    title: 'PoE 2 High-ES + Spirit Expert Hexer\'s Robe',
    author: 'ExileSSF',
    baseId: 'poe2_expert_hexer_robe',
    baseName: 'Expert Hexer\'s Robe',
    ilvl: 84,
    summary: 'Essence of the Mind into Augmentation + Regal, then Sinistral Exaltation slams for flat ES, % ES, and Spirit prefixes.',
    mods: ['+88 to maximum Energy Shield', '104% increased Armour, Evasion and Energy Shield', '+45 to Spirit', '+43% to Lightning Resistance'],
    steps: [
      { step: 1, action: 'Essence of the Mind (ES/Mana)', detail: 'Upgrade Normal base → Magic with guaranteed Energy Shield' },
      { step: 2, action: 'Regal Orb', detail: 'Upgrade to Rare' },
      { step: 3, action: 'Exalted Orb', detail: 'Use Omen of Sinistral Exaltation to fill ES & Spirit prefixes', omenUsed: 'Omen of Sinistral Exaltation' },
      { step: 4, action: 'Exalted Orb', detail: 'Use Omen of Dextral Exaltation to finish Resist suffixes', omenUsed: 'Omen of Dextral Exaltation' }
    ],
    currencySpent: { 'Essence of the Mind (ES/Mana)': 1, 'Regal Orb': 1, 'Exalted Orb': 3, 'Omen of Sinistral Exaltation': 1, 'Omen of Dextral Exaltation': 1 },
    votes: 27,
    createdAt: '2026-11-30T00:00:00Z',
    isCurated: true
  }
];

interface CraftingSimulatorViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

export const CraftingSimulatorView: React.FC<CraftingSimulatorViewProps> = ({
  selectedGame,
  onSelectGame,
  userAccount
}) => {
  const [subTab, setSubTab] = useState<'simulator' | 'community'>('simulator');
  const [item, setItem] = useState<CraftedItemState>(() => createInitialCraftState(selectedGame));
  const [undoStack, setUndoStack] = useState<CraftedItemState[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ type: 'error' | 'ok'; text: string } | null>(null);
  const [replayGuide, setReplayGuide] = useState<CommunityCraftRecord | null>(null);

  // Community Crafts state
  const [communityCrafts, setCommunityCrafts] = useState<CommunityCraftRecord[]>([]);
  const [loadingCommunity, setLoadingCommunity] = useState(false);
  const [communitySearch, setCommunitySearch] = useState('');
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [publishTitle, setPublishTitle] = useState('');
  const [publishSummary, setPublishSummary] = useState('');
  const [publishing, setPublishing] = useState(false);

  const bases = selectedGame === 'poe2' ? POE2_BASES : POE1_BASES;

  // Reset simulator cleanly when switching games
  useEffect(() => {
    setItem(createInitialCraftState(selectedGame));
    setUndoStack([]);
    setStatusMsg(null);
    setReplayGuide(null);
  }, [selectedGame]);

  const loadCommunityCrafts = async (game: 'poe1' | 'poe2') => {
    setLoadingCommunity(true);
    try {
      const res = await fetch(`/api/tools/community-crafts?game=${game}`);
      const json: any = await res.json();
      if (res.ok && json?.status === 'ok' && Array.isArray(json.crafts)) {
        setCommunityCrafts(json.crafts);
      } else {
        setCommunityCrafts([]);
      }
    } catch {
      setCommunityCrafts([]);
    } finally {
      setLoadingCommunity(false);
    }
  };

  useEffect(() => {
    void loadCommunityCrafts(selectedGame);
  }, [selectedGame]);

  const runAction = (action: CraftAction) => {
    const res = applyCraftAction(item, action);
    if (res.error) {
      setStatusMsg({ type: 'error', text: res.error });
      return;
    }
    setUndoStack((prev) => [...prev.slice(-24), item]);
    setItem(res.next);
    setStatusMsg(null);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setItem(prev);
    setStatusMsg({ type: 'ok', text: 'Reverted last crafting step.' });
  };

  const handleReset = (newBaseId?: string, newIlvl?: number) => {
    setUndoStack([]);
    setItem(createInitialCraftState(selectedGame, newBaseId || item.base.id, newIlvl ?? item.ilvl));
    setStatusMsg(null);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publishTitle.trim()) return;
    setPublishing(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/tools/community-crafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          game: selectedGame,
          title: publishTitle.trim(),
          baseId: item.base.id,
          baseName: item.base.name,
          ilvl: item.ilvl,
          summary: publishSummary.trim() || `Simulated ${item.base.name} craft in ${item.history.length} steps.`,
          mods: item.mods.map((m) => m.text),
          steps: item.history,
          currencySpent: item.currencySpent
        })
      });
      const json: any = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: json?.error || 'Could not publish craft (sign in required).' });
      } else {
        setPublishTitle('');
        setPublishSummary('');
        setShowPublishForm(false);
        setStatusMsg({ type: 'ok', text: 'Published to Community Crafts!' });
        await loadCommunityCrafts(selectedGame);
        setSubTab('community');
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error publishing craft.' });
    } finally {
      setPublishing(false);
    }
  };

  const handleVote = async (craftId: string) => {
    try {
      const res = await fetch('/api/tools/community-crafts/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: craftId })
      });
      if (res.ok) {
        setCommunityCrafts((prev) =>
          prev.map((c) => (c.id === craftId ? { ...c, votes: c.votes + 1 } : c))
        );
      } else {
        const json: any = await res.json();
        setStatusMsg({ type: 'error', text: json?.error || 'Sign in to upvote crafts.' });
      }
    } catch {}
  };

  const handleDeleteCraft = async (craftId: string) => {
    try {
      const res = await fetch('/api/tools/community-crafts', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: craftId })
      });
      if (res.ok) {
        setCommunityCrafts((prev) => prev.filter((c) => c.id !== craftId));
      }
    } catch {}
  };

  const loadReplayIntoSimulator = (craft: CommunityCraftRecord) => {
    setItem(createInitialCraftState(selectedGame, craft.baseId, craft.ilvl));
    setUndoStack([]);
    setReplayGuide(craft);
    setSubTab('simulator');
    setStatusMsg({ type: 'ok', text: `Loaded "${craft.title}" base (${craft.baseName}, iLvl ${craft.ilvl}) for step-by-step replay.` });
  };

  const allCommunityList = useMemo(() => {
    const curated = CURATED_STARTER_CRAFTS.filter((c) => c.game === selectedGame);
    const merged = [...communityCrafts, ...curated];
    const q = communitySearch.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.baseName.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.mods.some((m) => m.toLowerCase().includes(q))
    );
  }, [communityCrafts, selectedGame, communitySearch]);

  const prefixes = item.mods.filter((m) => m.affix === 'prefix');
  const suffixes = item.mods.filter((m) => m.affix === 'suffix');
  const maxPerSide = item.rarity === 'magic' ? 1 : 3;

  const frameStyle = item.corrupted
    ? 'border-rose-500/70 bg-rose-950/15'
    : item.rarity === 'rare'
    ? 'border-amber-400/70 bg-amber-950/15'
    : item.rarity === 'magic'
    ? 'border-sky-400/70 bg-sky-950/15'
    : 'border-slate-600/70 bg-slate-900/70';

  const titleColor = item.corrupted
    ? 'text-rose-300'
    : item.rarity === 'rare'
    ? 'text-amber-300'
    : item.rarity === 'magic'
    ? 'text-sky-300'
    : 'text-slate-200';

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-[#0e1526] via-[#131b31] to-[#1a1326] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-300">
              <Hammer className="w-3.5 h-3.5" />
              <span>{selectedGame === 'poe2' ? 'PoE 2 Omen & Essence Crafting Sandbox' : 'PoE 1 SSF Crafting Sandbox'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {selectedGame === 'poe2' ? 'PoE 2 Crafting Simulator & Community Crafts' : 'PoE 1 Crafting Simulator & Community Crafts'}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {selectedGame === 'poe2'
                ? 'Practice true Path of Exile 2 crafting risk-free: Transmute, Aug, Regal, Exalt slams, PoE 2 Chaos (remove 1 + add 1), PoE 2 Essences, and active Omens (Sinistral/Dextral Exaltation, Whittling, Erasure).'
                : 'Practice Path of Exile 1 SSF crafting risk-free: Alt/Aug/Regal, Deafening Essences, Harvest Reforges, and Crafting Bench Metamods (Prefixes/Suffixes Cannot Be Changed) with full currency tracking.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
            <a
              href={`https://beta.craftofexile.com/?game=${selectedGame}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl border border-amber-500/40 bg-amber-950/25 hover:bg-amber-900/40 text-xs font-bold text-amber-200 inline-flex items-center gap-1.5 transition-colors"
              title="Open Craft of Exile for full datamined mod-weight odds, Fossils, and Recombinator simulations"
            >
              <span>Craft of Exile ({selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'})</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            {onSelectGame && (
              <div className="inline-flex rounded-xl border border-slate-700/80 bg-slate-950/80 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => onSelectGame('poe1')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    selectedGame === 'poe1' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  PoE 1 Crafting
                </button>
                <button
                  type="button"
                  onClick={() => onSelectGame('poe2')}
                  className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    selectedGame === 'poe2' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  PoE 2 Crafting
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/75 p-1.5 rounded-2xl border border-slate-800 text-xs font-bold">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('simulator')}
            className={`px-3.5 py-2 rounded-xl cursor-pointer inline-flex items-center gap-1.5 ${
              subTab === 'simulator' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            <span>Interactive Simulator</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('community')}
            className={`px-3.5 py-2 rounded-xl cursor-pointer inline-flex items-center gap-1.5 ${
              subTab === 'community' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Community Crafts ({allCommunityList.length})</span>
          </button>
        </div>

        {subTab === 'simulator' && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 hover:text-white disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => handleReset()}
              className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Base</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPublishForm((v) => !v)}
              disabled={item.history.length === 0}
              className="px-3 py-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Publish Craft</span>
            </button>
          </div>
        )}
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            statusMsg.type === 'error'
              ? 'border-rose-500/40 bg-rose-950/25 text-rose-200'
              : 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
          }`}
        >
          {statusMsg.type === 'error' ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Publish Form Drawer */}
      {subTab === 'simulator' && showPublishForm && (
        <form
          onSubmit={handlePublish}
          className="p-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/15 space-y-3"
        >
          <div className="text-xs font-bold text-emerald-200">
            Publish This Craft to Community Crafts ({selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={publishTitle}
              onChange={(e) => setPublishTitle(e.target.value)}
              placeholder="Craft title (e.g. SSF T1 Suppress Necrotic Armour)"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
            <input
              type="text"
              value={publishSummary}
              onChange={(e) => setPublishSummary(e.target.value)}
              placeholder="Short tip or why this craft works for SSF..."
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>
              {userAccount?.rootHandle || userAccount?.displayName
                ? `Publishing as @${userAccount.rootHandle || userAccount.displayName}`
                : 'Sign in to publish to the shared Community Crafts board.'}
            </span>
            <button
              type="submit"
              disabled={publishing}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
            >
              {publishing ? 'Publishing...' : 'Save & Share'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: INTERACTIVE SIMULATOR */}
      {subTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Base Selector & Live Item Frame */}
          <div className="lg:col-span-5 space-y-4">
            {/* Base & iLvl Controls */}
            <div className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Base Item</label>
                  <select
                    value={item.base.id}
                    onChange={(e) => handleReset(e.target.value, item.ilvl)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100"
                  >
                    {bases.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.slot})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Item Level</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={item.ilvl}
                    onChange={(e) => handleReset(item.base.id, Number(e.target.value) || 85)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 font-mono"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[75, 82, 84, 86].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => handleReset(item.base.id, lv)}
                    className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono cursor-pointer ${
                      item.ilvl === lv
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    iLvl {lv}
                  </button>
                ))}
              </div>
            </div>

            {/* Authentic PoE Item Frame */}
            <div className={`p-5 rounded-2xl border-2 shadow-xl space-y-3 ${frameStyle}`}>
              <div className="text-center border-b border-slate-700/60 pb-3">
                <div className={`text-base font-black tracking-wide ${titleColor}`}>{item.base.name}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                  {item.rarity.toUpperCase()} • iLvl {item.ilvl} • {item.base.slot.toUpperCase()}
                  {item.corrupted && <span className="ml-2 text-rose-400 font-bold">CORRUPTED</span>}
                </div>
              </div>

              {(item.base.implicit || item.corruptImplicit) && (
                <div className="text-center text-xs text-sky-200 border-b border-slate-700/60 pb-2.5 space-y-0.5">
                  {item.corruptImplicit && <div className="text-rose-300 font-semibold">{item.corruptImplicit}</div>}
                  {item.base.implicit && <div>{item.base.implicit}</div>}
                </div>
              )}

              {/* Prefixes */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  <span>Prefixes ({prefixes.length}/{item.rarity === 'normal' ? 0 : maxPerSide})</span>
                  <span>{item.rarity === 'normal' ? 'Normal Item' : `${Math.max(0, maxPerSide - prefixes.length)} Open`}</span>
                </div>
                {prefixes.length === 0 ? (
                  <div className="text-[11px] italic text-slate-500">No prefixes rolled</div>
                ) : (
                  prefixes.map((m) => (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs ${
                        m.isCrafted
                          ? 'bg-sky-950/50 border border-sky-400/40 text-sky-200'
                          : 'bg-slate-950/70 border border-slate-800 text-indigo-100'
                      }`}
                    >
                      <span>{m.text}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300 shrink-0">
                        {m.isCrafted ? 'Crafted' : `P·T${m.tier}`}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Suffixes */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800/70">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  <span>Suffixes ({suffixes.length}/{item.rarity === 'normal' ? 0 : maxPerSide})</span>
                  <span>{item.rarity === 'normal' ? 'Normal Item' : `${Math.max(0, maxPerSide - suffixes.length)} Open`}</span>
                </div>
                {suffixes.length === 0 ? (
                  <div className="text-[11px] italic text-slate-500">No suffixes rolled</div>
                ) : (
                  suffixes.map((m) => (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs ${
                        m.isCrafted
                          ? 'bg-sky-950/50 border border-sky-400/40 text-sky-200'
                          : 'bg-slate-950/70 border border-slate-800 text-emerald-100'
                      }`}
                    >
                      <span>{m.text}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300 shrink-0">
                        {m.isCrafted ? 'Crafted' : `S·T${m.tier}`}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {selectedGame === 'poe2' && item.activeOmen !== 'none' && (
                <div className="p-2 rounded-xl bg-fuchsia-950/40 border border-fuchsia-400/50 text-[11px] font-mono text-fuchsia-200 text-center">
                  Active Omen Armed: <strong>{item.activeOmen.replace(/_/g, ' ').toUpperCase()}</strong>
                </div>
              )}
            </div>

            {/* Loaded Replay Guide (if any) */}
            {replayGuide && (
              <div className="p-4 rounded-2xl border border-indigo-500/40 bg-indigo-950/20 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-indigo-200">Replay Guide: {replayGuide.title}</div>
                  <button
                    type="button"
                    onClick={() => setReplayGuide(null)}
                    className="text-[10px] font-mono text-slate-400 hover:text-white cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
                <ol className="space-y-1 text-[11px] text-slate-300 list-decimal list-inside">
                  {replayGuide.steps.map((st, idx) => (
                    <li key={idx}>
                      <strong className="text-amber-200">{st.action}:</strong> {st.detail}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {/* Right Column: Currency & Methods Workbench + Ledger/History */}
          <div className="lg:col-span-7 space-y-4">
            {/* Core Orbs */}
            <div className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] space-y-3">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>{selectedGame === 'poe2' ? 'PoE 2 Currency Orbs' : 'PoE 1 Currency Orbs'}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {[
                  { label: 'Transmute', action: { type: 'transmute' as const }, tone: 'border-sky-500/40 bg-sky-950/25 text-sky-200' },
                  ...(selectedGame === 'poe1'
                    ? [{ label: 'Alteration', action: { type: 'alteration' as const }, tone: 'border-sky-400/40 bg-sky-950/35 text-sky-100' }]
                    : []),
                  { label: 'Augmentation', action: { type: 'augmentation' as const }, tone: 'border-cyan-500/40 bg-cyan-950/25 text-cyan-200' },
                  { label: 'Regal Orb', action: { type: 'regal' as const }, tone: 'border-amber-500/50 bg-amber-950/25 text-amber-200' },
                  { label: 'Alchemy', action: { type: 'alchemy' as const }, tone: 'border-yellow-500/50 bg-yellow-950/25 text-yellow-200' },
                  {
                    label: selectedGame === 'poe2' ? 'Chaos (-1/+1)' : 'Chaos Reroll',
                    action: { type: 'chaos' as const },
                    tone: 'border-orange-500/50 bg-orange-950/25 text-orange-200'
                  },
                  { label: 'Exalted Slam', action: { type: 'exalt' as const }, tone: 'border-amber-400/60 bg-amber-900/30 text-amber-100' },
                  { label: 'Annulment', action: { type: 'annul' as const }, tone: 'border-rose-500/50 bg-rose-950/25 text-rose-200' },
                  ...(selectedGame === 'poe1'
                    ? [{ label: 'Scouring', action: { type: 'scour' as const }, tone: 'border-slate-500/50 bg-slate-900 text-slate-200' }]
                    : []),
                  { label: 'Divine Orb', action: { type: 'divine' as const }, tone: 'border-indigo-400/60 bg-indigo-950/30 text-indigo-100' },
                  { label: 'Vaal Orb', action: { type: 'vaal' as const }, tone: 'border-red-500/60 bg-red-950/35 text-red-200' }
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => runAction(btn.action)}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer hover:brightness-125 transition-all ${btn.tone}`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* PoE 2 Omens OR PoE 1 Harvest + Bench */}
            {selectedGame === 'poe2' ? (
              <>
                <div className="p-4 rounded-2xl border border-fuchsia-500/30 bg-[#0d1220] space-y-2.5">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-fuchsia-300">
                    PoE 2 Ritual Omens (Arm before Exalt / Chaos / Annul)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'sinistral_exaltation', label: 'Sinistral Exaltation', desc: 'Next Exalt adds a Prefix' },
                        { id: 'dextral_exaltation', label: 'Dextral Exaltation', desc: 'Next Exalt adds a Suffix' },
                        { id: 'whittling', label: 'Omen of Whittling', desc: 'Next Chaos removes lowest-iLvl mod' },
                        { id: 'sinistral_erasure', label: 'Sinistral Erasure', desc: 'Next Annul removes a Prefix' },
                        { id: 'dextral_erasure', label: 'Dextral Erasure', desc: 'Next Annul removes a Suffix' }
                      ] as Array<{ id: Poe2OmenId; label: string; desc: string }>
                    ).map((om) => {
                      const active = item.activeOmen === om.id;
                      return (
                        <button
                          key={om.id}
                          type="button"
                          onClick={() => runAction({ type: 'set_omen', omen: active ? 'none' : om.id })}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                            active
                              ? 'border-fuchsia-400 bg-fuchsia-950/40 text-fuchsia-100'
                              : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-fuchsia-500/40'
                          }`}
                        >
                          <div className="text-xs font-bold">{om.label}</div>
                          <div className="text-[10px] text-slate-400">{om.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] space-y-2.5">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                    PoE 2 Essences (Normal → Magic or Magic → Rare with Guaranteed Mod)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Essence of Body (Life)', tag: 'life' },
                      { label: 'Essence of the Mind (ES)', tag: 'es' },
                      { label: 'Essence of Flames (Fire)', tag: 'fire' },
                      { label: 'Essence of Ice (Cold)', tag: 'cold' },
                      { label: 'Essence of Electricity (Light)', tag: 'lightning' },
                      { label: 'Essence of Haste (Speed)', tag: 'speed' }
                    ].map((ess) => (
                      <button
                        key={ess.label}
                        type="button"
                        onClick={() => runAction({ type: 'essence', label: ess.label, tag: ess.tag })}
                        className="px-3 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-950/20 text-cyan-200 text-xs font-bold hover:brightness-125 cursor-pointer"
                      >
                        {ess.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] space-y-2.5">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                    Deafening Essences (Guaranteed T1 Mod)
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Essence of Greed (Life)', tag: 'life' },
                      { label: 'Essence of Woe (ES)', tag: 'es' },
                      { label: 'Essence of Zeal (Speed)', tag: 'speed' },
                      { label: 'Essence of Envy (Chaos)', tag: 'chaos' },
                      { label: 'Essence of Wrath (Ele)', tag: 'elemental' }
                    ].map((ess) => (
                      <button
                        key={ess.label}
                        type="button"
                        onClick={() => runAction({ type: 'essence', label: ess.label, tag: ess.tag })}
                        className="px-3 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-950/20 text-cyan-200 text-xs font-bold hover:brightness-125 cursor-pointer"
                      >
                        {ess.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] space-y-2.5">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" />
                    <span>Harvest Reforges (Respects Locked Prefixes/Suffixes!)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Reforge Life', tag: 'life' },
                      { label: 'Reforge Defence', tag: 'defence' },
                      { label: 'Reforge Fire', tag: 'fire' },
                      { label: 'Reforge Cold', tag: 'cold' },
                      { label: 'Reforge Lightning', tag: 'lightning' },
                      { label: 'Reforge Chaos', tag: 'chaos' },
                      { label: 'Reforge Speed', tag: 'speed' },
                      { label: 'Reforge Crit', tag: 'crit' }
                    ].map((h) => (
                      <button
                        key={h.label}
                        type="button"
                        onClick={() => runAction({ type: 'harvest', label: `Harvest: ${h.label}`, tag: h.tag })}
                        className="px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-950/20 text-emerald-200 text-xs font-bold hover:brightness-125 cursor-pointer"
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] space-y-2.5">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Crafting Bench &amp; Metamods</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: '+65 Life (P)', affix: 'prefix' as const, text: '+65 to maximum Life', group: 'craft_life' },
                      { label: '+35% Fire & Cold Res (S)', affix: 'suffix' as const, text: '+35% to Fire and Cold Resistances', group: 'craft_res' },
                      { label: '+10% Spell Suppress (S)', affix: 'suffix' as const, text: '+10% chance to Suppress Spell Damage', group: 'craft_sup' },
                      { label: 'Prefixes Cannot Be Changed (S)', affix: 'suffix' as const, text: 'Prefixes Cannot Be Changed', group: 'prefixes_locked', isMetamod: true },
                      { label: 'Suffixes Cannot Be Changed (P)', affix: 'prefix' as const, text: 'Suffixes Cannot Be Changed', group: 'suffixes_locked', isMetamod: true }
                    ].map((b) => (
                      <button
                        key={b.label}
                        type="button"
                        onClick={() => runAction({ type: 'bench', ...b })}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer hover:brightness-125 ${
                          b.isMetamod
                            ? 'border-amber-400/50 bg-amber-950/25 text-amber-200'
                            : 'border-sky-500/40 bg-sky-950/20 text-sky-200'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => runAction({ type: 'remove_bench' })}
                      className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 text-xs font-bold hover:text-white cursor-pointer"
                    >
                      Remove Crafted Mod
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Currency Spent & Step History */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] space-y-2">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  Currency Spent ({Object.values(item.currencySpent).reduce((a, b) => a + b, 0)} total)
                </div>
                {Object.keys(item.currencySpent).length === 0 ? (
                  <div className="text-xs text-slate-500 italic">Click any orb or method above to start crafting.</div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(item.currencySpent).map(([name, qty]) => (
                      <span
                        key={name}
                        className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-amber-200"
                      >
                        {qty}× {name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl border border-slate-800 bg-[#0d1220] space-y-2 max-h-52 overflow-y-auto">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  Craft History ({item.history.length} steps)
                </div>
                {item.history.length === 0 ? (
                  <div className="text-xs text-slate-500 italic">No steps logged yet.</div>
                ) : (
                  <div className="space-y-1">
                    {[...item.history].reverse().map((h) => (
                      <div key={h.step} className="text-[11px] text-slate-300 border-b border-slate-800/60 pb-1">
                        <span className="font-mono text-slate-500 mr-1.5">#{h.step}</span>
                        <strong className="text-amber-200">{h.action}:</strong> {h.detail}
                        {h.omenUsed && <span className="ml-1 text-fuchsia-300">[{h.omenUsed}]</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMMUNITY CRAFTS SHOWCASE */}
      {subTab === 'community' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/70 p-4 rounded-2xl border border-slate-800">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={communitySearch}
                onChange={(e) => setCommunitySearch(e.target.value)}
                placeholder="Search Community Crafts by base item, title, or mod..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"
              />
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              {loadingCommunity ? 'Loading crafts...' : `${allCommunityList.length} ${selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'} craft guides`}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allCommunityList.map((craft) => {
              const accountHandle = String(userAccount?.rootHandle || userAccount?.displayName || '').toLowerCase();
              const canDelete =
                !craft.isCurated &&
                userAccount &&
                (userAccount.isAdmin || (accountHandle && accountHandle === craft.author.toLowerCase()));
              return (
                <div
                  key={craft.id}
                  className="p-5 rounded-2xl border border-slate-800 bg-[#0d1220] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-black text-amber-200">{craft.title}</h3>
                          {craft.isCurated && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/40 text-indigo-200">
                              SSF Starter Guide
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                          {craft.baseName} (iLvl {craft.ilvl}) • by @{craft.author}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!craft.isCurated && (
                          <button
                            type="button"
                            onClick={() => void handleVote(craft.id)}
                            className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono text-amber-200 hover:border-amber-400/60 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>{craft.votes}</span>
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteCraft(craft.id)}
                            className="p-1.5 rounded-lg bg-rose-950/30 border border-rose-500/40 text-rose-300 hover:bg-rose-900/50 cursor-pointer"
                            title="Delete craft"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{craft.summary}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {craft.mods.slice(0, 5).map((m, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-sky-200"
                        >
                          {m}
                        </span>
                      ))}
                    </div>

                    {craft.steps.length > 0 && (
                      <ol className="space-y-1 text-[11px] text-slate-300 list-decimal list-inside pt-2 border-t border-slate-800/70">
                        {craft.steps.slice(0, 6).map((st, idx) => (
                          <li key={idx}>
                            <strong className="text-amber-200">{st.action}:</strong> {st.detail}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
                    <div className="text-[10px] font-mono text-slate-400 truncate">
                      Cost: {Object.entries(craft.currencySpent).map(([k, v]) => `${v}× ${k}`).join(' · ') || 'Custom'}
                    </div>
                    <button
                      type="button"
                      onClick={() => loadReplayIntoSimulator(craft)}
                      className="px-3 py-1.5 rounded-xl bg-amber-600/90 hover:bg-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Load &amp; Replay</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
