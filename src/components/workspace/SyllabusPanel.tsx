'use client';
import {useMemo,useState} from 'react';
import Link from 'next/link';
import {motion} from 'framer-motion';
import {ArrowRight,BookOpen,CheckCircle2,ChevronDown,ChevronRight,FileCode2,Search,StickyNote} from 'lucide-react';
import {lessonMap,lessons,lessonsByModule,lessonsByTrack,modulesByTrack,references,summary,tracks} from '@/lib/academy/curriculum';
import {useAcademy} from '@/lib/academy/store';
import {useWorkspaceCourse,useWorkspaceLessonNavigation} from './WorkspaceCourseContext';
import type {CurriculumLesson} from '@/lib/academy/types';

export function ProgressRing({
  percent,
  size = 30,
  stroke = 3,
  color = '#00F0FF',
  trackColor = 'rgba(148,163,184,0.2)',
  children,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (clamped / 100) * c }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  );
}


export default function SyllabusPanel({fullHeight=false,onNavigate}:{fullHeight?:boolean;onNavigate?:()=>void}={}){
 const open=useAcademy(s=>s.syllabusOpen),toggle=useAcademy(s=>s.toggleSyllabus);
 const tab=useAcademy(s=>s.sidebarTab),setTab=useAcademy(s=>s.setSidebarTab);
 const query=useAcademy(s=>s.searchQuery),setQuery=useAcademy(s=>s.setSearchQuery);
 const selected=useAcademy(s=>s.selectedLessonId),selectedRef=useAcademy(s=>s.selectedReferenceId),activeView=useAcademy(s=>s.activeView);
 const choose=useWorkspaceLessonNavigation(),chooseRef=useAcademy(s=>s.selectReference);
 const progress=useAcademy(s=>s.progress);
 const expandedTrack=useAcademy(s=>s.expandedTrack),setTrack=useAcademy(s=>s.setExpandedTrack);
 const expandedModule=useAcademy(s=>s.expandedModule),setModule=useAcademy(s=>s.setExpandedModule);
 const {access,coverage,completed,ready,studyUnavailable}=useWorkspaceCourse();
 const [filter,setFilter]=useState<'all'|'published'|'reading'>('all');
 const [limit,setLimit]=useState(80);
 const q=query.trim().toLowerCase();
 const noteIds=useMemo(()=>Object.keys(progress.notes).filter(id=>progress.notes[id]?.trim()),[progress.notes]);
 const matches=useMemo(()=>lessons.filter(l=>(filter==='all'||access.get(l.id)===filter)&&(!q||`${l.id} ${l.title} ${l.track} ${l.module}`.toLowerCase().includes(q))),[access,filter,q]);
 const refs=useMemo(()=>references.filter(r=>!q||`${r.id} ${r.title} ${r.category}`.toLowerCase().includes(q)),[q]);
 const navigate=(id:string)=>{choose(id);onNavigate?.();};
 const setSearch=(value:string)=>{setQuery(value);setLimit(80);};
 const pct=coverage.available?Math.round(100*coverage.done/coverage.available):0;
 const flat=Boolean(q)||filter!=='all';
 const label=(id:string)=>access.get(id)==='published'?'Guided':access.get(id)==='reading'?'Reading':'Planned';
 const lessonRow=(l:CurriculumLesson)=>(
  <button key={l.id} type="button" data-workspace-topic={l.id} data-workspace-format={access.get(l.id)} onClick={()=>navigate(l.id)}
   className={`flex min-h-8 w-full items-center gap-1.5 rounded-md px-2 py-1 text-left text-xs ${activeView==='lesson'&&selected===l.id?'bg-cyan-500/10 font-semibold text-cyan-700 dark:text-cyan-300':'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'}`}>
   {completed.has(l.id)?<CheckCircle2 size={13} className="shrink-0 text-emerald-500" aria-label="Studied"/>:<span className={`h-1.5 w-1.5 shrink-0 rounded-full ${access.get(l.id)==='reading'?'bg-violet-400':'bg-cyan-500'}`} aria-hidden="true"/>}
   <span className="min-w-0 flex-1 break-words">{l.id} · {l.title}</span>
   <span className="shrink-0 text-[9px] text-slate-500 dark:text-slate-400">{label(l.id)}</span>
  </button>
 );
 return <section aria-label="Curriculum and reference navigation" className={fullHeight?'flex min-h-0 flex-1 flex-col overflow-hidden':'shrink-0 border-b border-slate-200 dark:border-white/10'}>
  <button type="button" onClick={fullHeight?undefined:toggle} disabled={fullHeight} aria-expanded={open||fullHeight} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
   {open||fullHeight?<ChevronDown size={13}/>:<ChevronRight size={13}/>} Curriculum &amp; reference
   <span className="ml-auto text-right font-mono normal-case tracking-normal">{summary.tracks} tracks · {coverage.available} topics</span>
  </button>
  {(open||fullHeight)&&<div className={fullHeight?'flex min-h-0 flex-1 flex-col px-3 pb-3':'flex max-h-[42vh] flex-col px-3 pb-3'}>
   <section data-workspace-progress aria-label="Whole course progress" className="mb-2.5 rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
    <div className="flex items-center gap-2">
     <ProgressRing percent={pct} size={30} stroke={2.5} color="#10B981"><span className="text-[9px] font-bold">{pct}%</span></ProgressRing>
     <div className="min-w-0 flex-1"><p data-workspace-progress-count className="text-xs font-bold">{coverage.done} / {coverage.available} topics studied</p><p className="text-[10px] text-slate-500">{coverage.available} available · {summary.referenceSubjects} references</p></div>
     <button type="button" disabled={!ready||!coverage.nextId||studyUnavailable} onClick={()=>{if(coverage.nextId)navigate(coverage.nextId)}} className="flex shrink-0 items-center gap-1 rounded-lg border border-cyan-600/30 bg-cyan-500/10 px-2 py-1 text-[11px] font-semibold text-cyan-700 disabled:opacity-50 dark:text-cyan-300">Continue <ArrowRight size={12}/></button>
    </div>
    <div className="mt-2 space-y-1 border-t border-slate-200 pt-2 text-[11px] text-slate-600 dark:border-white/10 dark:text-slate-300">
     <p className="flex justify-between gap-2"><span>Guided completion</span><span data-workspace-guided-count>{coverage.guidedDone} / {coverage.guided}</span></p>
     <p className="flex justify-between gap-2"><span>Independent study</span><span data-workspace-reading-count>{studyUnavailable?'Unavailable':coverage.readingDone+' / '+coverage.reading}</span></p>
     {studyUnavailable&&<p role="status" className="text-xs">Study storage could not be read. Your guided progress is separate.</p>}
     <Link href="/learn/dashboard" className="text-cyan-700 underline dark:text-cyan-300">View progress &amp; backups</Link>
    </div>
   </section>
   <div className="mb-2 flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 dark:border-white/10">
    {([{id:'curriculum',text:'Curriculum',icon:FileCode2},{id:'reference',text:'References',icon:BookOpen},{id:'notes',text:'Notes ('+noteIds.length+')',icon:StickyNote}] as const).map(item=><button key={item.id} type="button" onClick={()=>{setTab(item.id);setLimit(80)}} aria-pressed={tab===item.id} className={`flex min-h-7 flex-1 items-center justify-center gap-1 rounded-md text-[11px] font-medium ${tab===item.id?'bg-slate-100 dark:bg-white/10':'text-slate-500'}`}><item.icon size={12}/>{item.text}</button>)}
   </div>
   {tab!=='notes'&&<div className="mb-2 flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1 dark:border-white/10"><Search size={13} className="shrink-0 text-slate-500"/><input aria-label="Filter navigation list" placeholder={tab==='reference'?'Search '+summary.referenceSubjects+' references...':'Search all '+coverage.available+' topics...'} value={query} onChange={e=>setSearch(e.target.value)} className="min-w-0 flex-1 bg-transparent text-xs outline-none"/></div>}
   {tab==='curriculum'&&<div className="mb-2 flex gap-1" aria-label="Lesson format">{([{id:'all',text:'All '+coverage.available},{id:'published',text:'Guided '+coverage.guided},{id:'reading',text:'Reading '+coverage.reading}] as const).map(item=><button type="button" key={item.id} aria-pressed={filter===item.id} onClick={()=>{setFilter(item.id);setLimit(80)}} className={`min-h-8 flex-1 rounded-md border px-1 text-[10px] font-semibold ${filter===item.id?'border-cyan-600/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300':'border-slate-200 text-slate-500 dark:border-white/10'}`}>{item.text}</button>)}</div>}
   <div className="min-h-0 flex-1 overflow-y-auto pr-1">
    {tab==='notes'&&(noteIds.length?noteIds.map(id=><button type="button" key={id} onClick={()=>navigate(id)} className="mb-1 w-full rounded-lg border border-slate-200 p-2 text-left text-xs dark:border-white/10"><strong>{id} · {lessonMap.get(id)?.title??'Lesson note'}</strong><p className="truncate text-slate-500">{progress.notes[id]}</p></button>):<p className="py-4 text-center text-xs text-slate-500">Saved lesson notes appear here.</p>)}
    {tab==='reference'&&<><p role="status" className="px-2 py-1 text-[10px] text-slate-500">{refs.length} matching references</p>{refs.slice(0,limit).map(ref=><button key={ref.id} type="button" onClick={()=>{chooseRef(ref.id);onNavigate?.()}} className={`flex w-full items-center gap-1 rounded-md px-2 py-2 text-left text-xs ${activeView==='reference'&&selectedRef===ref.id?'bg-violet-500/10':'hover:bg-slate-100 dark:hover:bg-white/5'}`}><span className="min-w-0 flex-1 break-words">{ref.title}</span><span className="text-[10px] text-slate-500">{ref.category}</span></button>)}{refs.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+80)} className="w-full py-2 text-xs text-cyan-700 dark:text-cyan-300">Show more references</button>}</>}
    {tab==='curriculum'&&flat&&<><p role="status" data-workspace-match-count className="px-2 py-1 text-[10px] text-slate-500">{matches.length} matching topics</p>{matches.slice(0,limit).map(lessonRow)}{matches.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+80)} className="w-full py-2 text-xs text-cyan-700 dark:text-cyan-300">Show more topics</button>}</>}
    {tab==='curriculum'&&!flat&&<ul className="space-y-1">{tracks.map(track=>{
     const trackLessons=lessonsByTrack.get(track.id)??[],mods=modulesByTrack.get(track.id)??[],isOpen=expandedTrack===track.id;
     const guided=trackLessons.filter(l=>access.get(l.id)==='published').length,reading=trackLessons.filter(l=>access.get(l.id)==='reading').length;
     return <li key={track.id}><button data-workspace-track={track.id} type="button" aria-expanded={isOpen} onClick={()=>setTrack(isOpen?'':track.id)} className={`flex w-full items-center gap-2 rounded-xl border p-2 text-left ${isOpen?'border-violet-500/30 bg-violet-500/5':'border-transparent hover:border-slate-200 dark:hover:border-white/10'}`}>
      <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 font-mono text-xs font-bold text-cyan-700 dark:text-cyan-300">{track.id}</span><span className="min-w-0 flex-1"><span className="block break-words text-xs font-semibold">{track.title}</span><span className="block text-[10px] text-slate-500">{mods.length} modules · {trackLessons.length} topics</span></span><span className="shrink-0 text-[9px] text-emerald-700 dark:text-emerald-300">{guided&&reading?'Mixed':guided?'Guided':reading?'Reading':'Planned'}</span>
     </button>{isOpen&&<ul className="my-1 ml-3 space-y-1 border-l border-slate-200 pl-2 dark:border-white/10">{mods.map(mod=><li key={mod.id}><button type="button" aria-expanded={expandedModule===mod.id} onClick={()=>setModule(expandedModule===mod.id?'':mod.id)} className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5">{expandedModule===mod.id?<ChevronDown size={12} className="shrink-0"/>:<ChevronRight size={12} className="shrink-0"/>}<span className="min-w-0 flex-1 break-words">{mod.id} · {mod.title}</span><span className="text-[10px] text-slate-500">{mod.lessonCount}</span></button>{expandedModule===mod.id&&<div className="ml-2 border-l border-slate-200 pl-1 dark:border-white/10">{(lessonsByModule.get(mod.id)??[]).map(lessonRow)}</div>}</li>)}</ul>}</li>
    })}</ul>}
   </div>
  </div>}
 </section>;
}
