import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  Pencil,
  Save,
  Trash2,
  X,
  Wrench,
  LayoutTemplate,
  ExternalLink,
  Sparkles,
  MousePointerClick,
  EyeOff,
  RotateCcw,
  Move,
  History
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
import {
  applySingleEdit,
  applyUniversalEdits,
  buildRelativeSelector,
  findEditableTarget,
  getUniversalEditsKey,
  normalizeTextFingerprint,
  normalizeUniversalImageUrl,
  revertSingleEdit,
  sanitizeSafeUrl,
  type EditableTarget,
  type UniversalDomEdit
} from '../../services/universalInlineEditor';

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

interface HoverBox {
  top: number;
  left: number;
  width: number;
  height: number;
  label: string;
  kind: 'text' | 'image';
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const AdminInlineBar: React.FC<AdminInlineBarProps> = ({
  userAccount,
  activeTab,
  selectedGame,
  onOpenAdminPortal
}) => {
  const isAdmin = Boolean(userAccount?.isAdmin);
  const [editMode, setEditMode] = useState<boolean>(isAdminInlineEditEnabled);
  const [clickToEdit, setClickToEdit] = useState<boolean>(true);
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

  // Universal Live DOM Editor state
  const [hoverBox, setHoverBox] = useState<HoverBox | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<EditableTarget | null>(null);
  const [selectedExistingEdit, setSelectedExistingEdit] = useState<UniversalDomEdit | null>(null);
  const [domTextDraft, setDomTextDraft] = useState<string>('');
  const [domImgSrcDraft, setDomImgSrcDraft] = useState<string>('');
  const [domImgPosX, setDomImgPosX] = useState<number>(50);
  const [domImgPosY, setDomImgPosY] = useState<number>(50);
  const [domImgZoom, setDomImgZoom] = useState<number>(1);
  const [domHiddenDraft, setDomHiddenDraft] = useState<boolean>(false);
  const [showEditsDrawer, setShowEditsDrawer] = useState<boolean>(false);
  const [draggingImg, setDraggingImg] = useState<boolean>(false);
  const imgDragStartRef = useRef<{ x: number; y: number; posX: number; posY: number } | null>(null);

  const [saving, setSaving] = useState<boolean>(false);

  const pageOverrideKey = `page_notice:${selectedGame}:${activeTab}`;
  const currentNotice = overrides[pageOverrideKey] as { title?: string; body?: string } | undefined;

  const featureOverrideKey = `page_feature_block:${selectedGame}:${activeTab}`;
  const currentFeature = overrides[featureOverrideKey] as PageFeatureBlock | undefined;

  const universalKey = getUniversalEditsKey(selectedGame, activeTab);
  const pageUniversalEdits = useMemo<UniversalDomEdit[]>(() => {
    const raw = overrides[universalKey];
    return Array.isArray(raw) ? (raw as UniversalDomEdit[]) : [];
  }, [overrides, universalKey]);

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
    setSelectedTarget(null);
    setSelectedExistingEdit(null);
    setHoverBox(null);
    setShowEditsDrawer(false);
  }, [activeTab, selectedGame]);

  useEffect(() => {
    if (!editMode) {
      setSelectedTarget(null);
      setSelectedExistingEdit(null);
      setHoverBox(null);
      setShowEditsDrawer(false);
    }
  }, [editMode]);

  // Apply persisted Universal Live DOM edits for ALL visitors on mount, route change, and async renders
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.querySelector('main');
    if (!(root instanceof HTMLElement)) return;
    if (pageUniversalEdits.length === 0) return;

    let rafId: number | null = null;
    const scheduleApply = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        applyUniversalEdits(root, pageUniversalEdits);
      });
    };

    applyUniversalEdits(root, pageUniversalEdits);
    // Catch lazy-loaded route chunks & async data rendering
    const t1 = window.setTimeout(() => applyUniversalEdits(root, pageUniversalEdits), 180);
    const t2 = window.setTimeout(() => applyUniversalEdits(root, pageUniversalEdits), 650);

    const observer = new MutationObserver(scheduleApply);
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pageUniversalEdits, activeTab, selectedGame]);

  // Admin-Only Universal Click-to-Edit hover + click interceptor across the entire <main> area
  useEffect(() => {
    if (!isAdmin || !editMode || !clickToEdit) {
      setHoverBox(null);
      return;
    }
    const root = document.querySelector('main');
    if (!(root instanceof HTMLElement)) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (selectedTarget) {
        setHoverBox(null);
        return;
      }
      const target = findEditableTarget(e.target, root);
      if (!target) {
        setHoverBox(null);
        return;
      }
      const rect = target.element.getBoundingClientRect();
      setHoverBox({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        kind: target.kind,
        label: target.kind === 'image' ? 'Click to edit Image' : `Click to edit ${target.tag}`
      });
    };

    const handleMouseLeave = () => setHoverBox(null);

    const handleClickCapture = (e: MouseEvent) => {
      // Hold Alt to click through links/buttons normally while Edit Mode is ON
      if (e.altKey) return;
      if (selectedTarget) return;
      const target = findEditableTarget(e.target, root);
      if (!target) return;

      e.preventDefault();
      e.stopPropagation();

      const existingId = target.element.dataset.exileEditId;
      const existing = existingId
        ? pageUniversalEdits.find((ed) => ed.id === existingId) || null
        : null;

      setSelectedTarget(target);
      setSelectedExistingEdit(existing);
      setHoverBox(null);
      setEditingBanner(false);
      setEditingFeature(false);
      setShowEditsDrawer(false);

      if (target.kind === 'image') {
        const img = target.element as HTMLImageElement;
        setDomImgSrcDraft(existing?.newSrc || img.getAttribute('src') || img.currentSrc || '');
        setDomImgPosX(existing?.posX ?? 50);
        setDomImgPosY(existing?.posY ?? 50);
        setDomImgZoom(existing?.zoom ?? 1);
      } else {
        setDomTextDraft(target.currentText);
      }
      setDomHiddenDraft(Boolean(existing?.hidden));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTarget(null);
        setSelectedExistingEdit(null);
      }
    };

    root.addEventListener('mousemove', handleMouseMove, true);
    root.addEventListener('mouseleave', handleMouseLeave);
    root.addEventListener('click', handleClickCapture, true);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      root.removeEventListener('mousemove', handleMouseMove, true);
      root.removeEventListener('mouseleave', handleMouseLeave);
      root.removeEventListener('click', handleClickCapture, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAdmin, editMode, clickToEdit, selectedTarget, pageUniversalEdits]);

  const handleSaveUniversalEdit = async () => {
    if (!selectedTarget) return;
    const root = document.querySelector('main');
    if (!(root instanceof HTMLElement)) return;

    setSaving(true);
    const id =
      selectedExistingEdit?.id ||
      `ed_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const selector = selectedExistingEdit?.selector || buildRelativeSelector(selectedTarget.element, root);

    const nextEdit: UniversalDomEdit =
      selectedTarget.kind === 'image'
        ? {
            id,
            kind: 'image',
            tag: 'IMG',
            selector,
            originalSrc:
              selectedExistingEdit?.originalSrc ||
              selectedTarget.element.dataset.exileOrigSrc ||
              selectedTarget.currentSrc,
            newSrc: normalizeUniversalImageUrl(domImgSrcDraft) || selectedTarget.currentSrc,
            posX: Math.round(domImgPosX),
            posY: Math.round(domImgPosY),
            zoom: Number(domImgZoom.toFixed(2)),
            hidden: domHiddenDraft,
            updatedAt: Date.now()
          }
        : {
            id,
            kind: 'text',
            tag: selectedTarget.tag,
            selector,
            originalText:
              selectedExistingEdit?.originalText ||
              normalizeTextFingerprint(
                selectedTarget.element.dataset.exileOrigText || selectedTarget.currentText
              ),
            newText: domTextDraft,
            hidden: domHiddenDraft,
            updatedAt: Date.now()
          };

    const nextList = [
      ...pageUniversalEdits.filter((item) => item.id !== id),
      nextEdit
    ];

    const ok = await saveSiteOverride(universalKey, nextList);
    setSaving(false);
    if (ok) {
      applySingleEdit(selectedTarget.element, nextEdit);
      setSelectedTarget(null);
      setSelectedExistingEdit(null);
    }
  };

  const handleRevertUniversalEdit = async (edit: UniversalDomEdit) => {
    const root = document.querySelector('main');
    setSaving(true);
    const nextList = pageUniversalEdits.filter((item) => item.id !== edit.id);
    const ok =
      nextList.length === 0
        ? await removeSiteOverride(universalKey)
        : await saveSiteOverride(universalKey, nextList);
    setSaving(false);
    if (ok) {
      if (root instanceof HTMLElement) {
        revertSingleEdit(root, edit);
      }
      if (selectedExistingEdit?.id === edit.id) {
        setSelectedTarget(null);
        setSelectedExistingEdit(null);
      }
    }
  };

  const handleRevertAllPageEdits = async () => {
    const root = document.querySelector('main');
    setSaving(true);
    const ok = await removeSiteOverride(universalKey);
    setSaving(false);
    if (ok) {
      if (root instanceof HTMLElement) {
        for (const edit of pageUniversalEdits) {
          revertSingleEdit(root, edit);
        }
      }
      setShowEditsDrawer(false);
    }
  };

  const openEditor = () => {
    setDraftTitle(currentNotice?.title || '');
    setDraftBody(currentNotice?.body || '');
    setEditingFeature(false);
    setSelectedTarget(null);
    setEditingBanner(true);
  };

  const openFeatureEditor = () => {
    setFeatureTitle(currentFeature?.title || '');
    setFeatureBody(currentFeature?.body || '');
    setFeatureImageUrl(currentFeature?.imageUrl || '');
    setFeatureCtaLabel(currentFeature?.ctaLabel || '');
    setFeatureCtaUrl(currentFeature?.ctaUrl || '');
    setEditingBanner(false);
    setSelectedTarget(null);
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
      imageUrl: normalizeUniversalImageUrl(featureImageUrl),
      ctaLabel: featureCtaLabel.trim(),
      ctaUrl: sanitizeSafeUrl(featureCtaUrl)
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

  return (
    <>
      {/* Live Admin-Authored Page Notice (Visible to All Visitors if Set) */}
      {currentNotice && (currentNotice.title || currentNotice.body) && !editingBanner && (
        <div
          data-admin-ui="true"
          className="mb-3 p-3.5 rounded-xl border border-amber-500/40 bg-amber-950/20 flex items-start justify-between gap-3 text-xs text-amber-100"
        >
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
        <div
          data-admin-ui="true"
          className="mb-4 rounded-2xl border border-indigo-500/35 bg-gradient-to-r from-[#0e1528] via-[#10182e] to-[#0c1220] overflow-hidden shadow-xl"
        >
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
              {sanitizeSafeUrl(currentFeature.ctaUrl || '') && (
                <div>
                  <a
                    href={sanitizeSafeUrl(currentFeature.ctaUrl || '')}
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
        <div
          data-admin-ui="true"
          className="mb-3 p-4 rounded-xl border border-amber-500/45 bg-[#0d1220] space-y-2.5 shadow-lg"
        >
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
        <div
          data-admin-ui="true"
          className="mb-4 p-4 rounded-xl border border-indigo-500/45 bg-[#0d1220] space-y-2.5 shadow-lg"
        >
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

      {/* Admin-Only Hover Highlight Overlay for Universal Click-to-Edit */}
      {isAdmin && editMode && clickToEdit && hoverBox && !selectedTarget && (
        <div
          data-admin-ui="true"
          className="pointer-events-none fixed z-40 rounded-lg border-2 border-dashed border-emerald-400 bg-emerald-500/10 transition-all duration-75"
          style={{
            top: Math.max(0, hoverBox.top - 2),
            left: Math.max(0, hoverBox.left - 2),
            width: hoverBox.width + 4,
            height: hoverBox.height + 4
          }}
        >
          <span className="absolute -top-6 left-0 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-mono font-bold shadow-lg whitespace-nowrap">
            {hoverBox.label}
          </span>
        </div>
      )}

      {/* Admin-Only Universal Click-to-Edit Modal (Works on ANY Text, Card, Heading, Badge, or Image) */}
      {isAdmin && editMode && selectedTarget && (
        <div
          data-admin-ui="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          onClick={() => {
            setSelectedTarget(null);
            setSelectedExistingEdit(null);
          }}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-emerald-500/50 bg-[#0d1220] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-mono font-bold uppercase">
                  {selectedTarget.kind === 'image' ? 'Image' : selectedTarget.tag}
                </span>
                <span className="text-xs font-bold text-white">
                  Edit Live Content ({selectedGame.toUpperCase()} • {activeTab})
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedTarget(null);
                  setSelectedExistingEdit(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedTarget.kind === 'image' ? (
              <div className="space-y-3">
                <div
                  className={`relative h-56 rounded-xl overflow-hidden border border-slate-700 bg-slate-950 select-none ${
                    draggingImg ? 'cursor-grabbing ring-2 ring-amber-400' : 'cursor-grab'
                  }`}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDraggingImg(true);
                    imgDragStartRef.current = {
                      x: e.clientX,
                      y: e.clientY,
                      posX: domImgPosX,
                      posY: domImgPosY
                    };
                  }}
                  onPointerMove={(e) => {
                    if (!draggingImg || !imgDragStartRef.current) return;
                    const dx = e.clientX - imgDragStartRef.current.x;
                    const dy = e.clientY - imgDragStartRef.current.y;
                    setDomImgPosX(clamp(Math.round(imgDragStartRef.current.posX - dx * 0.35), 0, 100));
                    setDomImgPosY(clamp(Math.round(imgDragStartRef.current.posY - dy * 0.35), 0, 100));
                  }}
                  onPointerUp={(e) => {
                    setDraggingImg(false);
                    imgDragStartRef.current = null;
                    try {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    } catch {}
                  }}
                  onWheel={(e) => {
                    e.preventDefault();
                    const delta = e.deltaY < 0 ? 0.08 : -0.08;
                    setDomImgZoom((z) => clamp(Number((z + delta).toFixed(2)), 0.8, 2.5));
                  }}
                >
                  <img
                    src={normalizeUniversalImageUrl(domImgSrcDraft) || selectedTarget.currentSrc}
                    alt="Preview"
                    draggable={false}
                    style={{
                      objectPosition: `${domImgPosX}% ${domImgPosY}%`,
                      transform: `scale(${domImgZoom})`
                    }}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  <div className="pointer-events-none absolute top-2 left-2 px-2 py-1 rounded bg-slate-950/90 border border-amber-400/50 text-[10px] font-mono text-amber-200 inline-flex items-center gap-1">
                    <Move className="w-3 h-3 text-amber-400" />
                    <span>
                      Drag to pan • Wheel to zoom ({Math.round(domImgZoom * 100)}%) • X:{domImgPosX}% Y:{domImgPosY}%
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-slate-400">
                    Image URL (Imgur links auto-converted)
                  </label>
                  <input
                    type="url"
                    value={domImgSrcDraft}
                    onChange={(e) => setDomImgSrcDraft(e.target.value)}
                    placeholder="https://i.imgur.com/..."
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-[11px] font-mono text-slate-400">
                  Live Text Content (published globally to all visitors)
                </label>
                <textarea
                  rows={domTextDraft.length > 100 ? 5 : 3}
                  autoFocus
                  value={domTextDraft}
                  onChange={(e) => setDomTextDraft(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none text-sm text-white leading-relaxed"
                />
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={domHiddenDraft}
                onChange={(e) => setDomHiddenDraft(e.target.checked)}
                className="rounded border-slate-600 bg-slate-900 accent-rose-500"
              />
              <EyeOff className="w-3.5 h-3.5 text-rose-400" />
              <span>Hide this element from visitors</span>
            </label>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
              {selectedExistingEdit ? (
                <button
                  type="button"
                  onClick={() => void handleRevertUniversalEdit(selectedExistingEdit)}
                  disabled={saving}
                  className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/40 text-xs font-bold text-rose-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Original</span>
                </button>
              ) : (
                <span className="text-[10px] font-mono text-slate-500">
                  Tip: Hold Alt + Click to follow links while editing
                </span>
              )}
              <button
                type="button"
                onClick={() => void handleSaveUniversalEdit()}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Publishing...' : 'Publish Live'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin-Only Page Edits History Drawer */}
      {isAdmin && editMode && showEditsDrawer && (
        <div
          data-admin-ui="true"
          className="fixed bottom-32 right-4 z-50 w-[min(24rem,92vw)] max-h-[55vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0d1220]/98 p-4 shadow-2xl space-y-3 backdrop-blur-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-emerald-300">
              Live Edits on This Page ({pageUniversalEdits.length})
            </span>
            <button
              type="button"
              onClick={() => setShowEditsDrawer(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {pageUniversalEdits.length === 0 ? (
            <p className="text-xs text-slate-400">
              No universal content edits on this page yet. Click any heading, card, text, or image to edit it live.
            </p>
          ) : (
            <>
              <div className="space-y-2">
                {pageUniversalEdits.map((ed) => (
                  <div
                    key={ed.id}
                    className="p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] font-mono text-emerald-300">
                          {ed.kind === 'image' ? 'IMG' : ed.tag}
                        </span>
                        {ed.hidden && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-950 text-[9px] font-mono text-rose-300">
                            Hidden
                          </span>
                        )}
                      </div>
                      <div className="text-slate-200 truncate">
                        {ed.kind === 'image' ? ed.newSrc : ed.newText}
                      </div>
                      {ed.originalText && (
                        <div className="text-[10px] text-slate-500 truncate">
                          Was: {ed.originalText}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRevertUniversalEdit(ed)}
                      disabled={saving}
                      className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 border border-slate-700 text-rose-400 shrink-0 cursor-pointer"
                      title="Revert to original"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void handleRevertAllPageEdits()}
                disabled={saving}
                className="w-full py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/40 text-xs font-bold text-rose-200 cursor-pointer"
              >
                Reset All Page Edits
              </button>
            </>
          )}
        </div>
      )}

      {/* Floating Bottom-Right Admin Inline Toggle (Follows Scroll, Admin-Only) */}
      {isAdmin && (
        <div
          data-admin-ui="true"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-4 z-40 flex flex-col items-end gap-2"
        >
          {editMode && (
            <div className="flex flex-col items-end gap-1.5 p-2 rounded-xl bg-[#0d1220]/95 border border-slate-700 shadow-2xl backdrop-blur-md max-w-[92vw]">
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-950/60 border border-emerald-500/30 text-[10px] font-mono text-emerald-200">
                <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate max-w-[76vw] sm:max-w-none">
                  {clickToEdit
                    ? 'Click ANY text, card, or image to edit live · Alt+Click to navigate'
                    : 'Click-to-Edit paused (browse freely)'}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setClickToEdit((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer ${
                    clickToEdit
                      ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                  title="Toggle click-to-edit on page elements (or hold Alt+Click to navigate)"
                >
                  <MousePointerClick className="w-3 h-3" />
                  <span>{clickToEdit ? 'Click-Edit: ON' : 'Click-Edit: Paused'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditsDrawer((v) => !v)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-mono inline-flex items-center gap-1 cursor-pointer"
                  title="View or reset live edits on this page"
                >
                  <History className="w-3 h-3 text-emerald-400" />
                  <span>Edits ({pageUniversalEdits.length})</span>
                </button>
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
