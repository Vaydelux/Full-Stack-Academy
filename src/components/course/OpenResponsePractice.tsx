'use client';
import {useId,useState,useSyncExternalStore} from 'react';

const subscribe=()=>()=>{};
const clientReady=()=>true;
const serverReady=()=>false;

export function OpenResponsePractice({questions,guide}:{questions:string[];guide:string}) {
 const prefix=useId();
 const ready=useSyncExternalStore(subscribe,clientReady,serverReady);
 const [answers,setAnswers]=useState<string[]>(()=>questions.map(()=>''));
 const [review,setReview]=useState(false);
 const [focus,setFocus]=useState(false),[step,setStep]=useState(0);
 const answered=answers.filter(x=>x.trim()).length;
 return <section aria-label="Written practice" aria-busy={!ready} className="academy-interactive-card my-6 min-w-0 space-y-4">
  <div className="academy-activity-kicker">Active recall</div><h2 className="text-lg font-bold">Written practice — original knowledge check</h2>
  <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">Write a response for each original question before opening the source assessment guidance. Use synthetic evidence only. Answers are temporary and will be lost if you reload or leave this lesson. Copy anything you want to keep. They are not sent or automatically graded.</p>
  <div className="flex flex-wrap items-center justify-between gap-2"><p data-written-progress className="text-sm font-semibold">{answered} of {questions.length} responses written</p><button type="button" aria-pressed={focus} onClick={()=>setFocus(v=>!v)} className="academy-secondary-action">{focus?'Show all questions':'Focus one question'}</button></div><progress aria-label="Written responses progress" max={questions.length||1} value={answered} className="h-2 w-full rounded-full accent-blue-600"/>
  {questions.map((q,i)=><div key={i} hidden={focus&&i!==step} className="space-y-2"><label htmlFor={prefix+'-'+i} className="block text-sm font-semibold break-words">{i+1}. {q}</label><textarea id={prefix+'-'+i} value={answers[i]} disabled={!ready} maxLength={2000} rows={3} onChange={e=>{const value=e.target.value;setAnswers(a=>a.map((x,j)=>j===i?value:x));setReview(false);}} className="w-full min-w-0 rounded-lg border border-slate-400 bg-white p-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-700 dark:border-slate-500 dark:bg-slate-900 dark:text-slate-100" /></div>)}
  {focus&&<div className="flex items-center justify-between gap-2"><button type="button" disabled={step===0} onClick={()=>setStep(n=>n-1)} className="academy-secondary-action disabled:opacity-40">Previous question</button><span className="text-xs">{step+1} / {questions.length}</span><button type="button" disabled={step===questions.length-1} onClick={()=>setStep(n=>n+1)} className="academy-secondary-action disabled:opacity-40">Next question</button></div>}
  <div className="flex flex-wrap gap-3"><button type="button" disabled={!ready||answers.some(x=>!x.trim())} onClick={()=>setReview(true)} className="rounded-lg bg-cyan-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Review my responses</button><button type="button" disabled={!ready} onClick={()=>{setAnswers(questions.map(()=>''));setReview(false);setStep(0);}} className="rounded-lg border border-slate-400 px-4 py-2 text-sm font-semibold">Clear responses</button></div>
  {review&&<div role="status" className="rounded-lg border border-cyan-500/40 p-3 text-sm leading-6"><p className="font-bold">Compare your responses against the lesson assessment guidance.</p><p className="mt-2 whitespace-pre-line">{guide||'Compare your responses with the knowledge check and assessment guidance in the lesson above.'}</p><p className="mt-2">Use the guide to check your understanding and revise your responses. No grade or completion credit has been recorded.</p></div>}
 </section>;
}
