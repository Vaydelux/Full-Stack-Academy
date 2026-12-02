'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpenText,
  Code2,
  Menu,
  MonitorPlay,
  Sparkles,
  StickyNote,
  TriangleAlert,
} from 'lucide-react';
import {
  AUTHORED_LESSONS,
  AUTHORED_LESSON_IDS,
  getChapterAtTime,
  getStepAtTime,
} from '@/lib/academy/authored-content';
import { lessonMap } from '@/lib/academy/curriculum';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import CodeEditor from './CodeEditor';
import CommandSearchModal from './CommandSearchModal';
import ConsoleNotesDrawer from './ConsoleNotesDrawer';
import DocsPane from './DocsPane';
import PreviewPane from './PreviewPane';
import SyllabusPanel from './SyllabusPanel';
import TimelineScrubber from './TimelineScrubber';
import TopBar from './TopBar';
import { useWorkspaceCourse } from './WorkspaceCourseContext';

function ToastBridge() {
  const toast = useAcademy((s) => s.toast);
  const dismiss = useAcademy((s) => s.dismissToast);
  const lastMirroredId = useRef<number | null>(null);

  useEffect(() => {
    if (!toast) return;
    if (lastMirroredId.current !== toast.id) {
      lastMirroredId.current = toast.id;
      const islandTone =
        toast.tone === 'success'
          ? 'success'
          : toast.tone === 'error'
            ? 'accent'
            : 'info';
      useAcademyUI.getState().pushIslandToast(toast.msg, islandTone);
    }
    const t = setTimeout(() => dismiss(toast.id), 2800);
    return () => clearTimeout(t);
  }, [toast, dismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex justify-center px-4">
      <AnimatePresence>
        {toast?.tone === 'error' && (
          <motion.div
            key={toast.id}
            role="alert"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="liquid-glass-elevated pointer-events-auto flex items-center gap-2.5 rounded-full border-rose-500/35 px-4 py-2 text-xs font-semibold text-rose-700 dark:border-rose-400/35 dark:text-rose-200"
          >
            <TriangleAlert className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" aria-hidden="true" />
            <span>{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Workspace() {
  const [mobileNav, setMobileNav] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const hydrate = useAcademy((s) => s.hydrate);
  const mobileTab = useAcademy((s) => s.mobileTab);
  const setMobileTab = useAcademy((s) => s.setMobileTab);
  const activeView = useAcademy((s) => s.activeView);
  const lessonId = useAcademy((s) => s.selectedLessonId);
  const activeSampleId = useAcademy((s) => s.activeSampleId);
  const currentTime = useAcademy((s) => s.currentTime);
  const note = useAcademy((s) => s.progress.notes[lessonId] ?? '');
  const setNote = useAcademy((s) => s.setNote);
  const storageError = useAcademy((s) => s.storageError);
  const pause = useAcademy((s) => s.pause);
  const { coverage } = useWorkspaceCourse();

  const authoredSample = AUTHORED_LESSONS[lessonId];
  const canPractice = activeView === 'lesson' && Boolean(authoredSample);
  const practicing = canPractice && mobileTab !== 'docs';

  const catalogLesson = lessonMap.get(lessonId);
  const timelineSample = AUTHORED_LESSONS[activeSampleId] ?? authoredSample;
  const activeChapter =
    practicing && timelineSample ? getChapterAtTime(timelineSample, currentTime) : null;
  const activeStep =
    practicing && timelineSample ? getStepAtTime(timelineSample, currentTime) : null;

  const islandProgressPct = practicing && timelineSample
    ? Math.round((currentTime / Math.max(1, timelineSample.duration)) * 100)
    : coverage.available
      ? Math.round((100 * coverage.done) / coverage.available)
      : 0;

  useEffect(() => {
    hydrate();
    // Deep-link a documentation article into its corresponding interactive lesson.
    // Store selection still validates against the canonical curriculum catalog.
    const deepLink = new URLSearchParams(window.location.search).get('lesson');
    if (deepLink) useAcademy.getState().selectLesson(deepLink);
    if (
      deepLink &&
      new URLSearchParams(window.location.search).get('mode') === 'practice' &&
      AUTHORED_LESSONS[deepLink]
    ) {
      useAcademy.getState().setMobileTab('editor');
    }
  }, [hydrate]);

  // Keep the centered Dynamic Island synchronized with the active workspace lesson/walkthrough.
  const islandActive = activeView === 'lesson' && Boolean(catalogLesson);
  const islandTitle = catalogLesson?.title;
  const islandChapter = activeChapter?.label ?? catalogLesson?.id;
  const islandStep = activeStep?.title;

  useEffect(() => {
    if (!islandActive) {
      useAcademyUI.getState().clearIslandContext();
      return;
    }
    useAcademyUI.getState().setIslandContext({
      active: true,
      lessonId,
      lessonTitle: islandTitle,
      chapterTitle: islandChapter,
      stepLabel: islandStep,
      progressPct: islandProgressPct,
    });
  }, [islandActive, lessonId, islandTitle, islandChapter, islandStep, islandProgressPct]);

  useEffect(() => {
    return () => {
      useAcademyUI.getState().clearIslandContext();
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const s = useAcademy.getState();
      if (s.isPlaying) s.tick(0.1);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        useAcademy.getState().setCommandOpen(true);
        return;
      }
      const target = e.target as HTMLElement | null;
      // Preserve keyboard activation and navigation inside interactive widgets.
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        target?.closest(
          'input, textarea, select, button, a, [contenteditable], [role="dialog"], [role="slider"], [role="listbox"], [role="combobox"]'
        )
      ) {
        return;
      }
      const s = useAcademy.getState();
      if (e.key === '/') {
        e.preventDefault();
        s.setCommandOpen(true);
      } else if (e.key === ']') {
        e.preventDefault();
        const idx = AUTHORED_LESSON_IDS.indexOf(
          s.selectedLessonId as (typeof AUTHORED_LESSON_IDS)[number]
        );
        s.selectLesson(AUTHORED_LESSON_IDS[(Math.max(0, idx) + 1) % AUTHORED_LESSON_IDS.length]);
      } else if (e.key === '[') {
        e.preventDefault();
        const idx = AUTHORED_LESSON_IDS.indexOf(
          s.selectedLessonId as (typeof AUTHORED_LESSON_IDS)[number]
        );
        s.selectLesson(
          AUTHORED_LESSON_IDS[
            (Math.max(0, idx) + AUTHORED_LESSON_IDS.length - 1) % AUTHORED_LESSON_IDS.length
          ]
        );
      } else if (e.code === 'Space' && s.mobileTab !== 'docs') {
        e.preventDefault();
        s.togglePlay();
      } else if (e.key === 'ArrowLeft' && s.mobileTab !== 'docs') {
        s.seek(s.currentTime - 5);
      } else if (e.key === 'ArrowRight' && s.mobileTab !== 'docs') {
        s.seek(s.currentTime + 5);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="academy-shell relative flex h-dvh flex-col gap-1.5 overflow-x-hidden bg-transparent p-1.5 text-[var(--foreground)] sm:gap-2 sm:p-2 lg:gap-2.5 lg:p-2.5">
      <TopBar />
      <CommandSearchModal />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-1.5 sm:gap-2 lg:flex-row lg:gap-2.5">
        {/* Mobile Curriculum Drawer Toggle */}
        <div className="liquid-glass flex shrink-0 items-center justify-between rounded-[18px] px-3.5 py-2 lg:hidden">
          <button
            type="button"
            aria-label="Toggle curriculum navigation"
            aria-expanded={mobileNav}
            aria-controls="academy-navigation"
            onClick={() => setMobileNav((v) => !v)}
            className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-900/[0.05] dark:text-slate-100 dark:hover:bg-white/[0.07]"
          >
            <Menu size={17} aria-hidden="true" className="text-[var(--accent)]" />
            Curriculum
          </button>
          <Link
            href="/reference"
            className="glass-accent-pill px-3 py-1.5 text-xs font-semibold transition-transform active:scale-95"
          >
            Reference library
          </Link>
        </div>

        {/* Floating Liquid Glass Sidebar */}
        <aside
          id="academy-navigation"
          className={`${
            mobileNav ? 'flex' : 'hidden'
          } liquid-glass h-[44dvh] max-h-[44dvh] min-h-0 min-w-0 shrink-0 flex-col overflow-hidden rounded-[22px] lg:flex lg:h-full lg:max-h-none lg:w-[312px]`}
        >
          <Link
            href="/learn/00.01.01"
            className="group mx-3 mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--accent)] transition-all hover:brightness-105"
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">New to full-stack? Start here</span>
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <SyllabusPanel fullHeight onNavigate={() => setMobileNav(false)} />
        </aside>

        {/* Main Workspace Stage */}
        <main
          id="academy-main"
          className={`flex min-h-0 min-w-0 flex-1 flex-col ${
            practicing ? 'gap-2' : 'liquid-glass overflow-hidden rounded-[22px]'
          }`}
        >
          {canPractice && (
            <nav
              aria-label="Learning mode"
              className={`flex shrink-0 flex-wrap items-center gap-2 px-3 py-2 ${
                practicing
                  ? 'liquid-glass rounded-[18px]'
                  : 'border-b border-slate-900/[0.08] bg-white/45 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]'
              }`}
            >
              <div className="liquid-glass-inset inline-flex items-center gap-1 rounded-full p-1">
                <button
                  type="button"
                  aria-pressed={!practicing}
                  onClick={() => {
                    pause();
                    setMobileTab('docs');
                  }}
                  className={`flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all ${
                    !practicing
                      ? 'bg-white/95 text-slate-950 shadow-sm dark:bg-white/[0.16] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <BookOpenText size={14} aria-hidden="true" />
                  Read lesson
                </button>
                <button
                  type="button"
                  aria-pressed={practicing}
                  onClick={() => {
                    setMobileNav(false);
                    setMobileTab('editor');
                  }}
                  className={`flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all ${
                    practicing
                      ? 'liquid-glass-btn-primary'
                      : 'text-[var(--accent)] hover:bg-[var(--accent-soft)]'
                  }`}
                >
                  <Code2 size={14} aria-hidden="true" />
                  Practice
                </button>
              </div>

              <button
                type="button"
                aria-expanded={notesOpen}
                onClick={() => setNotesOpen((v) => !v)}
                className={`ml-auto flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors ${
                  notesOpen
                    ? 'glass-accent-pill'
                    : 'liquid-glass-btn-secondary'
                }`}
              >
                <StickyNote size={14} aria-hidden="true" />
                Notes
              </button>

              <Link
                href={`/learn/${lessonId}`}
                className="hidden rounded-full px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-900/[0.05] hover:text-slate-900 sm:inline dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
              >
                Full article
              </Link>
            </nav>
          )}

          {notesOpen && canPractice && (
            <section
              aria-label="Private lesson notes"
              className={`shrink-0 px-4 py-3 ${
                practicing
                  ? 'liquid-glass rounded-[18px]'
                  : 'border-b border-slate-900/[0.08] bg-white/40 dark:border-white/[0.08] dark:bg-white/[0.02]'
              }`}
            >
              <label
                htmlFor="reading-note"
                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400"
              >
                Private notes · stored in this browser when available
              </label>
              <textarea
                id="reading-note"
                value={note}
                onChange={(e) => setNote(lessonId, e.target.value)}
                rows={3}
                maxLength={20000}
                className="liquid-glass-input mt-2 block w-full resize-y rounded-2xl p-3 text-sm"
              />
              {storageError && (
                <p role="alert" className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  Cannot save to browser storage. Export a backup when storage is available; this note may be lost.
                </p>
              )}
            </section>
          )}

          <div className={`min-h-0 flex-1 flex-col ${practicing ? 'hidden' : 'flex'}`}>
            <DocsPane />
          </div>

          {practicing && (
            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
              <nav
                aria-label="Practice panes"
                className="liquid-glass flex shrink-0 gap-1 rounded-[16px] p-1 lg:hidden"
              >
                <button
                  type="button"
                  aria-pressed={mobileTab === 'editor'}
                  onClick={() => setMobileTab('editor')}
                  className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition-all ${
                    mobileTab === 'editor'
                      ? 'bg-white/95 text-slate-950 shadow-sm dark:bg-white/[0.14] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Code2 size={14} aria-hidden="true" />
                  Code
                </button>
                <button
                  type="button"
                  aria-pressed={mobileTab === 'output'}
                  onClick={() => setMobileTab('output')}
                  className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold transition-all ${
                    mobileTab === 'output'
                      ? 'bg-white/95 text-slate-950 shadow-sm dark:bg-white/[0.14] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <MonitorPlay size={14} aria-hidden="true" />
                  Output
                </button>
              </nav>

              <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-2 lg:grid-cols-2 lg:gap-2.5">
                <div
                  className={`liquid-glass min-h-0 min-w-0 flex-col overflow-hidden rounded-[22px] ${
                    mobileTab === 'editor' ? 'flex' : 'hidden'
                  } lg:flex`}
                >
                  <CodeEditor />
                  <TimelineScrubber />
                </div>
                <div
                  className={`liquid-glass min-h-0 min-w-0 flex-col overflow-hidden rounded-[22px] ${
                    mobileTab === 'output' ? 'flex' : 'hidden'
                  } lg:flex`}
                >
                  <PreviewPane />
                  <ConsoleNotesDrawer />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <ToastBridge />
    </div>
  );
}
