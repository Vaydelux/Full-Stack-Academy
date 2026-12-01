import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("24.01.03 Bridge context and known command",{timeout:20000},async()=>{const calls=[],invoke=c=>{calls.push(c);return {status:200};},ctx={origin:'app://localhost',member:true};assert.deepEqual(solve(ctx,'read',invoke),{status:200});assert.deepEqual(solve({...ctx,origin:'https://foreign.invalid'},'read',invoke),{status:403});assert.deepEqual(solve(ctx,'unknown',invoke),{status:403});assert.deepEqual(calls,['read']);});
