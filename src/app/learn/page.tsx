import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookMarked,
  ChevronDown,
  FolderKanban,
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
  'liquid-glass-card group flex flex-col rounded-[14px] p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

/** Full-bleed marquee of curriculum track names — the editorial ticker. */
function TrackTicker({ trackIds }: { trackIds: string[] }) {
  const names = trackIds
    .map((id) => trackMap.get(id)?.title)
    .filter((title): title is string => Boolean(title));
  if (names.length === 0) return null;
  const items = [...names, ...names];
  return (
    <aside aria-label="Curriculum tracks overview" className="ticker -mx-4 sm:-mx-6 lg:-mx-10">
      <div className="ticker-track" aria-hidden="true">
        {items.map((name, index) => (
          <span key={`${name}-${index}`}>{name}</span>
        ))}
      </div>
    </aside>
  );
}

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
                  className="group flex min-h-11 h-full items-center gap-3.5 rounded-[14px] border border-white/55 bg-white/55 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:border-white/[0.12] dark:bg-white/[0.055] dark: dark:hover:bg-white/[0.10]"
                >
                  <span className="glass-accent-pill shrink-0 rounded-xl px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums">
                    {id}
                  </span>
                  <span className="min-w-0 flex-1 break-words">
                    <span className="block text-sm font-bold tracking-[-0.015em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                      {track.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-300">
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
      <div data-course-home className="mx-auto max-w-6xl space-y-7">
        {/* Editorial Annual-Report Hero — gradient headline word, serif-italic
            display emphasis, mono kicker, serif-numeral stat strip, ticker */}
        <div className="grid gap-5 lg:grid-cols-12">
          <section className="liquid-glass-elevated ed-reveal relative flex flex-col justify-between overflow-hidden rounded-[18px] p-7 sm:p-10 lg:col-span-7">
            <div className="ed-gridback pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
            <div className="relative z-10">
              <p className="mono-label text-slate-600 dark:text-slate-300">
                Full-Stack Engineering · Course V1
              </p>

              <h1 className="mt-4 text-4xl font-bold leading-[1.04] tracking-[-0.04em] text-slate-950 dark:text-white sm:text-[3.35rem]">
                Master modern <span className="grad">full-stack</span>{' '}
                <em className="font-display-ed text-[1.04em]">engineering.</em>
              </h1>

              <p className="lede mt-4 max-w-xl text-[15px] leading-7 text-slate-700 dark:text-slate-200/90">
                Build real React, Next.js, NestJS, and PostgreSQL systems from first
                principles — with interactive sandboxes, visual concept labs, and
                bite-sized Focus Deck pacing.
              </p>

              <LearnHeroActions />
            </div>

            {/* Serif-numeral stat strip over a mono label rule */}
            <dl className="relative z-10 mt-8 grid grid-cols-2 gap-4 border-t border-slate-900/[0.08] pt-5 sm:grid-cols-4 dark:border-white/[0.12]">
              <div>
                <dt className="mono-label text-slate-500 dark:text-slate-400">Topics</dt>
                <dd className="fnum mt-1 text-[2.1rem] tabular-nums">
                  {available}
                </dd>
              </div>
              <div>
                <dt className="mono-label text-slate-500 dark:text-slate-400">Tracks</dt>
                <dd className="fnum mt-1 text-[2.1rem] tabular-nums">
                  {summary.tracks}
                </dd>
              </div>
              <div>
                <dt className="mono-label text-slate-500 dark:text-slate-400">Modules</dt>
                <dd className="fnum mt-1 text-[2.1rem] tabular-nums">
                  {summary.modules}
                </dd>
              </div>
              <div>
                <dt className="mono-label text-slate-500 dark:text-slate-400">References</dt>
                <dd className="fnum mt-1 text-[2.1rem] tabular-nums">
                  {summary.referenceSubjects}
                </dd>
              </div>
            </dl>
          </section>

          <div className="lg:col-span-5">
            <CourseStart
              compact
              catalog={access.map(({ id, access: topicAccess }) => ({
                id,
                access: topicAccess,
              }))}
            />
          </div>
        </div>

        {/* Full-bleed track ticker */}
        <TrackTicker
          trackIds={TRACK_GROUPS.flatMap((group) => group.trackIds)}
        />

        {/* Streamlined Expandable Topic Explorer */}
        <details
          id="find-lessons"
          className="liquid-glass-card ed-reveal group scroll-mt-24 rounded-[14px] px-5 py-4"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl py-1 text-sm font-bold text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:text-white [&::-webkit-details-marker]:hidden">
            <span className="flex min-w-0 items-center gap-3">
              <span className="glass-accent-pill inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl">
                <Search aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block">Search all {available} topics</span>
                <span className="block text-xs font-normal text-slate-600 dark:text-slate-300">
                  Filter by ID, module, difficulty level, or learning format
                </span>
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-slate-300"
            />
          </summary>
          <div className="mt-4 border-t border-slate-900/[0.08] pt-2 dark:border-white/[0.1]">
            <PublishedLessonExplorer catalog={curriculumCatalog} edition="unified" />
          </div>
        </details>

        {/* Interactive 8-Stage Curriculum Explorer — outlined serif numerals */}
        <section aria-labelledby="tracks-title" className="ed-reveal pt-2">
          <div>
            <h2
              id="tracks-title"
              className="text-2xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white"
            >
              Your curriculum
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Follow all 8 stages in sequence, or filter directly to a track.
            </p>
          </div>

          <CurriculumBento stages={stages} />
        </section>

        {/* Learning Resources Bento Grid */}
        <section
          aria-label="More learning resources"
          className="pt-4"
        >
          <h2 className="text-lg font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
            Learning resources
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/learn/projects" className={resourceTileClass}>
              <span className="liquid-glass-inset inline-flex h-10 w-10 items-center justify-center rounded-2xl">
                <FolderKanban aria-hidden="true" className="h-4 w-4 text-[var(--accent)]" />
              </span>
              <span className="mt-4 text-sm font-bold tracking-[-0.015em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                Practice projects
              </span>
              <span className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                Build end-to-end vertical apps and the 40-topic applied capstone.
              </span>
              <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold">
                Explore
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <Link href="/learn/reading/supplements" className={resourceTileClass}>
              <span className="liquid-glass-inset inline-flex h-10 w-10 items-center justify-center rounded-2xl">
                <Wrench aria-hidden="true" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </span>
              <span className="mt-4 text-sm font-bold tracking-[-0.015em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                Practice exercises
              </span>
              <span className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                Browse 399 hands-on independent-study drills and written checks.
              </span>
              <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold">
                Explore
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <Link href="/reference" className={resourceTileClass}>
              <span className="liquid-glass-inset inline-flex h-10 w-10 items-center justify-center rounded-2xl">
                <BookMarked aria-hidden="true" className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              </span>
              <span className="mt-4 text-sm font-bold tracking-[-0.015em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                Reference library
              </span>
              <span className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                Fast-lookup syntax, gotchas, and production examples for 303 subjects.
              </span>
              <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold">
                Explore
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <Link href="/learn/roadmap" className={resourceTileClass}>
              <span className="liquid-glass-inset inline-flex h-10 w-10 items-center justify-center rounded-2xl">
                <MapIcon aria-hidden="true" className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </span>
              <span className="mt-4 text-sm font-bold tracking-[-0.015em] text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">
                Curriculum roadmap
              </span>
              <span className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                Inspect publication status across every track, module, and phase.
              </span>
              <span className="glass-accent-text mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold">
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
