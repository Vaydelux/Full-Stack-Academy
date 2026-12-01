import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("25.02.01 Streamed output validation without tools",{timeout:20000},async t=>{
const trace=[];const result=await solve(['{"answer":"ok",','"citations":["d1"]}'],['d1'],s=>trace.push(s));assert.deepEqual(trace,['incomplete','incomplete','completed']);assert.deepEqual(result,{status:'completed',value:{answer:'ok',citations:['d1']}});for(const bad of ['{"answer":"x"}','{"answer":"x","citations":["foreign"]}','{broken','{"answer":"x","citations":["d1"],"tool":"write"}']){const states=[];assert.deepEqual(await solve([bad],['d1'],s=>states.push(s)),{status:'invalid'});assert.equal(states.includes('completed'),false);}
});
