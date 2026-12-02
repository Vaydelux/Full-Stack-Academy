'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Download,
  Flame,
  Minus,
  Plus,
  Search,
  Sparkles,
  Target,
  Timer,
  Upload,
} from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import { lessonMap, moduleMap } from '@/lib/academy/curriculum';
import { MDX_METADATA, PUBLISHED_LESSON_IDS } from '@/lib/academy/published';
import { createLearningOverview } from '@/lib/academy/learning-overview';
import type { DiscoverableLesson } from '@/lib/academy/lesson-discovery';
import { SavedLessonShelf } from '@/components/course/SavedLessonShelf';
import { StudyPlanPanel } from '@/components/course/StudyPlanPanel';
import {
  GlassBadge,
  GlassProgressRing,
} from '@/components/ui/GlassPrimitives';

const publishedCatalog: DiscoverableLesson[] = PUBLISHED_LESSON_IDS.map((id) => {
  const item = lessonMap.get(id);
  const metadata = MDX_METADATA.get(id);
  return {
    id,
    moduleId: item?.moduleId ?? id.slice(0, 5),
    title: metadata?.title ?? item?.title ?? id,
    moduleTitle:
      moduleMap.get(item?.moduleId ?? id.slice(0, 5))?.title ??
      (item?.moduleId ?? id.slice(0, 5)),
    level: metadata?.level ?? item?.level ?? 'Core',
    minutes: metadata?.estimatedMinutes ?? item?.estimatedMinutes ?? 0,
    description: metadata?.description ?? '',
  };
});

const moduleTitles = Object.fromEntries(
  [...moduleMap].map(([id, module]) => [id, module.title])
);

type Filter = 'all' | 'unfinished' | 'completed';

const cardStyle = 'liquid-glass-card rounded-[24px] p-5';
const inputStyle =
  'liquid-glass-input min-h-11 rounded-xl px-3 py-2 text-sm text-slate-900 outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-white [&>option]:bg-white dark:[&>option]:bg-slate-900';
const secondaryButtonStyle =
  'liquid-glass-btn-secondary inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

export function LearningDashboard() {
  const hydrated = useAcademy((s) => s.hydrated);
  const storageError = useAcademy((s) => s.storageError);
  const hydrate = useAcademy((s) => s.hydrate);
  const progress = useAcademy((s) => s.progress);
  const exportBackupJson = useAcademy((s) => s.exportBackupJson);
  const importBackupJson = useAcademy((s) => s.importBackupJson);

  const uiHydrated = useAcademyUI((s) => s.hydrated);
  const momentum = useAcademyUI((s) => s.momentum);
  const focusTimer = useAcademyUI((s) => s.focusTimer);
  const setDailyGoal = useAcademyUI((s) => s.setDailyGoal);
  const setIslandExpanded = useAcademyUI((s) => s.setIslandExpanded);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [shown, setShown] = useState(18);
  const [acknowledgeReplace, setAcknowledgeReplace] = useState(false);
  const [feedback, setFeedback] = useState('');
  const uploadRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  const overview = useMemo(
    () => createLearningOverview(publishedCatalog, progress, moduleTitles),
    [progress]
  );

  const visibleModules = useMemo(
    () =>
      overview.modules.filter((module) => {
        if (filter === 'unfinished' && module.completed === module.lessons.length)
          return false;
        if (filter === 'completed' && module.completed !== module.lessons.length)
          return false;
        const needle = query.trim().toLocaleLowerCase();
        return (
          !needle ||
          module.id.toLowerCase().includes(needle) ||
          module.title.toLocaleLowerCase().includes(needle) ||
          module.lessons.some(
            (item) =>
              item.id.includes(needle) ||
              item.title.toLocaleLowerCase().includes(needle)
          )
        );
      }),
    [overview, filter, query]
  );

  const completionPercent =
    overview.total === 0
      ? 0
      : Math.round((overview.completed * 100) / overview.total);

  const dailyGoal = Math.max(1, momentum.dailyGoal);
  const dailyGoalPct = Math.min(
    100,
    Math.round((momentum.todayActions / dailyGoal) * 100)
  );

  function downloadBackup() {
    try {
      const content = exportBackupJson();
      if (new Blob([content]).size > 2_000_000) {
        setFeedback(
          'Backup exceeds 2 MB. Shorten saved notes before exporting.'
        );
        return;
      }
      const url = URL.createObjectURL(
        new Blob([content], { type: 'application/json' })
      );
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'fullstack-academy-progress.json';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setFeedback('Backup download prepared. Keep the file somewhere private.');
    } catch {
      setFeedback('Unable to prepare the backup on this device.');
    }
  }

  async function restoreBackup(file: File | undefined) {
    if (!file) return;
    try {
      if (!acknowledgeReplace) {
        setFeedback(
          'Confirm that you understand the import will replace local progress.'
        );
        return;
      }
      if (file.size > 2_000_000) {
        setFeedback('Backup exceeds the 2 MB import limit.');
        return;
      }
      const result = importBackupJson(await file.text());
      if (result.ok) {
        setAcknowledgeReplace(false);
        setFeedback('Validated backup imported. Local progress was replaced.');
      } else {
        setFeedback(
          result.error ?? 'The backup was rejected without changing your progress.'
        );
      }
    } catch {
      setFeedback(
        'Unable to read the selected backup. Local progress was not replaced.'
      );
    } finally {
      if (uploadRef.current) uploadRef.current.value = '';
    }
  }

  if (!hydrated) {
    return (
      <p role="status" className="mt-8 text-sm text-slate-500 dark:text-slate-400">
        Loading progress saved on this device…
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="glass-accent-text text-xs font-extrabold uppercase tracking-[0.18em]">
            Your learning workspace
          </p>
          <Link
            href="/learn"
            className="glass-accent-text text-sm font-semibold hover:underline"
          >
            Browse curriculum
          </Link>
        </div>
        <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
          Guided learning progress
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          A quieter way to continue your learning. Progress comes from your own
          knowledge checks and self-assessment, not automatic code grading.
          Everything here stays in this browser.
        </p>

        {/* Continue Learning Hero Card */}
        <section
          aria-labelledby="continue-heading"
          className="liquid-glass-elevated mt-5 rounded-[26px] border-[var(--accent-soft-border)] p-6 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <GlassBadge tone="accent" size="xs" dot>
                  Up next
                </GlassBadge>
                {overview.nextLesson && (
                  <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {overview.nextLesson.id}
                  </span>
                )}
              </div>
              <h2
                id="continue-heading"
                className="mt-2.5 text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white"
              >
                Continue learning
              </h2>
              {overview.nextLesson ? (
                <>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                    Your next available lesson is:
                  </p>
                  <p className="mt-2 text-base font-bold text-slate-950 dark:text-white">
                    {overview.nextLesson.id} · {overview.nextLesson.title}
                  </p>
                  <Link
                    className="liquid-glass-btn-primary mt-4 inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    href={'/learn/' + overview.nextLesson.id}
                  >
                    Resume lesson <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  Every currently published lesson is marked complete. New
                  lessons will appear here as the course grows.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Learning Progress Stats Bento Grid */}
        <section
          aria-label="Learning progress"
          className="mt-5 grid gap-3.5 md:grid-cols-3"
        >
          <div className={cardStyle}>
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.12] text-emerald-600 dark:border-emerald-400/25 dark:text-emerald-300">
                <CheckCircle2 size={20} aria-hidden="true" />
              </span>
              <GlassProgressRing
                percent={completionPercent}
                size={46}
                stroke={4}
                color="#10b981"
              >
                <span className="font-mono text-[10px] font-bold tabular-nums text-slate-700 dark:text-slate-200">
                  {completionPercent}%
                </span>
              </GlassProgressRing>
            </div>
            <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums text-slate-950 dark:text-white">
              {overview.completed}
              <span className="text-base font-medium text-slate-500 dark:text-slate-400">
                {' '}
                / {overview.total}
              </span>
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
              Published lessons completed
            </p>
            <progress
              aria-label="Overall lesson completion"
              className="mt-3 h-2 w-full overflow-hidden rounded-full accent-[var(--accent)]"
              max={overview.total || 1}
              value={overview.completed}
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {completionPercent}% self-assessed complete
            </p>
          </div>

          <div className={cardStyle}>
            <span className="glass-accent-pill inline-flex h-10 w-10 items-center justify-center rounded-2xl">
              <BookOpen size={20} aria-hidden="true" />
            </span>
            <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums text-slate-950 dark:text-white">
              {overview.started}
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
              Lessons started but unfinished
            </p>
            <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Based on quizzes, rubrics, notes or reflections.
            </p>
          </div>

          <div className={cardStyle}>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/[0.12] text-indigo-600 dark:border-indigo-400/25 dark:text-indigo-300">
              <Clock3 size={20} aria-hidden="true" />
            </span>
            <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums text-slate-950 dark:text-white">
              {overview.remainingMinutes.toLocaleString()}
              <span className="ml-1 text-base font-medium text-slate-500 dark:text-slate-400">
                min
              </span>
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
              Estimated published reading and lab time remaining
            </p>
            <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Planning estimate, not a timer or deadline.
            </p>
          </div>
        </section>

        {/* Study Momentum & Focus Bento Strip */}
        <section
          aria-label="Study momentum and focus"
          className="mt-4 grid gap-3.5 sm:grid-cols-3"
        >
          <div className={cardStyle}>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                <Flame
                  aria-hidden="true"
                  className="h-4 w-4 text-amber-500 dark:text-amber-400"
                />
                Study Streak
              </span>
              {uiHydrated && momentum.streakDays > 0 && (
                <GlassBadge tone="amber" size="xs">
                  Active
                </GlassBadge>
              )}
            </div>
            <p className="mt-3 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
              {uiHydrated ? momentum.streakDays : 0}{' '}
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {momentum.streakDays === 1 ? 'day' : 'days'}
              </span>
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Keep studying daily by checking off steps, notes, or focus sprints.
            </p>
          </div>

          <div className={cardStyle}>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                <Target
                  aria-hidden="true"
                  className="h-4 w-4 text-[var(--accent)]"
                />
                Daily Goal
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDailyGoal(dailyGoal - 1)}
                  disabled={dailyGoal <= 1}
                  aria-label="Decrease daily goal"
                  className="liquid-glass-pill inline-flex h-6 w-6 cursor-pointer items-center justify-center text-slate-700 disabled:opacity-40 dark:text-slate-200"
                >
                  <Minus aria-hidden="true" className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setDailyGoal(dailyGoal + 1)}
                  disabled={dailyGoal >= 20}
                  aria-label="Increase daily goal"
                  className="liquid-glass-pill inline-flex h-6 w-6 cursor-pointer items-center justify-center text-slate-700 disabled:opacity-40 dark:text-slate-200"
                >
                  <Plus aria-hidden="true" className="h-3 w-3" />
                </button>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <GlassProgressRing
                percent={uiHydrated ? dailyGoalPct : 0}
                size={48}
                stroke={4.5}
                color={dailyGoalPct >= 100 ? '#10b981' : 'var(--accent)'}
                ariaLabel={`Daily goal ${uiHydrated ? dailyGoalPct : 0}% complete`}
              >
                <span className="font-mono text-[10px] font-bold tabular-nums text-slate-800 dark:text-slate-100">
                  {uiHydrated ? `${dailyGoalPct}%` : '0%'}
                </span>
              </GlassProgressRing>
              <div>
                <p className="text-lg font-extrabold tabular-nums text-slate-950 dark:text-white">
                  {uiHydrated ? momentum.todayActions : 0} / {dailyGoal}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  study actions today
                </p>
              </div>
            </div>
          </div>

          <div className={cardStyle}>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                <Timer
                  aria-hidden="true"
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                />
                Focus Sprints
              </span>
              {uiHydrated && focusTimer.running && (
                <GlassBadge tone="emerald" size="xs" dot>
                  Running
                </GlassBadge>
              )}
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                  {uiHydrated ? focusTimer.completedSessions : 0}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  completed sprints
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIslandExpanded(true)}
                className="liquid-glass-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
                Open Timer
              </button>
            </div>
          </div>
        </section>

        <div className="liquid-glass-inset mt-5 rounded-2xl px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
          Looking for the course author&apos;s publication progress?{' '}
          <Link
            href="/learn/roadmap"
            className="glass-accent-text font-semibold underline underline-offset-4"
          >
            View curriculum roadmap
          </Link>
          . Your own completions and notes are tracked separately.
        </div>
      </div>

      <StudyPlanPanel />
      <SavedLessonShelf catalog={publishedCatalog} />

      {/* Your Modules Section */}
      <section aria-labelledby="module-progress-heading" className="pt-2">
        <h2
          id="module-progress-heading"
          className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white"
        >
          Your modules
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Search by topic or lesson ID, then jump into one module at a time.
        </p>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label
            className="flex min-w-0 basis-56 flex-1 flex-col gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
            htmlFor="dashboard-search"
          >
            Find a module or lesson
            <span className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent)]"
                size={17}
              />
              <input
                id="dashboard-search"
                maxLength={160}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShown(18);
                }}
                type="search"
                placeholder="React, 06.01, HTTP…"
                className={inputStyle + ' w-full pl-10'}
              />
            </span>
          </label>
          <label
            className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
            htmlFor="dashboard-status-filter"
          >
            Status
            <select
              id="dashboard-status-filter"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value as Filter);
                setShown(18);
              }}
              className={inputStyle}
            >
              <option value="all">All modules</option>
              <option value="unfinished">Not fully complete</option>
              <option value="completed">Complete</option>
            </select>
          </label>
        </div>

        <p
          role="status"
          className="my-3 text-xs font-medium text-slate-500 dark:text-slate-400"
        >
          {visibleModules.length} matching modules · showing{' '}
          {Math.min(shown, visibleModules.length)}
        </p>

        {visibleModules.length === 0 ? (
          <p className={cardStyle + ' text-sm text-slate-600 dark:text-slate-300'}>
            No published modules match. Try a broader search or choose All
            modules.
          </p>
        ) : null}

        <div className="grid gap-3.5 md:grid-cols-2">
          {visibleModules.slice(0, shown).map((module) => {
            const first = module.nextLesson ?? module.lessons[0];
            const full = module.completed === module.lessons.length;
            const modPct = module.lessons.length
              ? Math.round((module.completed * 100) / module.lessons.length)
              : 0;

            return (
              <article
                key={module.id}
                className="liquid-glass-card flex flex-col rounded-[22px] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="glass-accent-pill px-2 py-0.5 font-mono text-[11px] font-bold">
                        {module.id}
                      </span>
                      <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                        {module.completed}/{module.lessons.length} lessons
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold tracking-[-0.01em] text-slate-950 dark:text-white">
                      {module.title}
                    </h3>
                  </div>
                  <GlassProgressRing
                    percent={modPct}
                    size={40}
                    stroke={3.5}
                    color={full ? '#10b981' : 'var(--accent)'}
                  >
                    <span className="font-mono text-[10px] font-bold tabular-nums text-slate-700 dark:text-slate-200">
                      {modPct}%
                    </span>
                  </GlassProgressRing>
                </div>

                <progress
                  aria-label={module.title + ' completion'}
                  value={module.completed}
                  max={module.lessons.length || 1}
                  className="mt-4 h-2 w-full overflow-hidden rounded-full accent-[var(--accent)]"
                />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {full
                    ? 'All lessons self-assessed complete'
                    : `${module.started} in progress · ~${module.remainingMinutes} min remaining`}
                </p>
                <Link
                  href={'/learn/' + first.id}
                  className="glass-accent-text mt-4 inline-flex items-center gap-1 text-sm font-semibold hover:underline"
                >
                  {full ? 'Review module' : 'Open next lesson'}{' '}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>

        {visibleModules.length > shown && (
          <button
            className={'mt-5 ' + secondaryButtonStyle}
            type="button"
            onClick={() => setShown((n) => n + 18)}
          >
            Show more modules
          </button>
        )}
      </section>

      {/* Keep Your Progress (Backup & Restore) */}
      <section
        aria-labelledby="backup-heading"
        className="liquid-glass-card rounded-[26px] p-5 sm:p-6"
      >
        <h2
          id="backup-heading"
          className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white"
        >
          Keep your progress
        </h2>
        {storageError && <p role="alert" className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/[0.1] px-3.5 py-2.5 text-sm font-semibold text-rose-700 dark:text-rose-300">Browser storage could not load or save progress. Current session changes may not survive reload. Export a backup before leaving; restore only a trusted backup.</p>}
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Your bookmarks, notes, reflections, theme and self-assessed progress
          are stored in local browser storage. They do not sync across devices.
          Export a private JSON backup before clearing browser data.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={downloadBackup}
            className={secondaryButtonStyle}
          >
            <Download size={16} aria-hidden="true" className="text-[var(--accent)]" />
            Download backup
          </button>
        </div>
        <div className="mt-5 border-t border-slate-900/[0.08] pt-5 dark:border-white/[0.09]">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded accent-[var(--accent)]"
              checked={acknowledgeReplace}
              onChange={(e) => setAcknowledgeReplace(e.target.checked)}
            />
            <span>
              I understand importing a backup will replace current local
              progress and notes.
            </span>
          </label>
          <div className="mt-3.5">
            <button
              type="button"
              disabled={!acknowledgeReplace}
              className={
                secondaryButtonStyle +
                ' disabled:cursor-not-allowed disabled:opacity-45'
              }
              onClick={() => uploadRef.current?.click()}
            >
              <Upload size={16} aria-hidden="true" className="text-[var(--accent)]" />
              Import validated JSON backup
            </button>
            <input
              aria-label="Select progress backup JSON"
              ref={uploadRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => void restoreBackup(e.target.files?.[0])}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Limit: 2 MB. Unknown lessons and invalid completion records are
            discarded on import.
          </p>
        </div>
        {feedback && (
          <p
            role="status"
            aria-live="polite"
            className="liquid-glass-inset mt-4 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white"
          >
            {feedback}
          </p>
        )}
      </section>
    </div>
  );
}
