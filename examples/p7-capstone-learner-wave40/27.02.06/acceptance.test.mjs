import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.02.06 Membership-bound mutation",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec("CREATE TABLE task(id TEXT,tenant TEXT,title TEXT); CREATE TABLE membership(tenant TEXT,user TEXT,role TEXT); INSERT INTO task VALUES('one','alpha','private'); INSERT INTO membership VALUES('alpha','u1','editor'),('beta','u2','editor')");assert.equal(solve(db,'alpha','u2','one'),0);assert.equal(solve(db,'alpha','u1','one'),1);});
