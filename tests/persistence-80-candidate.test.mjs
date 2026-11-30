import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {project80,allIds,allModules,extraIds,extraSuites,verify80} from '../scripts/persistence-80-candidate.mjs';
import {project24,closedIds} from '../scripts/persistence-24-candidate.mjs';
import {suites,suiteFor} from '../scripts/persistence-review-exercise.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),exists=p=>existsSync(new URL(p,root));
test('all 80 topics deterministic, prerequisite-closed, retained instructor sources exact',()=>{
 const a=project80(read,exists),b=project80(read,exists),prior=project24(read,exists,true);
 assert.deepEqual(a.projection,b.projection);assert.deepEqual(a.priorProjection,prior.projection);assert.equal(a.writes.size,568);assert.equal(a.regular.size,567);assert.equal(allModules.length,10);assert.equal(allIds.length,80);
 assert.deepEqual(a.records.map(r=>r.id),allIds);assert.equal(a.records.filter(r=>r.evidenceScope==='partial-suite').length,48);assert.equal(a.records.filter(r=>r.editable).length,14);
 assert.deepEqual(extraSuites.flatMap(s=>suites[s].filter(id=>extraIds.includes(id))).sort(),[...extraIds].sort());assert.equal(extraSuites.length,16);
 const cp=JSON.parse(a.writes.get('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,490);assert.equal(cp.status,'LOCAL-REVIEW-FIXTURE-DO-NOT-COMMIT');
 assert.ok(allModules.every(m=>cp.snapshot.completeModules.includes(m)));assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,410);
 for(const r of a.records){
  const slug='persistence-'+r.id.replaceAll('.','-'),dir='labs/'+slug+'/',article='src/content/lessons/'+r.id;
  assert.equal(JSON.parse(a.writes.get(article+'.meta.json')).reviewedAt,null);assert.match(a.writes.get(article+'.mdx'),/NOT PUBLISHED/);
  if(extraIds.includes(r.id)){assert.equal(r.suite,suiteFor(r.id));assert.match(a.writes.get(article+'.mdx'),/partial runtime receipt/);assert.ok(a.writes.get(dir+'solution.test.mjs').includes("checkSuiteTopic('"+r.id+"')"));}
  for(const key of ['starter','solution']){const src=Object.keys(r.sourceBindings).find(p=>p.includes('/'+key+'.'));assert.ok(src);assert.equal(a.writes.get(dir+src.split('/').at(-1)),read(src));}
 }
 assert.equal(a.publicationApproved,false);assert.throws(()=>verify80(process.cwd(),{}));
});
test('reject occupied extra topic and a wrong starting inventory',()=>{
 assert.throws(()=>project80(read,p=>p==='src/content/lessons/14.04.08.mdx'||exists(p)),/Existing/);
 assert.throws(()=>project80(p=>p==='docs/checkpoint.json'?JSON.stringify({snapshot:{publishedLessons:418}}):read(p),exists));
});
