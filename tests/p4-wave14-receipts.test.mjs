import test from 'node:test';
import assert from 'node:assert/strict';
import {suites} from '../scripts/persistence-review-exercise.mjs';
import {mergeReceipts} from '../scripts/p4-wave14-receipts.mjs';
const fixture=()=>Object.entries(suites).map(([suite,ids])=>({suite,publicationApproved:false,runtimeQualified:false,topics:ids.map(id=>({id,fullAcceptanceApproved:false,observedChecks:['fixture'],acceptanceBindings:Object.fromEntries(Array.from({length:6},(_,i)=>['file'+i,'a'.repeat(64)]))}))}));
test('64 unique topics, eight complete module packets, no approval inference',()=>{
 const r=fixture();const m=mergeReceipts(r);assert.equal(m.modules.length,8);assert.equal(m.topics,64);assert.equal(m.fullyAcceptedTopics,0);
 assert.throws(()=>mergeReceipts(r.slice(1)));
 r[0].topics[0].fullAcceptanceApproved=true;assert.throws(()=>mergeReceipts(r));
});
