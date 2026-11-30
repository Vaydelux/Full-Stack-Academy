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
test("25.03.02 Scoped bounding box",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE place(id TEXT,tenant TEXT,lat REAL,lon REAL); CREATE INDEX coords ON place(lat,lon); INSERT INTO place VALUES('a','alpha',14.6,121),('b','beta',14.7,121),('c','alpha',16,121)");assert.deepEqual(solve(db,'alpha',14,15,120,122),['a']);
});
