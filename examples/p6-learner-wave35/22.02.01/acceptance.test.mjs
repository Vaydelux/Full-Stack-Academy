import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.02.01 CPU and heap measurement",{timeout:20000},async t=>{
const x=solve(()=>Array.from({length:10000},(_,i)=>i).reduce((a,b)=>a+b,0));assert.equal(x.result,49995000);assert.ok(x.cpu.user>=0&&x.cpu.system>=0&&x.heapBefore>0&&x.heapAfter>0);
});
