import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.03.03 Retention and safe projection",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE logs(id INTEGER,created INTEGER,route TEXT,actor TEXT,secret TEXT); INSERT INTO logs VALUES(1,1,'/tasks','u1','hidden'),(2,100,'/health','u2','hidden')");assert.deepEqual(solve(db,50),[{route:'/health',actor:'u2'}]);assert.equal(db.prepare('SELECT count(*) n FROM logs').get().n,1);
});
