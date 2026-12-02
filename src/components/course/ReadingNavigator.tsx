'use client';
import {useEffect,useState} from 'react';
import {ListTree} from 'lucide-react';
type Section={id:string;label:string;level:number};
export function ReadingNavigator({sections}:{sections:Section[]}){
 const [current,setCurrent]=useState('');
 useEffect(()=>{
  const root=document.querySelector<HTMLElement>('[data-doc-shell]');
  if(!root)return;
  const targets=sections.map(section=>document.getElementById(section.id));
  let frame=0;
  const update=()=>{frame=0;let active='';const offset=root.getBoundingClientRect().top+135;for(const target of targets){if(target&&target.getBoundingClientRect().top<=offset)active=target.id;else if(target)break;}setCurrent(active);};
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  root.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);schedule();
  return()=>{root.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);if(frame)cancelAnimationFrame(frame)};
 },[sections]);
 const active=sections.findIndex(section=>section.id===current);
 return <details className="academy-reading-index"><summary><ListTree size={18} aria-hidden="true"/><span>On this page</span><small>{sections.length} sections</small></summary><nav aria-label="Reading section outline" className="mt-2"><p className="text-xs leading-5 text-slate-500">{active>=0?'Current section '+(active+1)+' of '+sections.length:'Choose a section to jump directly to it.'}</p><ol className="mt-2 space-y-1">{sections.map((section,i)=><li key={section.id} className={section.level>2?'pl-3':''}><a href={'#'+section.id} aria-current={current===section.id?'location':undefined}><small>{String(i+1).padStart(2,'0')}</small><span>{section.label}</span></a></li>)}</ol></nav></details>;
}
