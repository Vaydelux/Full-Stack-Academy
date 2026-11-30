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
test("26.01.04 Individual session revocation",{timeout:25000},async t=>{
const f=await secureHttp(t);f.w.apply(editor,'alpha',op());assert.equal((await f.client('editor')('/documents/doc')).status,200);solve(f,'editor-fixture-token');assert.equal((await f.client('editor')('/documents/doc')).status,401);assert.equal((await f.client('reader')('/documents/doc')).status,200);
});
