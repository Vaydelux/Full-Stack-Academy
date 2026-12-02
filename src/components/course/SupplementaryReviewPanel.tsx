import Link from 'next/link';
import { ArrowRight, ExternalLink, Terminal, Wrench } from 'lucide-react';
import { CodeBlock } from './DocShell';
import { supplementaryReview, supplementaryRun, supplementarySource } from '@/lib/academy/supplementary-review';

export function SupplementaryReviewPanel({ lessonId }: { lessonId: string }) {
  const row = supplementaryReview(lessonId);
  if (!row) return null;
  const isLocal = row.environment === 'local-node';

  return (
    <section
      id="supplementary-practice"
      aria-label="Supplementary practice"
      className="liquid-glass-elevated mt-7 scroll-mt-32 min-w-0 rounded-[26px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]">
          <Wrench aria-hidden="true" size={12} />
          Hands-on practice · Reference solution
        </span>
        <span
          className={
            isLocal
              ? 'inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/[0.11] px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300'
              : 'inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/[0.12] px-2.5 py-1 text-xs font-semibold text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/[0.12] dark:text-amber-300'
          }
        >
          <Terminal aria-hidden="true" size={12} />
          {isLocal ? 'Local Node.js exercise' : 'Optional isolated hosted exercise'}
        </span>
      </div>

      <h2 className="mt-3 text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
        {row.title}
      </h2>

      <details className="liquid-glass-inset mt-3 rounded-2xl px-3.5 py-2.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
        <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
          Reference scope and limitations
        </summary>
        <p className="mt-1.5 break-words">{row.scope}</p>
      </details>

      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
        Try the starter first, run the acceptance test, then compare your implementation with the reference solution. An unfinished starter may fail until you implement it. The linked automated tests passed for the reference implementation; use the stated environment.
      </p>

      <details open className="liquid-glass-inset mt-4 min-w-0 rounded-2xl p-4">
        <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
          Supplementary exercise instructions
        </summary>
        <p className="mt-3 break-all font-mono text-xs text-slate-700 dark:text-slate-200">
          Edit: {row.dir}/starter.mjs
        </p>
        {isLocal ? (
          <>
            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">
              From the repository root with Node 24.11.1 and synthetic fixtures:
            </p>
            <CodeBlock
              code={'node --test ' + row.dir + '/acceptance.test.mjs'}
              file="Run your starter acceptance test"
            />
          </>
        ) : (
          <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Optional advanced practice requiring the isolated hosted setup described in the exercise instructions. If you do not have this environment, read the example and compare the reference solution instead. Do not run against shared services.
          </p>
        )}

        <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
          {[
            { label: 'Exercise instructions', href: supplementarySource(row, 'README.md') },
            { label: 'Starter source', href: supplementarySource(row, 'starter.mjs') },
            { label: 'Acceptance source', href: supplementarySource(row, 'acceptance.test.mjs') },
            { label: 'Example test result', href: supplementaryRun(row) },
          ].map((link) => (
            <li key={link.label}>
              <a
                className="liquid-glass-pill inline-flex min-h-9 items-center gap-1.5 px-3 py-1 text-xs font-semibold glass-accent-text hover:underline"
                href={link.href}
              >
                {link.label}
                <ExternalLink aria-hidden="true" size={11} />
              </a>
            </li>
          ))}
        </ul>

        <details className="liquid-glass-card mt-4 rounded-2xl p-3.5">
          <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
            Compare with the reference solution
          </summary>
          <a
            className="glass-accent-text mt-2 inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-2"
            href={supplementarySource(row, 'solution.mjs')}
          >
            Open reference solution source
            <ExternalLink aria-hidden="true" size={13} />
          </a>
        </details>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Commands are never executed by this website.
        </p>
      </details>

      <Link
        href="/learn/reading/supplements"
        className="liquid-glass-btn-secondary mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold glass-accent-text"
      >
        Browse supplementary exercises
        <ArrowRight aria-hidden="true" size={14} />
      </Link>
    </section>
  );
}
