'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, CheckCircle2 } from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import {
  PUBLISHED_LESSON_IDS,
  lessonAssessmentPolicy,
  assessmentSatisfied,
} from '@/lib/academy/published';
import { lessonMap } from '@/lib/academy/curriculum';

export function LocalLessonCompletion({
  lessonId,
  rubric,
}: {
  lessonId: string;
  rubric: string[];
}) {
  const hydrated = useAcademy((s) => s.hydrated);
  const hydrate = useAcademy((s) => s.hydrate);
  const progress = useAcademy((s) => s.progress);
  const toggle = useAcademy((s) => s.toggleRubricItem);
  const complete = useAcademy((s) => s.markLessonComplete);

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated, hydrate]);

  const policy = lessonAssessmentPolicy(lessonId);
  const written = policy.kind === 'written-self-assessment';
  const passed = assessmentSatisfied(policy, lessonId, progress);
  const checked = progress.rubrics[lessonId] ?? [];
  const done = Boolean(progress.complete[lessonId]);
  const next = PUBLISHED_LESSON_IDS[PUBLISHED_LESSON_IDS.indexOf(lessonId) + 1];
  const allChecked = rubric.every((_, i) => checked.includes(i));

  function handleComplete() {
    complete(lessonId);
    useAcademyUI.getState().recordStudyAction('Lesson completed!');
  }

  return (
    <section
      className={`liquid-glass-card my-8 min-w-0 rounded-[24px] p-5 sm:p-6 ${
        done
          ? 'border-emerald-500/40 bg-emerald-500/[0.07] dark:border-emerald-400/35 dark:bg-emerald-400/[0.08]'
          : ''
      }`}
      aria-label="Lesson completion"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
            done
              ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
              : 'glass-accent-pill'
          }`}
        >
          <Award size={12} aria-hidden="true" />
          {done ? 'Completed' : 'Self-Assessment Gate'}
        </span>
        <span className="font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
          {checked.length} / {rubric.length} checklist items
        </span>
      </div>

      <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-100">
        Complete your lesson
      </h2>
      <p className="my-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
        {written
          ? 'Compare your written responses with the marking guide and explicitly confirm your local review.'
          : 'Answer the knowledge check correctly and confirm local practice.'}{' '}
        This is self-assessment, not independently verified grading.
      </p>

      <div className="space-y-2.5">
        {rubric.map((item, index) => {
          const isChecked = checked.includes(index);
          return (
            <label
              key={item}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-sm leading-6 transition-all ${
                isChecked
                  ? 'border-emerald-500/35 bg-emerald-500/[0.09] text-slate-900 dark:border-emerald-400/35 dark:bg-emerald-400/[0.1] dark:text-slate-100'
                  : 'border-slate-900/[0.08] bg-white/55 text-slate-700 hover:border-[var(--accent-soft-border)] dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-200'
              }`}
            >
              <input
                type="checkbox"
                disabled={!hydrated}
                checked={isChecked}
                onChange={() => toggle(lessonId, index)}
                className="mt-1 shrink-0 accent-[var(--accent)]"
              />
              <span className="min-w-0 flex-1">{item}</span>
            </label>
          );
        })}
      </div>

      <p
        role="status"
        className={`my-4 inline-flex items-center gap-1.5 text-sm font-semibold ${
          done || passed
            ? 'text-emerald-700 dark:text-emerald-300'
            : 'text-slate-700 dark:text-slate-300'
        }`}
      >
        {(done || passed) && <CheckCircle2 size={16} aria-hidden="true" />}
        <span>
          {written
            ? passed
              ? 'Written self-review recorded.'
              : 'Written self-review still required.'
            : passed
              ? 'Knowledge check passed.'
              : 'Knowledge check still required.'}{' '}
          {done ? 'Lesson complete.' : ''}
        </span>
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleComplete}
          disabled={!hydrated || !passed || !allChecked || done}
          className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CheckCircle2 size={15} aria-hidden="true" />
          {done ? 'Completed' : 'Mark complete'}
        </button>

        {done && next && (
          <Link
            href={`/learn/${next}`}
            className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold glass-accent-text"
          >
            <span>Next: {lessonMap.get(next)?.title}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
