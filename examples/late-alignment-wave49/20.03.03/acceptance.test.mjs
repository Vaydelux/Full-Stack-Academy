import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("20.03.03 Healthy replacement and prior instance retention",{timeout:20000},async()=>{const old=[{id:'a',ready:true},{id:'b',ready:true}];assert.deepEqual(solve(old,{id:'c',ready:false}),old);assert.deepEqual(solve(old,{id:'c',ready:true}),[{id:'b',ready:true},{id:'c',ready:true}]);});
