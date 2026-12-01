import type { Metadata } from 'next';
import Link from 'next/link';
import { DocShell } from '@/components/course/DocShell';
import { ReadingStudyOverview } from '@/components/course/ReadingStudyProgress';
import { readCurriculumAccess } from '@/lib/academy/course-progress-server';
import { CourseStart } from '@/components/course/CourseStart';
import { LearningDashboard } from '@/components/course/LearningDashboard';

export const metadata: Metadata = {
  title: 'Your Learning Dashboard | Full-Stack Academy',
  description: 'Track self-assessed lesson progress, resume an unfinished module, and back up local learning notes and completion.',
  robots: { index: false, follow: true },
};

export default function LearningDashboardPage() {
  return (
    <DocShell showNavigation={false}>
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-slate-500">
        <Link href="/learn" className="hover:underline">Curriculum</Link> / Dashboard
      </nav>
      <h1 className="mb-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Your learning dashboard</h1>
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">Resume guided lessons or independent study, and keep a local backup of your progress.</p>
      <CourseStart showLinks={false} catalog={readCurriculumAccess().map(({id,access})=>({id,access}))}/>
      <ReadingStudyOverview catalog={readCurriculumAccess().filter(x => x.access === 'reading').map(({id,title,moduleId}) => ({id,title,moduleId}))} />
      <LearningDashboard />
    </DocShell>
  );
}
