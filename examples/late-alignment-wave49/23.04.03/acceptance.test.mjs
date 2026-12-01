import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.04.03 Retry budget includes next delay and work",{timeout:20000},async()=>{const a={transient:true,idempotent:true,attempts:1,remaining:300,delay:100,nextWork:100};assert.equal(solve(a),true);for(const x of [{...a,remaining:199},{...a,attempts:3},{...a,transient:false},{...a,idempotent:false}])assert.equal(solve(x),false);});
