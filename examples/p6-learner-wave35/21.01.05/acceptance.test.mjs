import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.01.05 HTTP instrumentation outcomes",{timeout:20000},async t=>{
const f=await serviceFixture(t,{work:async()=>{throw Error('synthetic');}});const x=await solve(f);assert.match(x,/route="\/health",status_class="2xx"/);assert.match(x,/route="\/work",status_class="5xx"/);
});
