import test from 'node:test';
import assert from 'node:assert/strict';
import {topicModules,topicIds,topicPlan} from '../scripts/late-topic-exercises.mjs';
import {collectStaticDependencies,staticLocalImports} from '../scripts/late-topic-static-dependencies.mjs';
const additions=["17.02","17.03","18.03","19.02","19.04","21.03","24.01","24.03","24.04","25.01","25.02","25.03","25.04","26.03","27.01","27.02","27.03","27.04","27.05"];
test('all 50 late-phase modules map every nonhistorical topic exactly once',()=>{assert.equal(topicModules.length,50);const ids=topicModules.flatMap(topicIds);assert.equal(ids.length,399);assert.equal(new Set(ids).size,399);assert.ok(!ids.includes('15.02.04'));});
test('all 19 final modules are individually mapped',()=>{for(const moduleId of additions)assert.ok(topicModules.includes(moduleId),moduleId);assert.equal(additions.reduce((n,moduleId)=>n+topicIds(moduleId).length,0),152);});
test('every mapped receipt binds manuscript exercise and dependency blobs',()=>{for(const id of topicModules.flatMap(topicIds)){const p=topicPlan(id);assert.equal(p.publicationApproved,false);assert.match(p.manuscriptSha256,/^[a-f0-9]{64}$/);assert.match(p.exerciseSha256,/^[a-f0-9]{64}$/);for(const d of p.dependencies){assert.ok(d.path);assert.match(d.sha256,/^[a-f0-9]{64}$/);}}});
test('historical and unknown topic IDs cannot enter the runtime matrix',()=>{assert.throws(()=>topicPlan('15.02.04'));assert.throws(()=>topicPlan('17.02.09'));assert.throws(()=>topicPlan('27.06.01'));});

test('recursive local dependencies cover old Redis, security and HTTP exercises',()=>{
 for(const [id,required] of [['16.01.01',['examples/p5-distributed-runtime/redis-live.mjs','examples/p5-distributed-runtime/cache.mjs']],['15.01.01',['examples/p7-runtime/topic-security-fixture.mjs']],['17.01.01',['examples/p6-runtime/service.mjs']]]){
  const p=topicPlan(id);const paths=p.dependencies.map(d=>d.path);
  for(const path of [...required,'scripts/late-topic-exercises.mjs','scripts/late-topic-static-dependencies.mjs','scripts/late-phase-plan.mjs'])assert.ok(paths.includes(path),path);
  assert.equal(new Set(paths).size,paths.length);assert.deepEqual(paths,[...paths].sort());
 }
});
test('static dependency traversal handles cycles, re-exports, bare imports and explicit files',()=>{
 const files=new Map([['example/main.mjs',"import './b.mjs';\nexport {x} from './c.mjs';\nimport fs from 'node:fs';"],['example/b.mjs',"import {x} from './main.mjs';"],['example/c.mjs','export const x=1;'],['example/data.json','{}']]);
 const read=path=>{assert.ok(files.has(path),path);return Buffer.from(files.get(path));};
 assert.deepEqual(staticLocalImports(files.get('example/main.mjs')),['./b.mjs','./c.mjs']);
 assert.deepEqual(collectStaticDependencies('example/main.mjs',['example/data.json'],read),['example/b.mjs','example/c.mjs','example/data.json']);
 assert.throws(()=>collectStaticDependencies('example/main.mjs',['../secret'],read),/Unsafe/);
 assert.throws(()=>collectStaticDependencies('example/main.mjs',['example/missing.mjs'],read),/missing/);
});
