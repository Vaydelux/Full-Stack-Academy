'use client';
import {useId,useState,useEffect,useSyncExternalStore} from 'react';
import {useAcademy} from '@/lib/academy/store';
import {lessonAssessmentPolicy,PUBLISHED_LESSON_IDS} from '@/lib/academy/published';
import {mayRecordWritten} from '@/lib/academy/assessment-policy.mjs';
import {useDraftLessonScope} from './DraftLessonScope';
const subscribe=()=>()=>{},clientReady=()=>true,serverReady=()=>false;
export function WrittenKnowledgeCheck({lessonId,revision,questions,guide}:{lessonId:string;revision:string;questions:string[];guide:string}){
 const prefix=useId(),ready=useSyncExternalStore(subscribe,clientReady,serverReady),draft=useDraftLessonScope();
 const hydrated=useAcademy(s=>s.hydrated),hydrate=useAcademy(s=>s.hydrate),saved=useAcademy(s=>s.progress.writtenReviews[lessonId]),record=useAcademy(s=>s.markWrittenReviewed),reset=useAcademy(s=>s.resetWrittenReview);
 const enabled=mayRecordWritten(lessonAssessmentPolicy(lessonId),revision,PUBLISHED_LESSON_IDS.includes(lessonId),draft);
 useEffect(()=>{if(enabled&&!hydrated)hydrate();},[enabled,hydrated,hydrate]);
 const [answers,setAnswers]=useState<string[]>(()=>questions.map(()=>'')),[review,setReview]=useState(false),[confirmed,setConfirmed]=useState(false);
 const complete=questions.length>=2&&answers.length===questions.length&&answers.every(a=>a.trim().length>0),acknowledged=enabled?saved===revision:confirmed;
 function invalidate(){setReview(false);setConfirmed(false);if(enabled&&saved===revision)reset(lessonId);}
 return <section aria-label="Written knowledge check" aria-busy={!ready} className="my-6 min-w-0 space-y-4 rounded-xl border border-slate-200 p-4 dark:border-white/10">
 <h2 className="text-lg font-bold">Written knowledge check</h2><p className="text-sm leading-6">Write responses, compare them with the original marking guide and confirm your own review. Answers are not saved or sent. This is not a grade or certification.</p>
 {!enabled&&<p className="text-sm font-semibold">Preview only — no course credit can be recorded.</p>}
 {questions.map((q,i)=><div key={i}><label htmlFor={prefix+'-'+i} className="block text-sm font-semibold break-words">{i+1}. {q}</label><textarea id={prefix+'-'+i} value={answers[i]} disabled={!ready} maxLength={2000} rows={3} onChange={e=>{const value=e.target.value;setAnswers(a=>a.map((x,j)=>j===i?value:x));invalidate();}} className="mt-2 w-full min-w-0 rounded-lg border border-slate-400 bg-white p-3 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-700 dark:border-slate-500 dark:bg-slate-900 dark:text-slate-100" /></div>)}
 <div className="flex flex-wrap gap-3"><button type="button" disabled={!ready||!complete} onClick={()=>setReview(true)} className="rounded-lg bg-cyan-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">Compare with marking guide</button><button type="button" disabled={!ready} onClick={()=>{setAnswers(questions.map(()=>''));invalidate();}} className="rounded-lg border border-slate-400 px-4 py-2 text-sm font-semibold">Clear written responses</button></div>
 {review&&<div className="rounded-lg border border-cyan-500/40 p-3 text-sm leading-6"><p className="font-bold">Original marking guide</p><p className="mt-2 whitespace-pre-line">{guide}</p><button type="button" disabled={!complete||(enabled&&!hydrated)||acknowledged} onClick={()=>{if(!complete||!review)return;if(enabled)record(lessonId,revision);else setConfirmed(true);}} className="mt-3 rounded-lg bg-cyan-700 px-4 py-2 font-bold text-white disabled:opacity-60">Confirm my self-review</button></div>}
 <p role="status" className="text-sm">{acknowledged?(enabled?'Written self-review recorded locally — not independently graded.':'Preview self-review complete — no course credit recorded.'):'Self-review not confirmed.'}</p>
 </section>;
}
