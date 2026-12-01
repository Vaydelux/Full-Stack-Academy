import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("26.01.01 Verified assertion cutoff and replay denial",{timeout:20000},async t=>{
const x={verified:true,issuer:'idp-fixture',audience:'academy',subject:'alice',expires:100,now:99,request:'request-one',id:'a'},s=solve();assert.deepEqual(s.accept(x),{subject:'alice'});assert.equal(s.accept(x),null);for(const y of [{...x,id:'b',audience:'foreign'},{...x,id:'c',now:100},{...x,id:'d',request:'other'},{...x,id:'e',verified:false}])assert.equal(s.accept(y),null);
});
