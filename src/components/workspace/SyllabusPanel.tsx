'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Search,
  StickyNote,
} from 'lucide-react';
import {
  lessonMap,
  lessons,
  lessonsByModule,
  lessonsByTrack,
  modulesByTrack,
  references,
  summary,
  tracks,
} from '@/lib/academy/curriculum';
import { useAcademy } from '@/lib/academy/store';
import type { CurriculumLesson } from '@/lib/academy/types';
import { useWorkspaceCourse, useWorkspaceLessonNavigation } from './WorkspaceCourseContext';

export function ProgressRing({
  percent,
  size = 30,
  stroke = 3,
  color = 'var(--accent)',
  trackColor = 'rgba(148,163,184,0.22)',
  children,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (clamped / 100) * c }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">{children}</div>
      )}
    </div>
  );
}

export default function SyllabusPanel({
  fullHeight = false,
  onNavigate,
}: {
  fullHeight?: boolean;
  onNavigate?: () => void;
} = {}) {
  const open = useAcademy((s) => s.syllabusOpen);
  const toggle = useAcademy((s) => s.toggleSyllabus);
  const tab = useAcademy((s) => s.sidebarTab);
  const setTab = useAcademy((s) => s.setSidebarTab);
  const query = useAcademy((s) => s.searchQuery);
  const setQuery = useAcademy((s) => s.setSearchQuery);
  const selected = useAcademy((s) => s.selectedLessonId);
  const selectedRef = useAcademy((s) => s.selectedReferenceId);
  const activeView = useAcademy((s) => s.activeView);
  const choose = useWorkspaceLessonNavigation();
  const chooseRef = useAcademy((s) => s.selectReference);
  const progress = useAcademy((s) => s.progress);
  const expandedTrack = useAcademy((s) => s.expandedTrack);
  const setTrack = useAcademy((s) => s.setExpandedTrack);
  const expandedModule = useAcademy((s) => s.expandedModule);
  const setModule = useAcademy((s) => s.setExpandedModule);
  const { access, coverage, completed, ready, studyUnavailable } = useWorkspaceCourse();

  const [filter, setFilter] = useState<'all' | 'published' | 'reading'>('all');
  const [limit, setLimit] = useState(80);
  const q = query.trim().toLowerCase();

  const noteIds = useMemo(
    () => Object.keys(progress.notes).filter((id) => progress.notes[id]?.trim()),
    [progress.notes]
  );

  const matches = useMemo(
    () =>
      lessons.filter(
        (l) =>
          (filter === 'all' || access.get(l.id) === filter) &&
          (!q || `${l.id} ${l.title} ${l.track} ${l.module}`.toLowerCase().includes(q))
      ),
    [access, filter, q]
  );

  const refs = useMemo(
    () =>
      references.filter(
        (r) => !q || `${r.id} ${r.title} ${r.category}`.toLowerCase().includes(q)
      ),
    [q]
  );

  const navigate = (id: string) => {
    choose(id);
    onNavigate?.();
  };

  const setSearch = (value: string) => {
    setQuery(value);
    setLimit(80);
  };

  const pct = coverage.available ? Math.round((100 * coverage.done) / coverage.available) : 0;
  const flat = Boolean(q) || filter !== 'all';
  const label = (id: string) =>
    access.get(id) === 'published'
      ? 'Guided'
      : access.get(id) === 'reading'
        ? 'Reading'
        : 'Planned';

  const lessonRow = (l: CurriculumLesson) => {
    const isSelected = activeView === 'lesson' && selected === l.id;
    const format = access.get(l.id);
    return (
      <button
        key={l.id}
        type="button"
        data-workspace-topic={l.id}
        data-workspace-format={format}
        onClick={() => navigate(l.id)}
        className={`flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
          isSelected
            ? 'border border-[var(--accent-soft-border)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
            : 'border border-transparent text-slate-700 hover:bg-slate-900/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.06]'
        }`}
      >
        {completed.has(l.id) ? (
          <CheckCircle2
            size={13}
            className="shrink-0 text-emerald-500 dark:text-emerald-400"
            aria-label="Studied"
          />
        ) : (
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              format === 'reading'
                ? 'bg-indigo-500 dark:bg-indigo-400'
                : 'bg-[var(--accent)]'
            }`}
            aria-hidden="true"
          />
        )}
        <span className="min-w-0 flex-1 break-words leading-snug">
          {l.id} · {l.title}
        </span>
        <span className="shrink-0 rounded-md bg-slate-900/[0.045] px-1.5 py-0.5 text-[9px] font-semibold text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
          {label(l.id)}
        </span>
      </button>
    );
  };

  return (
    <section
      aria-label="Curriculum and reference navigation"
      className={
        fullHeight
          ? 'flex min-h-0 flex-1 flex-col overflow-hidden'
          : 'shrink-0 border-b border-slate-900/[0.08] dark:border-white/[0.08]'
      }
    >
      <button
        type="button"
        onClick={fullHeight ? undefined : toggle}
        disabled={fullHeight}
        aria-expanded={open || fullHeight}
        className="flex w-full items-center gap-1.5 px-3.5 py-2.5 text-left text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400"
      >
        {open || fullHeight ? (
          <ChevronDown size={13} aria-hidden="true" />
        ) : (
          <ChevronRight size={13} aria-hidden="true" />
        )}
        <span>Curriculum &amp; reference</span>
        <span className="ml-auto text-right font-mono text-[10px] font-semibold normal-case tracking-normal text-slate-500 dark:text-slate-400">
          {summary.tracks} tracks · {coverage.available} topics
        </span>
      </button>

      {(open || fullHeight) && (
        <div
          className={
            fullHeight
              ? 'flex min-h-0 flex-1 flex-col px-3 pb-3'
              : 'flex max-h-[42vh] flex-col px-3 pb-3'
          }
        >
          {/* Whole-Course Progress Glass Widget */}
          <section
            data-workspace-progress
            aria-label="Whole course progress"
            className="liquid-glass-inset mb-2.5 rounded-2xl p-3"
          >
            <div className="flex items-center gap-2.5">
              <ProgressRing percent={pct} size={34} stroke={2.8} color="#10b981">
                <span className="font-mono text-[9px] font-bold tabular-nums text-slate-700 dark:text-slate-200">
                  {pct}%
                </span>
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <p
                  data-workspace-progress-count
                  className="text-xs font-bold tracking-[-0.01em] text-slate-900 dark:text-slate-100"
                >
                  {coverage.done} / {coverage.available} topics studied
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {coverage.available} available · {summary.referenceSubjects} references
                </p>
              </div>
              <button
                type="button"
                disabled={!ready || !coverage.nextId || studyUnavailable}
                onClick={() => {
                  if (coverage.nextId) navigate(coverage.nextId);
                }}
                className="liquid-glass-btn-primary flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-45"
              >
                Continue <ArrowRight size={12} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2.5 space-y-1 border-t border-slate-900/[0.08] pt-2 text-[11px] text-slate-600 dark:border-white/[0.08] dark:text-slate-300">
              <p className="flex justify-between gap-2">
                <span>Guided completion</span>
                <span data-workspace-guided-count className="font-mono font-semibold tabular-nums">
                  {coverage.guidedDone} / {coverage.guided}
                </span>
              </p>
              <p className="flex justify-between gap-2">
                <span>Independent study</span>
                <span data-workspace-reading-count className="font-mono font-semibold tabular-nums">
                  {studyUnavailable
                    ? 'Unavailable'
                    : `${coverage.readingDone} / ${coverage.reading}`}
                </span>
              </p>
              {studyUnavailable && (
                <p role="status" className="text-xs text-amber-700 dark:text-amber-300">
                  Study storage could not be read. Your guided progress is separate.
                </p>
              )}
              <Link
                href="/learn/dashboard"
                className="glass-accent-text inline-block pt-0.5 text-[11px] font-semibold hover:underline"
              >
                View progress &amp; backups
              </Link>
            </div>
          </section>

          {/* Segmented Navigation Tabs */}
          <div className="liquid-glass-inset mb-2 flex items-center gap-0.5 rounded-[14px] p-1">
            {(
              [
                { id: 'curriculum', text: 'Curriculum', icon: FileCode2 },
                { id: 'reference', text: 'References', icon: BookOpen },
                { id: 'notes', text: `Notes (${noteIds.length})`, icon: StickyNote },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setLimit(80);
                  }}
                  aria-pressed={active}
                  className={`flex min-h-7 flex-1 cursor-pointer items-center justify-center gap-1 rounded-[10px] px-1.5 text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-white/95 text-slate-950 shadow-sm dark:bg-white/[0.15] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <item.icon size={12} aria-hidden="true" />
                  <span className="truncate">{item.text}</span>
                </button>
              );
            })}
          </div>

          {/* Search Filter Input */}
          {tab !== 'notes' && (
            <div className="liquid-glass-input mb-2 flex items-center gap-2 rounded-xl px-2.5 py-1.5">
              <Search size={13} aria-hidden="true" className="shrink-0 text-[var(--accent)]" />
              <input
                aria-label="Filter navigation list"
                placeholder={
                  tab === 'reference'
                    ? `Search ${summary.referenceSubjects} references...`
                    : `Search all ${coverage.available} topics...`
                }
                value={query}
                onChange={(e) => setSearch(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          )}

          {/* Lesson Format Filter Chips */}
          {tab === 'curriculum' && (
            <div className="mb-2 flex gap-1.5" aria-label="Lesson format">
              {(
                [
                  { id: 'all', text: `All ${coverage.available}` },
                  { id: 'published', text: `Guided ${coverage.guided}` },
                  { id: 'reading', text: `Reading ${coverage.reading}` },
                ] as const
              ).map((item) => {
                const active = filter === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    aria-pressed={active}
                    onClick={() => {
                      setFilter(item.id);
                      setLimit(80);
                    }}
                    className={`min-h-8 flex-1 cursor-pointer rounded-full px-2 text-[10px] font-semibold transition-all ${
                      active
                        ? 'glass-accent-pill'
                        : 'liquid-glass-pill text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {item.text}
                  </button>
                );
              })}
            </div>
          )}

          {/* Scrollable List */}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            {tab === 'notes' &&
              (noteIds.length ? (
                <div className="space-y-1.5">
                  {noteIds.map((id) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() => navigate(id)}
                      className="liquid-glass-card w-full cursor-pointer rounded-2xl p-2.5 text-left text-xs"
                    >
                      <strong className="block truncate text-slate-900 dark:text-slate-100">
                        {id} · {lessonMap.get(id)?.title ?? 'Lesson note'}
                      </strong>
                      <p className="mt-0.5 truncate text-slate-500 dark:text-slate-400">
                        {progress.notes[id]}
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  Saved lesson notes appear here.
                </p>
              ))}

            {tab === 'reference' && (
              <>
                <p
                  role="status"
                  className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {refs.length} matching references
                </p>
                <div className="space-y-0.5">
                  {refs.slice(0, limit).map((ref) => {
                    const isSelectedRef =
                      activeView === 'reference' && selectedRef === ref.id;
                    return (
                      <button
                        key={ref.id}
                        type="button"
                        onClick={() => {
                          chooseRef(ref.id);
                          onNavigate?.();
                        }}
                        className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                          isSelectedRef
                            ? 'border border-indigo-500/35 bg-indigo-500/[0.12] font-semibold text-indigo-700 dark:border-indigo-400/35 dark:bg-indigo-400/[0.14] dark:text-indigo-200'
                            : 'border border-transparent text-slate-700 hover:bg-slate-900/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="min-w-0 flex-1 break-words">{ref.title}</span>
                        <span className="shrink-0 text-[10px] text-slate-500 dark:text-slate-400">
                          {ref.category}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {refs.length > limit && (
                  <button
                    type="button"
                    onClick={() => setLimit((n) => n + 80)}
                    className="glass-accent-text mt-1 w-full cursor-pointer rounded-xl py-2 text-xs font-semibold hover:bg-[var(--accent-soft)]"
                  >
                    Show more references
                  </button>
                )}
              </>
            )}

            {tab === 'curriculum' && flat && (
              <>
                <p
                  role="status"
                  data-workspace-match-count
                  className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {matches.length} matching topics
                </p>
                <div className="space-y-0.5">{matches.slice(0, limit).map(lessonRow)}</div>
                {matches.length > limit && (
                  <button
                    type="button"
                    onClick={() => setLimit((n) => n + 80)}
                    className="glass-accent-text mt-1 w-full cursor-pointer rounded-xl py-2 text-xs font-semibold hover:bg-[var(--accent-soft)]"
                  >
                    Show more topics
                  </button>
                )}
              </>
            )}

            {tab === 'curriculum' && !flat && (
              <ul className="space-y-1.5">
                {tracks.map((track) => {
                  const trackLessons = lessonsByTrack.get(track.id) ?? [];
                  const mods = modulesByTrack.get(track.id) ?? [];
                  const isOpen = expandedTrack === track.id;
                  const guided = trackLessons.filter(
                    (l) => access.get(l.id) === 'published'
                  ).length;
                  const reading = trackLessons.filter(
                    (l) => access.get(l.id) === 'reading'
                  ).length;

                  return (
                    <li key={track.id}>
                      <button
                        data-workspace-track={track.id}
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setTrack(isOpen ? '' : track.id)}
                        className={`flex w-full cursor-pointer items-center gap-2 rounded-2xl border p-2.5 text-left transition-all ${
                          isOpen
                            ? 'border-[var(--accent-soft-border)] bg-[var(--accent-soft)] shadow-xs'
                            : 'border-transparent hover:border-slate-900/[0.08] hover:bg-slate-900/[0.04] dark:hover:border-white/[0.1] dark:hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="glass-accent-pill shrink-0 px-2 py-0.5 font-mono text-[11px] font-bold">
                          {track.id}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block break-words text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {track.title}
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-slate-400">
                            {mods.length} modules · {trackLessons.length} topics
                          </span>
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
                            guided && reading
                              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                              : guided
                                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                : reading
                                  ? 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300'
                                  : 'bg-slate-500/10 text-slate-500'
                          }`}
                        >
                          {guided && reading
                            ? 'Mixed'
                            : guided
                              ? 'Guided'
                              : reading
                                ? 'Reading'
                                : 'Planned'}
                        </span>
                      </button>

                      {isOpen && (
                        <ul className="my-1.5 ml-3 space-y-1 border-l border-slate-900/[0.1] pl-2 dark:border-white/[0.12]">
                          {mods.map((mod) => {
                            const modOpen = expandedModule === mod.id;
                            return (
                              <li key={mod.id}>
                                <button
                                  type="button"
                                  aria-expanded={modOpen}
                                  onClick={() => setModule(modOpen ? '' : mod.id)}
                                  className="flex w-full cursor-pointer items-center gap-1.5 rounded-xl px-2 py-1.5 text-left text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-900/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                                >
                                  {modOpen ? (
                                    <ChevronDown
                                      size={12}
                                      aria-hidden="true"
                                      className="shrink-0 text-[var(--accent)]"
                                    />
                                  ) : (
                                    <ChevronRight
                                      size={12}
                                      aria-hidden="true"
                                      className="shrink-0 text-slate-400"
                                    />
                                  )}
                                  <span className="min-w-0 flex-1 break-words">
                                    {mod.id} · {mod.title}
                                  </span>
                                  <span className="shrink-0 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                                    {mod.lessonCount}
                                  </span>
                                </button>
                                {modOpen && (
                                  <div className="ml-2 mt-0.5 space-y-0.5 border-l border-slate-900/[0.08] pl-1.5 dark:border-white/[0.1]">
                                    {(lessonsByModule.get(mod.id) ?? []).map(lessonRow)}
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
