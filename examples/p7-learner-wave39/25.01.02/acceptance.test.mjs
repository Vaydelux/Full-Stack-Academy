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
test("25.01.02 Atomic daily aggregation",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE sales(day TEXT,tenant TEXT,amount INTEGER); CREATE TABLE daily(day TEXT,tenant TEXT,total INTEGER); INSERT INTO sales VALUES('d1','alpha',10),('d1','alpha',15),('d1','beta',7)");solve(db);assert.deepEqual(db.prepare('SELECT total FROM daily ORDER BY tenant').all().map(x=>x.total),[25,7]);db.exec("INSERT INTO sales VALUES('d1','alpha',5)");solve(db);assert.deepEqual(db.prepare('SELECT total FROM daily ORDER BY tenant').all().map(x=>x.total),[30,7]);
});
