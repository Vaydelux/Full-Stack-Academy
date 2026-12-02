import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronDown, Compass } from 'lucide-react';
import { DocShell } from '@/components/course/DocShell';
import { GlassProgressRing } from '@/components/ui/GlassPrimitives';
import { readCourseProgress } from '@/lib/academy/course-progress-server';

export const metadata: Metadata = {
  title: 'Curriculum Coverage | Full-Stack Academy',
  description: 'Explore available guided and independent-study topics across the curriculum.',
  robots: { index: false, follow: true },
};

export default function CourseRoadmapPage() {
  const progress = readCourseProgress();
  const publishedPct = Math.round((100 * progress.published) / (progress.total || 1));
  const availableTotal = progress.published + progress.drafted;
  const availablePct = Math.round((100 * availableTotal) / (progress.total || 1));

  const stats = [
    {
      label: 'Guided lessons',
      value: progress.published,
      detail: 'Published lesson registry',
      pct: publishedPct,
      ringColor: 'var(--accent)',
    },
    {
      label: 'Independent study',
      value: progress.drafted,
      detail: 'Readable lessons and independent practice',
      pct: Math.round((100 * progress.drafted) / (progress.total || 1)),
      ringColor: '#10b981',
    },
    {
      label: 'Still to author',
      value: progress.toAuthor,
      detail: 'Canonical syllabus topics remaining',
      pct: Math.round((100 * progress.toAuthor) / (progress.total || 1)),
      ringColor: '#f59e0b',
    },
  ];

  return (
    <DocShell>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link href="/learn" className="transition-colors hover:text-[var(--accent)] hover:underline">Curriculum</Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-700 dark:text-slate-200">Course roadmap</span>
      </nav>

      {/* Elevated Hero */}
      <header className="liquid-glass-elevated rounded-[28px] p-6 sm:p-8">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em]">
          <Compass aria-hidden="true" size={12} />
          Course development
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl dark:text-white">
          Curriculum coverage
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          This shows how much of the curriculum has been written and released. It is
          separate from{' '}
          <Link href="/learn/dashboard" className="glass-accent-text font-semibold underline underline-offset-4">
            your personal learning progress
          </Link>
          . Both guided lessons and independent-study editions are available for learning. Formal publication and external qualification are separate from course access.
        </p>
      </header>

      {/* Frosted Glass Coverage Stat Tiles */}
      <section className="mt-7 grid gap-4 sm:grid-cols-3" aria-label="Publication progress">
        {stats.map((stat) => (
          <div key={stat.label} className="liquid-glass-card flex flex-col justify-between rounded-[24px] p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
                <p className="mt-2.5 text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-slate-950 dark:text-white">
                  {stat.value}
                  <span className="ml-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                    / {progress.total}
                  </span>
                </p>
              </div>
              <GlassProgressRing
                percent={stat.pct}
                size={46}
                stroke={4}
                color={stat.ringColor}
                ariaLabel={`${stat.label}: ${stat.pct}%`}
              >
                <span className="text-[10px] font-bold tabular-nums text-slate-700 dark:text-slate-200">
                  {stat.pct}%
                </span>
              </GlassProgressRing>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">{stat.detail}</p>
          </div>
        ))}
      </section>

      {/* Smooth Glass Progress Bars */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="liquid-glass-card rounded-[24px] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <strong className="text-slate-950 dark:text-white">Guided lesson share</strong>
            <span className="glass-accent-pill px-2.5 py-0.5 text-xs font-bold tabular-nums">
              {publishedPct}%
            </span>
          </div>
          <div aria-hidden="true" className="liquid-glass-inset mt-3.5 h-3 w-full overflow-hidden rounded-full p-0.5">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{
                width: `${publishedPct}%`,
                background: 'linear-gradient(90deg, var(--accent), var(--accent-strong))',
              }}
            />
          </div>
          <progress aria-label="Published lesson share" max={progress.total} value={progress.published} className="sr-only" />
          <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
            The published share measures the existing full lesson registry, not reading access. Reading editions never inflate this number.
          </p>
        </div>

        <div className="liquid-glass-card rounded-[24px] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <strong className="text-slate-950 dark:text-white">Available learning topics</strong>
            <span className="rounded-full border border-emerald-500/25 bg-emerald-500/[0.11] px-2.5 py-0.5 text-xs font-bold tabular-nums text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300">
              {availableTotal}/{progress.total}
            </span>
          </div>
          <div aria-hidden="true" className="liquid-glass-inset mt-3.5 h-3 w-full overflow-hidden rounded-full p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-[width] duration-500"
              style={{ width: `${availablePct}%` }}
            />
          </div>
          <progress aria-label="Reading access share" max={progress.total} value={availableTotal} className="sr-only" />
          <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
            This measures source-backed reading access, not verified labs or learner completion.
          </p>
          <Link
            href="/learn/reading"
            className="liquid-glass-btn-secondary mt-3.5 inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold glass-accent-text"
          >
            <BookOpen aria-hidden="true" size={13} />
            Browse reading editions
            <ArrowRight aria-hidden="true" size={13} />
          </Link>
        </div>
      </div>

      {/* Collapsible Phase Timelines */}
      <section className="mt-10 space-y-4" aria-labelledby="phases-title">
        <div className="px-1">
          <h2 id="phases-title" className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
            Roadmap by phase
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Expand a phase to see individual modules. The figures are read from the repository and can change when lesson metadata is authored or published.
          </p>
        </div>

        <div className="space-y-3.5">
          {progress.phases.map((phase) => (
            <details
              key={phase.id}
              open={phase.id === 'P1' || phase.id === 'P4'}
              className="liquid-glass-card group overflow-hidden rounded-[24px]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] [&::-webkit-details-marker]:hidden">
                <span className="flex min-w-0 flex-wrap items-center gap-2.5">
                  <span className="glass-accent-pill px-2.5 py-0.5 font-mono text-xs font-bold">
                    {phase.id}
                  </span>
                  <span className="text-base font-bold text-slate-950 dark:text-white">
                    {phase.title}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2.5">
                  <span className="hidden text-xs font-medium tabular-nums text-slate-500 sm:inline dark:text-slate-400">
                    {phase.published} published · {phase.drafted} reading · {phase.toAuthor} planned
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    size={16}
                    className="text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-slate-400"
                  />
                </span>
              </summary>

              <div className="border-t border-slate-900/[0.08] px-5 pb-5 pt-4 dark:border-white/[0.09]">
                <p className="mb-1 text-xs font-medium tabular-nums text-slate-500 sm:hidden dark:text-slate-400">
                  {phase.published} published · {phase.drafted} reading · {phase.toAuthor} planned
                </p>
                <p className="mb-4 text-xs leading-6 text-slate-600 dark:text-slate-300">{phase.goal}</p>

                <ul className="grid gap-3 md:grid-cols-2">
                  {phase.modules.map((module) => {
                    const modTotal = module.total || 1;
                    const modAvailable = module.published + module.drafted;
                    const modPct = Math.round((100 * modAvailable) / modTotal);
                    const statusLabel =
                      module.status === 'authored-draft'
                        ? 'Reading edition'
                        : module.status === 'published'
                          ? 'Published'
                          : module.status === 'in-progress'
                            ? 'Partially published'
                            : 'Planned';
                    const statusClass =
                      module.status === 'published'
                        ? 'border-emerald-500/25 bg-emerald-500/[0.11] text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300'
                        : module.status === 'authored-draft'
                          ? 'glass-accent-pill'
                          : module.status === 'in-progress'
                            ? 'border-amber-500/25 bg-amber-500/[0.12] text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/[0.12] dark:text-amber-300'
                            : 'border-slate-900/[0.09] bg-slate-900/[0.045] text-slate-600 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-300';

                    return (
                      <li key={module.id} className="liquid-glass-inset min-w-0 rounded-2xl p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={'/learn/track/' + module.track + '#module-' + module.id}
                              className="glass-accent-text block break-words text-sm font-semibold underline-offset-2 hover:underline"
                            >
                              {module.id} · {module.title}
                            </Link>
                            <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                              {module.published}/{module.total} published · {module.drafted} reading · {module.toAuthor} not authored
                            </p>
                          </div>
                          <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusClass}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <div aria-hidden="true" className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.08]">
                          <div
                            className="h-full rounded-full transition-[width] duration-500"
                            style={{
                              width: `${modPct}%`,
                              background: 'linear-gradient(90deg, var(--accent), var(--accent-strong))',
                            }}
                          />
                        </div>
                        <progress aria-label={module.title + ' available topics'} max={modTotal} value={modAvailable} className="sr-only" />
                      </li>
                    );
                  })}
                </ul>
              </div>
            </details>
          ))}
        </div>
      </section>

      <p className="liquid-glass-inset mt-8 rounded-2xl px-4 py-3 text-xs leading-6 text-slate-600 dark:text-slate-400">
        Progress is source-derived rather than a promise of production readiness. Runtime, browser,
        and accessibility qualification remain separate release gates. No draft completion or
        learner score is generated on this page.
      </p>
    </DocShell>
  );
}
