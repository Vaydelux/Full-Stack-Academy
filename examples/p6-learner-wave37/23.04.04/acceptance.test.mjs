import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.04.04 Durable duplicate effect",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec('CREATE TABLE receipt(id TEXT PRIMARY KEY)');assert.equal(solve(db,'one'),1);assert.equal(solve(db,'one'),0);assert.equal(db.prepare('SELECT count(*) n FROM receipt').get().n,1);
});
