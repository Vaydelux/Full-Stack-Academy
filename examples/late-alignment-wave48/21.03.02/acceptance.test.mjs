import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("21.03.02 Queue versus dependency diagnosis",{timeout:20000},async t=>{
assert.equal(solve({queue:200,work:10}),'limit-admission');assert.equal(solve({queue:10,work:200}),'inspect-dependency');assert.equal(solve({queue:200,work:200}),'collect-evidence');
});
