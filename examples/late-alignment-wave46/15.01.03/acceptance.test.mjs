import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
test("15.01.03 Server authorization evidence boundary",{timeout:20000},async t=>{
const f=await httpFixture(t,(req,res)=>{const actor=req.headers['x-fixture-actor'];res.writeHead(solve(actor,'alice')).end();});assert.equal((await f.request('/invoice',{headers:{'x-fixture-actor':'alice'}})).status,200);assert.equal((await f.request('/invoice',{headers:{'x-fixture-actor':'bob'}})).status,404);assert.equal((await f.request('/invoice')).status,401);
});
