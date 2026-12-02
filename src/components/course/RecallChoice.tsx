'use client';
import {useId,useState} from 'react';
import {CheckCircle2,RotateCcw} from 'lucide-react';

/** Source-backed active recall without invoking the guided completion store. */
export function RecallChoice({question,choices,answer,explanation,misconception}:{question:string;choices:string[];answer:number;explanation:string;misconception:string}){
 const name=useId(),[selected,setSelected]=useState<number|null>(null),[checked,setChecked]=useState(false);
 const correct=checked&&selected===answer;
 return <section data-recall-choice aria-label="Active recall question" className="academy-interactive-card my-5">
  <p className="academy-activity-kicker">Pause &amp; recall</p>
  <fieldset className="mt-3"><legend className="text-base font-semibold leading-7">{question}</legend><div className="mt-3 space-y-2">{choices.map((choice,i)=><label key={i} className={'academy-choice '+(selected===i?'is-selected':'')}><input type="radio" name={name} checked={selected===i} onChange={()=>{setSelected(i);setChecked(false)}}/><span>{String.fromCharCode(65+i)}. {choice}</span></label>)}</div></fieldset>
  <button type="button" className="academy-primary-action mt-4 min-h-11 px-5 text-sm font-semibold disabled:opacity-50" disabled={selected===null} onClick={()=>setChecked(true)}>Check my answer</button>
  {checked&&<div role="status" className="academy-demo-result mt-4"><p className="flex items-center gap-2 font-bold">{correct&&<CheckCircle2 size={17}/>} {correct?'Correct — nice work.':'Not quite — try again.'}</p><p className="mt-2 text-sm leading-6">{correct?explanation:misconception}</p>{!correct&&<button type="button" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold underline" onClick={()=>{setSelected(null);setChecked(false)}}><RotateCcw size={14}/> Try again</button>}</div>}
  <details className="mt-4"><summary className="cursor-pointer text-sm font-semibold">Review answer and explanation</summary><p className="mt-2 text-sm leading-6">Answer: {String.fromCharCode(65+answer)}. {explanation}</p><p className="mt-2 text-sm leading-6">{misconception}</p></details>
  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Recall practice only. It does not award completion credit.</p>
 </section>
}
