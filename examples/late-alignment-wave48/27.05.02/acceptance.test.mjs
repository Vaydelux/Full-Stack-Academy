import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("27.05.02 Bounded retries and recovery after dependency failure",{timeout:20000},async t=>{
let count=0;const failed=await solve(async()=>{count++;throw Error('fixture timeout');}).catch(()=>({status:500}));assert.deepEqual(failed,{status:503});assert.equal(count,2);assert.deepEqual(await solve(async()=> 'restored'),{status:200,value:'restored'});
});
