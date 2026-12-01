import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("19.01.04 Exact expiry boundary and mutation detection",{timeout:20000},async t=>{
assert.equal(solve(1000,999),false);assert.equal(solve(1000,1000),true);assert.equal(solve(1000,1001),true);const contract=f=>assert.equal(f(1000,1000),true);assert.throws(()=>contract((e,n)=>n>e),assert.AssertionError);
});
