import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.04.02 Bounded service discovery refresh",{timeout:20000},async t=>{
let count=0;const calls=[],send=async u=>{calls.push(u);return {status:200};};assert.deepEqual(await solve(async()=>++count===1?[{url:'old',ready:false}]:[{url:'new',ready:true}],send),{status:200});assert.deepEqual(calls,['new']);count=0;assert.deepEqual(await solve(async()=>{count++;return [{url:'old',ready:false}];},send),{status:503});assert.equal(count,2);
});
