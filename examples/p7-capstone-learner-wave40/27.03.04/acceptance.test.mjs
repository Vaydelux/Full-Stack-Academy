import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.03.04 Atomic cache invalidation",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec("CREATE TABLE task(id TEXT,title TEXT,version INT); CREATE TABLE cache(version INT); INSERT INTO task VALUES('one','old',1); INSERT INTO cache VALUES(1)");assert.equal(solve(db,'one',0,'stale'),0);assert.equal(db.prepare('SELECT count(*) n FROM cache').get().n,1);assert.equal(solve(db,'one',1,'new'),1);assert.equal(db.prepare('SELECT count(*) n FROM cache').get().n,0);});
