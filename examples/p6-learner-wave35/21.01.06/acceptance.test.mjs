import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.01.06 Sanitized error boundary",{timeout:20000},async t=>{
const f=await serviceFixture(t,{work:async()=>{throw Error('synthetic-secret');}});assert.deepEqual(await solve(await f.req('/work')),{status:503,error:'unavailable'});assert.ok(!JSON.stringify(f.logs).includes('synthetic-secret'));
});
