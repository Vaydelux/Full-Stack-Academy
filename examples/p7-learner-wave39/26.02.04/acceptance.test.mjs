import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomBytes,createDecipheriv} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture as localHttp} from '../../p6-runtime/topic-local-fixture.mjs';
import {fixture,httpFixture as secureHttp,op,editor,admin,reader,other,fault} from '../../p7-runtime/topic-security-fixture.mjs';
import {mediaAllowed,retentionDecision} from '../../p7-platforms/labs.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("26.02.04 Grace-period boundary",{timeout:25000},async t=>{
const f=fixture(t);f.w.plan('alpha',{revision:2,state:'past_due',paidUntil:250});f.time(249);assert.equal(solve('past_due',250,249),true);f.w.apply(editor,'alpha',op());f.time(250);assert.equal(solve('past_due',250,250),false);assert.throws(()=>f.w.get(editor,'alpha','doc'),fault(402));
});
