'use client';
import { useState } from 'react';
import Link from 'next/link';

type Entry = { id: string; title: string; scope: string; environment: string };
const pageSize=24;
const phase=(id:string)=>Number(id.slice(0,2))<=18?'P5':Number(id.slice(0,2))<=23?'P6':'P7';
const control='mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-white/20 dark:bg-slate-900';
export function SupplementaryReviewExplorer({entries}:{entries:readonly Entry[]}) {
 const [query,setQuery]=useState(''),[selected,setSelected]=useState('all'),[environment,setEnvironment]=useState('all'),[track,setTrack]=useState('all'),[visible,setVisible]=useState(pageSize);
 const tracks=[...new Set(entries.map(row=>row.id.slice(0,2)))].sort();
 const filtered=entries.filter(row=>(selected==='all'||phase(row.id)===selected)&&(environment==='all'||row.environment===environment)&&(track==='all'||row.id.startsWith(track+'.'))&&(row.id+' '+row.title+' '+row.scope).toLowerCase().includes(query.trim().toLowerCase()));
 const dirty=query!==''||selected!=='all'||environment!=='all'||track!=='all';
 return <section aria-label="Supplementary exercise catalog" className="mt-6 min-w-0 space-y-4">
  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
   <label className="text-sm font-semibold">Search exercises<input type="search" maxLength={160} value={query} onChange={e=>{setQuery(e.target.value);setVisible(pageSize);}} className={control} placeholder="Topic ID or skill"/></label>
   <label className="text-sm font-semibold">Environment<select value={environment} onChange={e=>{setEnvironment(e.target.value);setVisible(pageSize);}} className={control}><option value="all">All environments</option><option value="local-node">Local Node.js</option><option value="isolated-hosted">Isolated hosted</option></select></label>
   <label className="text-sm font-semibold">Phase<select value={selected} onChange={e=>{setSelected(e.target.value);setTrack('all');setVisible(pageSize);}} className={control}><option value="all">All phases</option><option value="P5">P5 · Application services</option><option value="P6">P6 · Operations and architecture</option><option value="P7">P7 · Platforms and capstones</option></select></label>
   <label className="text-sm font-semibold">Track<select value={track} onChange={e=>{setTrack(e.target.value);setVisible(pageSize);}} className={control}><option value="all">All tracks</option>{tracks.filter(id=>selected==='all'||phase(id)===selected).map(id=><option key={id} value={id}>Track {id}</option>)}</select></label>
  </div>
  <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm text-slate-600 dark:text-slate-300">{filtered.length} of {entries.length} exercises · showing {Math.min(visible,filtered.length)}</p>{dirty&&<button type="button" onClick={()=>{setQuery('');setSelected('all');setEnvironment('all');setTrack('all');setVisible(pageSize);}} className="min-h-11 text-sm font-semibold text-cyan-700 underline dark:text-cyan-300">Clear exercise filters</button>}</div>
  <ul className="grid gap-3 md:grid-cols-2">{filtered.slice(0,visible).map(row=><li key={row.id} data-exercise-card={row.id} className="min-w-0 rounded-xl border border-slate-200 p-4 dark:border-white/10">
   <span className="text-xs font-mono text-slate-600 dark:text-slate-300">{row.id} · {phase(row.id)}</span>
   <h2 className="mt-1 break-words text-base font-bold"><Link href={'/learn/'+row.id+'#supplementary-practice'} className="underline underline-offset-2">{row.title}</Link></h2>
   <p className="mt-2 text-xs font-medium">{row.environment==='local-node'?'Local Node exercise':'Optional isolated hosted exercise'}</p>
   <Link href={'/learn/'+row.id+'#supplementary-practice'} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-cyan-700 underline dark:text-cyan-300">Open exercise <span className="sr-only">{row.id}</span></Link>
   <details className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300"><summary className="cursor-pointer">Reference scope and limitations</summary><p className="mt-1">{row.scope}</p></details>
  </li>)}</ul>
  {filtered.length===0&&<p>No matching exercises. Change the search or filters.</p>}
  {visible<filtered.length&&<button type="button" onClick={()=>setVisible(n=>n+pageSize)} className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold dark:border-white/20">Show more exercises</button>}
 </section>;
}
