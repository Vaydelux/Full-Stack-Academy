import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.04.01 Partitioned last-unit write invariant",{timeout:20000},async t=>{
const primary=solve(1,true),partitioned=solve(1,false);assert.deepEqual(primary,{accepted:true,stock:0});assert.deepEqual(partitioned,{accepted:false,stock:1});assert.equal(Number(primary.accepted)+Number(partitioned.accepted),1);assert.deepEqual(solve(primary.stock,true),{accepted:false,stock:0});
});
