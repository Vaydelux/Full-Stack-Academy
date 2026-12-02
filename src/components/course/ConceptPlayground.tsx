'use client';
import {useState} from 'react';
import {SystemsPlayground} from './SystemsPlayground';
import {ArrowRight,Check,Code2} from 'lucide-react';
import {httpOutcome,accessOutcome,cacheOutcome,queueOutcome,percentile} from '../../../scripts/concept-models.mjs';

const demoIds=['00.01.05','02.02.01','15.01.02','15.02.03','16.01.03','16.04.07','19.04.02'] as const;
function Toggle({label,value,set}:{label:string;value:boolean;set:(next:boolean)=>void}){
 return <label className="academy-demo-control"><span>{label}</span><input type="checkbox" checked={value} onChange={e=>set(e.target.checked)} className="h-5 w-5 accent-blue-600"/></label>
}
function Result({title,children}:{title:string;children:React.ReactNode}){
 return <div className="academy-demo-result" aria-live="polite"><p className="text-xs font-semibold uppercase tracking-wider opacity-75">Observed model result</p><p className="mt-2 text-lg font-bold">{title}</p><div className="mt-2 text-sm leading-6">{children}</div></div>;
}
function HttpDemo(){
 const [method,setMethod]=useState('GET'),[route,setRoute]=useState('/tasks'),[valid,setValid]=useState(true);
 const result=httpOutcome(method,route,valid);
 return <><p>Predict the status code, then change the request. This simplified endpoint accepts a task title.</p><div className="academy-demo-controls"><label className="academy-demo-control">Method<select value={method} onChange={e=>setMethod(e.target.value)}><option>GET</option><option>POST</option></select></label><label className="academy-demo-control">Path<select value={route} onChange={e=>setRoute(e.target.value)}><option>/tasks</option><option>/missing</option></select></label>{method==='POST'&&<Toggle label="Valid title" value={valid} set={setValid}/>}</div><Result title={result.status+' '+result.label}><pre className="academy-model-code">{JSON.stringify(result.body,null,2)}</pre></Result><p className="academy-demo-note">A 422 response is a possible validation policy; APIs may choose a different 4xx contract.</p></>
}
function FlexDemo(){
 const [direction,setDirection]=useState<'row'|'column'>('row'),[justify,setJustify]=useState<'flex-start'|'center'|'space-between'>('space-between'),[gap,setGap]=useState(8);
 return <><p>Change the main axis, spacing and distribution. Predict where the three items will move.</p><div className="academy-demo-controls"><label className="academy-demo-control">Direction<select value={direction} onChange={e=>setDirection(e.target.value as typeof direction)}><option>row</option><option>column</option></select></label><label className="academy-demo-control">Justify content<select value={justify} onChange={e=>setJustify(e.target.value as typeof justify)}><option>flex-start</option><option>center</option><option>space-between</option></select></label><label className="academy-demo-control">Gap: {gap}px<input aria-label="Flex gap" type="range" min={0} max={24} value={gap} onChange={e=>setGap(Number(e.target.value))}/></label></div><div data-flex-preview className="academy-flex-preview" style={{display:'flex',flexDirection:direction,justifyContent:justify,gap}}>{['A','B','C'].map(item=><div key={item} className="academy-flex-item">{item}</div>)}</div><Result title="Live CSS"><pre className="academy-model-code">{'display: flex;\nflex-direction: '+direction+';\njustify-content: '+justify+';\ngap: '+gap+'px;'}</pre></Result></>
}
function AccessDemo(){
 const [authenticated,setAuthenticated]=useState(true),[editor,setEditor]=useState(true),[same,setSame]=useState(true);
 const result=accessOutcome(authenticated,editor?'editor':'viewer',same);
 return <><p>A learner requests an update to a task. Change the principal, role or ownership to see how the policy responds.</p><div className="academy-demo-controls"><Toggle label="Authenticated caller" value={authenticated} set={setAuthenticated}/><Toggle label="Editor role (off = viewer)" value={editor} set={setEditor}/><Toggle label="Task belongs to caller’s workspace" value={same} set={setSame}/></div><Result title={'HTTP '+result.status}>{result.reason}</Result><p className="academy-demo-note">Synthetic policy demonstration. A real application must enforce the policy server-side on every request.</p></>
}
function CacheDemo(){
 const [cached,setCached]=useState(true),[expired,setExpired]=useState(false);
 const r=cacheOutcome(cached,expired);
 return <><p>Explore the cache-aside read path. Make the cached entry absent or expired and follow the resulting steps.</p><div className="academy-demo-controls"><Toggle label="Entry exists in cache" value={cached} set={setCached}/><Toggle label="Entry has expired" value={expired} set={setExpired}/></div><Result title={r.hit?'Cache hit · 0 database reads':'Cache miss · 1 database read'}><ol className="academy-model-flow">{r.steps.map((s,i)=><li key={s}><span>{i+1}</span>{s}{i<r.steps.length-1&&<ArrowRight size={14} aria-hidden="true"/>}</li>)}</ol></Result><p className="academy-demo-note">This model omits concurrency, invalidation races and cache failure; those belong in the real implementation.</p></>
}
function QueueDemo(){
 const [failures,setFailures]=useState(2),[attempts,setAttempts]=useState(3);
 const r=queueOutcome(failures,attempts);
 return <><p>Simulate a worker that fails a fixed number of times before recovering. Change the retry budget.</p><div className="academy-demo-controls"><label className="academy-demo-control">Failures before recovery: {failures}<input aria-label="Failures before recovery" type="range" min={0} max={5} value={failures} onChange={e=>setFailures(Number(e.target.value))}/></label><label className="academy-demo-control">Maximum attempts: {attempts}<input aria-label="Maximum attempts" type="range" min={1} max={5} value={attempts} onChange={e=>setAttempts(Number(e.target.value))}/></label></div><Result title={r.terminal}><ol className="academy-model-flow">{r.states.map((s,i)=><li key={i}><span>{i+1}</span>{s}</li>)}</ol></Result><p className="academy-demo-note">The terminal outcome assumes one message and an idempotent consumer. Real retries can repeat deliveries.</p></>
}
function LatencyDemo(){
 const [slow,setSlow]=useState(2),[slowMs,setSlowMs]=useState(500);
 const sample=Array.from({length:20},(_,i)=>i>=20-slow?slowMs:40+i*3);
 const avg=Math.round(sample.reduce((a,b)=>a+b,0)/sample.length);
 const p95=percentile(sample,95);
 return <><p>Change a small group of slow requests. Compare the mean with the nearest-rank p95 from this synthetic 20-request sample.</p><div className="academy-demo-controls"><label className="academy-demo-control">Slow requests: {slow} / 20<input aria-label="Slow requests" type="range" min={0} max={6} value={slow} onChange={e=>setSlow(Number(e.target.value))}/></label><label className="academy-demo-control">Slow latency: {slowMs} ms<input aria-label="Slow latency" type="range" min={100} max={1000} step={50} value={slowMs} onChange={e=>setSlowMs(Number(e.target.value))}/></label></div><div className="academy-latency-chart" aria-label="Synthetic request durations">{sample.map((ms,i)=><div key={i} title={ms+' ms'} style={{height:Math.max(4,ms/Math.max(...sample)*100)+'%'}} className={i>=20-slow?'is-slow':''}/>)}</div><Result title={'p95 '+p95+' ms'}>Mean {avg} ms · {sample.length} synthetic requests. A few slow requests can dominate tail latency.</Result></>
}
export function ConceptPlayground({lessonId}:{lessonId:string}){
 if(!demoIds.some(id=>id===lessonId))return <SystemsPlayground key={lessonId} lessonId={lessonId}/>;
 const demo=lessonId==='00.01.05'?<HttpDemo/>:lessonId==='02.02.01'?<FlexDemo/>:lessonId.startsWith('15.')?<AccessDemo/>:lessonId==='16.01.03'?<CacheDemo/>:lessonId==='16.04.07'?<QueueDemo/>:<LatencyDemo/>;
 return <section data-concept-playground={lessonId} aria-label="Interactive concept playground" className="academy-interactive-card my-7"><div className="academy-activity-kicker"><Code2 size={18} aria-hidden="true"/> Try it · interactive model</div><h2 className="mt-2 text-xl font-bold">Make a prediction. Change something.</h2><div className="mt-3 space-y-4 text-sm leading-6">{demo}</div><p className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Check size={14} aria-hidden="true"/> Practice only — no completion or external service calls.</p></section>
}
