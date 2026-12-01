import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("24.03.02 Bounded native command document identifier",{timeout:20000},async t=>{
const rows=[{id:'one',tenant:'a',title:'allowed'},{id:'two',tenant:'b',title:'foreign'}],a={tenant:'a'},read=(tenant,id)=>rows.find(x=>x.tenant===tenant&&x.id===id);assert.deepEqual(solve(a,{id:'one'},read),{status:200,title:'allowed'});assert.deepEqual(solve(a,{id:'two'},read),{status:404});for(const x of [{},{id:'x'.repeat(33)},{id:3}])assert.deepEqual(solve(a,x,read),{status:400});
});
