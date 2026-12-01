import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.03.02 Owned runbook retrieval",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE runbook(service TEXT,signal TEXT,owner TEXT,action TEXT); INSERT INTO runbook VALUES('checkout','5xx','payments','check pool'),('checkout','latency',NULL,'inspect queue'),('search','5xx','search','check index')");assert.equal(solve(db,'checkout','5xx').owner,'payments');assert.equal(solve(db,'checkout','latency'),null);assert.equal(solve(db,'search','5xx').owner,'search');
});
