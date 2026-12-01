import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.03.03 Refresh authoritative version",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE row(version INT); INSERT INTO row VALUES(1)');const c={version:1};db.exec('UPDATE row SET version=2');assert.equal(solve(db,c),2);assert.equal(c.version,2);
});
