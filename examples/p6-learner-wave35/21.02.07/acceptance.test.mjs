import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.02.07 Independent health during failure",{timeout:20000},async t=>{
const f=await serviceFixture(t,{work:async()=>{throw Error('dependency-down');}});assert.deepEqual(await solve(f),{work:503,health:200});assert.match(await(await f.req('/metrics')).text(),/status_class="5xx"/);
});
