import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Pencil,
  Save,
  Trash2,
  X,
  Wrench,
  LayoutTemplate,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import type { UserAccount } from '../../types';
import {
  fetchSiteOverrides,
  isAdminInlineEditEnabled,
  setAdminInlineEditEnabled,
  subscribeAdminInlineEdit,
  subscribeSiteOverrides,
  saveSiteOverride,
  removeSiteOverride
} from '../../services/siteOverrides';

interface AdminInlineBarProps {
  userAccount: UserAccount | null;
  activeTab: string;
  selectedGame: 'poe1' | 'poe2';
  onOpenAdminPortal: () => void;
}

interface PageFeatureBlock {
  title?: string;
  body?: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

function normalizeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const imgurMatch = trimmed.match(/^https?:\/\/(?:www\.)?imgur\.com\/([a-zA-Z0-9]+)(?:\/)?$/i);
  if (imgurMatch) {
    return `https://i.imgur.com/${imgurMatch[1]}.jpg`;
  }
  return trimmed;
}

function getInlineContextHint(activeTab: string): string {
  switch (activeTab) {
    case 'season_mechanics':
      return 'Drag art to pan · Wheel zoom · Corner resize · Publish Live';
    case 'tools_directory':
      return 'Tool cards & categories editable inline';
    case 'home':
      return 'Home Hero headline & subheadline editable inline';
    case 'ascendancy1':
    case 'ascendancy2':
    case 'ascendancy_picker':
      return 'Ascendancy headlines, artwork & SSF tips editable inline';
    default:
      return 'Page Notice & Feature Card active on this page';
  }
}

export const AdminInlineBar: React.FC<AdminInlineBarProps> = ({
  userAccount,
  activeTab,
  selectedGame,
  onOpenAdminPortal
}) => {
  const isAdmin = Boolean(userAccount?.isAdmin);
  const [editMode, setEditMode] = useState<boolean>(isAdminInlineEditEnabled);
  const [overrides, setOverrides] = useState<Record<string, any>>({});

  // Page Notice state
  const [editingBanner, setEditingBanner] = useState<boolean>(false);
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftBody, setDraftBody] = useState<string>('');

  // Feature Card state
  const [editingFeature, setEditingFeature] = useState<boolean>(false);
  const [featureTitle, setFeatureTitle] = useState<string>('');
  const [featureBody, setFeatureBody] = useState<string>('');
  const [featureImageUrl, setFeatureImageUrl] = useState<string>('');
  const [featureCtaLabel, setFeatureCtaLabel] = useState<string>('');
  const [featureCtaUrl, setFeatureCtaUrl] = useState<string>('');

  const [saving, setSaving] = useState<boolean>(false);

  const pageOverrideKey = `page_notice:${selectedGame}:${activeTab}`;
  const currentNotice = overrides[pageOverrideKey] as { title?: string; body?: string } | undefined;

  const featureOverrideKey = `page_feature_block:${selectedGame}:${activeTab}`;
  const currentFeature = overrides[featureOverrideKey] as PageFeatureBlock | undefined;

  useEffect(() => {
    void fetchSiteOverrides().then(setOverrides);
    const unsub1 = subscribeSiteOverrides(setOverrides);
    const unsub2 = subscribeAdminInlineEdit(setEditMode);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  // Close open inline panels when navigating to another page
  useEffect(() => {
    setEditingBanner(false);
    setEditingFeature(false);
  }, [activeTab, selectedGame]);

  const openEditor = () => {
    setDraftTitle(currentNotice?.title || '');
    setDraftBody(currentNotice?.body || '');
    setEditingFeature(false);
    setEditingBanner(true);
  };

  const openFeatureEditor = () => {
    setFeatureTitle(currentFeature?.title || '');
    setFeatureBody(currentFeature?.body || '');
    setFeatureImageUrl(currentFeature?.imageUrl || '');
    setFeatureCtaLabel(currentFeature?.ctaLabel || '');
    setFeatureCtaUrl(currentFeature?.ctaUrl || '');
    setEditingBanner(false);
    setEditingFeature(true);
  };

  const handleSave = async () => {
    if (!draftTitle.trim() && !draftBody.trim()) return;
    setSaving(true);
    const ok = await saveSiteOverride(pageOverrideKey, {
      title: draftTitle.trim(),
      body: draftBody.trim()
    });
    setSaving(false);
    if (ok) setEditingBanner(false);
  };

  const handleDelete = async () => {
    setSaving(true);
    await removeSiteOverride(pageOverrideKey);
    setSaving(false);
    setEditingBanner(false);
  };

  const handleSaveFeature = async () => {
    if (!featureTitle.trim() && !featureBody.trim() && !featureImageUrl.trim()) return;
    setSaving(true);
    const payload: PageFeatureBlock = {
      title: featureTitle.trim(),
      body: featureBody.trim(),
      imageUrl: normalizeImageUrl(featureImageUrl),
      ctaLabel: featureCtaLabel.trim(),
      ctaUrl: featureCtaUrl.trim()
    };
    const ok = await saveSiteOverride(featureOverrideKey, payload);
    setSaving(false);
    if (ok) setEditingFeature(false);
  };

  const handleDeleteFeature = async () => {
    setSaving(true);
    await removeSiteOverride(featureOverrideKey);
    setSaving(false);
    setEditingFeature(false);
  };

  const hasFeatureContent = Boolean(
    currentFeature && (currentFeature.title || currentFeature.body || currentFeature.imageUrl)
  );
  const contextHint = getInlineContextHint(activeTab);

  return (
    <>
      {/* Live Admin-Authored Page Notice (Visible to All Visitors if Set) */}
      {currentNotice && (currentNotice.title || currentNotice.body) && !editingBanner && (
        <div className="mb-3 p-3.5 rounded-xl border border-amber-500/40 bg-amber-950/20 flex items-start justify-between gap-3 text-xs text-amber-100">
          <div className="space-y-0.5">
            {currentNotice.title && <div className="font-bold text-amber-200">{currentNotice.title}</div>}
            {currentNotice.body && <div className="text-amber-100/90 whitespace-pre-wrap">{currentNotice.body}</div>}
          </div>
          {isAdmin && editMode && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={openEditor}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 cursor-pointer"
                title="Edit page notice"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 border border-slate-700 text-rose-400 cursor-pointer"
                title="Delete page notice"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Live Admin-Authored Feature Card (Visible to All Visitors if Set) */}
      {hasFeatureContent && !editingFeature && currentFeature && (
        <div className="mb-4 rounded-2xl border border-indigo-500/35 bg-gradient-to-r from-[#0e1528] via-[#10182e] to-[#0c1220] overflow-hidden shadow-xl">
          <div className="flex flex-col md:flex-row items-stretch">
            {currentFeature.imageUrl && (
              <div className="md:w-72 shrink-0 bg-slate-950 border-b md:border-b-0 md:border-r border-slate-800/80 overflow-hidden">
                <img
                  src={currentFeature.imageUrl}
                  alt={currentFeature.title || 'Featured highlight'}
                  className="w-full h-44 md:h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  {currentFeature.title && (
                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {currentFeature.title}
                    </h3>
                  )}
                  {currentFeature.body && (
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {currentFeature.body}
                    </p>
                  )}
                </div>
                {isAdmin && editMode && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={openFeatureEditor}
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-indigo-300 cursor-pointer"
                      title="Edit feature card"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteFeature()}
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 border border-slate-700 text-rose-400 cursor-pointer"
                      title="Delete feature card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              {currentFeature.ctaUrl && (
                <div>
                  <a
                    href={currentFeature.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
                  >
                    <span>{currentFeature.ctaLabel || 'Learn More'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inline Page Notice Editor */}
      {isAdmin && editingBanner && (
        <div className="mb-3 p-4 rounded-xl border border-amber-500/45 bg-[#0d1220] space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-300">
            <span>Inline Page Notice ({selectedGame.toUpperCase()} • {activeTab})</span>
            <button
              type="button"
              onClick={() => setEditingBanner(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="Notice headline..."
            className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
          />
          <textarea
            rows={3}
            value={draftBody}
            onChange={(e) => setDraftBody(e.target.value)}
            placeholder="Write an inline update, warning, or pinned note for this page..."
            className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
          />
          <div className="flex items-center justify-between gap-2">
            {currentNotice ? (
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/40 text-xs font-bold text-rose-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Notice</span>
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Live'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Inline Feature Card Editor */}
      {isAdmin && editingFeature && (
        <div className="mb-4 p-4 rounded-xl border border-indigo-500/45 bg-[#0d1220] space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-indigo-300">
            <span>Inline Feature Card ({selectedGame.toUpperCase()} • {activeTab})</span>
            <button
              type="button"
              onClick={() => setEditingFeature(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={featureTitle}
              onChange={(e) => setFeatureTitle(e.target.value)}
              placeholder="Feature headline..."
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
            />
            <input
              type="url"
              value={featureImageUrl}
              onChange={(e) => setFeatureImageUrl(e.target.value)}
              placeholder="Optional artwork/image URL (Imgur links auto-supported)..."
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
            />
          </div>
          <textarea
            rows={3}
            value={featureBody}
            onChange={(e) => setFeatureBody(e.target.value)}
            placeholder="Write a featured callout, league event spotlight, or guide highlight for this page..."
            className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={featureCtaLabel}
              onChange={(e) => setFeatureCtaLabel(e.target.value)}
              placeholder="Optional button label (e.g. Read Patch Notes)"
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
            />
            <input
              type="url"
              value={featureCtaUrl}
              onChange={(e) => setFeatureCtaUrl(e.target.value)}
              placeholder="Optional button URL (https://...)"
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            {hasFeatureContent ? (
              <button
                type="button"
                onClick={() => void handleDeleteFeature()}
                disabled={saving}
                className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/40 text-xs font-bold text-rose-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Feature Card</span>
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={() => void handleSaveFeature()}
              disabled={saving}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Publish Live'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom-Right Admin Inline Toggle (Follows Scroll, Admin-Only) */}
      {isAdmin && (
        <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-4 z-40 flex flex-col items-end gap-2">
          {editMode && (
            <div className="flex flex-col items-end gap-1.5 p-2 rounded-xl bg-[#0d1220]/95 border border-slate-700 shadow-2xl backdrop-blur-md max-w-[92vw]">
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-950/60 border border-emerald-500/30 text-[10px] font-mono text-emerald-200">
                <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate max-w-[76vw] sm:max-w-none">{contextHint}</span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={openEditor}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                  title="Add or edit a live notice banner on this page"
                >
                  <Pencil className="w-3 h-3" />
                  <span>{currentNotice ? 'Edit Notice' : '+ Page Notice'}</span>
                </button>
                <button
                  type="button"
                  onClick={openFeatureEditor}
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                  title="Add or edit a live featured highlight card on this page"
                >
                  <LayoutTemplate className="w-3 h-3" />
                  <span>{hasFeatureContent ? 'Edit Feature' : '+ Feature Card'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAdminPortal}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-[11px] font-mono inline-flex items-center gap-1 cursor-pointer"
                  title="Open Site Admin Portal"
                >
                  <Wrench className="w-3 h-3 text-rose-400" />
                  <span>Portal</span>
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAdminInlineEditEnabled(!editMode)}
            className={`px-3 py-2 rounded-full border shadow-2xl backdrop-blur-md text-[11px] font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
              editMode
                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white'
                : 'bg-[#0d1220]/90 hover:bg-slate-800 border-rose-500/45 text-rose-200'
            }`}
            title={editMode ? 'Turn Admin Inline Edit Mode OFF' : 'Turn Admin Inline Edit Mode ON'}
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${editMode ? 'text-white' : 'text-rose-400'}`} />
            <span>{editMode ? 'Edit: ON' : 'Admin Edit'}</span>
            {editMode && <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse" />}
          </button>
        </div>
      )}
    </>
  );
};
