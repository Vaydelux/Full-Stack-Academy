import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.01.03 Shared repository behavior",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE items(id TEXT PRIMARY KEY,title TEXT); INSERT INTO items VALUES('one','own')");solve({get:id=>id==='one'?{id,title:'own'}:undefined});solve({get:id=>db.prepare('SELECT * FROM items WHERE id=?').get(id)});assert.throws(()=>solve({get:id=>({id,title:'own'})}),assert.AssertionError);
});
