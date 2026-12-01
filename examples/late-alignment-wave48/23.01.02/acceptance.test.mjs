import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.01.02 Domain dependency boundary and fake port",{timeout:20000},async t=>{
const allowed=[{from:'use-case',to:'port'}],bad={from:'domain',to:'orm'};assert.deepEqual(solve(allowed,allowed),[]);assert.deepEqual(solve([...allowed,bad],allowed),[JSON.stringify(['domain','orm'])]);assert.deepEqual(solve(allowed,allowed),[]);
});
