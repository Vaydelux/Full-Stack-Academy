'use client';

import { useEffect, useId, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  Flame,
  Info,
  Monitor,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import {
  useAcademyUI,
  WALLPAPERS,
  type FocusDurationMin,
  type ThemePreference,
  type WallpaperId,
} from '@/lib/academy/ui-store';
import { useAcademy } from '@/lib/academy/store';
import {
  GlassBadge,
  GlassProgressRing,
  GlassSegmentedControl,
  type SegmentedOption,
} from './GlassPrimitives';

const FOCUS_PRESETS: readonly FocusDurationMin[] = [15, 25, 45];

const SHORT_WALLPAPER_NAMES: Record<WallpaperId, string> = {
  aurora: 'Aurora',
  ocean: 'Ocean',
  sunset: 'Sunset',
  sage: 'Sage',
  titanium: 'Titanium',
};

const THEME_OPTIONS: readonly SegmentedOption<ThemePreference>[] = [
  { value: 'light', label: 'Light', icon: <Sun className="h-3.5 w-3.5" aria-hidden="true" /> },
  { value: 'system', label: 'System', icon: <Monitor className="h-3.5 w-3.5" aria-hidden="true" /> },
  { value: 'dark', label: 'Dark', icon: <Moon className="h-3.5 w-3.5" aria-hidden="true" /> },
];

const emptySubscribe = () => () => {};
const isClient = () => true;
const isServer = () => false;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function DynamicIsland({
  variant = 'course',
  nextLessonHref = '/learn/00.01.01',
}: {
  variant?: 'course' | 'workspace';
  nextLessonHref?: string;
}) {
  const deckId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, isClient, isServer);

  const themeMode = useAcademyUI((s) => s.themeMode);
  const resolvedTheme = useAcademyUI((s) => s.resolvedTheme);
  const wallpaper = useAcademyUI((s) => s.wallpaper);
  const islandExpanded = useAcademyUI((s) => s.islandExpanded);
  const islandContext = useAcademyUI((s) => s.islandContext);
  const islandToast = useAcademyUI((s) => s.islandToast);
  const focusTimer = useAcademyUI((s) => s.focusTimer);
  const momentum = useAcademyUI((s) => s.momentum);

  const setThemeMode = useAcademyUI((s) => s.setThemeMode);
  const setWallpaper = useAcademyUI((s) => s.setWallpaper);
  const setSpotlightOpen = useAcademyUI((s) => s.setSpotlightOpen);
  const setIslandExpanded = useAcademyUI((s) => s.setIslandExpanded);
  const setFocusDuration = useAcademyUI((s) => s.setFocusDuration);
  const toggleFocusTimer = useAcademyUI((s) => s.toggleFocusTimer);
  const resetFocusTimer = useAcademyUI((s) => s.resetFocusTimer);

  // Background Focus Sprint 1-second tick
  useEffect(() => {
    if (!focusTimer.running) return;
    const intervalId = window.setInterval(() => {
      useAcademyUI.getState().tickFocusTimer();
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [focusTimer.running]);

  // Auto-dismiss Dynamic Island toast after 3000ms
  useEffect(() => {
    if (!islandToast) return;
    const toastId = islandToast.id;
    const timeoutId = window.setTimeout(() => {
      useAcademyUI.getState().dismissIslandToast(toastId);
    }, 3000);
    return () => window.clearTimeout(timeoutId);
  }, [islandToast]);

  // Global Alt+I toggle and Escape to close
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === 'i'
      ) {
        event.preventDefault();
        const current = useAcademyUI.getState().islandExpanded;
        useAcademyUI.getState().setIslandExpanded(!current);
        return;
      }

      if (event.key === 'Escape' && useAcademyUI.getState().islandExpanded) {
        event.preventDefault();
        useAcademyUI.getState().setIslandExpanded(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const totalFocusSec = Math.max(1, focusTimer.durationMin * 60);
  const focusElapsedPct = Math.min(
    100,
    Math.max(0, ((totalFocusSec - focusTimer.remainingSec) / totalFocusSec) * 100)
  );
  const dailyGoal = Math.max(1, momentum.dailyGoal);
  const momentumPct = Math.min(100, Math.round((momentum.todayActions / dailyGoal) * 100));
  const activeWallpaper = WALLPAPERS.find((w) => w.id === wallpaper) ?? WALLPAPERS[0];

  const islandMode = islandToast
    ? 'toast'
    : focusTimer.running
      ? 'focus'
      : islandContext.active
        ? 'lesson'
        : 'idle';

  const pillSpring = prefersReducedMotion
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 420, damping: 32 };

  const handleOpenSpotlight = () => {
    setIslandExpanded(false);
    if (variant === 'workspace') {
      useAcademy.getState().setCommandOpen(true);
    } else {
      setSpotlightOpen(true);
    }
  };

  const compactAriaLabel = islandExpanded
    ? 'Close Academy Control Center'
    : focusTimer.running
      ? `Focus sprint running, ${formatClock(focusTimer.remainingSec)} remaining. Open Control Center`
      : islandContext.active
        ? `Reading ${islandContext.chapterTitle || islandContext.lessonTitle || 'lesson'}, ${Math.round(islandContext.progressPct)}% complete. Open Control Center`
        : 'Open Academy Control Center';

  const closeDeck = () => {
    setIslandExpanded(false);
    triggerRef.current?.focus();
  };

  const portalOverlay = mounted
    ? createPortal(
        <AnimatePresence>
          {islandExpanded && (
            <>
              {/* Subtle dimming frosted veil — completely outside header stacking context */}
              <motion.div
                key="island-scrim"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
                onClick={closeDeck}
                aria-hidden="true"
                className="fixed inset-0 z-[95] bg-slate-950/25 backdrop-blur-[6px] dark:bg-black/50"
              />

              {/* Expanded Control Center Deck rendered cleanly at top-center */}
              <div className="pointer-events-none fixed inset-x-0 top-[68px] z-[100] flex justify-center px-3 sm:top-[74px]">
                <motion.div
                  key="island-deck"
                  id={deckId}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Academy Control Center"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
                  transition={pillSpring}
                  className="liquid-glass-popover pointer-events-auto w-full max-w-[min(94vw,420px)] overflow-hidden rounded-[30px] p-5 text-left text-slate-900 dark:text-slate-100"
                >
                  {/* Header Row */}
                  <div className="flex items-center justify-between gap-3 pb-4">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent)]"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold tracking-[-0.02em]">
                          Control Center
                        </div>
                        <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {islandContext.active
                            ? islandContext.stepLabel ||
                              islandContext.lessonTitle ||
                              'Active lesson'
                            : 'Appearance, Wallpapers & Focus'}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/[0.06] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-slate-700 dark:bg-white/[0.09] dark:text-slate-200">
                        <Flame aria-hidden="true" className="h-3 w-3 text-amber-500 dark:text-amber-400" />
                        {momentum.streakDays}d
                      </span>
                      <button
                        type="button"
                        onClick={closeDeck}
                        aria-label="Close Control Center"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-900/[0.06] text-slate-600 transition-colors hover:bg-slate-900/[0.12] hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:bg-white/[0.09] dark:text-slate-300 dark:hover:bg-white/[0.16] dark:hover:text-white"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Spotlight Trigger */}
                  <button
                    type="button"
                    onClick={handleOpenSpotlight}
                    className="liquid-glass-input group mb-4 flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <Search
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-[var(--accent)]"
                    />
                    <span className="min-w-0 flex-1 truncate text-slate-600 dark:text-slate-300">
                      Search 889 topics, 303 references &amp; commands…
                    </span>
                    <kbd className="shrink-0 rounded-md border border-slate-900/10 bg-slate-900/[0.05] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-300">
                      ⌘K
                    </kbd>
                  </button>

                  {/* Appearance Control */}
                  <div className="mb-4">
                    <div className="mb-2 flex items-center justify-between px-0.5 text-[11px]">
                      <span className="font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                        Appearance
                      </span>
                      <span className="font-medium capitalize text-slate-600 dark:text-slate-300">
                        {resolvedTheme}
                      </span>
                    </div>
                    <GlassSegmentedControl
                      options={THEME_OPTIONS}
                      value={themeMode}
                      onChange={setThemeMode}
                      ariaLabel="Color appearance"
                      layoutId="dynamic-island-theme-control"
                      fullWidth
                    />
                  </div>

                  {/* Wallpaper Gallery — 5 Sculpted Mini Cards */}
                  <div className="mb-4">
                    <div className="mb-2 flex items-center justify-between gap-2 px-0.5 text-[11px]">
                      <span className="font-semibold uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
                        Wallpaper
                      </span>
                      <span className="truncate font-medium text-slate-600 dark:text-slate-300">
                        <span className="glass-accent-text font-semibold">
                          {activeWallpaper.label}
                        </span>
                      </span>
                    </div>

                    <div
                      role="group"
                      aria-label="iOS wallpaper presets"
                      className="grid grid-cols-5 gap-2"
                    >
                      {WALLPAPERS.map((wp) => {
                        const active = wp.id === wallpaper;
                        const swatch = resolvedTheme === 'dark' ? wp.swatchDark : wp.swatchLight;
                        return (
                          <button
                            key={wp.id}
                            type="button"
                            onClick={() => setWallpaper(wp.id)}
                            aria-pressed={active}
                            aria-label={`Set ${wp.label} wallpaper (${wp.tagline})`}
                            className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                          >
                            <span
                              style={{ background: swatch }}
                              className={`relative flex h-11 w-full items-center justify-center rounded-[14px] shadow-inner transition-transform duration-150 group-hover:scale-[1.03] ${
                                active
                                  ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-white dark:ring-offset-slate-950'
                                  : 'ring-1 ring-black/10 dark:ring-white/15'
                              }`}
                            >
                              {active && (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm">
                                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                                </span>
                              )}
                            </span>
                            <span
                              className={`text-[11px] font-semibold ${
                                active
                                  ? 'glass-accent-text'
                                  : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {SHORT_WALLPAPER_NAMES[wp.id]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Clean Focus Sprint Tile */}
                  <div className="liquid-glass-inset mb-4 rounded-2xl p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                        <Timer aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>Focus Sprint</span>
                        {focusTimer.completedSessions > 0 && (
                          <GlassBadge tone="emerald" size="xs">
                            {focusTimer.completedSessions} done
                          </GlassBadge>
                        )}
                      </div>

                      <div role="group" aria-label="Focus sprint duration" className="flex items-center gap-1">
                        {FOCUS_PRESETS.map((min) => {
                          const selected = focusTimer.durationMin === min;
                          return (
                            <button
                              key={min}
                              type="button"
                              onClick={() => setFocusDuration(min)}
                              aria-pressed={selected}
                              className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                                selected
                                  ? 'glass-accent-pill'
                                  : 'text-slate-600 hover:bg-slate-900/[0.06] dark:text-slate-400 dark:hover:bg-white/[0.08]'
                              }`}
                            >
                              {min}m
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-mono text-2xl font-bold leading-none tracking-tight tabular-nums text-slate-950 dark:text-white">
                          {formatClock(focusTimer.remainingSec)}
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {focusTimer.running ? 'Session active' : 'Ready to focus'}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={toggleFocusTimer}
                          className="liquid-glass-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                        >
                          {focusTimer.running ? (
                            <>
                              <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play aria-hidden="true" className="h-3.5 w-3.5" />
                              Start
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={resetFocusTimer}
                          aria-label="Reset focus timer"
                          className="liquid-glass-btn-secondary inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                        >
                          <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.1]">
                      <div
                        className="h-full rounded-full transition-[width] duration-300"
                        style={{
                          width: `${focusElapsedPct}%`,
                          backgroundColor: 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Daily Momentum Footer */}
                  <div className="border-t border-slate-900/[0.08] pt-3.5 dark:border-white/[0.09]">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        Daily Momentum
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                        {momentum.todayActions} / {dailyGoal} actions
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="Daily study momentum"
                      aria-valuenow={momentum.todayActions}
                      aria-valuemin={0}
                      aria-valuemax={dailyGoal}
                      className="mb-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.1]"
                    >
                      <div
                        className="h-full rounded-full transition-[width] duration-500 ease-out"
                        style={{
                          width: `${momentumPct}%`,
                          backgroundColor: 'var(--accent)',
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <Link
                        href="/learn/dashboard"
                        onClick={() => setIslandExpanded(false)}
                        className="liquid-glass-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        <BarChart3 aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
                        Progress
                      </Link>
                      <Link
                        href={nextLessonHref}
                        onClick={() => setIslandExpanded(false)}
                        className="liquid-glass-btn-primary inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                      >
                        Continue
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )
    : null;

  return (
    <div className="relative inline-flex max-w-full items-center justify-center">
      {/* Screen-reader live toast announcer */}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {islandToast ? islandToast.msg : ''}
      </span>

      {/* Iconic Independent Floating iOS Dynamic Island Pill */}
      <motion.button
        ref={triggerRef}
        type="button"
        layout={!prefersReducedMotion}
        transition={pillSpring}
        onClick={() => setIslandExpanded(!islandExpanded)}
        aria-expanded={islandExpanded}
        aria-controls={deckId}
        aria-haspopup="dialog"
        aria-label={compactAriaLabel}
        className="liquid-glass-island group relative inline-flex h-10 max-w-[min(calc(100vw-2rem),310px)] cursor-pointer items-center gap-2.5 overflow-hidden rounded-full px-4 text-xs font-medium tracking-[-0.01em] select-none transition-[box-shadow,border-color,transform] duration-200 hover:scale-[1.015] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:max-w-[360px]"
      >
        <AnimatePresence mode="wait" initial={false}>
          {islandMode === 'toast' && islandToast ? (
            <motion.span
              key={`toast-${islandToast.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 3 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: -3 }}
              transition={pillSpring}
              className="inline-flex min-w-0 items-center gap-2 pr-0.5"
            >
              {islandToast.tone === 'success' ? (
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : islandToast.tone === 'accent' ? (
                <Sparkles aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-400" />
              ) : (
                <Info aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-400" />
              )}
              <span className="truncate font-semibold text-white">{islandToast.msg}</span>
            </motion.span>
          ) : islandMode === 'focus' ? (
            <motion.span
              key="focus-active"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              transition={pillSpring}
              className="inline-flex min-w-0 items-center gap-2.5"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400"
              />
              <span className="font-mono text-[12px] font-bold tabular-nums text-white">
                {formatClock(focusTimer.remainingSec)}
              </span>
              <span className="hidden truncate text-[11px] font-medium text-white/70 sm:inline">
                Focus
              </span>
            </motion.span>
          ) : islandMode === 'lesson' ? (
            <motion.span
              key="lesson-progress"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              transition={pillSpring}
              className="inline-flex min-w-0 items-center gap-2"
            >
              <GlassProgressRing
                percent={islandContext.progressPct}
                size={20}
                stroke={2.5}
                color="#64b5ff"
                trackColor="rgba(255,255,255,0.18)"
              />
              <span className="min-w-0 max-w-[140px] truncate font-medium text-white sm:max-w-[200px]">
                {islandContext.chapterTitle || islandContext.lessonTitle || 'Reading lesson'}
              </span>
              <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-white/70">
                {Math.round(islandContext.progressPct)}%
              </span>
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              transition={pillSpring}
              className="inline-flex min-w-0 items-center gap-2.5"
            >
              <GlassProgressRing
                percent={momentumPct}
                size={18}
                stroke={2.4}
                color="#64b5ff"
                trackColor="rgba(255,255,255,0.18)"
              />
              {momentum.streakDays > 0 && (
                <span className="inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px] font-semibold tabular-nums text-amber-300">
                  <Flame aria-hidden="true" className="h-3 w-3" />
                  {momentum.streakDays}
                </span>
              )}
              <span className="truncate font-semibold text-white/95">
                {SHORT_WALLPAPER_NAMES[wallpaper]}
              </span>
              <span className="hidden text-[11px] text-white/50 sm:inline">·</span>
              <span className="hidden text-[11px] font-medium text-white/70 sm:inline">
                Control Center
              </span>
            </motion.span>
          )}
        </AnimatePresence>

        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 text-white/60 transition-transform duration-200 ${
            islandExpanded ? 'rotate-180 text-white' : ''
          }`}
        />
      </motion.button>

      {portalOverlay}
    </div>
  );
}
