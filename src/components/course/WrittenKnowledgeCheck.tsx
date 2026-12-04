'use client';

import { useId, useState, useEffect, useSyncExternalStore } from 'react';
import { CheckCircle2, ClipboardCheck, PenLine, RotateCcw } from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import { lessonAssessmentPolicy, PUBLISHED_LESSON_IDS } from '@/lib/academy/published';
import { mayRecordWritten } from '@/lib/academy/assessment-policy.mjs';
import { useDraftLessonScope } from './DraftLessonScope';

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function WrittenKnowledgeCheck({
  lessonId,
  revision,
  questions,
  guide,
}: {
  lessonId: string;
  revision: string;
  questions: string[];
  guide: string;
}) {
  const prefix = useId();
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const draft = useDraftLessonScope();
  const hydrated = useAcademy((s) => s.hydrated);
  const hydrate = useAcademy((s) => s.hydrate);
  const saved = useAcademy((s) => s.progress.writtenReviews[lessonId]);
  const record = useAcademy((s) => s.markWrittenReviewed);
  const reset = useAcademy((s) => s.resetWrittenReview);
  const enabled = mayRecordWritten(
    lessonAssessmentPolicy(lessonId),
    revision,
    PUBLISHED_LESSON_IDS.includes(lessonId),
    draft
  );

  useEffect(() => {
    if (enabled && !hydrated) hydrate();
  }, [enabled, hydrated, hydrate]);

  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ''));
  const [review, setReview] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const complete =
    questions.length >= 2 &&
    answers.length === questions.length &&
    answers.every((a) => a.trim().length > 0);
  const acknowledged = enabled ? saved === revision : confirmed;

  function invalidate() {
    setReview(false);
    setConfirmed(false);
    if (enabled && saved === revision) reset(lessonId);
  }

  return (
    <section
      aria-label="Written knowledge check"
      aria-busy={!ready}
      className="liquid-glass-card my-7 min-w-0 space-y-4 rounded-[14px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          <PenLine size={12} aria-hidden="true" />
          Written Self-Assessment
        </span>
        {acknowledged && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 size={12} aria-hidden="true" />
            Confirmed
          </span>
        )}
      </div>

      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
        Written knowledge check
      </h2>
      <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
        Write responses, compare them with the original marking guide and confirm your own review. Answers are not saved or sent. This is not a grade or certification.
      </p>

      {!enabled && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-3.5 py-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
          Preview only — no course credit can be recorded.
        </p>
      )}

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
                invalidate();
              }}
              placeholder="Write your response here..."
              className="liquid-glass-input w-full min-w-0 rounded-2xl p-3.5 text-sm leading-6 disabled:opacity-60"
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={!ready || !complete}
          onClick={() => setReview(true)}
          className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ClipboardCheck size={15} aria-hidden="true" />
          Compare with marking guide
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => {
            setAnswers(questions.map(() => ''));
            invalidate();
          }}
          className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-45"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Clear written responses
        </button>
      </div>

      {review && (
        <div className="rounded-2xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] p-4 text-sm leading-7 text-slate-900 dark:text-slate-100">
          <p className="font-bold">Original marking guide</p>
          <p className="mt-2 whitespace-pre-line">{guide}</p>
          <button
            type="button"
            disabled={!complete || (enabled && !hydrated) || acknowledged}
            onClick={() => {
              if (!complete || !review) return;
              if (enabled) record(lessonId, revision);
              else setConfirmed(true);
              useAcademyUI.getState().recordStudyAction('Written self-review confirmed!');
            }}
            className="liquid-glass-btn-primary mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            Confirm my self-review
          </button>
        </div>
      )}

      <p role="status" className="text-sm font-medium text-slate-700 dark:text-slate-300">
        {acknowledged
          ? enabled
            ? 'Written self-review recorded locally — not independently graded.'
            : 'Preview self-review complete — no course credit recorded.'
          : 'Self-review not confirmed.'}
      </p>
    </section>
  );
}
