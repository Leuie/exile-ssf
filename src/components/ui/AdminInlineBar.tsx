import React, { useEffect, useState } from 'react';
import { ShieldCheck, Pencil, Save, Trash2, X, Wrench } from 'lucide-react';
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

export const AdminInlineBar: React.FC<AdminInlineBarProps> = ({
  userAccount,
  activeTab,
  selectedGame,
  onOpenAdminPortal
}) => {
  const isAdmin = Boolean(userAccount?.isAdmin);
  const [editMode, setEditMode] = useState<boolean>(isAdminInlineEditEnabled);
  const [overrides, setOverrides] = useState<Record<string, any>>({});
  const [editingBanner, setEditingBanner] = useState<boolean>(false);
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftBody, setDraftBody] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  const pageOverrideKey = `page_notice:${selectedGame}:${activeTab}`;
  const currentNotice = overrides[pageOverrideKey] as { title?: string; body?: string } | undefined;

  useEffect(() => {
    void fetchSiteOverrides().then(setOverrides);
    const unsub1 = subscribeSiteOverrides(setOverrides);
    const unsub2 = subscribeAdminInlineEdit(setEditMode);
    return () => {
      unsub1();
      unsub2();
    };
  }, []);

  const openEditor = () => {
    setDraftTitle(currentNotice?.title || '');
    setDraftBody(currentNotice?.body || '');
    setEditingBanner(true);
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

      {/* Floating Bottom-Right Admin Inline Toggle (Follows Scroll, Admin-Only) */}
      {isAdmin && (
        <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-4 z-40 flex flex-col items-end gap-2">
          {editMode && (
            <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-[#0d1220]/95 border border-slate-700 shadow-2xl backdrop-blur-md">
              <button
                type="button"
                onClick={openEditor}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                title="Add or edit a live notice on this page"
              >
                <Pencil className="w-3 h-3" />
                <span>{currentNotice ? 'Edit Notice' : '+ Page Notice'}</span>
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
