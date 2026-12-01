'use client';
import { useState } from 'react';
import Link from 'next/link';
type Entry = { id: string; title: string; scope: string; environment: string };
function phase(id: string) { const n = Number(id.slice(0,2)); return n <= 18 ? 'P5' : n <= 23 ? 'P6' : 'P7'; }
export function SupplementaryReviewExplorer({entries}:{entries: readonly Entry[]}) {
 const [query,setQuery]=useState(''),[selected,setSelected]=useState('all');
 const filtered=entries.filter(row=>(selected==='all'||phase(row.id)===selected)&&(row.id+' '+row.title+' '+row.scope).toLowerCase().includes(query.trim().toLowerCase()));
 return <section aria-label="Supplementary exercise catalog" className="mt-6 min-w-0 space-y-4">
  <div className="grid gap-3 sm:grid-cols-[1fr_9rem]">
   <label className="text-sm font-semibold">Search exercises<input aria-label="Search exercises" type="search" value={query} onChange={e=>setQuery(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 bg-transparent p-2 text-sm dark:border-white/20" placeholder="Topic ID or skill" /></label>
   <label className="text-sm font-semibold">Phase<select aria-label="Phase" value={selected} onChange={e=>setSelected(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-white/20 dark:bg-slate-900"><option value="all">All phases</option><option value="P5">P5</option><option value="P6">P6</option><option value="P7">P7</option></select></label>
  </div>
  <p role="status" className="text-sm text-slate-600 dark:text-slate-300">{filtered.length} of {entries.length} exercises</p>
  <ul className="grid gap-3 md:grid-cols-2">{filtered.map(row=><li key={row.id} className="min-w-0 rounded-xl border border-slate-200 p-4 dark:border-white/10">
   <span className="text-xs font-mono text-slate-500">{row.id} · {phase(row.id)}</span>
   <h2 className="mt-1 text-base font-bold"><Link href={'/learn/'+row.id} className="underline underline-offset-2">{row.title}</Link></h2>
   <p className="mt-2 text-xs font-medium">{row.environment==='local-node'?'Local Node exercise':'Isolated hosted exercise'}</p>
   <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{row.scope}</p>
  </li>)}</ul>
  {filtered.length===0&&<p>No matching exercises. Change the search or phase.</p>}
 </section>;
}
