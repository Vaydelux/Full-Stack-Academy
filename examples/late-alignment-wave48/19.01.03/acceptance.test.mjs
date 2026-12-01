import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("19.01.03 Independent nested cart fixtures",{timeout:20000},async t=>{
for(const order of [[0,1],[1,0]]){const carts=[solve(),solve()];carts[order[0]].items[0].qty=5;assert.equal(carts[order[1]].items[0].qty,1);}
});
