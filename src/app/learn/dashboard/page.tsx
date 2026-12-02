import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { DocShell } from '@/components/course/DocShell';
import { ReadingStudyOverview } from '@/components/course/ReadingStudyProgress';
import { readCurriculumAccess } from '@/lib/academy/course-progress-server';
import { CourseStart } from '@/components/course/CourseStart';
import { LearningDashboard } from '@/components/course/LearningDashboard';

export const metadata: Metadata = {
  title: 'Your Learning Dashboard | Full-Stack Academy',
  description:
    'Track self-assessed lesson progress, resume an unfinished module, and back up local learning notes and completion.',
  robots: { index: false, follow: true },
};

export default function LearningDashboardPage() {
  const access = readCurriculumAccess();

  return (
    <DocShell showNavigation={false}>
      <div className="mx-auto max-w-5xl space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/[0.08] bg-white/60 px-3 py-1 text-xs font-medium text-slate-600 backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300"
        >
          <Link href="/learn" className="hover:text-[var(--accent)] hover:underline">
            Curriculum
          </Link>
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 opacity-60" />
          <span className="font-semibold text-slate-900 dark:text-white">
            Dashboard
          </span>
        </nav>

        <header className="liquid-glass-elevated rounded-[28px] p-6 sm:p-8">
          <p className="glass-accent-text text-xs font-bold uppercase tracking-[0.16em]">
            Personal learning studio
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl">
            Your learning dashboard
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            Resume guided lessons or independent study, monitor your daily study
            momentum, and keep a local backup of your progress.
          </p>
        </header>

        <CourseStart
          showLinks={false}
          catalog={access.map(({ id, access: topicAccess }) => ({
            id,
            access: topicAccess,
          }))}
        />

        <ReadingStudyOverview
          catalog={access
            .filter((x) => x.access === 'reading')
            .map(({ id, title, moduleId }) => ({ id, title, moduleId }))}
        />

        <LearningDashboard />
      </div>
    </DocShell>
  );
}
