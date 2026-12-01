import test from 'node:test';
import assert from 'node:assert/strict';
import {supported,loadContract,validateObservation} from '../scripts/persistence-exact-runtime.mjs';
test('exact source contracts bind all fourteen real topics',()=>{
 assert.equal(supported.length,14);
 for(const id of supported){const c=loadContract(id);assert.equal(c.bindings.length,5);assert.notEqual(c.red,c.green);assert.ok(c.bindings.every(b=>/^[a-f0-9]{64}$/.test(b.sha256)));}
 assert.throws(()=>loadContract('12.05.99'));
});
test('reject superficial or fabricated operational checks',()=>{
 const input={instructorPassed:true,starterDeficiencyObserved:true,publicationApproved:false};
 assert.throws(()=>validateObservation('12.05.06',input));
 assert.throws(()=>validateObservation('12.05.05',input));
 assert.throws(()=>validateObservation('12.04.08',input));
 assert.throws(()=>validateObservation('12.05.08',input));
 assert.throws(()=>validateObservation('12.04.02',{...input,publicationApproved:true}));
 assert.throws(()=>validateObservation('12.05.03',input));
});
