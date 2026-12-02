import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {verifyPerformanceReview,performanceIds} from '../scripts/performance-rehearsal-guard.mjs';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const data = JSON.parse(read('data/curriculum.json'));
const refs = JSON.parse(read('data/reference-index.json'));
const authoredLessonIds = ['06.01.01', '07.02.01', '09.01.02', '15.02.04'];
const authoredRefIds = ['zod-safeparse', 'prisma-transaction', 'nestjs-canactivate', 'redis-set'];

test('learning and reference routes exist and have unique metadata', () => {
  for (const file of [
    'src/app/learn/page.tsx', 'src/app/learn/track/[trackId]/page.tsx',
    'src/app/learn/[lessonId]/page.tsx', 'src/app/reference/page.tsx',
    'src/app/reference/[referenceId]/page.tsx',
  ]) {
    assert.ok(fs.existsSync(path.join(root, file)), `Missing published route ${file}`);
    assert.match(read(file), /metadata|generateMetadata/);
  }
});

test('published IDs are backed by actual curriculum and reference entries', () => {
  const lessonIds = new Set(data.lessons.map((l) => l.id));
  const refIds = new Set(refs.entries.map((r) => r.id));
  for (const id of authoredLessonIds) assert.ok(lessonIds.has(id), `Unknown authored lesson ${id}`);
  for (const id of authoredRefIds) assert.ok(refIds.has(id), `Unknown authored reference ${id}`);
  assert.equal(data.tracks.length, 28);
  assert.equal(data.modules.length, 111);
});

test('planned topics are explicitly noindex; only published content enters sitemap', () => {
  const lesson = read('src/app/learn/[lessonId]/page.tsx');
  const ref = read('src/app/reference/[referenceId]/page.tsx');
  const sitemap = read('src/app/sitemap.ts');
  if(process.env.ACADEMY_PERFORMANCE_OFFLINE==='YES'){
    const fixture=verifyPerformanceReview(root);
    assert.deepEqual(fixture.topics,performanceIds);
    assert.match(lesson, /robots: \{ index: !performanceReviewIds\.has\(lessonId\) && Boolean\(authored \|\| mdxMeta\), follow: true \}/);
    assert.ok(lesson.includes('new Set('+JSON.stringify(performanceIds)+')'));
    assert.ok(sitemap.includes('PUBLISHED_LESSON_IDS.filter(id => !'+JSON.stringify(performanceIds)+'.includes(id))'));
  }else{
    assert.match(lesson, /robots: \{ index: Boolean\(authored \|\| mdxMeta\), follow: true \}/);
    assert.doesNotMatch(lesson,/performanceReviewIds/);
  }
  assert.match(ref, /robots: \{ index: Boolean\(authored\), follow: true \}/);
  assert.match(sitemap, /PUBLISHED_LESSON_IDS/);
  assert.match(sitemap, /AUTHORED_REFERENCES/);
  assert.doesNotMatch(sitemap, /summary\.plannedLessons/);
});

test('reading a deep link selects the requested lesson', () => {
  const workspace = read('src/components/workspace/Workspace.tsx');
  assert.match(workspace, /new URLSearchParams\(window\.location\.search\)\.get\('lesson'\)/);
  assert.match(workspace, /selectLesson\(deepLink\)/);
});

test('reference and lesson content includes real examples and completion explanations', () => {
  assert.match(read('src/app/reference/[referenceId]/page.tsx'), /authored\.minimalExample/);
  assert.match(read('src/app/reference/[referenceId]/page.tsx'), /authored\.productionExample/);
  assert.match(read('src/app/learn/[lessonId]/page.tsx'), /authored\.steps\.map/);
  assert.match(read('src/app/learn/[lessonId]/page.tsx'), /authored\.bugHunt/);
  assert.match(read('src/app/learn/[lessonId]/page.tsx'), /This article does not automatically grade code/);
});

test('workspace progress counts actual access and preserves separate completion semantics',async()=>{
 const {workspaceCoverage}=await import('../scripts/workspace-coverage.mjs');
 const reading=JSON.parse(read('docs/qualification-wave52-review-catalog.json')).topics.map(x=>x.id);
 const readingSet=new Set(reading);
 const catalog=data.lessons.map(l=>({id:l.id,access:readingSet.has(l.id)?'reading':'published'}));
 assert.equal(catalog.length,889);assert.equal(readingSet.size,399);
 const a=workspaceCoverage(catalog,{},[]);
 assert.deepEqual(a,{available:889,guided:490,reading:399,guidedDone:0,readingDone:0,done:0,nextId:'00.01.01'});
 const b=workspaceCoverage(catalog,{'00.01.01':true,'15.01.01':true},['00.01.01','15.01.01','99.99.99']);
 assert.equal(b.guidedDone,1);assert.equal(b.readingDone,1);assert.equal(b.done,2);assert.equal(b.nextId,'00.01.02');
 const finished=workspaceCoverage(catalog,Object.fromEntries(catalog.filter(x=>x.access==='published').map(x=>[x.id,true])),reading);
 assert.equal(finished.done,889);assert.equal(finished.nextId,null);
 assert.deepEqual(workspaceCoverage([{id:'a',access:'planned'}],{a:true},['a']),{available:0,guided:0,reading:0,guidedDone:0,readingDone:0,done:0,nextId:null});
});

test('default home is course-first and existing practice deep links remain compatible',()=>{
 const home=read('src/app/page.tsx'),course=read('src/app/learn/page.tsx'),workspace=read('src/app/workspace/page.tsx');
 assert.match(home,/redirect\('\/learn'\)/);assert.match(home,/redirect\('\/workspace\?/);assert.match(workspace,/<WorkspaceCourseProvider/);
 assert.match(course,/data-course-home/);assert.match(course,/<CourseStart/);assert.match(course,/showNavigation=\{false\}/);assert.match(course,/data-course-track/);
 assert.match(read('src/app/learn/[lessonId]/page.tsx'),/\/workspace\?lesson=/);
});

test('focus deadline uses wall-clock seconds and never goes negative',async()=>{
 const {remainingSeconds,clockLabel}=await import('../scripts/focus-clock.mjs');
 assert.equal(remainingSeconds(5000,0),5);assert.equal(remainingSeconds(5000,4999),1);assert.equal(remainingSeconds(5000,5000),0);assert.equal(remainingSeconds(5000,7000),0);
 assert.equal(clockLabel(1500),'25:00');assert.equal(clockLabel(59),'00:59');
});
test('concept models demonstrate real deterministic branch outcomes',async()=>{
 const {httpOutcome,accessOutcome,cacheOutcome,queueOutcome,percentile}=await import('../scripts/concept-models.mjs');
 assert.equal(httpOutcome('GET','/tasks',true).status,200);assert.equal(httpOutcome('POST','/tasks',true).status,201);assert.equal(httpOutcome('POST','/tasks',false).status,422);assert.equal(httpOutcome('GET','/missing',true).status,404);
 assert.equal(accessOutcome(false,'editor',true).status,401);assert.equal(accessOutcome(true,'viewer',true).status,403);assert.equal(accessOutcome(true,'editor',false).status,404);assert.equal(accessOutcome(true,'editor',true).status,200);
 assert.equal(cacheOutcome(true,false).reads,0);assert.equal(cacheOutcome(true,true).reads,1);assert.equal(cacheOutcome(false,false).reads,1);
 assert.deepEqual(queueOutcome(2,3).states,['Failed','Failed','Delivered']);assert.equal(queueOutcome(3,3).delivered,false);assert.equal(queueOutcome(0,1).delivered,true);
 assert.equal(percentile([9,1,3,5,7],80),7);assert.equal(percentile(Array.from({length:20},(_,i)=>i>=18?500:40+i*3),95),500);assert.equal(percentile([],95),null);
 const ids=['00.01.05','02.02.01','15.01.02','15.02.03','16.01.03','16.04.07','19.04.02'];
 assert.ok(ids.every(id=>data.lessons.some(l=>l.id===id)));assert.doesNotMatch(read('src/components/course/ConceptPlayground.tsx'),/markLessonComplete|markQuizPassed|fetch\(|eval\(/);
});
test('glass learning interactions do not change learner assessment boundaries',()=>{
 assert.match(read('src/components/course/DocShell.tsx'),/<StudyIsland/);
 assert.match(read('src/components/course/DocShell.tsx'),/<ThemeToggle/);
 assert.match(read('src/app/learn/[lessonId]/page.tsx'),/<LessonRhythm/);
 assert.match(read('src/components/course/OpenResponsePractice.tsx'),/Focus one question/);
 assert.doesNotMatch(read('src/components/course/RecallChoice.tsx'),/useAcademy|markLessonComplete|markQuizPassed/);
});
