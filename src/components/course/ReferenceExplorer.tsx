'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { RotateCcw, Search } from 'lucide-react';
import { GlassBadge } from '@/components/ui/GlassPrimitives';
import { selectReferences } from '@/lib/academy/reference-search.mjs';
import type { ReferenceSubject } from '@/lib/academy/types';

type SearchableReference = ReferenceSubject & { summary?: string; version?: string; heading?: string };

type Visibility = 'all' | 'authored' | 'indexed';

const optionClass = 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100';

export function ReferenceExplorer({
  entries,
  categories,
  authoredIds,
  initialCategory = 'all',
}: {
  entries: SearchableReference[];
  categories: string[];
  authoredIds: string[];
  initialCategory?: string;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [visibility, setVisibility] = useState<Visibility>('all');
  const hasIndexedOnly = entries.some((entry) => !authoredIds.includes(entry.id));
  const [limit, setLimit] = useState(36);
  const authoredSet = useMemo(() => new Set(authoredIds), [authoredIds]);

  const results = useMemo(
    () => selectReferences(entries, authoredIds, { query, category, visibility }),
    [entries, authoredIds, query, category, visibility],
  );

  const visible = results.slice(0, limit);
  function reset() {
    setQuery('');
    setCategory('all');
    setVisibility('all');
    setLimit(36);
  }

  return (
    <section aria-label="Browse technical references">
      {/* Frosted Glass Filter Surface */}
      <div className="liquid-glass-card mt-6 grid min-w-0 gap-4 rounded-[24px] p-4 sm:grid-cols-2 sm:p-5">
        <div className="min-w-0 sm:col-span-2">
          <label htmlFor="reference-search" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Find a reference
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="reference-search"
              type="search"
              autoComplete="off"
              placeholder="Search a hook, function, property or topic"
              maxLength={160}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setLimit(36);
              }}
              className="liquid-glass-input min-h-11 min-w-0 w-full rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="min-w-0">
          <label htmlFor="reference-category" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Category
          </label>
          <select
            id="reference-category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setLimit(36);
            }}
            className="liquid-glass-input min-h-11 w-full min-w-0 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            <option className={optionClass} value="all">All categories</option>
            {categories.map((item) => (
              <option className={optionClass} key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label htmlFor="reference-status" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Reference status
          </label>
          <select
            id="reference-status"
            value={visibility}
            onChange={(event) => {
              setVisibility(event.target.value as Visibility);
              setLimit(36);
            }}
            className="liquid-glass-input min-h-11 w-full min-w-0 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            <option className={optionClass} value="all">All entries</option>
            <option className={optionClass} value="authored">Authored drafts only</option>
            {hasIndexedOnly && (
              <option className={optionClass} value="indexed">Indexed only</option>
            )}
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="references-results" className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            Results
          </h2>
          <p role="status" aria-live="polite" className="text-sm font-medium tabular-nums text-slate-600 dark:text-slate-300">
            {results.length} matching {results.length === 1 ? 'entry' : 'entries'} · {visible.length} shown
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="liquid-glass-pill inline-flex min-h-10 items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold glass-accent-text hover:underline"
        >
          <RotateCcw aria-hidden="true" size={13} />
          Reset filters
        </button>
      </div>

      {/* Results Grid */}
      {results.length === 0 ? (
        <div role="status" className="liquid-glass-card mt-4 rounded-[22px] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
          No matching references. Try another term or reset the filters.
        </div>
      ) : (
        <ul aria-labelledby="references-results" className="mt-4 grid gap-3.5 sm:grid-cols-2">
          {visible.map((item) => {
            const hasDraft = authoredSet.has(item.id);
            return (
              <li key={item.id} className="min-w-0">
                <Link
                  href={`/reference/${item.id}`}
                  className="liquid-glass-card group flex h-full min-w-0 flex-col gap-2.5 rounded-[22px] p-4 sm:p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="glass-accent-pill px-2.5 py-0.5 text-[11px] font-semibold">
                      {item.category}{item.version ? ' · ' + item.version : ''}
                    </span>
                    <GlassBadge tone={hasDraft ? 'emerald' : 'neutral'} dot={hasDraft}>
                      {hasDraft ? 'Authored draft' : 'Index only'}
                    </GlassBadge>
                  </div>
                  <span className="min-w-0 break-words text-base font-bold tracking-[-0.01em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                    {item.title}
                  </span>
                  {item.summary && (
                    <span className="line-clamp-2 break-words text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {item.summary}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {results.length > visible.length && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setLimit((current) => current + 36)}
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Show more references
          </button>
        </div>
      )}
    </section>
  );
}
