import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("21.02.01 Exact SLO exhaustion and no traffic",{timeout:20000},async t=>{
assert.deepEqual(solve(1000,10,.99),{status:'observed',allowed:10,remaining:0,pass:true});assert.deepEqual(solve(1000,11,.99),{status:'observed',allowed:10,remaining:-1,pass:false});assert.deepEqual(solve(0,0,.99),{status:'insufficient',pass:false,remaining:null});
});
