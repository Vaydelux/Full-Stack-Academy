'use client';

import { useEffect, useRef } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eraser,
  StickyNote,
  Terminal,
} from 'lucide-react';
import { lessonMap } from '@/lib/academy/curriculum';
import { useAcademy } from '@/lib/academy/store';

export default function ConsoleNotesDrawer() {
  const drawerTab = useAcademy((s) => s.drawerTab);
  const setDrawerTab = useAcademy((s) => s.setDrawerTab);
  const drawerOpen = useAcademy((s) => s.drawerOpen);
  const toggleDrawer = useAcademy((s) => s.toggleDrawer);
  const drawerHeight = useAcademy((s) => s.drawerHeight);
  const setDrawerHeight = useAcademy((s) => s.setDrawerHeight);
  const consoleLogs = useAcademy((s) => s.consoleLogs);
  const clearConsole = useAcademy((s) => s.clearConsole);
  const consoleBadge = useAcademy((s) => s.consoleBadge);
  const selectedLessonId = useAcademy((s) => s.selectedLessonId);
  const progress = useAcademy((s) => s.progress);
  const setNote = useAcademy((s) => s.setNote);

  const dragRef = useRef(false);
  const currentLesson = lessonMap.get(selectedLessonId);
  const noteText = progress.notes[selectedLessonId] ?? '';

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragRef.current) return;
      setDrawerHeight(window.innerHeight - e.clientY - 56);
    };
    const up = () => {
      dragRef.current = false;
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [setDrawerHeight]);

  const levelColor: Record<string, string> = {
    log: 'text-slate-700 dark:text-slate-300',
    info: 'glass-accent-text',
    warn: 'text-amber-700 dark:text-amber-300',
    error: 'text-rose-700 dark:text-rose-300',
  };
  const levelDot: Record<string, string> = {
    log: 'bg-slate-400 dark:bg-slate-500',
    info: 'bg-[var(--accent)]',
    warn: 'bg-amber-500 dark:bg-amber-400',
    error: 'bg-rose-500 dark:bg-rose-400',
  };

  return (
    <div
      className="relative flex shrink-0 flex-col border-t border-slate-900/[0.08] bg-white/75 backdrop-blur-xl dark:border-white/[0.09] dark:bg-[#0d1220]/80"
      style={{ height: drawerOpen ? drawerHeight : 41 }}
    >
      {drawerOpen && (
        <div
          onPointerDown={() => {
            dragRef.current = true;
            document.body.style.cursor = 'ns-resize';
          }}
          className="absolute inset-x-0 -top-1 z-10 h-2 cursor-ns-resize"
          aria-hidden="true"
        />
      )}

      {/* Header */}
      <div className="flex h-10 shrink-0 items-center gap-1.5 border-b border-slate-900/[0.08] px-2.5 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => setDrawerTab('console')}
          className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
            drawerTab === 'console'
              ? 'glass-accent-pill'
              : 'text-slate-600 hover:bg-slate-900/[0.05] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-slate-100'
          }`}
        >
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          Console
          {consoleBadge > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[9px] font-bold text-white">
              {consoleBadge}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setDrawerTab('notes')}
          className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
            drawerTab === 'notes'
              ? 'border border-indigo-500/30 bg-indigo-500/[0.12] text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-400/[0.14] dark:text-indigo-200'
              : 'text-slate-600 hover:bg-slate-900/[0.05] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-slate-100'
          }`}
        >
          <StickyNote
            className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300"
            aria-hidden="true"
          />
          Private Notes
        </button>

        <div className="ml-auto flex items-center gap-1">
          {drawerTab === 'console' && (
            <button
              type="button"
              onClick={clearConsole}
              title="Clear console"
              aria-label="Clear console"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleDrawer}
            aria-label={drawerOpen ? 'Collapse drawer' : 'Expand drawer'}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-900/[0.06] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
          >
            {drawerOpen ? (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      {drawerOpen && (
        <>
          {drawerTab === 'console' ? (
            <div
              className="min-h-0 flex-1 overflow-y-auto px-3.5 py-2.5"
              aria-label="Sandbox console output"
            >
              {consoleLogs.length === 0 ? (
                <div className="flex h-full min-h-16 flex-col items-center justify-center gap-1.5 text-center">
                  <Terminal
                    className="h-4 w-4 text-slate-400 dark:text-slate-500"
                    aria-hidden="true"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Sandbox and simulator output appears here.
                  </p>
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {consoleLogs.map((e) => (
                    <li
                      key={e.id}
                      className="flex items-start gap-2 font-mono text-[11px] leading-relaxed"
                    >
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${levelDot[e.level]}`}
                        aria-hidden="true"
                      />
                      <span className="shrink-0 text-slate-400 dark:text-slate-500">
                        {e.time}
                      </span>
                      <span className={`min-w-0 break-words ${levelColor[e.level]}`}>
                        {e.text}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-2 p-3">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <span className="truncate">
                  {selectedLessonId} · {currentLesson?.title ?? 'Lesson note'}
                </span>
                <span className="shrink-0 rounded-full bg-emerald-500/[0.12] px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                  Saved locally
                </span>
              </div>
              <textarea
                value={noteText}
                onChange={(e) => setNote(selectedLessonId, e.target.value)}
                placeholder="Write what clicked, what broke, or what to revisit before shipping..."
                aria-label="Private note for current topic"
                className="liquid-glass-input min-h-0 flex-1 resize-none rounded-2xl p-3 text-xs leading-relaxed"
              />
              <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                <span>Stored only in this browser. Export via Backup.</span>
                <span>Shortcuts: / search · [ / ] samples</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
