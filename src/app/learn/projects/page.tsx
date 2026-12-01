import type { Metadata } from 'next';
import Link from 'next/link';
import { DocShell, CodeBlock } from '@/components/course/DocShell';
import { lessonsByModule, moduleMap } from '@/lib/academy/curriculum';

export const metadata: Metadata = {
  title: 'Practice Projects | Full-Stack Engineering Academy',
  description: 'Explore guided local engineering projects, testing scenarios and real HTTP workflows. Projects do not imply automatic grading.',
  robots: { index: false, follow: true },
};

const capstonePhases = [
 {id:'27.01',name:'A · Web application',goal:'Define the scope, design the interface and build the public and authenticated web journeys.',deliverable:'A working web milestone with route, build and accessibility evidence.',check:'Try one denied workspace action and document the observed result.'},
 {id:'27.02',name:'B · API and data',goal:'Design contracts, migrations, repositories, authentication and tenant authorization.',deliverable:'Versioned schema, API examples, integration tests and an isolation matrix.',check:'Try a foreign-tenant read or write and verify that it is denied using synthetic accounts.'},
 {id:'27.03',name:'C · Integrated features',goal:'Connect CRUD, uploads, queues, caching, live updates, search and audit.',deliverable:'A reproducible end-to-end task journey with feature and recovery observations.',check:'Interrupt one background effect, reconnect, and compare the authoritative data with derived views.'},
 {id:'27.04',name:'D · Operations',goal:'Practice environment setup, CI, rollback, observability, security, performance and recovery.',deliverable:'A local or disposable-environment runbook, test output and a restore rehearsal.',check:'Record what fails when a recovery or security check is missing; do not claim a production release.'},
 {id:'27.05',name:'E · Technical defense',goal:'Review bugs, failure scenarios, tradeoffs, documentation, cost and upgrade planning.',deliverable:'A portfolio case study, reproducible demo, architecture decisions and unresolved-risk list.',check:'Explain one tradeoff and one unverified claim; distinguish measured results from estimates.'}
] as const;

export default function PracticeProjectsPage() {
  return (
    <DocShell showNavigation={false}>
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-slate-500"><Link href="/learn" className="hover:underline">Curriculum</Link> / Practice projects</nav>
      <p className="text-xs font-extrabold uppercase tracking-[.2em] text-cyan-700 dark:text-cyan-300">Build and debug</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Practice projects</h1><div className="mt-4 flex flex-wrap gap-3"><Link href="/learn/reading/supplements" className="inline-flex min-h-11 items-center rounded-lg bg-cyan-700 px-4 text-sm font-semibold text-white">Practice exercises</Link><Link href="/workspace" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold dark:border-white/20">Open coding workspace</Link></div>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">Use complete, inspectable local project fixtures to connect individual concepts to real HTTP behavior. These projects are source examples, not automatically graded academy lessons or cloud-hosted sandboxes.</p>
      <section aria-labelledby="project-list-title" className="mt-9">
        <h2 id="project-list-title" className="mb-4 text-xl font-bold">Available local source projects</h2>
        <article className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-white/[0.035]">
          <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">Forms · Remote data · HTTP security</p>
          <h3 className="mt-3 text-xl font-bold">Reliable Task Workflow</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">Implement task validation, idempotent creation, version-checked edits, status filtering, cursor pagination and retry behavior with a real local Node API. Includes a browser-native practice UI, contract tests and separately qualified React source.</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
            <span className="rounded-full border border-slate-300 px-3 py-1 dark:border-white/20">Loopback only</span>
            <span className="rounded-full border border-slate-300 px-3 py-1 dark:border-white/20">No production auth</span>
          </div>
          <Link href="/learn/projects/forms-query" className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-cyan-700 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-800">View project and run locally</Link>
        </article>
      </section>
      <section aria-labelledby="workspace-model-heading" className="mt-9 rounded-xl border border-slate-200 p-5 dark:border-white/10">
        <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">Runnable local model · no external dependencies</p>
        <h2 id="workspace-model-heading" className="mt-2 text-xl font-bold">Capstone workspace model</h2>
        <p className="mt-2 text-sm leading-6">Practice synthetic tenant authorization, optimistic version checks, audit events and retry-safe notification delivery. The model runs in memory; it is not a web server or real identity, database or queue integration.</p>
        <CodeBlock file="Terminal · repository root" code="node --test tests/capstone-workspace-model.test.mjs" />
        <div className="flex flex-wrap gap-4 text-sm font-semibold text-cyan-700 dark:text-cyan-300">
          <a className="underline" href="https://github.com/Vaydelux/Full-Stack-Academy/blob/main/examples/capstone-workspace/README.md">Exercise instructions</a>
          <a className="underline" href="https://github.com/Vaydelux/Full-Stack-Academy/blob/main/examples/capstone-workspace/workspace.mjs">Model source</a>
          <a className="underline" href="https://github.com/Vaydelux/Full-Stack-Academy/blob/main/tests/capstone-workspace-model.test.mjs">Test source</a>
        </div>
      </section>
      <section aria-labelledby="capstone-roadmap" className="mt-10 space-y-4">
        <h2 id="capstone-roadmap" className="text-2xl font-bold">Build a full-stack platform</h2>
        <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">Follow the existing graduation capstone as a five-phase independent build. These are suggested learner deliverables derived from the course milestones, not a claim that a complete platform has been implemented for you. Each of the 40 topics now includes a specific build task, worked scenario, failure case and deliverable. Work locally with synthetic data; record unavailable external checks as not run.</p>
        <Link href="/learn/track/27" className="inline-flex min-h-11 items-center font-semibold text-cyan-700 underline dark:text-cyan-300">View the capstone track</Link>
        {capstonePhases.map(phase=>{
          const topics=lessonsByModule.get(phase.id)??[];
          const milestone=topics.find(topic=>topic.id===phase.id+'.08');
          return <article key={phase.id} data-capstone-phase={phase.id} className="rounded-xl border border-slate-200 p-5 dark:border-white/10">
            <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">{phase.id} · {topics.length} topics</p>
            <h3 className="mt-2 text-lg font-bold">{phase.name}</h3>
            <p className="mt-2 text-sm leading-6">{phase.goal}</p>
            <p className="mt-3 text-sm"><strong>Build:</strong> {phase.deliverable}</p>
            <p className="mt-2 text-sm"><strong>Challenge:</strong> {phase.check}</p>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{moduleMap.get(phase.id)?.title}</p>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2">{topics.map(topic=><li key={topic.id} data-capstone-topic={topic.id}><Link href={'/learn/'+topic.id} className="block min-h-11 break-words rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:border-cyan-600 dark:border-white/10">{topic.id} · {topic.title}</Link></li>)}</ol>
            {milestone&&<Link href={'/learn/'+milestone.id+'#independent-practice'} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-cyan-700 px-4 py-2 text-sm font-semibold text-white">Open phase milestone</Link>}
          </article>;
        })}
        <p className="text-sm text-slate-600 dark:text-slate-300">Save your own source revisions and test notes as you work. Study marks do not represent verified production readiness, professional certification or formal grading.</p>
      </section>
    </DocShell>
  );
}
