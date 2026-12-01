import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("21.01.03 Bounded metrics labels and instrument types",{timeout:20000},async()=>{const m=solve();m.queue(3);for(const ms of [10,20,30])assert.equal(m.record({route:'/tasks/:id',ms}),true);m.queue(0);assert.equal(m.record({route:'/tasks/private-123',ms:1}),false);assert.deepEqual(m.read(),{count:3,gauge:0,histogram:3});});
