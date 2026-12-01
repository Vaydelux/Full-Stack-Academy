import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("27.02.01 Validate task DTO before invoking use case",{timeout:20000},async t=>{
const calls=[],use=x=>{calls.push(x);return 'created';};assert.deepEqual(solve({title:'valid'},use),{status:201,value:'created'});for(const x of [{},{title:'x'.repeat(81)},{title:'valid',tenant:'other'},{title:''}])assert.deepEqual(solve(x,use),{status:400,error:'invalid-task'});assert.deepEqual(calls,[{title:'valid'}]);
});
