import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, BookOpen, ChevronRight, Layers, Play } from 'lucide-react';
import { isPublishedLesson } from '@/lib/academy/published';
import {
  lessonsByModule,
  modulesByTrack,
  tracks,
  trackMap,
} from '@/lib/academy/curriculum';
import { TrackAppliedPractice } from '@/components/course/AppliedLearningWorkbook';
import { DocShell, DocNotice } from '@/components/course/DocShell';
import {
  readCourseProgress,
  readCurriculumAccess,
} from '@/lib/academy/course-progress-server';

type TrackPageProps = { params: Promise<{ trackId: string }> };

export function generateStaticParams() {
  return tracks.map((track) => ({ trackId: track.id }));
}

export async function generateMetadata({
  params,
}: TrackPageProps): Promise<Metadata> {
  const { trackId } = await params;
  const track = trackMap.get(trackId);
  if (!track) return { title: 'Track not found', robots: { index: false } };
  return {
    title: `${track.title} | Full-Stack Engineering Academy`,
    description: track.outcome,
  };
}

export default async function TrackPage({ params }: TrackPageProps) {
  const { trackId } = await params;
  const track = trackMap.get(trackId);
  if (!track) notFound();

  const modules = modulesByTrack.get(trackId) ?? [];
  const roadmap = readCourseProgress();
  const accessById = new Map(
    readCurriculumAccess().map((topic) => [topic.id, topic.access])
  );
  const progressByModule = new Map(
    roadmap.phases.flatMap((p) => p.modules).map((m) => [m.id, m])
  );

  const allTrackLessons = modules.flatMap(
    (module) => lessonsByModule.get(module.id) ?? []
  );
  const count = allTrackLessons.length;
  const firstLesson = allTrackLessons[0];
  const guidedCount = allTrackLessons.filter((l) =>
    isPublishedLesson(l.id)
  ).length;
  const readingCount = allTrackLessons.filter(
    (l) => !isPublishedLesson(l.id) && accessById.get(l.id) === 'reading'
  ).length;

  return (
    <DocShell>
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-slate-900/[0.08] bg-white/60 px-3 py-1 text-xs font-medium text-slate-600 backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300"
      >
        <Link href="/learn" className="hover:text-[var(--accent)] hover:underline">
          Curriculum
        </Link>
        <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />
        <span className="font-semibold text-slate-900 dark:text-white">
          Track {trackId}
        </span>
      </nav>

      {/* Frosted Liquid Glass Track Hero Banner */}
      <section className="liquid-glass-elevated rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-accent-pill px-3 py-1 font-mono text-xs font-bold">
            Track {trackId}
          </span>
          <span className="liquid-glass-pill px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
            {track.level}
          </span>
          <span className="liquid-glass-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Layers aria-hidden="true" className="h-3.5 w-3.5 text-[var(--accent)]" />
            {modules.length} modules · {count} topics
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl">
          {track.title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
          {track.outcome}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {firstLesson && (
            <Link
              href={`/learn/${firstLesson.id}`}
              className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <Play aria-hidden="true" className="h-4 w-4" />
              Start Track
            </Link>
          )}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {guidedCount > 0 && (
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/[0.11] px-3 py-1.5 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300">
                {guidedCount} guided
              </span>
            )}
            {readingCount > 0 && (
              <span className="rounded-full border border-indigo-500/25 bg-indigo-500/[0.11] px-3 py-1.5 text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-400/[0.12] dark:text-indigo-300">
                {readingCount} independent study
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="mt-6">
        <DocNotice>
          Choose guided lessons or independent-study topics. Guided progress and
          personal study marks are tracked separately. Planned topics, if any, do
          not yet have a manuscript.
        </DocNotice>
      </div>

      <TrackAppliedPractice trackId={trackId} />

      {trackId === '27' && (
        <div className="liquid-glass-card mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[22px] p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="glass-accent-pill inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
              <BookOpen aria-hidden="true" className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-950 dark:text-white">
                40-topic applied capstone workbook
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Build, verify, and operate the complete end-to-end platform.
              </p>
            </div>
          </div>
          <Link
            href="/learn/projects#capstone-roadmap"
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Open the 40-topic applied capstone workbook
            <ArrowRight aria-hidden="true" className="h-4 w-4 text-[var(--accent)]" />
          </Link>
        </div>
      )}

      {/* Liquid Glass Module Cards */}
      <div className="mt-8 space-y-5">
        {modules.map((module) => {
          const modProgress = progressByModule.get(module.id);
          const moduleLessons = lessonsByModule.get(module.id) ?? [];

          return (
            <section
              key={module.id}
              id={'module-' + module.id}
              className="liquid-glass-card scroll-mt-32 rounded-[24px] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="glass-accent-pill px-2.5 py-0.5 font-mono text-xs font-bold">
                      {module.id}
                    </span>
                    <h2 className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
                      {module.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">
                    {module.outcome}
                  </p>
                </div>

                {modProgress && (
                  <p className="shrink-0 rounded-full border border-slate-900/[0.08] bg-slate-900/[0.04] px-3 py-1 text-[11px] font-medium text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300">
                    {modProgress.published} guided · {modProgress.drafted}{' '}
                    independent study · {modProgress.toAuthor} planned
                  </p>
                )}
              </div>

              <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                {moduleLessons.map((lesson, idx) => {
                  const published = isPublishedLesson(lesson.id);
                  const drafted =
                    !published && accessById.get(lesson.id) === 'reading';

                  return (
                    <li key={lesson.id} className="min-w-0">
                      <Link
                        href={`/learn/${lesson.id}`}
                        className="group flex h-full items-start gap-3 rounded-2xl border border-slate-900/[0.07] bg-white/55 p-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)] hover:bg-white/85 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:border-white/[0.08] dark:bg-white/[0.035] dark:hover:bg-white/[0.075]"
                      >
                        <span className="liquid-glass-inset mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg font-mono text-[10px] font-bold tabular-nums text-slate-600 dark:text-slate-300">
                          {idx + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {lesson.id} · ~{lesson.estimatedMinutes} min
                          </span>
                          <span className="mt-0.5 block text-sm font-semibold leading-5 text-slate-900 transition-colors group-hover:text-[var(--accent)] dark:text-slate-100">
                            {lesson.title}
                          </span>
                        </span>
                        <span
                          className={`mt-0.5 shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-4 ${
                            published
                              ? 'border-emerald-500/25 bg-emerald-500/[0.11] text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300'
                              : drafted
                                ? 'border-indigo-500/25 bg-indigo-500/[0.11] text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-400/[0.12] dark:text-indigo-300'
                                : 'border-slate-900/[0.09] bg-slate-900/[0.05] text-slate-600 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-400'
                          }`}
                        >
                          {published
                            ? 'Guided'
                            : drafted
                              ? 'Independent study'
                              : 'Planned'}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </DocShell>
  );
}
