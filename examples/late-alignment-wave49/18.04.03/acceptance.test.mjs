import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("18.04.03 Retry identity and terminal outcomes",{timeout:20000},async()=>{const calls=[],delays=[],responses=['temporary','timeout','success'];assert.equal(await solve(async id=>{calls.push(id);return responses.shift();},'one',async ms=>delays.push(ms)),'success');assert.deepEqual(calls,['one','one','one']);assert.deepEqual(delays,[100,200]);let n=0;assert.equal(await solve(async()=>{n++;return 'permanent';},'two',async()=>assert.fail()),'permanent');assert.equal(n,1);});
