import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("15.04.02 Credential incident containment tabletop",{timeout:20000},async t=>{
const x={owner:null,replacementTested:false,oldRevoked:false};const r=solve(x);assert.equal(r.owner,'incident-lead');assert.deepEqual(r.actions,['preserve-evidence','revoke-affected-scope','issue-replacement','verify-isolated']);assert.equal(r.closed,false);assert.equal(solve({...x,replacementTested:true}).closed,false);assert.equal(solve({...x,replacementTested:true,oldRevoked:true}).closed,true);
});
