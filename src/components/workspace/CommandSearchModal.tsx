'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, FileCode2, Search, X } from 'lucide-react';
import { findAuthoredReference } from '@/lib/academy/authored-content';
import { lessons, references } from '@/lib/academy/curriculum';
import { useAcademy } from '@/lib/academy/store';
import { useWorkspaceCatalog, useWorkspaceLessonNavigation } from './WorkspaceCourseContext';

function SearchModalPanel({ onClose }: { onClose: () => void }) {
  const selectLesson = useWorkspaceLessonNavigation();
  const { access } = useWorkspaceCatalog();
  const selectReference = useAcademy((s) => s.selectReference);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedLessons = lessons
      .filter((l) =>
        !q
          ? access.get(l.id) !== 'planned'
          : `${l.id} ${l.title} ${l.track} ${l.module}`.toLowerCase().includes(q)
      )
      .slice(0, 24);

    const matchedRefs = references
      .filter((r) =>
        !q
          ? Boolean(findAuthoredReference(r.category, r.title))
          : `${r.title} ${r.category} ${r.slug}`.toLowerCase().includes(q)
      )
      .slice(0, 16);

    return { matchedLessons, matchedRefs };
  }, [query, access]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      role="dialog"
      aria-modal="true"
      aria-label="Search academy"
      onClick={(e) => e.stopPropagation()}
      className="liquid-glass-elevated w-full max-w-2xl overflow-hidden rounded-[26px]"
    >
      {/* Spotlight Search Header */}
      <div className="flex items-center gap-3 border-b border-slate-900/[0.08] px-5 py-3.5 dark:border-white/[0.09]">
        <Search className="h-4.5 w-4.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose();
          }}
          placeholder="Search all 889 topics or 303 reference subjects..."
          aria-label="Global curriculum and reference search"
          className="min-w-0 flex-1 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        <kbd className="hidden rounded-lg border border-slate-900/10 bg-slate-900/[0.05] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 sm:inline-block dark:border-white/12 dark:bg-white/[0.07] dark:text-slate-400">
          ESC
        </kbd>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.09] dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Results List */}
      <div className="max-h-[60vh] overflow-y-auto p-3">
        {!query.trim() && (
          <div className="mb-2.5 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
            Showing available lessons &amp; references · Type to search all 889 topics &amp; 303 subjects
          </div>
        )}

        {results.matchedLessons.length > 0 && (
          <div className="mb-4">
            <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Curriculum topics ({results.matchedLessons.length})
            </div>
            <div className="space-y-1">
              {results.matchedLessons.map((l) => {
                const format = access.get(l.id);
                const isReading = format === 'reading';
                const isPublished = format === 'published';
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      selectLesson(l.id);
                      onClose();
                    }}
                    className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.07]"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                      <FileCode2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {l.id} · {l.title}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {l.track} / {l.module}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                        isPublished
                          ? 'border-emerald-500/30 bg-emerald-500/[0.11] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/[0.12] dark:text-emerald-300'
                          : isReading
                            ? 'border-indigo-500/30 bg-indigo-500/[0.11] text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-400/[0.12] dark:text-indigo-300'
                            : 'border-slate-900/[0.08] bg-slate-900/[0.04] text-slate-500 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-400'
                      }`}
                    >
                      {isPublished
                        ? 'Guided lesson'
                        : isReading
                          ? 'Reading lesson'
                          : 'Planned'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {results.matchedRefs.length > 0 && (
          <div>
            <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Reference encyclopedia ({results.matchedRefs.length})
            </div>
            <div className="space-y-1">
              {results.matchedRefs.map((r) => {
                const isAuthored = Boolean(findAuthoredReference(r.category, r.title));
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      selectReference(r.id);
                      onClose();
                    }}
                    className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.07]"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-indigo-500/25 bg-indigo-500/[0.1] text-indigo-600 dark:border-indigo-400/25 dark:bg-indigo-400/[0.12] dark:text-indigo-300">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {r.title}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {r.category}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                        isAuthored
                          ? 'border-emerald-500/30 bg-emerald-500/[0.11] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/[0.12] dark:text-emerald-300'
                          : 'border-slate-900/[0.08] bg-slate-900/[0.04] text-slate-500 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-400'
                      }`}
                    >
                      {isAuthored ? 'Reference' : 'Indexed'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {results.matchedLessons.length === 0 && results.matchedRefs.length === 0 && (
          <p className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No matching topics or reference subjects found.
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default function CommandSearchModal() {
  const open = useAcademy((s) => s.commandOpen);
  const setOpen = useAcademy((s) => s.setCommandOpen);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[85] flex items-start justify-center bg-slate-950/35 px-4 pt-[12vh] backdrop-blur-md dark:bg-black/60"
        >
          <SearchModalPanel onClose={() => setOpen(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
