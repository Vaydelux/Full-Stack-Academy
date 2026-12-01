import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.02.01 Observed error budget",{timeout:20000},async t=>{
let n=0;const f=await httpFixture(t,(req,res)=>res.writeHead(++n===3?503:200).end()),statuses=[];for(let i=0;i<10;i++)statuses.push((await f.request('/')).status);assert.deepEqual(solve(statuses,.9),{allowed:1,remaining:0,pass:true});assert.equal(solve([...statuses.slice(0,9),503],.9).pass,false);
});
