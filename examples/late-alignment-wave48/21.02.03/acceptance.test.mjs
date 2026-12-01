import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
test("21.02.03 Loopback liveness versus dependency readiness",{timeout:20000},async t=>{
let ready=true;const f=await httpFixture(t,(req,res)=>res.writeHead(solve(req.url,ready)).end());for(const state of [true,false,true]){ready=state;assert.equal((await f.request('/health')).status,200);assert.equal((await f.request('/ready')).status,state?200:503);}
});
