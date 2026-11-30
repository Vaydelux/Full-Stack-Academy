import test from 'node:test';
import assert from 'node:assert/strict';
import {topicModules,topicIds,topicPlan} from '../scripts/late-topic-exercises.mjs';
const additions=["17.02","17.03","18.03","19.02","19.04","21.03","24.01","24.03","24.04","25.01","25.02","25.03","25.04","26.03","27.01","27.02","27.03","27.04","27.05"];
test('all 50 late-phase modules map every nonhistorical topic exactly once',()=>{assert.equal(topicModules.length,50);const ids=topicModules.flatMap(topicIds);assert.equal(ids.length,399);assert.equal(new Set(ids).size,399);assert.ok(!ids.includes('15.02.04'));});
test('all 19 final modules are individually mapped',()=>{for(const moduleId of additions)assert.ok(topicModules.includes(moduleId),moduleId);assert.equal(additions.reduce((n,moduleId)=>n+topicIds(moduleId).length,0),152);});
test('every mapped receipt binds manuscript exercise and dependency blobs',()=>{for(const id of topicModules.flatMap(topicIds)){const p=topicPlan(id);assert.equal(p.publicationApproved,false);assert.match(p.manuscriptSha256,/^[a-f0-9]{64}$/);assert.match(p.exerciseSha256,/^[a-f0-9]{64}$/);for(const d of p.dependencies){assert.ok(d.path);assert.match(d.sha256,/^[a-f0-9]{64}$/);}}});
test('historical and unknown topic IDs cannot enter the runtime matrix',()=>{assert.throws(()=>topicPlan('15.02.04'));assert.throws(()=>topicPlan('17.02.09'));assert.throws(()=>topicPlan('27.06.01'));});
