import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.03.06 Tenant-specific kill switch",{timeout:25000},async t=>{
const {db}=dbFixture(t);db.exec("CREATE TABLE flags(tenant TEXT,feature TEXT,enabled INTEGER,PRIMARY KEY(tenant,feature)); INSERT INTO flags VALUES('alpha','new',1)");assert.equal(solve(db,'alpha','new'),true);assert.equal(solve(db,'beta','new'),false);db.exec('UPDATE flags SET enabled=0');assert.equal(solve(db,'alpha','new'),false);
});
