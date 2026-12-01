import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.03.02 Monotonic asynchronous read projection",{timeout:20000},async t=>{
const p=solve(),a={revision:1,text:'one'},b={revision:2,text:'two'};assert.deepEqual(p.read(2),{status:'pending'});p.apply(a);assert.deepEqual(p.read(2),{status:'pending'});p.apply(b);p.apply(a);p.apply(b);assert.deepEqual(p.read(2),{status:'ready',value:b});
});
