import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("20.02.02 Required CI jobs cannot be skipped",{timeout:20000},async t=>{
const required=['lint','types','tests','build'],rows=required.map(name=>({name,status:'passed'}));assert.equal(solve(required,rows),true);for(const status of ['skipped','failed','cancelled'])assert.equal(solve(required,rows.map(x=>x.name==='types'?{...x,status}:x)),false);assert.equal(solve(required,rows.slice(1)),false);
});
