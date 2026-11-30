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
test("26.03.05 Authenticated encryption",{timeout:25000},async t=>{
const key=randomBytes(32),plain=Buffer.from('synthetic personal data'),a=solve(key,plain),b=solve(key,plain);assert.notDeepEqual(a.bytes,plain);assert.notDeepEqual(a.iv,b.iv);const d=createDecipheriv('aes-256-gcm',key,a.iv);d.setAuthTag(a.tag);assert.deepEqual(Buffer.concat([d.update(a.bytes),d.final()]),plain);const bad=createDecipheriv('aes-256-gcm',key,a.iv);bad.setAuthTag(Buffer.alloc(16));bad.update(a.bytes);assert.throws(()=>bad.final());
});
