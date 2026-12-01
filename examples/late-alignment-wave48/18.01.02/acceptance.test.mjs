import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("18.01.02 Signature screening versus parsing readiness",{timeout:20000},async t=>{
const header=Buffer.from('%PDF-');assert.deepEqual(solve(header,'application/pdf'),{accepted:true,ready:false});assert.deepEqual(solve(header,'image/png'),{accepted:false,ready:false});assert.deepEqual(solve(Buffer.from('%PD'),'application/pdf'),{accepted:false,ready:false});
});
