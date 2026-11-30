import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.03.02 Expand and backfill",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE task(id INTEGER PRIMARY KEY,title TEXT NOT NULL); INSERT INTO task VALUES(1,'old'); ALTER TABLE task ADD COLUMN label TEXT; UPDATE task SET label=title; INSERT INTO task(id,title) VALUES(2,'legacy')");solve(db);assert.deepEqual(db.prepare('SELECT label FROM task ORDER BY id').all().map(x=>x.label),['old','legacy']);
});
