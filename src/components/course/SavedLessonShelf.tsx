'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookmarkCheck,
  NotebookPen,
  Search,
} from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import {
  findSavedLessons,
  type DiscoverableLesson,
  type SavedLessonKind,
} from '@/lib/academy/lesson-discovery';

const controlClass =
  'liquid-glass-input min-h-11 rounded-xl px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-slate-100 [&>option]:bg-white dark:[&>option]:bg-slate-900';

export function SavedLessonShelf({
  catalog,
}: {
  catalog: readonly DiscoverableLesson[];
}) {
  const progress = useAcademy((s) => s.progress);
  const hydrated = useAcademy((s) => s.hydrated);
  const storageError = useAcademy((s) => s.storageError);
  const toggleBookmark = useAcademy((s) => s.toggleBookmark);
  const [filter, setFilter] = useState<SavedLessonKind>('all');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(8);

  const entries = useMemo(
    () => findSavedLessons(catalog, progress, query, filter),
    [catalog, progress, query, filter]
  );

  return (
    <section
      id="saved-lessons"
      aria-labelledby="saved-lessons-heading"
      className="scroll-mt-24 pt-2"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="saved-lessons-heading"
            className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white"
          >
            Your saved lessons and notes
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Return to bookmarked lessons and notes without finding them again in
            the course catalog. This list is private to this browser.
          </p>
        </div>
        <span className="liquid-glass-pill px-3 py-1 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
          {entries.length} matches
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(175px,220px)]">
        <label
          htmlFor="saved-search"
          className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Search saved work
          <span className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--accent)]"
            />
            <input
              type="search"
              id="saved-search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(8);
              }}
              placeholder="Topic, module, or lesson ID"
              className={controlClass + ' w-full pl-10'}
            />
          </span>
        </label>

        <label
          htmlFor="saved-kind"
          className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Show
          <select
            id="saved-kind"
            value={filter}
            className={controlClass}
            onChange={(e) => {
              setFilter(e.target.value as SavedLessonKind);
              setVisible(8);
            }}
          >
            <option value="all">All saved work</option>
            <option value="bookmarked">Bookmarked lessons</option>
            <option value="notes">Lessons with notes</option>
          </select>
        </label>
      </div>

      {!hydrated ? (
        <p role="status" className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Loading saved lessons on this device…
        </p>
      ) : entries.length === 0 ? (
        <div className="liquid-glass-card mt-4 rounded-[14px] border-dashed p-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {query || filter !== 'all'
            ? 'No saved lessons match these filters. Adjust the search or show all saved work.'
            : 'Nothing saved yet. Open any published lesson and select Save lesson, or write a private study note to see it here.'}
          <Link
            href="/learn"
            className="glass-accent-text mt-3 inline-flex items-center gap-1 font-semibold hover:underline"
          >
            Explore published lessons <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <>
          <ol className="mt-4 grid gap-3.5 md:grid-cols-2">
            {entries.slice(0, visible).map((entry) => (
              <li
                key={entry.id}
                className="liquid-glass-card flex flex-col rounded-[14px] p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="glass-accent-text font-mono text-[11px] font-semibold">
                    {entry.id} · {entry.moduleTitle}
                  </p>
                  {entry.completed && (
                    <span className="shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/[0.11] px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300">
                      Self-assessed complete
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-950 dark:text-white">
                  {entry.title}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {entry.bookmarked && (
                    <span className="liquid-glass-pill inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200">
                      <BookmarkCheck
                        size={13}
                        aria-hidden="true"
                        className="text-[var(--accent)]"
                      />{' '}
                      Bookmarked
                    </span>
                  )}
                  {entry.hasNote && (
                    <span className="liquid-glass-pill inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200">
                      <NotebookPen
                        size={13}
                        aria-hidden="true"
                        className="text-emerald-600 dark:text-emerald-400"
                      />{' '}
                      Has note
                    </span>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Link
                    href={'/learn/' + entry.id + '#lesson-tools'}
                    className="glass-accent-text inline-flex items-center gap-1 text-sm font-semibold hover:underline"
                  >
                    Open lesson <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  {entry.bookmarked && (
                    <button
                      type="button"
                      disabled={!hydrated}
                      onClick={() => toggleBookmark(entry.id)}
                      className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold text-slate-600 underline-offset-2 transition-colors hover:bg-slate-900/[0.05] hover:underline focus-visible:outline-2 focus-visible:outline-[var(--accent)] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                    >
                      Remove bookmark
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {entries.length > visible && (
            <button
              type="button"
              onClick={() => setVisible((n) => n + 8)}
              className="liquid-glass-btn-secondary mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full px-5 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              Show more saved lessons ({entries.length - visible} remaining)
            </button>
          )}
        </>
      )}

      {storageError && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/[0.1] px-3.5 py-2.5 text-sm font-medium text-rose-700 dark:text-rose-300"
        >
          Browser storage could not save your latest change. It may be lost
          after this session.
        </p>
      )}
    </section>
  );
}
