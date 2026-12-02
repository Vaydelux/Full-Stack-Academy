import type { Metadata } from 'next';
import Link from 'next/link';
import { Cloud, Terminal, Wrench } from 'lucide-react';
import { DocShell, DocNotice } from '@/components/course/DocShell';
import { SupplementaryReviewExplorer } from '@/components/course/SupplementaryReviewExplorer';
import { supplementaryReviews } from '@/lib/academy/supplementary-review';

export const metadata: Metadata = {
  title: 'Supplementary practice | Full-Stack Engineering Academy',
  description: 'Topic-specific practice exercises and reference solutions.',
  robots: { index: false, follow: true },
};

export default function SupplementaryPracticePage() {
  const localCount = supplementaryReviews.filter((x) => x.environment === 'local-node').length;
  const hostedCount = supplementaryReviews.filter((x) => x.environment === 'isolated-hosted').length;

  return (
    <DocShell>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link href="/learn" className="transition-colors hover:text-[var(--accent)] hover:underline">Curriculum</Link>
        <span aria-hidden="true">/</span>
        <Link href="/learn/reading" className="transition-colors hover:text-[var(--accent)] hover:underline">Reading editions</Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-700 dark:text-slate-200">Supplementary practice</span>
      </nav>

      {/* Liquid Glass Hero */}
      <header className="liquid-glass-elevated rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em]">
            <Wrench aria-hidden="true" size={12} />
            Hands-on catalog
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/[0.11] px-3 py-1 text-xs font-semibold tabular-nums text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300">
            <Terminal aria-hidden="true" size={12} />
            {localCount} Local Node
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/[0.12] px-3 py-1 text-xs font-semibold tabular-nums text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/[0.12] dark:text-amber-300">
            <Cloud aria-hidden="true" size={12} />
            {hostedCount} Isolated Hosted
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl dark:text-white">
          Supplementary practice
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          {supplementaryReviews.length} topic-specific exercises: {localCount} local Node exercises and {hostedCount} isolated hosted exercises. Reference implementations were tested at pinned source revisions.
        </p>
        <div className="mt-5">
          <DocNotice>
            Practice with the starter source, run the documented tests in the appropriate environment, then compare the reference solution. External services are optional advanced practice. The website does not execute code or issue certification.
          </DocNotice>
        </div>
      </header>

      <SupplementaryReviewExplorer
        entries={supplementaryReviews.map(({ id, title, scope, environment }) => ({
          id,
          title,
          scope,
          environment,
        }))}
      />
    </DocShell>
  );
}
