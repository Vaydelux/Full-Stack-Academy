import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("22.02.01 Actual Node inspector CPU profile and isolated improvement",{timeout:90000},async t=>{
function baselineWork(){const end=performance.now()+150;let sum;do{sum=0;for(let i=0;i<10000;i++)sum+=i;}while(performance.now()<end);return sum;}function improvedWork(){return 9999*10000/2;}const a=await solve(baselineWork);assert.equal(a.value,49995000);assert.ok(a.profile&&Array.isArray(a.profile.samples)&&a.profile.samples.length>0);assert.ok(a.profile.nodes.some(n=>n.callFrame.functionName==='baselineWork'&&n.hitCount>0));const b=await solve(improvedWork);assert.equal(b.value,a.value);assert.ok(b.profile&&Array.isArray(b.profile.nodes));
});
