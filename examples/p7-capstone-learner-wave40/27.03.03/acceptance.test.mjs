import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.03.03 Conditional notification dispatch",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec("CREATE TABLE queue(id TEXT,status TEXT); INSERT INTO queue VALUES('one','pending')");assert.equal(solve(db,'one'),1);assert.equal(solve(db,'one'),0);});
