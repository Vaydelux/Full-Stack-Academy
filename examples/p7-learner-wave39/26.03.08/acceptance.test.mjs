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
test("26.03.08 Retention review boundary",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE data(id TEXT,expires INT,legal_hold INT,status TEXT); INSERT INTO data VALUES('a',10,0,'active'),('b',10,1,'active'),('c',20,0,'active')");assert.deepEqual(solve(db,10),['a']);assert.equal(retentionDecision({expiresAt:10,legalHold:true},20),'retain');assert.equal(db.prepare('SELECT count(*) n FROM data').get().n,3);
});
