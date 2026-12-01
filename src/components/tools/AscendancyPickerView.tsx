import React, { useEffect, useMemo, useState } from 'react';
import {
  Crown,
  Search,
  Sparkles,
  ExternalLink,
  Shield,
  Swords,
  Pencil,
  Save,
  RotateCcw,
  X
} from 'lucide-react';
import type { UserAccount } from '../../types';
import {
  POE1_ASCENDANCIES,
  POE2_ASCENDANCIES
} from '../../data/ascendancyData';
import { buildPoeWikiUrl } from '../assets/assetEngine';
import {
  fetchSiteOverrides,
  isAdminInlineEditEnabled,
  subscribeAdminInlineEdit,
  subscribeSiteOverrides,
  saveSiteOverride
} from '../../services/siteOverrides';

interface AscendancyOverride {
  headline?: string;
  ssfTip?: string;
  artworkUrl?: string;
}

function normalizeArtworkUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const imgurMatch = trimmed.match(/^https?:\/\/(?:www\.)?imgur\.com\/([a-zA-Z0-9]+)(?:\/)?$/i);
  if (imgurMatch) return `https://i.imgur.com/${imgurMatch[1]}.jpg`;
  return trimmed;
}

interface AscendancyPickerViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  onNavigate?: (tabId: string) => void;
  userAccount?: UserAccount | null;
}

export const AscendancyPickerView: React.FC<AscendancyPickerViewProps> = ({
  selectedGame,
  onSelectGame,
  onNavigate,
  userAccount
}) => {
  const isAdmin = Boolean(userAccount?.isAdmin);
  const [adminEditMode, setAdminEditMode] = useState<boolean>(isAdminInlineEditEnabled);
  const [overridesMap, setOverridesMap] = useState<Record<string, AscendancyOverride>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftHeadline, setDraftHeadline] = useState('');
  const [draftSsfTip, setDraftSsfTip] = useState('');
  const [draftArtworkUrl, setDraftArtworkUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [query, setQuery] = useState('');
  const [attrFilter, setAttrFilter] = useState<string>('All');

  useEffect(() => {
    const apply = (all: Record<string, any>) => {
      const map = all?.['ascendancy_overrides_v1'];
      if (map && typeof map === 'object') {
        setOverridesMap(map as Record<string, AscendancyOverride>);
      } else {
        setOverridesMap({});
      }
    };
    void fetchSiteOverrides().then(apply);
    const unsub1 = subscribeSiteOverrides(apply);
    const unsub2 = subscribeAdminInlineEdit(setAdminEditMode);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  useEffect(() => {
    if (!adminEditMode) setEditingId(null);
  }, [adminEditMode]);

  const list = selectedGame === 'poe2' ? POE2_ASCENDANCIES : POE1_ASCENDANCIES;

  const mergedList = useMemo(() => {
    return list.map((asc) => {
      const ov = overridesMap[asc.id];
      if (!ov) return asc;
      return {
        ...asc,
        headline: ov.headline || asc.headline,
        ssfTip: ov.ssfTip || asc.ssfTip,
        artworkUrl: ov.artworkUrl || asc.artworkUrl
      };
    });
  }, [list, overridesMap]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mergedList.filter((asc) => {
      if (attrFilter !== 'All' && asc.attribute !== attrFilter) return false;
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
  }, [mergedList, query, attrFilter]);

  const openCardEditor = (ascId: string, headline: string, ssfTip: string, artworkUrl: string) => {
    setEditingId(ascId);
    setDraftHeadline(headline);
    setDraftSsfTip(ssfTip);
    setDraftArtworkUrl(artworkUrl);
  };

  const handleSaveCard = async (ascId: string) => {
    setSaving(true);
    const nextMap: Record<string, AscendancyOverride> = {
      ...overridesMap,
      [ascId]: {
        headline: draftHeadline.trim() || undefined,
        ssfTip: draftSsfTip.trim() || undefined,
        artworkUrl: normalizeArtworkUrl(draftArtworkUrl) || undefined
      }
    };
    const ok = await saveSiteOverride('ascendancy_overrides_v1', nextMap);
    setSaving(false);
    if (ok) {
      setOverridesMap(nextMap);
      setEditingId(null);
    }
  };

  const handleResetCard = async (ascId: string) => {
    setSaving(true);
    const nextMap = { ...overridesMap };
    delete nextMap[ascId];
    const ok = await saveSiteOverride('ascendancy_overrides_v1', nextMap);
    setSaving(false);
    if (ok) {
      setOverridesMap(nextMap);
      setEditingId(null);
    }
  };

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
              Explore every {selectedGame === 'poe2' ? 'Path of Exile 2' : 'Path of Exile 1'} Ascendancy class with official artwork, top skills, and key defensive/offensive nodes.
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
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ascendancy, base class, skill (e.g. Spark, Boneshatter, Minion, Block)..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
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
              {/* Official Ascendancy Artwork Showcase */}
              <div className="relative h-52 sm:h-56 bg-gradient-to-b from-slate-950 via-[#0e1424] to-[#0d1220] overflow-hidden border-b border-slate-800/80 flex items-center justify-center p-3">
                <img
                  src={asc.artworkUrl}
                  alt={`${asc.name} (${asc.baseClass})`}
                  loading="lazy"
                  className={
                    selectedGame === 'poe1'
                      ? 'h-44 w-44 sm:h-48 sm:w-48 object-contain drop-shadow-[0_0_24px_rgba(245,158,11,0.28)]'
                      : 'h-36 w-36 sm:h-40 sm:w-40 rounded-full object-cover object-top ring-2 ring-cyan-400/45 shadow-[0_0_24px_rgba(34,211,238,0.28)]'
                  }
                />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-slate-700 text-slate-200">
                    {asc.baseClass} · {asc.attribute}
                  </span>
                </div>
                {isAdmin && adminEditMode && (
                  <button
                    type="button"
                    onClick={() =>
                      editingId === asc.id
                        ? setEditingId(null)
                        : openCardEditor(asc.id, asc.headline, asc.ssfTip, asc.artworkUrl)
                    }
                    className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-950/90 hover:bg-slate-900 border border-amber-400/50 text-amber-200 text-[10px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer shadow-lg"
                    title={`Edit ${asc.name} card`}
                  >
                    <Pencil className="w-3 h-3" />
                    <span>{editingId === asc.id ? 'Close' : 'Edit'}</span>
                  </button>
                )}
              </div>

              {isAdmin && adminEditMode && editingId === asc.id && (
                <div className="p-3.5 border-b border-amber-500/35 bg-slate-950/95 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold text-amber-300">
                    <span>Edit {asc.name} (Live)</span>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">Headline</label>
                    <input
                      type="text"
                      value={draftHeadline}
                      onChange={(e) => setDraftHeadline(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">SSF Tip</label>
                    <textarea
                      rows={2}
                      value={draftSsfTip}
                      onChange={(e) => setDraftSsfTip(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400">Artwork URL (Imgur supported)</label>
                    <input
                      type="url"
                      value={draftArtworkUrl}
                      onChange={(e) => setDraftArtworkUrl(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    {overridesMap[asc.id] ? (
                      <button
                        type="button"
                        onClick={() => void handleResetCard(asc.id)}
                        disabled={saving}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => void handleSaveCard(asc.id)}
                      disabled={saving}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Save className="w-3 h-3" />
                      <span>{saving ? 'Saving...' : 'Publish Live'}</span>
                    </button>
                  </div>
                </div>
              )}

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
                    <span>Top Skills</span>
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
