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
test("25.01.07 Constraint quality report",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE orders(id TEXT,amount INTEGER); INSERT INTO orders VALUES('one',3),(NULL,2),('bad',-1)");assert.deepEqual(solve(db),{missing:1,negative:1});db.exec('DELETE FROM orders WHERE id IS NULL OR amount<0');assert.deepEqual(solve(db),{missing:0,negative:0});
});
