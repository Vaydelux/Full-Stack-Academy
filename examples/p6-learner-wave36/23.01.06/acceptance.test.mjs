import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.01.06 Storage-to-domain mapping",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE orders(id TEXT,total_cents INTEGER,internal TEXT); INSERT INTO orders VALUES('one',400,'hidden')");assert.deepEqual(solve(db.prepare('SELECT * FROM orders').get()),{id:'one',total:400});
});
