import Link from 'next/link';
import workbook from '../../../data/applied-learning-workbook.json';
import { lessonMap } from '@/lib/academy/curriculum';
export function CapstoneBuildBrief({lessonId}:{lessonId:string}){
 const brief=workbook.topics.find(row=>row.id===lessonId);
 if(!brief)return null;
 return <section id="capstone-build-brief" data-capstone-brief={lessonId} aria-labelledby="build-brief-heading" className="mt-7 scroll-mt-32 space-y-4 rounded-xl border border-cyan-600/30 p-5 dark:border-cyan-300/25">
  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Applied capstone workbook</p>
  <h2 id="build-brief-heading" className="text-xl font-bold">Build, test and document</h2>
  <p className="text-sm leading-7">{brief.task}</p>
  <div className="rounded-lg bg-slate-100 p-4 dark:bg-white/5"><h3 className="font-semibold">Worked scenario</h3><p className="mt-2 text-sm leading-6">{brief.worked}</p></div>
  <div className="rounded-lg border border-slate-200 p-4 dark:border-white/10"><h3 className="font-semibold">Failure case to investigate</h3><p className="mt-2 text-sm leading-6">{brief.negative}</p></div>
  <div><h3 className="font-semibold">Save this deliverable</h3><p className="mt-2 text-sm leading-6">{brief.artifact}</p></div>
  <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">These are proposed build and test instructions, not observed results or automatic grading. Use synthetic data and an isolated environment; record checks you cannot run.</p>
  <Link href="/learn/projects#capstone-roadmap" className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan-700 underline dark:text-cyan-300">Return to the capstone roadmap</Link>
 </section>;
}
export function TrackAppliedPractice({trackId}:{trackId:string}){
 const brief=workbook.tracks.find(row=>row.id===trackId);
 const first=lessonMap.get(trackId+'.01.01');
 if(!brief||!first)return null;
 return <section data-track-practice={trackId} aria-labelledby="track-practice-heading" className="mt-6 space-y-3 rounded-xl border border-cyan-600/30 p-5 dark:border-cyan-300/25">
  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Apply this track</p>
  <h2 id="track-practice-heading" className="text-lg font-bold">Mini project · task workspace</h2>
  <p className="text-sm leading-6">{brief.task}</p>
  <p className="text-sm leading-6"><strong>Check your result:</strong> {brief.check}</p>
  <p className="text-xs text-slate-600 dark:text-slate-300">Suggested practice, not a verified completion requirement. Use the lessons and documentation to implement it.</p>
  <Link href={'/learn/'+first.id} className="inline-flex min-h-11 items-center text-sm font-semibold text-cyan-700 underline dark:text-cyan-300">Start: {first.title}</Link>
 </section>;
}
