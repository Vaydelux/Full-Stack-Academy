import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.02.02 Stable safe public order summary",{timeout:20000},async t=>{
assert.deepEqual(solve({id:'1',total:10,internal:'secret'}),{id:'1',total:10});assert.deepEqual(solve({id:'1',money:{amount:10,currency:'PHP'},private:'hidden'}),{id:'1',total:10});
});
