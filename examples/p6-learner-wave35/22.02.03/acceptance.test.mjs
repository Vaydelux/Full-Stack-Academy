import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.02.03 Bounded asynchronous work pool",{timeout:20000},async t=>{
let active=0,peak=0;const done=[];await solve(Array.from({length:10},(_,i)=>i),3,async n=>{active++;peak=Math.max(peak,active);await delay(10);done.push(n);active--;});assert.equal(peak,3);assert.equal(new Set(done).size,10);
});
