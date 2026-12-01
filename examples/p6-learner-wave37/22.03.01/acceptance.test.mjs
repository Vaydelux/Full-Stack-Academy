import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("22.03.01 Explicit cache purge",{timeout:25000},async t=>{
let version='v1';const cache=solve(),f=await httpFixture(t,(req,res)=>res.end(cache.read(()=>version)));assert.equal(await(await f.request('/')).text(),'v1');version='v2';assert.equal(await(await f.request('/')).text(),'v1');cache.purge();assert.equal(await(await f.request('/')).text(),'v2');
});
