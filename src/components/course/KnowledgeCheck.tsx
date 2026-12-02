'use client';

import { useId, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import { useDraftLessonScope } from '@/components/course/DraftLessonScope';

export function KnowledgeCheck({
  question,
  choices,
  correctIndex,
  explanation,
  misconception,
  lessonId,
}: {
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  misconception: string;
  lessonId?: string;
}) {
  const group = useId();
  const draftPreview = useDraftLessonScope();
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const passed = submitted && selected === correctIndex;

  return (
    <section
      aria-label="Practice knowledge check"
      className="liquid-glass-card my-7 min-w-0 rounded-[24px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          <Sparkles size={12} aria-hidden="true" />
          Knowledge Check
        </span>
        {passed && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={12} aria-hidden="true" />
            Passed
          </span>
        )}
      </div>

      <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
        Knowledge check
      </h2>

      <fieldset className="mt-3 min-w-0">
        <legend className="text-sm font-semibold leading-7 text-slate-800 dark:text-slate-100">
          {question}
        </legend>

        <div className="mt-3.5 space-y-2.5">
          {choices.map((choice, i) => {
            const isSelected = selected === i;
            const showRight = submitted && isSelected && i === correctIndex;
            const showWrong = submitted && isSelected && i !== correctIndex;

            return (
              <label
                key={i}
                className={`group flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-sm leading-6 transition-all duration-150 ${
                  showRight
                    ? 'border-emerald-500/45 bg-emerald-500/[0.11] text-slate-950 dark:border-emerald-400/45 dark:bg-emerald-400/[0.12] dark:text-white'
                    : showWrong
                      ? 'border-amber-500/45 bg-amber-500/[0.11] text-slate-950 dark:border-amber-400/45 dark:bg-amber-400/[0.12] dark:text-white'
                      : isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-slate-950 dark:text-white'
                        : 'border-slate-900/[0.09] bg-white/55 text-slate-800 hover:border-[var(--accent-soft-border)] hover:bg-white/80 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]'
                }`}
              >
                <input
                  type="radio"
                  name={group}
                  checked={isSelected}
                  onChange={() => {
                    setSelected(i);
                    setSubmitted(false);
                  }}
                  className="mt-1 shrink-0 accent-[var(--accent)]"
                />
                <span className="min-w-0 flex-1 break-words">
                  <span className="font-bold">{String.fromCharCode(65 + i)}.</span> {choice}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={selected === null}
          onClick={() => {
            setSubmitted(true);
            if (!draftPreview && lessonId && selected === correctIndex) {
              const store = useAcademy.getState();
              if (!store.hydrated) store.hydrate();
              useAcademy.getState().markQuizPassed(lessonId);
            }
            if (selected === correctIndex) {
              useAcademyUI.getState().recordStudyAction('Knowledge check passed!');
            }
          }}
          className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
        >
          <HelpCircle size={14} aria-hidden="true" />
          Check answer
        </button>

        {submitted && !passed && (
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              setSubmitted(false);
            }}
            className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <RotateCcw size={13} aria-hidden="true" />
            Retry question
          </button>
        )}
      </div>

      {submitted && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-4 rounded-2xl border p-4 text-sm leading-7 ${
            passed
              ? 'border-emerald-500/35 bg-emerald-500/[0.09] text-slate-900 dark:border-emerald-400/35 dark:bg-emerald-400/[0.1] dark:text-slate-100'
              : 'border-amber-500/35 bg-amber-500/[0.09] text-slate-900 dark:border-amber-400/35 dark:bg-amber-400/[0.1] dark:text-slate-100'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {passed ? (
              <CheckCircle2
                size={18}
                aria-hidden="true"
                className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
            ) : (
              <XCircle
                size={18}
                aria-hidden="true"
                className="mt-1 shrink-0 text-amber-600 dark:text-amber-400"
              />
            )}
            <div className="min-w-0">
              <p className="font-bold">
                {passed
                  ? 'Correct — you identified the concept.'
                  : 'Not quite. Review the mental model and retry.'}
              </p>
              <p className="mt-2">{passed ? explanation : misconception}</p>
            </div>
          </div>
        </div>
      )}

      <p className="mt-3.5 text-xs text-slate-600 dark:text-slate-400">
        {draftPreview
          ? 'Draft preview: answers are for practice only and never save course completion.'
          : lessonId
            ? 'Correct answers save local self-assessment progress.'
            : 'Practice only; answers here are not stored as verified course credit.'}
      </p>
    </section>
  );
}
