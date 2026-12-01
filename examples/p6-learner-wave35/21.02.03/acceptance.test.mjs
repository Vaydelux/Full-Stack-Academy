import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.02.03 Readiness separate from liveness",{timeout:20000},async t=>{
const f=await serviceFixture(t);assert.deepEqual(await solve(f),{ready:true,live:true});f.lab.ready(false);assert.deepEqual(await solve(f),{ready:false,live:true});assert.equal((await f.req('/work')).status,503);
});
