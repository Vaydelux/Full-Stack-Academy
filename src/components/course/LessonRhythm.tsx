'use client';
import {BookOpen,Code2,CheckCircle2,ScanLine} from 'lucide-react';
import {useEffect,useState} from 'react';
const formatSteps={
 reading:[['Read','#lesson-content'],['Practice','#independent-practice'],['Review','#study-progress']],
 guided:[['Read','#lesson-content'],['Practice','[data-learning-practice]'],['Review','#lesson-finish']],
 interactive:[['Read','#problem'],['Practice','#challenge'],['Review','#reflect']]
} as const;
export function LessonRhythm({format,minutes}:{format:'reading'|'guided'|'interactive';minutes:number}){
 const [focus,setFocus]=useState(false),[position,setPosition]=useState({percent:0,step:0});
 const steps=formatSteps[format];
 useEffect(()=>{
  const root=document.querySelector<HTMLElement>('[data-doc-shell]'),main=document.getElementById('doc-main');
  if(!root||!main)return;
  let frame=0;
  const update=()=>{
   frame=0;
   const top=root.getBoundingClientRect().top+120;
   let step=0;
   steps.forEach(([,selector],i)=>{const target=document.querySelector<HTMLElement>(selector);if(target&&target.getBoundingClientRect().top<=top)step=i});
   const rect=main.getBoundingClientRect();
   const distance=Math.max(1,rect.height-root.clientHeight+120);
   const percent=Math.max(0,Math.min(100,Math.round((top-rect.top)/distance*100)));
   setPosition(previous=>previous.percent===percent&&previous.step===step?previous:{percent,step});
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  const observer=new ResizeObserver(schedule);
  observer.observe(main);observer.observe(root);
  root.addEventListener('scroll',schedule,{passive:true});schedule();
  return()=>{root.removeEventListener('scroll',schedule);observer.disconnect();if(frame)cancelAnimationFrame(frame)};
 },[steps,focus]);
 function jump(selector:string){const target=document.querySelector<HTMLElement>(selector)??document.querySelector<HTMLElement>('#lesson-content');if(!target)return;target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});}
 return <section data-lesson-rhythm data-lesson-focus={focus?'true':'false'} aria-label="Lesson learning steps" className="academy-glass-panel academy-journey mt-6 p-4 sm:p-5">
  <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="academy-activity-kicker">Study at your own pace</p><p className="mt-1 text-base font-bold">Your lesson, in three steps</p><span className="text-xs text-slate-500 dark:text-slate-400">~{minutes} min · navigation, not completion</span></div><button type="button" aria-pressed={focus} onClick={()=>setFocus(value=>!value)} className="academy-secondary-action gap-2"><ScanLine size={15} aria-hidden="true"/>{focus?'Exit focus reading':'Focus reading'}</button></div>
  <div className="mt-4 grid grid-cols-3 gap-2">{steps.map(([label,selector],index)=>{const Icon=[BookOpen,Code2,CheckCircle2][index];return <button key={label} type="button" aria-current={position.step===index?'step':undefined} onClick={()=>jump(selector)} className="academy-rhythm-step"><Icon size={19} aria-hidden="true"/><span>{label}</span><small>{String(index+1).padStart(2,'0')}</small></button>})}</div>
  <div className="mt-4 flex items-center justify-between text-xs font-medium"><span>Reading position</span><span data-reading-position>{position.percent}%</span></div><progress className="academy-position-bar" aria-label="Lesson reading position, not course completion" value={position.percent} max={100}/>
 </section>;
}
