import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("26.02.02 Verified delivery and internal mapping quarantine",{timeout:20000},async t=>{
const rows=[],write=x=>rows.push(x),e={verified:true,expired:false,customer:'mapped-customer',state:'active'};assert.equal(solve(e,write),'applied');assert.equal(solve({...e,verified:false},write),'denied');assert.equal(solve({...e,expired:true},write),'denied');assert.equal(solve({...e,customer:'unknown'},write),'quarantined');assert.deepEqual(rows,[{customer:'mapped-customer',state:'active'}]);
});
