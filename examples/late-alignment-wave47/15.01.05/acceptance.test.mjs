import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("15.01.05 Incomplete provisioning defaults private",{timeout:20000},async t=>{
for(const policy of [undefined,null,'unknown','private']){const p={owner:'alice',policy};assert.equal(solve('alice',p),true);assert.equal(solve('bob',p),false);}const p={owner:'alice',policy:'invited',invited:['bob']};assert.equal(solve('bob',p),true);assert.equal(solve('eve',p),false);p.invited=[];assert.equal(solve('bob',p),false);p.policy='public';assert.equal(solve('bob',p),true);assert.equal(solve(null,p),false);
});
