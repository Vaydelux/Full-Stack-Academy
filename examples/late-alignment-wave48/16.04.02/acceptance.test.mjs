import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("16.04.02 Expired lease fencing",{timeout:20000},async t=>{
let now=0;const q=solve(()=>now),a=q.claim();assert.equal(a,1);assert.equal(q.claim(),null);now=100;const b=q.claim();assert.equal(b,2);assert.equal(q.complete(a),false);assert.equal(q.complete(b),true);assert.equal(q.claim(),null);
});
