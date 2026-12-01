import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("21.02.02 Multi-window error burn decision",{timeout:20000},async t=>{
const good=Array(20).fill(true),one=[false,...good.slice(1)],sustained=[false,false,false,false,...good.slice(4)];assert.equal(solve(one,good),false);assert.equal(solve(sustained,one),false);assert.equal(solve(sustained,sustained),true);assert.equal(solve([],sustained),false);
});
