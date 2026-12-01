import { parseReading } from '../../../scripts/reading-edition.mjs';
import { SupplementaryReviewPanel } from './SupplementaryReviewPanel';
import { OpenResponsePractice } from './OpenResponsePractice';
import { readingPractice } from '../../../scripts/reading-practice.mjs';
export function ReadingPracticePanel({lessonId,group,source}:{lessonId:string;group:string;source?:string}){
 const practice=readingPractice(lessonId,group);
 if(!practice)return null;
 const blocks=practice.scope==='editable-local-learner-contract'&&source?parseReading(source):[];
 const start=blocks.findIndex(b=>b.kind==='heading'&&/^knowledge check$/i.test(b.text));
 const end=blocks.findIndex((b,i)=>i>start&&b.kind==='heading');
 const section=start<0?[]:blocks.slice(start+1,end<0?blocks.length:end);
 const questions=section.flatMap(b=>b.kind==='list'&&b.ordered?b.items:[]);
 const guide=section.flatMap(b=>b.kind==='paragraph'&&/marking guide/i.test(b.text)?[b.text.replace(/^\*\*Instructor marking guide:\*\*\s*/i,'')]:[]).join('\n');
 return <section aria-label="Independent practice" className="mt-6 min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[.03]">
  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Independent practice · Not certified</p>
  <h2 className="mt-2 text-lg font-bold">Work with the original exercise</h2>
  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{practice.note}</p>
  <details className="mt-4 rounded-lg border border-slate-200 p-3 dark:border-white/10">
   <summary className="cursor-pointer font-semibold text-sm">Repository command and evidence checklist</summary>
   <p className="mt-3 text-xs text-slate-500">From the repository root, with pinned prerequisites installed:</p>
   <pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-black/30"><code>{practice.command}</code></pre>
   {practice.runCommand&&<><p className="mt-3 text-xs font-medium">Hosted disposable qualification only:</p><pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-black/30"><code>{practice.runCommand}</code></pre></>}
   {practice.learnerCommand&&<><h3 className="mt-4 text-sm font-semibold">Test your edited exercise in the specified environment</h3>{practice.starter&&<p className="mt-2 break-all font-mono text-xs">Edit: {practice.starter}</p>}<p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{practice.learnerNote}</p><pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs dark:bg-black/30"><code>{practice.learnerCommand}</code></pre></>}
   <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm"><li>Read the original acceptance instructions.</li><li>Record a positive result and a negative result using synthetic data.</li><li>Identify checks that still require a real runtime or independent review.</li></ol>
   <p className="mt-3 text-xs text-slate-500">No command is executed by this page, and no completion credit is recorded.</p>
  </details>
  {questions.length>0&&<OpenResponsePractice key={lessonId} questions={questions} guide={guide} />}
  <SupplementaryReviewPanel lessonId={lessonId} />
 </section>;
}
