'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpenCheck, CalendarRange } from 'lucide-react';
import { lessonMap, moduleMap } from '@/lib/academy/curriculum';
import { MDX_METADATA, PUBLISHED_LESSON_IDS } from '@/lib/academy/published';
import { useAcademy } from '@/lib/academy/store';
import {
  createStudyPlan,
  type StudyPlanLesson,
} from '@/lib/academy/study-plan';

const catalog: StudyPlanLesson[] = PUBLISHED_LESSON_IDS.map((id) => {
  const lesson = lessonMap.get(id);
  const meta = MDX_METADATA.get(id);
  return {
    id,
    title: meta?.title ?? lesson?.title ?? id,
    moduleId: lesson?.moduleId ?? id.slice(0, 5),
    minutes: meta?.estimatedMinutes ?? lesson?.estimatedMinutes ?? 15,
    prerequisites: lesson?.prerequisites ?? [],
  };
});

const availableModuleIds = [...new Set(catalog.map((item) => item.moduleId))];

const fieldClass =
  'liquid-glass-input min-h-11 w-full rounded-xl px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-white [&>option]:bg-white dark:[&>option]:bg-slate-900';

export function StudyPlanPanel() {
  const progress = useAcademy((s) => s.progress);
  const [budgetMinutes, setBudgetMinutes] = useState(45);
  const [focusModule, setFocusModule] = useState('');

  const plan = useMemo(
    () =>
      createStudyPlan(catalog, progress, {
        budgetMinutes,
        focusModule: focusModule || undefined,
        maxLessons: 4,
      }),
    [progress, budgetMinutes, focusModule]
  );

  const completed = useMemo(
    () => catalog.filter((lesson) => progress.complete[lesson.id] === true).length,
    [progress]
  );

  return (
    <section
      aria-labelledby="study-plan-heading"
      className="liquid-glass-card rounded-[14px] p-5 sm:p-6"
    >
      <div className="flex items-start gap-3.5">
        <div className="glass-accent-pill grid h-10 w-10 shrink-0 place-items-center rounded-2xl">
          <CalendarRange aria-hidden="true" size={20} />
        </div>
        <div className="min-w-0">
          <h2
            id="study-plan-heading"
            className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white"
          >
            Plan your next study session
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Choose the time you have, then follow a short lesson queue.
            Already-started lessons come first when prerequisites are met.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label
          className="flex flex-col gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
          htmlFor="plan-budget"
        >
          Time available
          <select
            id="plan-budget"
            className={fieldClass}
            value={budgetMinutes}
            onChange={(event) => setBudgetMinutes(Number(event.target.value))}
          >
            <option value={15}>15 minutes · Quick focus</option>
            <option value={30}>30 minutes · Short session</option>
            <option value={45}>45 minutes · Steady progress</option>
            <option value={60}>60 minutes · Deep practice</option>
            <option value={90}>90 minutes · Extended session</option>
          </select>
        </label>

        <label
          className="flex flex-col gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
          htmlFor="plan-module"
        >
          Focus area
          <select
            id="plan-module"
            className={fieldClass}
            value={focusModule}
            onChange={(event) => setFocusModule(event.target.value)}
          >
            <option value="">All published modules</option>
            {availableModuleIds.map((id) => (
              <option value={id} key={id}>
                {id} · {moduleMap.get(id)?.title ?? id}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 border-t border-slate-900/[0.08] pt-5 dark:border-white/[0.09]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-bold text-slate-950 dark:text-white">
            Your suggested queue
          </h3>
          <p
            role="status"
            aria-live="polite"
            className="liquid-glass-pill px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300"
          >
            {plan.lessons.length} lessons · ~{plan.totalMinutes} min of{' '}
            {budgetMinutes} min
          </p>
        </div>

        {plan.lessons.length ? (
          <ol className="mt-3.5 space-y-2.5">
            {plan.lessons.map((lesson, index) => {
              const inProgress = Boolean(
                progress.quizzes[lesson.id] ||
                  progress.notes[lesson.id]?.trim() ||
                  progress.reflections[lesson.id]?.trim() ||
                  (progress.rubrics[lesson.id]?.length ?? 0)
              );
              return (
                <li
                  key={lesson.id}
                  className="liquid-glass-inset flex items-center gap-3 rounded-2xl p-3 transition-colors hover:border-[var(--accent-soft-border)]"
                >
                  <span className="glass-accent-pill grid h-8 w-8 shrink-0 place-items-center rounded-xl font-mono text-xs font-bold tabular-nums">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {lesson.id} · ~{lesson.minutes} min{' '}
                      {inProgress ? '· Started' : ''}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-950 dark:text-white">
                      {lesson.title}
                    </p>
                  </div>
                  <Link
                    href={'/learn/' + lesson.id}
                    aria-label={'Open ' + lesson.title}
                    className="liquid-glass-pill inline-flex h-9 w-9 shrink-0 items-center justify-center text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="liquid-glass-inset mt-3 rounded-2xl p-4 text-sm text-slate-700 dark:text-slate-300">
            {plan.remainingInScope === 0 ? (
              <p>
                You have self-assessed every published lesson in this focus area
                as complete. Choose another module to continue.
              </p>
            ) : (
              <p>
                No eligible lessons in this focus area yet. Finish the published
                prerequisites first, or switch to All published modules.
              </p>
            )}
          </div>
        )}

        {plan.overBudget && (
          <p
            className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] px-3 py-2 text-xs text-amber-800 dark:text-amber-200"
            role="note"
          >
            The first eligible lesson is longer than your selected time. Treat
            it as a stretch goal; you can stop and resume later.
          </p>
        )}

        {plan.blockedInScope > 0 && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {plan.blockedInScope} more lessons are gated by prerequisite
            completion, including any prerequisite not yet published.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {plan.lessons[0] && (
            <Link
              href={'/learn/' + plan.lessons[0].id}
              className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <BookOpenCheck size={17} aria-hidden="true" /> Start suggested
              session
            </Link>
          )}
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {completed} completed · Plan is not saved or auto-graded
          </span>
        </div>
      </div>
    </section>
  );
}
