import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("15.01.07 Allowlisted diagnostic fields",{timeout:20000},async t=>{
const out=solve({event:'profile',correlationId:'r1',authorization:'fixture-secret',profile:{reset:'https://app.invalid/reset?token=fixture-secret'},error:{message:'fixture-secret'}});assert.deepEqual(JSON.parse(out),{event:'profile',correlationId:'r1',errorCode:'request-failed'});assert.ok(!out.includes('fixture-secret'));
});
