import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {httpFixture,op} from '../../p7-runtime/topic-security-fixture.mjs';
test("24.02.02 Authoritative HTTP retry and changed intent",{timeout:20000},async t=>{
const f=await httpFixture(t),client=f.client('editor'),r=await solve(client,op());assert.equal(r.first.status,200);assert.equal(r.first.body.version,1);assert.equal(r.first.body.replayed,false);assert.equal(r.retry.status,200);assert.equal(r.retry.body.version,1);assert.equal(r.retry.body.replayed,true);assert.equal(r.changed.status,409);assert.equal((await client('/documents/doc')).body.version,1);assert.equal((await client('/documents/doc')).body.title,'own');
});
