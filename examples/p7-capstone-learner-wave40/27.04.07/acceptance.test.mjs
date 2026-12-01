import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.04.07 Read-only restore",{timeout:30000},async t=>{const {db,dir}=dbFixture(t),p=join(dir,'backup.db');db.exec("CREATE TABLE record(value TEXT); INSERT INTO record VALUES('before')");assert.equal(solve(db,p),p);db.exec("UPDATE record SET value='after'");const copy=new DatabaseSync(p,{readOnly:true});try{assert.equal(copy.prepare('SELECT value FROM record').get().value,'before');assert.equal(copy.prepare('PRAGMA integrity_check').get().integrity_check,'ok');}finally{copy.close();}});
