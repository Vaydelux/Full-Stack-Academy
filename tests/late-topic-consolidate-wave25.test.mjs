import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyModuleLog,consolidate} from '../scripts/late-topic-consolidate-wave25.mjs';
import {topicIds,topicPlan} from '../scripts/late-topic-exercises.mjs';
const log=(module)=>topicIds(module).map(id=>'# LATE_TOPIC '+JSON.stringify({...topicPlan(id),checks:['fixture check'],remaining:['independent acceptance'],runtimeQualified:false})).join('\n')+'\n# fail 0\n';
test('consolidates exactly 399 distinct partial receipts over 50 modules',()=>{const r=consolidate(m=>Buffer.from(log(m)),'a'.repeat(40));assert.equal(r.modules.length,50);assert.equal(r.partialExercisePassed,399);assert.equal(r.fullyAcceptedTopics,0);assert.deepEqual(r.phases.map(x=>x.topics),[119,144,136]);});
test('rejects duplicate, missing, failed and falsely promoted evidence',()=>{const m='15.01',s=log(m);assert.throws(()=>verifyModuleLog(m,s.replace('# fail 0','# fail 1')));assert.throws(()=>verifyModuleLog(m,s+'\n'+s.split('\n')[0]));assert.throws(()=>verifyModuleLog(m,s.replace('"runtimeQualified":false','"runtimeQualified":true')));assert.throws(()=>verifyModuleLog(m,s.split('\n').slice(1).join('\n')));});
