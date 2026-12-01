import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("20.03.01 Approval bound to immutable candidate",{timeout:20000},async t=>{
const input={candidate:'sha256:a',previous:'sha256:b',environment:'staging',health:true,compatible:true,smoke:true},approval={approved:true,candidate:input.candidate,environment:'staging'};assert.equal(solve(input,{...approval,approved:false}),'hold');assert.equal(solve(input,approval),'promote');assert.equal(solve({...input,compatible:false},approval),'hold');assert.equal(solve(input,{...approval,candidate:'sha256:c'}),'hold');assert.equal(solve(input,{...approval,environment:'production'}),'hold');assert.equal(solve({...input,smoke:false},approval),'rollback');
});
