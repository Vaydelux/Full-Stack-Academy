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
test("25.01.04 Tenant dimension aggregation",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE dim(id TEXT PRIMARY KEY); CREATE TABLE fact(tenant TEXT REFERENCES dim(id),n INTEGER); INSERT INTO dim VALUES('alpha'),('beta'); INSERT INTO fact VALUES('alpha',3),('beta',8),('alpha',2)");assert.equal(solve(db,'alpha'),5);assert.equal(solve(db,'beta'),8);assert.throws(()=>db.exec("INSERT INTO fact VALUES('missing',1)"));
});
