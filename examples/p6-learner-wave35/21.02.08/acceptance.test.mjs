import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.02.08 Fault and recovery observations",{timeout:20000},async t=>{
let now=100,broken=true;const f=await serviceFixture(t,{now:()=>now,work:async()=>{if(broken)throw Error('synthetic');return true;}});assert.deepEqual(await solve(f,()=>broken=false,()=>now=1200),[503,503,503,200]);
});
