import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  ExternalLink,
  Layers,
  Play,
  Sparkles,
} from 'lucide-react';
import { AUTHORED_LESSONS } from '@/lib/academy/authored-content';
import { lessonsByModule, lessonMap, moduleMap } from '@/lib/academy/curriculum';
import { DocNotice, DocSection, DocShell } from '@/components/course/DocShell';
import { InlineCodePlayground } from '@/components/course/InlineCodePlayground';
import { LessonExperienceShell } from '@/components/course/LessonExperienceShell';
import { TrackConceptLab } from '@/components/course/TrackConceptLab';
import { lessonNeighbors } from '@/lib/academy/lesson-neighbors.mjs';
import { getPublicOrigin } from '@/lib/academy/site';
import { LessonArticle } from '@/content/lesson-registry';
import { MDX_METADATA, PUBLISHED_LESSON_IDS, lessonRubric } from '@/lib/academy/published';
import { LocalLessonCompletion } from '@/components/course/LocalLessonCompletion';
import { LessonHeaderActions, LessonNotebook } from '@/components/course/LessonNotebook';
import {
  readCourseProgress,
  readReadingIds,
  readReadingLesson,
  readCurriculumAccess,
} from '@/lib/academy/course-progress-server';
import {
  CurriculumContext,
  CurriculumContinuation,
} from '@/components/course/CurriculumContinuation';
import { ReadingEditionArticle } from '@/components/course/ReadingEditionArticle';
import { ReadingStudyProgress } from '@/components/course/ReadingStudyProgress';
import { CapstoneBuildBrief } from '@/components/course/AppliedLearningWorkbook';
import { ReadingPracticePanel } from '@/components/course/ReadingPracticePanel';
import { readingModuleNavigation } from '../../../../scripts/reading-navigation.mjs';

type LessonPageProps = { params: Promise<{ lessonId: string }> };

export function generateStaticParams() {
  return [...PUBLISHED_LESSON_IDS, ...readReadingIds()].map((lessonId) => ({ lessonId }));
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = lessonMap.get(lessonId);
  const authored = AUTHORED_LESSONS[lessonId];
  const mdxMeta = MDX_METADATA.get(lessonId);
  if (!lesson) return { title: 'Lesson not found', robots: { index: false } };
  if (!authored && !mdxMeta && readReadingLesson(lessonId)) {
    return {
      title: lesson.title + ' — Reading Edition | Full-Stack Engineering Academy',
      description:
        'Read the lesson, work through examples and practice independently. Personal study marks are not formal course credit.',
      robots: { index: false, follow: true },
    };
  }
  return {
    title: `${mdxMeta?.title ?? authored?.headline ?? lesson.title} | Full-Stack Engineering Academy`,
    description:
      mdxMeta?.description ??
      authored?.subtitle ??
      `Planned lesson: ${lesson.title}. This topic has not yet been authored or reviewed.`,
    robots: { index: Boolean(authored || mdxMeta), follow: true },
    alternates:
      (authored || mdxMeta) && getPublicOrigin() ? { canonical: `/learn/${lessonId}` } : undefined,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { lessonId } = await params;
  const lesson = lessonMap.get(lessonId);
  if (!lesson) notFound();
  const authored = AUTHORED_LESSONS[lessonId];
  const mdxMeta = MDX_METADATA.get(lessonId);
  const localRubric = mdxMeta ? lessonRubric(lessonId) : undefined;
  const neighbors = lessonNeighbors(
    lessonsByModule.get(lesson.moduleId) ?? [],
    PUBLISHED_LESSON_IDS,
    lessonId
  );
  const reading = !authored && !mdxMeta ? readReadingLesson(lessonId) : undefined;
  const accessCatalog = readCurriculumAccess();

  if (reading) {
    const readingIds = readReadingIds();
    const moduleNavigation = readingModuleNavigation(
      lessonsByModule.get(lesson.moduleId) ?? [],
      PUBLISHED_LESSON_IDS,
      readingIds,
      lessonId
    );
    const sourceUrl =
      'https://github.com/Vaydelux/Full-Stack-Academy/blob/main/drafts/' +
      reading.group +
      '/lessons/' +
      reading.id +
      '.mdx';

    return (
      <DocShell active={lessonId} catalog={accessCatalog}>
        <header className="border-b border-slate-900/[0.08] pb-5 dark:border-white/[0.10]">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            <Link href="/learn" className="hover:text-slate-950 hover:underline dark:hover:text-white">
              Curriculum
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={'/learn/track/' + lesson.trackId}
              className="hover:text-slate-950 hover:underline dark:hover:text-white"
            >
              {lesson.track}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-slate-200">Reading edition</span>
          </nav>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="glass-accent-pill px-2.5 py-0.5 font-mono text-xs font-semibold sm:text-[13px]">
              {lesson.id}
            </span>
            <span className="liquid-glass-pill px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              {lesson.level}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/12 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-400/30 dark:text-amber-200">
              <BookOpen size={12} aria-hidden="true" />
              Reading edition
            </span>
            {lesson.estimatedMinutes ? (
              <span className="liquid-glass-pill inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Clock size={12} aria-hidden="true" className="glass-accent-text" />~
                {lesson.estimatedMinutes} min
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] text-slate-950 sm:text-[2.35rem] dark:text-white">
            {lesson.title}
          </h1>
          <p className="mt-3 max-w-[70ch] text-base leading-[1.6] text-slate-700 dark:text-slate-300">
            Independent study · Learn at your own pace
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <nav aria-label="Lesson quick links" className="flex flex-wrap items-center gap-2">
              <a
                href="#supplementary-practice"
                className="liquid-glass-btn-primary inline-flex min-h-8 items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold"
              >
                <Sparkles size={12} aria-hidden="true" />
                Jump to exercise
              </a>
              <a
                href="#study-progress"
                className="liquid-glass-btn-secondary inline-flex min-h-8 items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold"
              >
                Study progress
              </a>
            </nav>

            <Link
              href="/learn/reading"
              className="liquid-glass-pill inline-flex min-h-8 items-center px-3 py-1 text-xs font-semibold glass-accent-text"
            >
              Browse study topics
            </Link>
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass-pill inline-flex min-h-8 items-center gap-1 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <span>Inspect original manuscript</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          </div>
        </header>

        <CurriculumContext
          lesson={lesson}
          catalog={accessCatalog}
          manuscriptPrerequisites={reading.prerequisites}
        />

        {moduleNavigation.length > 0 && (
          <details className="group mt-2.5 rounded-2xl border border-slate-900/[0.08] bg-white/40 px-3.5 py-2.5 text-[13px] transition-colors hover:bg-white/60 dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:bg-white/[0.055]">
            <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-slate-800 select-none dark:text-slate-200 [&::-webkit-details-marker]:hidden">
              <Layers size={14} aria-hidden="true" className="shrink-0 glass-accent-text" />
              <span className="truncate">
                {moduleMap.get(lesson.moduleId)?.title ?? lesson.module}
              </span>
              <span className="font-mono text-xs font-normal text-slate-600 dark:text-slate-400">
                · {moduleNavigation.length} topics
              </span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className="ml-auto shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-slate-400"
              />
            </summary>
            <nav
              aria-label="Reading module lessons"
              className="mt-3 border-t border-slate-900/[0.07] pt-3 dark:border-white/[0.08]"
            >
              <ol className="space-y-1">
                {moduleNavigation.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={'/learn/' + item.id}
                      aria-current={item.active ? 'page' : undefined}
                      className={
                        'flex flex-wrap items-baseline gap-x-2 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06] ' +
                        (item.active ? 'glass-accent-pill rounded-xl font-bold' : '')
                      }
                    >
                      <span className="font-mono text-xs sm:text-[13px]">{item.id}</span>
                      <span className="min-w-0 flex-1">{item.title}</span>
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {item.edition === 'published' ? 'Published' : 'Reading'}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          </details>
        )}

        <TrackConceptLab trackId={lesson.trackId} lessonId={lesson.id} />

        <LessonExperienceShell
          lessonId={lesson.id}
          lessonTitle={lesson.title}
          estimatedMinutes={lesson.estimatedMinutes}
          edition="reading"
        >
          <ReadingEditionArticle source={reading.source} title={lesson.title} />
          <CapstoneBuildBrief lessonId={lesson.id} />
          <ReadingPracticePanel
            lessonId={lesson.id}
            group={reading.group}
            source={reading.source}
          />
          <ReadingStudyProgress lessonId={lesson.id} />
        </LessonExperienceShell>

        <CurriculumContinuation lesson={lesson} catalog={accessCatalog} />
      </DocShell>
    );
  }

  const staged = !authored && !mdxMeta && readCourseProgress().draftIds.includes(lessonId);
  const heroTitle = mdxMeta?.title ?? authored?.headline ?? lesson.title;
  const heroSubtitle =
    mdxMeta?.description ?? authored?.subtitle ?? moduleMap.get(lesson.moduleId)?.outcome;
  const estMinutes = mdxMeta?.estimatedMinutes ?? authored?.estMinutes ?? lesson.estimatedMinutes;

  return (
    <DocShell active={lessonId} catalog={accessCatalog}>
      <header className="border-b border-slate-900/[0.08] pb-5 dark:border-white/[0.10]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            <Link href="/learn" className="hover:text-slate-950 hover:underline dark:hover:text-white">
              Curriculum
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/learn/track/${lesson.trackId}`}
              className="hover:text-slate-950 hover:underline dark:hover:text-white"
            >
              {lesson.track}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-slate-900 dark:text-slate-200">{lesson.module}</span>
          </nav>

          {(authored || mdxMeta) && <LessonHeaderActions lessonId={lessonId} />}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="glass-accent-pill px-2.5 py-0.5 font-mono text-xs font-semibold sm:text-[13px]">
            {lesson.id}
          </span>
          <span className="liquid-glass-pill px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            {lesson.level}
          </span>
          {mdxMeta ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-400/30 dark:text-emerald-300">
              <Sparkles size={12} aria-hidden="true" />
              Guided lesson
            </span>
          ) : authored ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-400/30 dark:text-emerald-300">
              Authored sample
            </span>
          ) : null}
          {estMinutes ? (
            <span className="liquid-glass-pill inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Clock size={12} aria-hidden="true" className="glass-accent-text" />~{estMinutes} min
            </span>
          ) : null}
          {mdxMeta &&
            Object.entries(mdxMeta.stack).map(([tech, version]) => (
              <span
                key={tech}
                className="liquid-glass-pill px-2.5 py-0.5 font-mono text-xs text-slate-700 dark:text-slate-200"
              >
                {tech} {version}
              </span>
            ))}
          {mdxMeta && (
            <span className="text-xs text-slate-600 dark:text-slate-400">
              {mdxMeta.reviewedAt === null
                ? 'Automated-qualified · Human review pending'
                : `Last reviewed ${mdxMeta.reviewedAt}`}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] text-slate-950 sm:text-[2.35rem] dark:text-white">
          {heroTitle}
        </h1>
        {heroSubtitle && (
          <p className="mt-3 max-w-[70ch] text-base leading-[1.6] text-slate-700 dark:text-slate-300">
            {heroSubtitle}
          </p>
        )}

        {!mdxMeta && authored && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href={`/workspace?lesson=${encodeURIComponent(lessonId)}&mode=practice`}
              className="liquid-glass-btn-primary inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
            >
              <Play size={13} aria-hidden="true" />
              Open interactive lab
            </Link>
          </div>
        )}
      </header>

      {(authored || mdxMeta) && <CurriculumContext lesson={lesson} catalog={accessCatalog} />}
      {(authored || mdxMeta) && <TrackConceptLab trackId={lesson.trackId} lessonId={lesson.id} />}

      {!authored && !mdxMeta ? (
        <div className="liquid-glass-card mt-6 space-y-5 rounded-[24px] p-6">
          <DocNotice>
            <strong>
              {staged ? 'Authored draft — not published.' : 'Planned lesson — not published.'}
            </strong>{' '}
            {staged
              ? 'The tutorial and its practice sources have been written, but their full runtime, editorial and accessibility qualification is still pending. This lesson is not yet available or completable.'
              : 'This topic is part of the planned curriculum and does not yet have a reviewed tutorial or runnable release-qualified lab.'}
          </DocNotice>
          <p className="text-base leading-[1.7] text-slate-700 dark:text-slate-300">
            {staged
              ? 'The manuscript is tracked in the course development roadmap. Until release checks pass, use the official documentation below and choose an available lesson from the published curriculum.'
              : 'For now, use the module context and the official documentation. This topic will be updated once its examples, exercises and editorial checks are complete.'}
          </p>
          <a
            href={lesson.referenceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold glass-accent-text"
          >
            <span>Read official documentation</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      ) : mdxMeta ? (
        <LessonExperienceShell
          lessonId={lessonId}
          lessonTitle={mdxMeta.title}
          estimatedMinutes={mdxMeta.estimatedMinutes}
          edition="guided"
        >
          {mdxMeta.reviewedAt === null && (
            <div className="mb-5">
              <DocNotice>
                <strong>Automated-qualified release.</strong> Instructor runtime, build and browser checks passed for this release candidate. Independent human editorial and accessibility review, including screen-reader review, is pending. Course completion is self-assessed, not a certification.
              </DocNotice>
            </div>
          )}
          <article aria-label="Guided lesson" className="max-w-none">
            <LessonArticle lessonId={lessonId} />
            {localRubric && <LocalLessonCompletion lessonId={lessonId} rubric={localRubric} />}
          </article>
        </LessonExperienceShell>
      ) : authored ? (
        <LessonExperienceShell
          lessonId={lessonId}
          lessonTitle={authored.headline}
          estimatedMinutes={authored.estMinutes}
          edition="guided"
        >
          <div data-lesson-flow className="min-w-0">
            <DocSection id="problem" title="The problem we are solving">
              <p className="text-base leading-[1.72] text-slate-800 dark:text-slate-200">
                {authored.problem}
              </p>
            </DocSection>

            <DocSection id="objectives" title="What you will learn">
              <ul className="list-disc space-y-2.5 pl-6 text-base leading-[1.72] text-slate-800 marker:text-[var(--accent)] dark:text-slate-200">
                {authored.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </DocSection>

            <DocSection id="mental-model" title="Build the mental model">
              <p className="text-base leading-[1.72] text-slate-800 dark:text-slate-200">
                {authored.mentalSummary}
              </p>
              <ol className="grid gap-3 sm:grid-cols-2">
                {authored.mentalFlow.map((step, idx) => (
                  <li key={idx} className="liquid-glass-card rounded-[20px] p-4">
                    <span className="glass-accent-pill px-2.5 py-0.5 font-mono text-xs font-bold">
                      Step {idx + 1}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-slate-950 dark:text-white">
                      {step.label}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-700 dark:text-slate-300">
                      {step.caption}
                    </p>
                  </li>
                ))}
              </ol>
            </DocSection>

            <DocSection id="predict" title="Predict before you run">
              <p className="text-base leading-[1.72] text-slate-800 dark:text-slate-200">
                {authored.predictFirst.prompt}
              </p>
              <details className="liquid-glass-card rounded-[20px] p-4">
                <summary className="cursor-pointer text-base font-semibold text-slate-900 dark:text-slate-100">
                  Reveal and explain the answer
                </summary>
                <p className="mt-3 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
                  {authored.predictFirst.answer}
                </p>
              </details>
            </DocSection>

            <DocSection id="steps" title="Guided implementation: step by step">
              <p className="text-base leading-[1.72] text-slate-800 dark:text-slate-200">
                Each step specifies a real file, an action and an expected outcome. Open the interactive lab to execute browser-supported code; server and database examples require their corresponding local environments.
              </p>
              {authored.steps.map((step, index) => (
                <article
                  key={step.id}
                  className="liquid-glass-card rounded-[22px] p-4 sm:p-5"
                >
                  <h3 className="text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-2 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
                    {step.copy}
                  </p>
                  <InlineCodePlayground code={step.code} file={step.file} />
                  <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-2.5 text-sm leading-[1.65] text-slate-800 sm:text-[15px] dark:border-emerald-400/25 dark:text-slate-200">
                    <strong>Expected result:</strong> {step.expected}
                  </p>
                </article>
              ))}
            </DocSection>

            <DocSection id="quiz" title="Knowledge check">
              <p className="text-base font-semibold leading-[1.65] text-slate-950 dark:text-white">
                {authored.quiz.question}
              </p>
              <ol
                type="A"
                className="list-[upper-alpha] space-y-2 pl-6 text-base leading-[1.7] text-slate-800 dark:text-slate-200"
              >
                {authored.quiz.choices.map((option) => (
                  <li key={option}>{option}</li>
                ))}
              </ol>
              <details className="liquid-glass-card rounded-[20px] p-4">
                <summary className="cursor-pointer text-base font-semibold text-slate-900 dark:text-slate-100">
                  Reveal the correct answer and explanation
                </summary>
                <p className="mt-3 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
                  <strong>Correct option:</strong> {String.fromCharCode(65 + authored.quiz.answer)}.{' '}
                  {authored.quiz.explanation}
                </p>
                <p className="mt-2 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
                  <strong>Misconception:</strong> {authored.quiz.misconception.claim}
                </p>
                <p className="mt-1 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
                  {authored.quiz.misconception.correction}
                </p>
              </details>
            </DocSection>

            <DocSection
              id="challenge"
              title={`Hands-on challenge: ${authored.challenge.title}`}
            >
              <p className="text-base leading-[1.72] text-slate-800 dark:text-slate-200">
                {authored.challenge.description}
              </p>
              <InlineCodePlayground
                code={authored.challenge.starterCode}
                file="challenge-starter.tsx"
              />
              <p className="text-base font-semibold text-slate-950 dark:text-white">
                Completion rubric
              </p>
              <ul className="list-disc space-y-2 pl-6 text-base leading-[1.7] text-slate-800 marker:text-[var(--accent)] dark:text-slate-200">
                {authored.challenge.rubric.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <details className="liquid-glass-card rounded-[20px] p-4">
                <summary className="cursor-pointer text-base font-semibold text-slate-900 dark:text-slate-100">
                  Show hint
                </summary>
                <p className="mt-3 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
                  {authored.challenge.hint}
                </p>
              </details>
              <details className="liquid-glass-card rounded-[20px] p-4">
                <summary className="cursor-pointer text-base font-semibold text-slate-900 dark:text-slate-100">
                  Show worked solution
                </summary>
                <InlineCodePlayground code={authored.challenge.solution} file="solution.tsx" />
              </details>
              <p className="text-xs leading-6 text-slate-600 sm:text-[13px] dark:text-slate-400">
                This article does not automatically grade code. Use the interactive workspace for the current self-assessed lesson completion gate.
              </p>
            </DocSection>

            <DocSection id="bug-hunt" title={`Bug hunt: ${authored.bugHunt.title}`}>
              <p className="text-base leading-[1.72] text-slate-800 dark:text-slate-200">
                <strong>Symptom:</strong> {authored.bugHunt.symptom}
              </p>
              <InlineCodePlayground
                code={authored.bugHunt.buggyCode}
                file="buggy-example.ts"
              />
              <details className="liquid-glass-card rounded-[20px] p-4">
                <summary className="cursor-pointer text-base font-semibold text-slate-900 dark:text-slate-100">
                  Show diagnosis and repair
                </summary>
                <p className="mt-3 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
                  {authored.bugHunt.diagnosis}
                </p>
                <p className="mt-2 text-base leading-[1.7] text-slate-800 dark:text-slate-200">
                  {authored.bugHunt.fixNote}
                </p>
              </details>
            </DocSection>

            <DocSection id="reflect" title="Reflect and review">
              <p className="text-base leading-[1.72] text-slate-800 dark:text-slate-200">
                {authored.reflection}
              </p>
            </DocSection>

            <DocSection id="resources" title="Related references and official documentation">
              <ul className="list-disc space-y-2.5 pl-6 text-base leading-[1.7]">
                {authored.relatedReferenceIds.map((id) => (
                  <li key={id}>
                    <Link href={`/reference/${id}`} className="glass-accent-text hover:underline">
                      Reference: {id}
                    </Link>
                  </li>
                ))}
                {authored.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-accent-text hover:underline"
                    >
                      {source.label} (official)
                    </a>
                  </li>
                ))}
              </ul>
            </DocSection>

            <div className="mt-8">
              <Link
                href={`/workspace?lesson=${encodeURIComponent(lessonId)}&mode=practice`}
                className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-bold"
              >
                <Play size={14} aria-hidden="true" />
                Practice in the interactive workspace
              </Link>
            </div>
          </div>
        </LessonExperienceShell>
      ) : null}

      {(authored || mdxMeta) && <LessonNotebook key={lessonId} lessonId={lessonId} />}

      {(authored || mdxMeta) && (neighbors.previous || neighbors.next) && (
        <nav
          aria-label="Adjacent published lessons"
          className="mt-10 grid gap-3 border-t border-slate-900/[0.09] pt-6 sm:grid-cols-2 dark:border-white/[0.11]"
        >
          {neighbors.previous && (
            <Link
              rel="prev"
              href={`/learn/${neighbors.previous.id}`}
              className="liquid-glass-card group min-w-0 break-words rounded-[22px] p-4 hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)]"
            >
              <span className="inline-flex items-center gap-1 text-xs font-semibold glass-accent-text">
                <ArrowLeft size={13} aria-hidden="true" />
                Previous available lesson
              </span>
              <span className="mt-2 block text-[15px] font-bold text-slate-900 dark:text-slate-100">
                {neighbors.previous.title}
              </span>
            </Link>
          )}
          {neighbors.next && (
            <Link
              rel="next"
              href={`/learn/${neighbors.next.id}`}
              className="liquid-glass-card group min-w-0 break-words rounded-[22px] p-4 hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)] sm:col-start-2 sm:text-right"
            >
              <span className="inline-flex items-center gap-1 text-xs font-semibold glass-accent-text sm:flex-row-reverse">
                <ArrowRight size={13} aria-hidden="true" />
                Next available lesson
              </span>
              <span className="mt-2 block text-[15px] font-bold text-slate-900 dark:text-slate-100">
                {neighbors.next.title}
              </span>
            </Link>
          )}
        </nav>
      )}

      {(authored || mdxMeta) && (
        <CurriculumContinuation lesson={lesson} catalog={accessCatalog} boundaryOnly />
      )}
    </DocShell>
  );
}
