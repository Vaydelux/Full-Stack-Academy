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
test("26.02.03 Durable idempotent plan",{timeout:25000},async t=>{
const f=fixture(t),p={revision:2,state:'active',paidUntil:300};assert.equal(solve(f.w,'alpha',p),'applied');const before=f.w.verifyAudit();assert.equal(solve(f.w,'alpha',p),'duplicate');assert.deepEqual(f.w.verifyAudit(),before);assert.throws(()=>solve(f.w,'alpha',{...p,paidUntil:301}),fault(409));
});
