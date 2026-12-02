import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Wrench } from 'lucide-react';
import { DocShell, DocNotice } from '@/components/course/DocShell';
import { PublishedLessonExplorer } from '@/components/course/PublishedLessonExplorer';
import type { DiscoverableLesson } from '@/lib/academy/lesson-discovery';
import { lessonMap, moduleMap } from '@/lib/academy/curriculum';
import { readReadingIds } from '@/lib/academy/course-progress-server';

export const metadata: Metadata = {
  title: 'Reading Editions | Full-Stack Engineering Academy',
  description: 'Independent study lessons with practical examples and personal progress tracking.',
  robots: { index: false, follow: true },
};

export default function ReadingLibraryPage() {
  const catalog: DiscoverableLesson[] = readReadingIds().map((id) => {
    const lesson = lessonMap.get(id);
    if (!lesson) throw Error('Noncanonical reading edition: ' + id);
    return {
      id,
      title: lesson.title,
      moduleId: lesson.moduleId,
      moduleTitle: moduleMap.get(lesson.moduleId)?.title ?? lesson.module,
      level: lesson.level,
      minutes: lesson.estimatedMinutes,
      description: moduleMap.get(lesson.moduleId)?.outcome ?? '',
    };
  });

  return (
    <DocShell>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link href="/learn" className="transition-colors hover:text-[var(--accent)] hover:underline">Curriculum</Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-700 dark:text-slate-200">Reading editions</span>
      </nav>

      {/* Liquid Glass Hero */}
      <header className="liquid-glass-elevated rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em]">
            <BookOpen aria-hidden="true" size={12} />
            Independent study
          </span>
          <span className="liquid-glass-pill px-3 py-1 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
            {catalog.length} manuscripts
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl dark:text-white">
          Reading editions
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          {catalog.length} authored manuscripts for reading and independent study.
        </p>
        <div className="mt-5">
          <DocNotice>
            Read each topic, practice locally using the exercise instructions, and mark it studied when ready. Study marks are separate from published lesson completion; examples are not executed by this website.
          </DocNotice>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/learn/dashboard#independent-study"
            className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Resume independent study
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
          <Link
            href="/learn/reading/supplements"
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold glass-accent-text"
          >
            <Wrench aria-hidden="true" size={14} />
            Browse supplementary exercises
          </Link>
        </div>
      </header>

      <PublishedLessonExplorer catalog={catalog} edition="reading" />

      <div className="mt-8">
        <Link
          href="/learn"
          className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft aria-hidden="true" size={14} />
          Return to curriculum
        </Link>
      </div>
    </DocShell>
  );
}
