import type { Metadata } from 'next';
import Link from 'next/link';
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
  const catalog: DiscoverableLesson[] = readReadingIds().map(id => {
    const lesson = lessonMap.get(id);
    if (!lesson) throw Error('Noncanonical reading edition: ' + id);
    return { id, title: lesson.title, moduleId: lesson.moduleId, moduleTitle: moduleMap.get(lesson.moduleId)?.title ?? lesson.module, level: lesson.level, minutes: lesson.estimatedMinutes, description: moduleMap.get(lesson.moduleId)?.outcome ?? '' };
  });
  return <DocShell>
    <nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate-500"><Link href="/learn">Curriculum</Link> / Reading editions</nav>
    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Reading editions</h1>
    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{catalog.length} authored manuscripts for reading and independent study.</p>
    <div className="mt-5"><DocNotice>Read each topic, practice locally using the exercise instructions, and mark it studied when ready. Study marks are separate from published lesson completion; examples are not executed by this website.</DocNotice></div>
    <Link href="/learn/dashboard#independent-study" className="mr-3 mt-5 inline-flex min-h-11 items-center rounded-lg bg-cyan-700 px-4 py-2 text-sm font-semibold text-white">Resume independent study</Link>
    <Link href="/learn/reading/supplements" className="mt-5 inline-flex rounded-lg border border-cyan-600/40 px-4 py-2 text-sm font-semibold text-cyan-700 underline dark:text-cyan-300">Browse supplementary exercises</Link>
    <PublishedLessonExplorer catalog={catalog} edition="reading" />
    <Link href="/learn" className="mt-7 inline-flex font-semibold text-sm text-cyan-700 underline dark:text-cyan-300">Return to curriculum</Link>
  </DocShell>;
}
