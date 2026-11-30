import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {reserve} from '../../p6-quality/labs.mjs';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {serviceFixture,parent} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.02.04 Circuit recovery policy",{timeout:20000},async t=>{
let now=100;const b=solve(()=>now);await assert.rejects(b.run(async()=>{throw Error('failure');}));assert.equal(b.state(),'open');await assert.rejects(b.run(async()=>42),/circuit-open/);now=200;assert.equal(await b.run(async()=>42),42);assert.equal(b.state(),'closed');
});
