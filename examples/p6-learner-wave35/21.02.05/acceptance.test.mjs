import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.02.05 Idempotent retry",{timeout:20000},async t=>{
let n=0;assert.equal(await solve(async()=>{if(++n===1)throw Error('transient');return 'ok';},true),'ok');assert.equal(n,2);n=0;await assert.rejects(solve(async()=>{n++;throw Error('failure');},false));assert.equal(n,1);
});
