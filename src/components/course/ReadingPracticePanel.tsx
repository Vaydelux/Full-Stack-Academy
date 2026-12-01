import { extractWrittenPractice } from '../../../scripts/reading-edition.mjs';
import { SupplementaryReviewPanel } from './SupplementaryReviewPanel';
import { OpenResponsePractice } from './OpenResponsePractice';
import { readingPractice } from '../../../scripts/reading-practice.mjs';
import { CodeBlock } from './DocShell';
export function ReadingPracticePanel({lessonId,group,source}:{lessonId:string;group:string;source?:string}){
 const practice=readingPractice(lessonId,group);
 if(!practice)return null;
 const {questions,guide}=source?extractWrittenPractice(source):{questions:[],guide:''};
 return <section id="independent-practice" aria-label="Independent practice" className="mt-6 scroll-mt-32 min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[.03]">
  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Independent practice</p>
  <h2 className="mt-2 text-lg font-bold">Practice and check your understanding</h2>
  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{practice.note}</p>
  <SupplementaryReviewPanel lessonId={lessonId} />
  {questions.length>0&&<OpenResponsePractice key={lessonId} questions={questions} guide={guide} />}
  <details className="mt-4 rounded-lg border border-slate-200 p-3 dark:border-white/10">
   <summary className="cursor-pointer font-semibold text-sm">Explore the original model or advanced verification exercise</summary>
   <p className="mt-3 text-xs text-slate-500">Follow the environment requirements above. Some commands generate a plan or require isolated infrastructure; do not run them against shared services.</p>
   <CodeBlock code={practice.command} file="Original exercise or plan" />
   {practice.runCommand&&<><p className="mt-3 text-xs font-medium">Isolated hosted runner only:</p><CodeBlock code={practice.runCommand} file="Isolated hosted command" /></>}
   {practice.learnerCommand&&<><h3 className="mt-4 text-sm font-semibold">Test your edited exercise in the specified environment</h3>{practice.starter&&<p className="mt-2 break-all font-mono text-xs">Edit: {practice.starter}</p>}<p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{practice.learnerNote}</p><CodeBlock code={practice.learnerCommand} file="Trusted learner exercise" /></>}
   <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm"><li>Read the original acceptance instructions.</li><li>Record a positive result and a negative result using synthetic data.</li><li>Compare the result with the explanation and note what the example does not cover.</li></ol>
   <p className="mt-3 text-xs text-slate-500">No command is executed by this page, and no completion credit is recorded.</p>
  </details>
 </section>;
}
