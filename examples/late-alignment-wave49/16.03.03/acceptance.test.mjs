import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("16.03.03 Bounded worker claims and fencing",{timeout:20000},async()=>{let now=0;const q=solve(['a','b','c'],()=>now),a=q.claim(),b=q.claim();assert.equal(a.id,'a');assert.equal(b.id,'b');assert.equal(q.claim(),null);now=100;const next=q.claim();assert.equal(next.id,'a');assert.equal(q.complete(a),false);assert.equal(q.complete(next),true);assert.equal(q.complete(b),false);});
