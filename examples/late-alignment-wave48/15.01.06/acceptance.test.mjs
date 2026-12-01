import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("15.01.06 Synthetic client-safe configuration and missing-secret error",{timeout:20000},async t=>{
const env={API_ORIGIN:'https://app.invalid',DB_PASSWORD:'synthetic-sentinel'},r=solve(env);assert.deepEqual(r.public,{API_ORIGIN:env.API_ORIGIN});assert.ok(!JSON.stringify(r.public).includes('synthetic-sentinel'));assert.throws(()=>solve({API_ORIGIN:env.API_ORIGIN}),/server configuration unavailable/);
});
