import React from 'react';
import { ChevronDown, ChevronUp, ListTree, ChevronsUpDown } from 'lucide-react';

export interface GuideTocItem {
  id: string;
  label: string;
  shortNote?: string;
  icon?: React.ReactNode;
  accentClass?: string;
}

interface GuideTableOfContentsProps {
  items: GuideTocItem[];
  onJump: (id: string) => void;
  allOpen: boolean;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  title?: string;
}

export const GuideTableOfContents: React.FC<GuideTableOfContentsProps> = ({
  items,
  onJump,
  allOpen,
  onExpandAll,
  onCollapseAll,
  title = 'Table of Contents'
}) => {
  return (
    <nav
      aria-label={title}
      className="relative z-10 pt-3.5 border-t border-slate-800/90 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
          <ListTree className="w-3.5 h-3.5 text-amber-400" />
          <span>{title}</span>
          <span className="text-slate-600">•</span>
          <span className="normal-case font-sans font-normal text-slate-400">
            Click any section to open and jump straight to it
          </span>
        </div>

        <button
          type="button"
          onClick={allOpen ? onCollapseAll : onExpandAll}
          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-[11px] font-mono font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ChevronsUpDown className="w-3.5 h-3.5 text-indigo-400" />
          <span>{allOpen ? 'Collapse All' : 'Expand All'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onJump(item.id)}
            className="group px-3 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-slate-800 hover:border-indigo-400/50 text-left transition-all cursor-pointer flex items-center gap-2.5"
          >
            <span className="w-5 h-5 rounded-md bg-slate-900 border border-slate-700/80 text-[10px] font-mono font-bold text-slate-400 group-hover:text-amber-300 group-hover:border-amber-500/40 flex items-center justify-center shrink-0">
              {idx + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-200 group-hover:text-white truncate flex items-center gap-1.5">
                {item.icon && <span className={item.accentClass || 'text-slate-400'}>{item.icon}</span>}
                <span className="truncate">{item.label}</span>
              </div>
              {item.shortNote && (
                <div className="text-[10px] text-slate-500 truncate">{item.shortNote}</div>
              )}
            </div>
          </button>
        ))}
      </div>
    </nav>
  );
};

interface GuideCollapsibleSectionProps {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  icon?: React.ReactNode;
  accent?: 'emerald' | 'amber' | 'sky' | 'purple' | 'rose' | 'cyan' | 'indigo';
  isOpen: boolean;
  onToggle: () => void;
  badge?: React.ReactNode;
  children: React.ReactNode;
}

const ACCENT_MAP: Record<
  NonNullable<GuideCollapsibleSectionProps['accent']>,
  { border: string; eyebrow: string; iconBg: string }
> = {
  emerald: {
    border: 'border-emerald-500/30',
    eyebrow: 'text-emerald-400',
    iconBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
  },
  amber: {
    border: 'border-amber-500/30',
    eyebrow: 'text-amber-400',
    iconBg: 'bg-amber-500/15 border-amber-500/30 text-amber-400'
  },
  sky: {
    border: 'border-sky-500/30',
    eyebrow: 'text-sky-400',
    iconBg: 'bg-sky-500/15 border-sky-500/30 text-sky-400'
  },
  purple: {
    border: 'border-purple-500/30',
    eyebrow: 'text-purple-400',
    iconBg: 'bg-purple-500/15 border-purple-500/30 text-purple-400'
  },
  rose: {
    border: 'border-rose-500/30',
    eyebrow: 'text-rose-400',
    iconBg: 'bg-rose-500/15 border-rose-500/30 text-rose-400'
  },
  cyan: {
    border: 'border-cyan-500/30',
    eyebrow: 'text-cyan-400',
    iconBg: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400'
  },
  indigo: {
    border: 'border-indigo-500/35',
    eyebrow: 'text-indigo-300',
    iconBg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
  }
};

export const GuideCollapsibleSection: React.FC<GuideCollapsibleSectionProps> = ({
  id,
  eyebrow,
  title,
  summary,
  icon,
  accent = 'indigo',
  isOpen,
  onToggle,
  badge,
  children
}) => {
  const styles = ACCENT_MAP[accent];

  return (
    <section
      id={id}
      className={`scroll-mt-24 rounded-2xl border transition-colors shadow-lg overflow-hidden ${
        isOpen ? `${styles.border} bg-slate-900/85` : 'border-slate-800 bg-slate-900/65 hover:border-slate-700'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-body`}
        className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-800/30 transition-colors cursor-pointer"
      >
        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          {icon && (
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${styles.iconBg}`}>
              {icon}
            </div>
          )}
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className={`text-[10px] font-mono font-bold uppercase tracking-widest ${styles.eyebrow}`}>
              {eyebrow}
            </div>
            <h2 className="text-lg sm:text-xl font-cinzel font-bold text-white leading-snug">
              {title}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{summary}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {badge}
          <span className="w-8 h-8 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-center text-slate-400">
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
      </button>

      {isOpen && (
        <div id={`${id}-body`} className="px-4 sm:px-6 pb-6 pt-4 border-t border-slate-800/90 space-y-5">
          {children}
        </div>
      )}
    </section>
  );
};
