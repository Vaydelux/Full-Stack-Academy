'use client';
import { createContext,useContext,useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { AUTHORED_LESSONS } from '@/lib/academy/authored-content';
import { useAcademy } from '@/lib/academy/store';
import { useStudy } from '@/components/course/ReadingStudyProgress';
import { workspaceCoverage, type WorkspaceTopic } from '../../../scripts/workspace-coverage.mjs';

const CourseContext=createContext<readonly WorkspaceTopic[]|null>(null);
export function WorkspaceCourseProvider({catalog,children}:{catalog:readonly WorkspaceTopic[];children:React.ReactNode}){
 return <CourseContext.Provider value={catalog}>{children}</CourseContext.Provider>;
}
export function useWorkspaceCatalog(){
 const catalog=useContext(CourseContext);
 if(!catalog)throw Error('Workspace course inventory missing');
 const access=useMemo(()=>new Map(catalog.map(t=>[t.id,t.access])),[catalog]);
 return {catalog,access};
}
export function useWorkspaceCourse(){
 const {catalog,access}=useWorkspaceCatalog();
 const complete=useAcademy(s=>s.progress.complete);
 const hydrated=useAcademy(s=>s.hydrated);
 const {ready,ids}=useStudy();
 const coverage=useMemo(()=>workspaceCoverage(catalog,complete,ids),[catalog,complete,ids]);
 const completed=useMemo(()=>new Set(catalog.filter(t=>t.access==='published'?complete[t.id]===true:t.access==='reading'&&ids?.includes(t.id)).map(t=>t.id)),[catalog,complete,ids]);
 return {catalog,access,coverage,completed,ready:hydrated&&ready,studyUnavailable:ready&&ids===null};
}
export function useWorkspaceLessonNavigation(){
 const {access}=useWorkspaceCatalog();
 const router=useRouter();
 const select=useAcademy(s=>s.selectLesson);
 return (id:string)=>{
  if(!access.has(id))return;
  if(access.get(id)==='reading'||(access.get(id)==='published'&&!AUTHORED_LESSONS[id]))router.push('/learn/'+id);
  else select(id);
 };
}
