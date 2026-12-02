import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink, FileText } from 'lucide-react';
import { DocNotice, DocShell } from '@/components/course/DocShell';
import { DraftLessonScope } from '@/components/course/DraftLessonScope';
import {
  FORMS_QUERY_DRAFT_IDS,
  FormsQueryDraftArticle,
  isFormsQueryDraftId,
} from '@/content/forms-query-draft-registry';
import { lessonMap, moduleMap } from '@/lib/academy/curriculum';
import { isPublishedLesson } from '@/lib/academy/published';

type Props = { params: Promise<{ lessonId: string }> };
const projectUrl = '/learn/projects/forms-query';
const draftUrl = (id: string) => projectUrl + '/drafts/' + id;
// A promoted topic must disappear from draft navigation immediately on rebuild.
const remainingDraftIds = FORMS_QUERY_DRAFT_IDS.filter((id) => !isPublishedLesson(id));

// These previews are intentionally never emitted as published course lessons.
export const dynamicParams = false;

export function generateStaticParams() {
  return remainingDraftIds.map((lessonId) => ({ lessonId }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = isFormsQueryDraftId(lessonId) && !isPublishedLesson(lessonId)
    ? lessonMap.get(lessonId)
    : undefined;
  return {
    title: lesson ? `${lesson.title} — Draft Preview | Full-Stack Academy` : 'Draft not found | Full-Stack Academy',
    description: lesson
      ? 'Unpublished, guided Forms/Query lesson for review and practice. No course credit or verified lab is awarded.'
      : 'This staged lesson is unavailable.',
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  };
}

export default async function FormsQueryDraftPage({ params }: Props) {
  const { lessonId } = await params;
  if (!isFormsQueryDraftId(lessonId) || isPublishedLesson(lessonId)) notFound();
  const lesson = lessonMap.get(lessonId);
  if (!lesson) notFound();
  const position = remainingDraftIds.indexOf(lessonId);
  const previous = position > 0 ? remainingDraftIds[position - 1] : null;
  const next = position < remainingDraftIds.length - 1 ? remainingDraftIds[position + 1] : null;
  const moduleTitle = moduleMap.get(lesson.moduleId)?.title ?? lesson.module;

  return (
    <DocShell>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
        <Link href="/learn" className="transition-colors hover:text-[var(--accent)] hover:underline">Curriculum</Link>
        <span aria-hidden="true">/</span>
        <Link href={projectUrl} className="transition-colors hover:text-[var(--accent)] hover:underline">Reliable Task Workflow</Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-800 dark:text-slate-200">{lessonId} draft preview</span>
      </nav>

      {/* Preview Hero */}
      <header className="liquid-glass-elevated min-w-0 rounded-[26px] p-5 sm:p-7">
        <p className="glass-accent-pill inline-flex max-w-full flex-wrap items-center gap-1.5 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
          <FileText aria-hidden="true" size={12} className="shrink-0" />
          <span className="break-words">{lessonId} · {moduleTitle} · Unpublished preview</span>
        </p>
        <h1 className="mt-4 max-w-4xl break-words text-2xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-3xl dark:text-white">
          {lesson.title}
        </h1>
        <div className="mt-5">
          <DocNotice>
            <strong>Draft preview, not an accredited or published lesson.</strong>{' '}
            This content is under accessibility and release review. The code samples do not execute in
            this page, completion is not recorded, and the teaching Task API is local-only and
            unauthenticated. To run the real exercises, use the separately installed React workspace.
          </DocNotice>
        </div>
        <div className="mt-5 flex flex-wrap gap-2.5 text-sm">
          <Link
            href={projectUrl}
            className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 font-semibold"
          >
            Project and local setup
          </Link>
          <a
            href={`https://github.com/Vaydelux/Full-Stack-Academy/blob/main/drafts/forms-query/lessons/${lessonId}.mdx`}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 font-semibold"
          >
            Inspect MDX source
            <ExternalLink aria-hidden="true" size={13} />
          </a>
        </div>
      </header>

      {/* Preview Article Surface */}
      <DraftLessonScope>
        <article
          aria-label={`Preview article ${lessonId}`}
          className="academy-reading liquid-glass-card mt-7 min-w-0 max-w-4xl space-y-6 rounded-[26px] p-5 break-words sm:p-8 [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:border [&_pre]:border-white/10 [&_pre]:bg-[var(--glass-code-bg)] [&_pre]:p-4 [&_pre]:text-slate-100 [&_code]:break-words [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-[-0.015em] [&_h3]:font-semibold"
        >
          <FormsQueryDraftArticle lessonId={lessonId} />
        </article>
      </DraftLessonScope>

      {/* Sequence Navigation */}
      <nav aria-label="Draft lesson sequence" className="mt-8 grid gap-3.5 sm:grid-cols-2">
        {previous ? (
          <Link
            href={draftUrl(previous)}
            className="liquid-glass-card group flex min-w-0 flex-col rounded-[22px] p-4 text-sm font-semibold text-slate-900 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)] dark:text-white"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ArrowLeft aria-hidden="true" size={13} />
              Previous draft
            </span>
            <span className="mt-1.5 break-words group-hover:text-[var(--accent)]">
              {lessonMap.get(previous)?.title}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={draftUrl(next)}
            className="liquid-glass-card group flex min-w-0 flex-col rounded-[22px] p-4 text-sm font-semibold text-slate-900 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)] sm:items-end sm:text-right dark:text-white"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              Next draft
              <ArrowRight aria-hidden="true" size={13} />
            </span>
            <span className="mt-1.5 break-words group-hover:text-[var(--accent)]">
              {lessonMap.get(next)?.title}
            </span>
          </Link>
        ) : null}
      </nav>
    </DocShell>
  );
}
