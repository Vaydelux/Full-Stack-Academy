import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.01.07 Bounded route labels",{timeout:20000},async t=>{
const f=await serviceFixture(t);for(let i=0;i<12;i++){const path='/unknown-'+i;assert.equal(solve(path),'unknown');await f.req(path);}const x=await (await f.req('/metrics')).text();assert.match(x,/route="unknown",status_class="4xx"\} 12/);assert.ok(!x.includes('unknown-'));
});
