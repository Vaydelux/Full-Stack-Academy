import { readingPractice } from '../../../scripts/reading-practice.mjs';
export function ReadingPracticePanel({lessonId,group}:{lessonId:string;group:string}){
 const practice=readingPractice(lessonId,group);
 if(!practice)return null;
 return <section aria-label="Independent practice" className="mt-6 min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[.03]">
  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Independent practice · Not certified</p>
  <h2 className="mt-2 text-lg font-bold">Work with the original exercise</h2>
  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{practice.note}</p>
  <details className="mt-4 rounded-lg border border-slate-200 p-3 dark:border-white/10">
   <summary className="cursor-pointer font-semibold text-sm">Repository command and evidence checklist</summary>
   <p className="mt-3 text-xs text-slate-500">From the repository root, with pinned prerequisites installed:</p>
   <pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-black/30"><code>{practice.command}</code></pre>
   {practice.runCommand&&<><p className="mt-3 text-xs font-medium">Hosted disposable qualification only:</p><pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-black/30"><code>{practice.runCommand}</code></pre></>}
   {practice.learnerCommand&&<><h3 className="mt-4 text-sm font-semibold">Test your edited exercise locally</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{practice.learnerNote}</p><pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-black/30"><code>{practice.learnerCommand}</code></pre></>}
   <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm"><li>Read the original acceptance instructions.</li><li>Record a positive result and a negative result using synthetic data.</li><li>Identify checks that still require a real runtime or independent review.</li></ol>
   <p className="mt-3 text-xs text-slate-500">No command is executed by this page, and no completion credit is recorded.</p>
  </details>
 </section>;
}
