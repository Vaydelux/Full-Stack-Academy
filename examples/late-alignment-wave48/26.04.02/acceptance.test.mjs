import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("26.04.02 Feature flag cannot grant permission",{timeout:20000},async t=>{
const flags={a:true,b:false},a={tenant:'a',canUse:false,admin:false};assert.equal(solve(flags,a,{kind:'read'}),false);assert.equal(solve(flags,{...a,canUse:true},{kind:'read'}),true);assert.equal(solve(flags,{tenant:'b',canUse:true},{kind:'read'}),false);assert.equal(solve(flags,a,{kind:'write',tenant:'b',enabled:true}),false);assert.equal(flags.b,false);
});
