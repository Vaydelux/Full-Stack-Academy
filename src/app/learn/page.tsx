import type {Metadata} from 'next';
import Link from 'next/link';
import {PublishedLessonExplorer} from '@/components/course/PublishedLessonExplorer';
import {CourseStart} from '@/components/course/CourseStart';
import type {DiscoverableLesson} from '@/lib/academy/lesson-discovery';
import {MDX_METADATA} from '@/lib/academy/published';
import {moduleMap,modulesByTrack,summary,trackMap,TRACK_GROUPS} from '@/lib/academy/curriculum';
import {readCurriculumAccess} from '@/lib/academy/course-progress-server';
import {DocShell} from '@/components/course/DocShell';

export const metadata:Metadata={title:'Learning Paths | Full-Stack Engineering Academy',description:'Learn full-stack engineering step by step across 28 tracks and 889 authored topics.'};
export default function CourseIndex(){
 const access=readCurriculumAccess();
 const curriculumCatalog:DiscoverableLesson[]=access.map(lesson=>{
  const meta=lesson.access==='published'?MDX_METADATA.get(lesson.id):undefined;
  return {id:lesson.id,title:meta?.title??lesson.title,moduleId:lesson.moduleId,moduleTitle:moduleMap.get(lesson.moduleId)?.title??lesson.module,level:meta?.level??lesson.level,minutes:meta?.estimatedMinutes??lesson.estimatedMinutes,description:meta?.description??moduleMap.get(lesson.moduleId)?.outcome??'',access:lesson.access};
 });
 const available=access.filter(x=>x.access!=='planned').length;
 return <DocShell showNavigation={false}>
  <div data-course-home className="mx-auto max-w-4xl space-y-7">
   <section><p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">Full-stack engineering · Course V1</p>
    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Learn modern full-stack engineering</h1>
    <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">Start with the foundations. Read a lesson, practice the concepts, then move to the next topic.</p>
    <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">{available} available topics · {summary.tracks} tracks · {summary.modules} modules</p>
   </section>
   <CourseStart catalog={access.map(({id,access})=>({id,access}))}/>
   <details id="find-lessons" className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#111827]"><summary className="cursor-pointer text-sm font-semibold">Search all {available} topics</summary><PublishedLessonExplorer catalog={curriculumCatalog} edition="unified" /></details>
   <section aria-labelledby="tracks-title"><h2 id="tracks-title" className="text-xl font-bold">Your curriculum</h2><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Follow the course in order, or choose a track.</p>
    <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-[#111827]">
     {TRACK_GROUPS.map((group,index)=><details key={group.id} open={index===0?true:undefined} data-course-group={group.id} className="px-4 py-3 sm:px-5">
      <summary className="cursor-pointer rounded py-2 text-sm font-semibold focus-visible:outline-2"><span className="mr-2 font-mono text-xs text-cyan-700 dark:text-cyan-300">{String(index+1).padStart(2,'0')}</span>{group.name}<span className="ml-2 text-xs font-normal text-slate-500">{group.trackIds.length} tracks</span></summary>
      <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{group.subjects}</p>
      <ul className="mt-3 space-y-1">{group.trackIds.map(id=>{const track=trackMap.get(id);if(!track)return null;const topics=access.filter(l=>l.trackId===id&&l.access!=='planned').length;return <li key={id}><Link data-course-track={id} href={'/learn/track/'+id} className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-100 dark:hover:bg-white/5"><span className="font-mono text-xs text-cyan-700 dark:text-cyan-300">{id}</span><span className="min-w-0 flex-1 break-words text-sm font-medium">{track.title}<span className="mt-1 block text-xs font-normal text-slate-500">{modulesByTrack.get(id)?.length??0} modules · {topics} topics</span></span><span aria-hidden="true" className="text-slate-400">→</span></Link></li>})}</ul>
     </details>)}
    </div>
   </section>
   <section aria-label="More learning resources" className="border-t border-slate-200 pt-5 dark:border-white/10"><h2 className="text-base font-bold">Learning resources</h2><div className="mt-3 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-cyan-700 dark:text-cyan-300"><Link href="/learn/projects" className="hover:underline">Practice projects</Link><Link href="/learn/reading/supplements" className="hover:underline">Practice exercises</Link><Link href="/reference" className="hover:underline">Reference library</Link><Link href="/learn/roadmap" className="hover:underline">Curriculum roadmap</Link></div></section>
  </div>
 </DocShell>;
}
