import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.03.01 Persist incident severity",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE incident(id TEXT PRIMARY KEY,severity TEXT,escalate INTEGER)');assert.deepEqual(solve(db,{id:'one',impact:'unavailable',owner:null,restoreTested:false}),{severity:'SEV1',escalate:true,recoveryVerified:false});assert.equal(db.prepare('SELECT severity FROM incident').get().severity,'SEV1');assert.equal(solve(db,{id:'two',impact:'degraded',owner:'ops',restoreTested:true}).escalate,false);
});
