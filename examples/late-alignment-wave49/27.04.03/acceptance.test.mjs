import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("27.04.03 Release rollback retains compatible data",{timeout:20000},async()=>{const db={tasks:[{id:'one'}]};assert.deepEqual(solve('v1','v2',false,db),{active:'v1',data:db});assert.deepEqual(solve('v1','v2',true,db),{active:'v2',data:db});assert.deepEqual(db,{tasks:[{id:'one'}]});});
