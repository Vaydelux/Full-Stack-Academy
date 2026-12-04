'use client';

import { useId, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useAcademyUI } from '@/lib/academy/ui-store';

export interface ReadingQuickCheckProps {
  question: string;
  choices: string[];
  answer: number;
  explanation: string;
  misconception: string;
}

export function ReadingQuickCheck({
  question,
  choices,
  answer,
  explanation,
  misconception,
}: ReadingQuickCheckProps) {
  const groupId = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [celebrated, setCelebrated] = useState(false);

  const isCorrect = submitted && selected === answer;

  function handleCheck() {
    if (selected === null) return;
    setSubmitted(true);
    if (selected === answer && !celebrated) {
      setCelebrated(true);
      useAcademyUI.getState().recordStudyAction('Quick check passed!');
    }
  }

  function handleReset() {
    setSelected(null);
    setSubmitted(false);
  }

  return (
    <section
      aria-label="Reading edition knowledge check"
      className="liquid-glass-card my-6 min-w-0 rounded-[14px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          <Sparkles size={12} aria-hidden="true" />
          Quick Check
        </span>
        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
          Interactive reflection
        </span>
      </div>

      <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
        Knowledge check
      </h2>

      <fieldset className="mt-3 min-w-0">
        <legend className="text-sm font-semibold leading-7 text-slate-800 dark:text-slate-100">
          {question}
        </legend>

        <div className="mt-3.5 space-y-2.5">
          {choices.map((choice, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const isSelected = selected === idx;
            const showRight = submitted && idx === answer;
            const showWrong = submitted && isSelected && idx !== answer;

            return (
              <label
                key={idx}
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
                  name={groupId}
                  checked={isSelected}
                  onChange={() => {
                    setSelected(idx);
                    setSubmitted(false);
                  }}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                    showRight
                      ? 'bg-emerald-600 text-white dark:bg-emerald-400 dark:text-slate-950'
                      : showWrong
                        ? 'bg-amber-600 text-white dark:bg-amber-400 dark:text-slate-950'
                        : isSelected
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                          : 'bg-slate-900/[0.07] text-slate-700 group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)] dark:bg-white/[0.1] dark:text-slate-300'
                  }`}
                >
                  {letter}
                </span>
                <span className="min-w-0 flex-1 break-words">{choice}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={selected === null}
          onClick={handleCheck}
          className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-2 rounded-full px-5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-45"
        >
          <HelpCircle size={14} aria-hidden="true" />
          Check answer
        </button>

        {submitted && (
          <button
            type="button"
            onClick={handleReset}
            className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <RotateCcw size={13} aria-hidden="true" />
            Try again
          </button>
        )}
      </div>

      {submitted && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-4 rounded-2xl border p-4 text-sm leading-7 ${
            isCorrect
              ? 'border-emerald-500/35 bg-emerald-500/[0.09] text-slate-900 dark:border-emerald-400/35 dark:bg-emerald-400/[0.1] dark:text-slate-100'
              : 'border-amber-500/35 bg-amber-500/[0.1] text-slate-900 dark:border-amber-400/35 dark:bg-amber-400/[0.1] dark:text-slate-100'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {isCorrect ? (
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
            <div className="min-w-0 space-y-2">
              <p className="font-bold">
                {isCorrect
                  ? `Spot on — Option ${String.fromCharCode(65 + answer)} is right.`
                  : `Not quite. The correct answer is Option ${String.fromCharCode(65 + answer)}.`}
              </p>
              <p>{explanation}</p>
              {misconception ? (
                <p className="rounded-xl border border-slate-900/[0.08] bg-white/50 p-3 text-xs leading-6 text-slate-700 dark:border-white/10 dark:bg-black/20 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-slate-100">Watch out for this misconception: </strong>
                  {misconception}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}

      <p className="mt-3.5 text-xs text-slate-600 dark:text-slate-400">
        For reading and reflection only. No course credit is recorded.
      </p>
    </section>
  );
}
