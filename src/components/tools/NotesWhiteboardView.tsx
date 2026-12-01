import React, { useEffect, useRef, useState } from 'react';
import {
  NotebookPen,
  Plus,
  Trash2,
  Cloud,
  Pencil,
  Eraser,
  Download,
  RotateCcw
} from 'lucide-react';
import type { UserAccount } from '../../types';
import { fetchUserToolState, saveUserToolState } from '../../services/cloudSync';

interface NoteItem {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

interface NotesWhiteboardViewProps {
  selectedGame: 'poe1' | 'poe2';
  onSelectGame?: (game: 'poe1' | 'poe2') => void;
  userAccount?: UserAccount | null;
}

const PEN_COLORS = ['#f8fafc', '#38bdf8', '#fbbf24', '#34d399', '#f43f5e', '#c084fc'];

export const NotesWhiteboardView: React.FC<NotesWhiteboardViewProps> = ({
  selectedGame,
  onSelectGame,
  userAccount
}) => {
  const storageKey = `exile_ssf_notes_v1_${selectedGame}`;
  const cloudKey = `notes_scratchpad_${selectedGame}`;

  const [mode, setMode] = useState<'notes' | 'whiteboard'>('notes');
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [cloudSynced, setCloudSynced] = useState<boolean>(false);

  // Whiteboard state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [penColor, setPenColor] = useState<string>('#38bdf8');
  const [eraser, setEraser] = useState<boolean>(false);

  useEffect(() => {
    let initial: NoteItem[] = [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) initial = parsed;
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
          updatedAt: new Date().toISOString()
        }
      ];
    }
    setNotes(initial);
    setActiveId(initial[0].id);

    if (userAccount?.displayName) {
      fetchUserToolState<NoteItem[]>(userAccount.displayName, cloudKey).then((remote) => {
        if (Array.isArray(remote) && remote.length > 0) {
          setNotes(remote);
          setActiveId(remote[0].id);
          setCloudSynced(true);
        }
      });
    }
  }, [selectedGame, userAccount?.displayName]);

  const persistNotes = (next: NoteItem[]) => {
    setNotes(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
    if (userAccount?.displayName) {
      void saveUserToolState(userAccount.displayName, cloudKey, next).then((ok) => {
        if (ok) setCloudSynced(true);
      });
    }
  };

  const activeNote = notes.find((n) => n.id === activeId) || notes[0] || null;

  const handleAddNote = () => {
    const created: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      body: '',
      updatedAt: new Date().toISOString()
    };
    const next = [created, ...notes];
    persistNotes(next);
    setActiveId(created.id);
  };

  const handleUpdateActive = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    const next = notes.map((n) =>
      n.id === activeNote.id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
    );
    persistNotes(next);
  };

  const handleDeleteNote = (id: string) => {
    const next = notes.filter((n) => n.id !== id);
    persistNotes(next);
    if (activeId === id) setActiveId(next[0]?.id || '');
  };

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
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-sky-400">
            <NotebookPen className="w-4 h-4" />
            <span>Personal Scratchpad ({selectedGame === 'poe2' ? 'PoE 2' : 'PoE 1'})</span>
            {cloudSynced && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] text-emerald-300 normal-case">
                <Cloud className="w-3 h-3" />
                <span>Cloud Saved</span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-cinzel font-bold text-white">
            Notes &amp; Mini Whiteboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Keep your crafting checklists, boss reminders, and Atlas sketches saved separately for PoE 1 and PoE 2.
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
              Notes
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
          {/* Sidebar Note List */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0d1220] p-4 space-y-3">
            <button
              type="button"
              onClick={handleAddNote}
              className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Note</span>
            </button>
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
              {notes.map((n) => (
                <div
                  key={n.id}
                  onClick={() => setActiveId(n.id)}
                  className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                    activeNote?.id === n.id
                      ? 'bg-indigo-600/20 border-indigo-400/50 text-white'
                      : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{n.title || 'Untitled Note'}</div>
                    <div className="text-[10px] font-mono text-slate-500">
                      {new Date(n.updatedAt).toLocaleDateString()}
                    </div>
                  </div>
                  {notes.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNote(n.id);
                      }}
                      className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                      aria-label="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Note Editor */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0d1220] p-4 space-y-3">
            {activeNote && (
              <>
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => handleUpdateActive({ title: e.target.value })}
                  placeholder="Note Title..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-white focus:outline-none focus:border-indigo-400"
                />
                <textarea
                  rows={16}
                  value={activeNote.body}
                  onChange={(e) => handleUpdateActive({ body: e.target.value })}
                  placeholder="Write your crafting plan, boss notes, or gear checklist here..."
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm font-mono text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-400"
                />
              </>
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
