import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("27.01.03 Protected task navigation and scoped data",{timeout:20000},async()=>{const task={id:'a',tenant:'one',title:'allowed',private:'hidden'};assert.deepEqual(solve(null,task),{status:401});assert.deepEqual(solve({tenant:'one'},task),{status:200,task:{id:'a',title:'allowed'}});assert.deepEqual(solve({tenant:'two'},task),{status:404});assert.deepEqual(solve({tenant:'one'},null),{status:404});});
