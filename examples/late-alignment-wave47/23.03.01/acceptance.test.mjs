import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.03.01 Rejected command never emits success event",{timeout:20000},async t=>{
const events=[],emit=e=>events.push(e);assert.equal(solve(5,{id:'a',tenant:'one',amount:3},emit),2);assert.deepEqual(events,[{type:'StockReserved',id:'a',tenant:'one',version:1,amount:3}]);assert.equal(solve(2,{id:'b',tenant:'one',amount:4},emit),2);assert.equal(solve(2,{id:'c',tenant:'one',amount:0},emit),2);assert.equal(events.length,1);
});
