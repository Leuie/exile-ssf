import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  NotebookPen,
  Plus,
  Trash2,
  Cloud,
  Pencil,
  Eraser,
  Download,
  RotateCcw,
  Save,
  Lock,
  Pin,
  Search,
  ArrowUp,
  ArrowDown,
  Copy,
  CheckCircle2
} from 'lucide-react';
import type { UserAccount } from '../../types';
import { fetchUserToolState, saveUserToolState } from '../../services/cloudSync';
import { loadPoe2GameData } from '../../utils/poe2GameData';
import { buildPoeWikiUrl } from '../assets/assetEngine';

type NoteFolder = 'General' | 'Crafting' | 'Bossing' | 'Gear Goals';

interface NoteItem {
  id: string;
  title: string;
  body: string;
  folder: NoteFolder;
  pinned?: boolean;
  updatedAt: string;
}

interface NotesWhiteboardViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

const FOLDERS: Array<'All' | NoteFolder> = ['All', 'General', 'Crafting', 'Bossing', 'Gear Goals'];
const PEN_COLORS = ['#f8fafc', '#38bdf8', '#fbbf24', '#34d399', '#f43f5e', '#c084fc'];

export const NotesWhiteboardView: React.FC<NotesWhiteboardViewProps> = ({
  selectedGame,
  onSelectGame,
  userAccount
}) => {
  const ownerKey = (userAccount?.displayName || 'guest').toLowerCase();
  const storageKey = `exile_ssf_notes_v2_${ownerKey}_${selectedGame}`;
  const cloudKey = `notes_scratchpad_${selectedGame}`;

  const [mode, setMode] = useState<'notes' | 'whiteboard'>('notes');
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [draftTitle, setDraftTitle] = useState<string>('');
  const [draftBody, setDraftBody] = useState<string>('');
  const [draftFolder, setDraftFolder] = useState<NoteFolder>('General');
  const [hasUnsaved, setHasUnsaved] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveNotice, setSaveNotice] = useState<string>('');
  const [refDraft, setRefDraft] = useState<string>('');
  const [refSuggestions, setRefSuggestions] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    if (selectedGame === 'poe2') {
      loadPoe2GameData().then((d) => {
        if (cancelled || !d) return;
        const names = [
          ...(d.gems || []).map((g) => g.name),
          ...(d.emotionRecipes || []).map((r) => r.name)
        ];
        setRefSuggestions(Array.from(new Set(names)).sort());
      });
    } else {
      fetch('/data/poe1-gems.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (cancelled || !Array.isArray(d?.gems)) return;
          setRefSuggestions(d.gems.map((g: any) => g.name).filter(Boolean));
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [selectedGame]);
  const [cloudSynced, setCloudSynced] = useState<boolean>(false);
  const [folderFilter, setFolderFilter] = useState<'All' | NoteFolder>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Whiteboard state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [penColor, setPenColor] = useState<string>('#38bdf8');
  const [eraser, setEraser] = useState<boolean>(false);

  const normalizeNotes = (rawList: any[]): NoteItem[] =>
    rawList.map((n, idx) => ({
      id: String(n?.id || `note-${Date.now()}-${idx}`),
      title: String(n?.title || 'Untitled Note'),
      body: String(n?.body || ''),
      folder: (['General', 'Crafting', 'Bossing', 'Gear Goals'].includes(n?.folder) ? n.folder : 'General') as NoteFolder,
      pinned: Boolean(n?.pinned),
      updatedAt: String(n?.updatedAt || new Date().toISOString())
    }));

  const selectNote = (note: NoteItem | null) => {
    if (!note) {
      setActiveId('');
      setDraftTitle('');
      setDraftBody('');
      setDraftFolder('General');
      setHasUnsaved(false);
      return;
    }
    setActiveId(note.id);
    setDraftTitle(note.title);
    setDraftBody(note.body);
    setDraftFolder(note.folder);
    setHasUnsaved(false);
  };

  useEffect(() => {
    let initial: NoteItem[] = [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) initial = normalizeNotes(parsed);
      }
    } catch {}
    if (initial.length === 0) {
      initial = [
        {
          id: `note-${Date.now()}`,
          title: selectedGame === 'poe2' ? 'PoE 2 Build & Atlas Goals' : 'PoE 1 SSF Crafting & Goals',
          body:
            selectedGame === 'poe2'
              ? '- Track Spirit bosses & +10% Res rewards\n- Target Distilled Emotions for amulet instill\n- Waystone tier progression notes'
              : '- Target Essences / Harvest crafts\n- Next gear upgrade slot\n- Boss / Voidstone checklist',
          folder: 'Gear Goals',
          pinned: true,
          updatedAt: new Date().toISOString()
        }
      ];
    }
    setNotes(initial);
    selectNote(initial[0]);
    setCloudSynced(false);

    if (userAccount?.displayName) {
      fetchUserToolState<NoteItem[]>(userAccount.displayName, cloudKey).then((remote) => {
        if (Array.isArray(remote) && remote.length > 0) {
          const norm = normalizeNotes(remote);
          setNotes(norm);
          selectNote(norm[0]);
          setCloudSynced(true);
        }
      });
    }
  }, [selectedGame, userAccount?.displayName]);

  const persistAll = async (next: NoteItem[], label = 'Saved!') => {
    setNotes(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
    if (userAccount?.displayName) {
      setSaving(true);
      const ok = await saveUserToolState(userAccount.displayName, cloudKey, next);
      setSaving(false);
      if (ok) setCloudSynced(true);
      setSaveNotice(ok ? `${label} (Cloud Synced)` : `${label} (Local)`);
    } else {
      setSaveNotice(`${label} (Saved Locally)`);
    }
    setTimeout(() => setSaveNotice(''), 2500);
  };

  const handleSaveCurrentNote = async () => {
    if (!activeId) return;
    const nowIso = new Date().toISOString();
    const next = notes.map((n) =>
      n.id === activeId
        ? {
            ...n,
            title: draftTitle.trim() || 'Untitled Note',
            body: draftBody,
            folder: draftFolder,
            updatedAt: nowIso
          }
        : n
    );
    setHasUnsaved(false);
    await persistAll(next, 'Note saved');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && mode === 'notes') {
        e.preventDefault();
        void handleSaveCurrentNote();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleAddNote = async () => {
    const created: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'New Private Note',
      body: '',
      folder: folderFilter === 'All' ? 'General' : folderFilter,
      pinned: false,
      updatedAt: new Date().toISOString()
    };
    const next = [created, ...notes];
    selectNote(created);
    await persistAll(next, 'Note created');
  };

  const handleDuplicateNote = async (note: NoteItem) => {
    const copy: NoteItem = {
      ...note,
      id: `note-${Date.now()}`,
      title: `${note.title} (Copy)`,
      pinned: false,
      updatedAt: new Date().toISOString()
    };
    const next = [copy, ...notes];
    selectNote(copy);
    await persistAll(next, 'Note duplicated');
  };

  const handleTogglePin = async (id: string) => {
    const next = notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
    await persistAll(next, 'Order updated');
  };

  const handleMoveNote = async (id: string, direction: -1 | 1) => {
    const idx = notes.findIndex((n) => n.id === id);
    if (idx === -1) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= notes.length) return;
    const next = [...notes];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    await persistAll(next, 'Order updated');
  };

  const handleDeleteNote = async (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    if (activeId === id) selectNote(next[0] || null);
    await persistAll(next, 'Note deleted');
  };

  const visibleNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (folderFilter !== 'All' && n.folder !== folderFilter) return false;
        if (!q) return true;
        return n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [notes, folderFilter, searchQuery]);

  // Whiteboard Pointer Events (Mouse + Touch)
  const getCanvasPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastPtRef.current = getCanvasPt(e);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPt(e);
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = eraser ? '#090d16' : penColor;
    ctx.lineWidth = eraser ? 20 : 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const onPointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const downloadBoard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `exile-ssf-${selectedGame}-whiteboard.png`;
    a.click();
  };

  return (
    <div className="w-full space-y-5 pb-16 font-sans text-slate-200">
      {/* Header */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0e1320] via-sky-950/25 to-[#0e1320] shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-widest text-sky-400">
            <NotebookPen className="w-4 h-4" />
            <span>Personal Scratchpad ({selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'})</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] text-amber-200 normal-case">
              <Lock className="w-3 h-3" />
              <span>Private to {userAccount ? `@${userAccount.displayName}` : 'This Browser'} Only</span>
            </span>
            {cloudSynced && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] text-emerald-300 normal-case">
                <Cloud className="w-3 h-3" />
                <span>Cloud Synced</span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
            Notes &amp; Mini Whiteboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Organize your private crafting plans, boss reminders, and gear checklists by folder. Only your own signed-in account can read or edit your notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('notes')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                mode === 'notes' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Notes ({notes.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('whiteboard')}
              className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                mode === 'whiteboard' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Whiteboard
            </button>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => onSelectGame?.('poe1')}
              className={`px-2.5 py-1.5 rounded-lg cursor-pointer ${
                selectedGame === 'poe1' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              PoE 1
            </button>
            <button
              type="button"
              onClick={() => onSelectGame?.('poe2')}
              className={`px-2.5 py-1.5 rounded-lg cursor-pointer ${
                selectedGame === 'poe2' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              PoE 2
            </button>
          </div>
        </div>
      </div>

      {mode === 'notes' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Sidebar Note Organizer */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0d1220] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleAddNote()}
                className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Note</span>
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your notes..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-400"
              />
            </div>

            {/* Folder Filter Pills */}
            <div className="flex flex-wrap gap-1">
              {FOLDERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFolderFilter(f)}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-mono cursor-pointer ${
                    folderFilter === f
                      ? 'bg-sky-500/20 border-sky-400/50 text-sky-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Notes List */}
            <div className="space-y-1.5 max-h-[440px] overflow-y-auto pr-0.5">
              {visibleNotes.map((n) => (
                <div
                  key={n.id}
                  onClick={() => selectNote(n)}
                  className={`p-3 rounded-xl border cursor-pointer space-y-1.5 transition-colors ${
                    activeId === n.id
                      ? 'bg-indigo-600/20 border-indigo-400/50 text-white'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate flex items-center gap-1">
                        {n.pinned && <Pin className="w-3 h-3 text-amber-400 shrink-0" />}
                        <span className="truncate">{n.title || 'Untitled Note'}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {n.folder} • {new Date(n.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Quick Organize Row */}
                  <div className="flex items-center justify-end gap-1 pt-1 border-t border-slate-800/70">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleTogglePin(n.id);
                      }}
                      className={`p-1 rounded hover:bg-slate-800 cursor-pointer ${
                        n.pinned ? 'text-amber-400' : 'text-slate-500 hover:text-amber-300'
                      }`}
                      title={n.pinned ? 'Unpin note' : 'Pin note to top'}
                    >
                      <Pin className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleMoveNote(n.id, -1);
                      }}
                      className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-800 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleMoveNote(n.id, 1);
                      }}
                      className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-800 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDuplicateNote(n);
                      }}
                      className="p-1 rounded text-slate-500 hover:text-sky-300 hover:bg-slate-800 cursor-pointer"
                      title="Duplicate note"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteNote(n.id);
                      }}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                      title="Delete note"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
              {visibleNotes.length === 0 && (
                <div className="text-xs text-slate-500 text-center py-6">
                  No notes match that filter. Click &quot;New Note&quot; to create one.
                </div>
              )}
            </div>
          </div>

          {/* Note Editor with Explicit Save Button */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0d1220] p-4 space-y-3">
            {activeId ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => {
                      setDraftTitle(e.target.value);
                      setHasUnsaved(true);
                    }}
                    placeholder="Rename Note Title..."
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-white focus:outline-none focus:border-indigo-400"
                  />
                  <select
                    value={draftFolder}
                    onChange={(e) => {
                      setDraftFolder(e.target.value as NoteFolder);
                      setHasUnsaved(true);
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-400"
                  >
                    {(['General', 'Crafting', 'Bossing', 'Gear Goals'] as NoteFolder[]).map((f) => (
                      <option key={f} value={f}>
                        Folder: {f}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => void handleSaveCurrentNote()}
                    disabled={saving}
                    className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      hasUnsaved
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                    }`}
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : hasUnsaved ? 'Save Note *' : 'Save Note'}</span>
                  </button>
                </div>

                {saveNotice && (
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{saveNotice}</span>
                  </div>
                )}

                {/* Quick Insert Official Gem / Notable Wiki Reference */}
                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="text"
                    list={`notes-ref-list-${selectedGame}`}
                    value={refDraft}
                    onChange={(e) => setRefDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && refDraft.trim()) {
                        e.preventDefault();
                        const name = refDraft.trim();
                        const link = `[${name}](${buildPoeWikiUrl(name, selectedGame)})`;
                        setDraftBody((prev) => (prev ? `${prev}\n- ${link}` : `- ${link}`));
                        setHasUnsaved(true);
                        setRefDraft('');
                      }
                    }}
                    placeholder={`Quick-insert ${selectedGame === 'poe2' ? 'PoE 2 Gem or Notable' : 'PoE 1 Gem'} wiki link...`}
                    className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-200 placeholder-slate-500"
                  />
                  <datalist id={`notes-ref-list-${selectedGame}`}>
                    {refSuggestions.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                  <button
                    type="button"
                    disabled={!refDraft.trim()}
                    onClick={() => {
                      const name = refDraft.trim();
                      if (!name) return;
                      const link = `[${name}](${buildPoeWikiUrl(name, selectedGame)})`;
                      setDraftBody((prev) => (prev ? `${prev}\n- ${link}` : `- ${link}`));
                      setHasUnsaved(true);
                      setRefDraft('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold cursor-pointer disabled:opacity-40 shrink-0"
                  >
                    + Insert Link
                  </button>
                </div>

                <textarea
                  rows={16}
                  value={draftBody}
                  onChange={(e) => {
                    setDraftBody(e.target.value);
                    setHasUnsaved(true);
                  }}
                  placeholder="Write your private crafting plan, boss notes, or gear checklist here... (Press Ctrl+S or click Save Note)"
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm font-mono text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-400"
                />
              </>
            ) : (
              <div className="py-16 text-center text-xs text-slate-500">
                Select a note on the left or click &quot;New Note&quot; to get started.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-[#0d1220] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {PEN_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setPenColor(c);
                    setEraser(false);
                  }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    !eraser && penColor === c ? 'border-white scale-110' : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Pen color ${c}`}
                />
              ))}
              <button
                type="button"
                onClick={() => setEraser((v) => !v)}
                className={`ml-2 px-2.5 py-1 rounded-lg border text-xs font-mono inline-flex items-center gap-1 cursor-pointer ${
                  eraser
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                {eraser ? <Eraser className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                <span>{eraser ? 'Eraser On' : 'Pen'}</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearBoard}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
              <button
                type="button"
                onClick={downloadBoard}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save PNG</span>
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={1200}
            height={620}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="w-full h-[420px] sm:h-[520px] rounded-xl border border-slate-800 bg-[#090d16] touch-none cursor-crosshair"
          />
        </div>
      )}
    </div>
  );
};
