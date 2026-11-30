import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.02.05 Conditional ETag response",{timeout:20000},async t=>{
const f=await httpFixture(t,solve('synthetic')),a=await f.request('/'),tag=a.headers.get('etag');assert.equal(await a.text(),'synthetic');const b=await f.request('/',{headers:{'if-none-match':tag}});assert.equal(b.status,304);assert.equal(await b.text(),'');
});
