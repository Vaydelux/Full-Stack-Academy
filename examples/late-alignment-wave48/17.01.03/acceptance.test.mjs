import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("17.01.03 Replay window and explicit snapshot outcome",{timeout:20000},async t=>{
const events=[{id:3},{id:4},{id:5}];assert.deepEqual(solve(events,3),{status:200,events:[{id:4},{id:5}]});assert.deepEqual(solve(events,1),{status:409,events:[]});assert.deepEqual(solve(events,5),{status:200,events:[]});
});
