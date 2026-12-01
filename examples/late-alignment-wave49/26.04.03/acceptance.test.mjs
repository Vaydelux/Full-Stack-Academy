import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("26.04.03 Versioned settings validation and safe error",{timeout:20000},async()=>{const c={port:4000,revision:2,secret:'synthetic'};assert.equal(solve(c,{revision:2,port:4001}).config.port,4001);for(const p of [{revision:2,port:0},{revision:1,port:4001},{revision:2,port:4001,secret:'bad'}])assert.deepEqual(solve(c,p),{status:400,error:'invalid settings'});assert.equal(c.port,4000);});
