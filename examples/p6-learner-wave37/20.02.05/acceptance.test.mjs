import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("20.02.05 Lock integrity inventory",{timeout:25000},async t=>{
const lock=JSON.parse(readFileSync(new URL('../../../package-lock.json',import.meta.url),'utf8'));assert.equal(solve(lock),true);const bad=structuredClone(lock),row=Object.values(bad.packages).find(x=>x.resolved?.startsWith('https://registry.npmjs.org/'));delete row.integrity;assert.equal(solve(bad),false);
});
