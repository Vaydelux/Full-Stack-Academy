import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.02.08 Latency decomposition",{timeout:20000},async t=>{
const f=await httpFixture(t,(req,res)=>res.end('ok')),samples=[];for(let i=0;i<20;i++){const start=performance.now();await(await f.request('/')).text();samples.push({queueMs:0,workMs:performance.now()-start});}const x=solve(samples);assert.ok(x.totalP95>=0);assert.equal(x.totalP95,x.workP95);assert.equal(x.queueP95,0);
});
