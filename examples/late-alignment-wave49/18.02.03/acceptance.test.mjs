import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("18.02.03 Adapter acknowledgement contract",{timeout:20000},async()=>{const job={id:'1',credential:'synthetic-secret'};for(const adapter of [async()=>({receipt:'abc'}),async()=>({receipt:'abc',raw:'secret'})])assert.deepEqual(await solve(adapter,job),{state:'accepted',receipt:'abc'});assert.deepEqual(await solve(async()=>({ok:true}),job),{state:'uncertain'});assert.deepEqual(await solve(async()=>{throw Error(job.credential);},job),{state:'uncertain'});});
