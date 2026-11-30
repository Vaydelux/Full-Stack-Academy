import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("19.04.04 Worker concurrency ceiling",{timeout:25000},async t=>{
let active=0,peak=0;const done=[];await solve(20,4,async i=>{active++;peak=Math.max(peak,active);await delay(10);active--;done.push(i);});assert.equal(peak,4);assert.equal(new Set(done).size,20);
});
