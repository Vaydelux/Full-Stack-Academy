import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Code2, ExternalLink, Layers, Sparkles, Terminal } from 'lucide-react';
import { DocShell, CodeBlock } from '@/components/course/DocShell';
import { lessonsByModule, moduleMap } from '@/lib/academy/curriculum';

export const metadata: Metadata = {
  title: 'Practice Projects | Full-Stack Engineering Academy',
  description: 'Explore guided local engineering projects, testing scenarios and real HTTP workflows. Projects do not imply automatic grading.',
  robots: { index: false, follow: true },
};

const capstonePhases = [
  {
    id: '27.01',
    name: 'A · Web application',
    goal: 'Define the scope, design the interface and build the public and authenticated web journeys.',
    deliverable: 'A working web milestone with route, build and accessibility evidence.',
    check: 'Try one denied workspace action and document the observed result.',
  },
  {
    id: '27.02',
    name: 'B · API and data',
    goal: 'Design contracts, migrations, repositories, authentication and tenant authorization.',
    deliverable: 'Versioned schema, API examples, integration tests and an isolation matrix.',
    check: 'Try a foreign-tenant read or write and verify that it is denied using synthetic accounts.',
  },
  {
    id: '27.03',
    name: 'C · Integrated features',
    goal: 'Connect CRUD, uploads, queues, caching, live updates, search and audit.',
    deliverable: 'A reproducible end-to-end task journey with feature and recovery observations.',
    check: 'Interrupt one background effect, reconnect, and compare the authoritative data with derived views.',
  },
  {
    id: '27.04',
    name: 'D · Operations',
    goal: 'Practice environment setup, CI, rollback, observability, security, performance and recovery.',
    deliverable: 'A local or disposable-environment runbook, test output and a restore rehearsal.',
    check: 'Record what fails when a recovery or security check is missing; do not claim a production release.',
  },
  {
    id: '27.05',
    name: 'E · Technical defense',
    goal: 'Review bugs, failure scenarios, tradeoffs, documentation, cost and upgrade planning.',
    deliverable: 'A portfolio case study, reproducible demo, architecture decisions and unresolved-risk list.',
    check: 'Explain one tradeoff and one unverified claim; distinguish measured results from estimates.',
  },
] as const;

export default function PracticeProjectsPage() {
  return (
    <DocShell showNavigation={false}>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link href="/learn" className="transition-colors hover:text-[var(--accent)] hover:underline">Curriculum</Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-700 dark:text-slate-200">Practice projects</span>
      </nav>

      {/* Liquid Glass Hero */}
      <header className="liquid-glass-elevated relative overflow-hidden rounded-[14px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]">
            <Sparkles aria-hidden="true" size={12} />
            Build and debug
          </span>
          <span className="liquid-glass-pill px-3 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            Local source fixtures
          </span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl dark:text-white">
          Practice projects
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          Use complete, inspectable local project fixtures to connect individual concepts to real HTTP behavior. These projects are source examples, not automatically graded academy lessons or cloud-hosted sandboxes.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/learn/reading/supplements"
            className="liquid-glass-btn-primary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Practice exercises
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
          <Link
            href="/workspace"
            className="liquid-glass-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Code2 aria-hidden="true" size={15} />
            Open coding workspace
          </Link>
        </div>
      </header>

      {/* Featured Local Source Project */}
      <section aria-labelledby="project-list-title" className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="project-list-title" className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
            Available local source projects
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Featured vertical slice</span>
        </div>
        <article className="liquid-glass-elevated max-w-3xl rounded-[14px] p-6 sm:p-7">
          <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold">
            Forms · Remote data · HTTP security
          </span>
          <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em] text-slate-950 dark:text-white">
            Reliable Task Workflow
          </h3>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
            Implement task validation, idempotent creation, version-checked edits, status filtering, cursor pagination and retry behavior with a real local Node API. Includes a browser-native practice UI, contract tests and separately qualified React source.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="liquid-glass-pill px-3 py-1">Loopback only</span>
            <span className="liquid-glass-pill px-3 py-1">No production auth</span>
          </div>
          <Link
            href="/learn/projects/forms-query"
            className="liquid-glass-btn-primary mt-6 inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            View project and run locally
            <ArrowRight aria-hidden="true" size={15} />
          </Link>
        </article>
      </section>

      {/* Capstone Workspace Model */}
      <section aria-labelledby="workspace-model-heading" className="liquid-glass-card mt-8 rounded-[14px] p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold">
            <Terminal aria-hidden="true" size={13} />
            Runnable local model · no external dependencies
          </span>
        </div>
        <h2 id="workspace-model-heading" className="mt-3 text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
          Capstone workspace model
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          Practice synthetic tenant authorization, optimistic version checks, audit events and retry-safe notification delivery. The model runs in memory; it is not a web server or real identity, database or queue integration.
        </p>
        <div className="mt-4">
          <CodeBlock file="Terminal · repository root" code="node --test tests/capstone-workspace-model.test.mjs" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5 text-sm font-semibold">
          <a
            className="liquid-glass-pill inline-flex min-h-10 items-center gap-1.5 px-3.5 py-1.5 glass-accent-text hover:underline"
            href="https://github.com/Vaydelux/Full-Stack-Academy/blob/main/examples/capstone-workspace/README.md"
          >
            Exercise instructions
            <ExternalLink aria-hidden="true" size={13} />
          </a>
          <a
            className="liquid-glass-pill inline-flex min-h-10 items-center gap-1.5 px-3.5 py-1.5 glass-accent-text hover:underline"
            href="https://github.com/Vaydelux/Full-Stack-Academy/blob/main/examples/capstone-workspace/workspace.mjs"
          >
            Model source
            <ExternalLink aria-hidden="true" size={13} />
          </a>
          <a
            className="liquid-glass-pill inline-flex min-h-10 items-center gap-1.5 px-3.5 py-1.5 glass-accent-text hover:underline"
            href="https://github.com/Vaydelux/Full-Stack-Academy/blob/main/tests/capstone-workspace-model.test.mjs"
          >
            Test source
            <ExternalLink aria-hidden="true" size={13} />
          </a>
        </div>
      </section>

      {/* Capstone 5-Phase Roadmap Bento */}
      <section aria-labelledby="capstone-roadmap" className="mt-12 space-y-5">
        <div className="liquid-glass-card rounded-[14px] p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold">
              <Layers aria-hidden="true" size={13} />
              Track 27 · 5 phases · 40 topics
            </span>
          </div>
          <h2 id="capstone-roadmap" className="mt-3 text-2xl font-extrabold tracking-[-0.02em] text-slate-950 dark:text-white">
            Build a full-stack platform
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
            Follow the existing graduation capstone as a five-phase independent build. These are suggested learner deliverables derived from the course milestones, not a claim that a complete platform has been implemented for you. Each of the 40 topics now includes a specific build task, worked scenario, failure case and deliverable. Work locally with synthetic data; record unavailable external checks as not run.
          </p>
          <Link
            href="/learn/track/27"
            className="liquid-glass-btn-secondary mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold glass-accent-text"
          >
            View the capstone track
            <ArrowRight aria-hidden="true" size={14} />
          </Link>
        </div>

        <div className="space-y-5">
          {capstonePhases.map((phase) => {
            const topics = lessonsByModule.get(phase.id) ?? [];
            const milestone = topics.find((topic) => topic.id === phase.id + '.08');
            return (
              <article
                key={phase.id}
                data-capstone-phase={phase.id}
                className="liquid-glass-card rounded-[14px] p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="glass-accent-pill px-3 py-1 font-mono text-xs font-semibold">
                    {phase.id} · {topics.length} topics
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {moduleMap.get(phase.id)?.title}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
                  {phase.name}
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {phase.goal}
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="liquid-glass-inset rounded-2xl p-3.5 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    <strong className="text-slate-950 dark:text-white">Build:</strong> {phase.deliverable}
                  </div>
                  <div className="liquid-glass-inset rounded-2xl p-3.5 text-sm leading-6 text-slate-700 dark:text-slate-200">
                    <strong className="text-slate-950 dark:text-white">Challenge:</strong> {phase.check}
                  </div>
                </div>

                <ol className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {topics.map((topic) => (
                    <li key={topic.id} data-capstone-topic={topic.id} className="min-w-0">
                      <Link
                        href={'/learn/' + topic.id}
                        className="liquid-glass-pill flex min-h-11 w-full items-center rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 transition-all hover:border-[var(--accent-soft-border)] hover:text-[var(--accent)] dark:text-slate-100"
                      >
                        <span className="min-w-0 break-words">
                          {topic.id} · {topic.title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>

                {milestone && (
                  <Link
                    href={'/learn/' + milestone.id + '#independent-practice'}
                    className="liquid-glass-btn-primary mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                  >
                    Open phase milestone
                    <ArrowRight aria-hidden="true" size={14} />
                  </Link>
                )}
              </article>
            );
          })}
        </div>

        <p className="liquid-glass-inset rounded-2xl px-4 py-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Save your own source revisions and test notes as you work. Study marks do not represent verified production readiness, professional certification or formal grading.
        </p>
      </section>
    </DocShell>
  );
}
