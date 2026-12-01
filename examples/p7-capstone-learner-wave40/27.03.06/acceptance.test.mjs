import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.03.06 Tenant FTS search",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec("CREATE VIRTUAL TABLE f USING fts5(id UNINDEXED,tenant UNINDEXED,title); INSERT INTO f VALUES('a','alpha','TaskFlow'),('b','beta','TaskFlow secret')");assert.deepEqual(solve(db,'alpha','TaskFlow'),['a']);});
