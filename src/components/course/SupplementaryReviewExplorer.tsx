'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw, Search } from 'lucide-react';
import { GlassBadge } from '@/components/ui/GlassPrimitives';

type Entry = { id: string; title: string; scope: string; environment: string };
const pageSize = 24;
const phase = (id: string) => (Number(id.slice(0, 2)) <= 18 ? 'P5' : Number(id.slice(0, 2)) <= 23 ? 'P6' : 'P7');
const control =
  'liquid-glass-input mt-1.5 block min-h-11 w-full min-w-0 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500';
const optionClass = 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100';

export function SupplementaryReviewExplorer({ entries }: { entries: readonly Entry[] }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('all');
  const [environment, setEnvironment] = useState('all');
  const [track, setTrack] = useState('all');
  const [visible, setVisible] = useState(pageSize);

  const tracks = [...new Set(entries.map((row) => row.id.slice(0, 2)))].sort();
  const filtered = entries.filter(
    (row) =>
      (selected === 'all' || phase(row.id) === selected) &&
      (environment === 'all' || row.environment === environment) &&
      (track === 'all' || row.id.startsWith(track + '.')) &&
      (row.id + ' ' + row.title + ' ' + row.scope).toLowerCase().includes(query.trim().toLowerCase())
  );
  const dirty = query !== '' || selected !== 'all' || environment !== 'all' || track !== 'all';

  return (
    <section aria-label="Supplementary exercise catalog" className="mt-7 min-w-0 space-y-5">
      {/* Frosted Glass Filter Bar */}
      <div className="liquid-glass-card grid min-w-0 gap-3.5 rounded-[24px] p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4">
        <label className="min-w-0 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
          Search exercises
          <span className="relative block">
            <Search
              aria-hidden="true"
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              maxLength={160}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(pageSize);
              }}
              className={control + ' pl-9 font-normal normal-case tracking-normal'}
              placeholder="Topic ID or skill"
            />
          </span>
        </label>

        <label className="min-w-0 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
          Environment
          <select
            value={environment}
            onChange={(e) => {
              setEnvironment(e.target.value);
              setVisible(pageSize);
            }}
            className={control + ' font-normal normal-case tracking-normal'}
          >
            <option className={optionClass} value="all">All environments</option>
            <option className={optionClass} value="local-node">Local Node.js</option>
            <option className={optionClass} value="isolated-hosted">Isolated hosted</option>
          </select>
        </label>

        <label className="min-w-0 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
          Phase
          <select
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              setTrack('all');
              setVisible(pageSize);
            }}
            className={control + ' font-normal normal-case tracking-normal'}
          >
            <option className={optionClass} value="all">All phases</option>
            <option className={optionClass} value="P5">P5 · Application services</option>
            <option className={optionClass} value="P6">P6 · Operations and architecture</option>
            <option className={optionClass} value="P7">P7 · Platforms and capstones</option>
          </select>
        </label>

        <label className="min-w-0 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
          Track
          <select
            value={track}
            onChange={(e) => {
              setTrack(e.target.value);
              setVisible(pageSize);
            }}
            className={control + ' font-normal normal-case tracking-normal'}
          >
            <option className={optionClass} value="all">All tracks</option>
            {tracks
              .filter((id) => selected === 'all' || phase(id) === selected)
              .map((id) => (
                <option className={optionClass} key={id} value={id}>
                  Track {id}
                </option>
              ))}
          </select>
        </label>
      </div>

      {/* Results Status & Clear */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p role="status" className="text-sm font-medium tabular-nums text-slate-600 dark:text-slate-300">
          {filtered.length} of {entries.length} exercises · showing {Math.min(visible, filtered.length)}
        </p>
        {dirty && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelected('all');
              setEnvironment('all');
              setTrack('all');
              setVisible(pageSize);
            }}
            className="liquid-glass-pill inline-flex min-h-10 items-center gap-1.5 px-3.5 py-1.5 text-sm font-semibold glass-accent-text hover:underline"
          >
            <RotateCcw aria-hidden="true" size={13} />
            Clear exercise filters
          </button>
        )}
      </div>

      {/* Exercise Cards */}
      <ul className="grid gap-3.5 md:grid-cols-2">
        {filtered.slice(0, visible).map((row) => {
          const isLocal = row.environment === 'local-node';
          return (
            <li
              key={row.id}
              data-exercise-card={row.id}
              className="liquid-glass-card flex min-w-0 flex-col rounded-[22px] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="liquid-glass-pill px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {row.id} · {phase(row.id)}
                </span>
                <GlassBadge tone={isLocal ? 'emerald' : 'amber'} dot>
                  {isLocal ? 'Local Node' : 'Isolated Hosted'}
                </GlassBadge>
              </div>

              <h2 className="mt-3 break-words text-base font-bold tracking-[-0.01em] text-slate-950 dark:text-white">
                <Link
                  href={'/learn/' + row.id + '#supplementary-practice'}
                  className="transition-colors hover:text-[var(--accent)] hover:underline underline-offset-2"
                >
                  {row.title}
                </Link>
              </h2>

              <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {isLocal ? 'Local Node exercise' : 'Optional isolated hosted exercise'}
              </p>

              <div className="mt-4 flex items-center justify-between gap-2">
                <Link
                  href={'/learn/' + row.id + '#supplementary-practice'}
                  className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold glass-accent-text"
                >
                  Open exercise <span className="sr-only">{row.id}</span>
                  <ArrowRight aria-hidden="true" size={14} />
                </Link>
              </div>

              <details className="liquid-glass-inset mt-3.5 rounded-2xl px-3.5 py-2.5 text-xs leading-6 text-slate-600 dark:text-slate-300">
                <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
                  Reference scope and limitations
                </summary>
                <p className="mt-1.5 break-words">{row.scope}</p>
              </details>
            </li>
          );
        })}
      </ul>

      {filtered.length === 0 && (
        <div className="liquid-glass-card rounded-[22px] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
          No matching exercises. Change the search or filters.
        </div>
      )}

      {visible < filtered.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisible((n) => n + pageSize)}
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Show more exercises
          </button>
        </div>
      )}
    </section>
  );
}
