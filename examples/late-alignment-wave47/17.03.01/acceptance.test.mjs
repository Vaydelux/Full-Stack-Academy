import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("17.03.01 Optimistic edit with retained draft and revision",{timeout:20000},async t=>{
const m=solve({text:'old',revision:1});m.begin('new');assert.deepEqual(m.read(),{visible:'new',revision:1,draft:'new',status:'pending'});m.settle({ok:false});assert.deepEqual(m.read(),{visible:'old',revision:1,draft:'new',status:'rejected'});m.begin('retry');m.settle({ok:true,text:'retry',revision:2});assert.deepEqual(m.read(),{visible:'retry',revision:2,draft:null,status:'committed'});
});
