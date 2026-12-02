'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import {
  filterCurriculumAccess,
  type CurriculumAccess,
} from '../../../scripts/curriculum-access.mjs';
import {
  discoverPublishedLessons,
  type DiscoverableLesson,
} from '@/lib/academy/lesson-discovery';

const controlClass =
  'liquid-glass-input min-w-0 max-w-full min-h-11 rounded-xl px-3 py-2 text-sm text-slate-900 outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-slate-100 [&>option]:bg-white dark:[&>option]:bg-slate-900';

export function PublishedLessonExplorer({
  catalog,
  edition = 'published',
}: {
  catalog: readonly DiscoverableLesson[];
  edition?: 'published' | 'reading' | 'unified';
}) {
  const reading = edition === 'reading';
  const unified = edition === 'unified';
  const [access, setAccess] = useState<CurriculumAccess | 'all'>('all');
  const [query, setQuery] = useState('');
  const [moduleId, setModuleId] = useState('');
  const [level, setLevel] = useState('');
  const [visible, setVisible] = useState(12);

  const availableModules = useMemo(() => {
    const modules = new Map<string, string>();
    for (const item of catalog) {
      if (!modules.has(item.moduleId)) {
        modules.set(item.moduleId, item.moduleTitle);
      }
    }
    return [...modules.entries()];
  }, [catalog]);

  const levels = useMemo(
    () => [...new Set(catalog.map((item) => item.level))].sort(),
    [catalog]
  );

  const result = useMemo(
    () =>
      discoverPublishedLessons(
        unified ? filterCurriculumAccess(catalog, access) : catalog,
        {
          query,
          moduleId: moduleId || undefined,
          level: level || undefined,
          limit: visible,
        }
      ),
    [catalog, query, moduleId, level, visible, unified, access]
  );

  const updateQuery = (value: string) => {
    setQuery(value);
    setVisible(12);
  };
  const updateModule = (value: string) => {
    setModuleId(value);
    setVisible(12);
  };
  const updateLevel = (value: string) => {
    setLevel(value);
    setVisible(12);
  };

  return (
    <section
      aria-labelledby="published-lesson-explorer-heading"
      className="mt-5"
    >
      <h2
        id="published-lesson-explorer-heading"
        className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white"
      >
        {unified
          ? 'Find any curriculum topic'
          : reading
            ? 'Find a reading edition'
            : 'Find a published lesson'}
      </h2>
      <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">
        Search by ID, topic, module or description.{' '}
        {unified
          ? 'Find guided lessons and independent-study topics in one place.'
          : reading
            ? 'Reading editions support personal study marks and practical exercises.'
            : 'Only authored, published lessons appear here; browse reading editions separately.'}
      </p>

      {unified && (
        <label
          htmlFor="lesson-explorer-access"
          className="mt-4 flex max-w-xs flex-col gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Learning availability
          <select
            id="lesson-explorer-access"
            value={access}
            onChange={(e) => {
              const value = e.target.value;
              if (
                value === 'all' ||
                value === 'published' ||
                value === 'reading' ||
                value === 'planned'
              ) {
                setAccess(value);
                setVisible(12);
              }
            }}
            className={controlClass + ' w-full'}
          >
            <option value="all">All topics</option>
            <option value="published">Guided lessons</option>
            <option value="reading">Independent study</option>
            {catalog.some((item) => item.access === 'planned') && (
              <option value="planned">Planned</option>
            )}
          </select>
        </label>
      )}

      <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,235px)_minmax(0,165px)]">
        <label htmlFor="lesson-explorer-search" className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          Search lessons
          <span className="relative min-w-0">
            <Search
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent)]"
            />
            <input
              id="lesson-explorer-search"
              type="search"
              maxLength={160}
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              placeholder="e.g. React effects, 10.03.01"
              className={controlClass + ' w-full pl-10'}
            />
          </span>
        </label>

        <label htmlFor="lesson-explorer-module" className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          Module
          <select id="lesson-explorer-module" value={moduleId} onChange={(e) => updateModule(e.target.value)} className={controlClass + ' w-full'}>
            <option value="">
              {unified
                ? 'All modules'
                : reading
                  ? 'All reading modules'
                  : 'All published modules'}
            </option>
            {availableModules.map(([id, name]) => (
              <option key={id} value={id}>
                {id} · {name}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="lesson-explorer-level" className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          Level
          <select id="lesson-explorer-level" value={level} onChange={(e) => updateLevel(e.target.value)} className={controlClass + ' w-full'}>
            <option value="">All levels</option>
            {levels.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-slate-500 dark:text-slate-400"
        >
          {result.total} matching{' '}
          {unified
            ? 'topics'
            : reading
              ? 'reading editions'
              : 'published lessons'}{' '}
          · showing {result.items.length}
        </p>
        {(query || moduleId || level || access !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setModuleId('');
              setLevel('');
              setAccess('all');
              setVisible(12);
            }}
            className="glass-accent-text cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            Clear filters
          </button>
        )}
      </div>

      {result.total === 0 ? (
        <div className="liquid-glass-inset mt-3 rounded-2xl border border-dashed p-5 text-sm text-slate-700 dark:text-slate-300">
          {unified
            ? 'No topics match. Clear a filter or try another search.'
            : reading
              ? 'No reading editions match. Try another topic or clear a filter.'
              : 'Nothing published matches. Try another topic, remove a filter or browse the curriculum below.'}
        </div>
      ) : (
        <ul className="mt-3.5 grid gap-3 sm:grid-cols-2">
          {result.items.map((lesson) => (
            <li key={lesson.id} className="min-w-0">
              <Link
                href={'/learn/' + lesson.id}
                className="liquid-glass-card group flex h-full flex-col rounded-[20px] p-4 hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="glass-accent-text font-mono text-[11px] font-semibold">
                    {lesson.id} · {lesson.level} · ~{lesson.minutes} min
                  </p>
                  {unified && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        lesson.access === 'published'
                          ? 'border-emerald-500/25 bg-emerald-500/[0.11] text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300'
                          : lesson.access === 'reading'
                            ? 'border-indigo-500/25 bg-indigo-500/[0.11] text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-400/[0.12] dark:text-indigo-300'
                            : 'border-slate-900/[0.09] bg-slate-900/[0.05] text-slate-600 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-400'
                      }`}
                    >
                      {lesson.access === 'published'
                        ? 'Guided lesson'
                        : lesson.access === 'reading'
                          ? 'Independent study'
                          : 'Planned · not available'}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 break-words text-sm font-bold text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                  {lesson.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-slate-600 dark:text-slate-400">
                  {lesson.description || lesson.moduleTitle}
                </p>
                <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-3.5 text-xs font-semibold group-hover:underline">
                  {unified
                    ? lesson.access === 'published'
                      ? 'Open lesson'
                      : lesson.access === 'reading'
                        ? 'Start independent study'
                        : 'View topic and references'
                    : reading
                      ? 'Open reading lesson'
                      : 'Open lesson'}{' '}
                  <ArrowRight
                    size={14}
                    aria-hidden="true"
                    className="transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {result.total > result.items.length && (
        <button
          type="button"
          onClick={() => setVisible(n => n + 12)}
          className="liquid-glass-btn-secondary mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full px-5 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          Show more lessons ({result.total - result.items.length} remaining)
        </button>
      )}

      <p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
        {unified
          ? 'Independent study tracks personal learning separately from guided assessment.'
          : reading
            ? 'Reading editions are not included in the published sitemap or progress registry.'
            : 'All published lesson URLs remain included in the sitemap; search filters only change what is displayed here.'}
      </p>
    </section>
  );
}
