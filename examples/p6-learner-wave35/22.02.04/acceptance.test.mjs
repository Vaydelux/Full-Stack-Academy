import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.02.04 Index query plan",{timeout:20000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE task(id INTEGER PRIMARY KEY,tenant TEXT,title TEXT); CREATE INDEX task_tenant ON task(tenant); INSERT INTO task VALUES(1,'alpha','a'),(2,'beta','b')");assert.ok(solve(db,'alpha').some(x=>x.includes('task_tenant')));
});
