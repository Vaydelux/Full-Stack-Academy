'use client';
import {BookOpen,Code2,CheckCircle2} from 'lucide-react';
export function LessonRhythm({format,minutes}:{format:'reading'|'guided'|'interactive';minutes:number}){
 const steps=format==='reading'?[['Read','#lesson-content'],['Practice','#independent-practice'],['Review','#study-progress']]:format==='interactive'?[['Read','#problem'],['Practice','#challenge'],['Review','#reflect']]:[['Read','#lesson-content'],['Practice','[data-learning-practice]'],['Review','#lesson-finish']];
 function jump(selector:string){const target=document.querySelector<HTMLElement>(selector);if(!target)return;target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});}
 return <section data-lesson-rhythm aria-label="Lesson learning steps" className="academy-glass-panel mt-6 p-4">
  <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="text-sm font-semibold">Your lesson, in three steps</p><span className="text-xs text-slate-500 dark:text-slate-400">~{minutes} min · go at your pace</span></div>
  <div className="mt-3 grid grid-cols-3 gap-2">{steps.map(([label,selector],index)=>{const Icon=[BookOpen,Code2,CheckCircle2][index];return <button key={label} type="button" onClick={()=>jump(selector)} className="academy-rhythm-step"><Icon size={19} aria-hidden="true"/><span>{label}</span><small>{String(index+1).padStart(2,'0')}</small></button>})}</div>
 </section>
}
