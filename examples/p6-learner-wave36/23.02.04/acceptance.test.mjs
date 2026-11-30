import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.02.04 Atomic domain event",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE orders(id TEXT PRIMARY KEY); CREATE TABLE events(id TEXT PRIMARY KEY)');assert.equal(solve(db,'one',true),false);assert.equal(db.prepare('SELECT count(*) n FROM orders').get().n,0);assert.equal(solve(db,'two',false),true);assert.equal(db.prepare('SELECT id FROM events').get().id,'two');
});
