import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("16.01.01 Derived cache freshness and scope",{timeout:20000},async t=>{
let calls=0;const store={alpha:'one',beta:'secret'},c=solve(t=>{calls++;return store[t];});assert.equal(c.read('alpha','p'),'one');assert.equal(c.read('alpha','p'),'one');assert.equal(calls,1);assert.equal(c.read('beta','p'),'secret');store.alpha='new';assert.equal(c.read('alpha','p'),'one');c.invalidate('alpha','p');assert.equal(c.read('alpha','p'),'new');assert.equal(c.read('beta','p'),'secret');assert.equal(calls,3);
});
