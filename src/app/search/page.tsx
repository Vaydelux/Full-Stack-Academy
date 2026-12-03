import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, FileCode2, Search } from 'lucide-react';
import { DocShell } from '@/components/course/DocShell';
import { readCurriculumAccess } from '@/lib/academy/course-progress-server';
import { AUTHORED_REFERENCES } from '@/lib/academy/authored-content';
import { references } from '@/lib/academy/curriculum';
import { normalizeDiscoveryQuery, searchAcademy } from '../../../scripts/academy-discovery.mjs';

export const metadata: Metadata={title:'Search academy | Full-Stack Engineering Academy',robots:{index:false,follow:true}};
type Params={q?:string|string[];scope?:string|string[];page?:string|string[]};
const optionClass='bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100';
const quickTerms=['useState','PostgreSQL','Next.js','Zod','Redis','NestJS'];

export default async function SearchPage({searchParams}:{searchParams:Promise<Params>}>){
 const params=await searchParams;
 const query=typeof params.q==='string'?params.q.slice(0,160).trim():'';
 const scope=params.scope==='lessons'||params.scope==='references'?params.scope:'all';
 const page=typeof params.page==='string'&&/^\d{1,6}$/.test(params.page)?Number(params.page):1;
 const byId=new Map(AUTHORED_REFERENCES.map(x=>[x.id,x]));
 const lessonRows=normalizeDiscoveryQuery(query)&&scope!=='references'?readCurriculumAccess().map(x=>({id:x.id,title:x.title,context:x.track+' · '+x.module,summary:x.level,status:x.access==='published'?'Published':x.access==='reading'?'Reading · lab pending':'Planned'})):[];
 const referenceRows=scope==='lessons'?[]:references.map(x=>({id:x.id,title:x.title,context:x.category,summary:byId.get(x.id)?.summary,status:byId.has(x.id)?'Authored draft':'Index only'}));
 const result=searchAcademy(lessonRows,referenceRows,query,scope,page);
 const href=(n:number)=>'/search?'+new URLSearchParams({q:query,scope,page:String(n)}).toString();

 return <DocShell>
  <header className="liquid-glass-elevated rounded-[14px] p-6 sm:p-8">
   <span className="glass-accent-pill inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em]">
    <Search aria-hidden="true" size={12} />
    Academy search
   </span>
   <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl dark:text-white">Search academy</h1>
   <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">Find curriculum topics and API references in one place. Reading editions and reference drafts do not grant course credit.</p>

   <form action="/search" method="get" role="search" className="liquid-glass-inset mt-6 grid min-w-0 gap-3 rounded-[14px] p-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_auto_auto] xl:items-end">
    <label className="min-w-0 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
     Search topics and references
     <span className="relative mt-1.5 block">
      <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input name="q" type="search" defaultValue={query} maxLength={160} placeholder="Hook, API, lesson ID or technology" className="liquid-glass-input min-h-11 w-full min-w-0 rounded-xl py-2 pl-10 pr-3.5 text-sm font-normal normal-case tracking-normal text-slate-900 placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500" />
     </span>
    </label>
    <label className="min-w-0 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 dark:text-slate-300">
     Search in
     <select name="scope" defaultValue={scope} className="liquid-glass-input mt-1.5 block min-h-11 w-full min-w-0 rounded-xl px-3.5 text-sm font-normal normal-case tracking-normal text-slate-900 dark:text-white">
      <option className={optionClass} value="all">Everything</option>
      <option className={optionClass} value="lessons">Curriculum</option>
      <option className={optionClass} value="references">References</option>
     </select>
    </label>
    <button type="submit" className="liquid-glass-btn-primary min-h-11 rounded-full px-6 text-sm font-semibold sm:col-span-2 xl:col-span-1">Search</button>
   </form>
  </header>

  {!query?(
   <section aria-label="Suggested searches" className="liquid-glass-card mt-6 rounded-[14px] p-6">
    <p className="text-sm text-slate-600 dark:text-slate-300">Try an API name, lesson ID or technology.</p>
    <div className="mt-4 flex flex-wrap gap-2">
     {quickTerms.map(term=>(
      <Link key={term} href={'/search?'+new URLSearchParams({q:term,scope:'all'}).toString()} className="liquid-glass-pill px-3.5 py-1.5 text-xs font-semibold glass-accent-text hover:underline">
       {term}
      </Link>
     ))}
    </div>
   </section>
  ):<>
   <div className="mt-6 flex flex-wrap items-center justify-between gap-2 px-1">
    <p role="status" className="text-sm font-medium tabular-nums text-slate-600 dark:text-slate-300">{result.total} matching results</p>
    {result.pages>1&&<span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">Page {result.page} of {result.pages}</span>}
   </div>
   <ul className="mt-3.5 space-y-3">
    {result.items.map(item=>(
     <li key={item.kind+':'+item.id} className="min-w-0">
      <Link href={(item.kind==='lesson'?'/learn/':'/reference/')+item.id} className="liquid-glass-card group block min-w-0 rounded-[14px] p-4 sm:p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-soft-border)]">
       <span className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span className={item.kind==='lesson'?'glass-accent-pill inline-flex items-center gap-1 px-2.5 py-0.5 font-semibold':'inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/[0.11] px-2.5 py-0.5 font-semibold text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300'}>
         {item.kind==='lesson'?<BookOpen aria-hidden="true" size={11} />:<FileCode2 aria-hidden="true" size={11} />}
         {item.kind==='lesson'?'Lesson':'Reference'}
        </span>
        <span className="break-words">{item.context}</span>
        <span aria-hidden="true">·</span>
        <span className="font-medium text-slate-700 dark:text-slate-300">{item.status}</span>
       </span>
       <span className="mt-2 block break-words text-base font-bold text-slate-950 transition-colors group-hover:text-[var(--accent)] dark:text-white">{item.title}</span>
       <span className="mt-1 block break-words text-xs leading-5 text-slate-600 dark:text-slate-300">{item.kind==='lesson'?item.id:item.summary}</span>
      </Link>
     </li>
    ))}
   </ul>
   {result.total===0&&<div className="liquid-glass-card mt-4 rounded-[14px] p-7 text-center text-sm text-slate-600 dark:text-slate-300">No results. Try a shorter term or change the search scope.</div>}
   {result.pages>1&&<nav aria-label="Search pagination" className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
    {result.page>1&&<Link href={href(result.page-1)} rel="prev" className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold"><ArrowLeft aria-hidden="true" size={14} />Previous</Link>}
    <span className="liquid-glass-pill px-4 py-1.5 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">Page {result.page} of {result.pages}</span>
    {result.page<result.pages&&<Link href={href(result.page+1)} rel="next" className="liquid-glass-btn-secondary inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold">Next<ArrowRight aria-hidden="true" size={14} /></Link>}
   </nav>}
  </>}
 </DocShell>;
}
