import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2, FileCheck2, Hammer, Rocket } from 'lucide-react';
import workbook from '../../../data/applied-learning-workbook.json';
import { lessonMap } from '@/lib/academy/curriculum';

export function CapstoneBuildBrief({ lessonId }: { lessonId: string }) {
  const brief = workbook.topics.find((row) => row.id === lessonId);
  if (!brief) return null;

  return (
    <section
      id="capstone-build-brief"
      data-capstone-brief={lessonId}
      aria-labelledby="build-brief-heading"
      className="liquid-glass-card mt-7 scroll-mt-32 space-y-4 rounded-[14px] border-[var(--accent-soft-border)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          <Rocket size={12} aria-hidden="true" />
          Applied capstone workbook
        </span>
      </div>

      <h2
        id="build-brief-heading"
        className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white"
      >
        Build, test and document
      </h2>
      <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">{brief.task}</p>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="liquid-glass-inset rounded-2xl p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
            <CheckCircle2 size={15} aria-hidden="true" className="text-emerald-600 dark:text-emerald-400" />
            Worked scenario
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
            {brief.worked}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] p-4 dark:border-amber-400/25 dark:bg-amber-400/[0.08]">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-950 dark:text-amber-200">
            <AlertCircle size={15} aria-hidden="true" className="text-amber-600 dark:text-amber-400" />
            Failure case to investigate
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200">
            {brief.negative}
          </p>
        </div>
      </div>

      <div className="liquid-glass-inset rounded-2xl p-4">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
          <FileCheck2 size={15} aria-hidden="true" className="glass-accent-text" />
          Save this deliverable
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
          {brief.artifact}
        </p>
      </div>

      <p className="text-xs leading-6 text-slate-600 dark:text-slate-400">
        These are proposed build and test instructions, not observed results or automatic grading. Use synthetic data and an isolated environment; record checks you cannot run.
      </p>

      <Link
        href="/learn/projects#capstone-roadmap"
        className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold glass-accent-text"
      >
        <span>Return to the capstone roadmap</span>
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function TrackAppliedPractice({ trackId }: { trackId: string }) {
  const brief = workbook.tracks.find((row) => row.id === trackId);
  const first = lessonMap.get(trackId + '.01.01');
  if (!brief || !first) return null;

  return (
    <section
      data-track-practice={trackId}
      aria-labelledby="track-practice-heading"
      className="liquid-glass-card mt-6 space-y-3 rounded-[14px] border-[var(--accent-soft-border)] p-5 sm:p-6"
    >
      <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
        <Hammer size={12} aria-hidden="true" />
        Apply this track
      </span>

      <h2
        id="track-practice-heading"
        className="text-lg font-bold text-slate-950 dark:text-white"
      >
        Mini project · task workspace
      </h2>
      <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">{brief.task}</p>
      <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-2.5 text-sm leading-6 text-slate-800 dark:border-emerald-400/25 dark:text-slate-200">
        <strong className="text-slate-950 dark:text-white">Check your result:</strong>{' '}
        {brief.check}
      </p>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Suggested practice, not a verified completion requirement. Use the lessons and documentation to implement it.
      </p>
      <Link
        href={'/learn/' + first.id}
        className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 text-sm font-bold"
      >
        <span>Start: {first.title}</span>
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </section>
  );
}
