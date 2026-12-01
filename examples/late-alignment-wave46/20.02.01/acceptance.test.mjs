import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("20.02.01 Commit-bound platform matrix",{timeout:20000},async t=>{
const sha='a'.repeat(40),required=['linux-node24','windows-node24'],rows=required.map(name=>({name,status:'passed',commit:sha}));assert.equal(solve(required,rows,sha),true);assert.equal(solve(required,rows.slice(1),sha),false);assert.equal(solve(required,[rows[0],{...rows[1],commit:'b'.repeat(40)}],sha),false);assert.equal(solve(required,[rows[0],{...rows[1],status:'not-run'}],sha),false);assert.equal(solve(required,[...rows,rows[0]],sha),false);
});
