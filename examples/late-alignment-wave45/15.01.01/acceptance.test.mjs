import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));
const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {httpFixture,editor,other,op} from '../../p7-runtime/topic-security-fixture.mjs';
test('15.01.01 allowed resource and opaque foreign denial',async t=>{
 const f=await httpFixture(t);f.w.apply(editor,'alpha',op('a','alpha-visible'));f.w.apply(other,'beta',op('b','beta-secret'));
 const r=await solve(f);assert.equal(r.allowed.status,200);assert.equal(r.allowed.body.title,'alpha-visible');
 assert.equal(r.foreign.status,404);assert.deepEqual(r.foreign,r.missing);assert.deepEqual(r.foreign.body,{error:'not-found'});assert.ok(!JSON.stringify(r.foreign).includes('beta-secret'));assert.equal(r.anonymous.status,401);
});
