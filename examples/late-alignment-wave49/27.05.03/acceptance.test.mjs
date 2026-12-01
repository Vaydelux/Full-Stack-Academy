import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("27.05.03 Architecture extraction evidence checklist",{timeout:20000},async()=>{const x={currentTrustBoundary:'tenant',dataOwner:'workspace',requestTrace:'api to db',ownershipTrigger:'separate team'};assert.deepEqual(solve(x),{ready:false,missing:['networkFailure','consistencyFailure'],approved:false});assert.deepEqual(solve({...x,networkFailure:'timeout',consistencyFailure:'stale read'}),{ready:true,missing:[],approved:false});});
