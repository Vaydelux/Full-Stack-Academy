import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("17.02.03 Provider acceptance, uncertainty and permanent rejection",{timeout:20000},async()=>{const job={id:'one'},seen=[],send=async x=>{seen.push(x.id);throw Error('timeout');};assert.deepEqual(await solve(job,async()=>({accepted:true})),{id:'one',state:'accepted'});assert.deepEqual(await solve(job,send),{id:'one',state:'uncertain'});await solve(job,send);assert.deepEqual(seen,['one','one']);assert.deepEqual(await solve(job,async()=>({accepted:false})),{id:'one',state:'rejected'});});
