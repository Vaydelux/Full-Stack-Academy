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
test("25.01.06 Typed staging",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE raw(id TEXT,amount TEXT); CREATE TABLE clean(id TEXT,amount INTEGER); INSERT INTO raw VALUES('a','10'),('b','20'),('c','bad'),('d','')");solve(db);assert.deepEqual(db.prepare('SELECT id,amount FROM clean ORDER BY id').all().map(x=>[x.id,x.amount]),[['a',10],['b',20]]);
});
