import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("22.03.02 Tiered cache invalidation traces",{timeout:20000},async t=>{
let value='v1';const c=solve(()=>value);assert.deepEqual(c.read(),{value:'v1',source:'origin'});assert.deepEqual(c.read(),{value:'v1',source:'browser'});c.evict('browser');assert.equal(c.read().source,'edge');for(const n of ['browser','edge','process'])c.evict(n);assert.equal(c.read().source,'redis');value='v2';c.invalidate();assert.deepEqual(c.read(),{value:'v2',source:'origin'});
});
