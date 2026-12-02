'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronDown, Code2, Expand, Minimize2, Search } from 'lucide-react';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import { useStudy } from './ReadingStudyProgress';
import {
  GlassBadge,
  GlassPill,
  GlassProgressRing,
} from '@/components/ui/GlassPrimitives';

export interface CurriculumBentoStage {
  id: string;
  index: number;
  name: string;
  subjects: string;
  trackCount: number;
  topicCount: number;
  content: ReactNode;
}

const STAGE_BADGE_TONES = [
  'bg-sky-500/15 text-sky-700 border-sky-500/25 dark:bg-sky-400/15 dark:text-sky-300 dark:border-sky-400/25',
  'bg-indigo-500/15 text-indigo-700 border-indigo-500/25 dark:bg-indigo-400/15 dark:text-indigo-300 dark:border-indigo-400/25',
  'bg-violet-500/15 text-violet-700 border-violet-500/25 dark:bg-violet-400/15 dark:text-violet-300 dark:border-violet-400/25',
  'bg-teal-500/15 text-teal-700 border-teal-500/25 dark:bg-teal-400/15 dark:text-teal-300 dark:border-teal-400/25',
  'bg-emerald-500/15 text-emerald-700 border-emerald-500/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/25',
  'bg-rose-500/15 text-rose-700 border-rose-500/25 dark:bg-rose-400/15 dark:text-rose-300 dark:border-rose-400/25',
  'bg-amber-500/15 text-amber-800 border-amber-500/25 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/25',
  'bg-blue-500/15 text-blue-700 border-blue-500/25 dark:bg-blue-400/15 dark:text-blue-300 dark:border-blue-400/25',
] as const;

export function LearnHeroActions() {
  const setSpotlightOpen = useAcademyUI((s) => s.setSpotlightOpen);

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <Link
        href="/workspace"
        className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <Code2 aria-hidden="true" className="h-4 w-4" />
        Launch Workspace
      </Link>
      <button
        type="button"
        onClick={() => setSpotlightOpen(true)}
        className="liquid-glass-btn-secondary inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <Search aria-hidden="true" className="h-4 w-4 text-[var(--accent)]" />
        Spotlight
        <kbd className="rounded-md border border-slate-900/12 bg-slate-900/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-slate-600 dark:border-white/15 dark:bg-white/[0.09] dark:text-slate-300">
          ⌘K
        </kbd>
      </button>
    </div>
  );
}

export function TrackProgressRingBadge({
  guidedIds,
  readingIds,
}: {
  guidedIds: readonly string[];
  readingIds: readonly string[];
}) {
  const complete = useAcademy((s) => s.progress.complete);
  const hydrated = useAcademy((s) => s.hydrated);
  const storageError = useAcademy((s) => s.storageError);
  const { ready, ids } = useStudy();

  const total = guidedIds.length + readingIds.length;
  const valid = hydrated && ready && ids !== null && !storageError;

  let done = 0;
  if (valid && total > 0) {
    const studiedSet = new Set(ids);
    for (const id of guidedIds) {
      if (complete[id] === true) done++;
    }
    for (const id of readingIds) {
      if (studiedSet.has(id)) done++;
    }
  }

  const pct = total > 0 ? Math.round((done * 100) / total) : 0;

  return (
    <div className="flex shrink-0 items-center gap-2">
      <GlassProgressRing
        percent={valid ? pct : 0}
        size={38}
        stroke={3.2}
        color={pct === 100 && valid ? '#10b981' : 'var(--accent)'}
      >
        <span className="font-mono text-[10px] font-bold tabular-nums text-slate-700 dark:text-slate-200">
          {valid ? `${pct}%` : '—'}
        </span>
      </GlassProgressRing>
    </div>
  );
}

export function CurriculumBento({
  stages,
}: {
  stages: readonly CurriculumBentoStage[];
}) {
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [openStages, setOpenStages] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    stages.forEach((stage, idx) => {
      if (idx === 0) initial[stage.id] = true;
    });
    return initial;
  });

  const allExpanded =
    stages.length > 0 && stages.every((stage) => Boolean(openStages[stage.id]));

  function toggleStage(stageId: string) {
    setOpenStages((prev) => ({
      ...prev,
      [stageId]: !prev[stageId],
    }));
  }

  function handleSelectFilter(stageId: string) {
    setSelectedStage(stageId);
    if (stageId === 'all') {
      return;
    }
    setOpenStages((prev) => ({
      ...prev,
      [stageId]: true,
    }));
  }

  function handleToggleExpandAll() {
    if (allExpanded) {
      const focusedId = selectedStage !== 'all' ? selectedStage : stages[0]?.id;
      setOpenStages(focusedId ? { [focusedId]: true } : {});
    } else {
      const next: Record<string, boolean> = {};
      for (const stage of stages) next[stage.id] = true;
      setOpenStages(next);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      {/* Stage Filter Pills & Expand/Focus Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Filter curriculum stages"
          className="flex flex-wrap items-center gap-1.5"
        >
          <GlassPill
            as="button"
            size="sm"
            active={selectedStage === 'all'}
            aria-pressed={selectedStage === 'all'}
            onClick={() => handleSelectFilter('all')}
          >
            All {stages.length} Stages
          </GlassPill>
          {stages.map((stage) => {
            const active = selectedStage === stage.id;
            return (
              <GlassPill
                key={stage.id}
                as="button"
                size="sm"
                active={active}
                aria-pressed={active}
                onClick={() => handleSelectFilter(stage.id)}
              >
                <span className="font-mono text-[10px] opacity-75">
                  {String(stage.index + 1).padStart(2, '0')}
                </span>
                <span>{stage.name}</span>
              </GlassPill>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleToggleExpandAll}
          className="liquid-glass-btn-secondary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          {allExpanded ? (
            <>
              <Minimize2 aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
              Focus one
            </>
          ) : (
            <>
              <Expand aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
              Expand all
            </>
          )}
        </button>
      </div>

      {/* 8 Liquid Glass Stage Bento Cards */}
      <div className="space-y-3.5">
        {stages.map((stage) => {
          const isOpen = Boolean(openStages[stage.id]);
          const hiddenByFilter =
            selectedStage !== 'all' && selectedStage !== stage.id;

          return (
            <details
              key={stage.id}
              open={isOpen}
              data-course-group={stage.id}
              className={`liquid-glass-card overflow-hidden rounded-[24px] ${
                hiddenByFilter ? 'hidden' : ''
              }`}
            >
              <summary
                onClick={(event) => {
                  event.preventDefault();
                  toggleStage(stage.id);
                }}
                className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-slate-900/[0.025] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] sm:px-5 dark:hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border font-mono text-xs font-bold ${STAGE_BADGE_TONES[stage.index % STAGE_BADGE_TONES.length]}`}>
                    {String(stage.index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
                        {stage.name}
                      </span>
                      <GlassBadge tone="neutral" size="xs">
                        {stage.trackCount} {stage.trackCount === 1 ? 'track' : 'tracks'}
                      </GlassBadge>
                      <GlassBadge tone="accent" size="xs">
                        {stage.topicCount} topics
                      </GlassBadge>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                      {stage.subjects}
                    </p>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-900/[0.08] bg-slate-900/[0.03] text-slate-500 transition-transform duration-200 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-300"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </summary>

              <div className="border-t border-slate-900/[0.07] px-4 pb-5 pt-4 sm:px-5 dark:border-white/[0.08]">
                {stage.content}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
