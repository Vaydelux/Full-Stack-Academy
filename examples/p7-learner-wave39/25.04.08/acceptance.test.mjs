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
test("25.04.08 Durable media job claim",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE jobs(id TEXT,status TEXT,attempts INT,lease_until INT); INSERT INTO jobs VALUES('one','pending',0,0)");assert.equal(solve(db,'one',200),1);assert.equal(solve(db,'one',300),0);assert.equal(db.prepare('SELECT attempts FROM jobs').get().attempts,1);
});
