import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Search,
  ExternalLink,
  Flame,
  Hammer,
  Crown,
  ArrowRight,
  Layers,
  ShieldCheck,
  History,
  Calendar,
  RotateCcw,
  Save,
  Move,
  CheckCircle2,
  Maximize2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import type { UserAccount } from '../../types';
import {
  fetchSiteOverrides,
  isAdminInlineEditEnabled,
  saveSiteOverride,
  subscribeAdminInlineEdit,
  subscribeSiteOverrides
} from '../../services/siteOverrides';
import {
  getGroupedSeasonMechanics,
  getSeasonMechanicsForGame,
  type SeasonMechanicEntry,
  type SeasonStatus
} from '../../data/seasonMechanicsData';

interface ArtworkTransformOverride {
  url?: string;
  posX: number; // 0..100
  posY: number; // 0..100
  scale: number; // 80..220
  heightPx?: number; // 160..640
  layout?: 'left' | 'right' | 'top';
}

type SeasonArtworkOverridesMap = Record<string, ArtworkTransformOverride>;

const LOCAL_DRAFT_STORAGE_KEY = 'exile_ssf_season_artwork_overrides_v1';

function normalizeArtworkUrl(raw?: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/')) return trimmed;
  const imgurPage = trimmed.match(/^https?:\/\/(?:www\.)?imgur\.com\/([a-zA-Z0-9]{5,12})(?:\/)?$/i);
  if (imgurPage) return `https://i.imgur.com/${imgurPage[1]}.png`;
  const imgurDirect = trimmed.match(/^https?:\/\/i\.imgur\.com\/([a-zA-Z0-9]{5,12})$/i);
  if (imgurDirect) return `https://i.imgur.com/${imgurDirect[1]}.png`;
  return trimmed;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function readLocalDraftOverrides(): SeasonArtworkOverridesMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(LOCAL_DRAFT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

interface SeasonMechanicsViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  onNavigateTab?: (tabId: string) => void;
  userAccount?: UserAccount | null;
}

const STATUS_BADGE: Record<SeasonStatus, string> = {
  Current: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
  Core: 'bg-indigo-500/20 border-indigo-400/45 text-indigo-200',
  Reworked: 'bg-amber-500/20 border-amber-400/45 text-amber-200',
  Legacy: 'bg-slate-800/90 border-slate-600/60 text-slate-400',
  Upcoming: 'bg-cyan-500/20 border-cyan-400/45 text-cyan-200'
};

function readSeasonIdFromUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const sp = new URLSearchParams(window.location.search);
    return sp.get('season') || '';
  } catch {
    return '';
  }
}

/**
 * Direct mouse-driven interactive image canvas for Admin Edit Mode:
 * - Click & drag anywhere on the image to pan (reposition X/Y focal point)
 * - Scroll mouse wheel over the image to zoom in/out
 * - Drag the bottom-right corner handle to resize frame height & zoom with the mouse
 * Non-admins see a pure static image with zero controls.
 */
const EditableArtworkFrame: React.FC<{
  src: string;
  alt: string;
  override: ArtworkTransformOverride;
  editable: boolean;
  defaultHeightPx: number;
  className?: string;
  onChange: (patch: Partial<ArtworkTransformOverride>) => void;
  children?: React.ReactNode;
}> = ({ src, alt, override, editable, defaultHeightPx, className = '', onChange, children }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dragMode, setDragMode] = useState<'pan' | 'resize' | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    posX: number;
    posY: number;
    scale: number;
    heightPx: number;
    width: number;
    height: number;
  } | null>(null);

  const frameHeight = override.heightPx || defaultHeightPx;

  const handlePanPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!editable || e.button !== 0) return;
    // Don't hijack clicks on buttons/links/inputs inside the hero overlay
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, label, select')) return;
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      posX: override.posX,
      posY: override.posY,
      scale: override.scale,
      heightPx: frameHeight,
      width: rect?.width || 600,
      height: rect?.height || frameHeight
    };
    setDragMode('pan');
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!editable || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      posX: override.posX,
      posY: override.posY,
      scale: override.scale,
      heightPx: frameHeight,
      width: rect?.width || 600,
      height: rect?.height || frameHeight
    };
    setDragMode('resize');
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragMode || !dragStartRef.current) return;
    const st = dragStartRef.current;
    const dx = e.clientX - st.clientX;
    const dy = e.clientY - st.clientY;

    if (dragMode === 'pan') {
      // Dragging right moves image right -> decreases object-position X%
      const nextX = clamp(Math.round(st.posX - (dx / Math.max(120, st.width)) * 100), 0, 100);
      const nextY = clamp(Math.round(st.posY - (dy / Math.max(120, st.height)) * 100), 0, 100);
      onChange({ posX: nextX, posY: nextY });
    } else if (dragMode === 'resize') {
      // Vertical drag resizes frame height; horizontal drag adjusts zoom scale
      const nextHeight = clamp(Math.round(st.heightPx + dy), 160, 640);
      const nextScale = clamp(Math.round(st.scale + dx * 0.25), 80, 220);
      onChange({ heightPx: nextHeight, scale: nextScale });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragMode) return;
    setDragMode(null);
    dragStartRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!editable) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 5 : -5;
    onChange({ scale: clamp(Math.round(override.scale + delta), 80, 220) });
  };

  return (
    <div
      ref={containerRef}
      data-season-art-frame="true"
      style={{ minHeight: `${frameHeight}px`, height: `${frameHeight}px` }}
      onPointerDown={handlePanPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      className={`relative overflow-hidden bg-slate-950 select-none ${
        editable
          ? dragMode === 'pan'
            ? 'cursor-grabbing ring-2 ring-amber-400/90'
            : 'cursor-grab ring-2 ring-indigo-400/75 hover:ring-amber-400/80'
          : ''
      } ${className}`}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{
          objectPosition: `${override.posX}% ${override.posY}%`,
          transform: `scale(${override.scale / 100})`
        }}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
      />

      {children}

      {/* Admin Direct-Manipulation HUD & Corner Resize Handle */}
      {editable && (
        <>
          <div data-admin-ui="true" className="pointer-events-none absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-lg bg-slate-950/90 border border-amber-400/60 text-[10px] font-mono text-amber-200 flex items-center gap-1.5 shadow-lg">
            <Move className="w-3 h-3 text-amber-400" />
            <span>
              Drag image to move • Wheel to zoom ({override.scale}%) • X:{override.posX}% Y:{override.posY}% • {frameHeight}px
            </span>
          </div>

          <button
            type="button"
            data-admin-ui="true"
            onPointerDown={handleResizePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="absolute bottom-2 right-2 z-30 px-2 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-mono font-extrabold inline-flex items-center gap-1 cursor-nwse-resize shadow-xl border border-amber-200"
            title="Click and drag to resize frame height (up/down) and zoom (left/right)"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Drag Resize</span>
          </button>
        </>
      )}
    </div>
  );
};

export const SeasonMechanicsView: React.FC<SeasonMechanicsViewProps> = ({
  selectedGame,
  onSelectGame,
  onNavigateTab,
  userAccount
}) => {
  const isAdmin = Boolean(userAccount?.isAdmin);
  const allEntries = useMemo(() => getSeasonMechanicsForGame(selectedGame), [selectedGame]);
  const grouped = useMemo(() => getGroupedSeasonMechanics(selectedGame), [selectedGame]);

  const [selectedId, setSelectedId] = useState<string>(() => readSeasonIdFromUrl() || allEntries[0]?.id || '');
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | SeasonStatus>('All');
  const [showDirectory, setShowDirectory] = useState<boolean>(false);
  const [editArtworkMode, setEditArtworkMode] = useState<boolean>(() => isAdminInlineEditEnabled());
  const [cloudSiteOverrides, setCloudSiteOverrides] = useState<Record<string, any>>({});
  const [adminDraftOverrides, setAdminDraftOverrides] = useState<SeasonArtworkOverridesMap>(() =>
    readLocalDraftOverrides()
  );
  const [publishing, setPublishing] = useState<boolean>(false);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);

  // Bind directly to the global floating bottom-right Admin Edit pill
  useEffect(() => {
    setEditArtworkMode(isAdmin && isAdminInlineEditEnabled());
    const unsubAdmin = subscribeAdminInlineEdit((enabled) => {
      setEditArtworkMode(isAdmin && enabled);
    });
    return () => unsubAdmin();
  }, [isAdmin]);

  // Fetch global admin-published artwork overrides for ALL visitors
  useEffect(() => {
    void fetchSiteOverrides().then(setCloudSiteOverrides);
    const unsub = subscribeSiteOverrides(setCloudSiteOverrides);
    return () => unsub();
  }, []);

  useEffect(() => {
    const urlId = readSeasonIdFromUrl();
    if (urlId && allEntries.some((e) => e.id === urlId)) {
      setSelectedId(urlId);
    } else if (!allEntries.some((e) => e.id === selectedId)) {
      setSelectedId(allEntries[0]?.id || '');
    }
  }, [selectedGame, allEntries]);

  useEffect(() => {
    const onExternalPick = (e: Event) => {
      const id = (e as CustomEvent)?.detail;
      if (typeof id === 'string' && id.trim()) {
        setSelectedId(id.trim());
        setSearch('');
        setStatusFilter('All');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('exile-select-season-mechanic', onExternalPick);
    return () => window.removeEventListener('exile-select-season-mechanic', onExternalPick);
  }, []);

  const selectedEntry: SeasonMechanicEntry | null = useMemo(
    () => allEntries.find((e) => e.id === selectedId) || allEntries[0] || null,
    [allEntries, selectedId]
  );

  // Merge global published overrides with admin's local draft (only admins see their unpublished local draft)
  const effectiveOverridesMap: SeasonArtworkOverridesMap = useMemo(() => {
    const published = selectedEntry
      ? (cloudSiteOverrides[`season_artwork:${selectedEntry.id}`] as SeasonArtworkOverridesMap | undefined) || {}
      : {};
    if (!isAdmin) return published;
    return { ...published, ...adminDraftOverrides };
  }, [cloudSiteOverrides, selectedEntry, isAdmin, adminDraftOverrides]);

  const getOverride = (key: string, defaultLayout: 'left' | 'right' | 'top' = 'left'): ArtworkTransformOverride => {
    const existing = effectiveOverridesMap[key];
    return {
      url: existing?.url,
      posX: typeof existing?.posX === 'number' ? existing.posX : 50,
      posY: typeof existing?.posY === 'number' ? existing.posY : 50,
      scale: typeof existing?.scale === 'number' ? existing.scale : 101,
      heightPx: typeof existing?.heightPx === 'number' ? existing.heightPx : undefined,
      layout: existing?.layout || defaultLayout
    };
  };

  const updateOverride = (
    key: string,
    patch: Partial<ArtworkTransformOverride>,
    defaultLayout: 'left' | 'right' | 'top' = 'left'
  ) => {
    if (!isAdmin) return;
    setAdminDraftOverrides((prev) => {
      const cur = prev[key] || getOverride(key, defaultLayout);
      const next = { ...prev, [key]: { ...cur, ...patch } };
      try {
        localStorage.setItem(LOCAL_DRAFT_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const resetOverride = (key: string) => {
    if (!isAdmin) return;
    setAdminDraftOverrides((prev) => {
      const next = { ...prev };
      delete next[key];
      try {
        localStorage.setItem(LOCAL_DRAFT_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handlePublishSeasonArtwork = async () => {
    if (!isAdmin || !selectedEntry) return;
    setPublishing(true);
    setPublishNotice(null);
    const prefix = `${selectedEntry.id}::`;
    const payloadForSeason: SeasonArtworkOverridesMap = {};
    for (const [k, v] of Object.entries(effectiveOverridesMap)) {
      if (k.startsWith(prefix)) {
        payloadForSeason[k] = v;
      }
    }
    const ok = await saveSiteOverride(`season_artwork:${selectedEntry.id}`, payloadForSeason);
    setPublishing(false);
    setPublishNotice(
      ok
        ? `Published "${selectedEntry.name}" artwork layout live for all visitors!`
        : 'Could not publish globally — verify your Admin session is active.'
    );
    setTimeout(() => setPublishNotice(null), 3500);
  };

  const handleUploadArtworkFile = (key: string, file: File) => {
    if (!isAdmin) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateOverride(key, { url: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return grouped
      .map((g) => ({
        eraGroup: g.eraGroup,
        items: g.items.filter((item) => {
          if (statusFilter !== 'All' && item.status !== statusFilter) return false;
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            item.patch.toLowerCase().includes(q) ||
            item.dateRange.toLowerCase().includes(q) ||
            item.shortDesc.toLowerCase().includes(q) ||
            item.overview.toLowerCase().includes(q) ||
            item.keyRewards.some((r) => r.toLowerCase().includes(q))
          );
        })
      }))
      .filter((g) => g.items.length > 0);
  }, [grouped, search, statusFilter]);

  const wikiBase = selectedGame === 'poe2' ? 'https://www.poe2wiki.net/wiki/' : 'https://www.poewiki.net/wiki/';

  const handleSelectEntry = (entry: SeasonMechanicEntry) => {
    setSelectedId(entry.id);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('season', entry.id);
      window.history.replaceState({}, '', url.pathname + url.search);
    } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article className="w-full space-y-6 pb-20 font-sans text-slate-200">
      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0e1320] via-[#111827] to-[#0b0f19] p-5 sm:p-6 shadow-xl">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400">
              <History className="w-3.5 h-3.5" />
              <span>Expansion &amp; League Mechanics Compendium</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
              {selectedGame === 'poe2' ? 'PoE 2 Season Mechanics' : 'PoE 1 Season Mechanics'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              See every expansion and league mechanic at a glance—what went Core, what is Legacy, key rewards, and how to use each system in Solo Self Found.
            </p>
          </div>

          {onSelectGame && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-800 text-xs font-bold self-start lg:self-center">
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
                <span>PoE 1 (2.4–3.30)</span>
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
                <span>PoE 2 (0.1–1.0)</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Selected Season Deep-Dive Spotlight */}
      {selectedEntry && (() => {
        const heroKey = `${selectedEntry.id}::hero`;
        const heroOv = getOverride(heroKey);
        const effectiveHeroUrl = normalizeArtworkUrl(heroOv.url) || selectedEntry.heroBannerUrl || '';
        const isEditing = isAdmin && editArtworkMode;

        return (
          <section className="rounded-2xl border border-amber-500/35 bg-[#0a0f1c] overflow-hidden shadow-2xl">
            {/* Cinematic Hero Banner */}
            {effectiveHeroUrl ? (
              <EditableArtworkFrame
                src={effectiveHeroUrl}
                alt={selectedEntry.name}
                override={heroOv}
                editable={isEditing}
                defaultHeightPx={340}
                onChange={(patch) => updateOverride(heroKey, patch)}
                className="w-full flex items-end border-b border-amber-500/25"
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0f1c] via-[#0a0f1c]/70 to-black/25" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0f1c]/85 via-transparent to-[#0a0f1c]/55" />

                <div className="relative z-10 w-full p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                  <div className="space-y-3 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span className="px-2.5 py-0.5 rounded-md bg-amber-500/25 border border-amber-400/60 text-amber-200 font-bold backdrop-blur-sm">
                        Patch {selectedEntry.patch}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-md border font-bold backdrop-blur-sm ${STATUS_BADGE[selectedEntry.status]}`}>
                        {selectedEntry.status}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-950/80 border border-slate-700 text-slate-200 backdrop-blur-sm">
                        <Calendar className="w-3 h-3 text-sky-400" />
                        <span>{selectedEntry.dateRange}</span>
                      </span>
                    </div>

                    {selectedEntry.logoUrl ? (
                      <img
                        src={selectedEntry.logoUrl}
                        alt={selectedEntry.name}
                        draggable={false}
                        className="max-h-24 sm:max-h-28 w-auto object-contain drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)] pointer-events-none"
                      />
                    ) : (
                      <h2 className="text-2xl sm:text-4xl font-cinzel font-black text-white drop-shadow">
                        {selectedEntry.name}
                      </h2>
                    )}

                    <p className="text-xs sm:text-sm text-amber-100/95 font-medium leading-relaxed drop-shadow">
                      {selectedEntry.shortDesc}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {selectedEntry.announcementUrl ? (
                      <a
                        href={selectedEntry.announcementUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg shadow-amber-500/25 transition-colors"
                      >
                        <span>Official Announcement</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <a
                        href={`${wikiBase}${selectedEntry.wikiSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-indigo-300 inline-flex items-center gap-1.5"
                      >
                        <span>Official Wiki</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {selectedEntry.relatedTab && onNavigateTab && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab(selectedEntry.relatedTab!.tabId)}
                        className="px-4 py-2.5 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-amber-400/50 text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer backdrop-blur-sm transition-colors"
                      >
                        <span>{selectedEntry.relatedTab.label}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </EditableArtworkFrame>
            ) : (
              <div className="p-5 sm:p-6 pb-4 bg-gradient-to-br from-[#101728] via-[#0d1323] to-[#0a0f1c] flex flex-wrap items-start justify-between gap-3 border-b border-slate-800">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-300 font-bold">
                      {selectedEntry.patch}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md border font-bold ${STATUS_BADGE[selectedEntry.status]}`}>
                      {selectedEntry.status}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300">
                      <Calendar className="w-3 h-3 text-sky-400" />
                      <span>{selectedEntry.dateRange}</span>
                    </span>
                    <span className="text-slate-400">{selectedEntry.eraGroup}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-cinzel font-bold text-white">
                    {selectedEntry.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-200/90 font-medium">{selectedEntry.shortDesc}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedEntry.relatedTab && onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab(selectedEntry.relatedTab!.tabId)}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <span>{selectedEntry.relatedTab.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <a
                    href={selectedEntry.announcementUrl || `${wikiBase}${selectedEntry.wikiSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-indigo-300 inline-flex items-center gap-1.5"
                  >
                    <span>{selectedEntry.announcementUrl ? 'Official Announcement' : 'Official Wiki'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* Admin-Only Compact Hero Artwork Toolbar (Direct Mouse Drag + Publish Live) */}
            {isEditing && (
              <div className="px-5 sm:px-6 py-3 bg-slate-950 border-b border-indigo-500/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
                  <span className="font-mono text-[10px] font-bold uppercase text-amber-300 shrink-0">
                    Hero Image URL:
                  </span>
                  <input
                    type="text"
                    value={heroOv.url || ''}
                    onChange={(e) => updateOverride(heroKey, { url: e.target.value })}
                    placeholder="Paste Imgur / direct URL or drag hero image above directly..."
                    className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-100"
                  />
                  <label className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-bold text-slate-200 cursor-pointer shrink-0">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadArtworkFile(heroKey, f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => resetOverride(heroKey)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-700 text-[10px] text-rose-300 inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Hero</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={publishing}
                    onClick={() => void handlePublishSeasonArtwork()}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{publishing ? 'Publishing...' : 'Publish Live to All Users'}</span>
                  </button>
                </div>

                {publishNotice && (
                  <div className="w-full text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{publishNotice}</span>
                  </div>
                )}
              </div>
            )}

            {/* Core Summary Row (How It Works + SSF Tip + Signature Rewards + Boss) */}
            <div className="p-5 sm:p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
                <div className="lg:col-span-7 space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-indigo-400" />
                      <span>How It Works</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">{selectedEntry.overview}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>SSF Priority Tip</span>
                    </div>
                    <p className="text-emerald-100/90 leading-relaxed">{selectedEntry.ssfTips}</p>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Signature Rewards &amp; Systems</span>
                    </div>
                    <ul className="space-y-1.5">
                      {selectedEntry.keyRewards.map((rw) => (
                        <li key={rw} className="flex items-start gap-2 text-slate-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                          <span>{rw}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {selectedEntry.endgameBoss && (
                    <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 flex items-center gap-2.5">
                      <Crown className="w-4 h-4 text-purple-300 shrink-0" />
                      <div>
                        <div className="text-[10px] font-mono uppercase text-purple-300 font-bold">Endgame Boss</div>
                        <div className="text-xs font-bold text-white">{selectedEntry.endgameBoss}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Rich Expansion Showcase Sections */}
              {selectedEntry.showcaseSections && selectedEntry.showcaseSections.length > 0 && (
                <div className="space-y-5 pt-4 border-t border-slate-800/90">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <h3 className="font-cinzel font-bold text-base sm:text-lg text-white">
                        Expansion Deep-Dive Highlights
                      </h3>
                    </div>
                    {selectedEntry.announcementUrl && (
                      <a
                        href={selectedEntry.announcementUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-amber-300 hover:text-amber-200 inline-flex items-center gap-1 underline underline-offset-2"
                      >
                        <span>View full official announcement</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="space-y-5">
                    {selectedEntry.showcaseSections.map((sec, idx) => {
                      const secKey = `${selectedEntry.id}::${sec.id}`;
                      const defaultLayout: 'left' | 'right' = idx % 2 === 1 ? 'right' : 'left';
                      const ov = getOverride(secKey, defaultLayout);
                      const effectiveSecUrl = normalizeArtworkUrl(ov.url) || sec.imageUrl || '';
                      const isTopLayout = ov.layout === 'top';
                      const isRightLayout = ov.layout === 'right';

                      return (
                        <div
                          key={sec.id}
                          className="rounded-2xl border border-slate-800/95 bg-slate-950/75 overflow-hidden shadow-lg"
                        >
                          <div
                            className={`grid grid-cols-1 ${
                              effectiveSecUrl && !isTopLayout ? 'lg:grid-cols-12' : ''
                            } items-stretch`}
                          >
                            {effectiveSecUrl && (
                              <EditableArtworkFrame
                                src={effectiveSecUrl}
                                alt={sec.title}
                                override={ov}
                                editable={isEditing}
                                defaultHeightPx={isTopLayout ? 280 : 280}
                                onChange={(patch) => updateOverride(secKey, patch, defaultLayout)}
                                className={
                                  isTopLayout
                                    ? 'w-full border-b border-slate-800'
                                    : `lg:col-span-5 ${isRightLayout ? 'lg:order-2' : ''}`
                                }
                              >
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent lg:bg-none" />
                              </EditableArtworkFrame>
                            )}

                            <div
                              className={`${
                                effectiveSecUrl && !isTopLayout ? 'lg:col-span-7' : ''
                              } p-4 sm:p-5 space-y-3.5 flex flex-col justify-center`}
                            >
                              <div className="space-y-1">
                                <span className="inline-block px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-[10px] font-mono uppercase tracking-wider font-bold text-amber-300">
                                  {sec.badge}
                                </span>
                                <h4 className="font-cinzel font-bold text-lg sm:text-xl text-white">
                                  {sec.title}
                                </h4>
                                {sec.subtitle && (
                                  <div className="text-xs font-medium text-sky-300/90">{sec.subtitle}</div>
                                )}
                              </div>

                              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                                {sec.description}
                              </p>

                              {sec.highlights && sec.highlights.length > 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                  {sec.highlights.map((hl) => (
                                    <div
                                      key={hl.title}
                                      className="p-3 rounded-xl bg-slate-900/90 border border-slate-800/90 space-y-1"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-bold text-amber-200 leading-tight">
                                          {hl.title}
                                        </span>
                                        {hl.tag && (
                                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 shrink-0">
                                            {hl.tag}
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[11px] text-slate-300 leading-snug">{hl.desc}</p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Admin-Only Compact Section Layout & Image URL Bar (No Sliders) */}
                          {isEditing && (
                            <div className="px-4 py-2.5 bg-slate-900/95 border-t border-indigo-500/30 flex flex-wrap items-center justify-between gap-2.5 text-[11px]">
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] font-mono text-slate-400 mr-1">Side:</span>
                                {(['left', 'right', 'top'] as const).map((pos) => (
                                  <button
                                    key={pos}
                                    type="button"
                                    onClick={() => updateOverride(secKey, { layout: pos }, defaultLayout)}
                                    className={`px-2 py-1 rounded border text-[10px] font-mono font-bold uppercase cursor-pointer ${
                                      ov.layout === pos
                                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                                    }`}
                                  >
                                    {pos}
                                  </button>
                                ))}
                              </div>

                              <div className="flex items-center gap-1.5 flex-1 min-w-[220px]">
                                <input
                                  type="text"
                                  value={ov.url || ''}
                                  onChange={(e) => updateOverride(secKey, { url: e.target.value }, defaultLayout)}
                                  placeholder="Replace image URL (Imgur / direct) or drag image directly..."
                                  className="flex-1 min-w-0 px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-[10px] text-slate-100"
                                />
                                <label className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-bold text-slate-200 cursor-pointer shrink-0">
                                  Upload
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleUploadArtworkFile(secKey, f);
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() => resetOverride(secKey)}
                                  className="p-1.5 rounded bg-slate-950 hover:bg-rose-950/60 border border-slate-700 text-rose-300 cursor-pointer shrink-0"
                                  title="Reset section artwork"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* Collapsible Season Mechanics Directory (Closed by default) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDirectory((v) => !v)}
          aria-expanded={showDirectory}
          className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 text-left">
            <History className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-xs sm:text-sm font-cinzel font-bold text-white">
                Browse All {selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'} Season Mechanics ({allEntries.length})
              </div>
              <div className="text-[11px] text-slate-400">
                {showDirectory ? 'Hide full searchable era directory' : 'Click to expand filterable era directory & switch seasons'}
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] font-mono text-slate-300 inline-flex items-center gap-1 shrink-0">
            {showDirectory ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{showDirectory ? 'Hide' : 'Show'}</span>
          </span>
        </button>

        {showDirectory && (
          <div className="p-4 pt-0 space-y-4 border-t border-slate-800/80">
            {/* Search & Status Filter Strip */}
            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Filter ${selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'} seasons, patches (e.g. 3.25, 0.5), or rewards...`}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                {(['All', 'Current', 'Core', 'Reworked', 'Legacy', 'Upcoming'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                      statusFilter === st
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Multi-Column Era Directory */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {filteredGroups.map((group) => (
                <div
                  key={group.eraGroup}
                  className="rounded-2xl border border-slate-800 bg-[#0c111d] p-4 space-y-3"
                >
                  <div className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-400 border-b border-slate-800 pb-2">
                    {group.eraGroup}
                  </div>
                  <div className="space-y-2">
                    {group.items.map((item) => {
                      const isSel = selectedEntry?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectEntry(item)}
                          className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1 ${
                            isSel
                              ? 'bg-indigo-600/20 border-indigo-400/70 shadow-md'
                              : 'bg-slate-950/75 border-slate-800/90 hover:border-amber-500/45 hover:bg-slate-900/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white truncate">
                              <span className="font-mono text-amber-300 mr-1.5">{item.patch}</span>
                              {item.name}
                            </span>
                            <span
                              className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border shrink-0 ${STATUS_BADGE[item.status]}`}
                            >
                              {item.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] font-mono text-sky-300/80">
                            <Calendar className="w-2.5 h-2.5 shrink-0" />
                            <span>{item.dateRange}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                            {item.shortDesc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};
