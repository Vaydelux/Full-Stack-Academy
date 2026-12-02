import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookMarked,
  ChevronDown,
  Compass,
  FolderKanban,
  Layers,
  Map as MapIcon,
  Search,
  Wrench,
} from 'lucide-react';
import { PublishedLessonExplorer } from '@/components/course/PublishedLessonExplorer';
import { CourseStart } from '@/components/course/CourseStart';
import {
  CurriculumBento,
  LearnHeroActions,
  TrackProgressRingBadge,
  type CurriculumBentoStage,
} from '@/components/course/CurriculumBento';
import type { DiscoverableLesson } from '@/lib/academy/lesson-discovery';
import { MDX_METADATA } from '@/lib/academy/published';
import {
  moduleMap,
  modulesByTrack,
  summary,
  trackMap,
  TRACK_GROUPS,
} from '@/lib/academy/curriculum';
import { readCurriculumAccess } from '@/lib/academy/course-progress-server';
import { DocShell } from '@/components/course/DocShell';

export const metadata: Metadata = {
  title: 'Learning Paths | Full-Stack Engineering Academy',
  description:
    'Learn full-stack engineering step by step across 28 tracks and 889 authored topics.',
};

const resourceTileClass =
  'liquid-glass-card group flex flex-col rounded-[22px] p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

export default function CourseIndex() {
  const access = readCurriculumAccess();
  const curriculumCatalog: DiscoverableLesson[] = access.map((lesson) => {
    const meta =
      lesson.access === 'published' ? MDX_METADATA.get(lesson.id) : undefined;
    return {
      id: lesson.id,
      title: meta?.title ?? lesson.title,
      moduleId: lesson.moduleId,
      moduleTitle: moduleMap.get(lesson.moduleId)?.title ?? lesson.module,
      level: meta?.level ?? lesson.level,
      minutes: meta?.estimatedMinutes ?? lesson.estimatedMinutes,
      description:
        meta?.description ?? moduleMap.get(lesson.moduleId)?.outcome ?? '',
      access: lesson.access,
    };
  });

  const available = access.filter((x) => x.access !== 'planned').length;

  const accessByTrack = new Map<
    string,
    { guidedIds: string[]; readingIds: string[]; availableCount: number }
  >();
  for (const item of access) {
    if (item.access === 'planned') continue;
    const entry = accessByTrack.get(item.trackId) ?? {
      guidedIds: [],
      readingIds: [],
      availableCount: 0,
    };
    if (item.access === 'published') entry.guidedIds.push(item.id);
    else if (item.access === 'reading') entry.readingIds.push(item.id);
    entry.availableCount += 1;
    accessByTrack.set(item.trackId, entry);
  }

  const stages: CurriculumBentoStage[] = TRACK_GROUPS.map((group, index) => {
    const stageTopics = group.trackIds.reduce(
      (sum, id) => sum + (accessByTrack.get(id)?.availableCount ?? 0),
      0
    );

    return {
      id: group.id,
      index,
      name: group.name,
      subjects: group.subjects,
      trackCount: group.trackIds.length,
      topicCount: stageTopics,
      content: (
        <ul className="grid gap-3 sm:grid-cols-2">
          {group.trackIds.map((id) => {
            const track = trackMap.get(id);
            if (!track) return null;
            const stats = accessByTrack.get(id) ?? {
              guidedIds: [],
              readingIds: [],
              availableCount: 0,
            };
            const moduleCount = modulesByTrack.get(id)?.length ?? 0;

            return (
              <li key={id} className="min-w-0">
                <Link
                  data-course-track={id}
                  href={'/learn/track/' + id}
                  className="group flex min-h-11 h-full items-center gap-3.5 rounded-[18px] border border-slate-900/[0.08] bg-white/60 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)] hover:bg-white/85 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:border-white/[0.09] dark:bg-white/[0.04] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:hover:bg-white/[0.08]"
                >
                  <span className="glass-accent-pill shrink-0 rounded-xl px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums">
                    {id}
                  </span>
                  <span className="min-w-0 flex-1 break-words">
                    <span className="block text-sm font-bold tracking-[-0.01em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                      {track.title}
                    </span>
                    <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">
                      {moduleCount} modules · {stats.availableCount} topics
                    </span>
                  </span>
                  <TrackProgressRingBadge
                    guidedIds={stats.guidedIds}
                    readingIds={stats.readingIds}
                  />
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      ),
    };
  });

  return (
    <DocShell showNavigation={false}>
      <div data-course-home className="mx-auto max-w-5xl space-y-8">
        {/* Flagship iOS 28 Liquid Glass Hero Banner */}
        <section className="liquid-glass-elevated relative overflow-hidden rounded-[30px] p-6 sm:p-9">
          <div className="relative z-10">
            <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold tracking-[-0.01em]">
              <Compass aria-hidden="true" className="h-3.5 w-3.5" />
              Full-stack engineering · Course V1
            </span>

            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl sm:leading-[1.08]">
              Master modern full-stack engineering
            </h1>

            <p className="mt-3.5 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
              Start with computing foundations, build production React, Next.js,
              NestJS, and PostgreSQL systems, and practice every topic at your own
              pace.
            </p>

            {/* Curriculum Metric Glass Pills */}
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="liquid-glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-slate-800 dark:text-slate-100">
                <Layers aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span className="tabular-nums">{available} topics</span>
              </span>
              <span className="liquid-glass-pill inline-flex items-center px-3 py-1.5 tabular-nums text-slate-700 dark:text-slate-200">
                {summary.tracks} tracks
              </span>
              <span className="liquid-glass-pill inline-flex items-center px-3 py-1.5 tabular-nums text-slate-700 dark:text-slate-200">
                {summary.modules} modules
              </span>
              <span className="liquid-glass-pill inline-flex items-center px-3 py-1.5 tabular-nums text-slate-700 dark:text-slate-200">
                {summary.referenceSubjects} references
              </span>
            </div>

            <LearnHeroActions />
          </div>
        </section>

        {/* Learner Progress & Momentum Bento Card */}
        <CourseStart
          catalog={access.map(({ id, access: topicAccess }) => ({
            id,
            access: topicAccess,
          }))}
        />

        {/* Expandable Topic Search Drawer */}
        <details
          id="find-lessons"
          className="liquid-glass-card group scroll-mt-24 rounded-[24px] p-4 sm:p-5"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-1 py-1.5 text-sm font-bold text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-white [&::-webkit-details-marker]:hidden">
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="glass-accent-pill inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                <Search aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block">Search all {available} topics</span>
                <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                  Filter by ID, module, difficulty level, or learning format
                </span>
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-slate-400"
            />
          </summary>
          <div className="mt-4 border-t border-slate-900/[0.08] pt-2 dark:border-white/[0.09]">
            <PublishedLessonExplorer catalog={curriculumCatalog} edition="unified" />
          </div>
        </details>

        {/* Interactive 8-Stage Curriculum Bento Explorer */}
        <section aria-labelledby="tracks-title">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="tracks-title"
                className="text-2xl font-extrabold tracking-[-0.025em] text-slate-950 dark:text-white"
              >
                Your curriculum
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                Follow all 8 stages in sequence, or filter directly to a track.
              </p>
            </div>
          </div>

          <CurriculumBento stages={stages} />
        </section>

        {/* Learning Resources Bento Grid */}
        <section
          aria-label="More learning resources"
          className="border-t border-slate-900/[0.08] pt-7 dark:border-white/[0.09]"
        >
          <h2 className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
            Learning resources
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/learn/projects" className={resourceTileClass}>
              <span className="liquid-glass-inset inline-flex h-9 w-9 items-center justify-center rounded-xl">
                <FolderKanban aria-hidden="true" className="h-4 w-4 text-[var(--accent)]" />
              </span>
              <span className="mt-3 text-sm font-bold tracking-[-0.01em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                Practice projects
              </span>
              <span className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                Build end-to-end vertical apps and the 40-topic applied capstone.
              </span>
              <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold">
                Explore
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <Link href="/learn/reading/supplements" className={resourceTileClass}>
              <span className="liquid-glass-inset inline-flex h-9 w-9 items-center justify-center rounded-xl">
                <Wrench aria-hidden="true" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </span>
              <span className="mt-3 text-sm font-bold tracking-[-0.01em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                Practice exercises
              </span>
              <span className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                Browse 399 hands-on independent-study drills and written checks.
              </span>
              <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold">
                Explore
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <Link href="/reference" className={resourceTileClass}>
              <span className="liquid-glass-inset inline-flex h-9 w-9 items-center justify-center rounded-xl">
                <BookMarked aria-hidden="true" className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              </span>
              <span className="mt-3 text-sm font-bold tracking-[-0.01em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                Reference library
              </span>
              <span className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                Fast-lookup syntax, gotchas, and production examples for 303 subjects.
              </span>
              <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold">
                Explore
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <Link href="/learn/roadmap" className={resourceTileClass}>
              <span className="liquid-glass-inset inline-flex h-9 w-9 items-center justify-center rounded-xl">
                <MapIcon aria-hidden="true" className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </span>
              <span className="mt-3 text-sm font-bold tracking-[-0.01em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                Curriculum roadmap
              </span>
              <span className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                Inspect publication status across every track, module, and phase.
              </span>
              <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold">
                Explore
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          </div>
        </section>
      </div>
    </DocShell>
  );
}
