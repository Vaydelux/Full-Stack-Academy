import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("26.01.03 Tenant-bound domain challenge expiry",{timeout:20000},async()=>{const a={tenant:'a',token:'synthetic-a',expires:100},b={tenant:'b',token:'synthetic-b',expires:100};assert.equal(solve(a,{tenant:'a'},a.token,99),true);assert.equal(solve(a,{tenant:'b'},a.token,99),false);assert.equal(solve(a,{tenant:'a'},b.token,99),false);assert.equal(solve(a,{tenant:'a'},a.token,100),false);});
