import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.04.03 Batched database load",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE events(id INTEGER PRIMARY KEY,payload TEXT)');assert.equal(solve(db,250),250);assert.equal(db.prepare('SELECT count(*) n FROM events WHERE id>200').get().n,50);
});
