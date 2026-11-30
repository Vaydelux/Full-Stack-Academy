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
test("26.02.08 Signed plan replay",{timeout:25000},async t=>{
const f=fixture(t),key=randomBytes(32),body=Buffer.from(JSON.stringify({revision:2,state:'active',paidUntil:300})),sig=createHmac('sha256',key).update(body).digest();assert.equal(solve(f.w,key,body,sig),'applied');assert.equal(solve(f.w,key,body,sig),'duplicate');assert.throws(()=>solve(f.w,key,body,Buffer.alloc(32)));f.w.apply(editor,'alpha',op());f.time(300);assert.throws(()=>f.w.get(editor,'alpha','doc'),fault(402));
});
