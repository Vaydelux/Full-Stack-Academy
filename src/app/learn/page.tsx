import type { Metadata } from 'next';
import Link from 'next/link';
import { PublishedLessonExplorer } from '@/components/course/PublishedLessonExplorer';
import type { DiscoverableLesson } from '@/lib/academy/lesson-discovery';
import { MDX_METADATA, LOCAL_LAB_LESSONS } from '@/lib/academy/published';
import { moduleMap, modulesByTrack, summary, trackMap, TRACK_GROUPS } from '@/lib/academy/curriculum';
import { readCurriculumAccess } from '@/lib/academy/course-progress-server';
import { DocShell } from '@/components/course/DocShell';

export const metadata: Metadata = {
  title: 'Learning Paths | Full-Stack Engineering Academy',
  description: 'Explore 28 learning tracks and 111 structured modules covering TypeScript, React, Next.js, NestJS, PostgreSQL, Prisma, Supabase, security and production engineering.',
};

export default function CourseIndex() {
  const curriculumCatalog: DiscoverableLesson[] = readCurriculumAccess().map(lesson => {
    const meta = lesson.access === 'published' ? MDX_METADATA.get(lesson.id) : undefined;
    return { id: lesson.id, title: meta?.title ?? lesson.title, moduleId: lesson.moduleId,
      moduleTitle: moduleMap.get(lesson.moduleId)?.title ?? lesson.module,
      level: meta?.level ?? lesson.level, minutes: meta?.estimatedMinutes ?? lesson.estimatedMinutes,
      description: meta?.description ?? moduleMap.get(lesson.moduleId)?.outcome ?? '', access: lesson.access };
  });
  const learningModules = [
    { id: '00.01', title: 'Computing & internet foundations', description: 'Understand how applications and the web work.' },
    { id: '00.02', title: 'Developer toolchain', description: 'Prepare a reproducible environment and ship a tested project.' },
    { id: '00.03', title: 'Learning & debugging', description: 'Reproduce, isolate, diagnose, and document problems with evidence.' },
    { id: '01.01', title: 'HTML document structure', description: 'Create semantic, accessible, responsive content pages without a framework.' },
    { id: '01.02', title: 'HTML forms & validation', description: 'Use native controls, browser validation and accessible interactions without a backend.' },
    { id: '01.03', title: 'Accessibility foundations', description: 'Practice keyboard access, focus, naming, readable contrast, alternatives and motion preferences.' },
  ];
  return (
    <DocShell>
      <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-600 dark:text-[#7DEBFF]">Structured hands-on curriculum</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Learn modern full-stack engineering</h1>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
        {summary.tracks} tracks, {summary.modules} modules and {summary.plannedLessons} mapped topics. Choose a guided lesson or study an authored reading edition. Both contain learning material; reading editions support independent practice and personal study tracking.
      </p>
      <nav aria-label="Start learning" className="mt-5 flex flex-wrap gap-3">
        <Link href="/learn/00.01.01" className="inline-flex min-h-11 items-center rounded-lg bg-cyan-700 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-800">Start the first lesson</Link>
        <Link href="/learn/dashboard" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-white/20">Resume learning</Link>
        <Link href="/learn/reading/supplements" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold dark:border-white/20">Practice exercises</Link>
      </nav>
      <PublishedLessonExplorer catalog={curriculumCatalog} edition="unified" />
      <div className="mt-6 rounded-xl border border-cyan-600/25 bg-cyan-50 p-4 dark:bg-cyan-300/[0.06]">
        <p className="text-sm font-semibold">Returning to learn?</p>
        <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-300">Find your next unfinished lesson, review module progress and export your local notes without searching the entire catalog. Track independent study alongside guided lessons.</p>
        <Link href="/learn/dashboard" className="mt-3 inline-flex rounded-lg bg-cyan-700 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-800">Open learning dashboard</Link>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]">
        <div>
          <p className="text-sm font-semibold">Ready for a complete practice project?</p>
          <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-300">Explore real local HTTP capstones with explicit source and verification boundaries.</p>
        </div>
        <Link href="/learn/projects" className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold hover:border-cyan-500 dark:border-white/20">Explore practice projects</Link>
      </div>
      <details className="mt-8 rounded-xl border border-slate-200 p-4 dark:border-white/10">
        <summary className="cursor-pointer text-lg font-bold">Start here · beginner learning path</summary>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {learningModules.map((module,index) => {
            const lessons = LOCAL_LAB_LESSONS.filter(lesson => lesson.moduleId === module.id);
            return <article key={module.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">Module {index+1} · {module.id}</p>
              <h3 className="mt-2 text-lg font-bold">{module.title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{module.description}</p>
              <p className="mt-3 text-xs text-slate-500">{lessons.length} lessons · {lessons.reduce((minutes, lesson) => minutes+lesson.estimatedMinutes, 0)} min · Local labs</p>
              <Link href={`/learn/${module.id}.01`} className="mt-4 inline-flex rounded-lg bg-cyan-700 px-4 py-2 text-sm font-semibold text-white">Start module</Link>
            </article>;
          })}
        </div>
      </details>
      <section aria-label="Course publication progress" className="mt-7 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.035]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">How complete is the course?</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Explore curriculum coverage by track and module. This differs from your personal learning progress.</p>
          </div>
          <Link href="/learn/roadmap" className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:border-cyan-500 dark:border-white/20">View curriculum roadmap</Link>
        </div>
      </section>
      <section aria-label="Reading editions" className="mt-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.035]">
        <h2 className="font-bold">Read the remaining authored curriculum</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Read the remaining lessons, try topic-specific exercises, compare solutions and track your independent study on this device.</p>
        <Link href="/learn/reading" className="mt-3 inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:border-cyan-500 dark:border-white/20">Explore independent study</Link>
      </section>
      <section aria-labelledby="tracks-title" className="mt-10">
        <h2 id="tracks-title" className="mb-4 text-xl font-bold">Tracks and subtopics</h2>
        <div className="space-y-6">
          {TRACK_GROUPS.map((group) => (
            <section key={group.id} className="rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <h3 className="font-bold">{group.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{group.subjects}</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {group.trackIds.map((id) => {
                  const track = trackMap.get(id);
                  if (!track) return null;
                  return (
                    <li key={id}>
                      <Link href={`/learn/track/${id}`} className="block rounded-lg border border-slate-200 px-3 py-2 transition-colors hover:border-cyan-500 dark:border-white/10">
                        <span className="font-mono text-xs text-cyan-700 dark:text-[#7DEBFF]">{id}</span>
                        <span className="ml-2 text-sm font-semibold">{track.title}</span>
                        <span className="mt-1 block text-xs text-slate-500">{modulesByTrack.get(id)?.length ?? 0} modules</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </DocShell>
  );
}
