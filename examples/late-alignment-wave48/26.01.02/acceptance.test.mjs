import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("26.01.02 Idempotent provisioning and deactivation",{timeout:20000},async t=>{
const s=solve(),create={id:'1',user:'a',kind:'create',group:'members'};assert.equal(s.apply(create),true);assert.equal(s.allowed('a'),true);assert.equal(s.apply(create),false);s.apply({id:'2',user:'a',kind:'update',name:'new'});assert.equal(s.allowed('a'),true);s.apply({id:'3',user:'a',kind:'remove-group'});assert.equal(s.allowed('a'),false);s.apply({id:'4',user:'a',kind:'deactivate'});assert.equal(s.allowed('a'),false);
});
