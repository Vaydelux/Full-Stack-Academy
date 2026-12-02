import type { Metadata } from 'next';
import Link from 'next/link';
import { BookMarked, ChevronDown } from 'lucide-react';
import { AUTHORED_REFERENCES } from '@/lib/academy/authored-content';
import { referenceCategories, references, summary } from '@/lib/academy/curriculum';
import { DocShell } from '@/components/course/DocShell';
import { referenceCoverage } from '../../../scripts/reference-quality.mjs';
import { ReferenceExplorer } from '@/components/course/ReferenceExplorer';

export const metadata: Metadata = {
  title: 'Developer Reference Library | Full-Stack Engineering Academy',
  description: 'Search by API, hook, syntax or category; read version-aware authored drafts and distinguish them from indexed subjects.',
};

export default async function ReferenceIndex({ searchParams }: { searchParams: Promise<{ category?: string | string[] }> }) {
  const raw = (await searchParams).category;
  const initialCategory = typeof raw === 'string' && referenceCategories.includes(raw) ? raw : 'all';
  const authoredById = new Map(AUTHORED_REFERENCES.map((entry) => [entry.id, entry]));
  const searchable = references.map((entry) => {
    const draft = authoredById.get(entry.id);
    return { ...entry, summary: draft?.summary, version: draft?.majorVersion, heading: draft?.heading };
  });
  const coverage = referenceCoverage(references, AUTHORED_REFERENCES.map((entry) => entry.id));

  return (
    <DocShell section="reference" activeCategory={initialCategory}>
      {/* Apple Developer Docs-inspired Liquid Glass Hero */}
      <header className="liquid-glass-elevated rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
            <BookMarked aria-hidden="true" size={12} />
            Modern reference encyclopedia
          </span>
          <span className="liquid-glass-pill px-3 py-1 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {summary.referenceSubjects} subjects · {referenceCategories.length} categories
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl dark:text-white">
          API and library references
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          Explore {summary.referenceSubjects} indexed technical subjects across {referenceCategories.length} categories.{' '}
          {AUTHORED_REFERENCES.length} have authored draft pages with syntax, examples, mistakes and links to official documentation.
          Authored drafts are distinct from runtime-qualified examples. Search by API name, version or summary, or narrow the category.
        </p>

        {/* Quick-jump Category Pills */}
        <nav aria-label="Quick category filter" className="mt-5 flex flex-wrap gap-2">
          <Link
            href="/reference"
            className={
              initialCategory === 'all'
                ? 'glass-accent-pill px-3 py-1 text-xs font-semibold'
                : 'liquid-glass-pill px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200'
            }
          >
            All ({summary.referenceSubjects})
          </Link>
          {referenceCategories.map((cat) => (
            <Link
              key={cat}
              href={'/reference?category=' + encodeURIComponent(cat)}
              className={
                initialCategory === cat
                  ? 'glass-accent-pill px-3 py-1 text-xs font-semibold'
                  : 'liquid-glass-pill px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200'
              }
            >
              {cat}
            </Link>
          ))}
        </nav>
      </header>

      {/* Collapsible Technology Coverage Matrix */}
      <details className="liquid-glass-card group mt-6 overflow-hidden rounded-[24px] text-sm">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
          <span>Reference coverage by technology</span>
          <ChevronDown
            aria-hidden="true"
            size={16}
            className="text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-slate-400"
          />
        </summary>
        <div className="border-t border-slate-900/[0.08] px-5 pb-5 pt-3 dark:border-white/[0.09]">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Authored drafts are not runtime-certified. Choose a category to explore its entries.
          </p>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {coverage.map((row) => {
              const pct = Math.round((100 * row.authored) / (row.indexed || 1));
              return (
                <li key={row.category} className="liquid-glass-inset min-w-0 rounded-2xl p-3">
                  <Link
                    href={'/reference?category=' + encodeURIComponent(row.category)}
                    className="flex flex-wrap items-center justify-between gap-x-2 text-sm font-semibold glass-accent-text hover:underline"
                  >
                    <span className="break-words">{row.category}</span>
                    <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                      {row.authored}/{row.indexed} authored
                    </span>
                  </Link>
                  <div aria-hidden="true" className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/[0.08] dark:bg-white/[0.08]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: 'linear-gradient(90deg, var(--accent), var(--accent-strong))',
                      }}
                    />
                  </div>
                  <progress aria-label={row.category + ' authored references'} value={row.authored} max={row.indexed} className="sr-only" />
                </li>
              );
            })}
          </ul>
        </div>
      </details>

      <ReferenceExplorer
        key={initialCategory}
        initialCategory={initialCategory}
        entries={searchable}
        categories={referenceCategories}
        authoredIds={AUTHORED_REFERENCES.map((entry) => entry.id)}
      />
    </DocShell>
  );
}
