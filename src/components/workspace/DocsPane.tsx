'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bug,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Eye,
  FileText,
  Flag,
  Lightbulb,
  Play,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
  XCircle,
} from 'lucide-react';
import {
  AUTHORED_LESSONS,
  AUTHORED_LESSON_IDS,
  AUTHORED_REFERENCES,
  findAuthoredReference,
} from '@/lib/academy/authored-content';
import {
  CAPSTONE_MILESTONES,
  MASTER_DOCUMENTS,
  TRACK_GROUPS,
  lessonMap,
  moduleMap,
  referenceMap,
  summary,
  trackMap,
} from '@/lib/academy/curriculum';
import { MDX_METADATA } from '@/lib/academy/published';
import { useAcademy } from '@/lib/academy/store';
import { useAcademyUI } from '@/lib/academy/ui-store';
import type { AuthoredLesson, CurriculumLesson, ReferenceSubject } from '@/lib/academy/types';
import {
  useWorkspaceCatalog,
  useWorkspaceCourse,
  useWorkspaceLessonNavigation,
} from './WorkspaceCourseContext';
import {
  LifecycleVisualizer,
  PipelineVisualizer,
  StateFlowVisualizer,
} from './visualizers';

/* ------------------------------------------------------------------ */
/* Shared Liquid Glass UI primitives                                   */
/* ------------------------------------------------------------------ */

function CodeCard({
  code,
  file,
  loadLessonId,
  onJumpStep,
}: {
  code: string;
  file: string;
  loadLessonId?: string;
  onJumpStep?: () => void;
}) {
  const loadSnippet = useAcademy((s) => s.loadSnippet);
  const showToast = useAcademy((s) => s.showToast);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      showToast('Clipboard unavailable', 'error');
    }
  };

  return (
    <div className="liquid-glass-code my-3 overflow-hidden rounded-2xl">
      <div className="flex items-center gap-2 border-b border-white/[0.08] bg-white/[0.03] px-3.5 py-2">
        <span className="truncate font-mono text-[11px] font-medium text-slate-300">{file}</span>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {onJumpStep && (
            <button
              type="button"
              onClick={onJumpStep}
              className="flex cursor-pointer items-center gap-1 rounded-full border border-indigo-400/35 bg-indigo-400/15 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-200 transition-colors hover:bg-indigo-400/25"
            >
              <Play className="h-2.5 w-2.5" aria-hidden="true" />
              Step
            </button>
          )}
          {loadLessonId && (
            <button
              type="button"
              onClick={() => loadSnippet(code, file, loadLessonId)}
              className="flex cursor-pointer items-center gap-1 rounded-full border border-sky-400/35 bg-sky-400/15 px-2.5 py-0.5 text-[10px] font-semibold text-sky-200 transition-colors hover:bg-sky-400/25"
            >
              Load in Editor
              <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={copy}
            className="flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium text-slate-200 transition-colors hover:bg-white/[0.12]"
          >
            {copied ? (
              <Check className="h-2.5 w-2.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-2.5 w-2.5" aria-hidden="true" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre className="max-h-60 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Callout({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warn' | 'tip';
  title: string;
  children: React.ReactNode;
}) {
  const styles =
    tone === 'warn'
      ? 'border-amber-500/30 bg-amber-500/[0.09] text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/[0.1] dark:text-amber-100'
      : tone === 'tip'
        ? 'border-emerald-500/30 bg-emerald-500/[0.09] text-emerald-950 dark:border-emerald-400/30 dark:bg-emerald-400/[0.1] dark:text-emerald-100'
        : 'border-[var(--accent-soft-border)] bg-[var(--accent-soft)] text-slate-800 dark:text-slate-100';
  const iconTone =
    tone === 'warn'
      ? 'text-amber-600 dark:text-amber-400'
      : tone === 'tip'
        ? 'text-emerald-600 dark:text-emerald-400'
        : 'text-[var(--accent)]';
  const Icon = tone === 'warn' ? TriangleAlert : tone === 'tip' ? Lightbulb : Sparkles;

  return (
    <div
      className={`my-4 flex gap-3 rounded-2xl border p-4 text-xs leading-relaxed backdrop-blur-md ${styles}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconTone}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="font-bold">{title}</div>
        <div className="mt-1 opacity-90">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View 1: Overview                                                    */
/* ------------------------------------------------------------------ */

function OverviewView() {
  const selectLesson = useWorkspaceLessonNavigation();
  const { coverage } = useWorkspaceCourse();
  const selectReference = useAcademy((s) => s.selectReference);
  const setActiveView = useAcademy((s) => s.setActiveView);
  const setSidebarTab = useAcademy((s) => s.setSidebarTab);

  return (
    <div className="space-y-6 pb-16">
      <div>
        <div className="glass-accent-text text-[10px] font-bold uppercase tracking-[0.2em]">
          FULL-STACK ENGINEERING ACADEMY · COURSE V1
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Full-stack engineering learning path
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          A content-first, decision-driven engineering academy modeled around explicit mental models, runnable labs, bug hunts, and a separate API reference encyclopedia.
        </p>
      </div>

      {/* Scope metrics */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { value: summary.tracks, label: 'Learning tracks' },
          { value: summary.modules, label: 'Structured modules' },
          { value: coverage.available, label: 'Available lesson topics' },
          { value: summary.referenceSubjects, label: 'Indexed reference subjects' },
        ].map((item) => (
          <div key={item.label} className="liquid-glass-card rounded-2xl p-4">
            <div className="glass-accent-text font-mono text-2xl font-extrabold tabular-nums">
              {item.value}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      <Callout tone="info" title="All course topics available">
        {coverage.guided} guided lessons and {coverage.reading} independent-study lessons. Guided completion requires the existing assessment checks; independent-study marks record personal learning.{' '}
        <Link href="/learn" className="glass-accent-text font-semibold underline">
          Browse the complete course
        </Link>{' '}
        or{' '}
        <Link href="/learn/reading/supplements" className="glass-accent-text font-semibold underline">
          open supplementary practice
        </Link>
        .
      </Callout>

      {/* 8 Track Groups */}
      <section>
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          How the course is organized
        </h2>
        <div className="liquid-glass-card mt-2.5 overflow-hidden rounded-2xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-900/[0.08] bg-slate-900/[0.03] text-[10px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-400">
              <tr>
                <th className="px-3.5 py-2.5">Track group</th>
                <th className="px-3.5 py-2.5">Main subjects</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/[0.06] dark:divide-white/[0.06]">
              {TRACK_GROUPS.map((grp) => (
                <tr key={grp.id}>
                  <td className="px-3.5 py-2.5 align-top font-semibold text-slate-800 dark:text-slate-100">
                    {grp.name}
                    <div className="mt-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      Tracks {grp.trackIds[0]}–{grp.trackIds[grp.trackIds.length - 1]}
                    </div>
                  </td>
                  <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                    {grp.subjects}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4 Sample Lessons */}
      <section>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Interactive practice workspace
          </h2>
          <button
            type="button"
            onClick={() => setActiveView('arena')}
            className="cursor-pointer text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-300"
          >
            Open Bug Hunt Arena →
          </button>
        </div>
        <div className="mt-2.5 grid gap-2.5">
          {AUTHORED_LESSON_IDS.map((id) => {
            const lesson = AUTHORED_LESSONS[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectLesson(id)}
                className="liquid-glass-card group cursor-pointer rounded-2xl p-4 text-left hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="glass-accent-text font-mono text-[10px] font-bold">
                    {lesson.id} · {lesson.level}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/[0.11] px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/[0.12] dark:text-emerald-300">
                    Interactive sample
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                  {lesson.headline}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {lesson.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Reference Highlights */}
      <section>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Reference library highlights
          </h2>
          <button
            type="button"
            onClick={() => setSidebarTab('reference')}
            className="glass-accent-text cursor-pointer text-[11px] font-semibold hover:underline"
          >
            Browse 303 subjects →
          </button>
        </div>
        <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
          {AUTHORED_REFERENCES.slice(0, 8).map((ref) => {
            const indexEntry = referenceMap.get(ref.id) ?? {
              id: ref.id,
              category: ref.matchCategories[0],
              title: ref.matchTitles[0],
            };
            return (
              <button
                key={ref.id}
                type="button"
                onClick={() => selectReference(indexEntry.id)}
                className="liquid-glass-card cursor-pointer rounded-2xl p-3.5 text-left hover:-translate-y-0.5"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  {ref.category}
                </div>
                <div className="mt-1 text-xs font-bold text-slate-900 dark:text-slate-100">
                  {ref.heading}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Master Documents */}
      <section>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Additional specification documents
          </h2>
          <button
            type="button"
            onClick={() => setActiveView('capstone')}
            className="cursor-pointer text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
          >
            View 13 Capstone Milestones →
          </button>
        </div>
        <div className="mt-2.5 grid gap-2.5">
          {MASTER_DOCUMENTS.map((doc) => (
            <div key={doc.id} className="liquid-glass-card rounded-2xl p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  {doc.title}
                </div>
                <code className="liquid-glass-inset shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:text-slate-300">
                  {doc.fileName}
                </code>
              </div>
              <div className="mt-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
                {doc.scope}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                {doc.summary}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View 2: Authored Lesson (Full 10-Stage Pedagogy)                    */
/* ------------------------------------------------------------------ */

function AuthoredLessonView({ lesson }: { lesson: AuthoredLesson }) {
  const catalogEntry = lessonMap.get(lesson.id);
  const progress = useAcademy((s) => s.progress);
  const seek = useAcademy((s) => s.seek);
  const play = useAcademy((s) => s.play);
  const applyStep = useAcademy((s) => s.applyStep);
  const loadSnippet = useAcademy((s) => s.loadSnippet);
  const markQuizPassed = useAcademy((s) => s.markQuizPassed);
  const toggleRubricItem = useAcademy((s) => s.toggleRubricItem);
  const setReflection = useAcademy((s) => s.setReflection);
  const markLessonComplete = useAcademy((s) => s.markLessonComplete);
  const selectLesson = useAcademy((s) => s.selectLesson);
  const selectReference = useAcademy((s) => s.selectReference);

  const [pickedQuiz, setPickedQuiz] = useState<number | null>(null);
  const [predictOpen, setPredictOpen] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);

  const quizPassed = Boolean(progress.quizzes[lesson.id]);
  const checkedIndices = progress.rubrics[lesson.id] ?? [];
  const allRubricChecked = lesson.challenge.rubric.every((_, i) => checkedIndices.includes(i));
  const completed = Boolean(progress.complete[lesson.id]);

  const idx = AUTHORED_LESSON_IDS.indexOf(lesson.id as (typeof AUTHORED_LESSON_IDS)[number]);
  const prevId =
    AUTHORED_LESSON_IDS[(idx + AUTHORED_LESSON_IDS.length - 1) % AUTHORED_LESSON_IDS.length];
  const nextId = AUTHORED_LESSON_IDS[(idx + 1) % AUTHORED_LESSON_IDS.length];

  return (
    <div className="space-y-6 pb-16">
      {/* Hero */}
      <div className="border-b border-slate-900/[0.08] pb-5 dark:border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em]">
          <span className="glass-accent-text">{catalogEntry?.track}</span>
          <span className="text-slate-400">/</span>
          <span className="text-slate-500 dark:text-slate-400">{catalogEntry?.module}</span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          {lesson.headline}
        </h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          {lesson.subtitle}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>{lesson.estMinutes} min estimate</span>
          <span>·</span>
          <span>{lesson.level}</span>
          <span>·</span>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/[0.11] px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/[0.12] dark:text-emerald-300">
            {lesson.stackBadge}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              seek(0);
              useAcademy.getState().setMobileTab('editor');
              play();
            }}
            className="liquid-glass-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Play timeline walkthrough
          </button>
        </div>
      </div>

      {/* Learning outcomes */}
      <section className="liquid-glass-card rounded-2xl p-4">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
          What you&apos;ll learn
        </h2>
        <ul className="mt-2.5 space-y-2">
          {lesson.objectives.map((obj) => (
            <li
              key={obj}
              className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
            >
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 1. The problem we're solving */}
      <section>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          The problem we&apos;re solving
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
          {lesson.problem}
        </p>
      </section>

      {/* 2. Mental model + visualizers */}
      <section className="space-y-3.5">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          The mental model
        </h2>
        <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
          {lesson.mentalSummary}
        </p>
        <PipelineVisualizer title="Causal execution flow" steps={lesson.mentalFlow} />
        {lesson.showStateFlowVisualizer && <StateFlowVisualizer />}
        {lesson.showLifecycleVisualizer && <LifecycleVisualizer />}
      </section>

      {/* 3. Predict first */}
      <section className="rounded-2xl border border-indigo-500/25 bg-indigo-500/[0.07] p-4 backdrop-blur-md dark:border-indigo-400/25 dark:bg-indigo-400/[0.09]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-700 dark:text-indigo-300">
            Predict first
          </span>
          <button
            type="button"
            onClick={() => setPredictOpen(!predictOpen)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/[0.1] px-2.5 py-1 text-[11px] font-semibold text-indigo-700 transition-colors hover:bg-indigo-500/[0.18] dark:border-indigo-400/30 dark:bg-indigo-400/[0.12] dark:text-indigo-200"
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            {predictOpen ? 'Hide reasoning' : 'Check prediction'}
          </button>
        </div>
        <p className="mt-2 text-xs font-medium leading-relaxed text-slate-800 dark:text-slate-100">
          {lesson.predictFirst.prompt}
        </p>
        {predictOpen && (
          <p className="mt-2.5 border-t border-indigo-500/20 pt-2.5 text-xs leading-relaxed text-slate-700 dark:border-indigo-400/20 dark:text-slate-200">
            {lesson.predictFirst.answer}
          </p>
        )}
      </section>

      {/* 4. Step-by-step implementation */}
      <section>
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Step-by-step implementation
        </h2>
        <div className="mt-3 space-y-5 border-l-2 border-[var(--accent-soft-border)] pl-4">
          {lesson.steps.map((step, i) => (
            <div key={step.id} className="relative">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Step {i + 1} · {step.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {step.copy}
              </p>
              <CodeCard
                code={step.code}
                file={step.file}
                loadLessonId={lesson.id}
                onJumpStep={() => {
                  applyStep(step.id);
                  useAcademy.getState().setMobileTab('editor');
                }}
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-200">Expected:</strong>{' '}
                {step.expected}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Knowledge check */}
      <section className="liquid-glass-card rounded-2xl p-4">
        <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">
          Knowledge check
        </div>
        <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
          {lesson.quiz.question}
        </h3>
        <div className="mt-3 grid gap-2">
          {lesson.quiz.choices.map((choice, i) => {
            const isPicked = pickedQuiz === i || (quizPassed && i === lesson.quiz.answer);
            const isCorrect = i === lesson.quiz.answer;
            return (
              <button
                key={choice}
                type="button"
                onClick={() => {
                  setPickedQuiz(i);
                  if (i === lesson.quiz.answer) {
                    const alreadyPassed = Boolean(useAcademy.getState().progress.quizzes[lesson.id]);
                    markQuizPassed(lesson.id);
                    if (!alreadyPassed) {
                      useAcademyUI.getState().recordStudyAction('Knowledge check passed');
                    }
                  }
                }}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-all ${
                  isPicked && isCorrect
                    ? 'border-emerald-500/45 bg-emerald-500/[0.12] text-emerald-900 dark:border-emerald-400/45 dark:bg-emerald-400/[0.14] dark:text-emerald-200'
                    : isPicked && !isCorrect
                      ? 'border-rose-500/45 bg-rose-500/[0.11] text-rose-800 dark:border-rose-400/45 dark:bg-rose-400/[0.14] dark:text-rose-200'
                      : 'border-slate-900/[0.08] bg-slate-900/[0.03] text-slate-700 hover:border-indigo-500/35 hover:bg-indigo-500/[0.05] dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-indigo-400/35'
                }`}
              >
                <span className="font-mono text-[10px] font-bold">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{choice}</span>
                {isPicked && isCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                )}
                {isPicked && !isCorrect && (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {(quizPassed || pickedQuiz !== null) && (
          <div className="mt-3 border-t border-slate-900/[0.08] pt-2.5 text-xs leading-relaxed text-slate-600 dark:border-white/[0.08] dark:text-slate-300">
            {quizPassed || pickedQuiz === lesson.quiz.answer ? (
              <p>
                <strong className="text-emerald-600 dark:text-emerald-300">Correct. </strong>
                {lesson.quiz.explanation}
              </p>
            ) : (
              <p className="text-rose-600 dark:text-rose-300">
                Not quite — review the mental model above and try another option.
              </p>
            )}
          </div>
        )}

        <div className="liquid-glass-inset mt-3 rounded-xl p-3 text-[11px]">
          <div className="font-bold text-slate-800 dark:text-slate-100">
            Common misconception: {lesson.quiz.misconception.claim}
          </div>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            {lesson.quiz.misconception.correction}
          </p>
        </div>
      </section>

      {/* 6. Guided challenge */}
      <section className="liquid-glass-card rounded-2xl p-4">
        <div className="glass-accent-text text-[10px] font-bold uppercase tracking-[0.16em]">
          Guided challenge (self-assessed)
        </div>
        <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
          {lesson.challenge.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {lesson.challenge.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              loadSnippet(lesson.challenge.starterCode, `${lesson.id} starter`, lesson.id)
            }
            className="glass-accent-pill cursor-pointer px-3 py-1.5 text-[11px] font-semibold transition-transform active:scale-95"
          >
            Load starter into editor
          </button>
          <button
            type="button"
            onClick={() => setHintOpen(!hintOpen)}
            className="liquid-glass-btn-secondary cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold"
          >
            {hintOpen ? 'Hide hint' : 'Show hint'}
          </button>
          <button
            type="button"
            onClick={() => setSolutionOpen(!solutionOpen)}
            className="liquid-glass-btn-secondary cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold"
          >
            {solutionOpen ? 'Hide model solution' : 'Show model solution'}
          </button>
        </div>

        {hintOpen && (
          <Callout tone="tip" title="Hint">
            {lesson.challenge.hint}
          </Callout>
        )}

        {solutionOpen && (
          <CodeCard
            code={lesson.challenge.solution}
            file="model-solution.tsx"
            loadLessonId={lesson.id}
          />
        )}

        <div className="mt-4">
          <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
            Self-assessed rubric
          </div>
          <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
            Honest self-check only; automated CLI grading will run in downloadable starter repos.
          </p>
          <div className="mt-2.5 space-y-2">
            {lesson.challenge.rubric.map((item, i) => (
              <label
                key={item}
                className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200"
              >
                <input
                  type="checkbox"
                  checked={checkedIndices.includes(i)}
                  onChange={() => toggleRubricItem(lesson.id, i)}
                  className="mt-0.5 h-3.5 w-3.5 rounded accent-[var(--accent)]"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Bug Hunt */}
      <section className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.08] p-4 backdrop-blur-md dark:border-amber-400/25 dark:bg-amber-400/[0.09]">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-300">
          <Bug className="h-3.5 w-3.5" aria-hidden="true" />
          Bug Hunt
        </div>
        <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
          {lesson.bugHunt.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
          {lesson.bugHunt.symptom}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              loadSnippet(lesson.bugHunt.buggyCode, `${lesson.id} bug hunt`, lesson.id)
            }
            className="cursor-pointer rounded-full border border-amber-500/35 bg-amber-500/[0.15] px-3 py-1.5 text-[11px] font-semibold text-amber-900 transition-colors hover:bg-amber-500/[0.24] dark:border-amber-400/35 dark:bg-amber-400/[0.16] dark:text-amber-200"
          >
            Load defect into editor
          </button>
          <button
            type="button"
            onClick={() => setBugOpen(!bugOpen)}
            className="liquid-glass-btn-secondary cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold"
          >
            {bugOpen ? 'Hide diagnosis' : 'Reveal diagnosis'}
          </button>
        </div>

        {bugOpen && (
          <div className="mt-3 border-t border-amber-500/25 pt-2.5 text-xs leading-relaxed text-slate-800 dark:border-amber-400/25 dark:text-slate-200">
            <strong>What went wrong: </strong>
            {lesson.bugHunt.diagnosis}
            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
              {lesson.bugHunt.fixNote}
            </p>
          </div>
        )}
      </section>

      {/* 8. Reflection */}
      <section>
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Reflection</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {lesson.reflection}
        </p>
        <textarea
          rows={3}
          value={progress.reflections[lesson.id] ?? ''}
          onChange={(e) => setReflection(lesson.id, e.target.value)}
          placeholder="Write your reasoning—what changed, why it is safer, and when you wouldn't use it..."
          aria-label="Lesson reflection"
          className="liquid-glass-input mt-2.5 w-full rounded-2xl p-3 text-xs leading-relaxed"
        />
      </section>

      {/* 9. Official references */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          References &amp; related encyclopedia entries
        </h2>
        <div className="grid gap-1.5">
          {lesson.sources.map((src) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass-card flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100"
            >
              <span>{src.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </a>
          ))}
        </div>

        {lesson.relatedReferenceIds.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {lesson.relatedReferenceIds.map((refId) => {
              const r = referenceMap.get(refId);
              if (!r) return null;
              return (
                <button
                  key={refId}
                  type="button"
                  onClick={() => selectReference(refId)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/[0.1] px-3 py-1 text-[11px] font-semibold text-indigo-700 transition-colors hover:bg-indigo-500/[0.18] dark:border-indigo-400/30 dark:bg-indigo-400/[0.12] dark:text-indigo-200"
                >
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  Ref: {r.title}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 10. Completion gate */}
      <section className="liquid-glass-card rounded-2xl p-4">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
          Completion gate
        </h3>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {completed
            ? 'Marked complete in this browser preview.'
            : quizPassed && allRubricChecked
              ? 'Knowledge check passed and rubric self-assessed. Ready to mark this sample complete.'
              : 'Pass the knowledge check and check every rubric item before marking complete.'}
        </p>
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={!quizPassed || !allRubricChecked || completed}
            onClick={() => {
              markLessonComplete(lesson.id);
              useAcademyUI.getState().recordStudyAction(`Completed ${lesson.id}`);
            }}
            className="liquid-glass-btn-primary cursor-pointer rounded-full px-4 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            {completed ? '✓ Sample lesson complete' : 'Mark sample lesson complete'}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => selectLesson(prevId)}
              className="liquid-glass-btn-secondary cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold"
            >
              ← Prev sample
            </button>
            <button
              type="button"
              onClick={() => selectLesson(nextId)}
              className="liquid-glass-btn-secondary cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold"
            >
              Next sample →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View 3: Reading / Published / Planned Topic                         */
/* ------------------------------------------------------------------ */

function PlannedLessonView({ entry }: { entry: CurriculumLesson }) {
  const { access } = useWorkspaceCatalog();
  const selectLesson = useWorkspaceLessonNavigation();
  const setActiveView = useAcademy((s) => s.setActiveView);
  const mod = moduleMap.get(entry.moduleId);
  const track = trackMap.get(entry.trackId);
  const published = MDX_METADATA.get(entry.id);

  if (access.get(entry.id) === 'reading') {
    return (
      <article className="space-y-5 pb-16">
        <div className="liquid-glass-card rounded-[24px] p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-300">
            {entry.track} / {entry.module} · Independent study
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            {entry.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Read the complete authored article, try the supplementary exercise, review the written assessment and mark it studied.
          </p>
          <div className="mt-5">
            <Link
              href={`/learn/${entry.id}`}
              className="liquid-glass-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              Open full reading lesson
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  if (published) {
    return (
      <article className="space-y-5 pb-16">
        <div className="liquid-glass-card rounded-[24px] p-6">
          <p className="glass-accent-text text-[11px] font-bold uppercase tracking-[0.14em]">
            {entry.track} / {entry.module}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            {published.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {published.description}
          </p>
          <p className="mt-2 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
            {published.estimatedMinutes} min · Local hands-on lab
          </p>
          <div className="mt-5">
            <Link
              href={`/learn/${entry.id}`}
              className="liquid-glass-btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              Open full lesson
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Read the guided article, run the Node.js exercise locally and record your progress there.
          </p>
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-5 pb-16">
      <div>
        <div className="glass-accent-text text-[10px] font-bold uppercase tracking-[0.18em]">
          {entry.track} / {entry.module}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          {entry.title}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Syllabus ID {entry.id} · Type: {entry.type} · Target {entry.estimatedMinutes} min · Level:{' '}
          {entry.level}
        </p>
      </div>

      <Callout tone="warn" title="Planned topic — not yet authored">
        This topic is locked into the v1.1 curriculum catalog ({summary.plannedLessons} topics across {summary.tracks} tracks), but its full tutorial body, runnable lab fixtures, quizzes, and tests have not been authored yet. Planned topics cannot be marked complete.
      </Callout>

      <div className="liquid-glass-card rounded-2xl p-4">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Module &amp; track outcome
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
          {mod?.outcome ?? track?.outcome}
        </p>
        <a
          href={entry.referenceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-accent-text mt-3 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
        >
          Canonical documentation <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => selectLesson('06.01.01')}
          className="liquid-glass-btn-primary cursor-pointer rounded-full px-4 py-2 text-xs font-semibold"
        >
          Open authored JSX sample (06.01.01)
        </button>
        <button
          type="button"
          onClick={() => setActiveView('overview')}
          className="liquid-glass-btn-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-semibold"
        >
          Curriculum overview
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View 4: Reference Encyclopedia                                      */
/* ------------------------------------------------------------------ */

function ReferenceView({ subject }: { subject: ReferenceSubject }) {
  const selectLesson = useAcademy((s) => s.selectLesson);
  const setActiveView = useAcademy((s) => s.setActiveView);
  const authored = findAuthoredReference(subject.category, subject.title);

  return (
    <div className="space-y-5 pb-16">
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
          REFERENCE ENCYCLOPEDIA / {subject.category}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          {authored ? authored.heading : subject.title}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Subject ID: <code>{subject.id}</code> ·{' '}
          {authored
            ? `${authored.majorVersion} · ${authored.status}`
            : 'Indexed subject (body not yet authored)'}
        </p>
      </div>

      {authored ? (
        <>
          <section className="liquid-glass-card rounded-2xl p-4">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              At a glance
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {authored.summary}
            </p>
          </section>

          <section>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Syntax</h2>
            <CodeCard code={authored.syntax} file={`${subject.slug}.${authored.lang}`} />
          </section>

          <section className="liquid-glass-card rounded-2xl p-4 text-xs leading-relaxed">
            <div>
              <strong className="text-slate-900 dark:text-slate-100">Parameters: </strong>
              <span className="text-slate-600 dark:text-slate-300">{authored.parameters}</span>
            </div>
            <div className="mt-2">
              <strong className="text-slate-900 dark:text-slate-100">Return values: </strong>
              <span className="text-slate-600 dark:text-slate-300">{authored.returns}</span>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Minimal example
            </h2>
            <CodeCard code={authored.minimalExample} file={`minimal.${authored.lang}`} />
            <h2 className="mt-4 text-sm font-bold text-slate-900 dark:text-slate-100">
              Production example
            </h2>
            <CodeCard code={authored.productionExample} file={`production.${authored.lang}`} />
          </section>

          <Callout tone="warn" title="Common mistakes">
            <ul className="list-disc space-y-1 pl-4">
              {authored.commonMistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </Callout>

          <Callout tone="info" title="Security & performance notes">
            <ul className="list-disc space-y-1 pl-4">
              {authored.securityPerformanceNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </Callout>

          {authored.relatedLessonIds.length > 0 && (
            <section>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Related tutorials
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {authored.relatedLessonIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectLesson(id)}
                    className="glass-accent-pill cursor-pointer px-3.5 py-1.5 text-xs font-semibold transition-transform active:scale-95"
                  >
                    Open Lesson {id} →
                  </button>
                ))}
              </div>
            </section>
          )}

          <a
            href={authored.canonicalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass-card flex items-center justify-between rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            <span>Official documentation</span>
            <ArrowUpRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </a>
        </>
      ) : (
        <>
          <Callout tone="warn" title="Indexed reference subject — body not yet authored">
            <strong>{subject.title}</strong> has a reserved permanent identifier in the 303-subject reference encyclopedia, but its full reference page still needs authoring and verification.
          </Callout>
          <div className="liquid-glass-card rounded-2xl p-4">
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
              Required 9-part reference format
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
              <li>Syntax &amp; version status</li>
              <li>Parameters &amp; defaults</li>
              <li>Return values &amp; errors</li>
              <li>Minimal working example</li>
              <li>Production example</li>
              <li>Common mistakes</li>
              <li>Security &amp; performance notes</li>
              <li>Related curriculum tutorials</li>
              <li>Official documentation link</li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setActiveView('overview')}
            className="liquid-glass-btn-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-semibold"
          >
            ← Back to overview
          </button>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View 5: Bug Hunt Arena                                              */
/* ------------------------------------------------------------------ */

function ArenaView() {
  const selectLesson = useAcademy((s) => s.selectLesson);
  const loadSnippet = useAcademy((s) => s.loadSnippet);

  return (
    <div className="space-y-5 pb-16">
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
          DEBUG PRACTICE ZONE
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          Bug Hunt Arena
        </h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          Reading docs teaches the rule. Diagnosing a failing symptom teaches when the rule matters. Four authored bug hunts are ready to inspect.
        </p>
      </div>

      <div className="space-y-3">
        {AUTHORED_LESSON_IDS.map((id) => {
          const l = AUTHORED_LESSONS[id];
          return (
            <article key={id} className="liquid-glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="glass-accent-text font-mono text-[10px] font-bold">
                  {id} · {l.level}
                </span>
                <ShieldAlert className="h-4 w-4 text-amber-500" aria-hidden="true" />
              </div>
              <h2 className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                {l.bugHunt.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {l.bugHunt.symptom}
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => loadSnippet(l.bugHunt.buggyCode, `${id} bug`, id)}
                  className="cursor-pointer rounded-full border border-amber-500/35 bg-amber-500/[0.14] px-3 py-1.5 text-[11px] font-semibold text-amber-900 transition-colors hover:bg-amber-500/[0.22] dark:border-amber-400/35 dark:bg-amber-400/[0.15] dark:text-amber-200"
                >
                  Load defect into editor
                </button>
                <button
                  type="button"
                  onClick={() => selectLesson(id)}
                  className="liquid-glass-btn-secondary cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-semibold"
                >
                  Investigate in lesson →
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View 6: Capstone & Teaching Standard                                */
/* ------------------------------------------------------------------ */

function CapstoneView() {
  return (
    <div className="space-y-5 pb-16">
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">
          PROGRESSIVE CAPSTONE PATH · COLLABSPACE
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          13 Milestones to a Production Platform
        </h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          Every milestone reinforces the tracks just studied—from requirements and ADR-001 through NestJS, Prisma, Supabase Auth, Redis/BullMQ, CI/CD, observability, load profiling, and enterprise readiness.
        </p>
      </div>

      <div className="space-y-3">
        {CAPSTONE_MILESTONES.map((m) => (
          <div key={m.number} className="liquid-glass-card rounded-2xl p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/[0.12] px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/[0.12] dark:text-emerald-300">
                Milestone {m.number}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {m.learningAreas}
              </span>
            </div>
            <h2 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
              {m.title}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              <strong className="text-slate-800 dark:text-slate-100">Build: </strong>
              {m.build}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              <strong className="text-slate-800 dark:text-slate-100">Verify: </strong>
              {m.verify}
            </p>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
              <strong>Bug hunt: </strong>
              {m.bugHunt}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main DocsPane                                                       */
/* ------------------------------------------------------------------ */

export default function DocsPane() {
  const activeView = useAcademy((s) => s.activeView);
  const setActiveView = useAcademy((s) => s.setActiveView);
  const selectedLessonId = useAcademy((s) => s.selectedLessonId);
  const selectedReferenceId = useAcademy((s) => s.selectedReferenceId);

  const authoredLesson = AUTHORED_LESSONS[selectedLessonId];
  const plannedLesson = lessonMap.get(selectedLessonId);
  const refSubject = referenceMap.get(selectedReferenceId);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Quick view switcher */}
      <div className="flex shrink-0 items-center gap-1 border-b border-slate-900/[0.08] bg-white/40 px-4 py-2 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.02]">
        {(
          [
            { id: 'overview', label: 'Overview', icon: Compass },
            { id: 'lesson', label: 'Lesson', icon: FileText },
            { id: 'arena', label: 'Bug Hunt', icon: Bug },
            { id: 'capstone', label: 'Capstone', icon: Flag },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                active
                  ? 'glass-accent-pill'
                  : 'text-slate-600 hover:bg-slate-900/[0.05] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable reading column */}
      <div
        key={`${activeView}:${selectedLessonId}:${selectedReferenceId}`}
        className="min-h-0 flex-1 overflow-y-auto px-5 pt-7 sm:px-8"
      >
        <div className="academy-reading mx-auto max-w-[760px]">
          {activeView === 'overview' && <OverviewView />}
          {activeView === 'arena' && <ArenaView />}
          {activeView === 'capstone' && <CapstoneView />}
          {activeView === 'reference' &&
            (refSubject ? <ReferenceView subject={refSubject} /> : <OverviewView />)}
          {activeView === 'lesson' &&
            (authoredLesson ? (
              <AuthoredLessonView key={authoredLesson.id} lesson={authoredLesson} />
            ) : plannedLesson ? (
              <PlannedLessonView key={plannedLesson.id} entry={plannedLesson} />
            ) : (
              <OverviewView />
            ))}
        </div>
      </div>
    </div>
  );
}
