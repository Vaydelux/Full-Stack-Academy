'use client';

import Link from 'next/link';
import { ArrowRight, BarChart3, Code2, Flame, Sparkles } from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import { useStudy } from './ReadingStudyProgress';
import {
  GlassBadge,
  GlassCard,
  GlassProgressRing,
} from '@/components/ui/GlassPrimitives';
import {
  workspaceCoverage,
  type WorkspaceTopic,
} from '../../../scripts/workspace-coverage.mjs';

export function CourseStart({
  catalog,
  showLinks = true,
}: {
  catalog: readonly WorkspaceTopic[];
  showLinks?: boolean;
}) {
  const complete = useAcademy((s) => s.progress.complete);
  const hydrated = useAcademy((s) => s.hydrated);
  const storageError = useAcademy((s) => s.storageError);
  const momentum = useAcademyUI((s) => s.momentum);
  const uiHydrated = useAcademyUI((s) => s.hydrated);
  const { ready, ids } = useStudy();

  const coverage = workspaceCoverage(catalog, complete, ids);
  const valid = hydrated && ready && ids !== null && !storageError;
  const next = valid ? coverage.nextId : null;
  const pct = coverage.available
    ? Math.round((coverage.done * 100) / coverage.available)
    : 0;

  const guidedPct =
    valid && coverage.available
      ? Math.min(100, (coverage.guidedDone / coverage.available) * 100)
      : 0;
  const readingPct =
    valid && coverage.available
      ? Math.min(100 - guidedPct, (coverage.readingDone / coverage.available) * 100)
      : 0;

  const ctaHref = next
    ? '/learn/' + next
    : valid
      ? '/learn/dashboard'
      : '/learn/00.01.01';
  const ctaLabel =
    valid && coverage.done > 0 && next
      ? 'Continue learning'
      : valid && !next
        ? 'Review your progress'
        : 'Start the first lesson';

  return (
    <GlassCard
      as="section"
      elevated
      padding="md"
      aria-label="Your course progress"
      data-course-start
      className="rounded-[26px]"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <GlassProgressRing
            percent={valid ? pct : 0}
            size={76}
            stroke={6}
            color="var(--accent)"
            ariaLabel={valid ? `${pct}% of available topics studied` : 'Loading progress'}
          >
            <span className="font-mono text-base font-extrabold tabular-nums text-slate-950 dark:text-white">
              {valid ? `${pct}%` : '—'}
            </span>
          </GlassProgressRing>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold tracking-[-0.02em] text-slate-950 dark:text-white sm:text-xl">
                Your learning progress
              </h2>
              {uiHydrated && (
                <GlassBadge tone="amber" size="xs">
                  <Flame aria-hidden="true" className="h-3 w-3 text-amber-500 dark:text-amber-400" />
                  <span className="tabular-nums">
                    {momentum.streakDays}d streak · {momentum.todayActions}/{momentum.dailyGoal} today
                  </span>
                </GlassBadge>
              )}
            </div>
            <p
              data-course-progress-count
              className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {valid
                ? `${coverage.done} / ${coverage.available} topics studied`
                : 'Loading progress saved on this device…'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {coverage.guided} guided lessons · {coverage.reading} independent-study lessons
              {valid && coverage.done > 0
                ? ` (${coverage.guidedDone} guided · ${coverage.readingDone} independent done)`
                : ''}
            </p>
          </div>
        </div>

        {valid && coverage.done > 0 && (
          <div className="hidden shrink-0 sm:block">
            <GlassBadge tone="emerald" size="sm" dot>
              <Sparkles aria-hidden="true" className="h-3 w-3" />
              Active learner
            </GlassBadge>
          </div>
        )}
      </div>

      {/* Segmented Visual Bar + Native Accessible Progress */}
      <div className="mt-5 space-y-2">
        <div
          aria-hidden="true"
          className="liquid-glass-inset flex h-2.5 w-full overflow-hidden rounded-full p-0.5"
        >
          <div
            className="h-full rounded-full transition-[width] duration-500 ease-out"
            style={{
              width: `${guidedPct}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-500 ease-out dark:bg-emerald-400"
            style={{
              width: `${readingPct}%`,
            }}
          />
        </div>
        <progress
          aria-label="Topics studied"
          max={coverage.available || 1}
          value={valid ? coverage.done : 0}
          className="sr-only"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              Guided ({valid ? `${coverage.guidedDone}/${coverage.guided}` : coverage.guided})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400"
              />
              Independent ({valid ? `${coverage.readingDone}/${coverage.reading}` : coverage.reading})
            </span>
          </div>
          <span className="font-mono tabular-nums">
            {valid ? `${coverage.available - coverage.done} remaining` : ''}
          </span>
        </div>
      </div>

      {hydrated && ready && !valid && (
        <p
          role="status"
          className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] px-3 py-2 text-xs font-medium text-amber-800 dark:text-amber-200"
        >
          Saved progress could not be read. You can still open lessons.
        </p>
      )}

      {showLinks && (
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <Link
            href={ctaHref}
            className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {ctaLabel}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            href="/learn/dashboard"
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <BarChart3 aria-hidden="true" className="h-4 w-4 text-[var(--accent)]" />
            My progress
          </Link>
          <Link
            href="/workspace"
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <Code2 aria-hidden="true" className="h-4 w-4 text-[var(--accent)]" />
            Open Workspace
          </Link>
        </div>
      )}
    </GlassCard>
  );
}
