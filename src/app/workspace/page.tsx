import Workspace from '@/components/workspace/Workspace';
import { WorkspaceCourseProvider } from '@/components/workspace/WorkspaceCourseContext';
import { readCurriculumAccess } from '@/lib/academy/course-progress-server';

export default function Page() {
  const catalog=readCurriculumAccess().map(({id,access})=>({id,access}));
  return <WorkspaceCourseProvider catalog={catalog}><Workspace /></WorkspaceCourseProvider>;
}
