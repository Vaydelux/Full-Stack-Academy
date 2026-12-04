'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import { ClipboardCheck, PenLine, RotateCcw } from 'lucide-react';
import { useAcademyUI } from '@/lib/academy/ui-store';

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function OpenResponsePractice({
  questions,
  guide,
}: {
  questions: string[];
  guide: string;
}) {
  const prefix = useId();
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ''));
  const [review, setReview] = useState(false);

  function handleReview() {
    setReview(true);
    useAcademyUI.getState().recordStudyAction('Reviewed written practice');
  }

  return (
    <section
      aria-label="Written practice"
      aria-busy={!ready}
      className="liquid-glass-inset my-6 min-w-0 space-y-4 rounded-[14px] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          <PenLine size={12} aria-hidden="true" />
          Written Practice
        </span>
      </div>

      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
        Written practice — original knowledge check
      </h2>
      <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
        Write a response for each original question before opening the source assessment guidance. Use synthetic evidence only. Answers are temporary and will be lost if you reload or leave this lesson. Copy anything you want to keep. They are not sent or automatically graded.
      </p>

      <div className="space-y-4">
        {questions.map((q, i) => (
          <div key={i} className="space-y-2">
            <label
              htmlFor={prefix + '-' + i}
              className="block break-words text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              {i + 1}. {q}
            </label>
            <textarea
              id={prefix + '-' + i}
              value={answers[i]}
              disabled={!ready}
              maxLength={2000}
              rows={3}
              onChange={(e) => {
                const value = e.target.value;
                setAnswers((a) => a.map((x, j) => (j === i ? value : x)));
                setReview(false);
              }}
              placeholder="Write your synthetic response..."
              className="liquid-glass-input w-full min-w-0 rounded-2xl p-3.5 text-sm leading-6 disabled:opacity-60"
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={!ready || answers.some((x) => !x.trim())}
          onClick={handleReview}
          className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ClipboardCheck size={15} aria-hidden="true" />
          Review my responses
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => {
            setAnswers(questions.map(() => ''));
            setReview(false);
          }}
          className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-45"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Clear responses
        </button>
      </div>

      {review && (
        <div
          role="status"
          className="rounded-2xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] p-4 text-sm leading-7 text-slate-900 dark:text-slate-100"
        >
          <p className="font-bold">
            Compare your responses against the lesson assessment guidance.
          </p>
          <p className="mt-2 whitespace-pre-line">
            {guide ||
              'Compare your responses with the knowledge check and assessment guidance in the lesson above.'}
          </p>
          <p className="mt-2 text-xs text-slate-700 dark:text-slate-300">
            Use the guide to check your understanding and revise your responses. No grade or completion credit has been recorded.
          </p>
        </div>
      )}
    </section>
  );
}
