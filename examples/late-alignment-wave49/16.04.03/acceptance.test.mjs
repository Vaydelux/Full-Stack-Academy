import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("16.04.03 Job lifecycle and stale completion",{timeout:20000},async()=>{let j={id:'one',state:'queued'};j=solve(j,{kind:'claim',token:1});assert.equal(j.state,'running');j=solve(j,{kind:'retry',token:1});assert.equal(j.state,'retry');j=solve(j,{kind:'claim',token:2});assert.equal(solve(j,{kind:'complete',token:1}).state,'running');j=solve(j,{kind:'complete',token:2});assert.equal(j.state,'confirmed');assert.deepEqual(solve(j,{kind:'retry',token:2}),j);});
