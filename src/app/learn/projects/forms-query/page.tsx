import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Layers, PlayCircle, ShieldCheck } from 'lucide-react';
import { CodeBlock, DocNotice, DocShell } from '@/components/course/DocShell';
import { lessons } from '@/lib/academy/curriculum';
import { isPublishedLesson } from '@/lib/academy/published';

export const metadata: Metadata = {
  title: 'Reliable Task Workflow Project | Full-Stack Academy',
  description: 'A local-only project for forms, remote state, conditional updates, request validation and HTTP conflict recovery.',
  robots: { index: false, follow: true },
};

const repository = 'https://github.com/Vaydelux/Full-Stack-Academy/blob/main/examples/forms-query-vertical';
const stagedModuleRoadmap = [
  { id: '09.02', title: 'React Hook Form', goal: 'Form ownership, validation and reliable asynchronous submission' },
  { id: '09.03', title: 'TanStack Query', goal: 'Server cache identity, mutations, cancellation and concurrency' },
].map((module) => ({
  ...module,
  topics: lessons.filter((topic) => topic.moduleId === module.id).sort((a, b) => a.id.localeCompare(b.id)),
}));
const steps = [
  { title: 'Validate and submit', copy: 'Client constraints make errors helpful, while strict server validation rejects untrusted inputs. Use a fresh idempotency key for a new task.', output: 'POST /api/tasks → 201 Created, or 422 Invalid task' },
  { title: 'Resolve uncertain creates', copy: 'If the POST response is lost, keep the original idempotency key and payload. Retry that operation or explicitly discard it, with a duplicate-risk warning, before starting a new create.', output: 'POST /api/tasks → replayed 201, or terminal 422' },
  { title: 'Fetch and filter', copy: 'Read the current server list with a bounded page size and an optional status filter. Each list revision has its own pagination cursors.', output: 'GET /api/tasks?status=todo → 200 TaskPage' },
  { title: 'Change task status safely', copy: 'Read the current revision, then send an If-Match precondition with PATCH. Only one competing update against a given revision can win.', output: 'PATCH /api/tasks/{id} → 200, 412 stale revision, or 428 missing precondition' },
  { title: 'Recover from conflicts', copy: 'A stale cursor means a write occurred; start pagination again. A stale task edit means someone else won; read fresh state before a new edit.', output: 'GET or PATCH → 409 or 412, then refresh' },
  { title: 'Inspect the lifecycle', copy: 'The browser demo has a bounded request journal that shows operations and outcomes without storing task payloads or idempotency secrets.', output: 'GET → POST → GET → PATCH → GET → DELETE' },
];

export default function FormsQueryProjectPage() {
  return (
    <DocShell>
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link href="/learn" className="transition-colors hover:text-[var(--accent)] hover:underline">Curriculum</Link>
        <span aria-hidden="true">/</span>
        <Link href="/learn/projects" className="transition-colors hover:text-[var(--accent)] hover:underline">Practice projects</Link>
        <span aria-hidden="true">/</span>
        <span className="text-slate-700 dark:text-slate-200">Reliable Task Workflow</span>
      </nav>

      {/* Elevated Hero */}
      <header className="liquid-glass-elevated rounded-[14px] p-6 sm:p-8">
        <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]">
          <Layers aria-hidden="true" size={12} />
          Project · 09.02 React Hook Form + 09.03 TanStack Query
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl dark:text-white">
          Reliable Task Workflow
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          Learn the boundary between form data, remote server truth and local interface state by exercising real HTTP validation, idempotency, optimistic concurrency and retry behavior.
        </p>
        <div className="mt-5">
          <DocNotice>
            <strong>Local developer project.</strong> The unauthenticated API stores tasks in memory and binds to loopback. Run it on the same machine as your browser.
          </DocNotice>
        </div>
      </header>

      {/* Step 1: Start local server */}
      <section aria-labelledby="run-project" className="liquid-glass-card mt-8 rounded-[14px] p-5 sm:p-7">
        <div className="flex items-center gap-2">
          <span className="glass-accent-pill inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold">
            <PlayCircle aria-hidden="true" size={13} />
            Local runtime
          </span>
        </div>
        <h2 id="run-project" className="mt-3 text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
          1. Start the tested Node practice server
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          With the repository checked out on your device and Node.js 22 or later available, run this command from the repository root. There are no third-party dependencies for the native browser interface.
        </p>
        <CodeBlock file="Terminal · repository root" code="node examples/forms-query-vertical/task-api.mjs" />
        <p className="text-sm text-slate-700 dark:text-slate-200">
          Open <code className="liquid-glass-inset rounded-lg px-2 py-0.5 font-mono text-xs">http://127.0.0.1:3337/</code> in a browser running on the same machine.
        </p>
        <h3 className="mt-6 text-base font-bold text-slate-950 dark:text-white">
          Optional separate React client (requires package installation)
        </h3>
        <CodeBlock file="Second terminal · local machine" code={'cd examples/forms-query-vertical/react-client\nnpm ci\nnpm run typecheck\nnpm run dev'} />
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
          Visit <code className="liquid-glass-inset rounded-lg px-2 py-0.5 font-mono text-xs">http://127.0.0.1:5173/</code> after Vite starts. Use Node.js 24 to match the local qualification environment.
        </p>
      </section>

      {/* Step 2: Request lifecycle */}
      <section aria-labelledby="flow" className="mt-9">
        <h2 id="flow" className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
          2. Follow the request lifecycle
        </h2>
        <ol className="mt-4 grid gap-3.5 sm:grid-cols-2">
          {steps.map((step, index) => (
            <li key={step.title} className="liquid-glass-card flex min-w-0 flex-col rounded-[14px] p-5">
              <span className="glass-accent-pill w-fit px-2.5 py-0.5 text-xs font-bold">
                Step {index + 1}
              </span>
              <h3 className="mt-3 text-base font-bold text-slate-950 dark:text-white">{step.title}</h3>
              <p className="mt-2 flex-1 text-xs leading-6 text-slate-600 dark:text-slate-300">{step.copy}</p>
              <code className="liquid-glass-inset mt-3.5 block overflow-x-auto rounded-xl px-3 py-2 font-mono text-[11px] leading-5 text-slate-800 dark:text-slate-200">
                {step.output}
              </code>
            </li>
          ))}
        </ol>
      </section>

      {/* Step 3: Verify HTTP contracts */}
      <section aria-labelledby="test-project" className="liquid-glass-card mt-9 rounded-[14px] p-5 sm:p-7">
        <div className="flex items-center gap-2">
          <span className="glass-accent-pill inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold">
            <ShieldCheck aria-hidden="true" size={13} />
            Contract verification
          </span>
        </div>
        <h2 id="test-project" className="mt-3 text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
          3. Verify the HTTP contracts locally
        </h2>
        <CodeBlock file="Terminal · repository root" code={'node --test tests/forms-query-http.test.mjs\nnode --test tests/forms-query-workflow.test.mjs\nnode --test tests/forms-query-contract.test.mjs\nnode --experimental-strip-types --test tests/forms-query-react-api.test.mjs tests/forms-query-policy.test.mjs\nnode --test tests/forms-query-react-wiring.test.mjs\nnode --test tests/forms-query-native-ui.test.mjs'} />
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
          The workflow suite covers stale revision rejection, invalid input, list cursor/filter isolation and spoofed Host rejection. The new typed-client HTTP suite verifies actual page cursors, idempotent replay and competing writes. Source checks do not substitute for mounted React browser tests.
        </p>
        <h3 className="mt-6 text-base font-bold text-slate-950 dark:text-white">
          Optional real Chrome/Edge/Chromium UI gate
        </h3>
        <CodeBlock file="Terminal · local Node 22+ and a browser installed" code="npm run qualify:forms-query:browser" />
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
          The native browser gate checks form submission, response-loss retries, explicit discard, status updates, stale cursor recovery, mobile layout and keyboard focus.
        </p>
        <CodeBlock file="Terminal · Node 24 and isolated Playwright" code="npm run qualify:forms-query:react-browser" />
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
          The React browser gate also exercises both variants of each staged lesson, including Next.js hydration.
        </p>
      </section>

      {/* 16-Topic Implementation Roadmap */}
      <section aria-labelledby="staged-roadmap" className="mt-10">
        <div className="liquid-glass-card rounded-[14px] p-5 sm:p-7">
          <span className="glass-accent-pill inline-flex px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em]">
            Curriculum preparation
          </span>
          <h2 id="staged-roadmap" className="mt-3 text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
            16-topic implementation roadmap
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
            Each staged topic includes a readable, on-site draft preview, a deliberately broken starter,
            an instructor implementation and a lab acceptance contract. Previews are not indexed, do
            not grant course progress and do not execute the TSX exercises. Manual accessibility review
            and academy integration remain required before publication.
          </p>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {stagedModuleRoadmap.map((module) => (
            <section key={module.id} aria-labelledby={'staged-' + module.id} className="liquid-glass-card min-w-0 rounded-[14px] p-5 sm:p-6">
              <span className="glass-accent-pill inline-flex px-2.5 py-1 font-mono text-xs font-semibold">
                {module.id} · {module.topics.length} topics
              </span>
              <h3 id={'staged-' + module.id} className="mt-3 text-lg font-bold tracking-[-0.015em] text-slate-950 dark:text-white">
                {module.title}
              </h3>
              <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">{module.goal}</p>
              <ol className="mt-4 divide-y divide-slate-900/[0.08] dark:divide-white/[0.09]">
                {module.topics.map((topic) => {
                  const published = isPublishedLesson(topic.id);
                  return (
                    <li key={topic.id} className="flex items-start justify-between gap-3 py-3.5 first:pt-1 last:pb-0">
                      <div className="min-w-0">
                        <span className="block font-mono text-[11px] text-slate-500 dark:text-slate-400">{topic.id}</span>
                        <Link
                          href={isPublishedLesson(topic.id) ? '/learn/' + topic.id : '/learn/projects/forms-query/drafts/' + topic.id}
                          className="glass-accent-text mt-1 block break-words text-sm font-semibold underline-offset-2 hover:underline"
                        >
                          {topic.title}
                        </Link>
                        <a
                          href={'https://github.com/Vaydelux/Full-Stack-Academy/blob/main/' + (published ? 'src/content/lessons/' : 'drafts/forms-query/lessons/') + topic.id + '.mdx'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs text-slate-600 underline-offset-2 hover:text-[var(--accent)] hover:underline dark:text-slate-400"
                        >
                          View MDX source
                          <ExternalLink aria-hidden="true" size={11} />
                        </a>
                      </div>
                      <span
                        className={
                          published
                            ? 'shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/[0.11] px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300'
                            : 'liquid-glass-pill shrink-0 px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300'
                        }
                      >
                        {published ? 'Published lesson' : 'Draft preview'}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      </section>

      {/* Resources */}
      <section aria-labelledby="resources" className="liquid-glass-card mt-10 rounded-[14px] p-5 sm:p-7">
        <h2 id="resources" className="text-xl font-bold tracking-[-0.02em] text-slate-950 dark:text-white">
          Source, exercises and references
        </h2>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {[
            { href: repository + '/README.md', label: 'Full runbook and safety boundaries' },
            { href: repository + '/WORKBOOK.md', label: '16-topic guided workbook' },
            { href: repository + '/task-workflow.openapi.json', label: 'OpenAPI 3.1 request and response contract' },
            { href: 'https://react-hook-form.com/', label: 'React Hook Form documentation' },
            { href: 'https://tanstack.com/query/latest/docs/framework/react/overview', label: 'TanStack Query documentation' },
          ].map((item) => (
            <li key={item.href} className="min-w-0">
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass-pill flex min-h-11 items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold glass-accent-text hover:underline"
              >
                <span className="min-w-0 break-words">{item.label}</span>
                <ExternalLink aria-hidden="true" size={14} className="shrink-0 opacity-75" />
              </a>
            </li>
          ))}
        </ul>
        <Link
          href="/learn"
          className="liquid-glass-btn-secondary mt-6 inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft aria-hidden="true" size={14} />
          Return to curriculum
        </Link>
      </section>
    </DocShell>
  );
}
