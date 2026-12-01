import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.02.03 Transactional stock constraint",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE stock(qty INTEGER CHECK(qty>=0)); INSERT INTO stock VALUES(5)');assert.equal(solve(db,2,-1),false);assert.equal(db.prepare('SELECT qty FROM stock').get().qty,5);assert.equal(solve(db,2,1),true);assert.equal(db.prepare('SELECT qty FROM stock').get().qty,1);
});
