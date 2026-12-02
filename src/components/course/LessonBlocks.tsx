'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileCode2,
  FlaskConical,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import { CopyCodeButton } from './CopyCodeButton';
import { useAcademyUI } from '@/lib/academy/ui-store';

function extractLessonKey(pathname: string | null): string {
  if (!pathname) return 'lesson';
  const match = pathname.match(/\/learn\/([^/?#]+)/);
  return match?.[1] ?? pathname.slice(0, 48);
}

export function LearningGoals({ items }: { items: string[] }) {
  const [grasped, setGrasped] = useState<number[]>([]);

  function toggleGoal(index: number) {
    setGrasped((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  }

  return (
    <section
      aria-labelledby="learning-goals"
      className="liquid-glass-card my-7 min-w-0 rounded-[24px] border-[var(--accent-soft-border)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="glass-accent-pill flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
            <Target size={16} aria-hidden="true" />
          </span>
          <div>
            <h2
              id="learning-goals"
              className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white"
            >
              What you will learn
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Tap goals as you grasp them
            </p>
          </div>
        </div>
        <span className="glass-accent-pill px-3 py-1 font-mono text-xs font-bold tabular-nums">
          {grasped.length} / {items.length} grasped
        </span>
      </div>

      <ul className="mt-4 space-y-2 text-base leading-[1.68]">
        {items.map((item, idx) => {
          const checked = grasped.includes(idx);
          return (
            <li key={item}>
              <button
                type="button"
                aria-pressed={checked}
                onClick={() => toggleGoal(idx)}
                className={`flex w-full items-start gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                  checked
                    ? 'border-emerald-500/35 bg-emerald-500/[0.09] text-slate-950 dark:border-emerald-400/35 dark:bg-emerald-400/[0.1] dark:text-white'
                    : 'border-slate-900/[0.07] bg-white/50 text-slate-800 hover:border-[var(--accent-soft-border)] hover:bg-white/75 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.07]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    checked
                      ? 'border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-slate-950'
                      : 'border-slate-400/60 bg-transparent dark:border-slate-500'
                  }`}
                >
                  {checked && <Check size={12} strokeWidth={3} />}
                </span>
                <span className={`min-w-0 flex-1 ${checked ? 'font-medium' : ''}`}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function LessonStep({
  number,
  title,
  file,
  expected,
  children,
}: {
  number: number;
  title: string;
  file: string;
  expected: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const lessonKey = extractLessonKey(pathname);
  const done = useAcademyUI((s) => (s.checkedSteps[lessonKey] ?? []).includes(number));
  const toggleLessonStep = useAcademyUI((s) => s.toggleLessonStep);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <section
      aria-label={`Step ${number}: ${title}`}
      className={`liquid-glass-card my-6 min-w-0 rounded-[24px] p-4 transition-all sm:p-6 ${
        done
          ? 'border-emerald-500/40 shadow-[0_10px_30px_rgba(16,185,129,0.12)] dark:border-emerald-400/35'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider ${
                done
                  ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                  : 'glass-accent-pill'
              }`}
            >
              {done ? <CheckCircle2 size={12} aria-hidden="true" /> : null}
              Step {number}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-slate-900/[0.08] bg-slate-900/[0.04] px-2.5 py-0.5 font-mono text-xs text-slate-700 sm:text-[13px] dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
              <FileCode2 size={12} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{file}</span>
            </span>
          </div>
          <h3 className="mt-2.5 text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            {title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            aria-pressed={done}
            onClick={() => toggleLessonStep(lessonKey, number)}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all active:scale-[0.97] ${
              done
                ? 'border-emerald-500/45 bg-emerald-500/18 text-emerald-800 dark:border-emerald-400/45 dark:text-emerald-200'
                : 'liquid-glass-pill text-slate-700 dark:text-slate-200'
            }`}
          >
            <Check size={13} aria-hidden="true" />
            <span>{done ? 'Step done' : 'Mark step done'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? `Expand step ${number}` : `Collapse step ${number}`}
            className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center text-slate-700 dark:text-slate-200"
          >
            {collapsed ? (
              <ChevronDown size={14} aria-hidden="true" />
            ) : (
              <ChevronUp size={14} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <>
          <div className="mt-4 space-y-4 text-base leading-[1.68] text-slate-800 dark:text-slate-200">
            {children}
          </div>
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3 text-sm leading-[1.65] text-slate-800 sm:text-[15px] dark:border-emerald-400/25 dark:bg-emerald-400/[0.08] dark:text-slate-200">
            <CheckCircle2
              size={16}
              aria-hidden="true"
              className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400"
            />
            <div className="min-w-0">
              <strong className="text-slate-950 dark:text-white">Expected result:</strong>{' '}
              {expected}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export function Misconception({
  claim,
  correction,
}: {
  claim: string;
  correction: string;
}) {
  const [guess, setGuess] = useState<'none' | 'myth' | 'fact' | 'revealed'>('none');
  const revealed = guess !== 'none';

  return (
    <aside
      className="liquid-glass-card my-6 min-w-0 rounded-[22px] border-amber-500/30 bg-amber-500/[0.06] p-5 text-base leading-[1.68] dark:border-amber-400/30 dark:bg-amber-400/[0.07]"
      aria-label="Common misconception"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900 dark:border-amber-400/30 dark:text-amber-200">
          <AlertTriangle size={12} aria-hidden="true" />
          Test Your Instinct — Myth or Fact?
        </span>
        <span className="text-xs font-semibold text-amber-900/80 dark:text-amber-300">
          Common misconception
        </span>
      </div>

      <p className="mt-3 text-base font-semibold leading-[1.65] text-slate-950 dark:text-white">
        &ldquo;{claim}&rdquo;
      </p>

      {!revealed ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGuess('myth')}
            className="liquid-glass-btn-primary inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
          >
            <Sparkles size={12} aria-hidden="true" />
            Myth! That&apos;s a trap
          </button>
          <button
            type="button"
            onClick={() => setGuess('fact')}
            className="liquid-glass-btn-secondary inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
          >
            Wait, is that true?
          </button>
          <button
            type="button"
            onClick={() => setGuess('revealed')}
            aria-expanded={false}
            className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-amber-900 underline-offset-2 hover:underline dark:text-amber-200"
          >
            <Eye size={13} aria-hidden="true" />
            Show correction
          </button>
        </div>
      ) : (
        <div
          role="status"
          aria-live="polite"
          className={`mt-4 rounded-2xl border p-4 text-base leading-[1.68] transition-all ${
            guess === 'myth'
              ? 'border-emerald-500/35 bg-emerald-500/[0.1] text-slate-900 dark:border-emerald-400/35 dark:bg-emerald-400/[0.11] dark:text-slate-100'
              : 'border-amber-500/35 bg-white/75 text-slate-900 dark:border-amber-400/30 dark:bg-black/25 dark:text-slate-100'
          }`}
        >
          <p className="text-xs font-bold uppercase tracking-wider">
            {guess === 'myth' ? (
              <span className="text-emerald-700 dark:text-emerald-300">
                Good instinct — it&apos;s a myth!
              </span>
            ) : guess === 'fact' ? (
              <span className="text-amber-800 dark:text-amber-300">
                Tricky — this one is actually a common myth
              </span>
            ) : (
              <span className="text-amber-800 dark:text-amber-300">Correction</span>
            )}
          </p>
          <p className="mt-1.5 text-slate-800 dark:text-slate-200">
            <strong className="text-slate-950 dark:text-white">Correction:</strong> {correction}
          </p>
          <button
            type="button"
            onClick={() => setGuess('none')}
            className="mt-2.5 text-xs font-semibold text-slate-600 underline-offset-2 hover:underline dark:text-slate-300"
          >
            Hide correction
          </button>
        </div>
      )}
    </aside>
  );
}

export function LabGate({
  lessonId,
  labId,
  commands,
  interactive = true,
  hosted = false,
}: {
  lessonId: string;
  labId: string;
  commands: string[];
  interactive?: boolean;
  hosted?: boolean;
}) {
  const commandText = commands.join('\n');

  return (
    <section className="liquid-glass-card my-7 min-w-0 rounded-[24px] border-emerald-500/30 bg-emerald-500/[0.06] p-5 sm:p-6 dark:border-emerald-400/25 dark:bg-emerald-400/[0.06]">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300">
          <FlaskConical size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            Hands-on Lab · <code className="font-mono text-xs sm:text-[13px]">{labId}</code>
          </p>
          <h2 className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            {hosted ? 'Hosted instructor acceptance' : 'Try it yourself — verified lab path'}
          </h2>
        </div>
      </div>

      <p className="mt-3 text-base leading-[1.68] text-slate-800 dark:text-slate-200">
        Lab{' '}
        <code className="rounded-md bg-slate-900/[0.06] px-1.5 py-0.5 font-mono text-[13px] font-medium text-slate-900 dark:bg-white/[0.10] dark:text-sky-200">
          {labId}
        </code>{' '}
        has starter and solution files in the repository. Complete the starter first, then compare your output against the tests and solution. The article does not execute server commands on the website.
      </p>

      <div className="liquid-glass-code my-4 overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs text-slate-200">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs">
            <Terminal size={12} aria-hidden="true" className="text-emerald-400" />
            Terminal commands
          </span>
          <CopyCodeButton code={commandText} />
        </div>
        <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-slate-100">
          <code>{commandText}</code>
        </pre>
      </div>

      {interactive ? (
        <Link
          href={`/?lesson=${encodeURIComponent(lessonId)}&mode=practice`}
          className="liquid-glass-btn-primary inline-flex min-h-10 items-center gap-2 rounded-full px-5 py-2 text-xs font-bold"
        >
          Open the browser-safe interactive exercise
        </Link>
      ) : (
        <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] px-3.5 py-2.5 text-sm font-medium leading-[1.65] text-emerald-900 sm:text-[15px] dark:border-emerald-400/25 dark:text-emerald-200">
          {hosted
            ? 'Use only the dedicated Linux hosted runner and disposable infrastructure. The website does not execute this command.'
            : 'Run this lab locally in Node.js. No browser simulation or server-side execution.'}
        </p>
      )}

      <p className="mt-3.5 text-xs leading-6 text-slate-600 sm:text-[13px] dark:text-slate-400">
        {hosted
          ? 'Instructor acceptance is not independent learner grading or production operational certification. Course progress remains self-assessed in this browser.'
          : 'Lab results are verified locally by the developer. Course progress currently remains self-assessed in this browser.'}
      </p>
    </section>
  );
}
