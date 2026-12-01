import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {project24,ids,modules,verify24,closedIds,closedModules} from '../scripts/persistence-24-candidate.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),exists=p=>existsSync(new URL(p,root));
test('real 24-topic candidate is deterministic and never modifies the live inventory',()=>{
 const p=project24(read,exists),other=project24(read,exists);
 assert.deepEqual(p.projection,other.projection);assert.equal(p.writes.size,176);assert.equal(p.regular.size,175);
 assert.deepEqual(p.records.map(r=>r.id),ids);assert.equal(p.records.filter(r=>r.editable).length,14);
 assert.equal(p.publicationApproved,false);assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,410);
 const cp=JSON.parse(p.writes.get('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,434);assert.equal(cp.status,'LOCAL-REVIEW-FIXTURE-DO-NOT-COMMIT');
 assert.ok(modules.every(m=>cp.snapshot.completeModules.includes(m)));
 const pkg=JSON.parse(p.writes.get('package.json'));
 for(const r of p.records){
  const slug='persistence-'+r.id.replaceAll('.','-'),dir='labs/'+slug+'/',article='src/content/lessons/'+r.id;
  const meta=JSON.parse(p.writes.get(article+'.meta.json'));assert.equal(meta.reviewedAt,null);assert.equal(meta.automatedQualifiedAt,undefined);
  assert.match(p.writes.get(article+'.mdx'),/candidate=\{true\}/);assert.match(p.writes.get(article+'.mdx'),/NOT PUBLISHED/);
  assert.equal(pkg.scripts['lab:'+slug],'node --test '+dir+'solution.test.mjs');
  assert.ok(p.writes.get(dir+'solution.test.mjs').includes("runCandidateTopic('"+r.id+"')"));
  assert.equal(JSON.parse(p.writes.get(dir+'lab.json')).runtime,'persistence-24-detached-ci');
  for(const key of ['starter','solution']){
   const ext=r.id.startsWith('13.')?'ts':'sql',src=Object.keys(r.sourceBindings).find(x=>x.endsWith('/'+key+'.'+ext));
   assert.ok(src);assert.equal(p.writes.get(dir+key+'.'+ext),read(src));
  }
  assert.equal(exists(article+'.mdx'),false);
 }
 const route=p.writes.get('src/app/learn/[lessonId]/page.tsx');
 assert.ok(route.includes('!candidate24Ids.has(lessonId) && Boolean(authored || mdxMeta)'));
 assert.ok(route.includes('!candidate24Ids.has(lessonId) ? lessonRubric(lessonId)'));
 assert.ok(route.includes('<DraftLessonScope>'));
});
test('projection refuses changed baseline, occupied lesson, route drift and local execution',()=>{
 assert.throws(()=>project24(p=>p==='docs/checkpoint.json'?JSON.stringify({snapshot:{publishedLessons:418}}):read(p),exists));
 assert.throws(()=>project24(read,p=>p==='src/content/lessons/12.04.01.mdx'||exists(p)),/Existing/);
 assert.throws(()=>project24(p=>p==='src/app/learn/[lessonId]/page.tsx'?read(p).replace('robots: { index: Boolean(authored || mdxMeta), follow: true }','robots: { index: true }'):read(p),exists),/projection marker/);
 assert.throws(()=>verify24(process.cwd(),{}));
});

test('prerequisite-closed candidate adds eight setup topics without claiming full setup qualification',()=>{
 const p=project24(read,exists,true);assert.equal(p.writes.size,232);assert.equal(p.regular.size,231);
 assert.deepEqual(p.records.map(r=>r.id),closedIds);assert.equal(p.records.filter(r=>r.partialSetup).length,8);
 assert.equal(p.records.filter(r=>r.editable).length,14);
 const cp=JSON.parse(p.writes.get('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,442);
 assert.ok(closedModules.every(m=>cp.snapshot.completeModules.includes(m)));
 for(const r of p.records.filter(r=>r.partialSetup)){
  assert.match(p.writes.get('src/content/lessons/'+r.id+'.mdx'),/Partial setup suite evidence/);
  assert.equal(r.publicationApproved,false);
 }
});
