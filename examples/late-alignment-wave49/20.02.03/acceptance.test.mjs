import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("20.02.03 Dependency cache identity and mandatory installation",{timeout:20000},async()=>{const a=solve('linux','lock-a',true),b=solve('linux','lock-b',true),c=solve('windows','lock-a',false);assert.notEqual(a.key,b.key);assert.notEqual(a.key,c.key);assert.deepEqual(a.steps,['npm ci','acceptance']);assert.deepEqual(c.steps,a.steps);});
