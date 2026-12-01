import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.03.04 Read-only restore verification",{timeout:25000},async t=>{
const {db,dir}=dbFixture(t);db.exec("CREATE TABLE state(value TEXT); INSERT INTO state VALUES('before')");const path=join(dir,'restore.db');assert.equal(solve(db,path),path);db.exec("UPDATE state SET value='after'");const restored=new DatabaseSync(path,{readOnly:true});try{assert.equal(restored.prepare('SELECT value FROM state').get().value,'before');assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');}finally{restored.close();}
});
