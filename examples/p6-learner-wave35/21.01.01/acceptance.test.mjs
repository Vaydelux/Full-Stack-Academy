import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.01.01 Allowlisted log fields",{timeout:20000},async t=>{
const f=await serviceFixture(t);await f.req('/health?token=synthetic-secret',{authorization:'Bearer synthetic-secret'});assert.ok(!JSON.stringify(f.logs).includes('synthetic-secret'));assert.deepEqual(solve({requestId:'abc',route:'/orders/:id',status:200,durationMs:4,secret:'hidden'}),{requestId:'abc',route:'/orders/:id',status:200,durationMs:4});
});
