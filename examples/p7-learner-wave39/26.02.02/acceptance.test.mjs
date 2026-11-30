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
test("26.02.02 Raw-body signature",{timeout:25000},async t=>{
const key=randomBytes(32),body=Buffer.from('{"id":"fixture"}'),sig=createHmac('sha256',key).update(body).digest();assert.equal(solve(key,body,sig),true);assert.equal(solve(key,Buffer.concat([body,Buffer.from(' ')]),sig),false);assert.equal(solve(key,body,Buffer.alloc(1)),false);
});
