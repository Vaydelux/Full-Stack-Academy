import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.02.01 Inventory module owns reservation invariant",{timeout:20000},async t=>{
let stock=5,calls=[];const port={reserve:q=>{calls.push(q);if(q>stock)return false;stock-=q;return true;}};assert.deepEqual(solve(port,3),{accepted:true});assert.equal(stock,2);assert.deepEqual(solve(port,6),{accepted:false});assert.equal(stock,2);assert.deepEqual(calls,[3,6]);
});
