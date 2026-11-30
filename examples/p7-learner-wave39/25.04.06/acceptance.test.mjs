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
test("25.04.06 Conditional moderation state",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE media(id TEXT,status TEXT); INSERT INTO media VALUES('m1','pending')");assert.equal(solve(db,'m1','quarantined'),1);assert.equal(solve(db,'m1','approved'),0);assert.equal(db.prepare('SELECT status FROM media').get().status,'quarantined');
});
