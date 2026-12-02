'use client';

import { useState } from 'react';
import { useStore } from 'zustand';
import { Code2, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { GlassBadge } from '@/components/ui/GlassPrimitives';
import { createAcademyFilterStore, selectVisible, type CatalogItem } from '@/lib/academy/zustand-filters';

type DisplayItem = CatalogItem & { description: string };
const examples: readonly DisplayItem[] = [
  { id: 'react', label: 'React Fundamentals', type: 'course', description: 'Props, state and component mental models' },
  { id: 'next', label: 'Next.js App Router', type: 'course', description: 'Server and Client Component boundaries' },
  { id: 'zod', label: 'Zod 4 Validation', type: 'course', description: 'Safe parsing, strict objects and typed output' },
  { id: 'ref-css', label: 'CSS var() Reference', type: 'reference', description: 'Runtime design tokens and cascade values' },
  { id: 'ref-zod', label: 'Zod safeParse Reference', type: 'reference', description: 'Structured runtime validation errors' },
  { id: 'ref-react', label: 'React useState Reference', type: 'reference', description: 'React state updates and batching' },
];

export function StateBoundariesLab() {
  // Every mounted example gets its own vanilla Zustand store; no server request shares user state.
  const [store] = useState(createAcademyFilterStore);
  const query = useStore(store,state=>state.query);
  const kind = useStore(store, (state) => state.kind);
  const density = useStore(store, (state) => state.density);
  const setQuery = useStore(store, (state) => state.setQuery);
  const setKind = useStore(store, (state) => state.setKind);
  const setDensity = useStore(store, (state) => state.setDensity);
  const reset = useStore(store, (state) => state.reset);
  const [showSource, setShowSource] = useState(false);

  const visible = selectVisible(examples, { query, kind });
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  if (kind !== 'all') params.set('kind', kind);
  const shareableModel = params.toString() ? '?' + params.toString() : '(no filters)';

  const choiceBase = 'inline-flex min-h-10 items-center justify-center rounded-full px-4 py-1.5 text-sm font-semibold transition-all';
  const activeChoice = ' liquid-glass-btn-primary';
  const idleChoice = ' liquid-glass-btn-secondary';

  return (
    <div className="space-y-6" data-state-lab="zustand">
      {/* Frosted Glass Filter Deck */}
      <section aria-label="Catalogue filter controls" className="liquid-glass-elevated space-y-5 rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <GlassBadge tone="accent" dot>
            <SlidersHorizontal aria-hidden="true" size={11} />
            Zustand 5 vanilla store
          </GlassBadge>
          <button
            type="button"
            onClick={reset}
            className="liquid-glass-pill inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1 text-xs font-semibold glass-accent-text hover:underline"
          >
            <RotateCcw aria-hidden="true" size={12} />
            Reset filters
          </button>
        </div>

        <div className="min-w-0">
          <label htmlFor="zustand-search" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
            Search catalogue
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="zustand-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try React, Zod, or CSS"
              autoComplete="off"
              className="liquid-glass-input min-h-11 w-full min-w-0 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
              Resource type
            </legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'course', label: 'Courses' },
                  { id: 'reference', label: 'References' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={kind === option.id}
                  onClick={() => setKind(option.id)}
                  className={choiceBase + (kind === option.id ? activeChoice : idleChoice)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
              Card density
            </legend>
            <div className="flex flex-wrap gap-2">
              {(['comfortable', 'compact'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={density === value}
                  onClick={() => setDensity(value)}
                  className={choiceBase + (density === value ? activeChoice : idleChoice)}
                >
                  {value === 'comfortable' ? 'Comfortable' : 'Compact'}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </section>

      {/* Live Output & State Ownership */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section aria-labelledby="zustand-results-heading" className="liquid-glass-card min-w-0 rounded-[26px] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="zustand-results-heading" className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
              Visible resources
            </h2>
            <p role="status" aria-live="polite" className="liquid-glass-pill px-3 py-1 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
              {visible.length} of {examples.length} resources shown
            </p>
          </div>

          {visible.length ? (
            <ul className={'mt-4 grid gap-3 ' + (density === 'compact' ? '' : 'sm:grid-cols-2')}>
              {visible.map((item) => (
                <li
                  key={item.id}
                  className={'liquid-glass-inset min-w-0 rounded-2xl transition-all ' + (density === 'compact' ? 'p-3.5' : 'p-4')}
                >
                  <GlassBadge tone={item.type === 'course' ? 'accent' : 'emerald'}>
                    {item.type}
                  </GlassBadge>
                  <h3 className={'font-bold text-slate-950 dark:text-white ' + (density === 'compact' ? 'mt-2 text-sm' : 'mt-2.5 text-base')}>
                    {item.label}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="liquid-glass-inset mt-4 rounded-2xl p-6 text-center text-sm text-slate-600 dark:text-slate-300">
              No matching resources. Change your query or reset the filters.
            </p>
          )}
        </section>

        <div className="min-w-0 space-y-5">
          <section aria-labelledby="zustand-state-heading" className="liquid-glass-card min-w-0 rounded-[26px] p-5 sm:p-6">
            <h2 id="zustand-state-heading" className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
              State ownership
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              The Zustand store contains the search text, resource type and card density—never a second copy of the catalogue.
            </p>
            <pre className="liquid-glass-code mt-4 max-w-full overflow-x-auto rounded-2xl p-4 font-mono text-xs leading-6">
              <code>{JSON.stringify({ query, kind, density }, null, 2)}</code>
            </pre>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
              URL representation (illustrative only)
            </p>
            <code className="liquid-glass-inset mt-2 block break-all rounded-xl px-3 py-2.5 font-mono text-xs text-slate-800 dark:text-slate-200">
              {shareableModel}
            </code>
            <p className="mt-2.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
              This preview does not change browser history. A production page should treat URL filters as shareable state and separately authorize server data.
            </p>
          </section>

          <section className="liquid-glass-card min-w-0 rounded-[26px] p-5 sm:p-6" aria-labelledby="zustand-source-heading">
            <h2 id="zustand-source-heading" className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
              Inspect the store
            </h2>
            <button
              type="button"
              onClick={() => setShowSource((v) => !v)}
              aria-expanded={showSource}
              aria-controls="zustand-source"
              className="liquid-glass-btn-secondary mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold"
            >
              <Code2 aria-hidden="true" size={14} />
              {showSource ? 'Hide code' : 'Show store code'}
            </button>
            {showSource && (
              <pre id="zustand-source" className="liquid-glass-code mt-4 max-w-full overflow-x-auto rounded-2xl p-4 font-mono text-xs leading-6">
                <code>{`const [store] = useState(createAcademyFilterStore);
const query = useStore(store, state => state.query);
const kind = useStore(store, state => state.kind);
const setQuery = useStore(store, state => state.setQuery);
const visible = selectVisible(catalogue, { query, kind });`}</code>
              </pre>
            )}
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Actual Zustand 5 APIs are used. The app never sends the filter values to a backend or persists them to storage in this exercise.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
