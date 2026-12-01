import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("21.01.02 Concurrent correlation context",{timeout:20000},async t=>{
let release;const gate=new Promise(r=>release=r);const first=solve('request-one',()=>gate),second=solve('request-two',async()=>{});assert.equal(await second,'request-two');release();assert.equal(await first,'request-one');assert.equal(await solve(undefined,async()=>{}),'generated');assert.equal(await solve('x'.repeat(33),async()=>{}),'generated');
});
