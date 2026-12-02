'use client';
import {useEffect,useId,useRef,useState} from 'react';
import Link from 'next/link';
import {BookOpen,ChevronDown,Clock3,Moon,Pause,Play,RotateCcw,Sun,X} from 'lucide-react';
import {create} from 'zustand';
import {useAcademy} from '@/lib/academy/store';
import {remainingSeconds,clockLabel} from '../../../scripts/focus-clock.mjs';

type FocusState={duration:number;remaining:number;deadline:number|null;finished:boolean;choose:(minutes:number)=>void;start:()=>void;pause:()=>void;reset:()=>void;tick:()=>void};
const useFocus=create<FocusState>((set,get)=>({
 duration:1500,remaining:1500,deadline:null,finished:false,
 choose:minutes=>set({duration:minutes*60,remaining:minutes*60,deadline:null,finished:false}),
 start:()=>{const s=get(),remaining=s.remaining||s.duration;set({remaining,deadline:Date.now()+remaining*1000,finished:false})},
 pause:()=>{const s=get();if(s.deadline!==null){const remaining=remainingSeconds(s.deadline,Date.now());set({remaining,deadline:null,finished:remaining===0})}},
 reset:()=>set(s=>({remaining:s.duration,deadline:null,finished:false})),
 tick:()=>{const s=get();if(s.deadline===null)return;const remaining=remainingSeconds(s.deadline,Date.now());if(remaining!==s.remaining)set({remaining,deadline:remaining===0?null:s.deadline,finished:remaining===0})}
}));

export function ThemeToggle(){
 const theme=useAcademy(s=>s.progress.theme),hydrated=useAcademy(s=>s.hydrated),toggle=useAcademy(s=>s.toggleTheme);
 const dark=theme==='dark';
 return <button type="button" data-theme-toggle disabled={!hydrated} onClick={toggle} aria-label={dark?'Switch to light mode':'Switch to dark mode'} title={dark?'Light mode':'Dark mode'} className="academy-theme-toggle">{dark?<Sun size={18} aria-hidden="true"/>:<Moon size={18} aria-hidden="true"/>}</button>;
}

export function StudyIsland({lesson}:{lesson?:string}){
 const id=useId(),[open,setOpen]=useState(false),trigger=useRef<HTMLButtonElement>(null);
 const state=useFocus(),running=state.deadline!==null;
 useEffect(()=>{if(!running)return;const handle=window.setInterval(state.tick,250);return()=>window.clearInterval(handle);},[running,state.tick]);
 const close=()=>{setOpen(false);trigger.current?.focus()};
 return <div className="academy-island-wrap" onKeyDown={e=>{if(e.key==='Escape'&&open){e.preventDefault();close()}}}>
  <button ref={trigger} type="button" data-study-island aria-label="Study focus timer" className="academy-island" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(v=>!v)}>
   <span className={'academy-island-orb '+(running?'is-running':'')} aria-hidden="true"><Clock3 size={14}/></span>
   <span className="island-label">{running?'Focus session':state.finished?'Session complete':lesson?'Lesson '+lesson:'Study mode'}</span>
   <span className="island-time">{running||state.finished||state.remaining!==state.duration?clockLabel(state.remaining):'Focus'}</span>
   <ChevronDown size={13} aria-hidden="true" className={open?'rotate-180':''}/>
  </button>
  {open&&<section id={id} data-island-panel aria-label="Focus session controls" className="academy-island-panel">
   <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-slate-300">Focus timer</span><button type="button" aria-label="Close focus controls" onClick={close} className="island-icon-button"><X size={17}/></button></div>
   <p data-focus-clock className="island-clock" aria-label="Remaining focus time">{clockLabel(state.remaining)}</p>
   <div className="flex justify-center gap-2" aria-label="Focus duration">{[5,15,25].map(minutes=><button key={minutes} type="button" aria-pressed={state.duration===minutes*60} disabled={running} onClick={()=>state.choose(minutes)} className="island-preset">{minutes} min</button>)}</div>
   <div className="mt-4 flex gap-2"><button type="button" onClick={running?state.pause:state.start} className="island-primary">{running?<Pause size={16}/>:<Play size={16}/>} {running?'Pause focus':'Start focus'}</button><button type="button" onClick={state.reset} aria-label="Reset focus timer" className="island-icon-button"><RotateCcw size={17}/></button></div>
   {state.finished&&<p role="status" className="mt-3 text-sm text-emerald-300">Focus session complete. Take a short break.</p>}
   <p className="mt-3 text-xs leading-5 text-slate-400">Optional timer; it survives in-app navigation but resets on a full reload. It does not award course credit.</p>
   <Link href="/learn/dashboard" onClick={()=>setOpen(false)} className="mt-3 flex items-center gap-2 border-t border-white/15 pt-3 text-sm font-semibold text-slate-100"><BookOpen size={15}/> Learning progress</Link>
  </section>}
 </div>;
}
