import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("24.03.03 Preview window cannot invoke native read",{timeout:20000},async()=>{const calls=[],run=x=>{calls.push(x);return 200;};assert.equal(solve('main','read',run),200);assert.equal(solve('preview','read',run),403);assert.equal(solve('main','unknown',run),403);assert.deepEqual(calls,['read']);});
