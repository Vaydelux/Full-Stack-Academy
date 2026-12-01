import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("22.03.03 Version fence against delayed cache fill",{timeout:20000},async()=>{const c=solve();c.fill({version:2,value:'old'});c.commit?.(3);assert.equal(c.fill({version:2,value:'late'}),false);assert.equal(c.read(),null);assert.equal(c.fill({version:3,value:'new'}),true);assert.equal(c.fill({version:2,value:'late'}),false);assert.deepEqual(c.read(),{version:3,value:'new'});});
