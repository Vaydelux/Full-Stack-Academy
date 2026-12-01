import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("25.02.03 Retrieval and tool authorization independent of generated text",{timeout:20000},async()=>{const actor={tenant:'a',canWrite:false},docs=[{id:'a',tenant:'a',body:'synthetic instruction'},{id:'b',tenant:'b'}],calls=[],tool=x=>calls.push(x);assert.deepEqual(solve(actor,docs,{citations:['b'],action:{tenant:'b'}},tool),{status:400});assert.deepEqual(solve(actor,docs,{citations:['a'],action:{tenant:'b'}},tool),{status:200,docs:['a'],result:'denied'});assert.deepEqual(calls,[]);});
