import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.02.07 Bounded batch query",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE item(id INTEGER PRIMARY KEY,title TEXT); INSERT INTO item VALUES(1,'a'),(2,'b'),(3,'c')");let calls=0;const wrapped={prepare:s=>{calls++;return db.prepare(s);}};assert.deepEqual(solve(wrapped,[1,3]).map(x=>x.id),[1,3]);assert.equal(calls,1);assert.throws(()=>solve(wrapped,Array(26).fill(1)));
});
