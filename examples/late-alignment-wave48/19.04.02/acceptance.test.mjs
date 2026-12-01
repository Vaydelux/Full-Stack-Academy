import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("19.04.02 Equal mean different tail threshold",{timeout:20000},async t=>{
const a=Array(20).fill(20),b=[...Array(18).fill(10),110,110];assert.equal(a.reduce((x,y)=>x+y),b.reduce((x,y)=>x+y));assert.deepEqual(solve(a,50),{p95:20,pass:true});assert.deepEqual(solve(b,50),{p95:110,pass:false});
});
