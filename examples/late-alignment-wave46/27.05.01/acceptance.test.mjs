import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {httpFixture,editor,other,op} from '../../p7-runtime/topic-security-fixture.mjs';
test("27.05.01 Reproducible scoped security observations",{timeout:20000},async t=>{
const f=await httpFixture(t);f.w.apply(editor,'alpha',op('a','alpha-only'));f.w.apply(other,'beta',op('b','beta-only'));const r=await solve(f);assert.equal(r.owner.status,200);assert.equal(r.owner.body.title,'alpha-only');assert.deepEqual(r.foreign,{status:404,body:{error:'not-found'}});assert.equal(r.anonymous.status,401);assert.equal(r.malformed.status,400);assert.equal(f.w.get(editor,'alpha','doc').version,1);
});
