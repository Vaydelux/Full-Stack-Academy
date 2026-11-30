import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.02.02 Real HTTP timing",{timeout:20000},async t=>{
let calls=0;const f=await httpFixture(t,(req,res)=>{calls++;res.end('ok');});const x=await solve(f.request,10);assert.equal(x.length,10);assert.ok(x.every(n=>n>=0));assert.equal(calls,10);
});
