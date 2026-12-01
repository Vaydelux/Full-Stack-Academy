import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {project64,allIds,allModules,extraSuites,verify64} from '../scripts/persistence-64-candidate.mjs';
import {suites} from '../scripts/persistence-review-exercise.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),exists=p=>existsSync(new URL(p,root));
test('rebased 64 topics preserve 426 integrated lessons and retain no-credit boundaries',()=>{
 const a=project64(read,exists),b=project64(read,exists);assert.deepEqual(a.projection,b.projection);assert.equal(a.writes.size,456);assert.equal(allModules.length,8);assert.equal(allIds.length,64);
 assert.deepEqual(extraSuites.flatMap(s=>suites[s]).sort(),[...allIds].sort());assert.equal(extraSuites.length,18);
 const cp=JSON.parse(a.writes.get('docs/checkpoint.json'));assert.equal(cp.snapshot.publishedLessons,490);assert.equal(cp.status,'LOCAL-REVIEW-FIXTURE-DO-NOT-COMMIT');
 assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,426);
 for(const [p] of a.writes)assert.ok(!/^src\/content\/lessons\/12\.|^labs\/persistence-12-/.test(p),'Prior integrated topic changed');
 for(const r of a.records){assert.equal(r.publicationApproved,false);assert.equal(r.evidenceScope,'partial-suite');assert.match(a.writes.get('src/content/lessons/'+r.id+'.mdx'),/NOT PUBLISHED/);}
 assert.throws(()=>verify64(process.cwd(),{}));
});
test('reject baseline drift and already occupied destination',()=>{assert.throws(()=>project64(p=>p==='docs/checkpoint.json'?JSON.stringify({snapshot:{publishedLessons:418}}):read(p),exists));assert.throws(()=>project64(read,p=>p==='src/content/lessons/14.04.08.mdx'||exists(p)),/Existing/);});
