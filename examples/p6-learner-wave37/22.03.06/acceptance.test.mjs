import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.03.06 Cost ceiling decision",{timeout:25000},async t=>{
const x={rps:100,perInstance:40,headroom:.25,maxInstances:5};assert.deepEqual(solve(x,2,6),{required:4,cost:8,feasible:false});assert.equal(solve(x,2,8).feasible,true);
});
