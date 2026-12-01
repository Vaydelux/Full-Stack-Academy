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
test("25.03.06 Scoped geofence match",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE fence(id TEXT,tenant TEXT,min_lat REAL,max_lat REAL,min_lon REAL,max_lon REAL); INSERT INTO fence VALUES('one','alpha',14,15,120,122)");assert.deepEqual(solve(db,'alpha',14.6,121),['one']);assert.deepEqual(solve(db,'beta',14.6,121),[]);
});
