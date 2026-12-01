import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("22.01.01 Independent web performance budgets",{timeout:20000},async t=>{
const l={lcpMs:2500,inpMs:200,cls:.1,bytes:100000},m={...l};assert.equal(solve(m,l),true);assert.equal(solve({...m,lcpMs:1000,cls:.2},l),false);assert.equal(solve({...m,inpMs:201},l),false);
});
