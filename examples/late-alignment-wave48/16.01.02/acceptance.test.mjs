import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("16.01.02 Controlled cache expiry and TTL validation",{timeout:20000},async t=>{
let now=0,n=0;const read=solve(()=>now,100,()=>++n);assert.equal(read(),1);now=99;assert.equal(read(),1);now=100;assert.equal(read(),2);for(const ttl of [0,-1,10001,NaN])assert.throws(()=>solve(()=>now,ttl,()=>0),/TTL/);
});
