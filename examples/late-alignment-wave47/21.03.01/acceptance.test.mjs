import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("21.03.01 Owner assignment is not recovery",{timeout:20000},async t=>{
const x={impact:'unavailable',owner:null,restoreTested:false};assert.deepEqual(solve(x),{severity:'SEV1',escalate:true,recoveryVerified:false});assert.deepEqual(solve({...x,owner:'incident-lead'}),{severity:'SEV1',escalate:false,recoveryVerified:false});assert.equal(solve({...x,owner:'incident-lead',restoreTested:true}).recoveryVerified,true);
});
