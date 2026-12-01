import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("26.02.01 Subscription state and exact cutoff",{timeout:20000},async t=>{
for(const [state,now,expected] of [['trial',99,false],['active',99,true],['active',100,false],['active',101,false],['past_due',99,true],['cancelled',99,false],['expired',99,false],['unknown',99,false]])assert.equal(solve({state,now,paidUntil:100}),expected,state+':'+now);
});
