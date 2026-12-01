import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.02.04 Scoped repository",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec("CREATE TABLE task(id TEXT,tenant TEXT,title TEXT); INSERT INTO task VALUES('one','alpha','Task')");assert.equal(solve(db,'alpha','one').title,'Task');assert.equal(solve(db,'beta','one'),null);});
