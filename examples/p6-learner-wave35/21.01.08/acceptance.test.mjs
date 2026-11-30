import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.01.08 Correlated request evidence",{timeout:20000},async t=>{
const f=await serviceFixture(t);await f.req('/health');const r=await f.req('/work',{traceparent:parent}),x=solve(r.headers.get('traceparent'),f.logs);assert.equal(x.route,'/work');assert.ok(x.durationMs>=0);assert.equal(solve('00-'+'c'.repeat(32)+'-'+'d'.repeat(16)+'-01',f.logs),null);
});
