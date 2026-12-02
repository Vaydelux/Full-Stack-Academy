'use client';

import { useSyncExternalStore, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookCheck,
  CheckCircle2,
  Download,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  STUDY_KEY,
  parseStudy,
  changeStudy,
  studySummary,
  exportStudyBackup,
  mergeStudyBackup,
} from '../../../scripts/independent-study.mjs';

const event = 'academy-independent-study-changed';
const unavailable = '!unavailable';
const read = () => {
  try {
    return window.localStorage.getItem(STUDY_KEY) ?? '';
  } catch {
    return unavailable;
  }
};
const server = () => null;

function subscribe(callback: () => void) {
  const sync = (e: StorageEvent) => {
    if (e.key === STUDY_KEY || e.key === null) callback();
  };
  window.addEventListener('storage', sync);
  window.addEventListener(event, callback);
  return () => {
    window.removeEventListener('storage', sync);
    window.removeEventListener(event, callback);
  };
}

export function useStudy() {
  const raw = useSyncExternalStore(subscribe, read, server);
  return { ready: raw !== null, ids: raw === null ? [] : parseStudy(raw) };
}

export function ReadingStudyProgress({ lessonId }: { lessonId: string }) {
  const { ready, ids } = useStudy();
  const [message, setMessage] = useState('');
  const done = ids?.includes(lessonId) ?? false;

  function toggle() {
    try {
      const next = changeStudy(read(), lessonId, !done);
      if (next === null) throw Error('invalid study data');
      window.localStorage.setItem(STUDY_KEY, next);
      window.dispatchEvent(new Event(event));
      setMessage(done ? 'Study mark removed.' : 'Study mark saved on this device.');
    } catch {
      setMessage('Could not save study progress. Existing data was not changed.');
    }
  }

  return (
    <section
      id="study-progress"
      data-study-topic={lessonId}
      aria-label="Independent study progress"
      className={`liquid-glass-card mt-7 scroll-mt-32 rounded-[24px] p-5 sm:p-6 ${
        done
          ? 'border-emerald-500/40 bg-emerald-500/[0.07] dark:border-emerald-400/35 dark:bg-emerald-400/[0.08]'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
            done
              ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
              : 'glass-accent-pill'
          }`}
        >
          {done ? <CheckCircle2 size={12} aria-hidden="true" /> : <BookCheck size={12} aria-hidden="true" />}
          {done ? 'Studied' : 'Personal Study Tracker'}
        </span>
      </div>

      <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-100">
        Your study progress
      </h2>
      <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
        Read the lesson, try the exercise and compare your answer. Mark it studied when you are ready. This is personal study tracking, not a verified lab pass or course credit.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-pressed={done}
          disabled={!ready || ids === null}
          onClick={toggle}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-50 ${
            done ? 'liquid-glass-btn-secondary' : 'liquid-glass-btn-primary'
          }`}
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          {done ? 'Studied — undo' : 'Mark as studied'}
        </button>

        <Link
          href="/learn/dashboard#independent-study"
          className="text-sm font-semibold glass-accent-text underline underline-offset-2 hover:opacity-80"
        >
          View study progress
        </Link>
      </div>

      <p role="status" className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-300">
        {ready && ids === null
          ? 'Browser storage is unavailable or contains invalid study data.'
          : message}
      </p>
    </section>
  );
}

export type StudyTopic = { id: string; title: string; moduleId: string };

export function ReadingStudyOverview({ catalog }: { catalog: readonly StudyTopic[] }) {
  const { ready, ids } = useStudy();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'remaining' | 'studied'>('remaining');
  const [limit, setLimit] = useState(12);
  const [backupMessage, setBackupMessage] = useState('');
  const selected = new Set(ids ?? []);
  const summary = studySummary(catalog, ids);
  const shown = catalog.filter(
    (x) =>
      (filter === 'all' || (filter === 'studied') === selected.has(x.id)) &&
      (!query.trim() ||
        (x.id + ' ' + x.title + ' ' + x.moduleId)
          .toLowerCase()
          .includes(query.trim().toLowerCase()))
  );

  function downloadStudy() {
    try {
      const data = exportStudyBackup(read(), catalog);
      if (data === null) throw Error('unavailable');
      const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'academy-independent-study.json';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setBackupMessage('Study backup prepared.');
    } catch {
      setBackupMessage('Could not export study marks.');
    }
  }

  async function restoreStudy(file: File) {
    try {
      if (file.size > 30000) throw Error('too large');
      const backup = await file.text();
      const next = mergeStudyBackup(read(), backup, catalog);
      if (next === null) throw Error('invalid backup');
      window.localStorage.setItem(STUDY_KEY, next);
      window.dispatchEvent(new Event(event));
      setBackupMessage('Study marks imported. Existing marks were preserved.');
    } catch {
      setBackupMessage('Could not import this study backup. Existing marks were not changed.');
    }
  }

  return (
    <section
      id="independent-study"
      aria-labelledby="independent-study-title"
      className="liquid-glass-card my-8 scroll-mt-24 rounded-[26px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
          <Sparkles size={12} aria-hidden="true" />
          Reading Edition Tracker
        </span>
      </div>

      <h2
        id="independent-study-title"
        className="mt-3 text-xl font-extrabold tracking-tight text-slate-950 dark:text-white"
      >
        Independent study
      </h2>
      <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
        Track the remaining authored course topics on this device, separately from published lesson completion. Study marks are not grades. Back them up separately from guided progress and notes.
      </p>

      {!ready ? (
        <p role="status" className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          Loading study progress…
        </p>
      ) : ids === null ? (
        <p role="status" className="mt-3 text-sm text-rose-700 dark:text-rose-300">
          Study storage is unavailable or invalid.
        </p>
      ) : (
        <>
          <p
            role="status"
            data-study-count
            className="mt-4 text-sm font-bold text-slate-900 dark:text-slate-100"
          >
            {summary.studied} of {summary.total} topics studied
          </p>

          <progress
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full accent-[var(--accent)]"
            aria-label="Independent study completion"
            max={Math.max(1, summary.total)}
            value={summary.studied}
          />

          <details className="liquid-glass-inset mt-4 rounded-[20px] p-4">
            <summary className="cursor-pointer text-sm font-bold text-slate-900 dark:text-slate-100">
              Back up independent study
            </summary>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Export a JSON file or import one to add study marks without removing existing marks. This does not change guided lesson progress.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={downloadStudy}
                className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold"
              >
                <Download size={15} aria-hidden="true" />
                Export study backup
              </button>
              <label className="block min-w-0 text-sm font-semibold text-slate-800 dark:text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <Upload size={14} aria-hidden="true" />
                  Import study backup
                </span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    e.currentTarget.value = '';
                    if (file) void restoreStudy(file);
                  }}
                  className="mt-1.5 block max-w-full text-xs text-slate-600 dark:text-slate-300"
                />
              </label>
            </div>
            <p role="status" className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              {backupMessage}
            </p>
          </details>

          {summary.next && (
            <Link
              href={'/learn/' + summary.next.id}
              className="liquid-glass-btn-primary mt-4 inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
            >
              <span>Continue: {summary.next.title}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <Search size={13} aria-hidden="true" />
                Search study topics
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(12);
                }}
                placeholder="Filter by ID or title..."
                className="liquid-glass-input mt-1.5 block min-h-11 w-full rounded-2xl px-3.5 text-sm"
              />
            </label>

            <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Study status
              <select
                value={filter}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === 'all' || v === 'remaining' || v === 'studied') {
                    setFilter(v);
                    setLimit(12);
                  }
                }}
                className="liquid-glass-input mt-1.5 block min-h-11 w-full rounded-2xl bg-white/80 px-3.5 text-sm dark:bg-slate-900/90"
              >
                <option value="remaining">Not yet studied</option>
                <option value="studied">Studied</option>
                <option value="all">All reading topics</option>
              </select>
            </label>
          </div>

          <p role="status" className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            {shown.length} matching topics · showing {Math.min(shown.length, limit)}
          </p>

          {(query || filter !== 'remaining') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('remaining');
                setLimit(12);
              }}
              className="mt-2 min-h-11 text-sm font-semibold glass-accent-text underline underline-offset-2"
            >
              Reset study filters
            </button>
          )}

          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {shown.slice(0, limit).map((x) => {
              const isStudied = selected.has(x.id);
              return (
                <li key={x.id}>
                  <Link
                    href={'/learn/' + x.id}
                    className={`block min-h-11 rounded-2xl border p-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                      isStudied
                        ? 'border-emerald-500/35 bg-emerald-500/[0.08] text-slate-900 dark:border-emerald-400/30 dark:text-slate-100'
                        : 'border-slate-900/[0.09] bg-white/55 text-slate-900 hover:border-[var(--accent-soft-border)] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-100'
                    }`}
                  >
                    <span className="block font-mono text-xs text-slate-600 dark:text-slate-400">
                      {x.id} · {isStudied ? 'Studied' : 'To study'}
                    </span>
                    <span className="mt-0.5 block">{x.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {shown.length === 0 && (
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              No topics match these filters.
            </p>
          )}

          {shown.length > limit && (
            <button
              type="button"
              onClick={() => setLimit((n) => n + 12)}
              className="liquid-glass-btn-secondary mt-4 inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold"
            >
              Show more topics
            </button>
          )}
        </>
      )}
    </section>
  );
}
