import Link from 'next/link';
import { supplementaryReview, supplementaryRun, supplementarySource } from '@/lib/academy/supplementary-review';
export function SupplementaryReviewPanel({ lessonId }: {lessonId: string}) {
 const row = supplementaryReview(lessonId);
 if (!row) return null;
 return <section aria-label="Supplementary practice" className="mt-6 min-w-0 rounded-xl border border-slate-200 p-4 dark:border-white/10">
  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Hands-on practice · Reference solution</p>
  <h2 className="mt-2 text-lg font-bold">{row.title}</h2>
  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{row.scope}</p>
  <p className="mt-2 text-sm">Try the starter first, run the acceptance test, then compare your implementation with the reference solution. An unfinished starter may fail until you implement it. The linked automated tests passed for the reference implementation; use the stated environment.</p>
  <details className="mt-4 min-w-0 rounded-lg border border-slate-200 p-3 dark:border-white/10">
   <summary className="cursor-pointer font-semibold text-sm">Supplementary exercise instructions</summary>
   <p className="mt-3 break-all font-mono text-xs">Edit: {row.dir}/starter.mjs</p>
   {row.environment === 'local-node' ? <><p className="mt-2 text-sm">From the repository root with Node 24.11.1 and synthetic fixtures:</p><pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-black/30"><code>{'node --test ' + row.dir + '/acceptance.test.mjs'}</code></pre></> : <p className="mt-2 text-sm">Optional advanced practice requiring the isolated hosted setup described in the exercise instructions. If you do not have this environment, read the example and compare the reference solution instead. Do not run against shared services.</p>}
   <ul className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-cyan-700 dark:text-cyan-300">
    <li><a className="underline" href={supplementarySource(row,'README.md')}>Exercise instructions</a></li>
    <li><a className="underline" href={supplementarySource(row,'starter.mjs')}>Starter source</a></li>
    <li><a className="underline" href={supplementarySource(row,'acceptance.test.mjs')}>Acceptance source</a></li>
    <li><a className="underline" href={supplementaryRun(row)}>Example test result</a></li>
   </ul>
   <details className="mt-4 rounded-lg border border-slate-200 p-3 dark:border-white/10"><summary className="cursor-pointer text-sm font-semibold">Compare with the reference solution</summary><a className="mt-2 inline-block text-sm font-semibold text-cyan-700 underline dark:text-cyan-300" href={supplementarySource(row,'solution.mjs')}>Open reference solution source</a></details>
   <p className="mt-3 text-xs text-slate-500">Commands are never executed by this website.</p>
  </details>
  <Link href="/learn/reading/supplements" className="mt-4 inline-block text-sm font-semibold text-cyan-700 underline dark:text-cyan-300">Browse supplementary exercises</Link>
 </section>;
}
