import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("21.03.03 Dry-run log retention with holds",{timeout:20000},async()=>{const rows=[{id:'old',kind:'debug',created:0},{id:'audit',kind:'audit',created:0},{id:'held',kind:'debug',created:0,held:true},{id:'active',kind:'debug',created:0,active:true},{id:'new',kind:'debug',created:150}];assert.deepEqual(solve(rows,200),['old']);assert.equal(rows.length,5);});
