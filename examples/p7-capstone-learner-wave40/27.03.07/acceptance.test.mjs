import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.03.07 Append-only audit",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec("CREATE TABLE audit(id INTEGER PRIMARY KEY,action TEXT); INSERT INTO audit VALUES(1,'created')");solve(db);assert.throws(()=>db.exec("UPDATE audit SET action='changed'"));assert.throws(()=>db.exec('DELETE FROM audit'));assert.equal(db.prepare('SELECT count(*) n FROM audit').get().n,1);});
