import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.04.05 Scoped partition routing",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE shard0(id TEXT PRIMARY KEY); CREATE TABLE shard1(id TEXT PRIMARY KEY); INSERT INTO shard0 VALUES('a'); INSERT INTO shard1 VALUES('b')");assert.equal(solve(db,0,'a'),'a');assert.equal(solve(db,0,'b'),null);assert.equal(solve(db,1,'b'),'b');assert.throws(()=>solve(db,2,'b'));
});
