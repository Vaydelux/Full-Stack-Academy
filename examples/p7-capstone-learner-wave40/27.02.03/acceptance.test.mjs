import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.02.03 Relational migration",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec('PRAGMA foreign_keys=ON');solve(db);db.exec("INSERT INTO tenant VALUES('alpha'); INSERT INTO task VALUES('one','alpha','Task')");assert.throws(()=>db.exec("INSERT INTO task VALUES('bad','missing','Task')"));assert.equal(db.prepare('SELECT count(*) n FROM task').get().n,1);});
