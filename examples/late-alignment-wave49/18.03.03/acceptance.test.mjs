import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("18.03.03 Deterministic relevance ordering",{timeout:20000},async()=>{const docs=[{id:'c',title:'other',body:'needle'},{id:'b',title:'needle',body:''},{id:'a',title:'needle',body:''},{id:'d',title:'other',body:'unrelated'}];assert.deepEqual(solve(docs,'needle'),['a','b','c']);assert.deepEqual(solve([...docs].reverse(),'needle'),['a','b','c']);});
