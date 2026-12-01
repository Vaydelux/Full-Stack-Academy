import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("15.02.01 Tenant-specific role matrix",{timeout:20000},async t=>{
const m=[{actor:'a',tenant:'x',role:'owner',active:true},{actor:'a',tenant:'y',role:'viewer',active:true},{actor:'b',tenant:'x',role:'unknown',active:true},{actor:'c',tenant:'x',role:'billing',active:true}];for(const [actor,tenant,action,ok] of [['a','x','export',true],['a','x','edit',true],['a','y','read',true],['a','y','export',false],['a','z','read',false],['b','x','read',false],['c','x','invoice',true],['c','x','edit',false]])assert.equal(solve(m,actor,tenant,action),ok);m[0].active=false;assert.equal(solve(m,'a','x','read'),false);
});
