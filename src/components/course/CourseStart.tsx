'use client';
import Link from 'next/link';
import {useAcademy} from '@/lib/academy/store';
import {useStudy} from './ReadingStudyProgress';
import {workspaceCoverage,type WorkspaceTopic} from '../../../scripts/workspace-coverage.mjs';

export function CourseStart({catalog,showLinks=true}:{catalog:readonly WorkspaceTopic[];showLinks?:boolean}){
 const complete=useAcademy(s=>s.progress.complete),hydrated=useAcademy(s=>s.hydrated),storageError=useAcademy(s=>s.storageError);
 const {ready,ids}=useStudy();
 const coverage=workspaceCoverage(catalog,complete,ids);
 const valid=hydrated&&ready&&ids!==null&&!storageError;
 const next=valid?coverage.nextId:null;
 const pct=coverage.available?Math.round(coverage.done*100/coverage.available):0;
 return <section aria-label="Your course progress" data-course-start className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-white/10 dark:bg-[#111827]">
  <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold">Your learning progress</h2><p data-course-progress-count className="mt-1 text-sm text-slate-600 dark:text-slate-300">{valid?coverage.done+' / '+coverage.available+' topics studied':'Loading progress saved on this device…'}</p></div><span className="font-mono text-xl font-bold text-cyan-700 dark:text-cyan-300">{valid?pct+'%':'—'}</span></div>
  <progress aria-label="Topics studied" max={coverage.available||1} value={valid?coverage.done:0} className="mt-4 h-2 w-full rounded-full accent-cyan-600"/>
  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{coverage.guided} guided lessons · {coverage.reading} independent-study lessons</p>
  {hydrated&&ready&&!valid&&<p role="status" className="mt-2 text-xs text-amber-700 dark:text-amber-300">Saved progress could not be read. You can still open lessons.</p>}
  {showLinks&&<div className="mt-4 flex flex-wrap items-center gap-3"><Link href={next?'/learn/'+next:valid?'/learn/dashboard':'/learn/00.01.01'} className="inline-flex min-h-11 items-center rounded-lg bg-cyan-700 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-800">{valid&&coverage.done>0&&next?'Continue learning':valid&&!next?'Review your progress':'Start the first lesson'}</Link><Link href="/learn/dashboard" className="text-sm font-semibold text-cyan-700 hover:underline dark:text-cyan-300">My progress</Link></div>}
 </section>;
}
