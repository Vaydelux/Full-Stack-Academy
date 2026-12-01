import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("17.01.02 Versioned shipment and cursor replay",{timeout:20000},async t=>{
const s=solve(),a={version:1,state:'pending'},b={version:2,state:'sent'};s.apply(a);s.apply(b);s.apply(a);assert.deepEqual(s.read(),b);assert.deepEqual(s.replay(1),[b]);
});
